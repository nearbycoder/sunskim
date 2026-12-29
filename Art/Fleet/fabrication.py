"""CNC-cut panels, structural sections, instrument markings and mounts.

A positive local Z faces out. For the right-hand side, use the 'y' basis,
where the first two coordinates on the plate are -X and Z respectively.
"""
import numpy as np
from geometry import I, Y, Z, unit, dot, basis, grid, cap, rod, disc
from finish import (BLACK, INK, VOID, GRAPHITE, STEEL, CHROME, COPPER, BRASS, ORANGE, CARBON)


def axes(u, v):
    """Build an orthonormal frame from the desired horizontal and vertical."""
    u = unit(np.asarray(u, float))
    n = unit(np.cross(u, v))
    return np.array([u, np.cross(n, u), n])


def convex(poly):
    xy = np.asarray(poly, float)
    edge = np.roll(xy, -1, 0) - xy
    if np.sum(xy[:, 0]*edge[:, 1] - xy[:, 1]*edge[:, 0]) < 0:
        return xy[::-1]
    return xy


def rect(w, h, cut=0.):
    x, y = w*.5, h*.5
    if cut <= 0:
        return [(-x, -y), (x, -y), (x, y), (-x, y)]
    r = min(cut, .95*x, .95*y)
    return [(-x+r, -y), (x-r, -y), (x, -y+r), (x, y-r),
            (x-r, y), (-x+r, y), (-x, y-r), (-x, -y+r)]


def inset(xy, dist):
    # Intersection of two consecutive parallel offsets of the original edges.
    prev = unit(xy-np.roll(xy, 1, axis=0))
    next_edge = np.roll(prev, -1, axis=0)
    norm = (prev+next_edge)[:, [1, 0]] * (-1, 1)
    step = norm / np.maximum(.01, 1+dot(prev, next_edge))[:, None]
    return xy + dist*step


def plate(m, xy, z0, z1, mat, centre=(0, 0, 0), rot=I, bevel=0., lean=(0, 0),
          side=None, trim=None):
    """Closed extruded panel. Its planar top may be offset to taper the ends."""
    xy = convex(xy)
    br = basis(rot)
    def row(path, z):
        return np.c_[path, np.full(len(path), z)] @ br + centre
    edge = mat if side is None else side
    tint = mat if trim is None else trim
    b = min((z1-z0)*.45, bevel)
    if b > 0:
        inner = inset(xy, b)
        vertices = [row(inner, z0), row(xy, z0+b),
                    row(xy+lean, z1-b), row(inner+lean, z1)]
        colours = [edge, edge, tint]
    else:
        vertices = [row(xy, z0), row(xy+lean, z1)]
        colours = [edge]
    for i, col in enumerate(colours):
        grid(m, vertices[i:i+2], col, flat=True)
    cap(m, vertices[0], edge, br[2], flip=True)
    cap(m, vertices[-1], mat, br[2])


def block(m, centre, dims, mat, cut=0., bevel=0., rot=I, **kwargs):
    w, h, depth = dims
    plate(m, rect(w, h, cut), -depth/2, depth/2, mat, centre, rot, bevel, **kwargs)


def patch(m, centre, xy, mat, rot=I, height=0.):
    """Single-sided physical inlay with a specified offset from its substrate."""
    br = basis(rot)
    xy = convex(xy)
    p = np.c_[xy, np.full(len(xy), height)] @ br + centre
    # Tiny rectilinear detailing need not have a centre vertex.
    tri = [[0, j, j+1] for j in range(1, len(xy)-1)]
    m.add(p, br[2], mat, tri)


def label(m, centre, width, height, mat, cut=0., rot=I, lift=0.):
    patch(m, centre, rect(width, height, cut), mat, rot, lift)


def signed_panel(m, centre, w, h, mat, rot=I, skew=0., gap=0.):
    x = w*.5
    patch(m, centre, [(-x,-h/2), (x,-h/2), (x+skew,h/2), (-x+skew,h/2)], mat, rot, gap)


def beam(m, a, b, width, depth, mat, up=Z, cut=.7, bevel=.35):
    """Rectangular strut along the line from a to b, up controls thickness."""
    a, b = np.array(a), np.array(b)
    axis = b-a
    if np.linalg.norm(np.cross(unit(axis), up)) < .001:
        up = Y
    br = axes(axis, np.cross(up, axis))
    block(m, (a+b)/2, (np.linalg.norm(axis), width, depth), mat, cut, bevel, br)


def piston(m, a, b, r, sleeve=COPPER, n=8):
    """Hydraulic ram with a plated shaft, ferrule, seal and two eyes."""
    a, b = np.asarray(a), np.asarray(b)
    def at(t):
        return a+(b-a)*t
    rod(m, a, b, r*.58, CHROME, n)
    rod(m, at(.30), at(.95), r, sleeve, n)
    for u, v, col in [(.26, .34, BLACK), (.35, .39, BRASS), (.82, .94, GRAPHITE)]:
        rod(m, at(u), at(v), r*1.14, col, n)


def bolt(m, centre, radius=.85, rot=I, colour=STEEL, socket=BLACK):
    br = basis(rot)
    disc(m, centre, radius, .62, colour, br, 6, 0)
    patch(m, centre, [(radius*.48, 0), (radius*.24, radius*.415), (-radius*.24, radius*.415),
                      (-radius*.48, 0), (-radius*.24, -radius*.415), (radius*.24, -radius*.415)],
          socket, br, .45)


def fuselage(m, stations, mat, *, cy=0., rot=I, offset=(0, 0, 0), facets=None, smooth=False):
    """Loft a chamfered octagonal section along X, with independently sized chines.

    Stations ordered from aft to nose are (x, bottom, top, bottom half-width,
    top half-width, lower corner cut, upper corner cut). Per-face finishes
    start with belly, lower right chine, right wall, shoulder, roof, then left.
    """
    br = basis(rot)
    def section(x, lo, hi, w0, w1, c, d):
        return np.array([[x, cy-w0+c, lo], [x, cy+w0-c, lo],
                         [x, cy+w0, lo+c], [x, cy+w1, hi-d],
                         [x, cy+w1-d, hi], [x, cy-w1+d, hi],
                         [x, cy-w1, hi-d], [x, cy-w0, lo+c]])
    rings = np.asarray([section(*s) for s in stations]) @ br + offset
    for i in range(8):
        col = mat if facets is None else facets[i]
        strips = rings[:, [i, (i+1) % 8]]
        grid(m, strips, col, flat=not smooth, wrap=False)
    cap(m, rings[0], mat, br[0], True)
    cap(m, rings[-1], mat, br[0])
    return rings


def outlet(m, centre, w, h, rot, *, vanes=4, mat=INK, edge=STEEL, light=None,
           depth=2., horizontal=True):
    """Recessed heat exchanger, with separately canted blades in a stepped frame."""
    br = basis(rot)
    pos = np.asarray(centre)
    block(m, pos, (w, h, depth), edge, min(w, h)*.19, min(.55, depth*.22), br)
    block(m, pos+br[2]*depth*.52, (w*.94, h*.86, depth*.56), mat,
          min(w, h)*.14, .24, br)
    label(m, pos+br[2]*depth*.90, w*.88, h*.72, VOID, min(w, h)*.12, br)
    if not horizontal:
        br = np.array([br[1], -br[0], br[2]])
        w, h = h, w
    for j in range(vanes):
        y = h*.60*((j+.5)/vanes-.5)
        p = pos+br[1]*y + br[2]*(depth*.91)
        # The leading edge catches light from above, leaving a real shadow below.
        col = light if j == 0 and light is not None else (edge if j%2 == 0 else GRAPHITE)
        plate(m, rect(w*.76, h*.24/vanes), -.15, depth*.30, col,
              p, br, lean=(0., -.13*h/vanes), side=CARBON)


def hazard(m, centre, w, h, rot=I, n=3, col=ORANGE, ground=INK):
    """Service chevrons clipped to a rectangular field."""
    br = basis(rot)
    if ground is not None:
        label(m, centre, w, h, ground, 0., rot)
    stride = w/(n+.5)
    for i in range(n):
        p = np.asarray(centre)+br[0]*(-w/2+(.45+i)*stride)
        signed_panel(m, p, .52*stride, h, col, br, .55*stride, .16)


def stencil(m, centre, text, h, mat=INK, rot=I):
    """Bespoke open-corner industrial digits, centred on the given datum."""
    br = basis(rot)
    # Each stroke is a tapered quad. The slotted counters survive at thumbnail scale.
    strokes = {
        'a': [(1.6, 8), (0, 10), (6.4, 10), (5., 8)],
        'b': [(5.1, 7.7), (6.7, 9.8), (6.7, 5.3), (5.1, 5.3)],
        'c': [(5.1, 4.7), (6.7, 4.7), (6.7, .2), (5.1, 2.3)],
        'd': [(.2, 0), (1.7, 2.), (5., 2.), (6.5, 0)],
        'e': [(0, .2), (0, 4.7), (1.6, 4.7), (1.6, 2.3)],
        'f': [(0, 9.6), (1.6, 7.6), (1.6, 5.3), (0, 5.3)],
        'g': [(.25, 4.25), (.25, 5.75), (6.4, 5.75), (6.4, 4.25)],
        'i': [(3., 0), (3., 10), (5.2, 10), (5.2, 0)],
        'j': [(.9, 6.6), (.9, 8.6), (2.8, 10), (2.8, 8.1)],
    }
    digits = {'0':'abcdef', '1':'ij', '2':'abged', '3':'abgcd',
              '4':'fgbc', '5':'afgcd', '6':'afgecd', '7':'abc',
              '8':'abcdefg', '9':'abcdfg'}
    for i, digit in enumerate(text):
        x = 8.2*(i-(len(text)-1)*.5)-3.35
        for stroke in digits[digit]:
            # The UE observer sees the negative local U axis on screen right.
            patch(m, centre, (np.array(strokes[stroke])+(x, -5))*(-h/10,h/10), mat, br)
