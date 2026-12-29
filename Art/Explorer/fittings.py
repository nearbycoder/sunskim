"""Milled housings, coated textiles and the SUNSKIM sunrise emblem."""
from kit import *


def patch(m, points, c):
    """A flat marking on a local XY panel, drawn as a convex polygon."""
    q = np.asarray(points, float)
    k = np.arange(1, len(q)-1)
    m.add(q, np.tile(Z, (len(q),1)), c,
          np.column_stack((np.zeros_like(k), k, k+1)))


def rule(m, x, y, z, w, h, c, slope=0.):
    """Printed line with an optional shear, +Z facing."""
    a, b, d = w*.5, h*.5, slope*.5
    patch(m, [(x-a-d,y-b,z),(x+a-d,y-b,z),(x+a+d,y+b,z),(x-a+d,y+b,z)], c)


def outline(size, clip):
    x, y = np.asarray(size)*.5
    bl, br, tr, tl = np.minimum(np.broadcast_to(clip,(4,)),min(x,y)*.97)
    return np.array([[-x+bl,-y],[x-br,-y],[x,-y+br],[x,y-tr],
                     [x-tr,y],[-x+tl,y],[-x,y-tl],[-x,-y+bl]])


def panel(m, p, size, c, clip=.65, b=.15, *, axis=Z, u=None, through=False):
    """Octagonal die-cut plate. Four corner cuts follow BL, BR, TR, TL.

    Duplicate edge normals keep the long faces planar. A machined chamfer
    catches a highlight as an individual part turns. Hidden bases are open.
    """
    w, h, thick = size
    t = thick*.5
    b = min(b, t*.9, min(w,h)*.18, np.min(clip)*.72)
    xy = outline((w,h), clip)
    edge = unit(np.roll(xy,-1,axis=0)-xy)
    out = np.column_stack((edge[:,1],-edge[:,0]))
    prev = np.roll(out,1,axis=0)
    inset = xy-b*(out+prev)/(1+(out*prev).sum(1)[:,None])
    levels = [(-t,xy),(t-b,xy),(t,inset)] if b else [(-t,xy),(t,xy)]
    if through and b:
        levels = [(-t,inset),(-t+b,xy),*levels[1:]]
    pp = np.array([np.column_stack((a,np.full(8,z))) for z,a in levels])
    with m.at(p,axis,u):
        # Each straight side has its own vertices even at the chipped corners.
        v = np.stack((pp,np.roll(pp,-1,axis=1)),axis=2)
        normal = np.column_stack((out,np.zeros(8)))
        nn = np.tile(normal[None,:,None,:],(len(levels),1,2,1))
        if b:
            nn[-1] = unit(nn[-1]+Z*1.5)
            nn[-2] = unit(nn[-2]+Z*.21)
            if through:
                nn[0] = unit(nn[0]-Z*1.5)
                nn[1] = unit(nn[1]-Z*.21)
        a = np.arange((len(levels)-1)*16).reshape(-1,2)[:,0]
        m.add(v,nn,c,np.stack((a,a+1,a+17,a,a+17,a+16),axis=-1))
        patch(m,pp[-1],c)
        if through:
            with m.at(matrix=np.diag([1,1,-1])):
                patch(m,pp[-1],c)


def stud(m,p,axis,r=.32,c=ALLOY,*,slot=False,phase=0.):
    """Flush bolt and recessed black hex socket."""
    with m.at(p,axis):
        rings=[(-.5*r,r),(.36*r,r)] if r<.31 else [(-.5*r,r),(.035*r,r),(.36*r,.8*r)]
        m.loft(rings,c,8,caps=(False,True),phase=phase)
        if slot:
            q=circle(6,phase=phase)*r*.47
            patch(m,np.column_stack((q,np.full(6,.36*r+.052))),SEAL)


def bolt_circle(m,p,axis,rad,n,r=.29,c=ALLOY,phase=0.):
    with m.at(p,axis):
        for i in range(n):
            a=tau*i/n+radians(phase)
            stud(m,(rad*cos(a),rad*sin(a),0),Z,r,c,phase=a)


def badge(m,p,axis,size,accent=ORANGE,base=NAVY,*,u=None):
    """Original SUNSKIM horizon, rising disc and three raised rays."""
    with m.at(p,axis,u):
        s=size/10.
        a=np.linspace(0,pi,18)
        q=np.stack((2.8*np.cos(a),2.8*np.sin(a)+.06),axis=1)
        m.surface([np.column_stack((q*s,np.full(len(q),z))) for z in [-.09,.12]],
                  accent,caps=(False,True))
        for y,w in [(-.5,8.4),(-1.65,5.5)]:
            m.box((0,y*s,0),(w*s,.68*s,.22),base,.24*s,0.,1,caps=(False,True))
        for angle in [-57,0,57]:
            with m.at(matrix=rot(Z,angle)):
                m.box((0,4.*s,0),(.74*s,1.42*s,.24),accent,.24*s,0.,1,caps=(False,True))


def serial(m, text, p, height, c, *, spacing=.78):
    """Hand-drawn seven-bar numerals for permanent module identifiers."""
    strokes = ["abcdef", "bc", "abged", "abgcd", "fgbc",
               "afgcd", "afgecd", "abc", "abcdefg", "abfgcd"]
    parts = {"a":(0,.44,.5,.12),"b":(.231,.226,.126,.378),
             "c":(.231,-.226,.126,.378),"d":(0,-.44,.5,.12),
             "e":(-.231,-.226,.126,.378),"f":(-.231,.226,.126,.378),
             "g":(0,0,.46,.114)}
    # A +Z-facing work plane with +Y up projects right-to-left in UE.
    sign = -np.sign(np.linalg.det(m.basis))
    for i,digit in enumerate(text):
        x = p[0]+sign*(i-(len(text)-1)/2)*height*spacing
        for k in strokes[int(digit)]:
            dx,dy,w,h=parts[k]
            rule(m,x+sign*height*dx,p[1]+height*dy,p[2],w*height,h*height,c)


def meter(m,p,axis,w,h,*,u=None,light=MINT,count=6,lit=4):
    with m.at(p,axis,u):
        panel(m,O,(w,h,.34),BLACK,h*.22,.09)
        step=(w-h*.54)/count
        for i in range(count):
            rule(m,(i-(count-1)/2)*step,0,.24,step*.68,h*.48,
                 light if i<lit else STEEL,.13*h)


def ribbed(m, path, radius, c=RUBBER, ridge=STRAP, count=22, n=10):
    """One continuous conduit with corrugations measured along a spline."""
    samples = np.asarray(path)
    distance = np.r_[0.,np.cumsum(np.linalg.norm(np.diff(samples,axis=0),axis=1))]
    t = np.linspace(0,distance[-1],count*3+1)
    points = np.column_stack([np.interp(t,distance,q) for q in samples.T])
    r = np.full(len(t),radius)
    r[::3] *= .86
    m.tube(points,r,[c if i%3==0 else ridge for i in range(len(t))],n)


def textile(m, stations, c, folds=4, depth=.3, n=24, power=2.25, bias=0.):
    """Insulation cloth with gathers. Fold amplitude fades at the hems.

    Each cross section is (height, fore radius, side radius, x, y). The
    nonuniform creases bunch on the inside of elbows and knees.
    """
    z, rx, ry, x, y = np.asarray(stations).T
    t = np.linspace(0,1,folds*5+1)[:,None]
    heights = z[0]+(z[-1]-z[0])*t
    fw, side, ox, oy = (np.interp(heights,z,a) for a in [rx,ry,x,y])
    a = np.linspace(0,tau,n,endpoint=False)[None]
    phase = folds*t*tau+1.5*np.sin(2*a+t*2.7+bias)+.82*np.sin(3*a-5*t)
    creases = np.cos(phase)*.65+.23*np.cos(2*phase+.5)+.21*np.sin(5*a+2*t)
    creases *= np.sin(pi*t)**.61*(.86+.29*np.cos(a+bias))
    u,v = circle(n,power).T
    points = np.stack(((fw+depth*creases)*u+ox,(side+depth*creases)*v+oy,
                       np.broadcast_to(heights,creases.shape)),axis=-1)
    tint = np.repeat(np.array(c,dtype=float)[None,None,:],n,axis=1)
    tint = np.broadcast_to(tint,(*creases.shape,4)).copy()
    tint[:,:,:3] *= 1+.16*creases[:,:,None]
    m.surface(points,np.clip(tint,0,255),caps=False)


def sweep(m, path, widths, half_depth, c, *, u=Y, n=8, power=3.5, caps=True):
    """Formed rectangular strip following an ordered path."""
    r = np.empty((len(path),2))
    r[:,0], r[:,1] = widths, half_depth
    m.tube(path,r,c,n,u=u,power=power,caps=caps)
