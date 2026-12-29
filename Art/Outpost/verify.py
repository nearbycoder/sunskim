"""Read back the shipped buffers, check the clearance envelope and test culling."""
import argparse
import hashlib
import json
import struct
from pathlib import Path

from build import MODELS
import numpy as np

from mesh import DATA, QA, ROOT, read, unit
from render import raster, shadow_cam

CONTRACT = json.loads(Path(__file__).with_name("RigV2.json").read_text(encoding="utf8"))["meshes"]

# Original envelopes from the shipped V1 meshes. Catch a displaced ladder,
# panel or footing even if the centre of the rig is still correct.
EXISTING_BOUNDS = {
    "hub":    ([-280,-322,-61],[319.9,322,956]),
    "pad":    ([-185,-185,-42],[185,185,20]),
    "beacon": ([-85.175,-90,-38],[79.093,90,300]),
    "array":  ([-64,-175,-43],[110.176,175,339.999]),
    "light":  ([-19,-19,-27],[19,19,95]),
    "gate":   ([-118.45,-756.715,-166],[118.45,756.715,653.1]),
}


def web_alignment(name,p,n,f):
    """Replicate the handedness change and quantization in Web/assets.py."""
    packed = np.rint(p * [16,-16,16]).astype(np.int64)
    assert np.abs(packed).max() < 32768
    wa,wb,wc = packed[f].transpose(1,0,2)
    web = np.cross(wc-wa,wb-wa)
    assert np.all(np.any(web,axis=1)), f"{name} triangle collapsed during Web quantization"
    webn = np.rint(n*[127,-127,127])
    alignment = np.einsum("ij,ikj->ik",unit(web),unit(webn[f]))
    assert alignment.min()>.35, f"{name} reversed Web winding"
    return round(float(alignment.min()),5)


def exterior(p, f, coords, axis=2):
    """Outermost intersection along a positive axis, including triangle interiors."""
    dims = [i for i in range(3) if i!=axis]
    a,b,c = p[f].transpose(1,0,2)
    ab, ac = b-a,c-a
    def det(x,y):
        return x[:,0]*y[:,1]-x[:,1]*y[:,0]
    u,w = ab[:,dims],ac[:,dims]
    d = det(u,w)
    d[np.abs(d)<1e-10] = np.nan
    values = []
    for xy in coords:
        ap = np.asarray(xy)-a[:,dims]
        b1, b2 = det(ap,w)/d,det(u,ap)/d
        valid = (b1>=-1e-6)&(b2>=-1e-6)&(b1+b2<=1+1e-6)
        height = a[:,axis]+b1*ab[:,axis]+b2*ac[:,axis]
        assert np.any(valid), f"No surface at {xy} on axis {axis}"
        values.append(float(height[valid].max()))
    return np.array(values)


def check_dock(p, f):
    """Compare every landing shoe contact against the actual heat-shield plates."""
    rig = CONTRACT["Courier"]
    courier, indices = read(DATA.parent/"Courier.skm")
    cp = courier["p"].astype(float)
    feet = np.unique(cp[cp[:,2]==0,:2],axis=0)
    assert len(feet)>4 and len(np.unique(np.sign(feet),axis=0))==4
    dock = exterior(p,f,feet)
    assert np.allclose(dock,CONTRACT["Outpost/pad"]["courier"][2],atol=1e-4)
    assert np.max(np.linalg.norm(cp[:,:2],axis=1))*2<rig["diameterLimit"]
    assert 0==cp[:,2].min() and cp[:,2].max()<=rig["heightLimit"]
    assert len(courier)<65535 and np.unique(indices).size==len(courier)
    ca,cb,cc = cp[indices].transpose(1,0,2)
    dot = np.einsum("ij,ikj->ik",unit(np.cross(cb-ca,cc-ca)),courier["n"][indices])
    assert dot.min()>.5
    web_alignment("Courier",cp,courier["n"],indices)
    track = (DATA.parent/"Courier.ska").read_bytes()
    assert struct.unpack_from("<4sII",track)==(b"SKA1",60,100) and len(track)==812
    assert hashlib.sha256(track).hexdigest()==rig["motion"]["sha256"]
    # The Bloodshot baker checks each transformation and the parked GLB.
    # Require the same four binaries/sources here to prevent stale QA results.
    evidence = json.loads((QA/"courier.json").read_text(encoding="utf8"))
    assert evidence["frames"]==100 and evidence["max_matrix_error"]<3e-5
    for name,expected in evidence["sha256"].items():
        parent = DATA.parent if name.endswith((".ska",".skm")) else ROOT/"Art/Bloodshot"
        assert hashlib.sha256((parent/name).read_bytes()).hexdigest()==expected, name
    return {"matching_shoe_contact_points":len(feet),"contact_height_cm":round(float(dock[0]),3)}


def cargo_checks(name, p, f, rig):
    """Measure the actual payload corridor, including faces straddling its edges."""
    lo,hi = p.min(0),p.max(0)
    if name == "ore":
        size = np.asarray(rig["size"])
        assert len(f) < 300 and np.allclose(hi-lo,size) and lo[2]==0
        assert np.allclose(hi[:2]+lo[:2],0)
        # A circle enclosing every vertex also bounds any yaw of the payload.
        radius = float(np.linalg.norm(p[:,:2],axis=1).max())
        assert radius < CONTRACT["Outpost/belt"]["clearHalfWidth"]
        return {"contact_z_cm":float(lo[2]),"payload_radius_cm":round(radius,3)}
    assert np.array_equal(hi[:2],np.array([rig["length"],rig["width"]])*.5)
    assert np.array_equal(lo[:2],-hi[:2]) and lo[2]==rig["foundationZ"]
    feet = p[p[:,2]==rig["footZ"],:2]
    assert len(np.unique(np.sign(feet),axis=0))==4
    if name == "belt":
        assert 2000 <= len(f) <= 4000
        assert hi[2]==rig["maxRailZ"]
        half = rig["clearHalfWidth"]
        q = p[f]
        raised = q[(q[:,:,2].max(1)>rig["deckZ"]) &
                   (q[:,:,1].min(1)<half) & (q[:,:,1].max(1)>-half)]
        for face in raised:
            slab = clip_interval(face,1,-half,half)
            assert slab is None or slab[:,2].max() <= rig["deckZ"]
        flat = q[(q[:,:,2]==rig["deckZ"]).all(axis=1)]
        a,b,c = flat.transpose(1,0,2)
        top = .5*np.cross(b-a,c-a)[:,2].sum()
        assert np.isclose(top,rig["deckWidth"]*rig["length"])
        # Probe all panel joins and both cartridge ends. Endpoints still meet
        # when adjacent segments have different X scales.
        probes = [(x,y) for x in range(-200,201,25) for y in (-38,0,38)]
        assert np.allclose(exterior(p,f,probes),rig["deckZ"])
        for key,side in (("in",-1),("out",1)):
            assert np.array_equal(rig[key],[side*rig["length"]/2,0,rig["deckZ"]])
        for scale in rig["suggestedScaleX"]:
            stretched = p*[scale,1,1]
            sockets = np.array([rig["in"],rig["out"]])*[scale,1,1]
            assert np.allclose(exterior(stretched,f,sockets[:,:2]),sockets[:,2])
        return {"carrying_plane_cm2":round(float(top),2),"clear_half_width_cm":half}
    assert len(f) <= 8400
    # Project the last metre of travel into the bin. No lip, brace or splitter
    # may intrude on the full width of a centred pile as it drops to the grate.
    x0,_,z0 = rig["in"]
    x1,_,z1 = rig["throat"]
    assert x0==lo[0] and z0==CONTRACT["Outpost/belt"]["deckZ"]
    fall = (z1-z0)/(x1-x0)
    half = CONTRACT["Outpost/ore"]["size"][1]/2
    inside = p[f]
    inside = inside[(inside[:,:,0].min(1)<x1)&(inside[:,:,1].min(1)<half)&
                    (inside[:,:,1].max(1)>-half)]
    lip = []
    for face in inside:
        path = clip_interval(face,0,x0,x1)
        if path is None:
            continue
        path = clip_interval(path,1,-half,half)
        if path is None:
            continue
        assert (path[:,2]-(z0+(path[:,0]-x0)*fall)).max() < 1e-4
        lip.extend(path[path[:,0]==x0,2])
    assert max(lip)==z0
    sample = [(x,y) for x in range(-100,-15,7) for y in (-half,0,half)]
    assert np.allclose(exterior(p,f,sample),[z0+(x-x0)*fall for x,y in sample])
    return {"inlet_z_cm":float(max(lip)),"grade":round(float(fall),3)}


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
    assert 0 < len(v) < 65535 and len(f)
    rig = CONTRACT["Outpost/"+name]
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
    assert lo[2]==rig.get("foundationZ",0) and hi[2]>0
    assert np.all(lo[:2]<0) and np.all(hi[:2]>0)
    if name in EXISTING_BOUNDS:
        assert np.allclose([lo,hi],EXISTING_BOUNDS[name],atol=.0011,rtol=0), name
    stats = {"vertices":len(v),"triangles":len(f),"bytes":path.stat().st_size,
             "bounds_min_cm":lo.round(3).tolist(),"bounds_max_cm":hi.round(3).tolist(),
             "min_face_normal_dot":round(float(dot.min()),5),
             "min_area_cm2":round(float(area.min()),5),
             "web_min_face_normal_dot":web_alignment(name,p,n,f),
             "emissive_vertices":int(np.sum(v["c"][:,3]>200)),
             "sha256":hashlib.sha256(path.read_bytes()).hexdigest()}
    if name!="ore":
        assert stats["emissive_vertices"]>0
    if name in ("belt","hopper","ore"):
        stats.update(cargo_checks(name,p,f,rig))
    if name=="gate":
        stats.update(opening(p,f))
        assert stats["clear_width_at_300_cm"]>=rig["clearWidth"]
        assert stats["clear_height_across_1000_cm"]>=rig["clearHeight"]
        for origin in rig["footCentres"]:
            foot = p[(p[:,1]*origin[1]>0)&(p[:,2]<=0),:2]
            assert np.allclose((foot.min(0)+foot.max(0))*.5,origin[:2])
            assert np.allclose(np.ptp(foot,axis=0),rig["footprint"])
        for optic in rig["mastOptics"]:
            nearby = np.linalg.norm(p-optic,axis=1)<17
            assert np.any(v["c"][nearby,3]>200)
    if name=="pad":
        radius = np.linalg.norm(p[:,:2],axis=1).max()
        assert abs(radius-185)<1e-3 and abs(hi[2]-20)<1e-3
        stats["radius_cm"] = round(float(radius),3)
        stats.update(check_dock(p,f))
    if name in ("hub","beacon"):
        probes = np.array([rig["display"],rig["confirm"]])
        front = exterior(p,f,probes[:,1:],axis=0)
        assert np.all(np.abs(front-probes[:,0])<1.1)
        stats["display_and_switch_surfaces_x_cm"] = front.round(3).tolist()
    if name=="hub":
        assert np.allclose(lo,[-280,-322,-61])
        assert np.allclose(hi,[rig["stepX"],322,rig["tipZ"]])
        assert hi[0]<rig["prompt"][0] and np.linalg.norm(p[:,:2],axis=1).max()<335
        assert abs(exterior(p,f,[rig["sign"][1:]],axis=0)[0]-rig["sign"][0])<=3
    if name=="array":
        assert abs(hi[2]-340)<.01 and abs(np.ptp(p[:,1])-350)<.01
    if name=="beacon":
        assert hi[2]==300 and np.ptp(p[:,1])==180
        assert np.linalg.norm(p[p[:,2]<17,:2],axis=1).max()<99
    if name=="light":
        assert hi[2]==95
    if name in ("light","beacon"):
        optic = rig["optic"] if name=="light" else rig["mastOptic"]
        assert np.linalg.norm(p[v["c"][:,3]>200]-optic,axis=1).min()<14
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
        (QA/"validation.json").write_text(json.dumps(report,indent=2)+"\n",encoding="utf-8",newline="\n")
    print("Gate clear span at 300 cm",report["gate"]["clear_width_at_300_cm"])
    print("Gate clear height over full span",report["gate"]["clear_height_across_1000_cm"])


if __name__ == "__main__":
    main()
