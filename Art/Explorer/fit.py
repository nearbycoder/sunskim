"""Pose checks for installed SKM1 data. No engine or physics dependency."""
from functools import lru_cache
from itertools import product
from pose import *
from suit import backpack


@lru_cache(maxsize=None)
def mesh_data(name):
    """Identify the backpack by its actual exported triangles."""
    if name=="pack":
        m=Mesh("pack")
        backpack(m)
        pos,_,_,faces=read("body")
        count=sum(map(len,m.faces))
        assert np.allclose(np.concatenate(m.xyz),pos[-m.count:])
        return pos[-m.count:],faces[-count:]-(len(pos)-m.count)
    p,_,_,f=read(name)
    return p,f


def triangles(name,t):
    p,f=mesh_data(name)
    return transformed(p,t)[f]


def cross_pairs(q,r):
    """Intersect posed surfaces. Broad phase clips both box sets to their
    common extent, then checks only triangles with overlapping bounds.
    The separating-axis test includes in-plane edges for coplanar pairs.
    """
    a,b=(p.min(1) for p in (q,r))
    c,d=(p.max(1) for p in (q,r))
    for _ in range(4):
        low=np.maximum(a.min(0),b.min(0))
        high=np.minimum(c.max(0),d.max(0))
        if np.any(low>high):
            return np.empty((0,3))
        i=np.all(c>=low,1)&np.all(a<=high,1)
        j=np.all(d>=low,1)&np.all(b<=high,1)
        if not i.any() or not j.any():
            return np.empty((0,3))
        if i.all() and j.all():
            break
        a,c,q=a[i],c[i],q[i]
        b,d,r=b[j],d[j],r[j]
    candidates=[]
    for start in range(0,len(a),128):
        t=slice(start,start+128)
        keep=(a[t,0,None]<=d[:,0])&(c[t,0,None]>=b[:,0])
        for k in (1,2):
            keep&=(a[t,k,None]<=d[:,k])&(c[t,k,None]>=b[:,k])
        i,j=np.where(keep)
        if len(i):
            candidates.append(np.column_stack((i+start,j)))
    if not candidates:
        return np.empty((0,3))
    x,y=np.vstack(candidates).T
    p,s=q[x],r[y]
    e=np.roll(p,-1,1)-p
    f=np.roll(s,-1,1)-s
    n=np.cross(e[:,0],e[:,1])
    v=np.cross(f[:,0],f[:,1])
    axes=np.concatenate((n[:,None],v[:,None],np.cross(e,n[:,None]),np.cross(f,v[:,None]),
                         np.cross(e[:,:,None],f[:,None]).reshape((-1,9,3))),axis=1)
    p=p-s[:,:1]
    s=s-s[:,:1]
    u=np.einsum("ijk,ilk->ijl",axes,p)
    w=np.einsum("ijk,ilk->ijl",axes,s)
    hit=np.all((u.min(2)<=w.max(2)+1.e-8)&(w.min(2)<=u.max(2)+1.e-8),1)
    return q[x[hit]].mean(1)


def near_reticle(lo,hi):
    """Lower bound from camera-space boxes to the centre ray in degrees."""
    visible=hi[:,0]>0.
    uv=np.maximum(0.,np.maximum(lo[visible,1:],-hi[visible,1:]))
    angles=np.arctan2(np.linalg.norm(uv,axis=1),hi[visible,0])
    return float(np.rad2deg(angles.min()))


def reticle_bound(index,active,web,step):
    """Cover all rotor angles for one fixed camera pose.

    During each step a vertex follows an arc. Its maximum distance to the
    straight chord is the sagitta r*(1-cos(step/2)). Expand the endpoint
    bounds by that distance before taking the union for each triangle.
    Reflection in Y has no effect on the clearance to the central ray.
    """
    assert 0<step<=180 and 360%step==0
    mount=first_mount(active)
    gaps=[]
    for name in ["glove",f"tool{index}",f"tool{index}spin"]:
        p,f=mesh_data(name)
        if web:
            p=np.rint(p*16.)/16.
        if not name.endswith("spin"):
            faces=transformed(p,mount)[f]
            gaps.append(near_reticle(faces.min(1),faces.max(1)))
            continue
        spec=TOOLS[index]
        pivot=np.asarray(spec["pivot"])
        axis={"+X":X,"+Y":Y}[spec["axis"]]
        radius=np.linalg.norm(np.cross(p-pivot,axis),axis=1)
        pad=radius[:,None]*(1.-cos(radians(step*.5)))
        a=transformed(p,mount)
        for spin in range(step,361,step):
            b=transformed(p,tool_transforms(index,mount,spin)[name])
            lo=(np.minimum(a,b)-pad)[f].min(1)
            hi=(np.maximum(a,b)+pad)[f].max(1)
            gaps.append(near_reticle(lo,hi))
            a=b
    return min(gaps)


def sample_poses():
    from arms import gauntlet,glove
    wrist=Mesh("wrist")
    gauntlet(wrist)
    glove(wrist)
    face_count=sum(map(len,wrist.faces))
    # The arm contains the forearm and hand as the last two subassemblies.
    assert np.array_equal(np.concatenate(wrist.color),read("armR")[2][-wrist.count:])
    walks=[-1.18,-.78,-.44,0.,.61,1.18]
    nods=[-36.9,-18.,0.,18.,34.2]
    turns=[(1.,0.,-1.),(1.,1.,1.),(0.,-1.,0.)]
    samples=0
    for walk,nod,(active,lean,osc) in product(walks,nods,turns):
        t=pilot_transforms(0,walk=walk,nod=nod,active=active,lean=lean,look=10.,
                           oscillation=osc,grounded=False)
        helmet=triangles("helmet",t["helmet"])
        pack=triangles("pack",t["body"])
        assert not len(cross_pairs(helmet,pack)),f"Helmet against pack at {walk}, {nod}"
        arm=triangles("armR",t["armR"])[-face_count:]
        for name in ("body","legR"):
            hit=cross_pairs(arm,triangles(name,t[name]))
            assert not len(hit),f"Gauntlet against {name} at {walk}, {nod}"
        samples+=1
    # At the downward stop, use both sides of the stride and the actual
    # spinning geometry. Full rotor/housing sweeps are checked by build.py.
    for walk in walks:
        t=pilot_transforms(0,walk=walk,nod=-36.9,active=1.,oscillation=-1.,grounded=False)
        body=triangles("body",t["body"])
        leg=triangles("legR",t["legR"])
        for i in range(len(TOOLS)):
            for key,tf in tool_transforms(i,t["tool0"],spin=17.).items():
                q=triangles(key,tf)
                assert not len(cross_pairs(q,body)),f"{key} against torso at {walk}"
                assert not len(cross_pairs(q,leg)),f"{key} against thigh at {walk}"
    step=6
    gaps={}
    web_gaps={}
    for t in TOOLS:
        i=t["index"]
        for web,report in [(False,gaps),(True,web_gaps)]:
            bound=min(reticle_bound(i,a,web,step) for a in (0.,1.))
            assert bound>1.,f"Too close to the aim point with tool {i}"
            report[f"tool{i}"]=int(bound*1000)/1000.
    sweeps=len(gaps)*4
    print(f"Passed {samples} helmet/pack and hand/body poses, "
          f"{len(walks)*len(TOOLS)} downward tool poses, {sweeps} full camera sweeps.")
    print(f"Smallest reticle clearance bounds in degrees: native {min(gaps.values())}, "
          f"web {min(web_gaps.values())}.")
    return {
        "units":"cm",
        "method":"Separating-axis triangle surface intersection on sampled poses",
        "helmet_pack_and_right_gauntlet_body_poses":samples,
        "helmet_pack_surface_intersections":0,
        "right_gauntlet_body_and_leg_surface_intersections":0,
        "walk_amplitudes":walks,"helmet_pitches_degrees":nods,
        "helmet_yaw_degrees":10,
        "activity_lean_oscillation":turns,
        "working_shoulder_min_pitch_degrees":SUIT["workingShoulderMinPitchDegrees"],
        "working_shoulder_roll_degrees":SUIT["workingShoulderRollDegrees"],
        "downward_tool_poses":len(walks)*len(TOOLS),
        "downward_tool_spin_degrees":17,
        "downward_tool_body_and_leg_surface_intersections":0,
        "camera_full_turn_sweeps":sweeps,
        "camera_spin_interval_degrees":step,
        "camera_method":"Triangle bounds expanded by arc sagitta for each spin interval",
        "camera_activity":[0,1],
        "camera_reticle_clearance_lower_bounds_degrees":gaps,
        "web_camera_reticle_clearance_lower_bounds_degrees":web_gaps,
        "camera_mount":FP}


if __name__=="__main__":
    report=sample_poses()
    QA.mkdir(exist_ok=True,parents=True)
    (QA/"rig-audit.json").write_text(json.dumps(report,indent=2)+"\n",encoding="utf8",newline="\n")
