"""Offline SKM pose checks, matching the bind pivots and grip in README.md."""
from kit import *
from audit import read, DTYPE
from render import CACHE,render

IDENTITY=(np.eye(3),O)
def xform(pitch=0,yaw=0,roll=0,offset=O):
    return rot(Z,yaw) @ rot(Y,-pitch) @ rot(X,-roll), np.asarray(offset)

def about(center,matrix):
    c=np.asarray(center)
    return matrix,c-matrix@c

def compose(a,b):
    return a[0]@b[0],a[0]@b[1]+a[1]

def stage(mesh,transform=IDENTITY):
    p,n,c,f=read(mesh)
    matrix,offset=transform
    v=np.empty(len(p),dtype=DTYPE)
    v["p"],v["n"],v["c"]=p@matrix.T+offset,n@matrix.T,c
    dest=CACHE/(mesh+".skm")
    dest.write_bytes(struct.pack("<4sII",b"SKM1",len(p),f.size)+v.tobytes()+f.tobytes())
    return dest

def tool(index,mount=IDENTITY,spin=0.):
    pivot=([54.,62.,22.,48.][index],0,7.)
    spin_local=about(pivot,rot(Y if index==0 else X,spin))
    return [stage(f"tool{index}",mount),stage(f"tool{index}spin",compose(mount,spin_local))]

def hand(index,active=0.,spin=0.,yaw_offset=0.):
    mount=xform(-5.-active*3.7,-7.6+yaw_offset,-5.,(33.+active*4.,22.8-3.5*active,-21.+active*.88))
    return [stage("glove",mount),*tool(index,mount,spin)]

def pilot(index=0,walk=0.,look=0.,nod=0.,active=0.,spin=0.,drift=0.,head_pivot=108.):
    rig=[]
    def joint(mesh,center,angles):
        t=about(center,xform(*angles)[0])
        rig.append(stage(mesh,t))
        return t
    joint("body",(0,0,57),(-4.-4.*abs(walk),walk*2.,0.))
    joint("helmet",(0,0,head_pivot),(nod*.5,look,0.))
    joint("legL",(0,-13,57),(walk*34.+drift*26.,0.,-drift*8))
    joint("legR",(0,13,57),(-walk*34.-drift*24.,0.,drift*8))
    joint("armL",(0,-28,91),(-walk*25.+drift*24.,0.,drift*-21.))
    arm=joint("armR",(0,28,91),(-6.+nod*.35+3.*walk,-active*8.,3.))
    mount=compose(arm,xform(-11.,0.,-1.,(36.,25.,80.)))
    if index is not None: rig.extend(tool(index,mount,spin))
    return rig

if __name__=="__main__":
    render("posed-front",pilot(0,look=10,spin=7.),(255,253,135),(18,5,81),181,(836,885),7,0.)
    render("posed-back",pilot(1,spin=16.),(-155,275,165),(18,5,81),181,(836,885),6,0.)
    for i in range(4):
        render(f"mounted-{i}",hand(i,0.,17.),O,X,-90,(848,477),6,scale=.46)
