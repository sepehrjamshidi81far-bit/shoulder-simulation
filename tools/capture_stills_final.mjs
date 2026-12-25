import { chromium } from 'playwright-core';
import { mkdirSync, writeFileSync } from 'fs';
const SHOTS = [
  ['incident',0,2.0], ['incident',1,7.0],
  ['load',0,2.8], ['load',1,6.8], ['load',2,11.0],
  ['bottom',0,2.5], ['bottom',1,8.0], ['bottom',2,10.5],
  ['failure',0,1.0], ['failure',1,4.6], ['failure',2,8.8], ['failure',3,12.5], ['failure',4,15.8],
  ['warning',0,1.5], ['warning',1,5.8], ['warning',2,9.5],
  ['anatomy',0,2.0], ['anatomy',1,6.5], ['anatomy',2,11.0], ['anatomy',3,15.5],
  ['fix',0,2.0], ['fix',1,6.5], ['fix',2,11.0], ['fix',3,15.5],
  ['now',0,2.0], ['now',1,6.5], ['now',2,11.0],
];
mkdirSync('video/stills_final', { recursive: true });
const browser = await chromium.launch({ executablePath:'/usr/bin/google-chrome', headless:true, args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const page = await browser.newPage({ viewport:{width:1920,height:1080}, deviceScaleFactor:1 });
page.on('console', m => { if(m.type()==='error') console.log('[console]', m.text().slice(0,500)); });
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.goto('http://127.0.0.1:4173/?capture=1&stills=1', { waitUntil:'networkidle', timeout: 60000 });
await page.waitForFunction(() => window.__capture && window.__sim, { timeout: 30000 });
await page.waitForTimeout(1000);
const chapterStarts = await page.evaluate(() => Object.fromEntries(window.__sim.CHAPTERS.map(c => [c.id, c.start])));
const meta = [];
for (const [ch, beat, local] of SHOTS) {
  const t = chapterStarts[ch] + local;
  await page.evaluate((t) => window.__capture.setTime(t), t);
  await page.waitForTimeout(850);
  const path = `video/stills_final/${ch}_${beat}.jpg`;
  await page.screenshot({ path, type:'jpeg', quality: 94 });
  meta.push({ chapter: ch, beat, local, t, path });
  console.log('still', ch, beat, local);
}
writeFileSync('video/stills_final/manifest.json', JSON.stringify(meta, null, 2));
await browser.close();
