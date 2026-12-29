"""File-format, renderability and rig checks for the exported Explorer set."""
import json
import struct
import sys
import numpy as np
from kit import MEDIA, QA, unit

FILES="body helmet legL legR armL armR glove".split()+[f"tool{i}{ending}" for i in range(4) for ending in ("","spin")]
DTYPE=np.dtype([("p","<f4",3),("n","<f4",3),("c","u1",4)])

def read(name):
    data=(MEDIA/(name+".skm")).read_bytes()
    magic,n,m=struct.unpack("<4sII",data[:12])
    assert magic==b"SKM1" and n>0 and m>0 and m%3==0
    assert len(data)==12+n*28+m*4
    v=np.frombuffer(data,dtype=DTYPE,count=n,offset=12)
    f=np.frombuffer(data,dtype="<u4",count=m,offset=12+28*n).reshape(-1,3)
    assert f.min()==0 and f.max()<n and len(np.unique(f))==n
    return v["p"].astype(float),v["n"].astype(float),v["c"],f

def test(name,details=False):
    p,n,c,f=read(name)
    assert np.isfinite(p).all() and np.isfinite(n).all()
    assert np.max(np.abs(np.linalg.norm(n,axis=1)-1.))<1.e-5
    a,b,d=p[f].transpose(1,0,2)
    cross=np.cross(b-a,d-a)
    area=np.linalg.norm(cross,axis=1)*.5
    align=(unit(cross)*unit(n[f].mean(1))).sum(1)
    degenerate=area<1.e-7
    back=align<1.e-4
    # All three corners of a face must remain in the same material range
    # so interpolation never bridges the roughness / emission discontinuity.
    code=c[f,3]
    mixed=np.logical_and(code.min(1)<=200,code.max(1)>200)
    if details and (back.any() or degenerate.any() or mixed.any()):
        bad=np.nonzero(back|degenerate|mixed)[0]
        print("  index   vert0     dot         area      centroid")
        for i in bad[:12]:
            print(f"  {i:>6} {f[i,0]:>7} {align[i]:>8.3f}   {area[i]:>10.5f}     {np.round(p[f[i]].mean(0),3)}")
    return {"vertices":len(p),"triangles":len(f),"bytes":12+28*len(p)+12*len(f),
        "min_xyz":np.round(p.min(0),3).tolist(),"max_xyz":np.round(p.max(0),3).tolist(),
        "smallest_area_cm2":round(float(area.min()),8),"min_face_normal_alignment":round(float(align.min()),5),
        "degenerate_triangles":int(degenerate.sum()),"opposed_normals":int(back.sum()),
        "mixed_emission_faces":int(mixed.sum()),"max_unit_normal_error":float(np.max(abs(np.linalg.norm(n,axis=1)-1.)))}

def audit(details=False):
    assert sorted(f.stem for f in MEDIA.glob("*.skm"))==sorted(FILES)
    results={}
    errors=0
    for name in FILES:
        r=test(name,details)
        results[name]=r
        errors+=sum(r[k] for k in ("degenerate_triangles","opposed_normals","mixed_emission_faces"))
        print(f"{name:12} {r['vertices']:>6}v {r['triangles']:>6}t    "
              f"degenerate {r['degenerate_triangles']:>5}   opposed {r['opposed_normals']:>5}   "
              f"range {r['mixed_emission_faces']:>5}    min dot {r['min_face_normal_alignment']:>8.4f}")
    v,total,sz=(sum(r[k] for r in results.values()) for k in ["vertices","triangles","bytes"])
    print(f"All files: {v:,} vertices, {total:,} triangles, {sz:,} bytes")
    assert 155.<=results["helmet"]["max_xyz"][2]<=168.
    assert np.allclose(read("legR")[0]*[1,-1,1],read("legL")[0])
    assert results["legL"]["min_xyz"][2]==results["legR"]["min_xyz"][2]==0
    for i,contact in enumerate([63,77,62,73]):
        body=results[f"tool{i}"]
        head=results[f"tool{i}spin"]
        start=min(body['min_xyz'][0],head['min_xyz'][0])
        end=max(body['max_xyz'][0],head['max_xyz'][0])
        assert 55.<=end-start<=95.
        assert abs(end-contact)<.75
    assert not errors, f"{errors} triangles failed export checks"
    QA.mkdir(parents=True,exist_ok=True)
    (QA/"mesh-audit.json").write_text(json.dumps(results,indent=2)+"\n",encoding="utf8")
    return results

if __name__=="__main__":
    audit("--details" in sys.argv)
