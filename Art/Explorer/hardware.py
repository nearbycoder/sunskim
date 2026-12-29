"""Shared interface for the interchangeable field tools. The hand wraps
around (0,0,0) and each drive shaft is centred on the X axis at Z=7."""
from fittings import *

def grip(m,accent,trim,*,short_guard=False):
    # Raked grip, overmoulded contact patches and steel pin.
    m.loft([(-8.73,3.44,2.89,-1.27,0),(-6.12,3.08,2.76,-.92,0),
            (-3.6,2.78,2.47,-.55,0),(1.17,2.82,2.55,.16,0),
            (5.77,3.24,2.78,.82,0),(7.43,4.51,3.34,1.15,0)],RUBBER,20,2.78)
    for s in (-1,1):
        with m.at((.09,s*2.4,0),s*Y,X):
            with m.at(matrix=rot(Z,-s*-8.3)):
                m.box(O,(4.74,12.32,1.03),MID,1.8,.32,2)
                for j in range(4):
                    m.box((.03,(j-1.5)*2.28,.46),(3.21,.79,.49),SEAL,.32,.12,1)
    # Replaceable battery, charge contacts and spring catch.
    m.box((.03,0,-8.28),(12.39,8.94,3.04),NAVY,2.81,.83,3)
    m.box((.09,0,-9.61),(13.38,9.28,2.59),accent,2.66,.77,3)
    m.box((.11,0,-11.23),(12.81,8.95,2.39),STEEL,2.38,.67,3)
    m.box((.19,0,-12.29),(10.73,7.36,.86),SEAL,2.08,.32,2)
    for s in (-1,1):
        with m.at((.11,s*4.37,-10.21),s*Y,X):
            m.box(O,(6.35,2.19,.86),NAVY,.89,.22,2)
            m.box((-.02,0,.45),(4.62,1.03,.35),trim,.45,.13,2)
    meter(m,(-6.39,0,-9.73),-X,5.39,1.91,u=-Y,count=3,lit=2)
    # Thumb stop and trigger. The lower guard doubles as a hanging loop.
    m.box((2.7,0,7.51),(17.6,8.67,2.27),NAVY,2.34,.66,3)
    path=[(4.42,0,-8.13),(6.88,0,-7.76),(9.1,0,-6.79),(10.44,0,-4.92),
          (10.85,0,-2.13),(10.88,0,3.69),(11.78,0,5.27),(13.37,0,6.43)]
    if short_guard:
        path[-2:]=[(11.41,0,5.27),(11.93,0,6.91)]
    m.tube(path,np.tile([1.88,1.04],(len(path),1)),NAVY,10,u=Y,power=3.05)
    m.box((10.98,0,-.1),(1.91,4.21,5.46),accent,.86,.57,2)
    trigger=curve((4.44,0,6.6),(3.31,0,3.65),(4.64,0,2.32),(5.17,0,2.04),count=8)
    m.tube(trigger,np.tile([1.75,.68],(len(trigger),1)),TANGERINE,8,u=Y,power=2.68)

def status(m,p,axis,accent,kind,*,scale=1):
    # Small relative-thickness display, readable from behind the tool.
    with m.at(p,axis,-Y):
        s=scale
        m.box(O,V(10.28,5.34,2.45)*s,NAVY,1.75*s,.55*s,3)
        m.box(V(0,.08,1.08)*s,V(9.45,4.39,1.1)*s,ALLOY,1.35*s,.36*s,3)
        m.box(V(0,.13,1.52)*s,V(8.87,3.86,.61)*s,SEAL,1.19*s,.26*s,3)
        for i in range(4):
            h=1.02+i*.35
            m.box(V(-2.97+i*1.16,-.93+h/2,1.86)*s,V(.73,h,.15)*s,
                  MINT if i<3 else STEEL,.22*s,.04*s,2)
        m.box(V(2.27,-.84,1.86)*s,V(2.42,.37,.17)*s,accent,.14*s,.03*s,1)
        for i in range(kind+1):
            x=2.27+(i-kind*.5)*.69
            m.box(V(x,.5,1.88)*s,V(.41,1.11,.19)*s,ICE,.14*s,.04*s,1)

def shaft(m,x0,x1,r,c,b=.24,*,n=20,z=7.,y=0.,power=2.,caps=True):
    m.disc(((x0+x1)*.5,y,z),X,r,x1-x0,c,b,n,u=Y,power=power,caps=caps)

def coupling(m,x,r,c,trim=ALLOY,*,z=7.):
    # Captive twist-lock fitting with an alignment mark.
    for a,b,rs,col in [(-1.94,-1.08,.93,STEEL),(-1.21,1.12,1,c),(.9,1.69,.913,trim)]:
        shaft(m,x+a,x+b,r*rs,col,.23,z=z)
    m.box((x,0,z+r*.99),(1.61,1.67,.6),NAVY,.55,.18,2)

def ribs(m,x,y,z,count,*,step=1.26,tilt=18.,h=3.31,accent=STEEL):
    for side in [-1,1]:
        with m.at((x,y*side,z),side*Y,X):
            for i in range(count):
                with m.at(((i-(count-1)/2)*step,0,0),matrix=rot(Z,tilt*side)):
                    m.box(O,(step*.65,h,.63),NAVY,step*.265,.16,2,caps=(False,True))
                    m.box((-.08,0,.3),(step*.24,h*.74,.16),accent,step*.107,.06,1,caps=(False,True))

def rosette(m,p,axis,r,c,light,*,count=4):
    with m.at(p,axis):
        m.disc(O,Z,r,1.23,NAVY,.33,20)
        m.disc((0,0,.62),Z,r*.84,.95,c,.29,20)
        m.disc((0,0,1.1),Z,r*.57,.67,STEEL,.21,18)
        m.disc((0,0,1.44),Z,r*.42,.47,light,.15,16)
        bolt_circle(m,(0,0,1.08),Z,r*.708,count,r*.079,SEAL,45)
