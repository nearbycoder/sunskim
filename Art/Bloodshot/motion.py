"""Bake the original Bloodshot scene's rigid-body motion, sampled at 60 Hz."""
from pathlib import Path
import math
import sys
import struct
import subprocess
import tempfile
import json
import numpy as np

base = Path(__file__).resolve().parent
root = base.parents[1]
exe = Path(sys.argv[1]).resolve() if len(sys.argv)>1 else root/'Tools'/'bloodshot'/'target'/'heliolift.exe'
output = root/'Sunskim'/'Content'/'MediaData'/'Courier.ska'

def transforms(path):
    glb = path.read_bytes()
    size = struct.unpack_from('<I',glb,12)[0]
    doc = json.loads(glb[20:20+size])
    return np.asarray([node['matrix'] for node in doc['nodes']]).reshape((-1,4,4)).transpose(0,2,1)

pose = transforms(base/'Courier.glb')
assert np.allclose(pose[0],np.eye(4))
keys = []
with tempfile.TemporaryDirectory(prefix='heliolift-') as tmp:
    target=Path(tmp)/'Frame.glb'
    for k in range(100):
        cmd = [str(exe),'--export-glb',str(target),'--at',f'f{k}']
        proc = subprocess.run(cmd,cwd=exe.parents[1],capture_output=True,text=True)
        if proc.returncode: raise RuntimeError(proc.stderr)
        matrix = transforms(target)
        transform = matrix[0]
        # All 79 pieces must share the same local offset from the hull throughout.
        assert np.max(np.abs(transform @ pose - matrix)) < 0.00003
        assert abs(transform[0,3])+abs(transform[2,3]) < 0.00001
        height = 100.*transform[1,3]
        twist = math.atan2(transform[0,2],transform[2,2])
        keys.append((height,twist))
assert len(keys)==100 and keys[0]==(0.,0.) and 181.9<keys[-1][0]<182.1
assert all(a[0]<=b[0]+.0001 for a,b in zip(keys,keys[1:]))
output.write_bytes(struct.pack('<4sII',b'SKA1',60,len(keys))+b''.join(struct.pack('<ff',a,b) for a,b in keys))
print('SUNSKIM motion baked, 79 parts x 100 frames, 60 fps. Last key',keys[-1])
