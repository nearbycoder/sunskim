"""Common handpiece, field-replaceable drives and industrial markings."""
from fittings import *


def shaft(m,x0,x1,r,c,b=.16,*,n=20,z=7.,y=0.,power=2.,caps=True):
    m.disc(((x0+x1)*.5,y,z),X,r,x1-x0,c,b,n,u=Y,power=power,caps=caps)


def coupling(m,x,r,c=ORANGE,*,z=7.,y=0.,trim=ALLOY):
    """Captive quarter-turn collar on a detachable telescopic section."""
    with m.at((x,y,z),X,Y):
        m.loft([(-1.76,.78*r),(-1.41,.93*r),(-1.21,.97*r),(.88,r),
                (1.16,.93*r),(1.39,.79*r)],MID,16)
        m.disc((0,0,-.44),Z,r*1.06,1.37,c,.19,12)
        m.disc((0,0,.73),Z,r*1.02,.63,trim,.12,16)
        panel(m,(0,r*.94,-.11),(1.39,1.64,.78),NAVY,.28,.13,axis=Y,u=X)
        with m.at((0,r*.94+.44,-.11),Y,X):
            rule(m,0,0,0,.46,.91,WHITE)


def vents(m,p,axis,w,h,count,*,u=-X,inside=SEAL,lip=STEEL,slant=.7):
    with m.at(p,axis,u):
        pitch=w/count
        for i in range(count):
            x=(i-(count-1)*.5)*pitch
            rule(m,x,0,0,.63*pitch,h,inside,slant)
            rule(m,x+.22*pitch,0,.061,.12*pitch,h*.96,lip,slant)


def handpiece(m,i,accent=ORANGE,skin=CREAM):
    """Raked grip, battery shoe, load guard and rear model indicator.

    The minimum waist is designed to fit the four curled digits of armR.
    The contact area between the fingers and trigger is intentionally close.
    """
    m.loft([(-6.42,2.38,2.03,-.75,0),(-5.24,2.19,1.87,-.7,0),
            (-2.1,1.91,1.73,-.29,0),(2.62,1.98,1.77,.35,0),
            (4.65,2.18,1.91,.62,0),(6.31,3.32,2.43,.86,0)],RUBBER,18,2.52)
    for side in [-1,1]:
        with m.at((0,side*1.68,-.43),side*Y,-X):
            with m.at(matrix=rot(Z,side*7.4)):
                panel(m,O,(3.21,9.49,.37),INK,.66,.11)
                for j in range(7):
                    rule(m,.04,1.03*(j-3),.27,2.23,.42,SEAL,.14*side)
    # A removable power cell with a black rubber impact shoe.
    panel(m,(-.1,0,-6.29),(8.68,6.44,1.7),NAVY,1.19,.32,through=True)
    panel(m,(-.31,0,-7.67),(9.45,6.84,2.31),MID,1.43,.39,through=True)
    panel(m,(-.31,0,-8.79),(9.59,6.99,.84),accent,1.38,.19,through=True)
    panel(m,(-.33,0,-9.56),(9.24,6.73,1.07),RUBBER,1.39,.21,through=True)
    for side in [-1,1]:
        with m.at((-.19,side*3.32,-7.56),side*Y,-X):
            panel(m,O,(5.72,1.83,.53),NAVY,.37,.12)
            rule(m,0,0,.36,3.76,.65,CERAMIC)
    # Guard profile clears the working index finger even with glove pads.
    guard=[(2.83,0,-6.37),(5.31,0,-6.18),(7.08,0,-5.39),
           (7.91,0,-3.31),(8.46,0,2.41),(9.21,0,4.07),(10.43,0,5.42)]
    sweep(m,guard,1.19,.61,MID,u=Y,n=8)
    sweep(m,curve((3.19,0,5.92),(2.43,0,3.67),(3.53,0,2.48),count=6),
          1.35,.47,ORANGE,u=Y)
    # Slim overmoulded chassis with a separate, replaceable top cover.
    panel(m,(4.69,0,6.28),(17.41,6.43,2.16),NAVY,(1.89,1.17,1.17,1.89),.37,through=True)
    panel(m,(4.86,0,8.55),(17.13,7.04,4.47),skin,(1.53,1.19,1.19,1.53),.45,through=True)
    panel(m,(4.54,0,10.71),(14.85,6.18,.82),CERAMIC,1.17,.18)
    panel(m,(5.56,0,11.08),(9.53,4.61,.51),NAVY,.89,.13)
    panel(m,(3.79,0,11.51),(3.91,3.77,.69),accent,.49,.14)
    for k in [-1,0,1]:rule(m,3.79+.87*k,0,11.94,.31,2.33,BRONZE if accent==ORANGE else MID)
    rule(m,8.07,0,11.41,2.11,.64,MINT)
    # The amber status bar and numeric engraving identify the tool even
    # when the far end of the wand is hidden by the cleaning effect.
    with m.at((-3.17,-.19,9.12),(-.86,-.12,.52),-Y):
        panel(m,O,(7.8,5.15,2.61),BLACK,.91,.41,through=True)
        panel(m,(0,0,1.31),(7.32,4.71,.79),ALLOY,.77,.15)
        panel(m,(0,0,1.72),(6.97,4.32,.45),NAVY,.63,.12)
        serial(m,f"{i+1:02d}",(-1.21,.13,2.03),2.55,ICE)
        for j in range(4):
            rule(m,1.88,1.11-j*.7,2.03,1.77,.37,MINT if j<3 else accent)
        for x in [-2.71,2.71]:
            rule(m,x,-1.56,2.03,.51,.18,STEEL)
    for side in [-1,1]:
        with m.at(matrix=np.diag([1,side,1])):
            with m.at((3.8,3.39,8.54),Y,-X):
                panel(m,O,(11.41,3.93,.71),skin,(.74,1.19,.62,.69),.17)
                panel(m,(.71,0,.34),(7.97,2.31,.44),NAVY,.49,.11)
                rule(m,.89,.03,.64,5.59,.86,accent)
                for k in [-1,1]:stud(m,(k*5.06,.16,.44),Z,.29,MID)
            with m.at((11.51,3.32,8.52),Y,-X):
                m.disc(O,Z,1.91,.71,NAVY,.14,12,caps=(False,True))
                m.disc((0,0,.4),Z,1.41,.54,accent,.13,12,caps=(False,True))
                stud(m,(0,0,.71),Z,.86,STEEL,slot=True)


def telescopic(m,start,end,*,r=1.82,accent=ORANGE,c=STEEL,z=7.):
    """Nested aluminium extrusion, matte friction sleeve and service line."""
    span=end-start
    split=start+.47*span
    shaft(m,start,end,r*.81,ALLOY,.13,z=z,n=16)
    shaft(m,start,split,r,c,.13,z=z,n=20)
    shaft(m,start+1.3,split-1.42,r*1.06,NAVY,.17,z=z,n=18)
    coupling(m,split,r*1.29,accent,z=z)
    m.beam((start+.26,0,z+r),(split-.14,0,z+r),.28,ALLOY,8)
    m.beam((split+.39,0,z+.79*r),(end-.38,0,z+.79*r),.21,BRONZE,8)
    for side in [-1,1]:
        with m.at((start+span*.22,side*r*1.03,z),Y*side,-X):
            panel(m,O,(span*.28,1.22,.31),MID,.27,.11)
            rule(m,0,0,.24,span*.17,.43,accent)


def end_cap(m,p,axis,r,c=ORANGE):
    """Low profile service cover and hex spindle end on a transverse drive."""
    with m.at(p,axis):
        m.disc(O,Z,r,1.37,NAVY,.29,16)
        m.disc((0,0,.64),Z,.82*r,.69,c,.17,16,caps=(False,True))
        m.disc((0,0,1.06),Z,.59*r,.51,STEEL,.12,12,caps=(False,True))
        stud(m,(0,0,1.41),Z,.33*r,SILVER,slot=True)
        bolt_circle(m,(0,0,1.08),Z,.7*r,3,.063*r,BLACK,30)


def propeller(m,x,inner,outer,depth,*,count=11,turn=-28,c=ALLOY,trim=TEAL,z=7.):
    """Thin, curved axial blades. The root pitch is steeper than the tip."""
    with m.at((x,0,z),X,Y):
        m.disc(O,Z,inner*1.06,depth*1.14,NAVY,.3,20)
        m.disc((0,0,-depth*.54),Z,inner*.93,.61,c,.13,16)
        m.disc((0,0,-depth*.66),Z,inner*.58,.51,trim,.12,16)
        for i in range(count):
            with m.at(matrix=rot(Z,i*360/count)):
                t=np.linspace(0,1,7)
                phase=np.radians(turn*(t*.51+t*t*.49))
                r=inner*.91+(outer-inner*.91)*t
                path=np.stack((r*np.cos(phase),r*np.sin(phase),depth*(t-.52)*.18),axis=-1)
                arc=r*pi/count
                radius=np.column_stack((arc*.82,np.full_like(t,depth*.093)))
                m.tube(path,radius,[MID,c,c,c,c,trim,trim],8,u=Y,
                       power=2.83,twist=turn*1.1)
