"""Shared fabrication details. Dimensions in cm. Fixtures attach to +X."""
import numpy as np
from mesh import rgb, unit

# Interchangeable ceramic skins, passivated steel and black thermal breaks.
CHALK = rgb("F1EEE0", .49)
IVORY = rgb("DFDBCB", .52)
CLAY = rgb("C2BFB1", .51)
DUST = rgb("9D9D92", .65)
INOX = rgb("ACBABA", .29)
ALLOY = rgb("7E8D90", .33)
STEEL = rgb("536166", .44)
FRAME = rgb("38464C", .49)
CARBON = rgb("263035", .58)
SEAL = rgb("171E21", .77)
VOID = rgb("0D1418", .72)
COPPER = rgb("B96D40", .32)
BRONZE = rgb("875138", .42)
ORANGE = rgb("F36722", .44)
RUST = rgb("BD411A", .57)
GOLD = rgb("EFA042", .45)
GLASS = rgb("10292F", .18)
TEAL = rgb("166260", .34)
MINT = rgb("60E3D2", glow=1.42)
LCD = rgb("84DBC9", glow=.58)
LAMP = rgb("E6F9EA", glow=1.16)
AMBER = rgb("FFAF39", glow=1.65)
RED = rgb("FF4F24", glow=1.76)


def beam(m, a, b, w, d, paint, *, up=(0,0,1), chamfer=0):
    """Rectangular section with the depth axis pointing towards up."""
    a, b = np.asarray(a), np.asarray(b)
    line = unit(b-a)
    if abs(line @ up) > .999:
        up = (1,0,0) if abs(line[0]) < .9 else (0,1,0)
    side = unit(np.cross(up, line))
    with m.at((a+b)*.5, axes=np.column_stack([side, np.cross(line, side), line])):
        m.box((0,0,0), (w, d, np.linalg.norm(b-a)), paint, chamfer)


def plate(m, p, size, paint, cut=2, bevel=.4, *, side=None, base=False):
    """Sheared corners, folded edge and an optional backing for freestanding parts."""
    m.panel(p, size, paint, bevel, cut, 1, side=side, base=base)


def fastener(m, p, r=1.65, c=INOX, *, washer=False, n=6):
    """Captive external hex. A dark washer picks out service-access fasteners."""
    with m.at(p, y=90):
        if washer:
            m.drum(1.48*r, -.32*r, .19*r, SEAL, 8)
        m.drum(r, -.16*r, .54*r, c, n)


def vent(m, p, width, height, rows=5, *, c=STEEL, depth=2.5):
    """Straight louvres, open at the bottom and shadowed from above."""
    x,y,z = p
    m.panel((x-.18*depth,y,z), (.55*depth,width,height), VOID, base=False)
    step = height/(rows+.5)
    for k in range(rows):
        with m.at((x+.35*depth,y,z+step*(k-(rows-1)*.5)),y=-26):
            m.box((0,0,0), (depth,width*.93,step*.26), c)


def lightbar(m, p, w, h, c=MINT, *, depth=1.4, rim=SEAL):
    x,y,z = p
    m.panel(p, (depth,w,h), rim, base=False)
    e = min(w,h)*.19
    m.panel((x+depth*.61,y,z), (.3*depth,w-e*2,h-e*2), c, base=False)


def grab(m, p, span=26, rise=7, r=1.35, c=ORANGE):
    x,y,z = p
    s = span*.5
    m.hose([(x,y-s,z),(x+rise*.76,y-s,z),(x+rise,y-s+.24*rise,z),
            (x+rise,y+s-.24*rise,z),(x+rise*.76,y+s,z),(x,y+s,z)],r,c,6,caps=False)
    for j in (-1,1):
        m.rod((x-1,y+j*s,z),(x+rise*.32,y+j*s,z),r*1.68,CARBON,8)


def sunrise(m, p, width, c=ORANGE, line=None, depth=.45):
    """Small split sun. Shared by the mast, cases and route marker."""
    k = width/100
    t = np.linspace(0,np.pi,15)
    path = np.c_[4+31*np.cos(t), 31*np.sin(t)]
    m.badge(p, (path+(0,1.5))*k, depth, c)
    m.badge(p, np.array([(-50,-4),(50,-4),(44,-11),(-43,-11)])*k, depth, line or c)
    m.badge(p, np.array([(-34,-16),(36,-16),(29,-23),(-27,-23)])*k, depth, line or c)


def hazard(m, p, w, h, count, c=ORANGE, backing=SEAL, *, depth=.3):
    """Clipped diagonal paint in a recessed rectangular warning band."""
    x,y,z = p
    pitch = w/count
    m.panel((x-depth*.5,y,z), (depth*1.1,w,h), backing, base=False)
    for j in range(count):
        v = -w/2+j*pitch
        cut = min(pitch*.5,h*.81)
        m.badge((x+.16,y-v,z), [(0,-h*.5),(pitch*.45,-h*.5),
                (cut+pitch*.45,h*.5),(cut,h*.5)],0,c)


def arrow(m, p, w, h, c=CHALK, *, angle=0, thickness=.3):
    """Single wayfinding stencil. Positive angle turns towards +Z."""
    with m.at(p, x=-angle):
        path = [(-.5,.11),(.12,.11),(-.04,.5),(.12,.5),(.5,0),(.12,-.5),
                (-.04,-.5),(.12,-.11),(-.5,-.11)]
        m.badge((0,0,0), np.array(path)*(w,h), thickness, c)
