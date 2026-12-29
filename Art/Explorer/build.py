"""Rebuild the Explorer set in memory, preflight it, then write the SKM1 files."""
import argparse
import json
import numpy as np
from kit import MEDIA, QA, Mesh, RIG, PIVOTS, TOOLS
from suit import body
from helmet import helmet
from legs import leg
from arms import GRIP, GRIP_ROT, arm, first_person, glove
from brush import brush, roller, wide_brush
from mop import mop, mop_head
from vacuum import vacuum, turbine, extractor, tandem_rotor
from cannon import cannon, collector, array, plasma
from rake import rake, armature
from audit import FILES, audit, read
from clearance import intersections


def generate():
    for fn,args in [
        (body,()),(helmet,()),(leg,(-1,)),(leg,(1,)),(arm,(False,)),(arm,(True,)),
        (first_person,()),(brush,()),(roller,()),(mop,()),(mop_head,()),
        (vacuum,()),(turbine,()),(cannon,()),(collector,()),
        (wide_brush,()),(roller,(True,)),(extractor,()),(tandem_rotor,()),
        (rake,()),(armature,()),(array,()),(plasma,())]:
        yield fn(*args)


def check_glove(data):
    hand=Mesh("pressure_glove")
    glove(hand)
    n=hand.count
    a,b=[read(name,data[name]) for name in ["armR","glove"]]
    err=np.max(abs(a[0][-n:]-(GRIP+b[0][-n:]@GRIP_ROT.T)))
    normal_err=np.max(abs(a[1][-n:]-b[1][-n:]@GRIP_ROT.T))
    assert np.array_equal(GRIP-PIVOTS["armR"],RIG["character"]["gripRelativeToArmRPivot"])
    assert err<1.e-5 and normal_err<1.e-6, "First-person grip frame mismatch"
    assert np.array_equal(a[2][-n:],b[2][-n:])
    assert np.array_equal(a[3][-sum(map(len,hand.faces)):]-len(a[0])+n,
                          b[3][-sum(map(len,hand.faces)):]-len(b[0])+n)
    print(f"Grip match: {n:,} corresponding vertices, max per-axis error {err:.7f} cm")


def sweep_drives(data,results):
    sweep={}
    for t in TOOLS:
        i=t["index"]
        step=.0125
        margin=.08
        for web in [False,True]:
            contacts=intersections(i,step=step,web=web,margin=margin,data=data)
            if contacts:
                raise ValueError(f"Drive {i} clearance, web={web}: {contacts[:3]}")
        print(f"Tool {i}: clear for full turn with {margin*10:.1f} mm margin, native and web")
        pair=[results[f"tool{i}{suffix}"] for suffix in ("","spin")]
        length=max(a["max_xyz"][0] for a in pair)-min(a["min_xyz"][0] for a in pair)
        sweep[f"tool{i}"]={"name":t["name"],"length_cm":round(length,3),
                           "axis":t["axis"],"spin_pivot_cm":t["pivot"],"contact_cm":t["tip"],
                           "sweep_step_cm":step,"clearance_margin_cm":margin,
                           "full_turn_contact_regions":0,"web_full_turn_contact_regions":0}
    return sweep


def write_changed(dest,data):
    if dest.exists() and dest.read_bytes()==data:
        return
    dest.parent.mkdir(exist_ok=True,parents=True)
    temp=dest.with_suffix(dest.suffix+".tmp")
    temp.write_bytes(data)
    temp.replace(dest)


def run(check=False):
    data={m.name:m.serialize() for m in generate()}
    assert list(data)==FILES, "The procedural inventory and rig contract must match"
    if check:
        assert sorted(f.stem for f in MEDIA.glob("*.skm"))==sorted(FILES)
        for name,blob in data.items():
            if (MEDIA/(name+".skm")).read_bytes()!=blob:
                raise ValueError("Rebuild differs from "+name+".skm")
        print("All 23 procedural rebuilds match the installed SKM1 files byte for byte.")
    results=audit(details=True,data=data)
    check_glove(data)
    sweep=sweep_drives(data,results)
    if check:
        return
    for name,blob in data.items():
        write_changed(MEDIA/(name+".skm"),blob)
    for name,report in [("mesh-audit",results),("drive-clearance",sweep)]:
        write_changed(QA/(name+".json"),(json.dumps(report,indent=2)+"\n").encode("utf8"))
    print(f"Installed {len(data)} checked meshes in {MEDIA}")


if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--check",action="store_true",
                        help="Compare the installed files to a complete rebuild without writes")
    run(**vars(parser.parse_args()))
