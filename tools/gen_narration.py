import asyncio, subprocess, json, re, sys
from pathlib import Path
import edge_tts

ROOT = Path('/home/sepehr/Downloads/shoulder-sumilation')
OUT = ROOT / 'video' / 'audio'
OUT.mkdir(parents=True, exist_ok=True)
VOICE = 'en-US-AndrewMultilingualNeural'
DURS = {'incident':10,'load':14,'bottom':12,'failure':18,'warning':12,'anatomy':18,'fix':18,'now':15}
INIT_RATE = {'incident':0,'load':8,'bottom':8,'failure':8,'warning':8,'anatomy':13,'fix':5,'now':8}
SCRIPTS = {
 'incident': "Six muscle-ups into an endurance set, the next rep failed at the bottom. The shoulder hurt, and it didn't stop.",
 'load': "Muscle-ups demand high force and high skill. Every rep, the rotator cuff and scapular muscles centre the humeral head. Under fatigue, the big movers keep pulling, and the deep tendons and labrum take the extra shear.",
 'bottom': "At the bottom of the next rep, the cuff is tired. As you pull, the humeral head rides up and forward, narrowing the space under the acromion and pulling the long head of the biceps taut.",
 'failure': "This is that moment, slowed down. Under the acromion, the supraspinatus tendon and bursa are compressed. At the front, the long head of the biceps stretches over the humeral head, loading its labral anchor. The pain stops the rep. This is where the session should have stopped.",
 'warning': "Instead, training continued. Pull-ups kept loading the biceps tendon and labrum. Dips add extension and internal rotation, often the most irritating position. Even push-ups keep loading the cuff. Persistent pain is a warning.",
 'anatomy': "The acromion is the bony ceiling. The supraspinatus tendon and bursa pass beneath it. The long head of the biceps crosses the joint and anchors on the superior labrum. Loaded together, they fit your pain pattern. A clinician must exclude other causes.",
 'fix': "The first fix is to stop loading the painful tissue. Then build the position: blade set, a false grip, elbows driving down and back, chest to the bar before the transition. Keep it controlled. No kipping. Train muscle-ups fresh, with low repetitions.",
 'now': "Do not test it. Unload overhead pulling, dips, and presses that reproduce the pain. Arrange a sports physiotherapy or shoulder-specialist assessment. Seek urgent care for deformity, weakness, numbness, fever, chest pain, or breathlessness. This is not a diagnosis.",
}

def dur(path):
    r = subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','json',str(path)],capture_output=True,text=True)
    return float(json.loads(r.stdout)['format']['duration'])

async def render(ch, text, rate):
    for attempt in range(5):
        path = OUT / f'{ch}_{rate:+d}.mp3'
        try:
            comm = edge_tts.Communicate(text, VOICE, rate=f'{rate:+d}%')
            await comm.save(str(path))
            if path.stat().st_size > 1000:
                return path
        except Exception as e:
            print('retry', ch, rate, attempt, type(e).__name__, str(e)[:100], flush=True)
            await asyncio.sleep(2 + attempt * 2)
    raise RuntimeError(f'TTS failed for {ch} {rate}')

async def main():
    results = {}
    for ch, text in SCRIPTS.items():
        target = DURS[ch] - 0.8
        rate = INIT_RATE[ch]
        path = await render(ch, text, rate)
        d = dur(path)
        if d > target + 0.15:
            newrate = min(20, rate + int(((d / target) - 1) * 100) + 3)
            print('adjust', ch, rate, d, '->', newrate, flush=True)
            await asyncio.sleep(1.5)
            path = await render(ch, text, newrate)
            rate = newrate
            d = dur(path)
        results[ch] = {'path': str(path), 'rate': rate, 'duration': d, 'target': target}
        print(ch, rate, round(d,2), 'target', target, flush=True)
        await asyncio.sleep(1.2)
    json.dump(results, open(OUT/'narration_manifest.json','w'), indent=2)

asyncio.run(main())
