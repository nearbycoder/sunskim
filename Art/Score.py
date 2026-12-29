"""Prepare the additional original instrumental pieces for the two game mixes."""
from pathlib import Path
import subprocess

import numpy as np
from scipy.io import wavfile

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT/'Sunskim'/'SourceArt'/'Mix'
SOURCE = ROOT/'Art'/'Recordings'
# Select musical tails rather than storing long stretches of near-silence.
TRIMS = {'Driftglass': (1.5, 134), 'Railglow': (0, 151), 'Umbra': (4, 142)}

def build():
    OUT.mkdir(parents=True, exist_ok=True)
    for key, (start, end) in TRIMS.items():
        raw = subprocess.check_output(['ffmpeg', '-nostdin', '-v', 'error',
            '-i', str(SOURCE/(key+'.flac')), '-f', 'f32le', '-ar', '48000', '-ac', '2', '-'])
        samples = np.frombuffer(raw, dtype='<f4').reshape((-1, 2))[round(start*48000):round(end*48000)].copy()
        assert len(samples) == round((end-start)*48000)
        samples -= np.mean(samples, axis=0, dtype=np.float64)
        samples[:48000] *= np.sin(np.linspace(0, np.pi/2, 48000)[:, None])**2
        samples[-192000:] *= np.cos(np.linspace(0, np.pi/2, 192000)[:, None])**2
        # Leave ample headroom for brush, motor and interface sounds.
        gain = min(.82/np.max(np.abs(samples)), .061/np.sqrt(np.mean(samples**2)))
        samples *= gain
        wavfile.write(OUT/(key+'.wav'), 48000, np.int16(np.clip(samples, -1, 1)*32767))
        print(key, len(samples)/48000, 's', round(20*np.log10(np.max(np.abs(samples))), 2),
              'dB peak', round(10*np.log10(np.mean(samples**2)), 2), 'dB RMS')

if __name__ == '__main__':
    build()
