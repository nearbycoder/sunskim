"""Generate the five shipping SKM1 meshes for the SUNSKIM vehicle fleet."""
import argparse
from math import pi, sin, cos, radians
import numpy as np
from components import (wheel, brush, fan, CREAM, IVORY, SAND, ORANGE, TANG,
                        RUST, INK, RUBBER, BLACK, SHADOW, STEEL, SLATE, ALLOY,
                        GOLD, TEAL, JADE, PETROL, MINT, ICE, WHITE, RED, AMBER)
from geometry import (I, X, Y, TAU, Mesh, basis, perp, unit, paint, rx, ry, rz,
                      grid, cap, box, loft, lathe, disc, ring, rod, tube, bezier, slab)


def sun_badge(m, centre, rot=I):
    """An enamel sunrise insignia, oriented for a driver looking forward."""
    br = basis(rot)
    pos = np.asarray(centre)
    disc(m, pos, 11.7, 1.65, SAND, br, 24, .48)
    disc(m, pos+.80*br[2], 10.85, .79, INK, br, 24, .29)
    theta = np.linspace(0, pi, 15)
    arc = np.c_[1+7.1*np.sin(theta), 7.1*np.cos(theta)]
    slab(m, arc, 1.06, 1.48, ORANGE, pos, br)
    for x, length, col in [(-.6, 17.8, IVORY), (-3.5, 14, TEAL), (-6.4, 9, TEAL)]:
        slab(m, [(x-.8, -length/2), (x-.8, length/2), (x+.8, length/2),
                 (x+.8, -length/2)], 1.06, 1.53, col, pos, br)

# The driver is suggested with shapes inside the coloured glass. All highlights
# are actual patches on the outer surface, so no transparency is required.
def buggy_glass(m):
    stations = [
        (80., 4., 0., 60., 58., 19.),
        (87., 4.1, 0., 60.1, 58.5, 19.),
        (96., 4.0, 0., 59.3, 58.3, 19.),
        (110., 2., 0., 56., 57., 19.),
        (124., -.6, 0., 52., 54.6, 18.),
        (136., -3., 0., 48.2, 52., 17.),
        (144., -4.4, 0., 45., 49.6, 16.),
        (149., -5., 0., 42., 47., 16.)]
    colours = [paint(c, .16) for c in ('0F2339', '0D243E', '113553', '1B5676',
                                          '227899', '2C91AA', '205477', '122138')]
    loft(m, stations, colours, q=6)
    # Sample the exact same piecewise linear profile as the windshield.
    st = np.array(stations)
    def xyz(x, z, face='front', off=.20):
        cx, _, hx, hy, r = [np.interp(z, st[:, 0], s) for s in st.T[1:]]
        if face == 'front':
            return (cx+hx+off, x, z)
        if face == 'back':
            return (cx-hx-off, -x, z)
        return (-x, hy+off, z)
    def patch(to, rows, colour, face='front', off=.20):
        rows = np.asarray(rows)
        levels = np.unique(np.r_[rows[:, 0], st[(st[:, 0] > rows[0, 0]) &
                                               (st[:, 0] < rows[-1, 0]), 0]])
        pts = [[xyz(np.interp(z, rows[:, 0], v), z, face, off) for v in rows.T[1:]]
               for z in levels]
        grid(to, pts, colour, wrap=False)
    # Headrest backs, centre console, and a padded dash silhouette.
    for y in (-18.5, 18.5):
        patch(m, [(90, y-12, y+12), (106, y-10, y+10),
                  (110, y-8, y+8), (111, y-6, y+6)], paint('133B5A', .18))
        patch(m, [(110, y-4, y+4), (114, y-4, y+4)], paint('174363', .18))
        patch(m, [(113, y-6, y+6), (115, y-8, y+8), (121, y-7, y+7),
                  (123, y-5, y+5)], paint('1C506F', .17))
    patch(m, [(85, -38, 38), (93, -38, 38), (96, -27, 27)],
          paint('0E2640', .19), off=.38)
    patch(m, [(94, -9, 9), (99, -6, 6)], paint('184464', .19), off=.45)
    patch(m, [(96.2, -4, 4), (97.1, -4, 4)], paint('47B8BF', .19), off=.55)
    patch(m, [(117, 16, 24), (136, 4, 12), (140, 2, 10)],
          paint('439DB3', .13), off=.4)
    patch(m, [(120, 26, 28), (139, 14, 16)], paint('6FC0CB', .15), off=.4)
    patch(m, [(131.5, -28, -14), (132.5, -26, -12)], paint('68BFCC', .15))
    patch(m, [(127, -27, -22), (142, -18, -13)], paint('408FA8', .14), 'back')
    patch(m, [(132, -30, -28), (142, -24, -22)], paint('61B8C7', .14), 'back')

    side = Mesh()
    # Slim B pillars, plus a cab frame moulded around the rear corner.
    patch(side, [(81, 26, 32), (118, 22, 27), (148, 18, 24)], INK, 'side', .35)
    patch(side, [(81, 27, 30), (118, 23, 25), (148, 19, 22)], SLATE, 'side', .42)
    patch(side, [(120, -27, -22), (142, -12, -7)], paint('479AAF', .15), 'side')
    patch(side, [(120, -18, -16), (142, -3, -1)], paint('76BACA', .15), 'side')
    # Raised corner posts trace the curved greenhouse.
    for sg in (-1, 1):
        angle = radians(54 if sg == -1 else 37)
        path = [(cx + sg*(hx-r+(r+.1)*cos(angle)), hy-r+(r+.1)*sin(angle), z)
                for z, cx, _, hx, hy, r in stations]
        tube(side, path, 4.55 if sg == -1 else 2.8, ORANGE if sg == -1 else INK, n=8)
    m.pair(side)


def buggy_cab(m):
    box(m, (3, 0, 78.7), (129, 124, 12.), ORANGE, 23, 3.9, q=5, e=2)
    box(m, (3.4, 0, 83.1), (125.5, 120, 6.1), INK, 21, 2., q=5)
    buggy_glass(m)
    # A projecting brow shades the cab and carries the beacon and radio.
    box(m, (-5, 0, 146.8), (98, 109, 8.4), INK, 19, 2.5, 5, 2)
    box(m, (-5, 0, 152.2), (103, 113, 12.2), CREAM, 22, 5.8, 5, 3)
    # Asymmetric racing stripe. Wrap the ends over the rolled lip.
    for y, width, col in [(-16.5, 17, ORANGE), (-3, 3, TEAL)]:
        points = []
        for sg in (-1, 1):
            for angle in (range(0, 91, 30) if sg == -1 else range(90, -1, -30)):
                a = radians(angle)
                x = -5+sg*(45.7+6.05*cos(a))
                z = 152.5+6.05*sin(a)
                points.append([[x, y+width/2, z], [x, y-width/2, z]])
        grid(m, points, col, wrap=False)
    # A raised air intake with three restrained horizontal slots.
    box(m, (-25.5, 20, 159.1), (28, 24, 3.2), SAND, 5., 1.5, 2)
    for x in (-33.8, -26.8, -19.8):
        box(m, (x, 20, 160.8), (3.3, 17, 1.45), STEEL, 1.6, .51, 1)
    sun_badge(m, (15, 22, 158.45))
    # Rotating warning light under an amber dome.
    lathe(m, (-6, -16.5, 158.55),
          [(10.5, -.9), (10.5, 1.1), (9.3, 2.7), (8, 3),
           (7.8, 10), (7.1, 12.4), (5.8, 13.8), (3.6, 14.7)],
          [INK, STEEL, INK, AMBER, AMBER, GOLD, GOLD], 20)
    disc(m, (-6, -16.5, 174.1), 3.5, 1.75, CREAM, n=12, bevel=.55)
    # Short flexible aerial, mounted away from the warning light.
    disc(m, (-34, 34, 159.7), 4.7, 4.2, INK, n=12)
    rod(m, (-34, 34, 160), (-42, 34, 175), 1.12, STEEL, n=6)
    disc(m, (-42, 34, 175), 2.05, 3.8, TANG, n=8, bevel=.86)


def buggy_chassis(m):
    # Pull the front half of each rail inboard to allow both front tires
    # to turn through the rig's full +/-0.255 rad steering range.
    def rail(lo, hi, z, width, height, front_width, r, mat):
        p = [(lo, 0, z, width-12, height-r*.65, r*.30),
             (lo+3, 0, z, width-4, height-r*.20, r*.70),
             (lo+11, 0, z, width, height, r),
             (-11, 0, z, width, height, r), (-3, 0, z, width-.55, height, r),
             (13, 0, z, front_width+.55, height, r),
             (19, 0, z, front_width, height, r),
             (hi-9, 0, z, front_width, height, r),
             (hi-3, 0, z, front_width-2, height-r*.15, r*.76),
             (hi, 0, z, front_width-8, height-r*.60, r*.36)]
        loft(m, p, mat, 'x', q=3)
    rail(-110.5, 94.5, 33, 55, 12.5, 51, 7, INK)
    rail(-114, 100, 51, 60.5, 15.5, 52, 5, STEEL)
    rail(-116, 102, 61.5, 62, 16.5, 53, 8, CREAM)
    rail(-116.5, 102.5, 54.2, 62.7, 3.6, 53.6, 2.1, ORANGE)
    # An axle and its boots at each end. Full-width axles pass through the
    # chassis and stop inside the recessed inner wheel faces.
    for x in (-75, 57):
        disc(m, (x, 0, 34), 8.4, 136, RUBBER, 'y', 12, 1)
    side = Mesh()
    for x in (-75, 57):
        disc(side, (x, 61.4, 34), 11.4, 5.6, STEEL, 'y', 12, .65)
        # The inner lip is 4.2 cm clear of the full tread envelope.
        arc = (radians(13), radians(167))
        profile = [(39., 57.5), (42.4, 57.5), (43.4, 61), (43.4, 88.9),
                   (42.6, 91.6), (40.8, 93.2), (38.7, 93.2), (38.2, 91.8),
                   (38.2, 58.4), (39., 57.5)]
        lathe(side, (x, 0, 34), profile,
              [SAND, CREAM, CREAM, CREAM, CREAM, SAND, INK, INK, INK],
              21, 'y', caps=False, arc=arc)
        # Two inset reflectors set flush to the curved arch.
        a = .27 if x < 0 else pi-.27
        ring(side, (x, 0, 34), 39.4, 41.8, 92.75, 93.65, RED if x < 0 else AMBER,
             'y', 3, 0, (a-.09, a+.09))
    # Split steps and side sill between the wheel arches.
    box(side, (-9, 67, 33.6), (46, 20, 8.6), RUBBER, 4, 3)
    box(side, (-9, 68, 38), (42, 19, 4), ALLOY, 4, 1.5)
    for x in (-22, -13, -4, 5):
        box(side, (x, 71, 40.15), (4.4, 10.5, 1.1), STEEL, 1, .36, 1)
    box(side, (-9, 62.5, 61), (39, 25, 3.9), ORANGE, 4, 1.85, 2, rot='y')
    # A corrugated suction hose dips into the space between the wheels.
    path = np.concatenate([
        bezier((78, 47, 73), (77, 76, 90), (37, 73, 94), (20, 73, 78), 8)[:-1],
        bezier((20, 73, 78), (4, 73, 61), (-22, 73, 61), (-38, 73, 78), 10)[:-1],
        bezier((-38, 73, 78), (-53, 73, 94), (-72.3, 80, 94.5), (-72.3, 63.5, 94.5), 7)])
    tube(side, path, 6.1, INK, 10)
    for j in range(2, len(path)-1):
        if j % 2 == 0:
            d = unit(path[j+1]-path[j-1])
            col = TEAL if j in (2, 22) else STEEL
            rod(side, path[j]-d*1.28, path[j]+d*1.28, 6.77, col, 10)
    # A retained elbow over the inlet, seated below the hood surface.
    d = unit(path[2]-path[0])
    rod(side, path[1]-d*5., path[1]+d*2.2, 8.4, INK, 12, .6)
    rod(side, path[1]-d*3., path[1]+d*.3, 8.7, TANG, 12, .3)
    # Cab mirrors in resilient swivel mounts.
    rod(side, (32, 54, 109), (32, 69, 111), 1.7, INK)
    box(side, (32, 71.5, 114), (12.6, 17, 7.2), ORANGE, 4.7, 3, 3, 2, rot='x')
    box(side, (28.4, 71.5, 114), (10, 14, 1.05), PETROL, 3, .4, 2, rot='x')
    m.pair(side)



def buggy_collector(m):
    # A removable, rounded rear dust cassette. The two coloured belts are
    # continuous around the corners so the rear remains legible in chase view.
    loft(m, [(54.5, -84, 0, 26., 54.5, 10.), (55.7, -84, 0, 30., 58.1, 13.),
             (59, -84, 0, 32.8, 60.5, 15.), (64, -84, 0, 33.5, 61.2, 16.5),
             (70, -84, 0, 33.5, 61.6, 16.5), (76, -84, 0, 33.5, 63.6, 16.5),
             (81, -84, 0, 33.5, 64.5, 16.5), (106, -84, 0, 33.5, 64.5, 16.5)],
         CREAM, q=4)
    box(m, (-84.5, 0, 103.2), (68, 130, 5), INK, 17, 2.2, 4)
    box(m, (-84.5, 0, 110.5), (68.5, 131, 13.4), ORANGE, 17.5, 6, 4, 3)
    # Cream top hatch, with central livery and two banks of stepped vents.
    box(m, (-83.5, 0, 116), (52, 111, 6), CREAM, 12, 2.9, 3, 2)
    box(m, (-83.5, -16.5, 119.05), (47, 17, .64), ORANGE, 1.75, .18, 1)
    box(m, (-83.5, -3, 119.05), (47, 3, .64), TEAL, 1., .2, 1)
    centre = (-117, 0, 84.6)
    # A recessed radial blower with six curved vanes, a bright safety ring,
    # and a central service fastener. Facing -X.
    lathe(m, centre, [(29, -3.5), (30.1, .6), (29.6, 3.4), (27.6, 5.3),
                      (25, 5.3), (23.3, 4.2), (22.6, 3), (22.6, 1.8)],
          [INK, ORANGE, TANG, ORANGE, INK, TEAL, BLACK], 36, '-x')
    for j in range(8):
        a = j*TAU/8
        # Rear filter fins are stationary, with a slight twist across the duct.
        chord = np.array([[8, -1.5], [20.6, -7], [21.5, -3], [16, 1], [8, 2.5]])
        slab(m, chord, 1.45, 4.3, STEEL if j%2 else SLATE, centre,
             rz(a) @ basis('-x'))
    ring(m, centre, 20, 21.25, 4.3, 5, MINT, '-x', 32, 0)
    disc(m, (-121.5, 0, 84.6), 10.6, 4.9, INK, '-x', 20, 1.2)
    disc(m, (-124, 0, 84.6), 8.2, 2.3, TEAL, '-x', 16, .75)
    disc(m, (-125.5, 0, 84.6), 4.7, 1.6, MINT, '-x', 12, .55)
    # Rubber impact beam with three reflective bars and two corner guards.
    box(m, (-114, 0, 43.8), (18, 125, 19.8), RUBBER, 7., 5., 3, 2)
    box(m, (-123, 0, 44.6), (44, 11.6, 2.1), BLACK, 3.8, .98, 2, rot='-x')
    for y in (-11., 0., 11.):
        slab(m, [(y-5, -3.8), (y+1, -3.8), (y+5, 3.8), (y-1, 3.8)],
             -.1, .5, TANG, (-124.1, 0, 44.6), '-x')
    side = Mesh()
    for x in (-98, -90, -82, -74, -66):
        box(side, (x, 37.5, 119.28), (4.2, 20, 1.58), INK, 2, .58, 2)
    # Tail lamps with dark bezels and split, diffusely luminous lenses.
    box(side, (-116.5, 43.7, 86.5), (27, 20.3, 6.9), INK, 7, 2.7, 3, 2, rot='-x')
    box(side, (-120, 43.7, 88.4), (21.4, 9.3, 2.5), RED, 4.5, 1.05, 3, rot='-x')
    box(side, (-120.1, 40.3, 80.7), (13.9, 2.7, 2.), AMBER, 1.3, .82, 2, rot='-x')
    disc(side, (-120.1, 52, 80.7), 1.5, 1.9, ALLOY, '-x', 6, 0)
    box(side, (-117.7, 44, 44.5), (19, 16.5, 24), STEEL, 5., 3.5, 2, 2)
    box(side, (-126.6, 44, 45), (11.6, 13.2, 2.7), SAND, 3, 1., 2, rot='-x')
    # Quarter-panel cleaning port and intake hose socket.
    disc(side, (-72.3, 64.5, 94.5), 10.7, 5.3, INK, 'y', 16, 1.1)
    disc(side, (-72.3, 67.4, 94.5), 8.4, 3.4, TANG, 'y', 16, .72)
    box(side, (-94, 64.8, 94.2), (20, 11.5, 2.35), STEEL, 3., 1., 2, rot='y')
    for x in (-100., -94., -88.):
        box(side, (x, 66.1, 94), (2.85, 5.1, 1), MINT, 1, .2, 1, rot='y')
    m.pair(side)


def buggy_nose(m):
    # Raised centre cowl and recessed light bar over the brush linkage.
    box(m, (73, 0, 76), (49, 107, 15.5), CREAM, 14, 6, 4, 2)
    box(m, (78, -16.5, 83.9), (27, 17, .68), ORANGE, 1.1, .22, 1)
    box(m, (78, -3, 83.9), (27, 3., .68), TEAL, 1.1, .22, 1)
    box(m, (100.5, 0, 64.8), (105, 22, 10), INK, 10, 4.4, 4, 2, rot='x')
    box(m, (104.9, 0, 64.8), (60, 11.6, 3), PETROL, 5.5, 1.2, 3, rot='x')
    box(m, (106.3, 0, 64.8), (52, 3.5, 1.35), TEAL, 1.7, .51, 2, rot='x')
    box(m, (99.2, 0, 42), (23, 107, 17.3), RUBBER, 7., 5.6, 3, 2)
    # Ribbon-shaped transverse yoke, centred above the two brush spindles.
    box(m, (139, 0, 29.9), (15.6, 117.5, 10.8), ORANGE, 6.5, 3, 3, 2)
    box(m, (139, 0, 35.2), (7.6, 48, 1.7), INK, 2.7, .57, 2)
    for y in (-17., 17.):
        disc(m, (139, y, 36.6), 1.65, 1.8, ALLOY, n=6, bevel=0)
    side = Mesh()
    disc(side, (105.3, 38.3, 65), 9.2, 4.15, STEEL, 'x', 20, 1.45)
    disc(side, (107.6, 38.3, 65), 7.5, 3.5, WHITE, 'x', 20, 1)
    disc(side, (109.5, 38.3, 65), 5.4, 1.75, ICE, 'x', 16, .73)
    box(side, (99, 52.2, 64.8), (6.2, 5.6, 9.6), AMBER, 2., 1.8, 2)
    # A leading arm, a polished hydraulic ram and a curved vacuum hose.
    rod(side, (89, 34, 36), (136, 48, 28.8), 5.7, STEEL, 10, .85)
    pivot = np.array([99., 15., 44.])
    stroke = np.array([139., 25.5, 32.])-pivot
    lathe(side, pivot, [(4.4, 0), (5.1, .7), (5.1, 20.1), (5.6, 20.8),
                        (5.6, 25.3), (5.1, 26.), (3.65, 26.2),
                        (3.65, np.linalg.norm(stroke))],
          [RUST, ORANGE, INK, INK, STEEL, INK, ALLOY], 12, perp(stroke))
    tube(side, bezier((94, 54.6, 52), (117, 60, 58),
                      (121, 47, 38), (140, 52.5, 35), 10), 4.05, INK, 10)
    lathe(side, (140, 52.5, 0), [(7.3, 20.7), (9.4, 22.1), (9.4, 25.5),
                                (10.6, 26.8), (10.6, 32), (9, 35.6), (6.3, 37.2)],
          [STEEL, BLACK, ORANGE, ORANGE, TANG, INK], 16)
    disc(side, (140, 52.5, 37.5), 5.1, 2.7, ALLOY, n=8, bevel=.8)
    disc(side, (140, 52.5, 39), 2.9, 1.6, MINT, n=8, bevel=.45)
    m.pair(side)


def buggy():
    m = Mesh()
    buggy_chassis(m)
    buggy_cab(m)
    buggy_collector(m)
    buggy_nose(m)
    return m



# The upgrade is a swept twin-duct skimmer. Each chord of the wing is defined
# by span, rear edge, leading edge, reference altitude and half-thickness.
def foil(m, stations, enamel, accent=ORANGE, lower=INK, rear=False):
    sec = np.array([
        (0, 0), (.013, .34), (.055, .63), (.15, .85), (.32, 1.),
        (.62, .99), (.84, .86), (.945, .64), (.99, .33), (1, 0),
        (.99, -.33), (.93, -.67), (.77, -.9), (.38, -.96),
        (.13, -.76), (.03, -.47)])
    p = np.array([np.c_[lo+(hi-lo)*sec[:, 0], np.full(len(sec), span),
                           z+h*sec[:, 1]] for span, lo, hi, z, h in stations])
    if rear:
        # Lower the forward edge of the raised rear fin fairing into the
        # shroud and rail. Keep the high trailing lip for a swept silhouette.
        u = np.clip((sec[:, 0]-.54)/.46, 0, 1)
        p[:, :, 2] -= np.clip((p[:, :, 1]-181)*.45, 0, 14)*u*u*(3-2*u)
    # Smooth continuously across the hand-painted joins without blending paint.
    normal = unit(np.cross(np.roll(p, -1, 1)-np.roll(p, 1, 1), np.gradient(p, axis=0)))
    for j, col in enumerate(enamel):
        for start, end, mat in ((0, 8, col), (8, 9, accent), (9, 10, INK),
                                (10, 11, TEAL), (11, 16, lower)):
            idx = np.arange(start, end+1) % len(sec)
            grid(m, p[j:j+2, idx], mat, normal[j:j+2, idx], wrap=False)
    cap(m, p[0], enamel[0], Y, True)
    cap(m, p[-1], enamel[-1], Y)
    return p


def hover_wing(m):
    front = [(35, 40, 170, 71, 24), (63, 42, 161, 72, 23),
             (87, 48, 147, 73, 21.5), (95, 55, 142, 73.5, 21),
             (101, 59, 139, 74, 20), (111, 64, 131, 74.5, 19.5),
             (139, 69, 112, 76, 16.5), (162, 69, 97, 77, 15),
             (181, 60, 84, 78, 14), (204, 42, 68, 80, 12.5),
             (218, 17, 56, 82, 12), (226, -8, 45, 83, 10),
             (232, -23, 27, 84, 6.5)]
    p = foil(m, front, [CREAM, CREAM, CREAM, TEAL, CREAM, ORANGE, CREAM,
                        CREAM, CREAM, CREAM, ORANGE, ORANGE])
    back = [(36, -145, -25, 72, 24), (59, -146, -35, 72, 23),
            (84, -147, -51, 71, 21), (101, -148, -65, 71, 19.5),
            (107, -149, -69, 71, 19), (117, -151, -74, 72, 17.5),
            (144, -158, -79, 76, 17), (163, -174, -77, 81, 15),
            (184, -194, -67, 89, 14), (204, -209, -51, 97, 13),
            (216, -213, -40, 102, 11), (223, -207, -35, 98, 8),
            (229, -175, -34, 95, 4)]
    foil(m, back, [CREAM, CREAM, CREAM, TEAL, CREAM, ORANGE, CREAM,
                   CREAM, CREAM, CREAM, ORANGE, ORANGE], accent=INK, rear=True)
    # Fuselage-to-wing induction bus. The mint strip follows the leading arc.
    tube(m, p[1:11, 9] + (0, 0, -2), 2.1, INK, 8)
    tube(m, p[1:11, 9] + (1.65, 1, -1.8), 1.03, MINT, 6)
    # Long, upswept outriggers close the wing and protect the outboard edge.
    outer = [(-213, 209, 105, 4, 4, 3), (-201, 212, 105, 10, 10, 7),
             (-173, 219, 103, 13, 13, 9), (-119, 224, 96, 13, 15, 10),
             (-60, 229, 87, 11, 16, 8), (-15, 230, 83, 10, 15, 8),
             (28, 225, 81, 12, 14, 9), (47, 219, 81, 10, 11, 7),
             (58, 215, 81, 5, 5, 3)]
    loft(m, outer, ORANGE, 'x', 3)
    # An illuminated rub rail defines the visible edge in side view.
    rail = np.array([[x, y+w, z-2.6] for x, y, z, w, h, r in outer[1:-1]])
    tube(m, rail, 3.3, INK, 8)
    tube(m, rail+(0, 2.4, 0), 1.65, MINT, 7)
    # Vectored stabiliser. Its tapered tip sweeps back beyond the lift ring.
    fin = [(94, -129, 196, 68, 8.5, 8), (102, -132, 196, 66, 8.8, 8),
           (113, -145, 198, 55, 7.5, 7), (130, -166, 202, 38, 6.2, 5.8),
           (142, -180, 206, 26, 5, 4.8), (146, -184, 207, 22, 4.2, 4),
           (147, -184, 207, 20, 3.3, 3)]
    loft(m, fin, ORANGE, 'z', 3)
    # A narrow leading cap and set of painted stripes on the fin faces.
    tube(m, [(x-hx, y, z) for z, x, y, hx, hy, r in fin[:-1]], 2.2, INK, 7)
    tube(m, [(x-hx-1.7, y, z) for z, x, y, hx, hy, r in fin[1:-1]], 1.25, RED, 6)
    for sign in (-1, 1):
        for x0, width in [(-140, 10.), (-124, 4.5)]:
            stripe = []
            for z, x, y, hx, hy, r in fin[1:-1]:
                sx = x0-(z-102)*1.15
                stripe.append([(sx+width, y+sign*(hy+.24), z),
                               (sx, y+sign*(hy+.24), z)])
            grid(m, stripe, IVORY, wrap=False, flip=sign == -1)
    # A rear running light on each wing, recessed between the engine and fin.
    lamp = basis('-x') @ rz(radians(12.5))
    ctr = np.array([-151.4, 116.4, 72.5])
    box(m, ctr, (39, 12.8, 9.2), INK, 5, 3.2, 3, 2, lamp)
    box(m, ctr+lamp[2]*4.5, (32, 6.5, 3), RED, 3, 1.2, 3, 1, lamp)
    for loc in [(-147.8, 91, 71.3), (-157.2, 141, 75.7)]:
        disc(m, loc, 4.4, 6.3, INK, lamp, 12, 1)
        disc(m, loc+lamp[2]*3.1, 3.3, 2.7, AMBER, lamp, 12, .82)


def hover_duct(m):
    o = (-4, 146, 82)
    # The bore is 139 cm in diameter at its narrowest. Blades sweep 133 cm.
    # Repeated sections close the shroud without capping the opening.
    profile = [(76, -34), (80, -31), (84.8, -24), (86, -15),
               (86, 2), (84.5, 7.3), (81.8, 11.2), (78.5, 13),
               (74.2, 13), (71, 11), (69.5, 8), (69.5, 4),
               (69.5, 1.9), (69.5, -7.5), (69.5, -11.5),
               (69.5, -23.8), (70.4, -30), (72, -34), (76, -34)]
    mats = [INK, JADE, RUBBER, INK, ORANGE, CREAM, CREAM, IVORY, SAND,
            INK, STEEL, MINT, BLACK, TEAL, INK, MINT, STEEL, INK]
    lathe(m, o, profile, mats, 56, caps=False)
    # The lower stator has an illuminated ring and six fixed braces, leaving
    # negative space around each blade rather than a completely solid disc.
    disc(m, (-4, 146, 60), 16.5, 26, STEEL, n=20, bevel=2.1)
    disc(m, (-4, 146, 46.5), 13.4, 5, INK, n=20, bevel=1.4)
    disc(m, (-4, 146, 43.8), 10., 2.15, MINT, n=16, bevel=.72)
    ring(m, o, 49, 52.5, -27, -21, PETROL, n=36, bevel=.55)
    ring(m, o, 49.4, 51.9, -27.75, -26.4, MINT, n=36, bevel=0)
    for j in range(6):
        a = j*TAU/6
        slab(m, [(11, -4.5), (72, -10.5), (72, -4.5), (11, 3.4)], -28, -20,
             STEEL, o, rz(a))
        # Indexed lock plates with flush hex bolts.
        ring(m, o, 73.8, 80, 12.02, 13.75, ORANGE if j%3 else STEEL, 'z', 4,
             0, (a-.115, a+.115))
        for da in (-.063, .063):
            disc(m, (-4+77*cos(a+da), 146+77*sin(a+da), 95.85),
                 1.46, 1.08, ALLOY if j%3==0 else INK, n=6, bevel=0)



def hover_hull(m):
    # Longitudinal waterlines run right through the bow. Separate bands give
    # the underside a broad dark skirt and a continuous magnetic rail.
    stations = [(-167, 22, 52, 85), (-157, 38, 44, 91),
                (-128, 61, 31, 98), (-84, 74, 27, 101),
                (-42, 73, 25, 102), (4, 71, 24, 101),
                (41, 73, 25, 100), (79, 79, 26, 98),
                (111, 80, 27, 96), (141, 75, 30, 94),
                (167, 68, 32, 91), (188, 56, 36, 87),
                (202, 41, 41, 82), (211, 28, 46, 77),
                (214, 19, 51, 71)]
    # Starboard section, from keel to crown.
    half = np.array([(0, 0), (.50, .017), (.73, .07), (.81, .15),
                     (.86, .235), (.92, .25), (.94, .31), (.93, .37),
                     (.88, .4), (.89, .53), (.98, .55), (1, .62),
                     (.98, .737), (.925, .832), (.80, .922), (.56, .982), (0, 1)])
    inks = [INK, RUBBER, STEEL, INK, JADE, MINT, INK, SHADOW,
            BLACK, RUST, ORANGE, ORANGE, CREAM, CREAM, CREAM, CREAM]
    col = inks + inks[::-1]
    sec = np.concatenate([half, half[-2:0:-1]*(-1, 1)])
    p = np.asarray([np.c_[np.full(len(sec), x), sec[:, 0]*w,
                           bottom+sec[:, 1]*(top-bottom)]
                    for x, w, bottom, top in stations])
    normal = unit(np.cross(np.roll(p, -1, 1)-np.roll(p, 1, 1), np.gradient(p, axis=0)))
    for j, colour in enumerate(col):
        idx = [j, (j+1) % len(sec)]
        grid(m, p[:, idx], colour, normal[:, idx], wrap=False)
    cap(m, p[0], STEEL, X, True)
    cap(m, p[-1], INK, X)
    # Matching off-centre racing livery follows the crown down to the nose.
    for y1, y2, colour in [(-23, -6, ORANGE), (-2, 2, TEAL)]:
        points = []
        for i in range(7, len(p)):
            width = stations[i][1]
            coords = []
            for y in (y2, y1):
                yy = y*min(1, width/43)
                z = p[i, 16, 2]+(p[i, 15, 2]-p[i, 16, 2])*abs(yy)/(.56*width)
                coords.append([stations[i][0], yy, z+.32])
            points.append(coords)
        grid(m, points, colour, wrap=False)
    # A broad intake in the nose, flanked by two slanted lamp banks.
    box(m, (213.3, 0, 61.3), (37, 14.5, 5.4), INK, 6., 2.6, 3, 2, 'x')
    box(m, (216, 0, 61.6), (30, 4.6, 1.84), MINT, 2.2, .80, 3, 1, 'x')
    sun_badge(m, (165, 23, 90.4), ry(.146) @ rx(-.028))
    side = Mesh()
    # Lamp axes are aligned to the diagonal bow quarter.
    lamp = basis('x') @ rz(radians(38)) @ ry(radians(-14))
    ctr = np.array([197.4, 40.9, 69.4])
    box(side, ctr, (35, 14.2, 7.2), INK, 6.1, 3., 3, 2, lamp)
    for d in (-7.8, 7.8):
        box(side, ctr+lamp[2]*3.55+lamp[0]*d, (12.3, 6.8, 2.8), ICE, 3., 1.3, 3, 1, lamp)
    # Twin induction shoes underneath; their centres sit above the nominal floor.
    base = [(-134, 42, 42, 5, 3, 2.5), (-118, 46, 36, 9, 8, 5),
            (-64, 49, 31, 10, 10, 7), (28, 49, 30, 10, 10, 7),
            (109, 47, 33, 10, 10, 7), (157, 40, 40, 8, 8, 5),
            (179, 33, 47, 5, 4, 3)]
    loft(side, base, INK, 'x', 2)
    tube(side, [(x, y, z-h+1) for x, y, z, w, h, r in base], 2.6, MINT, 7)
    m.pair(side)


def hover_engine(m):
    o = (-146, 38, 76)
    # Engine cowl, clamping rings and recessed mint exhaust. The last
    # circumference closes on a small central emitter at the back of the bell.
    prof = [(15.5, -67), (27, -47), (34, -23), (35.5, -9),
            (35.5, -2), (34.8, 0), (33.8, 1.1), (34.7, 2.1),
            (35, 4), (34.75, 12), (33.7, 17),
            (32.4, 19), (30, 21), (30, 25), (31.7, 27),
            (32, 30), (30, 38), (28.3, 43.2), (26, 45.5),
            (23.8, 45.5), (22.6, 44.4), (21.9, 42),
            (21.6, 38), (20.6, 36), (18.2, 34), (16.5, 33),
            (14.8, 31), (12., 29), (10., 27.5), (9.3, 26)]
    cols = [STEEL, CREAM, CREAM, CREAM, SAND, INK, INK, ORANGE,
            ORANGE, ORANGE, RUST, STEEL, INK, ALLOY, INK, RUBBER,
            STEEL, INK, ALLOY, PETROL, MINT, TEAL, INK, INK,
            MINT, ICE, TEAL, JADE, MINT]
    lathe(m, o, prof, cols, 36, '-x')
    # The exhaust vanes step out from the bell so the ring reads in silhouette.
    for j in range(12):
        a = TAU*j/12
        ring(m, o, 29.8, 33.4, 27.7, 36.7, STEEL if j%3 else ALLOY, '-x',
             2, 0, (a-.124, a+.124))
    # Each stamped louvre follows the local radius of the engine cowl.
    radii, distance = np.asarray(prof).T
    for x in (-110, -119, -128, -137):
        d0, d1 = -x-148.8, -x-143.2
        r0, r1 = np.interp([d0, d1], distance, radii)
        shape = [(r0-1, d0), (r0+.36, d0), (r0+.82, d0+.65),
                 (r1+.95, d1-.6), (r1+.29, d1), (r1-1, d1), (r0-1, d0)]
        lathe(m, o, shape, [INK, STEEL, INK, INK, INK, INK], 6,
              '-x', caps=False, arc=(pi/2-.32, pi/2+.32))
    # A short exposed feed line joins the wing root to the engine.
    hose = bezier((-93, 68, 87), (-106, 82, 103), (-122, 74, 104), (-140, 57, 96), 12)
    tube(m, hose, 4, INK, 10)
    rod(m, hose[-3], hose[-1], 5.55, STEEL, n=12, bevel=.7)
    rod(m, hose[-3], hose[-2], 5.75, TEAL, n=12, bevel=.48)



def hover_canopy(m):
    # Smooth, raked panoramic cockpit. Stations define the coaming, the
    # springline of the glass, and its crown.
    profile = np.array([
        (-112, 16, 94, 102), (-101, 32, 94, 114), (-86, 43, 94, 128),
        (-71, 49, 94, 141), (-64, 50.5, 94, 145), (-57, 51.7, 94, 148),
        (-40, 54, 94, 153), (-20, 55, 94, 155), (1, 55, 94, 154),
        (22, 53.5, 94, 151), (44, 51, 94, 145), (65, 47.4, 93, 137),
        (87, 42, 92, 127), (110, 34, 91, 116), (131, 23, 90, 105),
        (145, 12, 89.5, 97), (149, 5, 89.5, 94)])
    # Curved continuous canopy with gradients baked into the vertices.
    theta = np.linspace(0, pi, 33)
    def section(x, w, base, crown):
        return np.c_[np.full(len(theta), x), w*np.cos(theta),
                     base+(crown-base)*np.sin(theta)]
    p = np.array([section(*row) for row in profile])
    normals = unit(np.cross(np.gradient(p, axis=1), np.gradient(p, axis=0)))
    colours = np.zeros((*p.shape[:2], 4))
    tint = np.array([[11, 20, 51], [12, 30, 67], [13, 46, 82], [8, 82, 132],
                     [23, 130, 165], [49, 176, 185], [188, 254, 245]])
    for i, (x, w, base, crown) in enumerate(profile):
        for j, t in enumerate(theta):
            sky = sin(t)
            shade = np.clip((crown-99)/38, .18, 1)
            a = 0.7*sky + .28*sky**3
            # Paired blue reflection bands and a dark tinted perimeter.
            v = a*(.66+.40*np.exp(-((x-46)/60)**2))*shade
            t = (90*v+34*np.exp(-((sky-.68)/.16)**2)*shade)/96
            rgb = [np.interp(t, [0, .12, .37, .58, .83, 1, 1.5], c) for c in tint.T]
            colours[i, j] = [*rgb, 28]
    for i in range(len(p)-1):
        mat = colours[i:i+2]
        if i < 2:
            mat = CREAM
        elif i == 2:
            mat = ORANGE
        elif i == 3:
            mat = INK
        elif i == 4:
            mat = TANG
        grid(m, p[i:i+2], mat, normals[i:i+2], wrap=False)
    # Real coaming around the edges and a crown belt behind the glass.
    for idx in (0, -1):
        tube(m, p[:, idx], 5., INK, 9)
        sign = 1 if idx == 0 else -1
        tube(m, p[:, idx] + [0, sign*2., 2.2], 3.15, ORANGE, 9)
        tube(m, p[5:14, idx]+[0, sign*4.3, 1.25], 1.32, MINT, 7)
    tube(m, p[5], 1.95, INK, 7)
    tube(m, p[3], 1.9, IVORY, 7)
    # Tapered streaks lie on the glass quads and use their interpolated normals.
    def streak(bounds, mat):
        points, ns = [], []
        for i, left, right in bounds:
            row, nrow = [], []
            for a in (left, right):
                j = int(a)
                frac = a-j
                normal = unit(normals[i, j]*(1-frac) + normals[i, j+1]*frac)
                row.append((1-frac)*p[i, j]+frac*p[i, j+1]+.39*normal)
                nrow.append(normal)
            points.append(row)
            ns.append(nrow)
        grid(m, points, mat, np.array(ns), wrap=False)
    streak([(6, 8.02, 8.58), (7, 7.9, 9.05), (8, 8., 9.14),
            (9, 8.48, 9.4), (10, 9.1, 9.72), (11, 10.35, 10.65)],
           paint('87E4DC', .13))
    streak([(7, 6.8, 7.), (8, 6.9, 7.15), (9, 7.3, 7.57)],
           paint('BAFAE6', .13))
    streak([(9, 22.8, 23.1), (10, 22.2, 23.1), (11, 21.3, 22.5),
            (12, 20.1, 21.1), (13, 18.8, 19.)], paint('82DFDB', .14))
    streak([(11, 23.5, 23.78), (12, 22.1, 22.28)], paint('BEFCF2', .13))
    # Spine between the twin engines. Raised cooling slats are visible from
    # above without obscuring either turbine in the chase view.
    loft(m, [(-169, 0, 86, 6, 6, 4), (-157, 0, 94, 11, 13, 6),
             (-128, 0, 101, 18, 16, 9), (-99, 0, 106, 22, 16, 9),
             (-81, 0, 112, 24, 15, 10)], CREAM, 'x', 4)
    for i in range(5):
        x = -146 + i*10
        z = 111 + i*2.64
        box(m, (x, 0, z), (5.4, 17+i*2, 3.4), INK, 2.5, 1.5, 2, rot=ry(-.22))


def hover():
    m = Mesh()
    side = Mesh()
    hover_wing(side)
    hover_duct(side)
    hover_engine(side)
    m.pair(side)
    hover_hull(m)
    hover_canopy(m)
    return m


if __name__ == '__main__':
    builders = {'wheel': wheel, 'brush': brush, 'fan': fan, 'buggy': buggy, 'hover': hover}
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('parts', nargs='*', help='Space separated mesh names, or all by default')
    names = parser.parse_args().parts or list(builders)
    for name in names:
        if name not in builders:
            parser.error(f'Unknown part {name}. Choose from {list(builders)}.')
        builders[name]().save(name)

