"""Pose the exported SKM1 meshes in the UE coordinate system for inspection."""
from kit import *
from audit import read, DTYPE
from render import render


IDENTITY=(np.eye(3),O)
SUIT=RIG["character"]
FP=RIG["firstPerson"]


def xform(pitch=0,yaw=0,roll=0,offset=O):
    return rot(Z,yaw) @ rot(Y,-pitch) @ rot(X,-roll), np.asarray(offset)


def about(center,matrix):
    c=np.asarray(center)
    return matrix,c-matrix@c


def compose(a,b):
    return a[0]@b[0],a[0]@b[1]+a[1]


def transformed(p, transform):
    matrix,offset=transform
    return p@matrix.T+offset


def stage(mesh,transform=IDENTITY):
    """Bake a pose into temporary SKM1, preserving colours and face indices."""
    p,n,c,f=read(mesh)
    v=np.empty(len(p),dtype=DTYPE)
    v["p"],v["n"],v["c"]=transformed(p,transform),n@transform[0].T,c
    dest=CACHE/(mesh+".skm")
    dest.write_bytes(struct.pack("<4sII",b"SKM1",len(p),f.size)+v.tobytes()+f.tobytes())
    return dest


def tool_transforms(index,mount=IDENTITY,spin=0.):
    spec=TOOLS[index]
    axis={"+X":X,"+Y":Y}[spec["axis"]]
    local=about(spec["pivot"],rot(axis,spin))
    return {f"tool{index}":mount,f"tool{index}spin":compose(mount,local)}


def tool(index,mount=IDENTITY,spin=0.):
    return [stage(name,t) for name,t in tool_transforms(index,mount,spin).items()]


def first_mount(active=0.,yaw_offset=0.):
    pitch,yaw,roll=FP["inspectionPitchYawRollDegrees"]
    pos=np.array(FP["inspectionGrip"])+active*np.array(FP["inspectionWorkingGripDelta"])
    pitch+=active*FP["inspectionWorkingPitchDeltaDegrees"]
    return xform(pitch,yaw+yaw_offset,roll,pos)


def hand(index,active=0.,spin=0.,yaw_offset=0.):
    mount=first_mount(active,yaw_offset)
    return [stage("glove",mount),*tool(index,mount,spin)]


def pilot_transforms(index=0,walk=0.,look=0.,nod=0.,active=0.,spin=0.,drift=0.,
                     lean=0.,bind=False,grounded=True,roll=SUIT["workingShoulderRollDegrees"],
                     oscillation=0.):
    """Representative bind, walking and free-flight joint samples.

    Nods are specified as actual helmet pitch, not camera pitch. Optional
    ground compensation keeps the lowest tread on the studio floor.
    """
    camera_pitch=nod/.45
    shoulder_pitch=-6.+camera_pitch*.35+3.*walk+oscillation*active*4.
    angles={
        "body":(-1.8-3.*abs(walk),walk*2.,-lean*3.),
        "helmet":(nod,look,-lean*3.),
        "legL":(walk*34.+drift*26.,0.,-drift*8),
        "legR":(-walk*34.-drift*24.,0.,drift*8),
        "armL":(-walk*25.+drift*24.,0.,-drift*21.),
        "armR":(max(SUIT["workingShoulderMinPitchDegrees"],shoulder_pitch),
                -active*8.,roll)}
    transforms={name:IDENTITY if bind else about(PIVOTS[name],xform(*a)[0])
                for name,a in angles.items()}
    if index is not None:
        grip=xform(*SUIT["gripPitchYawRollDegrees"],SUIT["grip"])
        mount=compose(transforms["armR"],grip)
        transforms.update(tool_transforms(index,mount,spin))
    if grounded and not bind and drift==0.:
        height=min(transformed(read(name)[0],transforms[name])[:,2].min()
                   for name in ["legL","legR"])
        transforms={name:(a,b-Z*height) for name,(a,b) in transforms.items()}
    return transforms


def pilot(index=0,**kwargs):
    return [stage(name,t) for name,t in pilot_transforms(index,**kwargs).items()]
