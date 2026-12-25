import '@fontsource-variable/inter';
import '@fontsource-variable/space-grotesk';
import '@fontsource-variable/jetbrains-mono';
import * as THREE from 'three';
import { Stage } from './stage.js';
import { loadRig, loadBar } from './model.js';
import { OverlayAnatomy } from './anatomy.js';
import { buildAllClips, applyClipPose, applyChinUpFrame } from './muscleUp.js';
import { stateAt, resolveCamera, TOTAL, CHAPTERS, stressAt } from './sim.js';
import { Annotations } from './annotations.js';
import { LoadChart } from './loadChart.js';
import { UI } from './ui.js';
import { patchCellsByDeep } from './patches.js';
import './style.css';

const params = new URLSearchParams(location.search);
const captureMode = params.has('capture');
if (params.has('stills')) document.body.classList.add('stills');

const stage = new Stage(document.getElementById('stage'));
stage.onUserOrbit = () => {
  if (!autoCamera) return;
  autoCamera = false;
  ui?.setCameraAuto(false);
};

let model;
let bar;
let overlay;
let clips;
let ui;
let chart;
let barParts = {};
let gymFog;
let autoCamera = true;
let playing = !captureMode;
let speed = 1;
let currentTime = 0;
let ended = false;
let lastNow = performance.now();
let drawerWasPlaying = false;
let modeKey = '';
let envKey = '';
let shakeTarget = new THREE.Vector3();
const green = new THREE.Color('#62e3b0');
const annotations = new Annotations(document.getElementById('annotations'));

const GHOST_MUSCLES = ['supraspinatus_r', 'infraspinatus_r', 'teres_minor_r', 'subscapularis_r', 'biceps_brachii_long_r', 'biceps_brachii_short_r'];
const KEEP_BONES = ['scapula_r', 'humerus_r', 'clavicle_r'];

function resolveTarget(name) {
  if (!overlay) return null;
  switch (name) {
    case 'joint': return overlay.getAnchor('labrumCenter');
    case 'bicepsMid': return overlay.getTendonPoint('biceps', 0.38);
    case 'bicepsGroove': return overlay.getAnchor('bicepsGroove');
    case 'bicepsAnchor': return overlay.getAnchor('bicepsAnchor');
    case 'supraspinatus': return overlay.getTendonPoint('supraspinatus', 0.48);
    case 'subacromial': return overlay.getAnchor('subacromial');
    case 'humeralHead': return overlay.getAnchor('humeralHead');
    case 'acromion': return overlay.getAnchor('acromion');
    default: {
      const a = overlay.anchors[name];
      return a ? overlay.getAnchor(name) : null;
    }
  }
}

function configureBar(mode) {
  const show = mode !== 'none';
  bar.visible = show;
  if (!show) return;
  const full = mode === 'full';
  for (const name of ['post_r', 'post_l', 'collar_r', 'collar_l']) {
    const part = bar.getObjectByName(name);
    if (part) part.visible = full;
  }
  const rail = bar.getObjectByName('bar');
  if (rail) rail.visible = true;
}

function configureEnvironment(st) {
  const spec = st.env === 'specimen';
  stage.env.floor.visible = !spec;
  stage.env.grid.visible = !spec;
  stage.env.halo.visible = !spec;
  stage.env.halo2.visible = !spec;
  stage.env.shafts.forEach((s) => (s.visible = !spec));
  stage.scene.fog = spec ? null : gymFog;
  stage.scene.environmentIntensity = spec ? 0.06 : 0.045;
  stage.anatomyLight.intensity = spec ? 0.55 : 0.0;
  configureBar(st.bar);
}

function configureMedia(st) {
  const specKey = st.specimen ? 'specimen' : 'full';
  if (modeKey !== specKey) {
    modeKey = specKey;
    const cells = model.cells;
    cells.clearHidden();
    cells.clearGhost();
    cells.clearAccent();
    cells.clearStress();
    if (st.specimen) {
      for (let c = 0; c < 512; c++) cells.setHidden(c, true);
      for (const id of KEEP_BONES) {
        const c = cells.byName.get(id);
        if (c !== undefined) cells.setHidden(c, false);
      }
      for (const id of GHOST_MUSCLES) {
        const c = cells.byName.get(id);
        if (c !== undefined) {
          cells.setHidden(c, false);
          cells.setGhost(c, 1);
        }
      }
      for (const [key, { mesh }] of Object.entries(model.veils)) mesh.visible = key === 'muscles';
      const uniforms = model.veils.muscles.material.userData.uniforms;
      uniforms.uVeilTint.value.set('#ff7a66');
      uniforms.uTintMix.value = 0.27;
      uniforms.uVeilOpacity.value = 0.27;
      overlay.setParts({
        arch: true, pulley: true, anchorBead: true, labrum: true, bursa: true,
        bicepsTendon: true, supraspinatusTendon: true,
      });
    } else {
      for (const { mesh } of Object.values(model.veils)) mesh.visible = false;
      overlay.setParts({
        arch: false, pulley: false, anchorBead: false, labrum: false, bursa: false,
        bicepsTendon: false, supraspinatusTendon: false,
      });
    }
    model.palette.reset();
  }
}

function applyPose(st) {
  const p = st.pose;
  if (!p) return;
  if (p.clip === 'fail') applyClipPose(model, clips.fail, p.time);
  else if (p.clip === 'faultRound') applyClipPose(model, clips.faultRound, p.time);
  else if (p.clip === 'correctRound') applyClipPose(model, clips.correctRound, p.time);
  else if (p.clip === 'fault') applyClipPose(model, clips.fault, p.time);
  else if (p.clip === 'correct') applyClipPose(model, clips.correct, p.time);
  else if (p.clip === 'chinUp') applyChinUpFrame(model, clips.chinUp, p.time);
}

function applyOverlayStress(st) {
  const s = st.stress;
  overlay.setStress('biceps', s.biceps);
  overlay.setStress('supraspinatus', s.supraspinatus);
  overlay.setStress('labrum', s.labrum);
  overlay.setStress('bursa', Math.min(1, 0.04 + s.supraspinatus * 0.92 + s.labrum * 0.08));
}

function applyCellStress(st) {
  const cells = model.cells;
  cells.clearStress();
  cells.clearAccent();
  const s = st.stress;
  const spec = st.specimen;
  const accent = st.chapter.id === 'fix' ? 0.18 : 0;
  const paint = (id, value) => {
    const c = cells.byName.get(id);
    if (c === undefined) return;
    cells.setStress(c, value);
    if (accent) cells.setAccent(c, green, accent);
    for (const p of patchCellsByDeep.get(id) || []) {
      cells.setStress(p, value);
      if (accent) cells.setAccent(p, green, accent);
    }
  };
  paint('supraspinatus_r', s.supraspinatus * (spec ? 0.92 : 0.62));
  paint('biceps_brachii_long_r', s.biceps * (spec ? 1.0 : 0.62));
  for (const id of ['infraspinatus_r', 'teres_minor_r', 'subscapularis_r']) {
    paint(id, s.cuff * (spec ? 0.5 : 0.42));
  }
}

function setupCamera(st) {
  let jointPos = overlay.getAnchor('labrumCenter');
  let jointOffset = new THREE.Vector3(0, 0.006, 0);
  const bodyPos = new THREE.Vector3().setFromMatrixPosition(model.boneByName.get('spine_05').matrixWorld);
  if (autoCamera) {
    const cam = resolveCamera(st, {
      THREE,
      jointPos,
      jointOffset,
      bodyPos,
      anchor: resolveTarget,
    });
    if (cam) {
      if (Math.abs(stage.camera.fov - cam.fov) > 0.01) {
        stage.camera.fov = cam.fov;
        stage.camera.updateProjectionMatrix();
      }
      stage.camera.position.copy(cam.pos);
      stage.controls.target.copy(cam.target);
      shakeTarget.copy(cam.target);
      stage.camera.lookAt(cam.target);
      stage.controls.update();
      if (cam.shake > 0.001) {
        const amp = 0.0065 * cam.shake;
        stage.camera.position.x += Math.sin(st.t * 73.1) * amp;
        stage.camera.position.y += Math.cos(st.t * 61.7) * amp * 0.9;
        stage.camera.position.z += Math.sin(st.t * 57.3) * amp * 0.6;
        stage.camera.lookAt(shakeTarget);
      }
    }
  } else {
    stage.controls.update();
  }
}

function applyTimelineState(t, opts = {}) {
  const st = stateAt(t);
  configureMedia(st);
  const ekey = `${st.env}|${st.bar}`;
  if (envKey !== ekey) {
    envKey = ekey;
    configureEnvironment(st);
  }
  applyPose(st);
  applyOverlayStress(st);
  overlay.update(t);
  applyCellStress(st);
  if (opts.snap && autoCamera) {
    // The camera is a pure function of state, so there is nothing to ease for capture/seek.
  }
  setupCamera(st);

  const labelSig = JSON.stringify([
    st.labels.map((l) => [l.id, l.tone, l.text, l.sub, l.side, l.dy]),
    st.arrows.map((a) => [a.id, a.from, a.dx, a.dy, a.tone]),
  ]);
  annotations.setScene(st.labels, st.arrows, labelSig);
  annotations.update(stage.camera, ui.currentSafeArea());

  ui.updateExtras(st);
  ui.updateNarrative(st);
  ui.updateMetrics(st);
  ui.updateTimeline(st);
  ui.updateViewBadge(st);
  ui.updateFlashes(st);
  chart?.draw(t);
  stage.render(t, false);
  return st;
}

function setTime(t, opts = {}) {
  currentTime = Math.max(0, Math.min(TOTAL, t));
  ended = currentTime >= TOTAL - 0.001;
  applyTimelineState(currentTime, opts);
  if (ended && playing) {
    playing = false;
    ui.setPlaying(false, true);
  }
}

function requestSeek(t) {
  const wasEnded = ended;
  setTime(t, { snap: true });
  if (wasEnded && t < TOTAL - 0.01) {
    ended = false;
    ui.setPlaying(playing, false);
  }
}

function buildUI() {
  return new UI({
    onTogglePlay: () => {
      if (ended) {
        setTime(0, { snap: true });
        ended = false;
        playing = true;
        lastNow = performance.now();
        ui.setPlaying(true, false);
        return;
      }
      playing = !playing;
      lastNow = performance.now();
      ui.setPlaying(playing, ended);
    },
    onPlay: () => {
      if (playing) return;
      if (ended) {
        setTime(0, { snap: true });
        ended = false;
      }
      playing = true;
      lastNow = performance.now();
      ui.setPlaying(true, false);
    },
    onPause: () => {
      if (!playing) return;
      playing = false;
      ui.setPlaying(false, ended);
    },
    onCycleSpeed: () => {
      const order = [1, 0.5, 0.25];
      speed = order[(order.indexOf(speed) + 1) % order.length];
      ui.setSpeed(speed);
    },
    onToggleCamera: () => {
      autoCamera = !autoCamera;
      ui.setCameraAuto(autoCamera);
      if (autoCamera) {
        setTime(currentTime, { snap: true });
      }
    },
    onSeek: (t) => requestSeek(t),
    onStep: (delta) => {
      const st = stateAt(Math.max(0, Math.min(TOTAL - 0.01, currentTime + delta)));
      requestSeek(Math.max(0, Math.min(TOTAL - 0.01, currentTime + delta)));
    },
    onJumpChapter: (id) => {
      const c = CHAPTERS.find((x) => x.id === id);
      if (!c) return;
      setTime(c.start + 0.01, { snap: true });
      ended = false;
      if (!playing) {
        playing = true;
        lastNow = performance.now();
        ui.setPlaying(true, false);
      }
    },
    getPlaying: () => playing,
    onDrawerOpen: () => {
      drawerWasPlaying = playing;
      if (playing) {
        playing = false;
        ui.setPlaying(false, ended);
      }
    },
    onDrawerClose: () => {
      if (drawerWasPlaying && !ended) {
        playing = true;
        lastNow = performance.now();
        ui.setPlaying(true, false);
      }
    },
  });
}

async function boot() {
  const [rig, barScene] = await Promise.all([loadRig(), loadBar()]);
  model = rig;
  bar = barScene;
  gymFog = stage.scene.fog;
  stage.scene.add(model.scene);
  stage.scene.add(bar);
  bar.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  overlay = new OverlayAnatomy(model);
  clips = buildAllClips(model.rig, model.meta);
  clips.chinUp = await fetch('/models/clip_chin_up.json').then((r) => r.json());
  annotations.setResolver(resolveTarget);
  ui = buildUI();
  chart = new LoadChart(document.getElementById('load-chart'));
  annotations.setResolver(resolveTarget);

  ui.setSpeed(speed);
  ui.setCameraAuto(autoCamera);
  ui.setPlaying(playing, ended);
  stage.controls.enabled = true;

  const onResize = () => {
    stage.resize();
    chart?.resize();
  };
  window.addEventListener('resize', onResize);
  if (document.fonts?.ready) document.fonts.ready.then(() => chart?.resize());

  // initial frame
  applyTimelineState(0, { snap: true });
  chart.resize();
  ui.els.loading?.classList.add('hidden');
  setTimeout(() => ui.els.loading?.remove(), 900);

  window.__sim = {
    stage, model, overlay, clips, ui, chart, annotations,
    setTime, get time() { return currentTime; },
    get playing() { return playing; },
    TOTAL, CHAPTERS, stateAt, stressAt,
    captureMode,
  };
  if (captureMode) {
    window.__capture = {
      total: TOTAL,
      chapters: CHAPTERS.map((c) => ({ id: c.id, title: c.title, start: c.start, dur: c.dur, beats: c.beats.map((b) => ({ at: b.at, title: b.title })) })),
      setTime(t) {
        playing = false;
        ended = false;
        currentTime = Math.max(0, Math.min(TOTAL, t));
        applyTimelineState(currentTime, { snap: true });
      },
      setCameraAuto(v) { autoCamera = !!v; ui.setCameraAuto(autoCamera); },
    };
  } else {
    window.__capture = {
      total: TOTAL,
      setTime(t) {
        setTime(t, { snap: true });
      },
    };
  }

  const loop = (now) => {
    const dt = Math.min(0.1, (now - lastNow) / 1000);
    lastNow = now;
    if (playing && !ui.drawerOpen) {
      currentTime += dt * speed;
      if (currentTime >= TOTAL) {
        currentTime = TOTAL;
        ended = true;
        playing = false;
        ui.setPlaying(false, true);
      }
    }
    applyTimelineState(currentTime);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

boot().catch((err) => {
  console.error(err);
  const loading = document.getElementById('loading');
  if (loading) {
    const text = loading.querySelector('.load-text');
    if (text) text.textContent = 'Could not load the reconstruction: ' + err.message;
  }
});
