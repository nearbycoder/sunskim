"""Bake the original sky panorama and tileable loess grain textures for Sunskim."""
from pathlib import Path
import numpy as np
from scipy.ndimage import map_coordinates, gaussian_filter
from PIL import Image, ImageDraw

workspace=Path(__file__).resolve().parents[1]
root=workspace/'Sunskim'/'SourceArt'
root.mkdir(exist_ok=True,parents=True)
(workspace/'QA').mkdir(exist_ok=True)
rng=np.random.default_rng(105826)
def unit(x):
    return x / np.linalg.norm(x)
def sat(a):
    return np.clip(a,0.,1.)
def sm(a,b,x):
    t=sat((x-a)/(b-a))
    return t*t*(3-2*t)
def mix(a,b,t):
    return a+(b-a)*t[...,None]
def v(*a):
    return np.array(a,dtype='f')
def noise(size,scales):
    arr=np.zeros((size,size),dtype='f')
    y,x=np.mgrid[:size,:size].astype('f')/size
    for f,k in scales:
        arr+=map_coordinates(rng.standard_normal((f,f),dtype='f'),[f*y,f*x],mode='grid-wrap',order=3)*k
    return arr/arr.std()
size=1024
n1=noise(size,[(3,1),(7,.8),(12,.4),(25,.32),(51,.24),(128,.16),(250,.1),(511,.05)])
n2=noise(size,[(5,.5),(15,.2),(37,.2),(55,.2),(95,.26),(200,.18),(510,.12)])
n3=noise(size,[(60,1),(130,.9),(450,.7),(880,.9)])
y,x=np.mgrid[:size,:size].astype('f')
small=np.zeros((size,size),dtype='f')
for i in range(1480):
    cx,cy=rng.integers(0,size,2)
    r=rng.uniform(1.6,4.2) if i<1400 else rng.uniform(4.2,12)
    ox,oy=np.mgrid[-16:17,-16:17]
    d=np.sqrt((ox/r)**2+(oy/(r*.8))**2)+.07*n3[(cx+ox)%size,(cy+oy)%size]
    small[(cx+ox)%size,(cy+oy)%size]+= (np.exp(-d*d*2.5)*.5+np.exp(-((d-.72)*3.5)**2)*.35)*np.clip((oy/r+ox/r)*1.45,-1,1)
ripples=np.sin(x/size*np.pi*32+y/size*np.pi*6.+n1*3+.4*n2)
grain=sat(.55+n1*.095+n2*.06+n3*.067+small*.57+ripples*.036)
Image.fromarray(np.uint8(np.stack((grain,sat(.5+n3*.2+small*.6),sat(.5+.17*n1)),axis=-1)*255)).save(root/'Grain.png')

# Panoramic direction is +X at image centre, +Y towards the right, +Z at the top.
W,H=8192,4096
sky=np.empty((H,W,3),dtype='uint8')
lon=(np.arange(W,dtype='f')+.5)*(np.pi*2/W)-np.pi
samp=lambda a,u,v:map_coordinates(a,[v*size,u*size],mode='grid-wrap',order=1)
P=unit(v(.97,.405,.251))
Y=unit(np.cross(v(0,0,1),P))
Z=np.cross(P,Y)
light=unit(v(-.19,-.81,.58))
S2=unit(v(-.62,-.64,-.50))
G=unit(v(.35,-.55,.79))
G2=unit(np.cross(G,P))
A=unit(np.cross(G2,G))
def dot(x,y,z,n):
    return n[0]*x+n[1]*y+n[2]*z
for row in range(0,H,128):
    lat=(.5-(row+np.arange(128,dtype='f')[:,None]+.5)/H)*np.pi
    xx=np.cos(lon)*np.cos(lat)
    yy=np.sin(lon)*np.cos(lat)
    zz=np.sin(lat)+np.zeros_like(lon)
    def proj(axis):
        return dot(xx,yy,zz,axis)
    gl=proj(G)
    u=proj(A)*.64+.15*gl
    w=proj(G2)*.71-.09*gl
    t=samp(n1,u,w)
    q=samp(n2,1.5*u+.037*t,w+.038*t)
    cascade=t*.49+q*.39+samp(n1,u*4,w*4)*.18+samp(n2,u*8,w*7)*.14
    dust=gl+.05*t+.013*q
    band=np.exp(-abs(dust)*4.3)
    mist=np.exp(-abs(gl)*1.58)
    haze=sat(.38+cascade*.32+.12*samp(n2,u*16,w*15))
    rgb=mix(v(5,7,25),v(18,35,75),mist*.6+haze*.14)
    rgb+=band[...,None]*mix(v(44,40,87),v(53,129,155),sat((proj(A)+1.0)*.6-q*.2))*(.16+haze**2)[...,None]
    pink=sat(cascade*.7-.11)*np.exp(-abs(dust-.12)*5)*(.6+.4*np.sin(u*8))
    rgb+=pink[...,None]*v(136,49,101)
    rgb+=np.exp(-((gl-.19)*3.7)**2)[...,None]*v(9,5,12)
    # Bright primary star and the remnant on the opposite horizon.
    dl=np.sqrt(np.maximum(0,2-2*proj(light)))
    rgb+=v(235,183,112)*(np.exp(-dl*4)*.34+np.exp(-dl*21)*.56+np.exp(-dl*65)*.62+sm(.025,.022,dl))[...,None]
    moon=proj(S2)
    md=np.sqrt(np.maximum(0,2-2*moon))/.111
    mr=np.sqrt(np.maximum(0,1-md*md))
    mlight=sm(-.1,.94,((xx-S2[0])/-.111)*.68+((yy-S2[1])/.111)*.69+mr*.28)
    alb=samp(n1,xx*2+zz,yy*3+zz)
    rgb=mix(rgb,(v(34,34,65)+mlight[...,None]*v(79,172,165))*(1.+.09*alb)[...,None]+(1.-mr)[...,None]**4*v(49,93,103),sm(1.004,.996,md))
    # Oblique silicate ring system with gaps, eclipses, a blue night terminator and pearly atmosphere.
    f=proj(P)
    px=proj(Y)/np.maximum(.15,f)/.217
    py=proj(Z)/np.maximum(.15,f)/.217
    a=px*.945+py*.327
    b=py*.945-px*.327
    d=np.sqrt(a*a+b*b)
    valid=sm(.55,.6,f)
    sr=np.sqrt(np.maximum(0,1.-d*d))
    rr=np.sqrt(a*a+(b/.241)**2)
    edge=sm(1.18,1.22,rr)*sm(2.34,2.31,rr)*valid
    stripe=.56+.10*np.sin(rr*85)+.035*np.sin(rr*210)+.09*np.sin(rr*31)+.08*np.sin(rr*440)
    density=(stripe+.12*sm(1.4,1.7,rr)) * (1-.92*sm(1.808,1.815,rr)*sm(1.89,1.88,rr)) * (1-.8*sm(2.12,2.13,rr)*sm(2.22,2.21,rr))
    rings=mix(v(105,92,139),v(255,198,145),sat(.86-.2*a+.2*np.sin(rr*8)))
    rings+=sm(.015,.002,abs(rr-1.37))[...,None]*v(50,52,18)
    rings*=1-.54*(sm(.1,.42,a)*sm(.9,.75,(b/.241+.48*a)**2))[...,None]
    rgb+=np.exp(-np.maximum(d-1,0)*5.2)[...,None]*v(43,27,35)*valid[...,None]
    rgb=mix(rgb,rings,edge*density*(b>0))
    # Cloud belts are continuous around the planet, with fine shear vortices.
    h=b*.971+sr*.241
    uu=a*.35+.18*sr
    wt=h*.8
    n=samp(n1,uu*.65,wt-.08*uu)
    nB=samp(n2,uu+.01*n,wt*2+.1*n)
    ht=h+.026*n+.012*nB
    sw=samp(n1,.23*uu,ht*2.52)+.26*samp(n2,uu*.7+.1*n,ht*3.2)
    ridges=.55+.16*sw+.13*np.sin(ht*13)+.045*np.sin(ht*56)+.055*np.cos(ht*127)
    color=mix(v(188,68,73),v(255,187,108),sat(1.36*ridges))
    color=mix(color,v(255,235,187),sat((ridges-.56)*2.15))
    storm=np.sqrt(((a+.34)*1.2)**2+((ht+.29)*3.9)**2)
    color=mix(color,v(253,115,60),.6*np.exp(-((storm-.128)*21)**2))
    lambert=(-a*.66+b*.62+sr*.38)
    day=sm(-.31,.55,lambert)
    color=mix(v(47,26,76)+sat(ridges)[...,None]*v(28,15,31),color,day)
    color+=np.exp(-((lambert-.05)*4.8)**2)[...,None]*v(31,5,6)
    color*=1.-.30*sm(-.26,-.23,b)[...,None]*sm(-.18,-.20,b)[...,None]*day[...,None]
    color+=((1-sr)**3.2)[...,None]*mix(v(73,84,137),v(136,124,81),day)
    rgb=mix(rgb,color,sm(1.003,.998,d)*valid)
    rgb+=np.exp(-abs(d-1.)*65)[...,None]*v(66,55,36)*valid[...,None]
    rgb=mix(rgb,rings,edge*sat(density*1.24)*(b<=0))
    sky[row:row+128]=np.clip(rgb+rng.normal(0,.6,(128,W,1)),0,255).astype('uint8')
# Stars are sparse point sources above a fine dust field. Use a vector distribution uniform on the sphere.
for i in range(22000):
    th,lat=rng.uniform(-np.pi,np.pi),np.arcsin(rng.uniform(-1.,1.))
    direction=v(np.cos(th)*np.cos(lat),np.sin(th)*np.cos(lat),np.sin(lat))
    if np.dot(direction,P)>.973 or np.dot(direction,S2)>.993: continue
    x=int((.5+th/(np.pi*2))*W)
    y=int((.5-lat/np.pi)*H)
    t=rng.random()**6
    r=1+int(t*2.5)
    if i%73==0: r=12
    if min(y,H-y,x,W-x)<=r: continue
    dy,dx=np.mgrid[-r:r+1,-r:r+1]
    l=(dx*np.cos(lat))**2+dy**2
    spec=rng.choice([[196.,217.,255.],[255.,236.,198.],[252.,247.,255.]])
    mag=(.23+.9*t)*np.exp(-l/(.45+t*1.48))
    if r>3: mag+=np.exp(-l/26.)*.16+np.exp(-l/4.)*.71+np.exp(-np.minimum(dx**2,dy**2)*1.5-l/42.)*.28
    win=sky[y-r:y+r+1,x-r:x+r+1]
    win[:]=np.minimum(win+spec*mag[...,None],255)
out=Image.fromarray(sky)
out.save(root/'Firmament.png',compress_level=3)
out.crop((2832,1260,5352,2678)).resize((1260,709),Image.Resampling.LANCZOS).save(workspace/'QA'/'Sky.png')
print('Wrote',out.size)
