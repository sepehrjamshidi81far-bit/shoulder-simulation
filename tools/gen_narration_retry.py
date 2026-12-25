import asyncio, subprocess, json, sys
from pathlib import Path
import edge_tts
OUT = Path('/home/sepehr/Downloads/shoulder-sumilation/video/audio')
VOICE = 'en-US-AndrewMultilingualNeural'
DURS = {'incident':10,'load':14,'bottom':12,'failure':18,'warning':12,'anatomy':18,'fix':18,'now':15}
JOBS = {
 'load': ("Muscle-ups demand high force and high skill. Every rep, the rotator cuff and scapular muscles centre the humeral head. Under fatigue, the big movers keep pulling, and the deep tendons and labrum take the shear.", 12, 13.2),
 'warning': ("Instead, training continued. Pull-ups loaded the biceps and labrum. Dips add extension and internal rotation. Push-ups kept loading the cuff. Persistent pain is a warning.", 10, 11.2),
 'anatomy': ("The acromion is the bony ceiling. The supraspinatus tendon and bursa pass beneath it. The long head of the biceps crosses the joint and anchors on the superior labrum. Loaded together, they fit your pain pattern. A clinician must exclude other causes.", 8, 17.2),
 'now': ("Do not test it. Unload overhead pulling, dips, and presses that hurt. Arrange a sports physiotherapy assessment. Seek urgent care for deformity, weakness, numbness, fever, chest pain, or breathlessness. This is not a diagnosis.", 16, 14.2),
}
def dur(path):
    r = subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','json',str(path)],capture_output=True,text=True)
    return float(json.loads(r.stdout)['format']['duration'])
async def render(ch, text, rate, tag='v2'):
    for attempt in range(6):
        path = OUT / f'{ch}_{tag}_{rate:+d}.mp3'
        try:
            comm = edge_tts.Communicate(text, VOICE, rate=f'{rate:+d}%')
            await comm.save(str(path))
            if path.stat().st_size > 1000: return path
        except Exception as e:
            print('retry', ch, rate, attempt, type(e).__name__, str(e)[:90], flush=True)
            await asyncio.sleep(2 + attempt * 2)
    raise RuntimeError('failed')
async def main():
    out = {}
    for ch, (text, rate, target) in JOBS.items():
        path = await render(ch, text, rate)
        d = dur(path)
        if d > target + 0.1:
            nr = min(22, rate + int(((d / target) - 1) * 100) + 3)
            print('adjust', ch, rate, round(d,2), '->', nr, flush=True)
            await asyncio.sleep(1.5)
            path = await render(ch, text, nr)
            rate = nr; d = dur(path)
        out[ch] = {'path': str(path), 'rate': rate, 'duration': d}
        print(ch, rate, round(d,2), flush=True)
        await asyncio.sleep(1.2)
    json.dump(out, open(OUT/'retry_manifest.json','w'), indent=2)
asyncio.run(main())
