"""Rebuild and check every SKM asset without launching the game."""
import argparse
import json
import numpy as np
from kit import MEDIA, QA, Mesh
from suit import body
from helmet import helmet
from legs import leg
from arms import GRIP, arm, first_person, glove
from brush import brush, roller
from mop import mop, mop_head
from vacuum import vacuum, turbine
from cannon import cannon, collector
from audit import FILES, audit, read
from clearance import intersections

def generate():
    for fn,args in [
        (body,()),(helmet,()),(leg,(-1,)),(leg,(1,)),(arm,(False,)),(arm,(True,)),
        (first_person,()),(brush,()),(roller,()),(mop,()),(mop_head,()),
        (vacuum,()),(turbine,()),(cannon,()),(collector,())]:
        yield fn(*args)

def run(check=False):
    names=[]
    for m in generate():
        if check:
            if m.serialize()!=(MEDIA/(m.name+".skm")).read_bytes():
                raise ValueError("Rebuild differs from "+m.name+".skm")
        else: m.save()
        names.append(m.name)
    assert names==FILES
    if check: print("Every procedural rebuild matches the exported SKM1 data byte for byte.")
    results=audit()
    hand=Mesh("pressure_glove")
    glove(hand)
    n=hand.count
    a,b=read("armR"),read("glove")
    error=np.max(abs(a[0][-n:]-GRIP-b[0][-n:]))
    assert error<1.e-5
    assert np.allclose(a[1][-n:],b[1][-n:])
    assert np.array_equal(a[2][-n:],b[2][-n:])
    print(f"Grip match: {n:,} corresponding vertices, max per-axis error {error:.7f} cm")
    sweep={}
    for i in range(4):
        contacts=intersections(i,step=.0125)
        print(f"Tool {i}: {len(contacts)} sampled stationary / rotating contact regions")
        if contacts: raise ValueError(f"Check clearance on tool {i}: {contacts[:3]}")
        data=[results[f"tool{i}{suffix}"] for suffix in ("","spin")]
        length=max(a["max_xyz"][0] for a in data)-min(a["min_xyz"][0] for a in data)
        sweep[f"tool{i}"]={"length_cm":round(length,3),
             "axis":"+Y" if i==0 else "+X","spin_pivot_cm":[[54,62,22,48][i],0,7],
             "contact_cm":[[63,77,62,73][i],0,7],"sweep_step_cm":.0125,
             "sampled_contact_regions":len(contacts)}
    (QA/"drive-clearance.json").write_text(json.dumps(sweep,indent=2)+"\n",encoding="utf8")

if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--check",action="store_true",help="Regenerate in memory and compare with the installed game files")
    run(**vars(parser.parse_args()))
