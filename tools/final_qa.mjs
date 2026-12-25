import { chromium } from 'playwright-core';
const browser = await chromium.launch({ executablePath:'/usr/bin/google-chrome', headless:true, args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport:{width:1200,height:760}, deviceScaleFactor:1 });
const errors=[]; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if(m.type()==='error' && !m.text().includes('favicon')) errors.push(m.text().slice(0,200)); });
await page.goto('http://127.0.0.1:4173/', { waitUntil:'networkidle', timeout: 60000 });
await page.waitForFunction(() => window.__sim && window.__sim.ui, { timeout: 30000 });
await page.waitForTimeout(1500);
const info = await page.evaluate(() => ({ title: document.title, hasSim: !!window.__sim, hasFilmCapture: !!window.__capture, loaderGone: !document.querySelector('#loading'), narrative: document.querySelector('#chapter-title')?.textContent, chartCanvas: !!document.querySelector('#load-chart'), railChapters: document.querySelectorAll('.rail-chapter').length }));
console.log('app', JSON.stringify(info), 'errors', errors);
// controls test
await page.click('#btn-clinical'); await page.waitForTimeout(150);
const drawer = await page.evaluate(() => ({ open: document.querySelector('#drawer').classList.contains('open'), title: document.querySelector('#drawer-title').textContent, textLen: document.querySelector('#drawer-body').innerText.length }));
console.log('drawer', JSON.stringify(drawer));
await page.click('#btn-drawer-close');
await page.evaluate(() => window.__sim.setTime(41.2)); await page.waitForTimeout(300);
console.log('seek', await page.evaluate(() => ({ chapter: document.querySelector('#chapter-title').textContent, time: window.__sim.time, labels: document.querySelectorAll('.anno-label').length, playing: window.__sim.playing })));
// film page
const p2 = await browser.newPage({ viewport:{width:1920,height:1080}, deviceScaleFactor:1 });
const errs2=[]; p2.on('pageerror', e => errs2.push(e.message));
await p2.goto('http://127.0.0.1:4173/film.html?capture=1', { waitUntil:'networkidle' });
await p2.waitForFunction(() => window.__film?.ready, { timeout: 30000 });
console.log('film', await p2.evaluate(() => ({ stills: document.querySelectorAll('.film-layer').length, hasChart: !!document.querySelector('#load-chart'), transportDisplay: getComputedStyle(document.querySelector('.transport')).display })), 'errors', errs2);
await browser.close();
