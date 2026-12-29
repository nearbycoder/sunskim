"""Seamless packed dust albedo, elevation and cavity texture for SUNSKIM."""
from pathlib import Path
import numpy as np
from scipy.ndimage import gaussian_filter
from PIL import Image

def generate(dest):
    width = 1024
    rng = np.random.default_rng(80138)
    def noise(sigma):
        f = gaussian_filter(rng.standard_normal((width,width)).astype('f'), sigma, mode='wrap')
        return (f-f.mean())/max(1e-5,f.std())
    coarse, medium, fine, powder, grit = [noise(s) for s in (42,11,3.5,1.15,.35)]
    bed = .51+.073*coarse+.056*medium+.039*fine+.03*powder+.021*grit
    h = .48+.049*medium+.036*fine+.021*powder+.015*grit
    pores = .65+.032*medium+.027*fine+.024*powder+.033*grit
    # Wind ripples warped in two dimensions. Frequencies are whole cycles.
    y,x = np.mgrid[0:width,0:width]
    trough = np.sin((17*x+34*y)*np.pi*2/width+coarse*1.78+medium*.36)
    bed += trough*.025
    h += trough*.048
    for k in range(5100):
        size = .63 + (rng.random()**6)*7.25
        if k<28: size += rng.random()*20
        u,v = rng.integers(0,width,2)
        span = int(np.ceil(size*1.6))
        y,x = np.mgrid[-span:span+1,-span:span+1]
        xx,yy=(u+x)%width,(v+y)%width
        angle=rng.random()*np.pi
        a=np.cos(angle)*x+np.sin(angle)*y
        b=(np.cos(angle)*y-np.sin(angle)*x)*rng.uniform(.85,1.46)
        r = np.sqrt(a*a+b*b)/size
        if k<1650:
            # Shallow pits with raised ragged lips.
            shadow = np.maximum(0.,1.-r*r)**2
            rim = np.exp(-((r-.91)*5)**2)
            h[yy,xx]+=rim*.10-shadow*.17
            bed[yy,xx]+=rim*.046-shadow*.055
            pores[yy,xx]-=shadow*.128
        else:
            # Small gravel and bright feldspar grains in the dust.
            bump = np.maximum(0.,1.-r**3)**.72
            h[yy,xx]+=bump*rng.uniform(.12,.34)
            pores[yy,xx]-=.21*np.exp(-((r-.95)*4.)**2)
            bed[yy,xx]+=bump*rng.uniform(-.16,.16)
    data=np.uint8(np.clip(np.stack([bed,h,pores],axis=-1),0,1)*255+.5)
    Image.fromarray(data).save(dest,quality=95,method=6)
    print('Regolith',width,dest.stat().st_size,'bytes')

if __name__=='__main__':
    generate(Path(__file__).resolve().parents[1]/'docs/play/assets/grain.webp')
