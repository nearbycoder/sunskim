"""Render the original workshop inventory as transparent WebP cutouts."""
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.spatial.transform import Rotation

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'Art' / 'Fleet'))
import render as studio
from geometry import read_skm


def assembly(names):
    parts = []
    offset = 0
    for name in names:
        v, f = read_skm(ROOT / 'Sunskim' / 'Content' / 'MediaData' / (name + '.skm'))
        parts.append((v['p'], v['n'], v['mat'], f + offset))
        offset += len(v)
    return tuple(np.concatenate(attr) for attr in zip(*parts))


def render(scene, view, name, angle=0):
    p, n, mat, f = scene
    rot = Rotation.from_rotvec(np.array(view) / np.linalg.norm(view) * np.deg2rad(angle)).as_matrix().astype('f')
    p, n = p @ rot, n @ rot
    frame = studio.render((p, n, mat, f), view, 1152, 960, margin=.06)
    _, mask, *_ = studio.raster(p, f, studio.camera(view), frame.size, margin=.06)
    frame.putalpha(Image.fromarray(np.uint8(mask >= 0)*255))
    frame = frame.crop(frame.getbbox())
    frame.thumbnail((680, 560), Image.Resampling.LANCZOS)
    frame.save(ROOT / 'docs' / 'assets' / (name + '.webp'), quality=94, method=6)
    print(name, frame.size, flush=True)


for i in range(8):
    render(assembly(['Explorer/tool%d' % i, 'Explorer/tool%dspin' % i]), (.45, .96, .47), 'tool%d' % i, 23)
render(assembly(['Courier']), (1, -.73, .35), 'rocket', -18)
for i, name in enumerate(['rover', 'glider', 'scout', 'hauler', 'combine', 'skimmer'], start=1):
    frame = studio.catalog_cutout(i, size=(880, 620), samples=2, crop=True)
    frame.save(ROOT / 'docs' / 'assets' / (name + '.webp'), quality=94, method=6)
    print(name, frame.size, flush=True)
for file, view in [('belt', (.68, -.9, .56)), ('hopper', (-.78, .93, .64)), ('beacon', (1, .57, .28)), ('hub', (1, .65, .41))]:
    render(assembly(['Outpost/'+file]), view, file)
render(assembly(['Explorer/helmet']), (1, .62, .13), 'helmet', 7)
