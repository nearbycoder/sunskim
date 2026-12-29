"""Small parametric surfacing tools for SUNSKIM. All matrix bases use row vectors."""
from pathlib import Path
from math import sin, cos, pi, radians
import struct
import numpy as np

ROOT = Path(__file__).resolve().parents[2]
DEST = ROOT / 'Sunskim/Content/MediaData/Fleet'
QA = ROOT / 'QA/Fleet'
FMT = np.dtype([('p', '<f4', 3), ('n', '<f4', 3), ('mat', 'u1', 4)])
X, Y, Z = np.eye(3)
I = np.eye(3)
TAU = 2 * pi


def unit(v):
    return v / np.maximum(1e-20, np.linalg.norm(v, axis=-1, keepdims=True))


def dot(a, b):
    return np.sum(a * b, axis=-1)


def rx(a):
    s, c = sin(a), cos(a)
    return np.array([[1, 0, 0], [0, c, s], [0, -s, c]])


def ry(a):
    s, c = sin(a), cos(a)
    return np.array([[c, 0, -s], [0, 1, 0], [s, 0, c]])


def rz(a):
    s, c = sin(a), cos(a)
    return np.array([[c, s, 0], [-s, c, 0], [0, 0, 1]])


def basis(axis):
    if isinstance(axis, str):
        return {'z': I, 'x': I[[1, 2, 0]], '-x': np.array([-Y, Z, -X]),
                'y': np.array([-X, Z, Y]), '-y': np.array([X, Z, -Y]),
                '-z': np.array([X, -Y, -Z])}[axis]
    return np.asarray(axis)


def perp(axis):
    a = unit(np.asarray(axis))
    u = unit(np.cross(a, Z if abs(a[2]) < .95 else Y))
    return np.array([u, np.cross(a, u), a])


def paint(hexcode, rough=.44, glow=0):
    assert not glow or 0 < glow <= 55 / 12
    return np.array([*bytes.fromhex(hexcode.strip('#')),
                     round(200 + 12 * glow if glow else 200 * rough)], dtype=float)


def read_skm(path):
    data = path.read_bytes()
    sig, nv, ni = struct.unpack_from('<4sII', data)
    assert sig == b'SKM1' and ni % 3 == 0 and len(data) == 12 + nv * 28 + ni * 4
    v = np.frombuffer(data, dtype=FMT, count=nv, offset=12)
    t = np.frombuffer(data, dtype='<u4', count=ni, offset=12 + nv * 28)
    return v, t.reshape((-1, 3))


class Mesh:
    """Build indexed patches. Welding happens after normal and material splits."""
    def __init__(self):
        self.parts = []

    def add(self, p, normal, mat, tri):
        p = np.asarray(p, float)
        n = np.broadcast_to(normal, p.shape).reshape(-1, 3)
        c = np.broadcast_to(mat, (*p.shape[:-1], 4)).reshape(-1, 4)
        self.parts.append((p.reshape(-1, 3), n, c, np.asarray(tri, int).reshape(-1, 3)))

    def place(self, other, pos=(0, 0, 0), rot=I):
        b = basis(rot)
        mirrored = np.linalg.det(b) < 0
        for p, n, c, t in other.parts:
            self.parts.append((p @ b + pos, n @ b, c, t[:, ::-1] if mirrored else t))

    def pair(self, other):
        self.place(other)
        self.place(other, rot=np.diag([1., -1., 1.]))

    def encode(self):
        offsets = np.cumsum([0] + [len(p) for p, *_ in self.parts])
        v = np.empty(offsets[-1], dtype=FMT)
        faces = []
        for i, (p, n, c, t) in enumerate(self.parts):
            sl = slice(offsets[i], offsets[i+1])
            v['p'][sl] = p.round(5)
            v['n'][sl] = unit(n).round(6)
            v['mat'][sl] = np.rint(c).clip(0, 255)
            faces.append(t + offsets[i])
        f = np.concatenate(faces)
        # Discard any collapsed bevels. In a tight bend a nearly tangent normal
        # can flip against a triangle. Give just that corner a plane normal.
        a, b, c = v['p'][f].transpose(1, 0, 2)
        cross = np.cross(b - a, c - a)
        valid = np.linalg.norm(cross, axis=1) > 1e-4
        f, fn = f[valid], unit(cross[valid])
        bad = np.where(dot(v['n'][f], fn[:, None]) < .01)
        if len(bad[0]):
            split = v[f[bad]].copy()
            split['n'] = fn[bad[0]]
            f[bad] = np.arange(len(split)) + len(v)
            v = np.concatenate([v, split])
        assert np.isfinite(v['p']).all() and np.isfinite(v['n']).all()
        # Sort by first use to preserve the natural triangle-cache ordering.
        v = v[f.ravel()]
        v['p'][v['p'] == 0] = 0
        v['n'][v['n'] == 0] = 0
        _, first, inv = np.unique(v, return_index=True, return_inverse=True)
        order = np.argsort(first)
        v = v[first[order]]
        f = np.argsort(order)[inv].astype('<u4').reshape(-1, 3)
        return v, f

    def save(self, name):
        DEST.mkdir(parents=True, exist_ok=True)
        path = DEST / (name + '.skm')
        v, f = self.encode()
        if len(v) >= 65535:
            raise ValueError(f'{name} has {len(v)} vertices, exceeds the fleet web budget')
        body = struct.pack('<4sII', b'SKM1', len(v), f.size) + v.tobytes() + f.tobytes()
        if not path.exists() or path.read_bytes() != body:
            path.write_bytes(body)
        print(f'{name:8} {len(v):6,d} verts  {len(f):6,d} tris  {len(body)/1024:7.1f} KiB',
              '   ', np.round(v['p'].min(0), 2), np.round(v['p'].max(0), 2))


def tangent(p, axis, wrap=False):
    if wrap:
        return np.roll(p, -1, axis=axis) - np.roll(p, 1, axis=axis)
    return np.gradient(p, axis=axis)


def grid(m, p, mat, n=None, wrap=True, flip=False, flat=False):
    """Rows follow the extrusion, columns follow the positive cross section."""
    p = np.asarray(p)
    u, v = p.shape[:2]
    a = np.arange((u-1) * v).reshape(u-1, v)
    b = np.roll(a, -1, axis=1)
    if not wrap:
        a, b = a[:, :-1], b[:, :-1]
    tri = np.stack((a, b, b+v, a, b+v, a+v), axis=-1).reshape(-1, 3)
    if flip:
        tri = tri[:, ::-1]
    if flat:
        q = p.reshape(-1, 3)[tri]
        fn = unit(np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]))
        colours = np.broadcast_to(mat, (u, v, 4)).reshape(-1, 4)[tri]
        m.add(q, fn[:, None], colours, np.arange(tri.size))
    else:
        if n is None:
            n = unit(np.cross(tangent(p, 1, wrap), tangent(p, 0)))
            if flip:
                n = -n
        m.add(p, n, mat, tri)


def cap(m, p, mat, axis, flip=False, center=None):
    # For convex sections, an interior fan keeps long sides well conditioned.
    k = len(p)
    indices = np.array([[k, i, (i+1) % k] for i in range(k)])
    if center is None:
        center = np.mean(p, axis=0)
    if flip:
        indices = indices[:, ::-1]
    m.add(np.vstack((p, center)), -axis if flip else axis, mat, indices)


def roundpath(hx, hy, rad, q=3):
    """A counterclockwise rounded rectangle in its local XY plane."""
    rad = min(rad, hx-.001, hy-.001)
    corners = np.array([[1, 1], [-1, 1], [-1, -1], [1, -1]])
    a = (np.arange(4)[:, None] + np.linspace(0, 1, q+1)) * pi / 2
    d = np.stack([np.cos(a), np.sin(a)], axis=-1).reshape(-1, 2)
    p = np.repeat(corners * [hx-rad, hy-rad], q+1, axis=0) + rad * d
    return p, d


def box(m, center, dims, mat, r=1.5, bevel=None, q=2, e=1, rot=I):
    """Rounded panel with circular XY corners and explicitly filleted top/bottom."""
    hx, hy, hz = np.asarray(dims) / 2
    r = min(hx-.01, hy-.01, r)
    b = min(hz-.005, r-.002, r if bevel is None else bevel)
    base, d = roundpath(hx, hy, r, q)
    lat = np.linspace(-pi/2, 0, e+1)
    lat = np.r_[lat, -lat[::-1]]
    z = np.r_[np.full(e+1, -hz+b), np.full(e+1, hz-b)] + b*np.sin(lat)
    p = np.empty((len(z), len(d), 3))
    n = np.empty_like(p)
    p[:, :, :2] = base + (np.cos(lat)[:, None, None] - 1) * b * d
    p[:, :, 2] = z[:, None]
    n[:, :, :2] = np.cos(lat)[:, None, None] * d
    n[:, :, 2] = np.sin(lat)[:, None]
    br = basis(rot)
    p = p @ br + center
    grid(m, p, mat, n @ br)
    cap(m, p[0], mat, br[2], True)
    cap(m, p[-1], mat, br[2])


def loft(m, profile, mat, rot='z', q=4, caps=True, oval=0):
    """Sections are (station, u, v, half-width, half-height, corner-radius).
    Local axes (u,v,station) are (X,Y,Z), (Y,Z,X) or (-X,Z,Y).
    Positive oval instead uses a superellipse exponent with 4*q points.
    """
    br = basis(rot)
    rings = []
    for pos, x, y, hx, hy, r in profile:
        if oval:
            t = np.arange(q*4) * TAU / (4*q)
            d = np.column_stack((np.cos(t), np.sin(t)))
            xy = np.sign(d) * abs(d)**oval * (hx, hy)
        else:
            xy = roundpath(hx, hy, r, q)[0]
        rings.append(np.c_[xy + (x, y), np.full(len(xy), pos)] @ br)
    p = np.asarray(rings)
    mat = np.asarray(mat)
    if mat.ndim == 2:
        mat = mat[:, None, :]
    grid(m, p, mat)
    if caps:
        c = np.broadcast_to(mat, (*p.shape[:-1], 4))
        cap(m, p[0], c[0, 0], br[2], True)
        cap(m, p[-1], c[-1, 0], br[2])
    return p


def lathe(m, center, profile, mat, n=24, rot='z', caps=True, arc=None, crease=54):
    """Revolve an ordered radius/height section from bottom toward top.
    A list of materials paints individual strips. Close annuli by repeating
    the first point at the end and omitting caps.
    """
    br = basis(rot)
    prof = np.asarray(profile)
    r, z = prof.T
    a = np.arange(n) * TAU / n if arc is None else np.linspace(*arc, n+1)
    d = np.column_stack((np.cos(a), np.sin(a)))
    p = np.empty((len(r), len(a), 3))
    p[:, :, :2] = r[:, None, None] * d
    p[:, :, 2] = z[:, None]
    p = p @ br + center
    edge = unit(np.diff(prof, axis=0))
    en = np.column_stack((edge[:, 1], -edge[:, 0]))
    sn, tn = en.copy(), en.copy()
    closed = np.allclose(prof[0], prof[-1])
    for i in range(len(en) if closed else len(en)-1):
        j = (i + 1) % len(en)
        if en[i] @ en[j] > cos(radians(crease)):
            tn[i] = sn[j] = unit(en[i] + en[j])
    layers = np.broadcast_to(mat, (len(en), 4))
    normals = np.empty((len(en), 2, len(a), 3))
    norms = np.stack((sn, tn), axis=1)
    normals[:, :, :, :2] = norms[:, :, :1, None] * d
    normals[:, :, :, 2] = norms[:, :, 1, None]
    normals = normals @ br
    for i in range(len(en)):
        grid(m, p[i:i+2], layers[i], normals[i], wrap=arc is None)
    if caps:
        cap(m, p[0], layers[0], br[2], True, np.asarray(center) + z[0]*br[2])
        cap(m, p[-1], layers[-1], br[2], False, np.asarray(center) + z[-1]*br[2])
    if arc is not None and closed:
        for i, rev in ((0, False), (-1, True)):
            axis = np.array([sin(a[i]), -cos(a[i]), 0]) @ br
            cap(m, p[:-1, i], layers[0], axis, rev)


def disc(m, center, radius, height, mat, rot='z', n=20, bevel=.5):
    r, h = radius, height/2
    f = min(bevel, r*.5, h*.94)
    prof = [(r-f, -h), (r, -h+f), (r, h-f), (r-f, h)] if f else [(r, -h), (r, h)]
    lathe(m, center, prof, mat, n, rot, crease=48)


def ring(m, center, inner, outer, z0, z1, mat, rot='z', n=32, bevel=.4, arc=None):
    f = min((z1-z0)*.45, (outer-inner)*.45, bevel)
    a, b = inner, outer
    prof = [(b-f, z0), (b, z0+f), (b, z1-f), (b-f, z1),
            (a+f, z1), (a, z1-f), (a, z0+f), (a+f, z0), (b-f, z0)]
    if not f:
        prof = [(b, z0), (b, z1), (a, z1), (a, z0), (b, z0)]
    lathe(m, center, prof, mat, n, rot, caps=False, arc=arc)


def rod(m, start, end, radius, mat, n=10, bevel=0):
    a, b = np.array(start), np.array(end)
    disc(m, (a+b)/2, radius, np.linalg.norm(b-a), mat, perp(b-a), n, bevel)


def tube(m, path, radius, mat, n=8, caps=True):
    path = np.asarray(path)
    t = unit(tangent(path, 0))
    u = perp(t[0])[0]
    a = np.arange(n)*TAU/n
    normal = []
    for axis in t:
        v = unit(np.cross(axis, u))
        u = np.cross(v, axis)
        normal.append(np.cos(a)[:, None]*u + np.sin(a)[:, None]*v)
    normal = np.asarray(normal)
    p = path[:, None] + normal*np.broadcast_to(radius, len(path))[:, None, None]
    grid(m, p, mat, normal)
    if caps:
        cap(m, p[0], mat, t[0], True)
        cap(m, p[-1], mat, t[-1])


def bezier(a, b, c, d, steps=10):
    t = np.linspace(0, 1, steps+1)[:, None]
    return (1-t)**3*a + 3*t*(1-t)**2*b + 3*t*t*(1-t)*c + t**3*d


def slab(m, xy, z0, z1, mat, pos=(0, 0, 0), rot=I, lean=(0, 0)):
    """Convex polygon extrusion, with an optional offset for the upper cap."""
    xy = np.asarray(xy, float)
    if np.sum(xy[:, 0] * np.roll(xy[:, 1], -1) - xy[:, 1] * np.roll(xy[:, 0], -1)) < 0:
        xy = xy[::-1]
    br = basis(rot)
    p = np.array([np.c_[xy, np.full(len(xy), z0)],
                  np.c_[xy+lean, np.full(len(xy), z1)]]) @ br + pos
    grid(m, p, mat, flat=True)
    cap(m, p[0], mat, br[2], True)
    cap(m, p[-1], mat, br[2])
