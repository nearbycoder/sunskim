"""Render paint cards from the production helmet and the shared enamel table."""
from pathlib import Path
import sys
import json

import numpy as np
from PIL import Image
from scipy.spatial.transform import Rotation

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'Art/Fleet'))
from geometry import read_skm
import render as studio

MEDIA = ROOT / 'Sunskim/Content/MediaData'
PAINT = json.loads((ROOT / 'Campaign/paint.json').read_text(encoding='utf8'))


def roles(material):
    result = np.zeros(len(material), dtype=np.uint8)
    for i, group in enumerate(PAINT['enamel']):
        for value in group:
            rgb = list(bytes.fromhex(value))
            result[np.all(material[:, :3] == rgb, axis=1)] = i+1
    return result


def helmet():
    v, faces = read_skm(MEDIA / 'Explorer/helmet.skm')
    view = np.array((1, .65, .135))
    rot = Rotation.from_rotvec(view / np.linalg.norm(view) * np.deg2rad(8)).as_matrix().astype('f')
    p, n, original = v['p'] @ rot, v['n'] @ rot, v['mat']
    mask = roles(original)
    assert set(mask) == {0,1,2,3,4}
    size = 224
    sheet = Image.new('RGBA', (4*size, 3*size))
    for index, finish in enumerate(PAINT['finishes']):
        material = original.copy()
        if index:
            for i, code in enumerate(finish['panels']):
                material[mask == i+1, :3] = list(bytes.fromhex(code))
        assert np.array_equal(material[:, 3], original[:, 3])
        frame = studio.render((p,n,material,faces), view, 672, 672, margin=.046)
        if index == 0:
            _, hit, *_ = studio.raster(p, faces, studio.camera(view), frame.size, margin=.046)
            alpha = Image.fromarray(np.uint8(hit >= 0)*255)
        frame.putalpha(alpha)
        frame = frame.resize((size, size), Image.Resampling.LANCZOS)
        frame.save(MEDIA / 'UI' / ('Paint%02d.png' % index), optimize=True)
        sheet.alpha_composite(frame, (size*(index%4), size*(index//4)))
        print(finish['name'], flush=True)
    sheet.save(ROOT / 'docs/assets/finishes.webp', quality=94, method=6)
    # The swatches are authored for baked enamel. Do not recolor the
    # instruments, glass, illuminated elements or bare mechanical surfaces.
    for folder in ('Explorer', 'Fleet'):
        for f in (MEDIA / folder).glob('*.skm'):
            v, _ = read_skm(f)
            mask = roles(v['mat'])
            assert not np.any((mask > 0) & (v['mat'][:,3] > 200)), f
            if f.stem in ('body','helmet','buggy','scout','hauler','hover','combine','skimmer') or f.stem.startswith('tool') and 'spin' not in f.stem:
                assert np.count_nonzero(mask) >= 100, f


if __name__ == '__main__':
    helmet()
