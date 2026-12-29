"""Glazing, articulated pickup mounts and exposed suspension shared across the fleet."""
import numpy as np
from geometry import (X, Y, Z, Mesh, basis, paint, unit, grid, cap, lathe, disc, ring,
                      rod, tube, bezier)
from fabrication import axes, plate, block, label, beam, piston, bolt
from finish import (CERAMIC, PEARL, ASH, BLACK, INK, VOID, CARBON, GRAPHITE,
                    TITANIUM, STEEL, ALLOY, COPPER, BRASS, ORANGE, RUBBER, WHITE)


def canopy(m, stations, *, brow, pillars=(), frame=CERAMIC, seal=BLACK, narrow=False,
           tint='blue', centre=0., peak=1.):
    """Opaque laminated glass with colour graded by height and incidence.

    Each frame specifies x, sill, crown, lower half-width and roof half-width.
    Matching rail and frame geometry comes from the same glazing stations.
    """
    span = np.array(stations, float)
    x, base, top, width, upper = span.T
    dy = width-upper
    z = top-base
    def along(w, h):
        return np.stack((x, width-w*dy+centre, base+z*h), axis=1)
    edge = np.stack((along(0,0), along(.012,.15), along(.46,.74),
                     along(.79,.95), along(1.,1.)), axis=1)
    left = edge.copy()
    left[:, :, 1] = 2*centre-left[:, :, 1]
    loop = np.concatenate([edge, left[:, ::-1]], axis=1)
    glass = {
        'blue': ['07131C', '102533', '23404C', '466471', '56798A'],
        'green': ['07171E', '0D2430', '193340', '32525F', '385D6B'],
        'black': ['091219', '0F2027', '21313B', '344958', '485D68'],
        'violet': ['0C1322', '172335', '2C4055', '4D667A', '58869A']
    }[tint]
    palette = np.array([paint(c,.155) for c in glass])
    palette = np.vstack([palette,palette[::-1]])
    value = .46+.57*(z/z.max())**.63
    cols = np.repeat(palette[None],len(x),axis=0)
    cols[:, :, :3] *= value[:, None, None]
    # A subtle reflected horizon runs across the front rake, under the visor.
    cols[brow[-1]+1:, [4,5], :3] *= np.array([.79,.92,.91])
    # A low reflected horizon on the broad windscreen helps it read as glass
    # on the browser's vertex-only material. It follows the planar surface.
    wind = brow[-1]+1
    for j in range(loop.shape[1]):
        k = (j+1)%loop.shape[1]
        if j == 4 and wind+1 < len(x):
            def sample(data):
                r = data[:, [j,k]]
                t = np.array([[.39,.55],[.50,.66],[.59,.75],[.89,.96]])[:,:,None]
                band = (1-t)*r[wind]+t*r[wind+1]
                return np.concatenate([r[:wind+1],band,r[wind+1:]])
            surface, ink = sample(loop), sample(cols)
            ink[wind+1:wind+5,:,:3] *= np.array([1.08,1.14,.79,.69])[:,None,None]
            grid(m,surface,ink,wrap=False)
        else:
            grid(m, loop[:, [j,k]], cols[:, [j,k]], wrap=False)
    cap(m, loop[0], seal, X, True)
    cap(m, loop[-1], seal, X)
    # Segmented roof skin, flat sections and a crisp overhanging front lip.
    start, end = brow
    for i in range(start, end):
        for dz, add_width, col, thickness in [(0., 2., seal, 2.4), (2.1, .65, frame, 2.15)]:
            a = (x[i],centre,top[i]+dz)
            b = (x[i+1],centre,top[i+1]+dz)
            w0, w1 = upper[i]+add_width, upper[i+1]+add_width
            r = np.linalg.norm(np.subtract(a,b))*.5
            pad = 1.2 if i+1 == end else .24
            poly = [(-r,-w0), (r+pad,-w1), (r+pad,w1), (-r,w0)]
            plate(m, poly, -.18, thickness, col, np.mean([a,b],0),
                  axes(np.subtract(b,a),Y), bevel=.45, side=GRAPHITE if dz == 0 else PEARL)
    for side, panel in [(-1,left),(1,edge)]:
        # Window gasket and rain channel trace the actual edge of the glazing.
        s = side*.38*Y
        tube(m, panel[:,0]+s+.8*Z, 1.8*peak, seal, 6)
        tube(m, panel[:,4]+s, (1.25 if narrow else 1.85)*peak, seal, 6)
        tube(m, panel[start:end+1,4]+s+1.5*Z, 1.52*peak, frame, 6)
        if not narrow:
            tube(m, panel[end:,4]+s+.94*Z, .69*peak, ALLOY, 5)
        for index in pillars:
            rail = panel[index]+s
            tube(m, rail, 2.1*peak, seal, 6)
            tube(m, rail+side*Y*peak, 1.23*peak, GRAPHITE, 5)
        # Slim, flush reflective strip in the side glass.
        for k in (end,):
            if k+2 < len(panel):
                track = panel[k:k+3]
                ribbon = np.stack((track[:,1]*.12+track[:,2]*.88,
                                   track[:,1]*.07+track[:,2]*.93), axis=1)
                grid(m, ribbon+s, paint('41616A', .16), wrap=False, flip=side < 0)
    for i in [0, -1]:
        beam(m, loop[i,4], loop[i,5], 3., 2.5, seal)
    # Armoured B arch, run across the roof before the intake fairing.
    if start > 0:
        beam(m, loop[start,4], loop[start,5], 3., 3., GRAPHITE)


def suspension(m, x, y, z=34, scale=1., *, exposure=1., colour=COPPER):
    """One right hand double-wishbone corner. The wheel owns the rotating hub."""
    def p(dx=0., dy=0., dz=0.):
        return np.array([x,y,z])+np.array([dx,dy,dz])*scale
    def link(a,b,r,col,n=7):
        rod(m,p(*a),p(*b),r*scale,col,n)
    # Axle and CV boots. Only these parts enter the steering envelope.
    link((0,-49,0),(0,-8,0),4.9,STEEL,10)
    for start, stop, radius, col in [(-25,-21,8.4,CARBON), (-20,-18,7.7,RUBBER),
                                     (-18,-16,6.6,GRAPHITE), (-16,-11,5.8,BLACK)]:
        link((0,start,0),(0,stop,0),radius,col,8)
    link((0,-25,-7),(0,-25,9),3.5,GRAPHITE)
    for sign in [-1,1]:
        link((20*sign,-51,-9),(0,-25,-6),2.35,CARBON)
        link((17*sign,-48,12),(0,-25,7),1.9,TITANIUM)
        link((18*sign,-49,-8),(21*sign,-49,5),2.7,TITANIUM)
    # Coil-over. The centre line leans inboard so it never intersects a turned tire.
    a, b = p(-1,-26,1), p(10*exposure,-41,32)
    piston(m, a, b, 2.75*scale, colour)
    d = unit(b-a)
    u = unit(np.cross(d, X))
    v = np.cross(d,u)
    t = np.linspace(.19,.77,33)
    helix = a + t[:,None]*(b-a) + 4.1*scale*(np.cos(8*np.pi*t)[:,None]*u +
                                                np.sin(8*np.pi*t)[:,None]*v)
    tube(m,helix,.69*scale,BRASS if colour is COPPER else TITANIUM,5)
    link((10*exposure,-47,32),(10*exposure,-37,32),4.6,GRAPHITE,8)


def mudguard(m, x, y, z=34., scale=1., *, cover=CERAMIC, length=1., sweep=0.,
             open_front=False, overhang=0.):
    """Three-piece folded mud shield with independent stamped shoulder plates."""
    side = Mesh()
    d = 23*length
    ext = 36*length
    stations = [(-ext,23+sweep),(-d,36.8),(-d+4.2,39.),
                (d-4.2,39.),(d,36.8),(d+5,31.5) if open_front else (ext,23-sweep)]
    for i, ((x0,z0),(x1,z1)) in enumerate(zip(stations,stations[1:])):
        a, b = np.array([x0,0,z0]),np.array([x1,0,z1])
        br = axes(b-a,Y)
        half = np.linalg.norm(b-a)/2.
        pos = .5*(a+b)
        # Black folded return at the cut edge, painted top set back to leave a seam.
        block(side, pos+br[2]*.85, (2*half+1.35, 38.+overhang, 2.4), INK, .6, .3, br)
        if i == 2:
            poly = [(-half,-20), (half,-20), (half,13+overhang*.5),
                    (half-5,19+overhang*.5), (-half+4,19+overhang*.5),(-half,14)]
            plate(side,poly,1.8,5.0,cover,pos,br,.8,side=PEARL)
            label(side, pos+br[2]*5.17+br[1]*13, 2*half-12, 1.4, GRAPHITE, rot=br)
            for j in (-1,1):
                bolt(side, pos+j*(half-5)*br[0]+8*br[1]+5*br[2],.85,br)
        elif i in (0,4):
            block(side,pos+3*br[2],(half*2-.25,36.5+overhang,2.6),cover,
                  cut=2.3,bevel=.56,rot=br,side=ASH)
            label(side,pos+4.43*br[2]+br[1]*12,half*1.48,4.,ORANGE if i==4 else BLACK,
                  rot=br)
        else:
            block(side,pos+3*br[2],(half*2+.4,37.+overhang,2.6),GRAPHITE,.35,0.,br)
    # Low arch braces attach to the inboard face.
    for sign in (-1,1):
        rod(side,(sign*21,-34,11),(sign*22,-25,35),1.85,STEEL,6)
        rod(side,(sign*22,-26,35),(sign*22,-13,36),1.7,GRAPHITE,6)
    for p,n,c,f in side.parts:
        m.add(p*scale+[x,y,z],n,c,f)


def lamp(m, pos, width, height=5., rot="x", light=WHITE, telltale=None):
    """Recessed LED strip with a metal visor and black lens surround."""
    br=basis(rot)
    p=np.asarray(pos)
    block(m,p,(width,height,3.6),BLACK,height*.26,.62,br,trim=STEEL)
    label(m,p+br[2]*1.92,width*.89,height*.61,VOID,height*.18,br)
    w = width*.8 if telltale is None else width*.62
    label(m,p+br[2]*2.05,w,height*.31,light,height*.1,br)
    if telltale is not None:
        for side in (-1,1):
            label(m,p+br[2]*2.05+side*width*.38*br[0],width*.078,height*.37,
                  telltale,.12,br)


def sweep_head(m, p, scale=1., *, colour=CERAMIC, accent=ORANGE):
    """Fixed reduction motor. The spindle enters only the non-swept centre."""
    x,y,z=p
    motor=Mesh()
    lathe(motor,(0,0,0),[(7.3,8.6),(7.3,12.),(8.5,13.45),(12.4,14.2),
                        (12.4,19.2),(11.1,20.35),(10.6,24.5),(8.2,26.45)],
          [STEEL,BRASS,GRAPHITE,BLACK,GRAPHITE,colour,PEARL],16)
    ring(motor,(0,0,0),12.,12.8,15.6,17.,accent,n=16,bevel=0.)
    disc(motor,(0,0,26.35),6.25,1.2,INK,n=12,bevel=.28)
    disc(motor,(0,0,27.05),4.3,.64,COPPER,n=8,bevel=0.)
    for v,n,c,f in motor.parts:
        m.add(v*scale+[x,y,z],n,c,f)


def sweep_arm(m, start, p, scale=1., *, colour=CERAMIC, accent=ORANGE, hose=True):
    """A gimbal, pair of stiffeners and a clamped flexible vacuum feed."""
    x,y,z=p
    end=np.array([x-6*scale,y,z+18*scale])
    a=np.array(start)
    sweep_head(m,p,scale,colour=colour,accent=accent)
    beam(m,a,end,12*scale,6.8*scale,GRAPHITE,cut=2,bevel=.8)
    for s in (-1,1):
        b=Y*5*s*scale
        rod(m,a+b,end+b,1.9*scale,STEEL,7)
    for joint in (a,end):
        disc(m,joint,4.85*scale,17*scale,INK,'y',10,.42)
        for s in (-1,1):
            disc(m,joint+9*s*Y*scale,2.7*scale,1.25*scale,BRASS,'y',6,0.)
    if not hose:
        return
    path=bezier(a+Z*6,a+[16,0,14],end+[-12,0,20],end+Z*3,9)
    tube(m,path,3.6*scale,RUBBER,8)
    for i,colour in [(1,COPPER),(4,GRAPHITE),(7,COPPER)]:
        rod(m,path[i],path[i+1],4.2*scale,colour,8)
