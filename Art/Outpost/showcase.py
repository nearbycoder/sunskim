"""Studio and on-site QA plates. Scenery is procedural and stays in QA."""
from __future__ import annotations

import os
os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")
import argparse
import math

import numpy as np
from PIL import Image

from mesh import QA, rot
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
        haze = 1-np.exp(-np.maximum(0,-depth-270)/10800)
        return blend(col,lin("8873BD"),haze)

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
        bg = blend(lin("101035"),lin("49377E"),height**1.65)
        bg = bg + glow[:,:,None]*lin("382555")
        veil = waves(x*18,y*12)
        bg *= 1+.13*veil[:,:,None]
        rng = np.random.default_rng(145)
        # A repeatable field of point stars with occasional diffraction rays.
        for k in range(820):
            i,j = rng.integers(5,w-5),rng.integers(5,h-5)
            r = rng.random()
            col = np.array([.79,.82,1],F) if k%4 else np.array([1,.82,.59],F)
            col = col*(.09+.95*r**3)
            bg[j,i] += col
            if k%23==0:
                for n in range(1,5):
                    for dx,dy in ((0,1),(0,-1),(1,0),(-1,0)):
                        bg[j+n*dy,i+n*dx] += col*(1.05/n**1.65)
            elif w>=1700:
                bg[j-1:j+2,i-1:i+2] += col*.1
        # Use a partial tile to keep the largest previews within a modest
        # working set. Coordinates below are in projected planet radii.
        radius = .253*h
        tile_w = min(w,round(w*.124+radius*2.6))
        tile_h = min(h,round(h*.172+radius*1.58))
        xx = (x[:,:tile_w]*w-w*.124)/radius
        yy = (y[:tile_h]-.172)*h/radius
        dx = .949*xx-.315*yy
        dy = .315*xx+.949*yy
        rr = np.sqrt(dx*dx+dy*dy)
        z = np.sqrt(sat(1-rr*rr))
        r = np.sqrt(dx*dx+(dy/.207)**2)
        fore = dy>0
        tile = bg[:tile_h,:tile_w]
        # Atmospheric scattering near the planet's limb.
        tile += np.exp(-np.abs(rr-1)*10)[:,:,None]*lin("8F5146")
        lat = dy*.98-z*.2 + .018*np.sin(dx*3.9+dy*4) + .005*waves(dx*10,dy*18)
        stripes = .48+.19*np.sin(15*lat)+.14*np.sin(37*lat)+.08*np.sin(51*lat)
        stripes += .07*waves(dx*2.6,lat*128) + .04*np.cos(lat*104)
        sun = sat(-xx*.54-yy*.72+z*.5)
        gas = blend(lin("E47562"),lin("FFD295"),sat(stripes*1.1))
        gas = blend(gas,lin("FFE4B9"),.52*np.exp(-((lat+.19)/.055)**2))
        gas = blend(lin("63345F"),gas,.16+.9*sun**.71)
        gas += (1-z)[:,:,None]**3.8 * lin("FFA886")
        # Thin shadow of the rings falling on the visible atmosphere.
        gas *= 1-.31*(np.exp(-((lat-.035)/.05)**2)*sat(z*5))[:,:,None]
        tile[rr<=1] = gas[rr<=1]
        # Two concentric aprons of ice and a few detached strand-like rings.
        disk = ((r>=1.18)&(r<1.64)) | ((r>1.70)&(r<1.83))
        disk |= ((r>1.106)&(r<1.126)) | ((r>1.916)&(r<1.934))
        disk &= (rr>=1)|fore
        ring = blend(lin("BF6571"),lin("FFE2AD"),
                     sat(.6+.23*np.sin(23*r)+.125*np.sin(139*r)+.03*np.sin(460*r)))
        ring *= (.8+.25*sat(-dx*.4+.45))[:,:,None]
        ring += lin("F6AB7A")*((r>1.43)&(r<1.45))[:,:,None]
        tile[disk] = .15*tile[disk]+.89*ring[disk]
        # A low rolling horizon with three receding ridgelines.
        for j,pal in enumerate((("865DA4","775398"),("8C6DAB","705897"),("8D73B2","7D64AA"))):
            hill = np.zeros(w,dtype=F)
            for n,k in ((17,.045),(29,.019),(65,.01),(173,.004),(359,.001)):
                vals = rng.random(n)
                hill += k*np.interp(u,np.linspace(0,1,n),vals)
            profile = horizon-.07+j*.047-hill
            top = max(0,int(np.min(profile)*h)-1)
            vy = y[top:]
            facet = sat(.55+.45*waves((x+vy*.65)*55,(vy-x*.45)*26)
                        +.14*waves((x+vy*.5)*144,vy*92))
            band = blend(lin(pal[0]),lin(pal[1]),facet)
            fog = sat((vy-profile)*8)
            band = blend(band,lin("997BB9"),fog*.6)
            np.copyto(bg[top:],band,where=(vy>profile)[:,:,None])
        return bg

    def ground(self,cam,pos,base,vis):
        x,y = pos[:,0],pos[:,1]
        d = np.hypot(x,y)
        gain = .9+.1*waves(x*.013,y*.012)+.047*waves(x*.14,y*.16)
        gain += .032*waves(x*.72,y*.53)+.013*waves(x*2.1,y*2.3)
        for center,sx,sy in self.footprints:
            r2 = ((x-center[0])/sx)**2+((y-center[1])/sy)**2
            gain *= 1-.35*np.exp(-1.15*r2)
        regolith = base*gain[:,None]*np.array([1.10,.91,1.08],F)
        haze = 1-np.exp(-(d/4800)**1.7)
        return blend(regolith,lin("9276B6"),haze)


def landing(size,ss=1,ambient=10):
    """All six assets at the same scale and on the same Z=0 ground plane."""
    vertices,faces,contacts = [],[],[]
    count = 0
    az = 15
    xaxis = rot(z=az)[:,0]
    right = -rot(z=az)[:,1]
    def place(name,u,d,yaw=0):
        nonlocal count
        v,f = asset(name)
        v=v.copy()
        p = right*u+xaxis*d
        v["p"]=v["p"]@rot(z=yaw).T + p
        v["n"]=v["n"]@rot(z=yaw).T
        vertices.append(v)
        faces.append(f+count)
        count += len(v)
        if name=="gate":
            for s in (-1,1):
                contacts.append((p+rot(z=yaw)@(0,605*s,0),165,165))
        else:
            r = {"hub":330,"array":94,"beacon":117,"light":32,"pad":250}[name]
            contacts.append((p,r,r))
    place("hub",0,0,5)
    place("gate",2370,-3950,-13)
    place("pad",-475,546,20)
    place("beacon",396,431,26)
    place("array",-763,-295,-12)
    for u,d in ((-208,846),(190,846),(705,516),(932,-128),
                (1155,-787),(1380,-1462),(1610,-2133),(-804,282)):
        place("light",u,d,az)
    v,f = np.concatenate(vertices),np.concatenate(faces)
    dist = 2150/np.ptp(v['p'],axis=0).max()
    return render(v,f,size=size,az=az,el=-1.65,dist=dist,target=(0,0,393),span=2160,
                  ss=ss,ambient=ambient,world=Moon(contacts),sun=(68,33))


def gallery(ss,ambient):
    """Group complementary views at independent framing scales."""
    gap = 10
    def panel(name,w,h,az,el,**kwargs):
        v,f = asset(name)
        return render(v,f,size=(w,h),az=az,el=el,ss=ss,ambient=ambient,**kwargs)
    def row(*images):
        width = sum(im.width for im in images)+(len(images)-1)*gap
        output = Image.new("RGB",(width,max(im.height for im in images)),(23,30,58))
        x = 0
        for im in images:
            output.paste(im,(x,0))
            x += im.width+gap
        return output
    def column(*images):
        height = sum(im.height for im in images)+(len(images)-1)*gap
        output = Image.new("RGB",(max(im.width for im in images),height),(23,30,58))
        y = 0
        for im in images:
            output.paste(im,(0,y))
            y += im.height+gap
        return output
    def save(name,im):
        im.save(QA/f"{name}.png")
        print(f"Saved {name} {im.width} x {im.height}",flush=True)
    save("relay",row(panel("hub",835,1120,10,12,margin=.062),
                     panel("hub",835,1120,-149,15,margin=.062)))
    save("counter",row(panel("hub",804,660,-14,6,dist=.85,target=(241,0,159),
                             span=443,ground=False),
                       panel("hub",804,660,17,1,dist=.86,target=(241,0,159),
                             span=452,night=True,ground=False)))
    save("equipment",column(
        row(panel("beacon",540,660,31,13),panel("array",700,660,-32,21),
            panel("light",336,660,18,14)),
        row(panel("beacon",540,660,150,16),panel("array",700,660,146,13),
            panel("light",336,660,-140,15,night=True))))
    save("route",column(
        row(panel("gate",954,552,23,17,margin=.065),
            panel("pad",620,552,32,43,margin=.062)),
        row(panel("gate",954,552,177,5,night=True,ground=False,margin=.055),
            panel("pad",620,552,0,89,night=True,margin=.044))))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--width",type=int,default=1680)
    parser.add_argument("--ss",type=int,default=1)
    parser.add_argument("--ambient",type=int,default=10)
    parser.add_argument("--gallery",action="store_true",help="Also write four studio contact sheets")
    parser.add_argument("--studio-only",action="store_true")
    args = parser.parse_args()
    QA.mkdir(parents=True,exist_ok=True)
    if not args.studio_only:
        image = landing((args.width,round(args.width*.625)),args.ss,args.ambient)
        image.save(QA/"landing.png")
        print("Saved landing",flush=True)
    if args.gallery or args.studio_only:
        gallery(args.ss,args.ambient)
