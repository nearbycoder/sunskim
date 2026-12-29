"""Render the field guide's cutouts from the original game assets."""
import json
from pathlib import Path
import subprocess
import sys

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
DEST = ROOT/'docs/guide'
sys.path.insert(0, str(ROOT/'Art/Fleet'))
from render import render
from geometry import read_skm, rz
sys.path.insert(0, str(ROOT/'Art/Explorer'))
from kit import Mesh
from suit import backpack
from legs import boot


def cutout(name, scene, view, tilt=0):
    from scipy.spatial.transform import Rotation
    v, n, colors, faces = scene
    rot = Rotation.from_rotvec(np.array(view)/np.linalg.norm(view)*np.deg2rad(tilt)).as_matrix()
    art = (np.float32(v @ rot), np.float32(n @ rot), np.uint8(colors), np.uint32(faces))
    image = render(art, view, 1540, 1190, bg='transparent', margin=.05)
    image = image.crop(image.getbbox())
    image.thumbnail((850,660), Image.Resampling.LANCZOS)
    image.save(DEST/(name+'.webp'), quality=94, method=6)
    print(name, image.size, flush=True)


def prop(model):
    return tuple(np.concatenate(parts) for parts in (model.xyz, model.norm, model.color, model.faces))


def main():
    pack = Mesh('pack')
    backpack(pack)
    cutout('pack',prop(pack),(-1,-.82,.31),6)
    pair = Mesh('boots')
    with pair.at((1,-9,3),matrix=rz(.11)):
        boot(pair)
    with pair.at((-1,9,0),matrix=rz(-.11)):
        boot(pair)
    cutout('boots',prop(pair),(.81,1,.39),-9)
    data = json.loads(subprocess.check_output(['bun', str(Path(__file__).with_name('props.mjs'))]))
    for name,view,tilt in [('drone',(1,.56,.61),-6),('core',(1,.41,.39),4)]:
        v,n,c = map(np.asarray,data[name])
        cutout(name,(v,n,c,np.arange(len(v)).reshape(-1,3)),view,tilt)
    cells,faces = read_skm(ROOT/'Sunskim/Content/MediaData/Outpost/array.skm')
    cutout('array',(cells['p'],cells['n'],cells['mat'],faces),(1,-.59,.48),-5)


if __name__ == '__main__':
    main()
