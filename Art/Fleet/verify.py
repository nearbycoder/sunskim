"""Validate the on-disk meshes, pivots, runout and the rotating clearances."""
import json
import hashlib
import numpy as np
from geometry import DEST, QA, read_skm, unit, dot
from components import WHEELS, BRUSHES, FANS


def stats(path):
    v, f = read_skm(path)
    assert f.max() < len(v) and len(np.unique(f)) == len(v), 'bad index range'
    assert v.dtype.itemsize == 28
    assert np.isfinite(v['p']).all() and np.isfinite(v['n']).all()
    lengths = np.linalg.norm(v['n'], axis=1)
    assert np.max(abs(lengths-1)) < 1e-5, 'non-unit normal'
    sorted_faces = np.sort(f, axis=1)
    assert len(np.unique(sorted_faces, axis=0)) == len(f), 'duplicate face'
    a, b, c = v['p'][f].astype(float).transpose(1, 0, 2)
    cross = np.cross(b-a, c-a)
    areas = np.linalg.norm(cross, axis=1)*.5
    assert np.all(areas > 1e-5), 'zero-area triangle'
    ndot = dot(unit(cross)[:, None], v['n'][f])
    assert np.all(ndot > 0), 'normal opposes triangle'
    assert np.sum(dot(a, cross)) > 0, 'negative signed volume'
    return {'vertices': len(v), 'triangles': len(f), 'bytes': path.stat().st_size,
            'min_cm': v['p'].min(0).astype(float).round(4).tolist(),
            'max_cm': v['p'].max(0).astype(float).round(4).tolist(),
            'min_area_cm2': round(float(areas.min()), 5),
            'min_normal_dot_face': round(float(ndot.min()), 5),
            'max_unit_normal_error': float(abs(lengths-1).max()),
            'sha256': hashlib.sha256(path.read_bytes()).hexdigest()}


def clip(p, z, sign):
    """Clip a single convex polygon to a constant-height half space."""
    out = []
    a = p[-1]
    for b in p:
        inside = (b[2]-z)*sign >= 0
        if inside != ((a[2]-z)*sign >= 0):
            out.append(a + (b-a)*((z-a[2])/(b[2]-a[2])))
        if inside:
            out.append(b)
        a = b
    return np.asarray(out)


def annulus_clearance(tri, z0, z1, inner, outer, verbose=False):
    """Minimum distance to a swept radial envelope across a height interval.
    Exclude the intentional overlap with a mounting hub inside 'inner'.
    Project the clipped triangles, including their interiors, onto the radial
    plane so a large panel crossing the rotor cannot pass unnoticed.
    """
    tri = tri[(tri[:, :, 2].max(1) > z0) & (tri[:, :, 2].min(1) < z1)]
    limit = outer + 25
    tri = tri[(tri[:, :, :2].max(1) > -limit).all(1) & (tri[:, :, :2].min(1) < limit).all(1)]
    clearance = 25.
    nearest = None
    for face in tri:
        p = clip(clip(face, z0, 1), z1, -1)[:, :2]
        if np.max(dot(p, p)) <= inner**2:
            continue
        b = np.roll(p, -1, axis=0)
        d = b-p
        a = p[:, 0]*b[:, 1] - p[:, 1]*b[:, 0]
        # If the projected polygon is degenerate, only its edges matter.
        if (np.all(a >= 0) or np.all(a <= 0)) and abs(a.sum()) > 1e-9:
            dist = 0.
        else:
            t = np.clip(-dot(p, d)/np.maximum(dot(d, d), 1e-15), 0, 1)
            dist = np.linalg.norm(p+t[:, None]*d, axis=1).min()
        if dist-outer < clearance:
            nearest, clearance = face, dist-outer
    if clearance < 0 and verbose:
        print('Intrusion', clearance, nearest)
    return float(clearance)


def checks():
    names = ['buggy', 'hover', 'wheel', 'fan', 'brush']
    files = {name: DEST / (name+'.skm') for name in names}
    data = {name: stats(path) for name, path in files.items()}
    geo = {name: read_skm(path) for name, path in files.items()}
    for name, plane, radius in [('wheel', [0, 2], 34), ('brush', [0, 1], 50.5),
                                ('fan', [0, 1], 66.5)]:
        v, _ = geo[name]
        r = np.linalg.norm(v['p'][:, plane], axis=1).max()
        assert abs(r-radius) < 1e-4, f'{name} radius changed to {r}'
    bv, bf = geo['buggy']
    hv, hf = geo['hover']
    buggy = bv['p'][bf].astype(float)
    hover = hv['p'][hf].astype(float)
    values = {}
    def record(name, clearance):
        values[name] = round(float(clearance), 4)
    # Yaw preserves distance to the wheel centre. The entire steered wheel
    # therefore fits in a larger cylinder centred on the unsteered axle.
    # Bound its lateral interval with the support of both original cylinders.
    angle = .255
    radial = max(np.hypot(34., 13.2), np.hypot(29., 18.5))
    inboard = 13.2*np.cos(angle)+34.*np.sin(angle)
    outboard = 18.5*np.cos(angle)+29.*np.sin(angle)
    wheel_points = geo['wheel'][0]['p'].astype(float)
    assert np.linalg.norm(wheel_points, axis=1).max() <= radial
    for i, (x, y, z) in enumerate(WHEELS):
        # Exempt the central 12 cm where the axle boots are intended to sit.
        q = (buggy-(x, y, z))[:, :, [0, 2, 1]]
        q[:, :, 2] *= np.sign(y)
        record(f'tread_{i}', annulus_clearance(q, -13.2, 13., 12., 34., True))
        record(f'outer_hub_{i}', annulus_clearance(q, 13., 18.5, 0., 29., True))
        if x > 0:
            record(f'full_steering_sweep_{i}', annulus_clearance(
                q, -inboard, outboard, 12., radial, True))
    for i, p in enumerate(BRUSHES):
        q = buggy-p
        record(f'bristles_{i}', annulus_clearance(q, -10., 2.7, 0, 50.5, True))
        record(f'brush_cap_{i}', annulus_clearance(q, 2.7, 8., 0, 40.4, True))
        record(f'brush_hub_{i}', annulus_clearance(q, 8., 11.6, 9.6, 13.9, True))
    record('between_brushes', BRUSHES[1][1] - BRUSHES[0][1] - 2*50.5)
    for i, p in enumerate(FANS):
        q = hover-p
        record(f'fan_blades_{i}', annulus_clearance(q, -6.1, 3.5, 0, 66.5, True))
        record(f'fan_motor_{i}', annulus_clearance(q, -10, 12.75, 16.6, 17.1, True))
    # Separation only in X is already sufficient to prove wheel/brush clearance.
    for name, top, radius in [('tire_to_bristles', 12.7, 50.5),
                              ('tire_to_brush_cap', 21.6, 40.4)]:
        wheel_x = 57 + (radial**2-(34-top)**2)**.5
        record(name, 140-radius-wheel_x)
    deviations = {}
    for name, count, angle, height in [('wheel', 360, 1, 34), ('brush', 360, 1, 10)]:
        v, _ = geo[name]
        x, _, z = v['p'].astype(float).T
        theta = np.deg2rad(np.arange(count)*angle)[:, None]
        if name == 'wheel':
            gaps = height + (z*np.cos(theta)-x*np.sin(theta)).min(1)
        else:
            gaps = np.array([height + z.min()])
        deviations[name] = [round(float(gaps.min()), 5), round(float(gaps.max()), 5)]
        assert gaps.min() > -1e-4 and gaps.max() < .25
    counts = {n: data[n]['triangles'] for n in names}
    payload = {'files': data, 'front_steering_limit_radians': angle, 'assembled_triangles': {
        'buggy': counts['buggy']+4*counts['wheel']+2*counts['brush'],
        'hover': counts['hover']+2*counts['fan']},
        'conservative_clearance_cm_capped_at_25': values,
        'ground_gap_cm': deviations}
    print(json.dumps(payload, indent=2))
    assert min(values.values()) > 0, 'rotating envelope crosses a fixed surface'
    QA.mkdir(parents=True, exist_ok=True)
    (QA/'checks.json').write_text(json.dumps(payload, indent=2)+'\n', encoding='utf-8')


if __name__ == '__main__':
    checks()

