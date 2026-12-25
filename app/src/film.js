import '@fontsource-variable/inter';
import '@fontsource-variable/space-grotesk';
import '@fontsource-variable/jetbrains-mono';
import './style.css';
import { UI } from './ui.js';
import { LoadChart } from './loadChart.js';
import { CHAPTERS, TOTAL, stateAt } from './sim.js';

const ui = new UI({
  onTogglePlay() {}, onPlay() {}, onPause() {}, onCycleSpeed() {}, onToggleCamera() {},
  onSeek() {}, onStep() {}, onJumpChapter() {}, getPlaying: () => false,
  onDrawerOpen() {}, onDrawerClose() {},
});
ui.setSpeed(1);
ui.setCameraAuto(true);
ui.setPlaying(false);
document.body.classList.add('film');
const chart = new LoadChart(document.getElementById('load-chart'));
const layers = [document.getElementById('film-0'), document.getElementById('film-1')];
layers.forEach((el) => {
  el.style.opacity = '0';
});

const stillUrls = {};
for (const c of CHAPTERS) {
  for (let b = 0; b < c.beats.length; b++) {
    const key = `${c.id}_${b}`;
    stillUrls[key] = `/film/stills/${key}.jpg`;
  }
}

let currentKey = null;
let active = 0;
let layerInfo = { key: null, beatStart: 0, beatEnd: 1, direction: 1 };
const dip = document.getElementById('film-dip');

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (t) => t * t * (3 - 2 * t);

function beatBounds(chapter, beatIndex) {
  const beat = chapter.beats[beatIndex];
  const next = chapter.beats[beatIndex + 1];
  const start = chapter.start + beat.at;
  const end = next ? chapter.start + next.at : chapter.end;
  return { start, end };
}

function applyTransform(t) {
  const info = layerInfo;
  if (!info.key) return;
  const p = clamp((t - info.beatStart) / Math.max(0.01, info.beatEnd - info.beatStart));
  const eased = info.direction > 0 ? smooth(p) : 1 - smooth(p);
  let scale;
  if (info.direction > 0) scale = 1.008 + 0.027 * eased;
  else scale = 1.042 - 0.027 * eased;
  if (t > info.beatEnd) scale = info.direction > 0 ? 1.035 : 1.015;
  layers[0].style.transform = `scale(${scale.toFixed(4)})`;
}

function update(t) {
  const st = stateAt(t);
  const key = `${st.chapter.id}_${st.beatIndex}`;
  const bounds = beatBounds(st.chapter, st.beatIndex);

  if (key !== currentKey) {
    currentKey = key;
    active = 0;
    layerInfo = { key, beatStart: bounds.start, beatEnd: bounds.end, direction: st.beatIndex % 2 === 0 ? 1 : -1 };
    layers[0].src = stillUrls[key];
    layers[0].style.opacity = '1';
    layers[1].style.opacity = '0';
  }
  applyTransform(t);

  // Dip the plate to black across each beat boundary so labels never double-expose.
  const since = t - bounds.start;
  const remain = bounds.end - t;
  const fadeIn = 0.34;
  const fadeOut = 0.18;
  let dipOpacity = 0;
  if (since < fadeIn) dipOpacity = Math.max(dipOpacity, 1 - since / fadeIn);
  if (remain < fadeOut) dipOpacity = Math.max(dipOpacity, 1 - remain / fadeOut);
  dip.style.opacity = String(clamp(dipOpacity));
  layers[0].style.transformOrigin = '50% 47%';

  ui.updateExtras(st);
  ui.updateNarrative(st);
  ui.updateMetrics(st);
  ui.updateTimeline(st);
  ui.updateViewBadge(st);
  ui.updateFlashes(st);
  chart.draw(t);
}

// Preload stills (so frame capture never catches a missing image).
const preloads = Object.values(stillUrls).map((url) => new Promise((resolve) => {
  const img = new Image();
  img.onload = () => resolve(true);
  img.onerror = () => resolve(false);
  img.src = url;
}));

window.__film = {
  total: TOTAL,
  setTime(t) { update(t); },
  ready: false,
};

Promise.all(preloads).then(() => {
  chart.resize();
  update(0);
  window.__film.ready = true;
});

window.addEventListener('resize', () => chart.resize());
