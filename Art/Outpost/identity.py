"""Shared enamel, glass, logos, fixtures and custom display lettering."""
import math
import numpy as np

from mesh import rgb

# Enamel, soft seals and exposed alloys.
IVORY  = rgb("FFF0CD", .36)
WHITE  = rgb("FFF9E9", .29)
PEARL  = rgb("E7D7B8", .43)
SAND   = rgb("C6AD8C", .49)
ORANGE = rgb("FF632B", .36)
EMBER  = rgb("CC3D23", .43)
GOLD   = rgb("FFB441", .32)
TEAL   = rgb("23C4AF", .31)
TURQ   = rgb("117E86", .36)
RUBBER = rgb("122338", .77)
INK    = rgb("0B162D", .63)
NAVY   = rgb("213857", .40)
SLATE  = rgb("365170", .36)
STEEL  = rgb("607997", .31)
SILVER = rgb("A8BCC7", .26)
BLUE   = rgb("5187EF", .22)
GLASS  = rgb("373B99", .16)
WINE   = rgb("322858", .23)
BLACKGLASS = rgb("0B2D48", .16)

# Signal optics.
MINT   = rgb("69FFE2", glow=1.8)
SPARK  = rgb("E7FFF0", glow=2.1)
CYAN   = rgb("33DAF3", glow=1.25)
AQUA   = rgb("16DCBD", glow=.75)
HONEY  = rgb("FFCF61", glow=1.55)
HOT    = rgb("FF5426", glow=2.55)
LIT    = rgb("FFF1C9", glow=.64)


def bolt(m, pos, r=3, c=SILVER, *, detail=False):
    """A captive nut with an optional recess and screw slot, axis +X."""
    with m.at(pos,y=90):
        if detail:
            m.drum(r*1.27,-.18*r,.16*r,RUBBER,8)
        m.drum(r,.05*r if detail else -.2*r,.38*r,c,6)
        if detail:
            with m.at((0,0,.405*r),z=32):
                m.box((0,0,0),(1.3*r,.24*r,.1*r),NAVY)


def vent(m, p, width, height, n=4, *, c=SLATE, r=None, depth=3.2):
    """Louvered slot inset with a single dark backing."""
    r = r or min(width,height)*.16
    m.panel(p,(depth,width,height),RUBBER,.18*depth,r,2,base=False)
    x,y,z = p
    spacing = height*.83/n
    for i in range(n):
        h = (i-(n-1)*.5)*spacing
        with m.at((x+.57*depth,y,z+h),y=-20):
            m.panel((0,0,0),(depth*.68,width*.82,spacing*.43),c,base=False)


def chevron(m,p,w,h,d,c,*,angle=0,b=0):
    """Solid directional chevron, normally pointing to screen right."""
    with m.at(p,x=-angle):
        path = [(-.5,.5),(.025,.5),(.5,0),(.025,-.5),(-.5,-.5),(-.04,0)]
        m.badge((0,0,0),np.array(path)*(w,h),d,c,b)


def comet(m,p,width,c=ORANGE,*,star=GOLD,depth=1.2):
    """SUNSKIM's orbital sunrise mark, constructed from four solid pieces."""
    with m.at(p):
        k = width/100
        a = np.linspace(.035,math.pi-.035,13)
        disk = np.column_stack([9+32*np.cos(a),32*np.sin(a)+1.5])
        m.badge((0,0,0),disk*k,depth,c)
        m.badge((0,0,0),np.array([(-49,-2),(49,-2),(39,-12),(-32,-12)])*k,depth,c)
        m.badge((0,0,0),np.array([(-23,-16),(34,-16),(22,-26),(-6,-26)])*k,depth,c)
        if star is not None:
            st = [(-35,30),(-32,20),(-24,17),(-32,14),(-35,4),(-38,14),(-46,17),(-38,20)]
            m.badge((0,0,0),np.array(st)*k,depth,star)


# Original forward-slanting display alphabet. Outer and inner shapes are
# split at the counters for genuine openings through the extruded type.
GLYPHS = {
    'R': (8.5, [
        [(0,0),(2.25,0),(2.25,7.95),(4.9,7.95),(4.9,10),(0,10)],
        [(4.9,7.95),(5.44,7.87),(5.86,7.54),(6,7.1),(6,6.65),(5.81,6.13),
         (5.45,5.84),(4.9,5.72),(2.25,5.72),(2.25,3.72),(3.74,3.72),
         (5.95,0),(8.62,0),(6.1,3.91),(7.1,4.26),(7.86,5.08),(8.22,6.2),
         (8.22,7.6),(7.93,8.61),(7.28,9.4),(6.33,9.88),(5.55,10),(4.9,10)]
    ]),
    'E': (7.2, [[(0,0),(7.2,0),(7.2,2.1),(2.3,2.1),(2.3,4.05),(6.55,4.05),
                   (6.55,6.08),(2.3,6.08),(2.3,7.9),(7.2,7.9),(7.2,10),(0,10)]]),
    'L': (6.85, [[(0,0),(6.85,0),(6.85,2.2),(2.36,2.2),(2.36,10),(0,10)]]),
    'A': (9.5, [
        [(0,0),(2.43,0),(3.02,1.86),(4.76,1.86),(4.76,3.85),
         (3.61,3.85),(4.76,7.73),(4.76,10),(3.41,10)],
        [(9.52,0),(7.09,0),(6.5,1.86),(4.76,1.86),(4.76,3.85),
         (5.91,3.85),(4.76,7.73),(4.76,10),(6.11,10)]
    ]),
    'Y': (9.0, [[(0,10),(2.55,10),(4.53,5.96),(6.52,10),(9.05,10),
                   (5.75,3.91),(5.75,0),(3.31,0),(3.31,3.91)]]),
    '1': (5.1, [[(.02,8.38),(2.79,10),(4.85,10),(4.85,0),(2.38,0),
                   (2.38,7.16),(.02,5.96)]]),
    '0': (8.4, []),
}
_halfzero = [(4.2,0),(2.76,0),(1.58,.23),(.69,.85),(.15,1.86),(0,3.15),
             (0,6.85),(.15,8.14),(.69,9.15),(1.58,9.77),(2.76,10),(4.2,10),
             (4.2,7.93),(3.45,7.93),(2.77,7.76),(2.39,7.32),(2.28,6.75),
             (2.28,3.25),(2.39,2.68),(2.77,2.24),(3.45,2.07),(4.2,2.07)]
GLYPHS['0'][1].extend([_halfzero,[(8.4-u,v) for u,v in _halfzero]])


def letters(m,p,text,height,c=IVORY,*,depth=2,side=None,gap=1.25,slant=.095):
    """Geometric wordmark. p is the word's visual centre on a +X face."""
    span = sum(GLYPHS[k][0] for k in text)+gap*(len(text)-1)
    start = -span/2
    for ch in text:
        width,paths = GLYPHS[ch]
        for path in paths:
            pts = [(u+start+slant*(v-5),v-5) for u,v in path]
            m.badge(p, np.array(pts)*(height/10), depth,c,side=side)
        start += width+gap


def grip(m,p,w,h,c=ORANGE,*,r=2.5):
    """U handle projecting from a gasket on the X side of an enclosure."""
    x,y,z = p
    a = w/2
    path = [(x,y+a,z),(x+h*.68,y+a,z),(x+h*.9,y+a*.93,z),
            (x+h,y+a*.8,z),(x+h,y-a*.8,z),(x+h*.9,y-a*.93,z),
            (x+h*.68,y-a,z),(x,y-a,z)]
    m.hose(path,r,c,8,caps=False)
    for d in [-a,a]:
        m.rod((x-1,y+d,z),(x+2,y+d,z),1.58*r,RUBBER,8)


def face_lamp(m,p,w,h,c=MINT,*,d=2,border=RUBBER):
    x,y,z = p
    r = min(w,h)*.44
    m.panel((x,y,z),(d,w,h),border,d*.21,r,2,base=False)
    m.panel((x+d*.56,y,z),(d*.46,w-r*.75,h-r*.75),c,0,r*.68,2,base=False)


def happy(m,p,width,ink=INK,*,depth=1):
    """Two capsule eyes and a curved smile on a parcel-terminal screen."""
    x,y,z = p
    for sign in (-1,1):
        m.panel((x,y+sign*.224*width,z+.055*width),
                (depth,.112*width,.26*width),ink,0,.055*width,3,base=False)
    a = np.deg2rad(np.linspace(215,325,10))
    arc = np.c_[np.cos(a),np.sin(a)]
    smile = np.vstack([arc*.177,arc[::-1]*.129])
    m.badge((x,y,z-.01*width),smile*width,depth,ink)
