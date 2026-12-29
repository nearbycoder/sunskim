"""Convert our Bloodshot GLB to the compact vertex/material stream used by our game."""
from pathlib import Path
import json,struct
import numpy as np
base=Path(__file__).resolve().parent
data=(base/'Courier.glb').read_bytes()
width=struct.unpack_from('<I',data,12)[0]
doc=json.loads(data[20:20+width])
def channel(k):
    desc=doc['accessors'][k]
    offset=28+width+doc['bufferViews'][desc['bufferView']].get('byteOffset',0)+desc.get('byteOffset',0)
    t='<u4' if desc['componentType']==5125 else '<f4'
    n={'VEC3':3,'SCALAR':1}[desc['type']]
    stride=doc['bufferViews'][desc['bufferView']].get('byteStride',4*n)
    return np.ndarray((desc['count'],n),buffer=data,dtype=t,offset=offset,strides=(stride,4)).copy()
vertices=[]
indices=[]
count=0
for node in doc['nodes']:
    m=np.array(node['matrix']).reshape((4,4)).T
    for part in doc['meshes'][node['mesh']]['primitives']:
        mat=doc['materials'][part['material']]
        material=mat['pbrMetallicRoughness']
        rgb=np.maximum(np.array(material['baseColorFactor'][:3]),0.)
        srgb=np.uint8(np.clip(np.where(rgb<.0031308,12.92*rgb,1.055*rgb**(1/2.4)-.055)*255+.5,0,255))
        alpha=round(200*material['roughnessFactor'])
        if 'emissiveFactor' in mat: alpha=235
        pts=channel(part['attributes']['POSITION'])
        ns=channel(part['attributes']['NORMAL'])
        ix=channel(part['indices']).reshape(-1,3)
        pts=(pts@m[:3,:3].T+m[:3,3])*100.
        ns=ns@np.linalg.inv(m[:3,:3])
        ns/=np.maximum(.000001,np.linalg.norm(ns,axis=1,keepdims=True))
        pts=pts[:,[2,0,1]]
        ns=ns[:,[2,0,1]]
        arr=np.empty(len(ns),dtype=[('v','<f4',6),('col','u1',4)])
        arr['v'][:,:3]=pts
        arr['v'][:,3:]=ns
        arr['col'][:]=[*srgb,alpha]
        cross=np.cross(pts[ix[:,1]]-pts[ix[:,0]],pts[ix[:,2]]-pts[ix[:,0]])
        wrong=(cross*ns[ix[:,0]]).sum(1)<0
        ix[wrong]=ix[wrong][:,[0,2,1]]
        vertices.append(arr.tobytes())
        indices.append((ix+count).astype('<u4').tobytes())
        count+=len(ns)
out=base.parents[1]/'Sunskim'/'Content'/'MediaData'/'Courier.skm'
assert len(vertices)>0
allpts=np.frombuffer(b''.join(vertices),'<f4').reshape(-1,7)[:,:3]
assert (abs(allpts[:,:2])<140).all() and -1.0<allpts[:,2].min()<1.0 and 285<allpts[:,2].max()<301
out.write_bytes(struct.pack('<4sII',b'SKM1',count,sum(map(len,indices))//4)+b''.join(vertices+indices))
print(out.name,count,'vertices',len(doc['nodes']),'instances')
