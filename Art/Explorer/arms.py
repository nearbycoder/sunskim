"""Light EVA arm assemblies. Both views use the same palm and finger geometry."""
from scipy.interpolate import CubicSpline
from fittings import *


GRIP = np.array(RIG["character"]["grip"],float)
pitch,yaw,roll = RIG["character"]["gripPitchYawRollDegrees"]
GRIP_ROT = rot(Z,yaw) @ rot(Y,-pitch) @ rot(X,-roll)
SHOULDER = PIVOTS["armR"]
ELBOW = V(1.38,27.35,110.72)
AXIS = GRIP_ROT.T @ unit(GRIP-ELBOW)
LENGTH = np.linalg.norm(GRIP-ELBOW)


def articulated(m, control, radii, dorsal, patches):
    """The pads and pressure bladder share transverse sections.

    Raised panels stop at the second knuckle, with a thinner fingertip pad
    on the final phalanx. Keep the contact side flexible and unarmoured.
    """
    p=np.asarray(control)
    x=np.linspace(0,1,len(p))
    # Smoothing the controls prevents the inside of a tightly
    # curled finger folding through itself where two phalanges meet.
    p[1:-1]=.22*p[:-2]+.56*p[1:-1]+.22*p[2:]
    spline=CubicSpline(x,p,bc_type="natural")
    steps=[0.,.1,.34,.66,.9,1.] if dorsal is None else [0.,.16,.38,.62,.84,1.]
    t=np.array([0.]+[a+(b-a)*h for a,b,c in patches for h in steps]+[1.])
    center=spline(t)
    tang=unit(spline.derivative()(t))
    if dorsal is None:
        v=unit(np.cross(Z,tang))
    else:
        v=unit(dorsal-(tang@dorsal)[:,None]*tang)
    side=np.cross(tang,v)
    r=np.interp(t,x,radii)
    angles=np.arange(-3,13)*tau/16
    crown=np.cos(angles)[None,:,None]*v[:,None,:]
    flank=.94*np.sin(angles)[None,:,None]*side[:,None,:]
    local=(crown+flank)*r[:,None,None]
    m.surface(center[:,None,:]+local,RUBBER,caps=True)
    for j,(_,_,c) in enumerate(patches):
        row=slice(1+j*6,7+j*6)
        height=np.outer([-.04,.09,.16,.16,.09,-.04],[.0,1.,1.,1.,1.,1.,.0])
        height[:,[0,6]]=-.04
        grid=center[row,None,:]+local[row,:7,:]*(1+height[:,:,None])
        m.surface(grid,c,wrap=False)


def glove(m, holding=True):
    """Palm facing inboard (-Y). The raked grip's centre is the local origin."""
    # An arched palm leaves a real cylindrical cavity around the handle.
    m.ell((-4.49,1.34,-.26),(3.47,3.14,4.58),RUBBER,18,10,2.55,axis=(.13,0,1.),u=X)
    m.ell((-1.19,3.38,-.22),(4.16,1.79,4.55),RUBBER,18,10,2.57)
    with m.at((-1.82,4.43,-.11),(-.16,.987,.02),-X):
        panel(m,O,(6.51,8.96,1.61),MID,(1.73,1.,1.59,1.01),.46,through=True)
        panel(m,(.17,-.06,.81),(5.85,8.22,.97),CREAM,(1.46,.89,1.31,.83),.28)
        rule(m,1.63,-.18,1.38,.71,6.08,ORANGE)
        for j in [-1,0,1]:
            rule(m,-.61,j*1.73,1.38,2.56,.34,STEEL,.29)
    for i,(z,s) in enumerate([(3.43,1.02),(1.09,1.06),(-1.31,.99),(-3.52,.89)]):
        # Index hooks the two-finger trigger. Ring and little fingers follow
        # the narrower lower part of the grip at a slight diagonal.
        reach = .6 if i==0 and holding else 0.
        p = np.array([[-1.11,3.29,0],[.9,3.42,.08],[2.51,2.89,.12],
                      [3.4,1.51,.09],[3.55+reach,.11,.01],
                      [3.36+reach,-1.24,-.06],[2.53+reach,-2.41,-.14],
                      [1.17+reach,-3.07,-.25],[.67+reach,-3.07,-.29]])
        if not holding:
            t = np.linspace(0,1,len(p))
            p[:,0]=[-1.1,.57,2.19,3.58,4.98,6.07,6.79,7.23,7.41]
            p[:,1]=[3.29,3.46,3.25,2.87,2.28,1.39,.34,-.85,-1.63]
            p[:,0]-=t*t*(.51*i+.39*(i==0))
            p[:,1]-=(i-.5)*.28*t
            p[:,2]+=(1.31-i)*t*.37
        p[:,:2]*=s
        p[:,0]+=.13*z-.28*(i==3)
        p[:,2]+=z
        r=np.array([1.18,1.26,1.23,1.21,1.12,1.14,1.11,1.08,.68])*s
        articulated(m,p,r,None,
                    [(.076,.335,CREAM),(.372,.613,ORANGE if i==0 else CERAMIC),
                     (.66,.927,STEEL if i==0 else STRAP)])
    # Thenar pad sits on the inboard side of the pistol grip. The thumb
    # curves past the index finger to rest just under the mode switch.
    p=np.array([[-6.31,.19,-.86],[-5.36,-1.88,-.05],[-4.02,-2.97,1.15],
                [-2.79,-3.29,2.21],[-1.25,-3.44,3.03],
                [-.17,-3.43,3.59],[.59,-3.3,3.75],[1.05,-3.19,3.71]])
    if not holding:
        p+=np.linspace([0.,0.,0.],[2.59,-.56,.01],len(p))
    articulated(m,p,[2.49,2.18,1.85,1.56,1.44,1.31,1.24,.76],
                V(-.14,-1.,.62),
                [(.08,.404,CERAMIC),(.459,.734,ORANGE),(.79,.955,STRAP)])


def upper(m, elbow, right):
    """Fore/aft contour of the pauldron clears the fixed shoulder bearing."""
    axis=unit(elbow-SHOULDER)
    length=np.linalg.norm(elbow-SHOULDER)
    with m.at(SHOULDER,axis,X):
        textile(m,[(2.1,6.81,6.64,0,0),(8.11,6.97,6.85,.07,0),
                   (14.9,6.27,6.31,.19,0),(19.4,6.13,6.02,.38,0),
                   (21.2,5.86,5.83,.14,0),(23.9,5.74,5.69,.17,0),
                   (25.2,5.89,5.79,.32,0),(length,5.42,5.18,.06,0)],
                WEAVE,folds=6,depth=.57,n=24,bias=1.49)
        m.ell((0,0,2.56),(7.87,7.51,9.72),INK,24,12,2.33)
        q=circle(28,2.28)
        rows=[]
        for h,rx,ry,rake in [(-7.61,2.53,2.48,0.),(-6.89,4.57,4.58,0.),
                         (-5.11,6.61,6.22,.3),(-2.54,7.82,7.43,.43),
                         (.11,8.19,7.83,.66),(4.34,8.28,7.65,1.1),
                         (7.79,7.78,7.49,1.45),(8.59,7.53,7.21,1.63),
                         (8.94,7.01,6.78,1.66)]:
            rows.append(np.column_stack((rx*q[:,0],ry*q[:,1],h-rake*q[:,1])))
        m.surface(rows,[CERAMIC,CREAM,CREAM,CREAM,CREAM,CREAM,CREAM,CERAMIC,STEEL],caps=True)
        outline=[]
        for h,rx,ry in [(7.19,7.69,7.38),(7.51,7.98,7.72),
                        (8.93,7.58,7.41),(9.22,7.15,6.91),(10.12,6.89,6.73)]:
            outline.append(np.column_stack((rx*q[:,0],ry*q[:,1],h-1.53*q[:,1])))
        m.surface(outline,[NAVY,ORANGE,ORANGE,NAVY,NAVY])
        with m.at((0,-7.21,2.14),-Y,-X):
            panel(m,O,(10.63,11.29,1.69),NAVY,(2.44,1.63,2.76,2.76),.31,through=True)
            panel(m,(0,.08,.89),(9.78,10.41,.83),CREAM,(2.29,1.41,2.44,2.44),.18)
            if right:
                serial(m,"01",(-.11,.89,1.42),4.07,NAVY)
                rule(m,.05,-2.67,1.42,6.34,.78,ORANGE)
            else:
                badge(m,(0,-.95,1.38),Z,8.78,ORANGE,NAVY)
            for s in [-1,1]:stud(m,(3.45*s,-2.65,1.39),Z,.31,STEEL)
        with m.at((7.83,-.41,2.31),X,Y):
            panel(m,O,(4.69,6.13,1.04),CERAMIC,1.14,.22)
            panel(m,(0,0,.46),(3.94,5.17,.74),NAVY,.82,.16)
            for j in [-1,0,1]:
                rule(m,0,j*1.13,.92,2.1,.52,MINT if j<0 else STEEL)
        m.disc((.19,0,22.51),Z,(6.53,6.49),3.06,NAVY,.45,20,power=2.26)
        m.disc((.19,0,22.27),Z,(6.62,6.56),.83,ALLOY,.17,20,power=2.26)
        with m.at((.03,-5.74,17.67),-Y,-X):
            panel(m,O,(7.81,10.16,1.8),CLOTH,1.43,.36,through=True)
            panel(m,(0,.91,.74),(7.44,7.27,1.21),WEAVE,1.19,.3)
            panel(m,(0,2.77,1.39),(6.77,2.64,.67),STRAP,.47,.15)
            rule(m,0,2.74,1.82,3.3,.56,TEAL)
    # Soft bellows carry the outer hard elbow plate through the bend.
    m.ell(elbow,(6.39,5.96,6.4),RUBBER,20,12,2.3)
    m.ell(elbow+V(-1.52,.03,-.11),(5.39,5.83,5.58),MID,18,9,2.27)
    with m.at(elbow+Y*5.31,Y,-X):
        panel(m,O,(9.44,9.52,2.38),NAVY,(2.51,2.51,1.74,1.74),.58,through=True)
        panel(m,(0,.19,1.03),(8.44,8.71,1.43),CERAMIC,(2.29,2.29,1.63,1.63),.36)
        m.disc((0,0,1.79),Z,3.07,.49,STEEL,.12,16,caps=(False,True))
        m.disc((0,0,2.07),Z,2.42,.56,INK,.11,16,caps=(False,True))
        stud(m,(0,0,2.45),Z,1.55,ALLOY,slot=True)


def gauntlet(m,length=LENGTH,fp=False,right=True):
    """Local longitudinal +Z points to the fingers. +X faces the dial."""
    with m.at(O,AXIS,Z):
        if fp:
            # Reach beyond the bottom of a wide camera without a severed cuff.
            path=curve((0,0,-26.),(0,-1.,-35.),(-8.,-5.,-44.),
                       (-16.,-8.,-54.),count=10)
            m.tube(path,np.linspace(5.45,7.36,len(path)),INK,18)
        textile(m,[(-length+1.21,5.13,4.99,0.,0.),
                   (-24.18,5.66,5.42,0.,0.),(-17.11,5.37,5.1,0.,0.),
                   (-11.26,4.33,4.2,0.,0.),(-5.21,3.92,3.58,0.,0.)],
                INK,folds=6,depth=.35,n=20)
        m.disc((0,0,-7.94),Z,(4.32,4.16),2.39,RUBBER,.41,20)
        m.disc((0,0,-9.05),Z,(4.75,4.61),1.59,ALLOY,.26,20)
        m.disc((0,0,-10.46),Z,(4.97,4.81),1.91,ORANGE,.31,20,power=2.27)
        m.disc((0,0,-11.22),Z,(5.04,4.84),.61,NAVY,.16,20,power=2.27)
        m.loft([(-24.33,5.21,4.97),(-23.92,6.16,5.89),(-23.35,6.31,6.04),
                (-21.71,6.4,6.16),(-16.21,5.92,5.86),(-12.27,5.14,5.08),
                (-11.57,4.79,4.62)],CREAM,24,2.45)
        m.disc((0,0,-23.52),Z,(6.49,6.24),1.44,NAVY,.31,20,power=2.43)
        m.disc((0,0,-23.09),Z,(6.57,6.31),.52,TEAL,.11,20,power=2.43)
        with m.at((5.33,1.46,-17.81),(.94,.32,.089),Z):
            panel(m,O,(10.66,7.84,2.17),NAVY,(1.63,1.63,1.21,1.21),.37,through=True)
            panel(m,(0,0,1.14),(9.62,6.91,.96),ALLOY,1.18,.21)
            panel(m,(0,0,1.51),(8.91,6.29,.81),BLACK,.93,.19)
            if right:
                for j in range(7):
                    rule(m,(j-3)*1.04,-1.43,1.99,.67,.91,MINT if j<5 else MID,.23)
                serial(m,"83",(-1.91,.94,1.99),2.52,ICE)
                for j in [0,1,2]:
                    rule(m,2.19,.13+.77*j,1.99,2.41,.31,
                         ORANGE if j==2 else TEAL)
            else:
                badge(m,(0,-.86,1.99),Z,5.97,YELLOW,TEAL)
            if fp:
                for j in [-1,1]:
                    panel(m,(j*1.51,3.89,.75),(2.26,1.32,.77),ORANGE,.27,.12)
        with m.at((.32,-5.66,-17.46),(.09,-1,.12),Z):
            panel(m,O,(8.37,6.38,1.43),CERAMIC,1.01,.29)
            for j in [-1,0,1]:
                rule(m,-.46,j*1.22,.82,4.56,.51,MID,.72)
            rule(m,3.19,.07,.83,.51,3.77,ORANGE)


def arm(right):
    m=Mesh("armR" if right else "armL")
    with m.at(matrix=np.diag([1,1 if right else -1,1])):
        if right:
            elbow,grip,rotate = ELBOW,GRIP,GRIP_ROT
        else:
            elbow=V(-2.18,27.36,111.81)
            grip=V(10.62,27.74,81.33)
            rotate=frame(grip-elbow,Y) @ frame(AXIS,Y).T
        upper(m,elbow,right)
        with m.at(grip,matrix=rotate):
            gauntlet(m,float(np.linalg.norm(grip-elbow)),right=right)
            glove(m,right)
    return m


def first_person():
    m=Mesh("glove")
    gauntlet(m,fp=True)
    glove(m)
    return m


if __name__ == "__main__":
    arm(False).save()
    arm(True).save()
    first_person().save()
