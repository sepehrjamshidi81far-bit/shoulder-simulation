import subprocess, numpy as np, wave, json
from pathlib import Path
ROOT = Path('/home/sepehr/Downloads/shoulder-sumilation')
AUD = ROOT / 'video' / 'audio'
SR = 48000
TOTAL = 117
SEGS = [
 ('incident', 0, 'incident_+0.mp3'),
 ('load', 10, 'load_v2_+16.mp3'),
 ('bottom', 24, 'bottom_+8.mp3'),
 ('failure', 36, 'failure_+12.mp3'),
 ('warning', 54, 'warning_v2_+10.mp3'),
 ('anatomy', 66, 'anatomy_v2_+8.mp3'),
 ('fix', 84, 'fix_+5.mp3'),
 ('now', 102, 'now_v3_+16.mp3'),
]
def decode(path):
    raw = subprocess.run(['ffmpeg','-v','error','-i',str(path),'-f','s16le','-acodec','pcm_s16le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
track = np.zeros(SR*TOTAL, dtype=np.float32)
info=[]
for name,start,file in SEGS:
    x = decode(AUD/file)
    # gentle fade at boundaries to avoid clicks
    f = int(0.02*SR)
    if len(x) > f*2:
        x[:f] *= np.linspace(0,1,f)
        x[-f:] *= np.linspace(1,0,f)
    begin = int((start + 0.25)*SR)
    end = min(len(track), begin + len(x))
    track[begin:end] += x[:end-begin]
    info.append({'chapter':name,'start':start+0.25,'dur':len(x)/SR})
    print(name, round(start+0.25,2), '+', round(len(x)/SR,2), '=', round(start+0.25+len(x)/SR,2))
# soft limiter / normalize to -3 dBFS peak
peak = np.max(np.abs(track))
if peak > 0:
    track *= min(1.0, 0.9/peak)
pcm = (np.clip(track, -1, 1) * 32767).astype(np.int16)
with wave.open(str(AUD/'narration_full.wav'), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
json.dump(info, open(AUD/'narration_timing.json','w'), indent=2)
print('wrote', AUD/'narration_full.wav')
