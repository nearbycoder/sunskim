"""Re-export all poses and bake the two existing launch channels exactly."""
import argparse
import hashlib
import json
import math
from pathlib import Path
import struct
import subprocess
import tempfile

import numpy as np

from convert import BASE, ROOT, DATA, TARGET, document, encode, save

BUILD = ROOT / "BuildLogs/OutpostV2"
QA = ROOT / "QA/Outpost"
TRACK = DATA / "Courier.ska"


def transforms(data):
    doc, _ = document(data)
    return np.asarray([node["matrix"] for node in doc["nodes"]]).reshape((-1,4,4)).transpose(0,2,1)


def check_framing(exe, frames):
    """Check the native film camera independently of the game renderer."""
    from PIL import Image
    picks = ",".join(f"f{k}" for k in range(frames))
    margins = []
    with tempfile.TemporaryDirectory(prefix="framing-",dir=BUILD) as tmp:
        cmd = [str(exe),"--stills",tmp,"--at",picks,"--size","480x270","--json"]
        result = subprocess.run(cmd,cwd=exe.parents[1],capture_output=True,text=True)
        if result.returncode:
            raise RuntimeError(result.stderr)
        assert [p["frame"] for p in json.loads(result.stdout)["pictures"]]==list(range(frames))
        for k in range(frames):
            with Image.open(Path(tmp)/f"f{k}.png") as frame:
                assert frame.size==(480,270)
                rgb = np.array(frame.convert("RGB"),dtype=np.int16)
            # The film has a uniform blue-grey environment with slight dither.
            bg = np.median(rgb[:10],axis=(0,1))
            y,x = np.where(np.max(np.abs(rgb-bg),axis=2)>18)
            assert len(x)>5500, f"Courier missing or too small at f{k}"
            edge = (x.min(),y.min(),479-x.max(),269-y.max())
            assert min(edge)>15, f"Camera too close to courier at f{k}: {edge}"
            margins.append(edge)
    print("Native camera minimum margins (left, top, right, bottom)",np.min(margins,axis=0).tolist())


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("exe",nargs="?",type=Path,default=BUILD/"bloodshot/target/heliolift.exe")
    parser.add_argument("--check-framing",action="store_true",help="Render and inspect all 100 native frames")
    args = parser.parse_args()
    exe = args.exe.resolve()
    rest = (BASE/"Courier.glb").read_bytes()
    pose = transforms(rest)
    assert np.allclose(pose[0], np.eye(4))
    spec = json.loads((BASE.parent/"Outpost/RigV2.json").read_text(encoding="utf8"))
    rig = spec["meshes"]["Courier"]["motion"]
    keys = []
    worst = 0.
    BUILD.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="poses-",dir=BUILD) as tmp:
        target = Path(tmp)/"Frame.glb"
        for k in range(rig["frames"]):
            cmd = [str(exe),"--export-glb",str(target),"--at",f"f{k}"]
            proc = subprocess.run(cmd, cwd=exe.parents[1], capture_output=True, text=True)
            if proc.returncode:
                raise RuntimeError(proc.stderr)
            raw = target.read_bytes()
            if k==0:
                assert raw==rest, "Parked GLB and frame 0 differ"
            frame = transforms(raw)
            root = frame[0]
            assert frame.shape==pose.shape
            # Normals and matrix scales stay local to each authored part.
            # Only the root is allowed to move, with no drift along X or Z.
            worst = max(worst,float(np.abs(root@pose-frame).max()))
            assert worst<3e-5 and abs(root[0,3])+abs(root[2,3])<1e-5
            height = 100.*root[1,3]
            twist = math.atan2(root[0,2],root[2,2])
            keys.append((float(height),twist))
    assert keys[0]==(0.,0.) and 181.9<keys[-1][0]<182.1
    assert all(a[0]<=b[0]+.0001 for a,b in zip(keys,keys[1:]))
    blob = struct.pack("<4sII",b"SKA1",rig["rateHz"],len(keys))
    blob += b"".join(struct.pack("<ff",a,b) for a,b in keys)
    # Guard the original 812-byte playback data even if the generated film changes.
    assert hashlib.sha256(blob).hexdigest()==rig["sha256"], "Launch channels changed"
    mesh, stats = encode(BASE/"Courier.glb")
    assert mesh==TARGET.read_bytes(), "Courier.skm is stale"
    if args.check_framing:
        check_framing(exe,rig["frames"])
    save(TRACK,blob)
    stats.update({"rate_hz":rig["rateHz"], "frames":len(keys),
                  "last_height_cm":keys[-1][0], "last_yaw_radians":keys[-1][1],
                  "max_matrix_error":worst, "parked_glb_matches_frame_0":True,
                  "original_ska_identical":True, "sha256":{}})
    for path in (BASE/"heliolift.blood", BASE/"Courier.glb", TARGET, TRACK):
        stats["sha256"][path.name] = hashlib.sha256(path.read_bytes()).hexdigest()
    QA.mkdir(parents=True,exist_ok=True)
    save(QA/"courier.json",(json.dumps(stats,indent=2)+"\n").encode("utf8"))
    print(f"Verified {len(pose)} rigid parts x {len(keys)} frames. Max matrix error {worst:.2g}.")
    print("Launch track matches original SHA256. Last key",keys[-1])


if __name__=="__main__":
    main()
