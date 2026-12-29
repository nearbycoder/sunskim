"""Little hard-surface model shop. Local dimensions are in centimetres.

The authoring space is UE's X-forward/Y-right/Z-up. A reader at +X looks at
the -Y direction on the right of the display. Plaque outlines follow that
convention. All index buffers use outward mathematical cross products.
"""
from __future__ import annotations

import math
import struct
from contextlib import contextmanager
from pathlib import Path

import numpy as np
from scipy.spatial import ConvexHull, cKDTree

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "Sunskim/Content/MediaData/Outpost"
QA = ROOT / "QA/Outpost"
VERTEX = np.dtype([("p", "<f4", 3), ("n", "<f4", 3), ("c", "u1", 4)])


def rgb(hexcode, rough=.5, *, glow=0):
    code = 200 + round(12 * glow) if glow else round(200 * rough)
    assert 0 <= code <= 255
    return (*bytes.fromhex(hexcode.lstrip("#")), code)


def tint(c, k):
    return (*(min(255, round(a * k)) for a in c[:3]), c[3])


def mix(a, b, t):
    return tuple(round(i + t * (j - i)) for i, j in zip(a, b))


def unit(v):
    v = np.asarray(v, dtype=float)
    return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-15)


def rot(z=0, y=0, x=0):
    """Return Rz @ Ry @ Rx. Positive Y rotates up towards +X."""
    a, b, c = np.deg2rad([z, y, x])
    ca, cb, cc = math.cos(a), math.cos(b), math.cos(c)
    sa, sb, sc = math.sin(a), math.sin(b), math.sin(c)
    return np.array([[ca*cb, ca*sb*sc-sa*cc, ca*sb*cc+sa*sc],
                     [sa*cb, sa*sb*sc+ca*cc, sa*sb*cc-ca*sc],
                     [-sb, cb*sc, cb*cc]])


def polar(r, a, z=0):
    a = math.radians(a)
    return np.array([r*math.cos(a), r*math.sin(a), z])


def regular(r, n, angle=0):
    a = np.deg2rad(angle) + np.arange(n) * (2*math.pi/n)
    return np.c_[r*np.cos(a), r*np.sin(a)]


def rect(w, h, r=0, seg=3):
    """CCW rounded rectangle. One segment cuts a single 45 degree corner."""
    w *= .5
    h *= .5
    r = min(r, w, h)
    if r <= 0:
        return np.array([(w,h), (-w,h), (-w,-h), (w,-h)])
    corners = []
    for i, (a, b) in enumerate(((w-r,h-r), (-w+r,h-r), (-w+r,-h+r), (w-r,-h+r))):
        t = (i + np.linspace(0, 1, seg+1)) * math.pi/2
        corners.extend(zip(a + r*np.cos(t), b + r*np.sin(t)))
    return clean(corners)


def clean(poly):
    p = np.array(poly, dtype=float)
    p = p[np.linalg.norm(p-np.roll(p, 1, axis=0), axis=1) > 1e-7]
    if len(p) < 3:
        raise ValueError("Cannot make a face from fewer than 3 corners")
    return p


def ccw(p):
    p = clean(p)
    area = np.sum(p[:,0]*np.roll(p[:,1], -1) - p[:,1]*np.roll(p[:,0], -1))
    return p if area > 0 else p[::-1]


def cross2(a, b):
    return a[...,0]*b[...,1] - a[...,1]*b[...,0]


def ears(poly):
    """Ear clipping for a simple CCW polygon, including recessed emblems."""
    p = np.asarray(poly)
    ix = list(range(len(p)))
    out = []
    delta = np.roll(p, -1, axis=0) - p
    turns = cross2(np.roll(delta, 1, axis=0), delta)
    if np.min(turns) > 1e-9:
        return np.array([(0, i, i+1) for i in range(1, len(p)-1)])
    while len(ix) > 3:
        for j, v in enumerate(ix):
            u, w = ix[j-1], ix[(j+1) % len(ix)]
            a, b, c = p[[u,v,w]]
            if cross2(b-a,c-a) < 1e-8:
                continue
            test = p[[i for i in ix if i not in (u,v,w)]]
            inside = ((cross2(b-a, test-a) > -1e-8)
                      & (cross2(c-b, test-b) > -1e-8)
                      & (cross2(a-c, test-c) > -1e-8))
            if not np.any(inside):
                out.append((u,v,w))
                del ix[j]
                break
        else:
            raise ValueError(f"Bad outline or self-intersection {p!r}")
    out.append(tuple(ix))
    return np.asarray(out)


def outline_normals(p):
    # Intersection of two offset lines at each corner. Also gives the
    # correct normal for a smooth, rounded side between tangent segments.
    e = np.roll(p, -1, axis=0) - p
    sn = unit(np.c_[e[:,1], -e[:,0]])
    pn = np.roll(sn, 1, axis=0)
    return sn, (sn + pn) / (1 + np.sum(sn*pn, axis=1, keepdims=True))


def smooth_pairs(n, threshold):
    a, b = n.copy(), n.copy()
    ok = np.sum(n[1:]*n[:-1], axis=1) > math.cos(math.radians(threshold))
    s = unit(n[1:]+n[:-1])
    b[:-1][ok] = s[ok]
    a[1:][ok] = s[ok]
    return a, b


def as_color(c, count):
    return np.broadcast_to(np.asarray(c, dtype=np.uint8), (count,4))


def strip_indices(n, loop=True):
    i = np.arange(n if loop else n-1)
    j = (i+1) % n
    return np.vstack([np.c_[i,j,j+n], np.c_[i,j+n,i+n]])


def basis_z(v):
    w = unit(v)
    u = unit(np.cross((1,0,0) if abs(w[2]) > .95 else (0,0,1), w))
    return np.column_stack([u, np.cross(w,u), w])


def bezier(*ctrl, n=12):
    t = np.linspace(0,1,n+1)[:,None]
    p = np.asarray(ctrl, dtype=float)[None,:,:]
    while p.shape[1] > 1:
        p = p[:,:-1] * (1-t[:,:,None]) + p[:,1:] * t[:,:,None]
    return p[:,0]


class Mesh:
    def __init__(self):
        self.org = np.zeros(3)
        self.axes = np.eye(3)
        self.verts = []
        self.faces = []
        self.count = 0
        self.solids = []

    @contextmanager
    def at(self, p=(0,0,0), *, z=0, y=0, x=0, axes=None):
        org, basis = self.org, self.axes
        self.org = org + basis @ p
        self.axes = basis @ (rot(z,y,x) if axes is None else axes)
        try:
            yield
        finally:
            self.org, self.axes = org, basis

    def add(self, p, normal, color, faces):
        v = np.empty(len(p), VERTEX)
        v["p"] = np.asarray(p) @ self.axes.T + self.org
        v["n"] = np.asarray(normal) @ self.axes.T
        v["c"] = color
        self.verts.append(v)
        self.faces.append(np.asarray(faces, dtype=np.int64)+self.count)
        self.count += len(p)

    def solid(self, points):
        self.solids.append((np.asarray(points) @ self.axes.T)+self.org)

    def trim(self, v, f):
        """Conservatively omit triangles buried inside closed convex parts.

        All three corners must be strictly inside the *same* volume.
        A view-independent geometric test keeps grazing shots and the
        undersides of overhangs intact. Decorative open surfaces never hide
        other geometry. The small tolerance guards against float32 rounding.
        """
        triangles = v["p"][f].astype(float)
        mins,maxs = triangles.min(1),triangles.max(1)
        tree = cKDTree(triangles.mean(1))
        keep = np.ones(len(f),bool)
        eps = .0125
        for hull in self.solids:
            lo,hi = np.min(hull,0),np.max(hull,0)
            ids = np.array(tree.query_ball_point(.5*(lo+hi),np.linalg.norm(hi-lo)*.5),int)
            ids = ids[keep[ids] & np.all(mins[ids] > lo+eps,axis=1)
                      & np.all(maxs[ids] < hi-eps,axis=1)]
            if not len(ids):
                continue
            eq = np.unique(ConvexHull(hull).equations.round(10),axis=0)
            planes = (triangles[ids].reshape(-1,3)@eq[:,:3].T)+eq[:,3]
            interior = np.max(planes.reshape(len(ids),-1),axis=1)<-eps
            keep[ids[interior]] = False
        return f[keep]

    def finish(self, *, trim=True):
        v = np.concatenate(self.verts)
        f = np.concatenate(self.faces)
        # Remove only the collapsed half-quads at a revolution's pole.
        a, b, c = v["p"][f].astype(float).transpose(1,0,2)
        cross = np.cross(b-a,c-a)
        areas = np.linalg.norm(cross, axis=1)
        ok = areas > 1e-7
        f = f[ok]
        alignment = np.sum(unit(cross[ok])[:,None,:]*v["n"][f], axis=2)
        if np.min(alignment) < -.001:
            i = np.unravel_index(np.argmin(alignment), alignment.shape)[0]
            raise ValueError(f"Bad normal or winding {alignment[i]} at {v[f[i]]}")
        if trim:
            f = self.trim(v, f)
        # Weld only records with identical paint and normals. Reorder by
        # first use to maintain a compact, cache-friendly index buffer.
        v["n"][np.abs(v["n"]) < 1e-7] = 0
        v["p"][np.abs(v["p"]) < 1e-7] = 0
        _, first, inv = np.unique(v[f.ravel()].view('V28'), return_index=True,
                                  return_inverse=True)
        order = first.argsort()
        keep = f.ravel()[first[order]]
        new_ids = np.empty_like(order)
        new_ids[order] = np.arange(len(order))
        v = v[keep]
        f = new_ids[inv].reshape((-1,3)).astype("<u4")
        return v, f

    def save(self, name):
        verts, faces = self.finish()
        buf = struct.pack("<4sII", b"SKM1", len(verts), faces.size)
        target = DATA / f"{name}.skm"
        DATA.mkdir(parents=True, exist_ok=True)
        buf += verts.tobytes() + faces.tobytes()
        if not target.exists() or target.read_bytes() != buf:
            temp = target.with_suffix(".skm.tmp")
            temp.write_bytes(buf)
            temp.replace(target)
        print(f"{name:>9} {len(verts):6,} verts {len(faces):6,} tris {len(buf)/1024:7.1f} KiB"
              f"  {np.round(verts['p'].min(0),1)} .. {np.round(verts['p'].max(0),1)}")

    def spin(self, rz, color, n=32, *, arc=(0,360), soft=48, caps=True):
        """Revolve a radial section in profile order from the bottom outwards.

        color is a material or list of materials per edge. Use pairs in the
        list to paint vertical gradients. Arcs get sealed at both ends.
        """
        p = np.asarray(rz, dtype=float)
        delta = np.diff(p, axis=0)
        if np.min(np.linalg.norm(delta,axis=1)) < 1e-7:
            raise ValueError(f"Duplicated point in radial profile {rz!r}")
        normals = unit(np.c_[delta[:,1], -delta[:,0]])
        a, b = smooth_pairs(normals, soft)
        if np.linalg.norm(p[0]-p[-1]) < 1e-7 and normals[-1]@normals[0] > math.cos(math.radians(soft)):
            a[0] = b[-1] = unit(normals[-1]+normals[0])
        full = abs(arc[1]-arc[0]-360) < .0001
        angles = np.deg2rad(np.linspace(arc[0], arc[1], n+1))
        if full:
            angles = angles[:-1]
        ray = np.c_[np.cos(angles), np.sin(angles), np.zeros(len(angles))]
        quad = strip_indices(len(angles), full)
        paints = color if isinstance(color, list) else [color] * len(delta)
        if len(paints) != len(delta):
            raise ValueError(f"{len(paints)} materials for {len(delta)} profile edges")
        def ring(r,h):
            return r * ray + (0,0,h)
        if (full and p[0,0] == p[-1,0] == 0 and np.all(delta[:,1]>=0)
                and all(c is not None for c in paints)):
            # Split a turned solid at every concave corner. Shells, lips
            # with undercuts and open annuli do not take this shortcut.
            cuts = np.where(cross2(delta[:-1],delta[1:]) < -1e-8)[0]+1
            for i,j in zip(np.r_[0,cuts],np.r_[cuts,len(p)-1]):
                if p[j,1]-p[i,1] > .05 and p[i:j+1,0].max() > .05:
                    self.solid(np.vstack([ring(*pt) for pt in p[i:j+1]]))
        for i, c in enumerate(paints):
            if c is None or p[i,0] == p[i+1,0] == 0:
                continue
            if isinstance(c[0],tuple):
                c = np.vstack([as_color(k, len(ray)) for k in c])
            self.add(np.vstack((ring(*p[i]), ring(*p[i+1]))),
                     np.vstack((ring(*a[i]), ring(*b[i]))), c, quad)
        if not full and caps:
            face = ccw(p)
            f = ears(face)
            end_paint = paints[0]
            if isinstance(end_paint[0], tuple):
                end_paint = end_paint[0]
            for i, sign in [(0,-1),(-1,1)]:
                norm = sign * np.array([-ray[i,1],ray[i,0],0])
                cap = face[:,0:1] * ray[i]
                cap[:,2] = face[:,1]
                self.add(cap, norm, end_paint, f if i == 0 else f[:,::-1])

    def drum(self, r, lo, hi, color, n=24, b=0, *, top=None, caps=True):
        """Turn a solid cylinder or frustum with optional edge chamfer."""
        t = r if top is None else top
        b = min(b, (hi-lo)*.48, min(r,t)*.7)
        if b > 0:
            section = [(r-b,lo),(r,lo+b),(t,hi-b),(t-b,hi)]
        else:
            section = [(r,lo),(t,hi)]
        if caps:
            section = [(0,lo)] + section + [(0,hi)]
        self.spin(section, color, n)

    def ring(self, r, width, low, high, color, n=32, *, arc=(0,360), b=0):
        """Extruded annular strip of given outer radius and radial width."""
        ri = r-width
        b = min(b, (high-low)*.48, width*.48)
        if b > 0:
            p = [(ri,low),(r-b,low),(r,low+b),(r,high-b),(r-b,high),
                 (ri+b,high),(ri,high-b),(ri,low)]
        else:
            p = [(ri,low),(r,low),(r,high),(ri,high),(ri,low)]
        self.spin(p,color,n,arc=arc)

    def rod(self, p, q, radius, c, n=10, *, b=0, top=None, caps=True):
        axis = np.array(q)-np.array(p)
        with self.at(p, axes=basis_z(axis)):
            self.drum(radius, 0, np.linalg.norm(axis), c, n, b, top=top, caps=caps)

    def hose(self, points, r, color, n=8, *, caps=True):
        """A swept cable with a rotation-minimising frame, including bends."""
        p = np.array(points, dtype=float)
        directions = unit(np.diff(p, axis=0))
        t = np.vstack([directions[0], unit(directions[1:]+directions[:-1]), directions[-1]])
        u = basis_z(t[0])[:,0]
        x = []
        for v in t:
            u = unit(u-v*(v@u))
            x.append(u)
        x = np.array(x)
        y = np.cross(t,x)
        angles = np.arange(n)*(2*np.pi/n)
        normals = x[:,None,:] * np.cos(angles)[None,:,None] + y[:,None,:] * np.sin(angles)[None,:,None]
        verts = p[:,None,:] + r*normals
        f = np.vstack([strip_indices(n)+i*n for i in range(len(p)-1)])
        self.add(verts.reshape(-1,3), normals.reshape(-1,3), color, f)
        if caps:
            end = np.array([(0,i,i+1) for i in range(1,n-1)])
            self.add(verts[0], -t[0], color, end[:,::-1])
            self.add(verts[-1], t[-1], color, end)

    def prism(self, path, low, high, color, bevel=0, *, smooth=False, side=None, base=True):
        """Extrude an XY profile vertically. Controlled normals along bevels
        keep broad panels flat and curved ends smooth without support loops.
        """
        p = ccw(path)
        sn, offsets = outline_normals(p)
        b = min(bevel, (high-low)*.49)
        inset = p - offsets*b
        if b > 0 and np.any(np.sum((np.roll(inset,-1,axis=0)-inset)
                                   * (np.roll(p,-1,axis=0)-p),axis=1) <= 0):
            # Narrow terminal details can have a tighter bend than their
            # chamfer. Reduce the bevel before the corner could turn inside out.
            e = np.roll(p,-1,axis=0)-p
            k = np.sum((np.roll(offsets,-1,axis=0)-offsets)*unit(e),axis=1)
            b = min(b, .86 * np.min(np.linalg.norm(e,axis=1)/np.maximum(1e-9,k)))
            inset = p - offsets*b
        def plane(v,z):
            return np.c_[v, np.full(len(v),z)]
        top, bottom = plane(inset,high), plane(inset,low)
        f = ears(inset)
        self.add(top, (0,0,1), color, f)
        side = color if side is None else side
        if base:
            self.add(bottom, (0,0,-1), side, f[:,::-1])
        if high == low:
            return
        a, z = plane(p,low+b), plane(p,high-b)
        e = np.roll(p,-1,axis=0)-p
        if base and np.all(cross2(e,np.roll(e,-1,axis=0)) >= -1e-8):
            self.solid(np.vstack([a,z,top,bottom] if b else [a,z]))
        def edge_pair(row):
            return np.stack([row, np.roll(row,-1,axis=0)],axis=1).reshape(-1,3)
        if smooth:
            ns = plane(unit(offsets),0)
            indices = strip_indices(len(p))
            def pair(row):
                return row
        else:
            ns = np.repeat(plane(sn,0),2,axis=0)
            i = np.arange(len(p))*2
            j = i+len(p)*2
            indices = np.vstack([np.c_[i,i+1,j+1], np.c_[i,j+1,j]])
            pair = edge_pair
        def wall(u,v,n1,n2,c):
            self.add(np.vstack([pair(u),pair(v)]),np.vstack([n1,n2]),c,indices)
        if b:
            down = unit(ns + (0,0,-1.9))
            up = unit(ns + (0,0,1.9))
            wall(bottom,a,down,unit(ns+(0,0,-.4)),side)
            wall(z,top,unit(ns+(0,0,.4)),up,color)
        wall(a,z,ns,ns,side)

    def box(self, p, size, color, b=0, r=0, seg=3, *, side=None, base=True):
        w,h,d = size
        with self.at(p):
            self.prism(rect(w,h,r,seg),-d/2,d/2,color,b,
                       smooth=r > 0 and seg >= 2,side=side,base=base)

    def panel(self, p, size, color, b=0, r=0, seg=3, *, side=None, base=True):
        """A box with rounded corners in the YZ plane, facing +X."""
        d,w,h = size
        with self.at(p,axes=np.eye(3)[:,[1,2,0]]):
            self.prism(rect(w,h,r,seg),-d/2,d/2,color,b,
                       smooth=r > 0 and seg >= 2,side=side,base=base)

    def badge(self, p, outline, d, color, b=0, *, side=None, base=False):
        """An extrusion centred at p, outlined using (screen-right, up)."""
        with self.at(p,axes=np.eye(3)[:,[1,2,0]]):
            self.prism(np.array(outline)*(-1,1),-d/2,d/2,color,b,side=side,base=base)


def read(path):
    buf = Path(path).read_bytes()
    magic, nv, ni = struct.unpack_from("<4sII", buf)
    assert magic == b"SKM1" and ni % 3 == 0
    assert len(buf) == 12 + 28*nv + 4*ni
    v = np.frombuffer(buf, VERTEX, nv, 12)
    f = np.frombuffer(buf, "<u4", ni, 12+nv*28).reshape(-1,3)
    assert f.max() < nv
    return v, f
