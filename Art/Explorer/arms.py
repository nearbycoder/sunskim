"""Working glove, empty glove, arm shells, sleeve and first-person gauntlet."""
from fittings import *

GRIP=V(36.,25.,80.)
ARM_AXIS=unit([1.,-.31,.28])
SHOULDER=V(0.,28.,91.)
ELBOW=GRIP-ARM_AXIS*31.7

def digit_curve(path,h):
    """de Casteljau sampling keeps the cross-sections parallel at seams."""
    t=(np.asarray(h)/(len(path)-1))[:,None,None]
    q=path[None]
    for i in range(len(path)-2):
        q=(1-t)*q[:,:-1]+t*q[:,1:]
    return (1-t[:,0])*q[:,0]+t[:,0]*q[:,1],q[:,1]-q[:,0]

def seamed_digit(m,path,radii,n,panel,first,second=None,ratio=.88):
    """Model adjoining finger panels on the same swept skin, with a small
    recessed channel at every change of material."""
    t=np.arange(len(path))
    breaks=[(first,NAVY)] if second is None else [(first,NAVY),(second,STEEL),(len(path)-1.78,NAVY)]
    h=np.sort(np.r_[t,[k+d for k,_ in breaks for d in (-.11,-.034,.034,.11)]])
    points,directions=digit_curve(path,h)
    r=np.interp(h,t,radii)
    color=np.tile(panel,(len(h),1))
    for k,c in breaks:
        r[np.abs(h-k)<.04]*=.932
        color[h>k]=c
    m.tube(points,np.column_stack((r*ratio,r)),color,n,u=Z,power=2.33,directions=directions)

def glove(m,holding=True):
    # Rubberized palm and backplate. Thumb is on the -Y side of the grip.
    m.ell((-5.1,2.09,-.59),(5.61,4.44,6.28),RUBBER,18,10,2.51,axis=(.15,0,1),u=X)
    m.ell((-1.21,4.34,-.52),(5.66,2.56,6.12),NAVY,16,10,2.49)
    with m.at((-2.43,5.96,.03),(-.07,1,.08),X):
        m.box(O,(9.55,11.51,3.12),NAVY,2.84,1.05,3)
        m.box((.09,0,1.27),(8.72,10.38,2.04),CREAM,2.42,.73,3)
        m.box((-2.2,0,2.18),(2.33,8.94,.89),ORANGE,1.01,.33,2)
        for i in range(3):
            m.box((.82,(i-1)*2.63,2.27),(3.68,1.69,.68),CERAMIC,.63,.21,2)
    for i,(z,s) in enumerate([(4.02,1.02),(.93,1.02),(-2.,.97),(-4.64,.88)]):
        reach=1.7 if not holding else 0.
        path=np.array([(-1.,4.25,.13),(1.89,4.22,.16),(3.72+reach*.22,3.18,.13),
            (4.53+reach*.63,1.27,.1),(4.5+reach,-.99,.02),
            (3.71+reach*1.24,-2.91,-.14),(2.6+reach*1.19,-3.84,-.25),
            (1.34+reach*.87,-3.88,-.41),(.73+reach*.54,-3.65,-.48)])
        path[:,:2]*=s
        path[:,0]+=z*.139+(-.41 if i==3 else 0)
        path[:,2]+=z
        if not holding:
            path[:,1]+=np.linspace(0,2.05,9)
            path[:,2]+=np.linspace(0,(2-i)*.38,9)
        r=np.array([1.72,1.96,1.96,1.91,1.75,1.7,1.62,1.38,.75])*s
        seamed_digit(m,path,r,10,ORANGE if i==0 else CREAM,3.73,4.69,.827)
    # The actual thumb curves from the web around the inboard side.
    t=np.array([[-7.52,1.41,-1.26],[-6.55,-1.22,-.47],[-5.11,-2.56,1.17],
        [-3.6,-3.57,2.83],[-1.87,-4.14,3.76],[-.03,-4.32,4.06],
        [1.19,-4.04,4.05],[1.79,-3.73,3.76]])
    if not holding: t+=np.linspace([0,0,0],[2.22,-1.17,-.65],len(t))
    h=[0,1,2,3,3.55,3.67,3.77,3.89,4.06,4.15,4.27,5,5.68,5.8,5.91,6,7]
    r=[3.55,3.22,3.07,2.77,2.65,2.52,2.54,2.5,2.47,2.39,2.47,2.4,2.18,2.,1.95,1.95,.94]
    points,directions=digit_curve(t,h)
    m.tube(points,r,[CREAM]*6+[NAVY]*4+[ORANGE]*4+[RUBBER]*3,12,directions=directions)

def gauntlet(m,length=31.7,fp=False):
    # +X in this local frame points to the upper side of the forearm.
    with m.at(O,ARM_AXIS,Z):
        if fp:
            path=curve((0.,0.,-23.11),(0.,0.,-31.),(-4.,-1.8,-38.),(-12.,-4.5,-49.),count=9)
            m.tube(path,np.linspace(6.95,10.44,len(path)),INK,20)
        m.loft([(-length+1.3,7.17,6.9),(-length+4.,7.29,7.),(-20.,7.43,7.06),(-12.3,6.36,5.85),
                (-7.51,5.15,5.0),(-5.65,4.8,4.67)],NAVY,20,2.31)
        m.disc((0,0,-8.53),Z,(6.56,6.12),3.1,SEAL,.87,20)
        m.disc((0,0,-9.68),Z,(6.97,6.51),1.74,ALLOY,.47,20)
        m.disc((0,0,-11.59),Z,(7.46,6.98),2.88,ORANGE,.64,20,power=2.23)
        m.loft([(-21.47,8.57,8.16),(-20.82,9.24,8.66),(-20.37,9.57,8.87),
                (-17.15,9.09,8.3),(-13.22,8.08,7.51),(-12.56,7.51,7.12)],CREAM,22,2.38)
        m.disc((0,0,-22.36),Z,(9.34,8.71),1.85,NAVY,.51,20,power=2.37)
        m.disc((0,0,-21.34),Z,(9.55,8.93),1.19,TEAL,.29,20,power=2.37)
        with m.at((7.29,3.84,-17.17),(.88,.41,.13),Z):
            m.box(O,(10.37,9.06,3.03),NAVY,2.64,.86,3)
            m.box((0,0,1.22),(9.16,7.82,1.72),ALLOY,2.12,.55,3)
            m.box((0,0,1.97),(8.38,7.,1.02),SEAL,1.82,.38,3)
            meter(m,(.07,-1.57,2.42),Z,6.61,2.02,u=X,count=4,lit=3)
            m.box((-1.58,1.11,2.55),(2.96,.71,.19),TEAL,.3,.06,2)
            m.box((-1.95,2.16,2.55),(2.21,.55,.19),TEAL,.23,.06,2)
            beacon(m,(1.82,1.49,2.54),Z,.91,FIRE)
            if fp:
                for i in [-1,1]:
                    m.box((i*2.29,4.67,.58),(2.62,1.83,.91),ORANGE,.55,.28,2)
        for i in [-1,1]:
            with m.at((-.14,i*8.04,-17.6),(0,i,.11),Z):
                m.box(O,(6.56,6.91,1.46),CERAMIC,1.96,.56,3)
                for j in [-1,0,1]:
                    m.box((.31,j*1.53,.74),(3.44,.81,.38),MID,.31,.12,2)
        if fp:
            for i in range(3):
                m.disc((0,0,-24.95-2.26*i),Z,(8.97,8.72),2.48,OLIVE,.83,20)
            m.disc((0,0,-31.69),Z,9.6,2.85,ORANGE,.77,20)

def upper(m,elbow,right):
    axis=unit(elbow-SHOULDER)
    quilt(m,SHOULDER+axis*4.35,elbow,9.48,8.31,segments=8,folds=3,depth=.089)
    m.disc(elbow-axis*4.3,axis,9.65,2.27,MID,.69,20)
    # Curved pressure bell with orange rescue panel, directional socket and
    # broad seam where the outer pressure sleeve exits the shell.
    with m.at(SHOULDER,axis,X):
        m.loft([(-10.4,3.23,3.52),(-9.82,5.51,5.68),(-8.05,8.48,8.1),
                (-5.29,10.53,10.11),(-1.76,11.77,11.1),(2.4,12.16,11.25),
                (6.11,11.76,11.02),(7.02,11.4,10.62)],CREAM,24,2.19)
        m.loft([(5.89,11.71,10.95),(6.12,11.92,11.15),(6.67,11.92,11.15),(8.48,11.42,10.81),
                (8.91,10.77,10.2)],ORANGE,24,2.19)
        m.disc((0,0,9.36),Z,(10.94,10.27),1.96,NAVY,.51,24,power=2.19)
        with m.at((0,-10.06,-.15),-Y,X):
            m.disc(O,Z,7.9,3.31,NAVY,.74,22)
            m.disc((0,0,1.64),Z,6.94,1.94,ORANGE,.64,22)
            m.disc((0,0,2.61),Z,5.83,.83,CREAM,.29,22)
            badge(m,(0,.64,3.07),Z,10.35,ORANGE,NAVY,u=-X)
        with m.at((10.95,-.94,.52),X,Y):
            m.box(O,(7.35,7.76,2.6),CERAMIC,2.22,.87,3)
            m.box((0,0,1.23),(5.94,6.45,1.11),NAVY,1.85,.39,3)
            for j in range(2):
                m.box((0,(j-.5)*2.11,1.84),(3.67,1.22,.48),MINT if j==0 else TEAL,.47,.15,2)
    m.ell(elbow,(9.34,9.35,9.55),NAVY,18,10,2.17)
    with m.at(elbow+Y*7.73,Y,X):
        m.disc(O,Z,6.8,2.83,STEEL,.89,18)
        m.disc((0,0,1.47),Z,5.58,1.92,CREAM,.63,18)
        m.disc((0,0,2.61),Z,3.72,1.1,ORANGE,.42,16)
        stud(m,(0,0,3.16),Z,2.14,NAVY,slot=True)
    m.ell(elbow+V(-4.6,-.15,.14),(5.85,8.31,7.93),MID,16,8,2.23)

def arm(right):
    m=Mesh("armR" if right else "armL")
    with m.at(matrix=np.diag([1,1 if right else -1,1])):
        if right:
            elbow=ELBOW
            grip=GRIP
            rotate=np.eye(3)
        else:
            elbow=V(3.16,34.52,68.99)
            grip=V(18.,32.2,46.84)
            rotate=frame(grip-elbow,Y) @ frame(ARM_AXIS,Y).T
        upper(m,elbow,right)
        with m.at(grip,matrix=rotate):
            gauntlet(m,float(np.linalg.norm(grip-elbow)))
            glove(m,right)
    return m

def first_person():
    m=Mesh("glove")
    gauntlet(m,fp=True)
    glove(m)
    return m

if __name__=="__main__":
    arm(False).save()
    arm(True).save()
    first_person().save()
