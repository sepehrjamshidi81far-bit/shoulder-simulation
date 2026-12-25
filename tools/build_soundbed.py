import numpy as np, wave, subprocess, json
from scipy import signal
from pathlib import Path
SR=48000; T=117; N=SR*T
rng=np.random.default_rng(7)
t=np.arange(N)/SR
AUD=Path('/home/sepehr/Downloads/shoulder-sumilation/video/audio')

# --- dark ambient pad -------------------------------------------------------
def lfo(rate, phase=0.0, depth=0.5):
    return 1.0 - depth + depth*0.5*(1+np.sin(2*np.pi*rate*t+phase))
pad = np.zeros(N, dtype=np.float64)
for f, a, r in [(55.0,0.035,0.031),(82.41,0.024,0.043),(110.0,0.018,0.057),(164.81,0.012,0.071),(220.0,0.008,0.089)]:
    pad += a*lfo(r, f*0.13)*np.sin(2*np.pi*f*t + 0.4*np.sin(2*np.pi*0.017*t))
# filtered air
noise = rng.standard_normal(N)
b,a = signal.butter(2, [180/(SR/2), 900/(SR/2)], btype='band')
air = signal.lfilter(b,a,noise)*0.012*lfo(0.021, 1.1)
# global envelope
env = np.ones(N)
fade_in = int(2.5*SR); fade_out = int(4.0*SR)
env[:fade_in] = np.linspace(0,1,fade_in)**2
env[-fade_out:] = np.linspace(1,0,fade_out)**2
# reduce bed during busy chapters a little, but keep constant support
bed = (pad+air)*env

# --- chapter transition wooshes --------------------------------------------
def add_at(buf, start, sig):
    s=int(start*SR); e=min(N, s+len(sig))
    if s<N: buf[s:e] += sig[:e-s]
bed = bed.copy()
for i,c in enumerate([10,24,36,54,66,84,102]):
    L=int(1.35*SR); tt=np.arange(L)/SR
    center=0.85/1.35
    envw = np.exp(-((tt-center)/0.20)**2)
    n=rng.standard_normal(L)
    b1,a1=signal.butter(2,[250/(SR/2), 1900/(SR/2)],btype='band')
    wh=signal.lfilter(b1,a1,n)*envw*0.022*(0.7+0.3*((i%2)))
    add_at(bed, c-0.85, wh)

# --- sub hits ---------------------------------------------------------------
def subhit(dur=1.6, f0=64, f1=38, amp=0.11):
    L=int(dur*SR); tt=np.arange(L)/SR
    freq=f1+(f0-f1)*np.exp(-tt/0.18)
    phase=2*np.pi*np.cumsum(freq)/SR
    envt=(1-np.exp(-tt/0.015))*np.exp(-tt/0.42)
    return amp*envt*np.sin(phase)
for c in [0.2,10,24,36,41.0,54,66,84,102,114.5]:
    add_at(bed, c, subhit(1.8, 66 if c!=41 else 54, 36, 0.12 if c==41 else 0.085))

# --- heartbeat around the failure event (a few soft double thumps) ----------
for j,bt in enumerate([40.6, 41.45, 42.3]):
    add_at(bed, bt, subhit(0.45, 70, 48, 0.075))
    add_at(bed, bt+0.17, subhit(0.40, 62, 44, 0.055))

# --- gentle noise floor -----------------------------------------------------
bed += rng.standard_normal(N)*0.0015*env
bed = np.clip(bed, -1, 1)

# normalise bed peak to about -12 dBFS
bed *= 0.25/max(1e-9, np.max(np.abs(bed)))
pcm=(bed*32767).astype(np.int16)
with wave.open(str(AUD/'soundbed.wav'),'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('soundbed peak', float(np.max(np.abs(bed))))

# --- mix with narration -----------------------------------------------------
def read_wav(path):
    with wave.open(str(path),'rb') as w:
        assert w.getframerate()==SR and w.getnchannels()==1
        return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64)/32768.0
voice=read_wav(AUD/'narration_full.wav')
voice=voice[:N]
if len(voice)<N: voice=np.pad(voice,(0,N-len(voice)))
mix = voice + bed*0.75
# soft-knee limiter
mix = np.tanh(mix*1.02)/np.tanh(1.02)
mix *= 0.94/max(1e-9, np.max(np.abs(mix)))
pcm=(mix*32767).astype(np.int16)
with wave.open(str(AUD/'master_mix.wav'),'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('mix peak', float(np.max(np.abs(mix))))
