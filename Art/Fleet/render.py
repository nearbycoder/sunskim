"""Deterministic offline inspection renderer. Reads shipping meshes, never source geometry.
Usage: python Art/Fleet/render.py buggy --view rear --width 1152
"""
import argparse
from math import radians
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
from geometry import DEST, QA, read_skm, unit
from geometry import Z, I, rz, pi
from components import WHEELS, BRUSHES, FANS

VIEWS = {
    'rear': (-1, .53, .58), 'drive': (-1, 0, .48), 'front': (1, -.62, .36),
    'front3': (1, .78, .65), 'side': (0, 1, .12), 'profile': (0, 1, .0001),
    'top': (0.0001, 0, 1), 'plan': (-.001, 0, 1), 'nose': (1, 0, .17),
    'low': (-1, -.74, .14), 'tail': (-1, 0, .1), 'bottom': (-.01, .02, -1),
    'hero': (.84, -.78, .52), 'other': (-.74, -.9, .72),
}
CHASE = {
    'buggy': ((-520, 0, 420), (155, 0, 50), 76),
    'hover': ((-705, 0, 520), (195, 0, 45), 76)
}
CLEAN = {
    'buggy': ((-220, 0, 735), (115, 0, 55), 76),
    'hover': ((-440, 0, 910), (135, 0, 50), 76)
}


def assembly(name, phase=0., steering=0.):
    verts, normals, mats, faces = [], [], [], []
    def attach(part, origin=(0, 0, 0), rot=I):
        v, f = read_skm(DEST/(part + '.skm'))
        faces.append(f.astype(np.int32) + sum(map(len, verts)))
        verts.append((v['p'] @ rot + origin).astype('f'))
        normals.append((v['n'] @ rot).astype('f'))
        mats.append(v['mat'])
    attach(name)
    if name == 'buggy':
        from geometry import ry
        for x, y, z in WHEELS:
            turn = radians(steering) if x > 0 else 0.
            rot = ry(phase*np.sign(y)) @ rz(turn + (pi if y < 0 else 0))
            attach('wheel', (x, y, z), rot)
        for pos in BRUSHES:
            attach('brush', pos, rz(-phase*np.sign(pos[1])))
    elif name == 'hover':
        for pos in FANS:
            attach('fan', pos, rz(phase*np.sign(pos[1])))
    return tuple(np.concatenate(v) for v in [verts, normals, mats, faces])


def camera(eye):
    d = unit(np.array(eye, 'f'))
    right = unit(np.cross(d, np.array([0, 0, 1], 'f')))
    down = np.cross(d, right)
    return np.stack((right, down, d), axis=1)


def fit(p, cam, w, h, margin):
    lo, hi = (p @ cam).min(0), (p @ cam).max(0)
    scale = min(w/(hi[0]-lo[0]), h/(hi[1]-lo[1])) * (1.-margin)
    offset = np.array([w/2, h/2, 0], 'f')/scale - (lo+hi)/2
    return np.float32(scale), offset.astype('f')


def raster(p, f, cam, size, margin=.12, two_sided=False, projection=None):
    """Barycentric software rasterizer with backface culling and a Z-buffer."""
    w, h = size
    if projection is None:
        scale, offset = fit(p, cam, w, h, margin)
        pr = (p @ cam + offset) * scale
    else:
        pr, scale = projection
        offset = None
    base, b, c = pr[f].transpose(1, 0, 2)
    d, e = b - base, c - base
    det = d[:, 0]*e[:, 1] - e[:, 0]*d[:, 1]
    mn = np.ceil(np.minimum(base, np.minimum(b, c))[:, :2]).astype(np.int32)
    mx = np.floor(np.maximum(base, np.maximum(b, c))[:, :2]).astype(np.int32)
    np.clip(mn, (0, 0), (w-1, h-1), out=mn)
    np.clip(mx, (0, 0), (w-1, h-1), out=mx)
    counts = (mx[:, 0]-mn[:, 0]+1) * (mx[:, 1]-mn[:, 1]+1)
    valid = ((abs(det) if two_sided else det) > 1e-6) & (counts > 0)
    idx = np.flatnonzero(valid).astype(np.int32)
    take = counts[idx]
    offsets = np.cumsum(take, dtype=np.int32)
    inv = np.zeros_like(det)
    inv[valid] = 1./det[valid]
    depth = np.full(w*h, -1e5, 'f')
    winners = np.full(w*h, -1, np.int32)
    start = 0
    while start < len(idx):
        stop = np.searchsorted(offsets, offsets[start]+250000, side='left')
        ids = np.repeat(idx[start:stop], take[start:stop])
        within = np.arange(len(ids), dtype=np.int32) - np.repeat(
            offsets[start:stop] - take[start:stop] - (offsets[start] - take[start]), take[start:stop])
        y, x = np.divmod(within, mx[ids, 0]-mn[ids, 0]+1)
        x += mn[ids, 0]
        y += mn[ids, 1]
        dx, dy = x.astype('f')-base[ids, 0], y.astype('f')-base[ids, 1]
        u = (dx*e[ids, 1] - dy*e[ids, 0])*inv[ids]
        v = (dy*d[ids, 0] - dx*d[ids, 1])*inv[ids]
        inside = (u >= -1e-5) & (v >= -1e-5) & (u+v <= 1.00001)
        ii = ids[inside]
        pix = (y*w+x)[inside]
        z = base[ii, 2] + d[ii, 2]*u[inside] + e[ii, 2]*v[inside]
        np.maximum.at(depth, pix, z)
        vis = z == depth[pix]
        winners[pix[vis]] = ii[vis]
        start = stop
    return depth.reshape(h, w), winners.reshape(h, w), scale, offset


def vertex_mix(data, tri, coeff):
    return sum(data[tri[:, i]] * coeff[:, i, None] for i in range(3))


def ssao(depth, ix, iy, view_normals, scale):
    """Short-range depth obscurance. Normal-weighted, with fade at discontinuities."""
    accum = np.zeros(len(ix), 'f')
    h, w = depth.shape
    for k in range(16):
        angle = k*2.39996
        radius = max(1.5, scale*(.8+12*(k/15)**1.8))
        dx, dy = round(radius*np.cos(angle)), round(radius*np.sin(angle))
        dz = depth[np.clip(iy+dy, 0, h-1), np.clip(ix+dx, 0, w-1)] - depth[iy, ix]
        r2 = dz*dz + dx*dx + dy*dy
        v = view_normals[:, 0]*dx + view_normals[:, 1]*dy + view_normals[:, 2]*dz
        accum += np.maximum(0, v/np.sqrt(r2)-.09)/(1+r2/(scale*23)**2)
    img = np.zeros_like(depth)
    img[iy, ix] = accum/16.
    return 1.-np.minimum(.68, 2.65*gaussian_filter(img, 1.15)[iy, ix])


def shadows(world, light_view, lightmap, radius=1.5, taps=10, bias=.75):
    sm, _, scale, offset = lightmap
    lp = (world @ light_view + offset) * scale
    vis = np.zeros(len(lp), 'f')
    for k in range(taps):
        a = k*2.39996
        r = (k/taps)**.5 * radius
        xx, yy = lp[:, 0] + np.cos(a)*r, lp[:, 1] + np.sin(a)*r
        # Sample nearest depth to preserve small gaps between fins and spokes.
        z = map_coordinates(sm, [yy, xx], order=0, cval=-1e6)
        vis += z < lp[:, 2] + bias
    return vis/taps


def render(scene, view, w, h, bg='studio', margin=.12, doublesided=False, chase=None):
    p, normals, mats, f = scene
    projection = None
    if chase:
        origin, target, hfov = chase
        origin = np.asarray(origin, 'f')
        target = np.asarray(target, 'f')
        cam = camera(origin - target)
        dist = np.linalg.norm(origin-target)
        focal = np.float32(.5*w/np.tan(radians(hfov)*.5))
        pr = (p-origin) @ cam
        assert pr[:, 2].max() < 0
        pr[:, :2] = pr[:, :2] * (-focal/pr[:, 2:]) + (w/2, h/2)
        pr[:, 2] = -focal*dist/pr[:, 2]
        projection = (pr, focal/dist)
    else:
        cam = camera(VIEWS[view] if isinstance(view, str) else view)
    depth, winners, scale, offset = raster(p, f, cam, (w, h), margin, doublesided, projection)
    iy, ix = np.nonzero(winners >= 0)
    iy, ix = iy.astype(np.int32), ix.astype(np.int32)
    if not len(ix):
        raise ValueError('Empty render')
    tri = f[winners[iy, ix]]
    # Reconstruct weights at the visible samples only.
    if chase:
        screen = pr[:, :2]
        q = np.c_[ix, iy].astype('f')
    else:
        world = (np.c_[ix, iy, depth[iy, ix]].astype('f')/scale - offset) @ cam.T
        screen = p @ cam[:, :2]
        q = world @ cam[:, :2]
    a = screen[tri[:, 0]]
    b = screen[tri[:, 1]] - a
    c = screen[tri[:, 2]] - a
    d = q - a
    def det(u, v):
        return u[:, 0]*v[:, 1] - u[:, 1]*v[:, 0]
    u, v = det(d, c)/det(b, c), det(b, d)/det(b, c)
    coeff = np.c_[1-u-v, u, v]
    if chase:
        coeff *= pr[tri, 2]
        coeff /= coeff.sum(1, keepdims=True)
        world = vertex_mix(p, tri, coeff)
    n = unit(vertex_mix(normals, tri, coeff))
    colour = vertex_mix(mats.astype('f'), tri, coeff)
    albedo = np.maximum(0, colour[:, :3]/255.)**2.2
    code = colour[:, 3]
    glow = np.maximum(0., (code-200.)/12.)
    rough = np.where(code <= 200., code/200., .35)
    eye = cam[:, 2]
    key = unit(np.array([.43, -.38, .96], 'f') + .32*eye - .29*cam[:, 0])
    light_view = camera(key)
    res = int(min(1900, max(w, h)*1.14))
    sm = raster(p, f, light_view, (res, res), .06, two_sided=True)
    vis = shadows(world, light_view, sm, 1.8, 10, 1.45)
    ao = ssao(depth, ix, iy, n @ cam, scale)
    def rgb(r, g, b):
        return np.array([r, g, b], 'f')
    def tint(k, col):
        return k[:, None] * col
    sky = np.clip(.52 + .48*n[:, 2], 0, 1)
    fill = unit(-.75*cam[:, 0] + .94*eye + .40*Z.astype('f'))
    rim = unit(.68*cam[:, 0] - .57*eye + .54*Z.astype('f'))
    ambient = rgb(.235, .202, .196) + tint(sky, rgb(.13, .21, .32))
    ambient += tint(np.maximum(0, n @ fill), rgb(.195, .21, .245))
    ambient += tint(np.maximum(0, n @ rim), rgb(.17, .21, .29))
    diffuse = ambient*ao[:, None] + tint(np.maximum(0, n @ key)*vis, rgb(.84, .74, .56))
    linear = albedo * diffuse
    nv = np.clip(n @ eye, 0., 1.)
    for light, col, occ in [(key, rgb(1., .91, .78), vis),
                             (rim, rgb(.63, .87, 1.), ao),
                             (fill, rgb(.42, .67, .88), ao)]:
        refl = np.clip(n @ unit(light + eye), 0, 1)
        spec = refl**(6 + 11/(.12+rough)**2) * (.065+.44*(1-rough)**3)
        linear += tint(spec * occ, col)
    fresnel = (.02 + .48*(1.-nv)**4) * (.9-.83*rough)**2
    linear += tint(fresnel * (.3+.7*sky)*ao, rgb(.49, .77, .94))
    linear += albedo*glow[:, None]
    # A mild shoulder retains highlight colour on luminous glass.
    srgb = np.minimum(.88, linear) + np.maximum(linear-.88, 0)/(1+6*np.maximum(linear-.88, 0))
    srgb = np.clip(srgb, 0, 1)**(1/2.2)
    yy = np.linspace(0., 1., h, dtype='f')[:, None, None]
    if bg == 'flat':
        back = rgb(34, 51, 71)/255.
    elif bg == 'white':
        back = rgb(.96, .95, .92) + yy*rgb(-.09, -.073, -.05)
    else:
        back = rgb(.143, .219, .299) + yy*rgb(.153, .158, .156)
    out = np.broadcast_to(back, (h, w, 3)).copy()
    if eye[2] > .06:
        # Project cast shadow onto Z = 0 with a soft penumbra.
        sy, sx = np.mgrid[:h:2, :w:2].astype('f')
        if chase:
            rays = np.c_[sx.ravel()-w/2, sy.ravel()-h/2] @ cam[:, :2].T - focal*eye
            floor = origin - rays * (origin[2]/np.minimum(rays[:, 2:], -.01))
        else:
            xy = np.c_[sx.ravel(), sy.ravel()]/scale - offset[:2]
            floor = xy @ cam[:, :2].T
            floor -= (floor[:, 2]/eye[2])[:, None]*eye
        shadow = shadows(floor, light_view, sm, 1.75, 3, 0).reshape(sy.shape)
        sh = 1.-gaussian_filter(shadow, max(1, scale*2.5))
        sh += .68*(1.-gaussian_filter(shadow, max(1, scale*8.0)))
        if bg == 'flat':
            sh *= np.clip(np.minimum.reduce((sx, w-sx, sy, h-sy))/(.06*h), 0, 1)
        out *= (1.-.27*sh.repeat(2, 0).repeat(2, 1)[:h, :w])[:, :, None]
    out[iy, ix] = srgb
    lights = np.zeros_like(out)
    lights[iy, ix] = srgb*np.minimum(glow[:, None], 2)*.26
    out += gaussian_filter(lights, (max(1, scale*2.3), max(1, scale*2.3), 0))
    return Image.fromarray(np.clip(out*255+.5, 0, 255).astype('uint8'))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('model', choices=['buggy', 'hover', 'wheel', 'brush', 'fan'])
    parser.add_argument('--view', nargs='+', choices=[*VIEWS, 'chase', 'clean'], default=['front3', 'rear'])
    parser.add_argument('--width', type=int, default=800)
    parser.add_argument('--height', type=int, default=0)
    parser.add_argument('--samples', type=int, default=1, help='Linear supersampling factor')
    parser.add_argument('--columns', type=int, default=2)
    parser.add_argument('--bg', default='studio', choices=['studio', 'white', 'flat'])
    parser.add_argument('--steering', type=float, default=0)
    parser.add_argument('--phase', type=float, default=0)
    parser.add_argument('--output')
    args = parser.parse_args()
    w = args.width
    h = args.height or int(w*.68)
    ss = args.samples
    count = len(args.view)
    cols = min(count, args.columns)
    sheet = Image.new('RGB', (w*cols, h*((count+cols-1)//cols)), (39, 58, 80))
    scene = assembly(args.model, args.phase, args.steering)
    for i, view in enumerate(args.view):
        chase = {'chase': CHASE, 'clean': CLEAN}.get(view, {}).get(args.model)
        if view in ('chase', 'clean') and chase is None:
            parser.error('Use chase and clean views with buggy or hover.')
        img = render(scene, view, w*ss, h*ss, args.bg, chase=chase)
        if ss > 1:
            img = img.resize((w, h), Image.Resampling.LANCZOS)
        sheet.paste(img, (i % cols*w, i//cols*h))
        print(args.model, view, flush=True)
    QA.mkdir(parents=True, exist_ok=True)
    sheet.save(QA / (args.output or args.model + '.png'))


if __name__ == '__main__':
    main()

