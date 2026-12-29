"""Trim, crossfade and level the original sound sources, with short UI and footfall variations."""
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt,resample_poly
base=Path(__file__).resolve().parent
out=base.parent/'Sunskim'/'SourceArt'/'Mix'
out.mkdir(exist_ok=True,parents=True)
audio={}
for file in (base/'Recordings').glob('*.wav'):
    sr,x=wavfile.read(file)
    assert sr==48000
    audio[round(len(x)/sr,1)]=x.astype('f')/32768.
def section(t,a,b):
    return audio[t][int(a*sr):int(b*sr)].copy()
def loop(src,fade):
    f=round(fade*sr)
    r=np.linspace(0,1,f)[:,None]*np.pi/2
    return np.concatenate([src[f:-f],src[-f:]*np.cos(r)+src[:f]*np.sin(r)])
def cut(x,a=.003,b=.015):
    x=x.copy()
    f,g=int(a*sr),int(b*sr)
    x[:f]*=np.linspace(0,1,f)[:,None]
    x[-g:]*=np.linspace(1,0,g)[:,None]
    return x
def filt(x,t,hz):
    return sosfilt(butter(2,hz,fs=sr,btype=t,output='sos'),x,axis=0)
def write(name,s,target=-21):
    s=s-np.mean(s,axis=0)
    s*=min(.875/np.abs(s).max(),10**(target/20)/np.sqrt(np.mean(s*s)))
    if s.shape[0]<480000:
        mid=s.mean(axis=1,keepdims=True)
        s=.48*s+.52*mid
    wavfile.write(out/(name+'.wav'),sr,np.int16(np.clip(s,-1,1)*32767))
    print(name,round(len(s)/sr,2),round(20*np.log10(np.abs(s).max()),2),round(20*np.log10(np.mean(s**2)**.5),2))
write('Starwake',loop(audio[126.],3.5),-23)
write('Motor',loop(section(6.,1.0,5.88),.41),-21)
write('Brush',loop(section(6.2,.1,5.71),.38),-22)
write('Launch',cut(section(4.1,.06,2.76),.02,.1),-22)
write('Step',cut(filt(section(6.2,3.1,3.35),'lowpass',1250),.012,.14),-22)
write('Jump',cut(filt(section(4.1,.32,.95),'highpass',370),.07,.27),-22)
write('Dust',cut(filt(section(6.2,1.51,1.62),'highpass',1850),.004,.064),-23)
c=section(5.9,.292,2.17)
write('Prize',cut(c,.007,.18),-21)
write('Tap',cut(c[:3960],.002,.031),-22)
write('OK',cut(resample_poly(c[:17400],3,4,axis=0),.002,.11),-22)
write('Error',cut(filt(resample_poly(c[12800:21700],8,5,axis=0),'lowpass',720),.005,.095),-22)
write('Scan',cut(np.concatenate((c[26700:55000][::-1],c[26700:69600])),.12,.24),-25)

from Score import build as score
score()
