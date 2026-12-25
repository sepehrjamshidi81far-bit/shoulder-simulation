import { chromium } from 'playwright-core';
import { mkdirSync, rmSync, readdirSync, existsSync } from 'fs';
const FPS = 24, TOTAL = 117;
const out = 'video/frames';
if (existsSync(out)) { for (const f of readdirSync(out)) rmSync(`${out}/${f}`); }
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath:'/usr/bin/google-chrome', headless:true, args:['--no-sandbox','--disable-dev-shm-usage'] });
const page = await browser.newPage({ viewport:{width:1920,height:1080}, deviceScaleFactor:1 });
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.goto('http://127.0.0.1:4173/film.html?capture=1', { waitUntil:'networkidle' });
await page.waitForFunction(() => window.__film?.ready, { timeout: 30000 });
const n = Math.ceil(TOTAL * FPS);
const start = Date.now();
for (let i = 0; i < n; i++) {
  const t = i / FPS;
  await page.evaluate((t) => window.__film.setTime(t), t);
  await page.screenshot({ path: `${out}/${String(i).padStart(5,'0')}.jpg`, type:'jpeg', quality:90 });
  if (i % 240 === 0) console.log('frame', i, 'of', n, 'elapsed', Math.round((Date.now()-start)/1000) + 's', 't=' + t.toFixed(2));
}
console.log('done', n, 'frames in', Math.round((Date.now()-start)/1000), 's');
await browser.close();
