"""Offline CPU rasterizer for verifying the exported SKM1 files.

No engine, optics assets or external scene files. The renderer culls
backfaces and reconstructs surfaces from the SKM index buffer. It uses
orthographic depth maps for sun shadows and hemispherical occlusion.
"""
from __future__ import annotations

import argparse
import time

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

from mesh import DATA, QA, read, rot, unit

F = np.float32


def dot(a,b):
    return np.einsum("...i,...i->...",a,b)


def norm(a):
    return a / np.sqrt(np.maximum(dot(a,a),1e-10))[...,None]


def sat(x):
    return np.clip(x,0,1)


class Camera:
    def __init__(self,az,el,look_at,scale,width,height,dist=0):
        self.axis = rot(az, -el) @ np.array([[0,0,1],[-1,0,0],[0,-1,0]])
        self.axis = self.axis.astype(F)
        self.look = np.asarray(look_at,dtype=F)
        self.scale = scale
        self.w, self.h = width,height
        self.center = np.array([width-.999,height-.999],F)*.5
        self.dist = dist

    def project(self,p):
        q = np.einsum('ij,ik->kj', self.axis, (p-self.look).T)
        q[:,:2] *= self.scale
        if self.dist:
            q *= (self.dist/(self.dist-q[:,2]))[:,None]
        q[:,:2] += self.center
        return q

    def xyz(self,u,v,z):
        x = (u-self.center[0])/self.scale
        y = (v-self.center[1])/self.scale
        q = np.column_stack([x,y,z]).astype(F)
        if self.dist:
            q *= (self.dist/(self.dist+z))[:,None]
        return np.einsum("ij,kj->ki",self.axis,q) + self.look

    def ray(self,u,v):
        back = self.axis[:,2]
        if not self.dist:
            return np.broadcast_to(back, (len(u),3))
        pos = np.column_stack([self.center[0]-u,self.center[1]-v,
                              np.full(len(u),self.dist*self.scale)]).astype(F)
        return norm(np.einsum("ij,kj->ki",self.axis,pos))


def fill_rows(counts):
    ids = np.repeat(np.arange(len(counts), dtype=np.int32),counts)
    offs = np.cumsum(counts,dtype=np.int32) - counts
    return ids, np.arange(len(ids),dtype=np.int32) - offs[ids]


def raster(cam,p,faces,attributes=False):
    """Scanline Z buffer. Only triangle spans generate pixel work."""
    projection = cam.project(p).astype(float)
    a,b,c = projection[faces].transpose(1,0,2)
    ab, ac = b-a, c-a
    area = ab[:,0]*ac[:,1]-ab[:,1]*ac[:,0]
    visible = np.where(area > 1e-8)[0]
    a,ab,ac,area = a[visible],ab[visible],ac[visible],area[visible]
    dzx = (ab[:,2]*ac[:,1]-ab[:,1]*ac[:,2])/area
    dzy = (ab[:,0]*ac[:,2]-ab[:,2]*ac[:,0])/area
    tri = projection[faces[visible]]
    ordered = np.take_along_axis(tri,np.argsort(tri[:,:,1],axis=1)[:,:,None],axis=1)
    t,m,g = ordered.transpose(1,0,2)
    start = np.clip(np.ceil(t[:,1]).astype(np.int32),0,cam.h)
    end = np.clip(np.floor(g[:,1]).astype(np.int32)+1,0,cam.h)
    i,y = fill_rows(end-start)
    y += start[i]
    x0 = t[i,0] + (y-t[i,1])*(g[i,0]-t[i,0])/np.maximum(g[i,1]-t[i,1],1e-12)
    lower = y >= m[i,1]
    x1 = np.where(lower,
                  m[i,0]+(y-m[i,1])*(g[i,0]-m[i,0])/np.maximum(g[i,1]-m[i,1],1e-12),
                  t[i,0]+(y-t[i,1])*(m[i,0]-t[i,0])/np.maximum(m[i,1]-t[i,1],1e-12))
    left = np.clip(np.ceil(np.minimum(x0,x1)-1e-8).astype(np.int32),0,cam.w)
    right = np.clip(np.floor(np.maximum(x0,x1)+1e-8).astype(np.int32)+1,0,cam.w)
    z = np.full(cam.w*cam.h,-np.inf,F)
    if attributes:
        ids = np.full(z.shape,-1,np.int32)
    counts = right-left
    nsum = np.cumsum(counts)
    chunks = np.r_[0,np.searchsorted(nsum,np.arange(600000,nsum[-1],600000)),len(i)] if len(i) else [0]
    for lo,hi in zip(chunks,chunks[1:]):
        r,u = fill_rows(counts[lo:hi])
        r += lo
        u += left[r]
        v = y[r]
        j = i[r]
        dep = (a[j,2]+(u-a[j,0])*dzx[j]+(v-a[j,1])*dzy[j]).astype(F)
        ix = v*cam.w+u
        np.maximum.at(z,ix,dep)
        if attributes:
            winner = z[ix] == dep
            ids[ix[winner]] = j[winner]
    if not attributes:
        return z
    px = np.where(ids>=0)[0]
    j = ids[px]
    x = px%cam.w - a[j,0]
    y = px//cam.w - a[j,1]
    w1 = (x*ac[j,1]-y*ac[j,0])/area[j]
    w2 = (y*ab[j,0]-x*ab[j,1])/area[j]
    bary = np.column_stack([1-w1-w2,w1,w2]).astype(F)
    corners = faces[visible[j]]
    if cam.dist:
        bary *= (cam.dist+projection[corners,2]).astype(F)
        bary /= np.sum(bary,axis=1,keepdims=True)
    return px,z[px],corners,bary


def shadow_cam(p,az,el,res):
    cam = Camera(az,el,[0,0,0],1,res,res)
    q = p @ cam.axis
    sz = np.ptp(q,axis=0)
    cam.look = (np.max(q,axis=0)+np.min(q,axis=0))*.5 @ cam.axis.T
    cam.scale = res*.963/np.max(sz[:2])
    return cam


def visibility(cam,depth,pts,normals,taps=1):
    q = cam.project(pts + normals*(1.05/cam.scale))
    def one(u,v):
        x = np.floor(q[:,0]+.5+u).astype(np.int32)
        y = np.floor(q[:,1]+.5+v).astype(np.int32)
        valid = (x>=0)&(x<cam.w)&(y>=0)&(y<cam.h)
        z = depth[np.clip(y*cam.w+x,0,len(depth)-1)]
        return np.where(valid, sat((q[:,2]-z)*cam.scale+1.05), 1)
    if taps == 1:
        return one(0,0)
    return sum(one(u,v) for u,v in [(-.6,-.25),(.6,.25),(.25,-.6),(-.25,.6)])/4


def ambient_occlusion(p,f,pts,normals,nambient,res):
    if not nambient or not len(pts):
        return np.ones(len(pts),F)
    gain = np.zeros(len(pts),F)
    total = np.full(len(pts),.015,F)
    for i in range(nambient):
        az = i*137.508 + 23
        el = np.rad2deg(np.arcsin((i+.5)*1.7/nambient-.7))
        cam = shadow_cam(p,az,el,res)
        weight = np.maximum(0,normals @ cam.axis[:,2])
        active = np.where(weight>.015)[0]
        depth = raster(cam,p,f)
        total += weight
        gain[active] += weight[active]*visibility(cam,depth,pts[active],normals[active])
    return .25+.75*sat(gain/total)


def studio(w,h,night):
    """A continuous studio sweep. No painted silhouette or horizon seam."""
    y = np.arange(h,dtype=F)[:,None]/h
    x = np.arange(w,dtype=F)[None,:]/w
    a = np.array([.034,.053,.076],F)
    b = np.array([.255,.283,.298],F)
    blend = .37*y+.7*np.exp(-((x-.32)**2*.87+(y-.76)**2*2.5))
    rgb = a+(b-a)*blend[:,:,None]
    if night:
        rgb *= np.array([.127,.157,.19],F)
    return rgb


def foot_shadow(p,f):
    """Approximate contact occlusion from the exported underside alone.

    A downward-facing surface close to the ground blocks more fill than an
    overhead brace. Keep the thin legs separate across the full gate span.
    """
    cam = shadow_cam(p,0,-90,768)
    depth = raster(cam,p,f).reshape(cam.h,cam.w)
    bottom = cam.look[2]-depth
    weight = np.exp(-np.maximum(0,bottom)*cam.scale/10)
    ao = (gaussian_filter(weight,3)*.46+gaussian_filter(weight,14)*.29+
          gaussian_filter(weight,37)*.13)
    def at(xyz):
        points = np.rint(cam.project(xyz)[:,:2]).astype(np.int64)
        cols,rows = points.T
        valid = (cols>=0)&(cols<cam.w)&(rows>=0)&(rows<cam.h)
        out = np.ones(len(rows),F)
        out[valid] -= ao[rows[valid],cols[valid]]
        return out
    return at


def surface(v,f,cam,az,ambient=8,ground=True,sun=None,night=False,world=None):
    p = v["p"]
    px,dep,ids,w = raster(cam,p,f,attributes=True)
    u, t = px%cam.w, px//cam.w
    points = cam.xyz(u,t,dep)
    normals = norm(np.einsum("ij,ijk->ik", w,v["n"][ids]))
    color = np.einsum("ij,ijk->ik",w,v["c"][ids])
    view = cam.ray(u,t)
    if ground:
        ok = points[:,2] >= 0
        points,normals,color,view,px = [value[ok] for value in (points,normals,color,view,px)]
    ao = ambient_occlusion(p,f,points,normals,ambient,min(900,max(cam.w,cam.h)//2+128))
    azsun,elsun = (az+49,42) if sun is None else sun
    light = shadow_cam(p,azsun,elsun,min(max(cam.w,cam.h)+400,3200))
    sun_dir = light.axis[:,2]
    depth = raster(light,p,f)
    vis = visibility(light,depth,points,normals,4)
    albedo = (np.clip(color[:,:3],0,255)/255)**2.2
    emission = np.maximum(color[:,3]-200,0)/12
    rough = np.where(emission>.01, .35, np.clip(color[:,3]/200,.08,1))
    ndl = sat(normals@sun_dir)
    ndv = sat(dot(normals,view))
    skyfrac = sat(normals[:,2]*.5+.5)
    ambient_rgb = np.array([.116,.134,.153],F)+np.array([.171,.214,.283],F)*skyfrac[:,None]
    key_rgb = np.array([1.31,1.117,.92],F)
    if night:
        key_rgb *= .26
        ambient_rgb *= .29
    lighting = ambient_rgb * ao[:,None] + key_rgb * (ndl*vis)[:,None]
    # Light catches on the bevels, with a broader strip of reflected sky
    # on the observatory's smoked glass and the solar cells.
    reflected = 2*ndv[:,None]*normals-view
    ndh = sat(dot(normals,norm(view+sun_dir)))
    spec = (ndh**(5+1.8/rough**3))*(.46-.24*rough)*vis
    t = 1-rough
    edge = (1-ndv)**3
    env = (.42*edge + .06*t**2) * (.4+.6*sat(reflected[:,2]+.3))
    gleam = np.exp(-((reflected[:,2]-.045)/.12)**2)*.19*t**4
    rim_dir = unit((cam.axis[:,0]*.9 - cam.axis[:,2]*.75 - cam.axis[:,1]*.4)).astype(F)
    rim = sat(normals@rim_dir)**4
    highlight = spec[:,None]*key_rgb + ((env*t+gleam+.13*rim)*ao)[:,None]*np.array([.62,.85,1.15],F)
    if night:
        highlight *= .4
    obj = albedo*lighting + highlight + albedo*emission[:,None]
    if world is not None:
        obj = world.atmosphere(cam,points,obj)
    frame = studio(cam.w,cam.h,night) if world is None else world.sky(cam)
    flat = frame.reshape(-1,3)
    if ground:
        contact = foot_shadow(p,f)
        rest = np.ones(len(flat),bool)
        rest[px] = False
        envpx = np.where(rest)[0]
        for start in range(0,len(envpx),550000):
            ind = envpx[start:start+550000]
            x,y = ind % cam.w,ind // cam.w
            orig = cam.xyz(x,y,np.zeros(len(ind),F))
            ray = cam.ray(x,y)
            dist = -orig[:,2]/np.maximum(ray[:,2],.001)
            ok = ray[:,2] > .015
            if cam.dist:
                ok &= np.linalg.norm(orig-(cam.look+cam.axis[:,2]*cam.dist),axis=1)-dist > 0
            if not np.any(ok):
                continue
            pos = orig[ok]+dist[ok,None]*ray[ok]
            ground_vis = visibility(light,depth,pos,np.array([0,0,1],F),4)
            c = flat[ind[ok]]*(.39+.61*ground_vis[:,None])
            if world is not None:
                hue = np.array([.226,.208,.19],F)
                c = hue*(np.array([.215,.277,.36],F)+key_rgb*ground_vis[:,None]*sun_dir[2])
                c = world.ground(cam,pos,c,ground_vis)
            flat[ind[ok]] = c*contact(pos)[:,None]
    flat[px] = obj
    glow = np.zeros_like(frame)
    glow.reshape(-1,3)[px] = albedo*emission[:,None]
    bloom = np.array(Image.fromarray(np.uint8(np.clip(glow*70,0,255))).resize(
        (max(1,cam.w//4),max(1,cam.h//4)), Image.Resampling.BOX),F)/70
    sz = max(cam.w,cam.h)/1350
    def expand(arr):
        return np.stack([np.array(Image.fromarray(arr[:,:,i]).resize(
             (cam.w,cam.h), Image.Resampling.BILINEAR)) for i in range(3)],axis=-1)
    glow1 = gaussian_filter(bloom,(1.3*sz,1.3*sz,0))
    glow2 = gaussian_filter(bloom,(5.5*sz,5.5*sz,0))
    frame += expand(glow1*.15 + glow2*(.34 if night else .14))
    return frame


def output(frame):
    # Soft highlight shoulder, with the toe left linear.
    a = .66
    col = np.minimum(frame,a) + (1-a)*(1-np.exp(-np.maximum(frame-a,0)/(1-a)))
    return Image.fromarray(np.uint8(sat(col)**(1/2.2)*255+.5))


def asset(name):
    return read((DATA.parent if name=="Courier" else DATA)/f"{name}.skm")


ANGLES = {"hub":(22,13), "array":(32,18), "light":(26,14),
          "beacon":(27,14), "gate":(23,12), "pad":(30,42),
          "belt":(116,22), "hopper":(132,28), "ore":(32,23), "Courier":(23,14)}


def render(v,f,size=(800,900),az=28,el=13,dist=3.9,ss=1,ambient=8,
           ground=True,margin=.085,target=None,span=None,night=False,sun=None,world=None):
    w,h = (s*ss for s in size)
    cam = Camera(az,el,[0,0,0],1,w,h)
    p = v["p"]
    if ground:
        p = p[p[:,2]>=-.05]
    q = p @ cam.axis
    if target is None:
        cam.look = ((q.max(0)+q.min(0))*.5 @ cam.axis.T).astype(F)
    else:
        cam.look = np.array(target,F)
    cam.dist = dist*np.max(np.ptp(p,axis=0))
    if span is None:
        for _ in range(3):
            proj = cam.project(p)[:,:2] - cam.center
            extent = np.ptp(proj,axis=0)
            center = (np.max(proj,0)+np.min(proj,0))*.5
            if target is None:
                cam.look += cam.axis[:,:2] @ center
        cam.scale = min(w/extent[0],h/extent[1])*(1-2*margin)
    else:
        cam.scale = w/span
    im = output(surface(v,f,cam,az,ambient,ground,sun,night,world))
    return im.resize(size,Image.Resampling.LANCZOS) if ss > 1 else im


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("names",nargs="+")
    parser.add_argument("--size",default="800x900")
    parser.add_argument("--az",type=float)
    parser.add_argument("--el",type=float)
    parser.add_argument("--dist",type=float,default=3.9,help="Camera distance in model widths, 0 for orthographic")
    parser.add_argument("--ss",type=int,default=1)
    parser.add_argument("--ambient",type=int,default=8)
    parser.add_argument("--no-ground",action="store_true")
    parser.add_argument("--night",action="store_true")
    parser.add_argument("--target",nargs=3,type=float)
    parser.add_argument("--span",type=float)
    parser.add_argument("--suffix",default="")
    args = parser.parse_args()
    QA.mkdir(parents=True,exist_ok=True)
    for name in args.names:
        now = time.perf_counter()
        az,el = ANGLES[name]
        im = render(*asset(name),size=tuple(map(int,args.size.split("x"))),
                    az=args.az if args.az is not None else az,
                    el=args.el if args.el is not None else el,dist=args.dist,
                    ss=args.ss,ambient=args.ambient,ground=not args.no_ground,
                    target=args.target,span=args.span,night=args.night)
        im.save(QA/f"{name}{args.suffix}.png")
        print(f"{name} {time.perf_counter()-now:.2f}s",flush=True)
