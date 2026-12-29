"""Studio and on-site QA plates. Scenery is procedural and stays in QA."""
from __future__ import annotations

import os
os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")
import argparse
import math

import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates

from mesh import DATA, QA, rot
from render import render, asset, sat, F


def lin(hexcode):
    return (np.array(list(bytes.fromhex(hexcode)),F)/255)**2.2


def blend(a,b,t):
    return a+(b-a)*t[...,None]


def waves(x,y):
    return .46*np.sin(.21*x+.63*y)+.36*np.cos(.51*x-.3*y)+.18*np.sin(.81*y+1.6*x)


class Moon:
    """A painted gas giant and lunar regolith for scale and palette checks."""
    def __init__(self,footprints):
        self.footprints = footprints

    def atmosphere(self,cam,points,col):
        depth = (points-cam.look) @ cam.axis[:,2]
        haze = 1-np.exp(-np.maximum(0,-depth-270)/12700)
        return blend(col,lin("A29487"),haze)

    def sky(self,cam):
        w,h = cam.w,cam.h
        u = np.arange(w,dtype=F)/w
        v = np.arange(h,dtype=F)/h
        # The horizon is evaluated at the same shallow angle as the ground
        # intersection test in render.surface.
        a = math.asin(cam.axis[2,2])
        horizon = .5 + math.tan(.015-a)*cam.dist*cam.scale/h
        y,x = v[:,None],u[None,:]
        glow = np.exp(-((x-.18)**2+(y-.33)**2)*8.5)
        height = sat(y/horizon)
        bg = blend(lin("040A15"),lin("27435B"),height**2.25)
        bg = bg + glow[:,:,None]*lin("1D3245")
        bg += (height**9.8)[:,:,None]*lin("965D37")
        veil = waves(x*18,y*12)
        bg *= 1+.13*veil[:,:,None]
        rng = np.random.default_rng(145)
        # A repeatable field of point stars with occasional diffraction rays.
        for k in range(1300):
            i,j = rng.integers(5,w-5),rng.integers(5,h-5)
            r = rng.random()
            col = np.array([.79,.82,1],F) if k%4 else np.array([1,.82,.59],F)
            col = col*(.056+.78*r**4)
            bg[j,i] += col
            if k%23==0:
                for n in range(1,5):
                    for dx,dy in ((0,1),(0,-1),(1,0),(-1,0)):
                        bg[j+n*dy,i+n*dx] += col*(1.05/n**1.65)
            elif w>=1700:
                bg[j-1:j+2,i-1:i+2] += col*.1
        # Use a partial tile to keep the largest previews within a modest
        # working set. Coordinates below are in projected planet radii.
        radius = .196*h
        tile_w = min(w,round(w*.139+radius*2.6))
        tile_h = min(h,round(h*.172+radius*1.58))
        xx = (x[:,:tile_w]*w-w*.139)/radius
        yy = (y[:tile_h]-.172)*h/radius
        dx = .949*xx-.315*yy
        dy = .315*xx+.949*yy
        rr = np.sqrt(dx*dx+dy*dy)
        z = np.sqrt(sat(1-rr*rr))
        r = np.sqrt(dx*dx+(dy/.207)**2)
        fore = dy>0
        tile = bg[:tile_h,:tile_w]
        # Atmospheric scattering near the planet's limb.
        tile += np.exp(-np.abs(rr-1)*13)[:,:,None]*lin("425363")
        lat = dy*.98-z*.2 + .018*np.sin(dx*3.9+dy*4) + .005*waves(dx*10,dy*18)
        stripes = .48+.19*np.sin(15*lat)+.14*np.sin(37*lat)+.08*np.sin(51*lat)
        stripes += .07*waves(dx*2.6,lat*128) + .04*np.cos(lat*104)
        sun = sat(-xx*.54-yy*.72+z*.5)
        gas = blend(lin("955C41"),lin("ECCCA2"),sat(stripes*1.1))
        gas = blend(gas,lin("FFE9D3"),.42*np.exp(-((lat+.19)/.055)**2))
        gas = blend(lin("132336"),gas,.035+.73*sun**.87)
        gas += (1-z)[:,:,None]**3.8 * lin("CA9270")
        # Thin shadow of the rings falling on the visible atmosphere.
        gas *= 1-.31*(np.exp(-((lat-.035)/.05)**2)*sat(z*5))[:,:,None]
        tile[rr<=1] = gas[rr<=1]
        # Two concentric aprons of ice and a few detached strand-like rings.
        disk = ((r>=1.18)&(r<1.64)) | ((r>1.70)&(r<1.83))
        disk |= ((r>1.106)&(r<1.126)) | ((r>1.916)&(r<1.934))
        disk &= (rr>=1)|fore
        ring = blend(lin("90543B"),lin("E9CEAC"),
                     sat(.6+.23*np.sin(23*r)+.125*np.sin(139*r)+.03*np.sin(460*r)))
        ring *= (.8+.25*sat(-dx*.4+.45))[:,:,None]
        ring += lin("FDCAA9")*((r>1.43)&(r<1.45))[:,:,None]
        tile[disk] = .2*tile[disk]+.55*ring[disk]
        # Height fields are sampled back to front. A running depth maximum
        # gives the first intersection along each sight line, including
        # self-occlusion on the far faces. The base fades to distant regolith.
        floors = (("B09C85","82797A"),("A28C77","5D606B"),("957E68","424953"))
        cols = np.arange(w,dtype=np.int32)
        count = round(w*.19)
        t = np.linspace(0,1,count,dtype=F)[:,None]
        rows = np.arange(count,dtype=np.int32)[:,None]
        for j,pal in enumerate(floors):
            # Nested ridges with fine, irregular scree on the broad slopes.
            terrain = np.zeros((count,w),F)
            for freq,weight in ((6,.42),(15,.24),(30,.116),(63,.065),
                                (127,.033),(269,.014),(659,.007),(1151,.002)):
                ny = math.ceil(freq*.19)
                grid = rng.uniform(-1,1,(ny+2,freq+2)).astype(F)
                samp = map_coordinates(grid,np.broadcast_arrays(
                    t*ny+.3, x*freq+.2),order=1)
                terrain += weight*(1.22-2*np.abs(samp))
            crest = (1-t)*.61+.48*sat(np.sin(np.pi*t))**1.8
            reach = (.158-.037*j)
            relief = reach*(.77+.69*terrain)*crest
            edge = horizon-relief
            dz,dx = np.gradient(relief*h)
            slope = sat((.75-.77*dx+.35*dz)/np.sqrt(1+dx*dx+dz*dz))
            top = max(0,int(np.min(edge)*h)-2)
            bottom = min(h,math.ceil(horizon*h)+7)
            idx = np.full((bottom-top,w),-1,np.int32)
            scanline = np.clip(np.rint(edge*h).astype(np.int32)-top,0,len(idx)-1)
            np.maximum.at(idx,(scanline,cols),rows)
            np.maximum.accumulate(idx,axis=0,out=idx)
            ok = idx>=0
            lit = slope[idx,cols]
            band = blend(lin(pal[1]),lin(pal[0]),lit)
            fog = sat(1+(y[top:bottom]-horizon)*19)
            band = blend(band,lin("A09285"),fog**1.6)
            np.copyto(bg[top:bottom],band,where=ok[:,:,None])
        return bg

    @staticmethod
    def pits(x,y,pitch):
        """Sparse shallow impact bowls with a lip facing the key light."""
        u,v = x/pitch,y/pitch
        i,j = np.floor(u),np.floor(v)
        cell = (113*i+175*j+81*i*j)%391
        r = .047+.169*((cell*89)%109)/109
        ax = (u-i-.26-.48*((cell*79)%191)/191)/r
        ay = (v-j-.26-.48*((cell*19)%107)/107)/r
        dist = np.sqrt(ax*ax+ay*ay)
        dot = (.42*ax+.91*ay)/np.maximum(.2,dist)
        wall = np.exp(-((dist-.72)/.29)**2)
        rim = np.exp(-((dist-1.09)/.17)**2)
        bowl = np.exp(-dist**4)
        return ((cell%7)<2)*(-.14*bowl+.085*rim+dot*(.16*rim-.23*wall))

    def ground(self,cam,pos,base,vis):
        x,y = pos[:,0],pos[:,1]
        d = np.hypot(x,y)
        gain = .89+.102*waves(x*.013,y*.012)+.058*waves(x*.14,y*.16)
        gain += .041*waves(x*.72,y*.53)+.026*waves(x*2.1,y*2.3)
        grain = np.sin(x*12.213+y*31.877)*13511.54
        gain += .15*(grain-np.floor(grain)-.5)
        gain += .79*self.pits(x,y,298)+.82*self.pits(x,y,63)
        for center,sx,sy in self.footprints:
            r2 = ((x-center[0])/sx)**2+((y-center[1])/sy)**2
            gain *= 1-.35*np.exp(-1.15*r2)
        regolith = base*gain[:,None]*np.array([1.04,.99,.98],F)
        haze = 1-np.exp(-(d/7400)**1.4)
        return blend(regolith,lin("A09285"),haze)


def assembly(parts):
    """Rigid SKM instances in a single inspection scene. Use local centimetres."""
    vertices,faces = [],[]
    count=0
    for name,position,yaw,*optional in parts:
        v,f=asset(name)
        v=v.copy()
        scale=optional[0] if optional else 1
        v["p"][:,0]*=scale
        v["n"][:,0]/=scale
        v["n"]/=np.linalg.norm(v["n"],axis=1,keepdims=True)
        v["p"]=v["p"]@rot(z=yaw).T+position
        v["n"]=v["n"]@rot(z=yaw).T
        vertices.append(v)
        faces.append(f+count)
        count+=len(v)
    return np.concatenate(vertices),np.concatenate(faces)


def dock(frame):
    keys = np.fromfile(DATA.parent/"Courier.ska","<f4",offset=12).reshape(100,2)
    rise,yaw = keys[frame]
    return assembly([("pad",(0,0,0),0),("Courier",(0,0,20+rise),math.degrees(yaw))])


def conveyor():
    """Two different X scales. The belt seam is at X = 40 and the lip at X = 360."""
    parts=[("belt",(-170,0,0),0,1.05),("belt",(200,0,0),0,.8),
           ("hopper",(460,0,0),0)]
    for j,x in enumerate(range(-344,342,91)):
        parts.append(("ore",(x,(j%3-1)*7,80),j*97))
    return assembly(parts)


def landing(size,ss=1,ambient=10):
    """Full landing zone with unit-scale ground hardware and a parked courier."""
    parts,contacts = [],[]
    az = 17
    xaxis = rot(z=az)[:,0]
    right = -rot(z=az)[:,1]
    def place(name,u,d,yaw=0,z=0):
        p = right*u+xaxis*d+(0,0,z)
        parts.append((name,p,yaw))
        if name=="gate":
            for side in (-1,1):
                contacts.append((p+rot(z=yaw)@(0,610*side,0),165,165))
        elif name not in ("Courier","ore"):
            r = {"hub":302,"array":73,"beacon":92,"light":23,"pad":193,
                 "hopper":92,"belt":81}[name]
            contacts.append((p,r,r))
    place("hub",0,0,0)
    place("gate",1590,-3210,29)
    place("pad",-466,457,6)
    place("Courier",-466,457,6,20)
    place("beacon",406,144,25)
    place("array",-1060,-635,-16)
    place("array",-1537,-1082,-16)
    # A short ore line enters from the right edge. Align the actual end
    # roller with the receiving lip, including the 100 cm socket offset.
    entry = math.radians(21)
    def line(name,from_bin,turn=0,z=0):
        place(name,542+from_bin*math.cos(entry),505+from_bin*math.sin(entry),
              az+111+turn,z)
    line("hopper",0)
    line("belt",300)
    for j in range(5):
        line("ore",139+j*82,j*79,80)
    for u,d in ((-182,739),(175,727),(785,-465),(1010,-1100),(1240,-1730),
                (1474,-2360),(-799,85)):
        place("light",u,d,az)
    v,f = assembly(parts)
    dist = 2390/np.ptp(v["p"][v["p"][:,2]>=0],axis=0).max()
    return render(v,f,size=size,az=az,el=5.35,dist=dist,target=(0,0,373),span=2160,
                  ss=ss,ambient=ambient,world=Moon(contacts),sun=(65,32))


def gallery(ss,ambient,only=()):
    """Each row contrasts viewpoints or machinery states on a neutral sweep."""
    gap = 10
    def panel(model,w,h,az,el,**kwargs):
        v,f = asset(model) if isinstance(model,str) else model
        return render(v,f,size=(w,h),az=az,el=el,ss=ss,ambient=ambient,**kwargs)
    def row(*images):
        width = sum(im.width for im in images)+(len(images)-1)*gap
        output = Image.new("RGB",(width,max(im.height for im in images)),(12,19,23))
        x = 0
        for im in images:
            output.paste(im,(x,0))
            x += im.width+gap
        return output
    def column(*images):
        height = sum(im.height for im in images)+(len(images)-1)*gap
        output = Image.new("RGB",(max(im.width for im in images),height),(12,19,23))
        y = 0
        for im in images:
            output.paste(im,(0,y))
            y += im.height+gap
        return output

    views = {
        "relay":lambda: row(panel("hub",945,1230,14,12,margin=.061),
                            panel("hub",945,1230,-147,15,margin=.061)),
        "counter":lambda: row(
            panel("hub",932,790,-11,6,dist=1.07,target=(264,0,160),
                  span=436,sun=(30,37)),
            panel("hub",932,790,15,2,dist=1.08,target=(264,0,160),
                  span=436,night=True,sun=(57,28))),
        "equipment":lambda: column(
            row(panel("beacon",606,700,29,15),panel("array",777,700,33,23),
                panel("light",390,700,24,19)),
            row(panel("beacon",606,700,152,18),panel("array",777,700,148,15),
                panel("light",390,700,-140,15,night=True))),
        "route":lambda: column(
            row(panel("gate",1160,608,20,14,margin=.057),
                panel("pad",690,608,33,40,margin=.066)),
            row(panel("gate",1160,608,174,5,night=True,ground=False,margin=.056),
                panel("pad",690,608,0,89,night=True,margin=.042))),
        "conveyor":lambda: column(
            panel(conveyor(),1900,666,114,25,margin=.054),
            row(panel("belt",687,515,-60,5,ground=False,margin=.057),
                panel("hopper",594,515,37,19,margin=.051),
                panel("hopper",599,515,-139,42,margin=.051))),
        "courier":lambda: row(
            panel(dock(0),741,929,18,14,margin=.068),
            panel(dock(99),585,929,-12,9,margin=.056),
            panel("Courier",574,929,144,-16,ground=False,margin=.058))
    }
    for name in only or views:
        im=views[name]()
        im.save(QA/f"{name}.png")
        print(f"Saved {name}  {im.width} x {im.height}",flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--width",type=int,default=1920)
    parser.add_argument("--ss",type=int,default=1)
    parser.add_argument("--ambient",type=int,default=10)
    parser.add_argument("--gallery",action="store_true",help="Also write the six studio contact sheets")
    parser.add_argument("--studio-only",action="store_true")
    parser.add_argument("--plate",action="append",choices=(
        "relay","counter","equipment","route","conveyor","courier"),
        help="Render one selected studio plate. Repeat for several.")
    args = parser.parse_args()
    QA.mkdir(parents=True,exist_ok=True)
    if not args.studio_only and not args.plate:
        image = landing((args.width,round(args.width*.625)),args.ss,args.ambient)
        image.save(QA/"landing.png")
        print("Saved landing",flush=True)
    if args.gallery or args.studio_only or args.plate:
        gallery(args.ss,args.ambient,args.plate or ())
