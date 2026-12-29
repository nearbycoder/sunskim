"""Reusable fittings and the expedition's raised sunrise insignia."""
from kit import *

def stud(m,p,axis,r=.46,c=ALLOY,*,slot=False,phase=0.):
    m.turned(p,axis,[(-.38*r,r),(.08*r,r),(.35*r,.76*r)],c,8,caps=(False,True),phase=phase)
    if slot:
        with m.at(p,axis):
            with m.at(matrix=rot(Z,32)):
                m.box([0,0,.35*r],[r*1.08,.27*r,.08*r],SEAL,.1*r,0.,1,caps=(False,True))

def bolt_circle(m,p,axis,rad,n,r=.36,c=ALLOY,phase=0.):
    with m.at(p,axis):
        for i in range(n):
            a = tau*i/n + radians(phase)
            stud(m,[rad*cos(a),rad*sin(a),0],Z,r,c,phase=a)

def badge(m,p,axis,size,accent=ORANGE,base=NAVY,*,u=None):
    """Horizon, rising disc and three rays. +Y is up on a badge."""
    with m.at(p,axis,u):
        s=size/10.
        a=np.linspace(0,pi,14)
        q=np.stack((2.8*np.cos(a),2.8*np.sin(a)+.06),axis=1)
        m.surface([np.column_stack((q,np.full(len(q),z)))*s for z in [-.06,.17]],accent,caps=True)
        for y,w in [(-.5,8.4),(-1.65,5.5)]:
            m.box(V(0,y,.03)*s,V(w,.68,.26)*s,base,.32*s,.07*s,2,caps=(False,True))
        for angle in [-57,0,57]:
            with m.at(matrix=rot(Z,angle)):
                m.box(V(0,4.,.06)*s,V(.74,1.42,.29)*s,accent,.31*s,.08*s,2,caps=(False,True))

def beacon(m,p,axis,r=1.,tint=MINT):
    m.disc(p,axis,r,.37*r,SEAL,.06*r,12,caps=(False,True))
    m.disc(np.array(p)+axis*.22*r,axis,r*.72,.28*r,tint,.1*r,12,caps=(False,True))

def meter(m,p,axis,w,h,*,u=None,light=MINT,count=4,lit=3):
    with m.at(p,axis,u):
        m.box([0,0,0],[w,h,.52],SEAL,h*.34,.14,3,caps=(False,True))
        spacing = (w-h*.48)/count
        for i in range(count):
            m.box([(i-(count-1)/2)*spacing,0,.27],[spacing*.69,h*.54,.16],
                  light if i<lit else STEEL,min(h*.08,spacing*.18),.04,1,caps=(False,True))

def quilt(m,a,b,r0,r1,*,segments=8,folds=3,base=OLIVE,crest=None,depth=.065):
    """Bias-cut insulated sleeve. Stitch channels converge along diagonals."""
    if crest is None: crest=shade(base,1.28)
    with m.at(a,np.array(b)-a):
        length = np.linalg.norm(np.array(b)-a)
        mrows = folds*4+1
        n = segments*4
        z = np.linspace(0,1,mrows)[:,None]
        angle = tau*np.arange(n)/n
        x = np.cos(angle*segments/2+z*folds*pi)
        y = np.cos(angle*segments/2-z*folds*pi)
        puff = np.abs(x*y)**.6
        r = (r0*(1-z)+r1*z)*(1+depth*(puff-.33)+.018*np.sin(pi*z))
        p = np.stack((r*np.cos(angle),r*np.sin(angle),np.broadcast_to(length*z,r.shape)),axis=-1)
        c = np.array(base)+(np.array(crest)-base)*puff[:,:,None]
        m.surface(p,c)
