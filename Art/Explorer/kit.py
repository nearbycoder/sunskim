"""SUNSKIM procedural hard-surface and softgoods modelling tools.

Local frames use +Z for extrusion. All normals are computed before frame
transforms. Mirrored frames swap the last two triangle indices at assembly.
"""
from __future__ import annotations
from contextlib import contextmanager
from pathlib import Path
from math import pi, tau, sin, cos, sqrt, radians
import struct
import os
import json
import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
MEDIA = ROOT / "Sunskim" / "Content" / "MediaData" / "Explorer"
QA = ROOT / "QA" / "Explorer"
CACHE = ROOT / "BuildLogs" / "ExplorerV2"
if os.environ.get("SUNSKIM_EXPLORER_PREVIEW") == "1":
    MEDIA = CACHE / "meshes"
    QA = CACHE / "proofs"
RIG = json.loads((HERE / "RigV2.json").read_text(encoding="utf8"))
PIVOTS = {name: np.array(p, float) for name, p in RIG["character"]["pivots"].items()}
TOOLS = RIG["tools"]
X, Y, Z = np.eye(3)
O = np.zeros(3)
V = lambda *v: np.array(v, float)

def unit(a):
    a = np.asarray(a, float)
    return a / np.maximum(1e-13, np.linalg.norm(a, axis=-1, keepdims=True))

def frame(w=Z, u=None):
    w = unit(w)
    if u is None:
        u = X if abs(w @ X) < .95 else Y
    v = unit(np.cross(w,u))
    return np.column_stack((np.cross(v,w),v,w))

def rot(axis, degrees):
    a = radians(degrees)
    x, y, z = unit(axis)
    k = np.array([[0,-z,y],[z,0,-x],[-y,x,0]])
    return np.eye(3) + sin(a)*k + (1-cos(a))*(k@k)

def paint(s, rough=96):
    return tuple(bytes.fromhex(s.lstrip("#"))) + (rough,)

def mix(a,b,t):
    return tuple(int(round((1-t)*x+t*y)) for x,y in zip(a,b))

def shade(c, f):
    return tuple(int(min(255, round(x*f))) for x in c[:3])+(c[3],)

# Linear roughness is packed in the fourth channel. Small lights are the
# only surfaces above the emissive threshold. All paint colours are sRGB.
CREAM = paint("E8E2D3",82)
WHITE = paint("F9F5E9",73)
CERAMIC = paint("C8C6BB",93)
KHAKI = paint("A4A398",117)
ORANGE = paint("ED551D",83)
EMBER = paint("A43519",103)
TANGERINE = paint("FF812F",78)
YELLOW = paint("FFBC55",78)
GOLD = paint("DA934F",51)
COPPER = paint("BD693B",55)
BRONZE = paint("834B37",62)
NAVY = paint("20303C",88)
STEEL = paint("53636B",63)
MID = paint("364550",94)
BLACK = paint("10171D",98)
RUBBER = paint("21282D",156)
SEAL = paint("12181F",144)
INK = paint("313A40",162)
CLOTH = paint("707874",171)
WEAVE = paint("ACADA1",161)
STRAP = paint("424C4D",147)
ALLOY = paint("889598",56)
SILVER = paint("C2CBC8",46)
TEAL = paint("12A79A",72)
AQUA = paint("77D9C5",71)
OCEAN = paint("137E7B",89)
PETROL = paint("19525A",84)
MINT = paint("58E5CB",213)
ICE = paint("CCF4EF",224)
FIRE = paint("FD8C48",217)
SUN = paint("FFD37A",225)

def curve(*control, count=12):
    p = np.array(control, float)
    t = np.linspace(0,1,count)[:,None,None]
    q = p[None]
    for i in range(len(p)-1):
        q = (1-t)*q[:,:-1] + t*q[:,1:]
    return q[:,0]

def circle(n=20, power=2., phase=0.):
    a = tau * np.arange(n) / n + phase
    q = np.column_stack((np.cos(a), np.sin(a)))
    return q / np.power((np.abs(q)**power).sum(axis=1,keepdims=True),1/power)

def rr(rx, ry, corner, seg):
    """Counterclockwise rounded rectangle with circular corners."""
    c = min(max(.001,corner),rx*.999,ry*.999)
    a = (np.arange(4)[:,None]+np.linspace(0,1,seg+1))*pi/2
    return np.column_stack((((rx-c)*np.array([1,-1,-1,1])[:,None]+c*np.cos(a)).ravel(),
                            ((ry-c)*np.array([1,1,-1,-1])[:,None]+c*np.sin(a)).ravel()))

def tangents(p, axis=0, closed=False):
    d = unit(np.roll(p,-1,axis=axis)-p)
    a = d + np.roll(d,1,axis=axis)
    if not closed:
        a = np.moveaxis(a,axis,0)
        d = np.moveaxis(d,axis,0)
        a[0] = d[0]
        a[-1] = d[-2]
        a = np.moveaxis(a,0,axis)
    return unit(a)

def colors(c,m,n):
    c = np.asarray(c)
    if c.ndim==2 and len(c)==m:
        c=c[:,None,:]
    return np.broadcast_to(c,(m,n,4))

class Mesh:
    def __init__(self, name):
        self.name = name
        self.xyz, self.norm, self.color, self.faces = [], [], [], []
        self.count = 0
        self.origin = O
        self.basis = np.eye(3)

    @contextmanager
    def at(self, p=O, w=Z, u=None, *, matrix=None):
        oldp, oldm = self.origin, self.basis
        self.origin = self.origin + self.basis @ np.asarray(p)
        self.basis = self.basis @ (frame(w,u) if matrix is None else matrix)
        try:
            yield self
        finally:
            self.origin, self.basis = oldp, oldm

    def add(self,p,n,c,f):
        p,n = np.asarray(p).reshape(-1,3), np.asarray(n).reshape(-1,3)
        c = np.broadcast_to(c,(len(p),4)).astype(np.uint8)
        f = np.asarray(f).reshape(-1,3)
        if np.linalg.det(self.basis)<0:
            f=f[:,[0,2,1]]
        self.xyz.append(p @ self.basis.T + self.origin)
        self.norm.append(n @ self.basis.T)
        self.color.append(c)
        self.faces.append(f+self.count)
        self.count += len(p)

    def surface(self,p,c,*,caps=False,wrap=True,loop=False,norm=None,flip=False):
        p = np.asarray(p)
        m,n = p.shape[:2]
        c = colors(c,m,n)
        if norm is None:
            norm=unit(np.cross(tangents(p,1,wrap),tangents(p,0,loop)))
        v=np.arange(m*n).reshape(m,n)
        v=np.pad(v,((0,int(loop)),(0,int(wrap))),mode="wrap")
        a,b,d,e=[q.ravel() for q in (v[:-1,:-1],v[:-1,1:],v[1:,:-1],v[1:,1:])]
        f=np.stack((a,b,e,a,e,d),axis=-1).reshape(-1,3)
        if flip:
            norm,f=-norm,f[:,[0,2,1]]
        self.add(p,norm,c.reshape(-1,4),f)
        cap = (caps,caps) if isinstance(caps,bool) else caps
        for i,sign,active in [(0,-1,cap[0]),(-1,1,cap[1])]:
            if not active: continue
            pts = p[i]
            center = pts.mean(axis=0)
            normal = sign*unit(np.cross(pts-center,np.roll(pts,-1,axis=0)-center).sum(axis=0))
            j = np.arange(n)
            fc = np.column_stack((np.full(n,n),j,(j+1)%n))
            if sign<0: fc=fc[:,[0,2,1]]
            self.add(np.vstack((pts,center)),np.tile(normal,(n+1,1)),
                     np.vstack((c[i],c[i].mean(axis=0))),fc)

    def loft(self,rings,c,n=24,power=2.,*,caps=True,loop=False,phase=0.):
        """Stations are (z, rx[, ry[, dx, dy]])."""
        q = circle(n,power,phase)
        p = []
        for r in rings:
            h,rx = r[:2]
            ry = rx if len(r)==2 else r[2]
            xy = q*[rx,ry] + (r[3:5] if len(r)>3 else O[:2])
            p.append(np.column_stack((xy,np.full(n,h))))
        self.surface(p,c,caps=caps,loop=loop)

    def turned(self, p, axis, rings,c,n=24,power=2.,*,u=None,caps=True,loop=False,phase=0.):
        with self.at(p,axis,u):
            self.loft(rings,c,n,power,caps=caps,loop=loop,phase=phase)

    def disc(self,p,axis,r,h,c,b=0.,n=16,*,u=None,power=2.,steps=1,caps=True):
        rx,ry = r if np.ndim(r)>0 else (r,r)
        b = min(h*.49,rx*.94,ry*.94,b)
        a = np.linspace(0,pi/2,steps+1)
        bottom = [(-h/2+b*(1-cos(t)),rx-b*(1-sin(t)),ry-b*(1-sin(t))) for t in a] if b else [(-h/2,rx,ry)]
        rings = bottom+[(-z,x,y) for z,x,y in reversed(bottom)]
        self.turned(p,axis,rings,c,n,power,u=u,caps=caps)

    def box(self,p,size,c,corner=None,b=None,seg=3,*,axis=Z,u=None,steps=1,caps=True):
        """Rounded, chamfered panel. Dimensions are full local widths."""
        rx,ry,h = np.array(size)*.5
        if corner is None: corner=min(rx,ry)*.45
        corner = min(corner,rx*.99,ry*.99)
        if b is None: b=min(corner*.6,h*.65)
        b = min(h*.98,corner*.96,b)
        a = np.linspace(0,pi/2,steps+1)
        bottom = [(-h+b*(1-cos(t)),b*(1-sin(t))) for t in a] if b else [(-h,0)]
        rings = bottom+[(-z,d) for z,d in reversed(bottom)]
        strips = [np.column_stack((rr(rx-d,ry-d,corner-d,seg),np.full(4*(seg+1),z))) for z,d in rings]
        with self.at(p,axis,u):
            self.surface(strips,c,caps=caps)

    def ell(self, p, r, c, n=20, lat=10, power=2., *, axis=Z,u=None, vertical=None):
        rx,ry,rz = r
        a = np.linspace(-pi/2,pi/2,lat+1)[1:-1]
        shape = power if vertical is None else vertical
        f = np.power(abs(np.cos(a))**shape+abs(np.sin(a))**shape,-1/shape)
        s,t = np.cos(a)*f,np.sin(a)*f
        q = circle(n,power)
        pts = np.zeros((len(s),n,3))
        pts[:,:,:2] = s[:,None,None]*q[None]*[rx,ry]
        pts[:,:,2] = t[:,None]*rz
        def sd(x,e): return np.abs(x)**(e-1)*np.sign(x)
        normal = np.zeros_like(pts)
        normal[:,:,:2] = sd(s[:,None,None],shape)*sd(q[None],power)/[rx,ry]
        normal[:,:,2] = sd(t[:,None],shape)/rz
        normal = unit(normal)
        with self.at(p,axis,u):
            i0=self.count
            self.surface(pts,c,norm=normal)
            j=np.arange(n)
            self.xyz.append(np.array([[0.,0.,-rz],[0.,0.,rz]]) @ self.basis.T+self.origin)
            self.norm.append(np.array([-Z,Z]) @ self.basis.T)
            self.color.append(np.tile(c,(2,1)))
            bottom=np.column_stack((np.full(n,self.count),i0+(j+1)%n,i0+j))
            top=np.column_stack((np.full(n,self.count+1),self.count-n+j,self.count-n+(j+1)%n))
            f=np.vstack((bottom,top))
            self.faces.append(f if np.linalg.det(self.basis)>0 else f[:,[0,2,1]])
            self.count+=2

    def tube(self,path,r,c,n=10,*,caps=True,u=None,loop=False,power=2.,twist=0.,directions=None):
        path=np.asarray(path,float)
        m=len(path)
        tangent=tangents(path,0,loop) if directions is None else unit(directions)
        q=circle(n,power)
        radii=np.asarray(r)
        if radii.ndim==0: radii=np.full((m,2),r)
        elif radii.ndim==1: radii=np.column_stack((r,r))
        p=[]
        direction=u
        for i,(x,w,rad) in enumerate(zip(path,tangent,radii)):
            f=frame(w,direction)
            direction=f[:,0]
            if twist: f=f @ rot(Z,twist*(i/(m-1)))
            p.append(x+(q*rad) @ f[:,:2].T)
        self.surface(p,c,caps=caps,loop=loop)

    def torus(self,p,axis,r,t,c,n=24,k=6,*,power=2.,u=None):
        rx,ry = (r,r) if np.ndim(r)==0 else r
        q = circle(n,power)*[rx,ry]
        outer = np.cross(np.column_stack((tangents(q,0,True),np.zeros(n))),Z)
        rim = np.column_stack((q,np.zeros(n)))
        if np.ndim(t)==0: t=(t,t)
        ring = circle(k)*t
        pts = rim[None]+ring[:,None,0:1]*outer[None]+ring[:,None,1:]*Z
        with self.at(p,axis,u):
            self.surface(pts,c,caps=False,loop=True)

    def ring(self,p,axis,outer,inner,h,c,b=.1,n=24,*,u=None,power=2.):
        a,d = (outer,outer) if np.ndim(outer)==0 else outer
        e,f = (inner,inner) if np.ndim(inner)==0 else inner
        b = min((a-e)*.45,(d-f)*.45,h*.44,b)
        t = h*.5
        rings = [(-t+b,a,d),(t-b,a,d),(t,a-b,d-b),(t,e+b,f+b),
                 (t-b,e,f),(-t+b,e,f),(-t,e+b,f+b),(-t,a-b,d-b)] if b else [(-t,a,d),(t,a,d),(t,e,f),(-t,e,f)]
        self.turned(p,axis,rings,c,n,power,u=u,caps=False,loop=True)

    def beam(self,a,b,r,c,n=10,edge=0.):
        a,b = np.asarray(a),np.asarray(b)
        self.disc((a+b)*.5,b-a,r,np.linalg.norm(b-a),c,edge,n)

    def serialize(self):
        if not 0 < self.count < 65535:
            raise ValueError(self.name + " exceeds the web mesh vertex limit")
        p,n,c,f = [np.concatenate(q).astype(dtype) for q,dtype in zip((self.xyz,self.norm,self.color,self.faces),("<f4","<f4","u1","<u4"))]
        if not np.isfinite(p).all() or not np.isfinite(n).all(): raise ValueError(self.name+" non-finite")
        if np.max(abs(np.linalg.norm(n,axis=1)-1))>.0001: raise ValueError(self.name+" invalid normals")
        v = np.empty(len(p),dtype=[("p","<f4",3),("n","<f4",3),("s","u1",4)])
        v["p"],v["n"],v["s"]=p,n,c
        return struct.pack("<4sII",b"SKM1",len(p),f.size)+v.tobytes()+f.tobytes()

    def save(self):
        data=self.serialize()
        MEDIA.mkdir(exist_ok=True,parents=True)
        dest = MEDIA/(self.name+".skm")
        if not dest.exists() or dest.read_bytes()!=data:
            temp = dest.with_suffix(".tmp")
            temp.write_bytes(data)
            temp.replace(dest)
        _,verts,indices=struct.unpack_from("<4sII",data)
        print(f"{self.name:16} {verts:>6,} vertices {indices//3:>6,} triangles")
