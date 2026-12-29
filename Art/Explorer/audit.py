"""Binary checks for the exported suit, glove and eight interchangeable tools."""
import argparse
import gzip
import json
from pathlib import Path
import struct
import numpy as np
from kit import MEDIA, QA, RIG, TOOLS, unit


FILES="body helmet legL legR armL armR glove".split()+[
    f"tool{t['index']}{ending}" for t in TOOLS for ending in ("","spin")]
DTYPE=np.dtype([("p","<f4",3),("n","<f4",3),("c","u1",4)])


def read(name,data=None):
    if data is None:
        data=(MEDIA/(name+".skm")).read_bytes()
    magic,n,m=struct.unpack_from("<4sII",data)
    assert magic==b"SKM1" and 0<n<65535 and m>0 and m%3==0, name
    assert len(data)==12+n*28+m*4, f"{name} length"
    v=np.frombuffer(data,dtype=DTYPE,count=n,offset=12)
    f=np.frombuffer(data,dtype="<u4",count=m,offset=12+28*n).reshape(-1,3)
    assert f.min()==0 and f.max()<n and len(np.unique(f))==n, f"{name} indices"
    return v["p"].astype(float),v["n"].astype(float),v["c"],f


def face_check(p,n,f):
    a,b,d=p[f].transpose(1,0,2)
    cross=np.cross(b-a,d-a)
    area=np.linalg.norm(cross,axis=1)*.5
    align=(unit(cross)*unit(n[f].mean(1))).sum(1)
    return area,align


def test(name,details=False,data=None):
    p,n,c,f=read(name,data)
    assert np.isfinite(p).all() and np.isfinite(n).all(), name
    err=np.max(np.abs(np.linalg.norm(n,axis=1)-1.))
    assert err<1.e-5, f"{name} non-unit normals"
    area,align=face_check(p,n,f)
    degenerate=area<1.e-7
    back=align<1.e-4
    # There is a material discontinuity at 200 on both import paths.
    code=c[f,3]
    mixed=(code.min(1)<=200)&(code.max(1)>200)
    # Model the web packer's axis reflection, integer rounding and index
    # reversal. Tiny embossed details must survive quantisation too.
    q=np.rint(p*[16,-16,16])
    assert np.abs(q).max()<32768 and len(name)<16, f"{name} web limits"
    qn=np.rint(n*[127,-127,127])/127.
    web_area,web_align=face_check(q/16.,qn,f[:,[0,2,1]])
    web_bad=(web_area<1.e-7)|(web_align<1.e-4)
    if details and (back|degenerate|mixed|web_bad).any():
        bad=np.nonzero(back|degenerate|mixed|web_bad)[0]
        print("  index   vert0     dot      web dot       area       centroid")
        for i in bad[:12]:
            print(f"  {i:>6} {f[i,0]:>7} {align[i]:>8.3f} {web_align[i]:>10.3f}"
                  f"  {area[i]:>10.5f}     {np.round(p[f[i]].mean(0),3)}")
    return {"vertices":len(p),"triangles":len(f),"bytes":12+28*len(p)+12*len(f),
            "min_xyz":np.round(p.min(0),3).tolist(),"max_xyz":np.round(p.max(0),3).tolist(),
            "smallest_area_cm2":round(float(area.min()),8),
            "min_face_normal_alignment":round(float(align.min()),5),
            "degenerate_triangles":int(degenerate.sum()),"opposed_normals":int(back.sum()),
            "mixed_emission_faces":int(mixed.sum()),"max_unit_normal_error":float(err),
            "web_min_face_normal_alignment":round(float(web_align.min()),5),
            "web_smallest_area_cm2":round(float(web_area.min()),8),
            "web_invalid_triangles":int(web_bad.sum())}


def audit(details=False,data=None):
    if data is None:
        data={f.stem:f.read_bytes() for f in MEDIA.glob("*.skm")}
    assert sorted(data)==sorted(FILES), "Missing or unexpected Explorer meshes"
    assert [t["index"] for t in TOOLS]==list(range(8)), "Unexpected tool order"
    results={}
    errors=0
    for name in FILES:
        r=test(name,details,data[name])
        results[name]=r
        bad=sum(r[k] for k in ("degenerate_triangles","opposed_normals",
                               "mixed_emission_faces","web_invalid_triangles"))
        errors+=bad
        print(f"{name:12} {r['vertices']:>6}v {r['triangles']:>6}t   "
              f"errors {bad:>3}   min dot {r['min_face_normal_alignment']:>7.4f}   "
              f"web {r['web_min_face_normal_alignment']:>7.4f}")
    v,total,sz=(sum(r[k] for r in results.values()) for k in ["vertices","triangles","bytes"])
    print(f"All files: {v:,} vertices, {total:,} triangles, {sz:,} bytes")
    assert not errors, f"{errors} face checks failed"
    helmet=results["helmet"]
    assert helmet["max_xyz"][2]==RIG["character"]["standingHeight"]
    assert 32<=helmet["max_xyz"][1]-helmet["min_xyz"][1]<=37, "Helmet width"
    assert np.allclose(read("legR",data["legR"])[0]*[1,-1,1],read("legL",data["legL"])[0])
    assert results["legL"]["min_xyz"][2]==results["legR"]["min_xyz"][2]==0.
    for t in TOOLS:
        i=t["index"]
        body,head=results[f"tool{i}"],results[f"tool{i}spin"]
        start=min(body["min_xyz"][0],head["min_xyz"][0])
        end=max(body["max_xyz"][0],head["max_xyz"][0])
        assert 55.<=end-start<=97., f"Tool {i} length"
        assert abs(end-t["tip"][0])<.5, f"Tool {i} tip"
        assert t["tip"][1:]==t["pivot"][1:]==[0,7]
        assert np.all(np.array(head["min_xyz"])<t["pivot"])
        assert np.all(np.array(head["max_xyz"])>t["pivot"])
    return results


def check_web_bundle(path):
    """Read the actual SKW1 archive without invoking the web build."""
    blob=gzip.decompress(path.read_bytes())
    magic,count=struct.unpack_from("<4sI",blob)
    assert magic==b"SKW1", "Expected gzip-compressed SKW1"
    cursor=8
    found=set()
    size=0
    for _ in range(count):
        key,n,m=struct.unpack_from("<16sII",blob,cursor)
        name=key.rstrip(b"\0").decode("ascii")
        start=cursor+24
        pos_end=start+6*n
        normal_end=pos_end+3*n
        color_end=normal_end+4*n
        indices=color_end+color_end%2
        end=indices+2*m
        assert end<=len(blob) and 0<n<65536 and m%3==0, name
        if name in FILES:
            assert name not in found, f"Duplicate web entry {name}"
            p,norm,c,f=read(name)
            assert len(p)==n and f.size==m, f"Stale web mesh {name}"
            assert blob[start:pos_end]==np.rint(p*[16,-16,16]).astype("<i2").tobytes(), name
            assert blob[pos_end:normal_end]==np.rint(norm*[127,-127,127]).astype("i1").tobytes(), name
            assert blob[normal_end:color_end]==c.tobytes(), name
            assert blob[indices:end]==f[:,[0,2,1]].astype("<u2").tobytes(), name
            found.add(name)
            size+=end-cursor
        cursor=end
    assert found==set(FILES), f"Missing web meshes {set(FILES)-found}"
    print(f"Web bundle matches all {len(found)} Explorer meshes ({size:,} bytes before gzip).")


if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--details",action="store_true",help="Show failing face indices")
    parser.add_argument("--web-bundle",type=Path,help="Also compare a built SKW1 gzip archive")
    args=parser.parse_args()
    results=audit(args.details)
    if args.web_bundle:
        check_web_bundle(args.web_bundle)
    QA.mkdir(parents=True,exist_ok=True)
    (QA/"mesh-audit.json").write_text(json.dumps(results,indent=2)+"\n",encoding="utf8",newline="\n")
