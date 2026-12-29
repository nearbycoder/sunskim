"""Read back the shipped buffers, check the clearance envelope and test culling."""
import argparse
import hashlib
import json

from build import MODELS
import numpy as np

from mesh import DATA, QA, read, unit
from render import raster, shadow_cam


def clip_interval(poly,axis,lo,hi):
    """2D polygon clipping, also handles line-like projected triangles."""
    for coord,sign in ((lo,1),(hi,-1)):
        out = []
        for a,b in zip(poly,np.roll(poly,-1,axis=0)):
            da,db = (a[axis]-coord)*sign,(b[axis]-coord)*sign
            if da>=0:
                out.append(a)
            if da*db<0:
                out.append(a+(b-a)*(da/(da-db)))
        if not out:
            return None
        poly = np.asarray(out)
    return poly


def opening(p,f,height=300,half_width=500):
    """Compute the clear span by projecting every triangle along the route.

    The full prism has unbounded X, straight side walls and a level floor.
    Polygons that only cross the requested slab are checked as well as
    triangles with corners inside it.
    """
    q = p[f][:,:,1:]
    bottom,top = q.min(axis=1),q.max(axis=1)
    plus,minus = np.inf,-np.inf
    # Extrema of a clipped triangle lie on a corner or a slab boundary.
    for tri in q[(bottom[:,1]<=height)&(top[:,1]>=0)]:
        clipped = clip_interval(tri,1,0,height)
        if clipped is None:
            continue
        low = clipped[:,0].min()
        high = clipped[:,0].max()
        if low>0:
            plus = min(plus,low)
        elif high<0:
            minus = max(minus,high)
        else:
            raise AssertionError("Geometry crosses the gate centreline")
    ceiling = np.inf
    for tri in q[(bottom[:,0]<half_width)&(top[:,0]>-half_width)]:
        clipped = clip_interval(tri,0,-half_width,half_width)
        if clipped is not None:
            ceiling = min(ceiling,clipped[:,1].min())
    assert plus>=half_width and minus<=-half_width and ceiling>height
    return {"clear_width_at_300_cm":round(float(plus-minus),3),
            "clear_height_across_1000_cm":round(float(ceiling),3)}


def buffer_checks(name):
    path = DATA / f"{name}.skm"
    v,f = read(path)
    p,n = v["p"].astype(float),v["n"].astype(float)
    assert len(v) and len(f)
    assert np.isfinite(p).all() and np.isfinite(n).all()
    assert np.unique(f).size==len(v)
    assert np.abs(np.linalg.norm(n,axis=1)-1).max()<1e-5
    a,b,c = p[f].transpose(1,0,2)
    cross = np.cross(b-a,c-a)
    area = np.linalg.norm(cross,axis=1)*.5
    dot = np.sum(unit(cross)[:,None,:]*n[f],axis=2)
    assert np.min(area)>1e-6 and np.min(dot)>.5
    _,index = np.unique(np.round(p,4),axis=0,return_inverse=True)
    # Compare positions, independent of UV seams, paint and smoothing groups.
    assert len(np.unique(np.sort(index[f],axis=1),axis=0))==len(f)
    lo,hi = p.min(0),p.max(0)
    assert lo[2]<0 and hi[2]>0
    assert np.all(lo[:2]<0) and np.all(hi[:2]>0)
    stats = {"vertices":len(v),"triangles":len(f),"bytes":path.stat().st_size,
             "bounds_min_cm":lo.round(3).tolist(),"bounds_max_cm":hi.round(3).tolist(),
             "min_face_normal_dot":round(float(dot.min()),5),
             "min_area_cm2":round(float(area.min()),5),
             "emissive_vertices":int(np.sum(v["c"][:,3]>200)),
             "sha256":hashlib.sha256(path.read_bytes()).hexdigest()}
    assert stats["emissive_vertices"]>0
    if name=="gate":
        stats.update(opening(p,f))
    if name=="pad":
        radius = np.linalg.norm(p[:,:2],axis=1).max()
        assert abs(radius-185)<1e-3 and abs(hi[2]-20)<1e-3
        stats["radius_cm"] = round(float(radius),3)
    if name=="hub":
        assert 600<np.ptp(p[:,1])<700 and 800<=hi[2]<=1000
    if name=="array":
        assert abs(hi[2]-340)<.01 and abs(np.ptp(p[:,1])-350)<.01
    if name=="beacon":
        assert hi[2]==300 and np.ptp(p[:,1])==180
    if name=="light":
        assert hi[2]==95
    return stats,v,f


def compare(name,exported_v,exported_f,views,res=448):
    """Render from both hemispheres, with and without hidden surface removal."""
    mesh = MODELS[name]()
    raw,raw_f = mesh.finish(trim=False)
    built,built_f = mesh.finish()
    assert np.array_equal(built,exported_v), f"Stale vertex buffer for {name}"
    assert np.array_equal(built_f,exported_f), f"Stale indices for {name}"
    directions = [(0,0),(90,0),(180,0),(-90,0),(0,90),(0,-90)]
    directions.extend((i*137.508+17,np.rad2deg(np.arcsin(2*(i+.5)/views-1)))
                      for i in range(views))
    for az,el in directions:
        cam = shadow_cam(raw["p"],az,el,res)
        z0 = raster(cam,raw["p"],raw_f)
        z1 = raster(cam,exported_v["p"],exported_f)
        diff = int(np.count_nonzero(z0!=z1))
        assert not diff, f"{name} {diff} different depth samples for {az} {el}"
    return {"untrimmed_triangles":len(raw_f),"identical_depth_views":len(directions),
            "depth_map_resolution":res}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--views",type=int,default=12,help="Fibonacci sphere samples in addition to six axial views")
    parser.add_argument("--size",type=int,default=448)
    parser.add_argument("--quick",action="store_true",help="Only inspect the game files. Do not update the QA report.")
    args = parser.parse_args()
    report = {}
    for name in MODELS:
        stats,v,f = buffer_checks(name)
        if not args.quick:
            stats.update(compare(name,v,f,args.views,args.size))
        report[name]=stats
        print(f"{name:>8}  {len(f):6,} triangles  {stats['bounds_min_cm']} .. {stats['bounds_max_cm']}",flush=True)
    if not args.quick:
        QA.mkdir(parents=True,exist_ok=True)
        (QA/"validation.json").write_text(json.dumps(report,indent=2)+"\n",encoding="utf-8")
    print("Gate clear span at 300 cm",report["gate"]["clear_width_at_300_cm"])
    print("Gate clear height over full span",report["gate"]["clear_height_across_1000_cm"])


if __name__ == "__main__":
    main()
