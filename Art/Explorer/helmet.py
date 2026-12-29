"""Five-piece pressure shell with a vertex-tinted amber bubble shield."""
from fittings import *

def rim(q, x, ry, rz, center, wrap=0., taper=0.):
    s,t = q.T
    return np.column_stack((x+wrap*(1.25*t-4.1*s*s), ry*s*(1+taper*t), center+rz*t))

def lens(s,t,raise_by=0):
    s,t = np.broadcast_arrays(s,t)
    rho2 = (abs(s)**2.56+abs(t)**2.56)**(2/2.56)
    x = 16.5 + 18.3*np.sqrt(np.maximum(.0,1-rho2)) + 1.25*t-4.1*s*s
    return np.stack((x+raise_by,31.15*s*(1+t*.043),136.6+20.35*t),axis=-1)

def reflection(q):
    s,t=q.T
    # Warm horizon, low umber ground and a brighter arcing zenith.
    v=t+.14*s*s-.045*s
    stops=np.array([[-1.2, 72,29,38],[-.78,131,47,25],[-.62,179,67,20],
        [-.42,124,41,23],[-.21,64,24,34],[-.13,79,31,26],[-.035,250,125,24],
        [.17,255,175,42],[.42,255,211,90],[.69,244,140,29],[.92,132,48,22],[1.3,66,30,39]])
    c=np.array([np.interp(v,stops[:,0],col) for col in stops.T[1:]]).T
    edge = np.maximum(0.,(abs(s)**2.56+abs(t)**2.56-.75)/.25)
    c *= (1-.32*edge[:,None])*(1-.18*s[:,None]**2)
    return np.column_stack((c,np.full(len(q),19)))

def glint(m,a,b,h,w,angle,col):
    # A rounded, smoothly tapered patch follows the lens curvature.
    with m.at():
        t=np.linspace(0,1,17)
        s=a+(b-a)*t
        v=h+angle*(s-(a+b)*.5)-.29*s*s
        taper=np.maximum(.04,np.sin(pi*t))**.36*w
        m.surface([lens(s,v-taper,.17),lens(s,v+taper,.17)],col,wrap=False)

def helmet():
    m=Mesh("helmet")
    q=circle(48,2.56)
    shell=[(-32.6,7.0,6.0,134.3), (-32.05,12,10,134.3), (-29.8,19.5,16,134.2),
           (-26.2,25.7,20.8,134.),(-21.4,30.1,24.9,134.),(-15.4,33.35,27.5,134.),
           (-8.6,35.1,29.,134.),(-2.0,35.9,29.75,134.1), (5.1,35.75,29.18,134.2,.18,.012),
           (10.3,35.15,27.83,134.5,.52,.023), (14.8,34.4,25.9,135.1,.89,.034),
           (16.65,33.75,24.15,135.65,1,.043), (16.94,33.3,23.55,135.85,1,.043),
           (16.4,32.8,23.1,135.95,1,.043)]
    m.surface([rim(q,*a) for a in shell],CREAM,caps=True)
    # Flattened offset rescue stripe follows the crown over to the nape.
    for l,r,c in [(-.42,-.225,ORANGE),(-.195,-.16,ORANGE)]:
        s=np.linspace(l,r,5)
        for sign in (1,-1):
            stations=shell[1:-1] if sign==1 else shell[1:7]
            strip=[]
            for i,a in enumerate(stations):
                t=(1-abs(s)**2.56)**(1/2.56)*sign
                p=rim(np.column_stack((s,t)),*a)
                p[:,2]+=.102*sign
                p[:,0]+=.12*(min(1.,i/4)-1.)+.13*max(0,i-7)
                strip.append(p)
            m.surface(strip,c,wrap=False,flip=sign>0)
    # Steps at the edge of the face opening protect the glass and take an
    # inset anodized pinstripe. Each layer wraps back around both temples.
    gasket=[(15.9,33.2,23.5,135.96),(17.1,33.18,23.43,135.96),
            (18.17,32.74,22.98,136.15),(18.93,31.92,22.17,136.36),
            (19.02,31.44,21.45,136.55),(18.59,30.98,20.94,136.58),
            (17.5,30.79,20.26,136.6)]
    m.surface([rim(q,*a,1,.043) for a in gasket],
              [SEAL,NAVY,MID,NAVY,BLACK,SEAL,BLACK])
    m.surface([rim(q,18.98,31.97,22.26,136.36,1,.043),
               rim(q,19.15,31.81,22.01,136.41,1,.043),
               rim(q,19.12,31.73,21.86,136.46,1,.043)],GOLD)
    # Densify latitude lines around the reflected horizon. Horizontal runs
    # keep the highlights smooth even when only vertex colours are present.
    u=np.sin(np.linspace(-1.539,1.539,37))
    stations=np.array([-.9995,-.987,-.959,-.91,-.844,-.77,-.69,-.61,-.53,-.45,
        -.37,-.31,-.26,-.21,-.17,-.13,-.09,-.055,-.02,.038,.118,.21,.31,.41,
        .51,.605,.686,.763,.831,.888,.934,.968,.989,.9995])
    pts,cols=[],[]
    for t in stations:
        patch=np.column_stack((u*(1-abs(t)**2.56)**(1/2.56),np.full(len(u),t)))
        pts.append(lens(*patch.T))
        cols.append(reflection(patch))
    m.surface(pts,cols,wrap=False)
    glint(m,-.76,-.19,.695,.05,.02,paint("FFF4CD",152))
    glint(m,-.79,-.53,.565,.016,.01,paint("FFDE8B",115))
    glint(m,.41,.72,.725,.029,.05,paint("FFF4CB",115))
    glint(m,.54,.82,-.32,.013,-.14,paint("EB8936",85))
    for s,t,r in [(-.098,.72,.042),(.755,.42,.027)]:
        c=paint("FFF6CC",157)
        q2=circle(12)
        p=np.array([lens(s+q2[:,0]*k*r,t+q2[:,1]*k*r*1.48,.19) for k in (1,.2)])
        m.surface(p,c,caps=(False,True))
    for side in [-1,1]:
        with m.at(matrix=np.diag([1,side,1])):
            # Hinged headset, indexed orange rim and safety illuminator.
            with m.at((-1.,33.35,132.9),Y,X):
                m.loft([(-2.5,12.9,14.55),(-.25,13.2,14.6),(1.,12.9,14.2),(2.,12.2,13.7)],SEAL,28,2.45,caps=(False,True))
                m.disc((0,0,2.37),Z,(11.75,13.25),2.6,ORANGE,.8,28,power=2.45)
                m.disc((0,0,3.65),Z,10.24,1.8,NAVY,.6,28)
                m.disc((0,0,4.72),Z,9.43,1.55,CREAM,.57,28)
                m.disc((0,0,5.55),Z,6.78,.73,CERAMIC,.3,24)
                m.disc((0,0,5.99),Z,5.85,.83,MID,.3,24)
                m.torus((0,0,6.44),Z,4.79,.32,TEAL,24,6)
                m.disc((0,0,6.61),Z,3.93,.6,NAVY,.2,24)
                m.disc((0,0,6.98),Z,2.44,.45,MINT,.15,20)
                bolt_circle(m,(0,0,5.5),Z,8.21,4,.60,STEEL,45)
                for i in range(3):
                    m.box((-.88+i*.88,11.72,3.66),(.41,1.85,.28),EMBER,.16,.06,1)
            # Under-ear latch and the high-contrast heel of its gasket.
            with m.at((9.3,29.7,116.6),(.3,.85,-.43),X):
                m.box(O,(11,6.2,2.8),NAVY,2.2,.73,3)
                m.box((.64,0,1.38),(7.35,4.8,1.36),CREAM,1.3,.45,2)
                for j in range(3):
                    m.box((j*1.54-.87,0,2.07),(.78,2.92,.22),MID,.31,.07,2)
    # A replaceable rear shell, service groove and segmented locator lamp.
    m.turned((-28.,0,134.15),-X,[(0,22.85,19.05),(1.13,22.8,18.93),(1.53,22.43,18.66),
              (1.92,21.9,18.3)],CERAMIC,36,2.55,caps=(False,True))
    m.turned((-28.,0,134.15),-X,[(1.71,22.,18.28),(2.32,21.35,17.75),(3.66,18.46,15.05),
              (4.67,15.,11.2),(5.4,8.5,6.)],CREAM,36,2.55,caps=(False,True))
    with m.at((-33.,0,134.),-X,-Y):
        m.box((0,0,.05),(22.,9.5,2.4),CERAMIC,3.3,.7,3)
        m.box((0,.4,1.08),(19.7,6.6,1.42),NAVY,2.65,.52,3)
        for j in range(3):
            m.box(((j-1)*5.5,.6,1.86),(4.58,2.7,.6),MINT if j!=1 else ICE,.88,.18,3)
        m.box((0,-5.55,-.41),(8.65,1.65,1.83),ORANGE,.66,.31,2)
        for s in (-1,1): stud(m,(s*9.1,-2.8,1.07),Z,.51,STEEL)
    # A small radio stalk breaks the silhouette without increasing total height.
    with m.at((-10.7,34.4,134.9),(-.18,.17,1)):
        m.disc((0,0,2.5),Z,2.28,6.52,NAVY,.51,12)
        m.disc((0,0,6.),Z,1.73,2.2,ORANGE,.28,12)
        m.disc((0,0,11.4),Z,.74,10.8,STEEL,.14,10)
        m.disc((0,0,17.6),Z,1.37,3.1,NAVY,.4,12)
        m.disc((0,0,19.4),Z,1.15,1.8,MINT,.43,12)
    return m

if __name__=="__main__":
    helmet().save()
