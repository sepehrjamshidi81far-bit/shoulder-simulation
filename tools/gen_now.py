import asyncio, subprocess
from pathlib import Path
import edge_tts
OUT = Path('/home/sepehr/Downloads/shoulder-sumilation/video/audio')
TEXT = "Do not test it. Unload pulling, dips, and presses that reproduce pain. Arrange a sports physiotherapy assessment. Seek urgent care for deformity, weakness, numbness, fever, chest pain, or breathlessness."
async def main():
    for attempt in range(8):
        try:
            c = edge_tts.Communicate(TEXT, 'en-US-AndrewMultilingualNeural', rate='+16%')
            path = OUT / 'now_v3_+16.mp3'
            await c.save(str(path))
            if path.stat().st_size > 1000:
                r = subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(path)], capture_output=True, text=True)
                print('ok', r.stdout.strip()); return
        except Exception as e:
            print('retry', attempt, type(e).__name__, str(e)[:100], flush=True)
            await asyncio.sleep(2 + attempt * 2)
asyncio.run(main())
