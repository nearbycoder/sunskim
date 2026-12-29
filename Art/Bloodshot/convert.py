"""Flatten the Bloodshot courier GLB into a single rigid SKM1 game mesh."""
import json
from pathlib import Path
import struct

import numpy as np

BASE = Path(__file__).resolve().parent
ROOT = BASE.parents[1]
DATA = ROOT / "Sunskim/Content/MediaData"
TARGET = DATA / "Courier.skm"
VERTEX = np.dtype([("p", "<f4", 3), ("n", "<f4", 3), ("c", "u1", 4)])


def document(data):
    magic, version, size, n, chunk = struct.unpack_from("<4sIII4s", data)
    assert (magic, version, size, chunk) == (b"glTF", 2, len(data), b"JSON")
    doc = json.loads(data[20:20+n])
    length, kind = struct.unpack_from("<I4s", data, 20+n)
    assert kind == b"BIN\0" and length == len(data)-28-n
    assert doc["asset"]["generator"] == "bloodshot"
    assert doc["nodes"][0]["name"] == "Courier"
    return doc, 28+n


def material_code(material):
    """Encode the roughness or radiance in the fourth byte, never opacity."""
    pbr = material["pbrMetallicRoughness"]
    rgb = np.maximum(np.asarray(pbr["baseColorFactor"][:3]), 0.)
    srgb = np.where(rgb < .0031308, 12.92*rgb, 1.055*rgb**(1/2.4)-.055)
    code = round(200*pbr["roughnessFactor"])
    if "emissiveFactor" in material:
        ext = material.get("extensions", {}).get("KHR_materials_emissive_strength", {})
        strength = ext.get("emissiveStrength", 1) * max(material["emissiveFactor"])
        code = 200 + round(12*strength)
    assert 0 <= code <= 255
    return [*np.uint8(np.clip(srgb*255+.5, 0, 255)), code]


def encode(path):
    data = path.read_bytes()
    doc, base = document(data)

    def channel(k):
        info = doc["accessors"][k]
        view = doc["bufferViews"][info["bufferView"]]
        offset = base + view.get("byteOffset", 0) + info.get("byteOffset", 0)
        dtype = {5125:"<u4",5126:"<f4"}[info["componentType"]]
        n = {"VEC3":3, "SCALAR":1}[info["type"]]
        stride = view.get("byteStride", 4*n)
        return np.ndarray((info["count"],n), dtype, data, offset,
                          strides=(stride,4)).copy()

    vertices, indices = [], []
    count = 0
    for node in doc["nodes"]:
        transform = np.asarray(node["matrix"]).reshape((4,4)).T
        assert "children" not in node
        for part in doc["meshes"][node["mesh"]]["primitives"]:
            points = channel(part["attributes"]["POSITION"])
            normals = channel(part["attributes"]["NORMAL"])
            triangles = channel(part["indices"]).reshape(-1,3)
            # The exported world matrices include per-instance nonuniform scales.
            points = (points@transform[:3,:3].T + transform[:3,3])*100
            normals = normals@np.linalg.inv(transform[:3,:3])
            normals /= np.linalg.norm(normals,axis=1,keepdims=True)
            # Bloodshot (Y-up metres) -> game (X-forward, Z-up centimetres).
            out = np.empty(len(points), VERTEX)
            out["p"] = points[:,[2,0,1]]
            out["n"] = normals[:,[2,0,1]]
            out["c"] = material_code(doc["materials"][part["material"]])
            a,b,c = points[triangles].transpose(1,0,2)
            reverse = np.einsum("ij,ij->i",np.cross(b-a,c-a),normals[triangles[:,0]]) < 0
            triangles[reverse] = triangles[reverse][:,[0,2,1]]
            vertices.append(out)
            indices.append(triangles+count)
            count += len(out)
    # Preserve every facet of the GLB. Weld only byte-identical records, including
    # UV seams whose UVs disappear in SKM, and discard unused lathe pole vertices.
    stream = np.concatenate(vertices)[np.concatenate(indices).ravel()]
    stream["p"][np.abs(stream["p"])<1e-5] = 0
    stream["n"][np.abs(stream["n"])<1e-7] = 0
    _, first, inv = np.unique(stream.view("V28"), return_index=True, return_inverse=True)
    order = first.argsort()
    v = stream[first[order]]
    f = order.argsort()[inv].reshape((-1,3)).astype("<u4")
    assert np.isfinite(v["p"]).all() and np.isfinite(v["n"]).all()
    assert len(v) < 65535 and np.abs(np.linalg.norm(v["n"],axis=1)-1).max()<1e-5
    diameter = 2*np.linalg.norm(v["p"][:,:2],axis=1).max()
    height = v["p"][:,2].max()
    assert diameter < 265 and v["p"][:,2].min()==0 and 300 < height <= 360
    buf = struct.pack("<4sII", b"SKM1",len(v),f.size)+v.tobytes()+f.tobytes()
    return buf, {"nodes":len(doc["nodes"]), "glb_meshes":len(doc["meshes"]),
                 "materials":len(doc["materials"]), "triangles":len(f), "vertices":len(v),
                 "diameter_cm":round(float(diameter),3),"height_cm":round(float(height),3)}


def save(path, buf):
    if not path.exists() or path.read_bytes()!=buf:
        tmp = path.with_suffix(path.suffix+".tmp")
        tmp.write_bytes(buf)
        tmp.replace(path)


if __name__ == "__main__":
    result, stats = encode(BASE/"Courier.glb")
    save(TARGET, result)
    print(TARGET.name, stats)
