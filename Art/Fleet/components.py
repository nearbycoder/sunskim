"""Interchangeable hardware shared by every chassis. All pivots are local zero."""
from math import sin, cos
import numpy as np
from fabrication import patch, plate
from geometry import TAU, Z, Mesh, basis, rz, unit, grid, cap, lathe, disc, ring
from finish import (CERAMIC, PEARL, VOID, BLACK, INK, RUBBER, TREAD, STEEL, GRAPHITE,
                    TITANIUM, CARBON, ALLOY, COPPER, BRASS, BRONZE, ORANGE,
                    JADE, PETROL, TEAL, AQUA)
from rig import mounts

WHEELS = mounts("buggy", "wheels")
BRUSHES = mounts("buggy", "discs")
FANS = mounts("hover", "rotors")


def wheel():
    m = Mesh()
    o = (0, 0, 0)
    # Hollow sidewall. Asymmetric shoulder blocks follow a 34 cm rolling circle.
    lathe(m, o, [(16.4,-12.4), (20,-13.1), (25.6,-13.1), (28,-12.5),
                 (30.7,-10.7), (31.8,-7.5), (31.8,7.5), (30.7,10.7),
                 (28,12.9), (24.5,14.35), (21.5,14.6), (19.,14.4),
                 (17.9,13.55), (16.4,13.5), (16.4,-12.4)],
          [BLACK, RUBBER, RUBBER, RUBBER, INK, BLACK, INK, RUBBER, RUBBER,
           RUBBER, TREAD, RUBBER, BLACK, VOID], 32, 'y', caps=False)
    for j in range(24):
        for s in (-1, 1):
            a = j*TAU/24 + (.053 if s > 0 else 0.)
            def row(r, half_width, inside, outside, offset):
                phi = a+np.array([-half_width,half_width,half_width+offset,-half_width+offset])
                p = np.c_[r*np.sin(phi), s*np.array([inside,inside,outside,outside]), r*np.cos(phi)]
                return p if s == 1 else p[::-1]
            p = np.array([row(29.85,.113,.15,12.35,.092),
                          row(33.4,.102,.3,11.1,.093),
                          row(34.,.085,.69,10.25,.092)])
            grid(m, p, RUBBER, flat=True)
            m.add(p[-1], unit(p[-1]*(1,0,1)), TREAD, [0,1,2,0,2,3])
            # Every other shoulder has a distinct load-bearing rib.
            if j % 2 == 0:
                phi = a+.11
                rr = np.array([25.6, 28., 30.7])[:, None]
                yy = np.array([14., 13.18, 10.9] if s > 0 else [13.2, 12.7, 10.9])[:, None]*s
                angles = phi + np.array([[.047], [.053], [.064]]) * np.array([s, -s])
                ribs = np.stack([rr*np.sin(angles), np.broadcast_to(yy, angles.shape),
                                 rr*np.cos(angles)], axis=2)
                grid(m, ribs, TREAD, wrap=False)
    # Inner brake housing, recessed copper rotor and outer beadlock lip.
    lathe(m, o, [(7,-13.1), (15,-12.88), (17,-11.8), (17,7.8), (15,8.3)],
          [STEEL, INK, BLACK, VOID], 20, "y")
    # Plated rotor overlays an already closed drum. Share its hidden back face.
    lathe(m, o, [(15.2,8.42),(13.8,9.4),(11.3,9.4),(10.,8.54)],
          [BRONZE,COPPER,BRONZE], 21, 'y', caps=False)
    lathe(m, o, [(15.8,7.), (18.,10.), (18.55,13.65), (18.05,14.9),
                 (16.9,15.1), (16.1,14.6), (15.7,13.), (15.8,7.)],
          [BLACK, STEEL, TITANIUM, ALLOY, GRAPHITE, BLACK, INK], 28, 'y', caps=False)
    for j in range(7):
        a = j*TAU/7
        br = rz(a) @ basis('y')
        plate(m, [(4,-2.3),(8.5,-2.7),(16.7,-.65),(16.7,3.3),
                  (11.8,2.8),(4.2,1.65)], 10.8, 15.25, GRAPHITE, rot=br,
              bevel=.5, lean=(-.3,.3), side=INK, trim=STEEL)
        patch(m, o, [(8.6,-1.65),(15.1,-.18),(15.1,.82),(8.6,-.54)],
              TITANIUM, br, 15.42)
        patch(m, o, [(6.7,3.4),(7.65,3.45),(8.3,4.28),(7.4,4.3)], BLACK, br, 9.7)
        # Raised hub bolt with a contrasting washer.
        disc(m, (5.45*cos(a),16.55,5.45*sin(a)), .79, 1.1, BLACK, 'y', 6, 0.)
    lathe(m, o, [(7.1,12.),(7.7,14.7),(7.,16.15),(4.45,16.15),(4.15,16.6)],
          [INK, BLACK, COPPER, BRASS], 20, 'y')
    disc(m, (0,17.25,0), 4.1, 2.34, INK, 'y', 8, .48)
    disc(m, (0,18.27,0), 2.23, .42, TITANIUM, 'y', 8, 0.)
    lathe(m, o, [(20.38,14.8),(19.65,14.8)], GRAPHITE, 28, 'y', caps=False)
    for j in range(3):
        a = j*TAU/3
        lathe(m, o, [(24.35,14.57),(22.8,14.81)],ORANGE if j == 0 else STEEL,
              3,'y',caps=False,arc=(a-.18,a+.18))
    return m


def brush():
    m = Mesh()
    o = (0, 0, 0)
    # Carbon fibre skirts, slotted tufts and reinforcing bands.
    lathe(m, o, [(32,-8.5), (41.2,-8.5), (35.8,1.4), (30.5,3.3)], BLACK, 32)
    for j in range(40):
        a = j*TAU/40
        col = [PETROL, JADE, PETROL, INK, CARBON, GRAPHITE, CARBON, INK][j % 8]
        def tuft(angles, r1, r2, z):
            r = np.array([r1, r2, r2, r1])
            return np.c_[r*np.cos(angles), r*np.sin(angles), np.full(4, z)]
        p = np.array([tuft(a+np.array([-.074,-.064,.062,.074]), 37., 50.5, -10.),
                      tuft(a+np.array([-.071,-.069,.069,.071])+.17, 30.7,38.4,2.7)])
        grid(m, p, np.array([[col],[BLACK]]), flat=True)
        cap(m, p[0], col, Z, True)
    lathe(m, o, [(36,.2), (39,1.3), (40.4,2.65), (40.4,4.15),
                 (39,5.4), (37,6.1), (34.2,6.4), (32.5,6.8),
                 (29.,6.8), (26.6,5.65), (15.6,5.65), (13.4,7.7),
                 (12.,10.), (9.4,11.6)],
          [BLACK, INK, RUBBER, STEEL, COPPER, BRASS, INK, GRAPHITE, INK,
           BLACK, STEEL, TITANIUM, CARBON], 36)
    # Three balanced cast guides feed the central extractor.
    for j in range(3):
        a = j*TAU/3
        ring(m, o, 30.0, 36., 6.18, 7.48, CERAMIC, 'z', 7, .26, (a, a+.96))
        ring(m, o, 30.0, 36., 6.18, 7.48, ORANGE, 'z', 2, 0., (a+1.02, a+1.19))
        lathe(m, o, [(20.7,6.15),(19.1,6.15)],TEAL,5,caps=False,arc=(a,a+1.22))
        plate(m, [(12,-2.2), (28,3.), (28,8.), (12,3.)], 5.38, 7.8,
              GRAPHITE, rot=rz(a), bevel=.4, trim=ALLOY)
        for d in (.54, 1.48):
            disc(m, (24*cos(a+d),24*sin(a+d),6.), 1.2, 1.2, TITANIUM, n=6, bevel=0.)
    return m


def fan():
    m = Mesh()
    o = (0, 0, 0)
    # A cambered, twisted aerofoil with a thin metal leading edge and clipped tip.
    for j in range(11):
        r = np.array([12., 23., 40., 56.5, 61., 64., 66.5])[:, None]
        v = np.array([-.5, -.40, .03, .37, .50])[None]
        u = (r-12)/54.5
        theta = j*TAU/11+.52*u**2.25+(.485-.225*u)*v
        z = (6.-1.9*u)*v+1.4*(1.-4*v*v)-1.8*u**2
        p = np.stack((np.cos(theta)*r, np.sin(theta)*r, z), axis=2)
        bot = p - np.stack((np.zeros_like(z),np.zeros_like(z),
                            1.05+.87*(1-4*v*v)+np.zeros_like(z)), axis=2)
        col = np.broadcast_to(np.array([INK, GRAPHITE, STEEL, GRAPHITE, TITANIUM,
                                        ORANGE if j%3 == 0 else PEARL, CARBON])[:,None],
                              (len(r),v.size,4)).copy()
        col[:,0] = ALLOY
        col[:, -1] = BLACK
        grid(m, p, col, wrap=False, flip=True)
        grid(m, bot, CARBON, wrap=False)
        grid(m, np.stack([bot[:,0],p[:,0]]), ALLOY, wrap=False)
        grid(m, np.stack([bot[:,-1],p[:,-1]]), INK, wrap=False, flip=True)
        grid(m, np.stack([bot[-1],p[-1]]), STEEL, wrap=False)
        grid(m, np.stack([bot[0],p[0]]), BLACK, wrap=False, flip=True)
    lathe(m, o, [(10.,-10.),(16.5,-6.8),(17.,-4.),(17.,3.65),(16.,5.9),
                 (14.2,6.8),(13.6,8.5),(10.3,10.75),(5.7,12.6)],
          [BLACK,CARBON,STEEL,COPPER,BRASS,INK,GRAPHITE,TITANIUM], 24)
    disc(m, (0,0,12.28), 5.1, .92, BLACK, n=12, bevel=.25)
    ring(m, o, 2.8, 4.1, 12.59, 12.75, AQUA, n=16, bevel=0.)
    return m
