"""Palette, assembly coordinates and rotating hardware shared by SUNSKIM vehicles."""
from math import sin, cos
import numpy as np
from geometry import TAU, Z, Mesh, unit, paint, grid, cap, lathe, disc, ring

# Enamel and composite colours are sRGB.
CREAM = paint('FFF0CD', .34)
IVORY = paint('FFF8E2', .29)
SAND = paint('DBBE93', .46)
ORANGE = paint('FF632B', .33)
TANG = paint('FF8537', .29)
RUST = paint('C43C20', .44)
INK = paint('122338', .64)
RUBBER = paint('1D3044', .78)
TREAD = paint('283B4C', .73)
BLACK = paint('081629', .74)
SHADOW = paint('111C2F', .49)
STEEL = paint('415B70', .42)
SLATE = paint('638094', .35)
ALLOY = paint('A8C3C1', .33)
GOLD = paint('FFB02E', .33)
TEAL = paint('23C4AF', .32)
JADE = paint('087B83', .4)
PETROL = paint('123F59', .41)
MINT = paint('66FFE0', glow=1.65)
ICE = paint('CDFFED', glow=2.15)
WHITE = paint('FFF0BF', glow=1.35)
RED = paint('FF3B29', glow=1.5)
AMBER = paint('FF9D19', glow=1.25)
BLADE = paint('486E80', .29)

WHEELS = [(x, y, 34) for x in (-75, 57) for y in (-76, 76)]
BRUSHES = [(140, y, 10) for y in (-52.5, 52.5)]
FANS = [(-4, y, 82) for y in (-146, 146)]



def wheel():
    m = Mesh()
    hub = (0, 0, 0)
    lathe(m, hub, [(24, -13.2), (28, -12.8), (30.9, -10), (31.8, -6),
                   (31.8, 6), (31, 10.4), (29, 12.8), (25.8, 14.1),
                   (21, 14.7), (19, 14.1), (17.8, 12.6)],
          [RUBBER]*7 + [INK, RUBBER, BLACK], 32, 'y')
    for j in range(22):
        for sign in (-1, 1):
            angle = j*TAU/22
            # Parameterise the tread in polar space so the rolling radius is
            # exactly 34 cm even at the leading and trailing corners.
            def tread_row(r, width, inside, outside):
                a = angle + np.array([-width-.055, width-.055, width+.07, -width+.07])
                y = sign * np.array([inside, inside, outside, outside])
                p = np.c_[r*np.sin(a), y, r*np.cos(a)]
                return p if sign == 1 else p[::-1]
            p = np.array([tread_row(29.2, .114, .4, 12.6),
                          tread_row(33., .114, .7, 11.2),
                          tread_row(34., .093, 1.25, 10.2)])
            grid(m, p, RUBBER, flat=True)
            n = unit(p[-1] * (1, 0, 1))
            m.add(p[-1], n, TREAD, [0, 1, 2, 0, 2, 3])
    lathe(m, hub, [(18.6, 11.6), (19.6, 13.1), (19.6, 14.6), (18.1, 15.7),
                   (16.5, 15.7), (14, 14.35), (11, 14.3), (9.3, 15.8),
                   (7.2, 16.2), (6.2, 16.8)],
          [STEEL, ALLOY, CREAM, IVORY, CREAM, CREAM, ORANGE, ORANGE, RUST], 28, 'y')
    ring(m, hub, 21.2, 22.4, 14.25, 14.82, STEEL, 'y', 28, 0)
    disc(m, (0, 16.9, 0), 6.1, 2, INK, 'y', 16, .6)
    disc(m, (0, 18, 0), 4.2, .95, TEAL, 'y', 12, .35)
    for j in range(6):
        a = j*TAU/6
        disc(m, (-12.9*cos(a), 14.8, 12.9*sin(a)), 1.6, 1.45, INK, 'y', 6, 0)
    ring(m, hub, 23.5, 26.8, 14.04, 14.85, TANG, 'y', 3, 0, (-.22, .12))
    return m


def brush():
    m = Mesh()
    o = (0, 0, 0)
    lathe(m, o, [(38.8, -9.5), (40, -9), (35.8, 1.6), (30.5, 3.5)], INK, 36)
    for j in range(36):
        a = j*TAU/36
        col = TEAL if j % 9 in (0, 1, 2) else (JADE if j % 3 else PETROL)
        low = a + np.array([-.088, -.071, .064, .075])
        high = a + np.array([-.086, -.08, .078, .085]) + .128
        def tuft(angles, r1, r2, z):
            r = np.array([r1, r2, r2, r1])
            return np.c_[r*np.cos(angles), r*np.sin(angles), np.full(4, z)]
        p = np.array([tuft(low, 37.1, 50.5, -10), tuft(high, 30.7, 38.4, 2.7)])
        grid(m, p, np.array([[col], [INK]]), flat=True)
        cap(m, p[0], col, Z, True)
    lathe(m, o, [(35.5, .4), (39.6, 1.5), (40.4, 2.8), (40.4, 4.1),
                 (39, 5.8), (36, 6.7), (29, 7.6), (22.4, 7.6), (19.4, 6.6),
                 (13.9, 6.6), (11.9, 10.5), (9.4, 11.6)],
          [INK, INK, RUBBER, ORANGE, TANG, ORANGE, ORANGE, RUST, STEEL, CREAM, CREAM], 36)
    for j in range(3):
        a = TAU*j/3
        ring(m, o, 24, 33, 6.9, 7.95, IVORY, 'z', 4, 0, (a, a+.54))
        for d in (.82, 1.04):
            disc(m, (17*cos(a+d), 17*sin(a+d), 7.15), 1.5, 1.35, INK, n=6, bevel=0)
    return m


def fan():
    m = Mesh()
    o = (0, 0, 0)
    # Broad airfoils with radial twist and swept-back tips.
    for j in range(12):
        radii = np.array([12., 21., 37., 53., 60., 64.4, 66.5])[:, None]
        v = np.array([-.5, -.27, .22, .5])[None]
        u = (radii-12)/54.5
        a = j*TAU/12 + .62*u**1.7 + (.46 - .13*u)*v
        z = (6.4-1.7*u)*v + 1.85*(1-4*v*v) - 2*u**2
        p = np.stack((np.cos(a)*radii, np.sin(a)*radii, z), axis=2)
        bot = p - np.array([0, 0, 1.7])
        mats = [STEEL, BLADE, SLATE, ALLOY, ALLOY, (TEAL if j % 3 else TANG), INK]
        grid(m, p, np.array(mats)[:, None], wrap=False, flip=True)
        grid(m, bot, STEEL, wrap=False)
        grid(m, np.stack([bot[:, 0], p[:, 0]]), PETROL, wrap=False)
        grid(m, np.stack([bot[:, -1], p[:, -1]]), STEEL, wrap=False, flip=True)
        grid(m, np.stack([bot[-1], p[-1]]), TEAL, wrap=False)
    lathe(m, o, [(11, -10), (16, -7), (17, -4), (17, 4), (16, 6.5),
                 (14.6, 7.8), (11.9, 10.3), (8.5, 11.6), (5, 12.25)],
          [INK, RUBBER, STEEL, INK, MINT, ORANGE, TANG, TANG], 24)
    disc(m, (0, 0, 12.3), 4.3, .9, CREAM, n=16, bevel=.3)
    return m

