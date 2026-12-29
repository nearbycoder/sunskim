"""Original stencil lettering and instrument readouts built from indexed geometry."""
import math
import numpy as np
from mesh import rgb
from hardware import (IVORY, INOX, FRAME, CARBON, STEEL, SEAL, VOID, LCD, MINT, LAMP,
                      AMBER, GLASS, TEAL, ORANGE, plate)


# Upright stencil cut to a 10-unit cap. The bridges across R, A and 0
# hold the counters in place when cut into a single sheet of sign material.
GLYPHS = {
    "R": (7.1,[
        [(0,0),(1.9,0),(1.9,8.25),(3.89,8.25),(3.89,10),(0,10)],
        [(4.48,8.25),(4.97,8.25),(5.32,7.9),(5.32,6.1),(4.91,5.68),
         (2.36,5.68),(2.36,3.94),(3.41,3.94),(5.23,0),(7.28,0),(5.37,3.99),
         (6.04,4.15),(7.1,5.32),(7.1,8.63),(5.73,10),(4.48,10)]]),
    "E": (6.4,[[(0,0),(6.4,0),(6.4,1.77),(1.96,1.77),(1.96,4.22),(5.67,4.22),
                 (5.67,5.96),(1.96,5.96),(1.96,8.26),(6.4,8.26),(6.4,10),(0,10)]]),
    "L": (6.1,[[(0,0),(6.1,0),(6.1,1.82),(1.96,1.82),(1.96,10),(0,10)]]),
    "A": (8.0,[
        [(0,0),(2.02,0),(2.54,2.02),(5.04,2.02),(4.61,3.78),(2.98,3.78),
         (4,7.7),(4.99,10),(2.88,10)],
        [(4.28,6.73),(6.01,0),(8.04,0),(5.33,9.61)]]),
    "Y": (7.7,[[(0,10),(2.13,10),(3.85,5.79),(5.57,10),(7.7,10),(4.82,3.96),
                 (4.82,0),(2.89,0),(2.89,3.96)]]),
    "0": (7.4,[]),
    "1": (4.5,[[(0,8.55),(2.65,10),(4.37,10),(4.37,0),(2.43,0),(2.43,7.74),(0,6.47)]]),
    "2": (7.1,[[(0,0),(7.1,0),(7.1,1.78),(1.97,1.78),(1.97,2.8),(7.1,5.53),
                 (7.1,8.58),(5.67,10),(1.42,10),(0,8.58),(0,7.23),(1.92,7.23),
                 (1.92,7.92),(2.31,8.31),(4.82,8.31),(5.19,7.94),(5.19,6.49),
                 (0,3.69)]]),
    "4": (7.6,[[(0,2.24),(4.41,2.24),(4.41,0),(6.31,0),(6.31,2.24),(7.62,2.24),
                 (7.62,3.96),(6.31,3.96),(6.31,6.88),(4.41,6.88),(4.41,3.96),
                 (2.08,3.96),(5.3,10),(3.17,10),(0,3.91)]]),
    "7": (6.8,[[(0,8.19),(4.57,8.19),(1.39,0),(3.47,0),(6.8,8.22),(6.8,10),(0,10)]]),
    ".": (1.9,[[(0,0),(1.9,0),(1.9,1.88),(0,1.88)]]),
    "-": (4.4,[[(0,4.13),(4.4,4.13),(4.4,5.96),(0,5.96)]]),
}
HALF = [(3.4,0),(1.64,0),(0,1.64),(0,8.36),(1.64,10),(3.4,10),
        (3.4,8.24),(2.44,8.24),(1.96,7.76),(1.96,2.24),(2.44,1.76),(3.4,1.76)]
GLYPHS["0"][1].extend([HALF,[(7.4-x,y) for x,y in HALF]])


def letters(m, p, text, height, color=IVORY, *, gap=1.55, depth=0, side=None):
    """Layout is centred on p. The advance goes toward -Y on a +X plate."""
    offset = -.5*(sum(GLYPHS[ch][0] for ch in text)+(len(text)-1)*gap)
    for ch in text:
        width,paths = GLYPHS[ch]
        for path in paths:
            shape = (np.array(path)+(offset,-5))*height*.1
            m.badge(p,shape,depth,color,side=side)
        offset += width+gap


def line(m,p,q,width,col):
    """Flush silk screen stroke facing +X, independent of line orientation."""
    x,y,z = p
    d = np.array([q[0]-y,q[1]-z])
    r = np.array([-d[1],d[0]])*(width*.5/np.linalg.norm(d))
    m.badge((x,y,z),np.array([r,d+r,d-r,-r])*(-1,1),0,col)


def scope(m,p,width,*,compact=False):
    """Surface radar with a contact marker, range marks and a strength history.

    The width is a physical measure on the screen glass. All subpixel details
    retain at least 1/16 cm of relief through the fixed-point web format.
    """
    scale = width/100
    def xy(u,v):
        return -u*scale,v*scale
    def xyline(u,v,a,b,t=.52,c=TEAL,x=.25):
        line(m,(x,*xy(u,v)),xy(a,b),t*scale,c)
    def mark(u,v,w,h,c,x=.44):
        m.panel((x,*xy(u,v)),(0,w*scale,h*scale),c,base=False)
    def arc(u,v,r,t,start,end,c,x=.44):
        with m.at((x,*xy(u,v)),y=90):
            length = max(3,round((end-start)*r/110))
            # Project the ring against the glass without side faces.
            m.spin([(r*scale,0),((r-t)*scale,0)],c,length,
                   arc=(start+90,end+90),caps=False)
    with m.at(p):
        m.panel((-.55,0,0),(1.1,width,width*.57),GLASS,base=False)
        # Grid and major range rules. Keep the reticle off-centre.
        for i in range(-4,5):
            xyline(-19+6*i,-22,-19+6*i,22,.32,rgb("1B4346"))
        for i in range(-3,4):
            xyline(-45,6*i,7,6*i,.32,rgb("1B4346"))
        for a in (0,90,180,270):
            arc(-19,0,20,.64,a+5,a+85,LCD)
            arc(-19,0,11.9,.54,a+2,a+88,TEAL)
        for a in range(0,360,15 if not compact else 30):
            c,s = math.cos(math.radians(a)),math.sin(math.radians(a))
            r = 18.1 if a%90 else 15
            xyline(-19+c*r,s*r,-19+c*21,s*21,.75,LCD,.59)
        xyline(-19,0,-5,12,.85,MINT,.72)
        arc(-8,9.4,3.4,1.23,0,360,AMBER,.91)
        mark(-19,0,5.9,.78,LAMP,.85)
        mark(-19,0,.78,5.9,LAMP,.85)
        for u,v in ((-29,-8),(-31,4),(-16,14),(-11,-7)):
            mark(u,v,1.7,1.7,LCD,.63)
        mark(9,0,.58,46,TEAL)
        mark(29,21,30,1.24,LCD)
        letters(m,(.6,*xy(28.6,10.5)),"24.1",9*scale,LAMP,gap=1.2)
        mark(29,.5,30,.5,TEAL)
        for i,h in enumerate((4,7,6,8,6,3,6,10,14,13,11,9)):
            mark(15+i*2.53,-19+h*.5,1.65,h,AMBER if i==8 else LCD)
        for i in range(4):
            mark(-46,(-19+4*i),1.1,2.5,LCD)
        for s in (-1,1):
            mark(43,24*s,4,.84,LCD)


def switch(m,p,r):
    """Guarded confirmation switch. p is the centre of the active surface."""
    with m.at(p,y=90):
        m.drum(r*1.68,-r*1.4,-r*.48,SEAL,12,.55)
        m.drum(r*1.5,-r*.63,-r*.34,INOX,16,.52)
        m.drum(r*1.19,-r*.42,-r*.2,CARBON,16)
        m.drum(r,-r*.28,0,MINT,16,.47)
        for a in (0,180):
            m.ring(1.55*r,.22*r,-.65*r,.46*r,ORANGE,6,arc=(a+46,a+134),b=.35)
    line(m,(p[0]+.2,p[1]+.59*r,p[2]+.04*r),(p[1]+.12*r,p[2]-.39*r),.24*r,VOID)
    line(m,(p[0]+.23,p[1]+.22*r,p[2]-.4*r),(p[1]-.58*r,p[2]+.42*r),.24*r,VOID)


def keypad(m,p,*,rows=2,columns=5,pitch=9):
    """Rows of mechanical keys with an amber isolator and lock indicator."""
    with m.at(p):
        width,height = (columns+.44)*pitch,(rows+.45)*pitch
        plate(m,(0,0,0),(2,width,height),SEAL,pitch*.29,.39)
        for i in range(columns):
            for k in range(rows):
                c = (ORANGE if i==columns-1 else STEEL) if not k else FRAME
                z = (k-.5*(rows-1))*pitch
                y = (.5*(columns-1)-i)*pitch
                plate(m,(1.4,y,z),(2,pitch*.78,pitch*.71),c,.67,.38)
                m.panel((2.55,y,z),(0,pitch*.36,pitch*.102),
                        LCD if i==0 and k else INOX,base=False)
