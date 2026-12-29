"""Shared mechanical contract. Values are in centimetres, angles in radians."""
import json
from pathlib import Path
from math import pi, radians
import numpy as np
from geometry import I, ry, rz

CONTRACT = json.loads(Path(__file__).with_name("RigV2.json").read_text(encoding="utf-8"))
RIGS = {rig["key"]: rig for rig in CONTRACT["vehicles"]}
PARTS = CONTRACT["parts"]
IDS = {rig["id"]: key for key, rig in RIGS.items()}
NAMES = {rig["name"].lower(): key for key, rig in RIGS.items()}


def key_for(name):
    if isinstance(name, (int, np.integer)):
        return IDS[name]
    return NAMES.get(name.lower(), name.lower())


def mounts(key, group):
    return [tuple(pos) for pos in RIGS[key][group]["mounts"]]


def camera_settings(view):
    def settings(cam):
        eye, aim = cam[view]
        return tuple(eye), tuple(aim), cam["hfov"]
    return {key: settings(rig["camera"]) for key, rig in RIGS.items()}


def instances(name, phase=0., steering=0., *, travel_cm=None, work_phase=None):
    """Yield (mesh key, translation, rotation, uniform scale) in parent space.

    Phase is an angle in radians for the original art API. Steering is in
    degrees. Optional travel_cm and work_phase decouple rolling from cleaning.
    """
    key = key_for(name)
    if key not in RIGS and key not in PARTS:
        raise KeyError(f"Unknown fleet mesh {key!r}")
    yield key, (0, 0, 0), I, 1.
    if key not in RIGS:
        return
    rig = RIGS[key]
    if wheels := rig["wheels"]:
        roll = phase if travel_cm is None else travel_cm / wheels["spinRadiusCm"]
        for x, y, z in wheels["mounts"]:
            turn = radians(steering) if x > 0 else 0.
            # The single rear trike wheel is mounted with its outer face right.
            side = -1 if y < 0 else 1
            rot = ry(roll * side) @ rz(turn + (pi if y < 0 else 0))
            yield wheels["key"], (x, y, z), rot, wheels["scale"]
    angle = phase if work_phase is None else work_phase
    moving = rig["discs"] or rig["rotors"]
    for p, spin in zip(moving["mounts"], moving["spinSign"], strict=True):
        yield moving["key"], tuple(p), rz(angle * spin), moving["scale"]


def assemble(source, name, phase=0., steering=0., **options):
    """Assemble a rigid scene from any function returning SKM vertices and faces."""
    verts, normals, mats, faces = [], [], [], []
    offset = 0
    for part, pos, rot, scale in instances(name, phase, steering, **options):
        v, f = source(part)
        faces.append(f.astype(np.int32) + offset)
        verts.append(((v["p"] * scale) @ rot + pos).astype("f"))
        normals.append((v["n"] @ rot).astype("f"))
        mats.append(v["mat"])
        offset += len(v)
    return tuple(np.concatenate(v) for v in (verts, normals, mats, faces))
