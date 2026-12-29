"""Axial spin mop, pressure reservoir and grouped microfibre strips."""
from hardware import *


LINEN = paint("F0EADD",173)
FELT = paint("CBD9CC",176)
REEF = paint("70B1AD",166)
WALE = paint("44878C",164)
SEAFOAM = paint("9BD6BF",164)
DYE = paint("236073",161)


def mop():
    m=Mesh("tool1")
    handpiece(m,1,TEAL)
    # Metered ceramic pump, water tank and a serviceable bleed screw.
    m.turned((0,0,6.51),X,[(11.36,2.86,2.48),(13.03,4.61,3.59),
             (16.48,4.97,3.92),(25.11,4.93,4.06),(29.51,4.14,3.53),
             (31.76,2.9,2.72)],CERAMIC,22,2.75,u=Y)
    shaft(m,13.55,15.09,(4.97,3.98),MID,z=6.61,power=2.79)
    shaft(m,25.53,27.22,(5.17,4.22),STEEL,z=6.61,power=2.79)
    shaft(m,26.16,26.67,(5.24,4.29),TEAL,.11,z=6.61,power=2.79)
    m.turned((0,0,12.43),X,[(11.79,2.7),(12.82,3.81),(15.24,4.54),
             (25.84,4.51),(27.46,4.08),(29.41,2.46)],PETROL,24,2.22,u=Y)
    for x in [14.61,26.19]:
        shaft(m,x-1.07,x+.98,4.82,CREAM,.29,z=12.43,power=2.25)
        shaft(m,x-.33,x+.33,4.91,ORANGE,.11,z=12.43,power=2.25)
    shaft(m,28.41,29.98,3.42,STEEL,.28,z=12.43)
    shaft(m,29.51,30.62,2.44,TEAL,.11,n=12,z=12.43)
    for side in [-1,1]:
        with m.at(matrix=np.diag([1,side,1])):
            with m.at((20.51,4.34,13.02),(0,1,.16),-X):
                panel(m,O,(9.23,4.04,.66),NAVY,.81,.16)
                panel(m,(0,0,.37),(8.53,3.27,.56),OCEAN,.52,.12)
                rule(m,1.31,0,.73,4.86,2.61,TEAL)
                for k in range(6):
                    rule(m,(k-2.5)*1.31,.21,.82,.22,1.59 if k%2 else 2.2,
                         ICE if k in [0,5] else AQUA)
            with m.at((20.91,4.89,6.87),Y,-X):
                panel(m,O,(10.81,4.01,.9),CREAM,.75,.16)
                vents(m,(0,0,.51),Z,6.58,2.,5,u=X,slant=.79)
            water=curve((11.88,3.13,12.14),(8.73,6.44,10.76),
                        (13.52,7.4,4.13),(24.26,6.27,1.17),
                        (30.61,2.83,5.86),count=16)
            m.tube(water,.63,TEAL,10)
            for j in [1,12]:
                m.beam(water[j],water[j+2],.91,ALLOY,12,.15)
                m.beam(water[j+1],water[j+2],.97,MID,12,.11)
    with m.at((20.46,0,16.77)):
        panel(m,O,(7.61,5.18,.87),NAVY,.83,.21)
        m.disc((0,0,.65),Z,2.06,.83,STEEL,.16,12)
        m.disc((0,0,1.11),Z,1.59,.49,ORANGE,.12,12)
        rule(m,0,0,1.44,2.38,.46,EMBER)
    coupling(m,31.08,3.41,TEAL)
    telescopic(m,32.04,52.86,r=1.76,accent=TEAL)
    m.turned((0,0,7),X,[(50.71,2.09),(51.69,2.91),(53.91,3.77),
             (55.74,5.71),(57.41,6.22),(57.97,5.97)],MID,24,u=Y)
    shaft(m,52.02,54.14,3.93,CREAM,.19)
    shaft(m,56.13,57.57,6.47,TEAL,.23)
    bolt_circle(m,(56.08,0,7),-X,5.64,6,.28,SILVER,30)
    return m


def tow(m, j, count, root, tip, length, width, thick, layer):
    """Individual flattened, slightly curled strips on a common retainer."""
    a=tau*(j+.33*layer)/count
    f,g=sin(j*13.18+4.5*layer),cos(j*33.91+.7*layer)
    t=np.array([0,.18,.34,.55,.71,.84,.93,1.])
    angle=a+np.radians(32.+4.*g)*(t*.56+.44*t*t)
    r=root+(tip-root)*(1-(1-t)**1.63)+.53*np.sin(pi*t*1.31+f)*t
    x=62.64+t*(length+.57*f)
    path=np.stack((r*np.cos(angle),r*np.sin(angle),x),axis=-1)
    # A ribbed strip has a thin leading edge. Staggered blue wear rows
    # reveal the direction of spin and the pale microfiber substrate.
    palettes=[(DYE,WALE,REEF,SEAFOAM),(FELT,FELT,LINEN,LINEN),
              (WALE,REEF,SEAFOAM,FELT),(PETROL,DYE,WALE,REEF)]
    c=palettes[((j+layer*2)//3)%4]
    color=[c[0],c[0],c[1],c[1],c[2],c[2],c[3],shade(c[3],.93)]
    widths=np.array([.57,.68,.83,.98,1.06,1.1,1.07,.93])*width
    depths=np.array([.74,.81,.92,.96,1.,.93,.68,.31])*thick
    m.tube(path,np.column_stack((widths,depths)),color,8,u=(-sin(a),cos(a),0),
           power=3.14,twist=13*layer+g*22,caps=(False,True))


def mop_head():
    m=Mesh("tool1spin")
    with m.at((0,0,7),X,Y):
        m.loft([(58.29,4.65),(59.34,6.72),(60.64,9.61),(61.51,10.58),
                (62.39,10.79),(63.26,10.64),(64.46,9.64)],
               [NAVY,STEEL,CREAM,CREAM,CREAM,CERAMIC,PETROL],32)
        m.disc((0,0,62.48),Z,10.99,1.01,TEAL,.21,32)
        m.disc((0,0,63.42),Z,10.91,.99,NAVY,.23,32)
        for j in range(10):
            with m.at(matrix=rot(Z,36*j)):
                with m.at((8.34,0,59.99),(.47,0,-1.),Y):
                    panel(m,O,(2.56,3.18,.69),MID,.49,.14)
                    rule(m,0,0,.43,.8,1.94,ORANGE if j%5==0 else TEAL)
        for layer,(count,r0,r1,length,width,thick) in enumerate([
                (39,9.46,14.17,10.88,1.19,1.26),(29,7.8,11.61,11.73,1.31,1.31),
                (21,5.87,8.34,12.62,1.34,1.29),(14,3.8,5.2,13.18,1.21,1.37),
                (7,1.41,2.17,13.5,1.11,1.37)]):
            for j in range(count):
                tow(m,j,count,r0,r1,length,width,thick,layer)
        m.ell((.06,0.,74.72),(1.84,1.77,2.19),FELT,12,8)
    return m
