import { CHAPTERS, TOTAL, stressAt } from './sim.js';

const fmt = (t) => {
  const s = Math.max(0, Math.floor(t));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

const iconPullup = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h18"/><circle cx="12" cy="9" r="1.6"/><path d="M10.4 10.2 8.5 5.2M13.6 10.2l1.9-5"/><path d="M12 10.7v5.1m0 0-1.8 5M12 15.8l1.8 5"/></svg>`;
const iconDip = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3v18M19 3v18M3 7h6M15 7h6"/><circle cx="12" cy="8" r="1.4"/><path d="M12 9.4v5.2m0 0-1.4 5M12 14.6l1.4 5"/><path d="M10.2 11.4 8.5 9M13.8 11.4l1.7-2.4"/></svg>`;
const iconPushup = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M2 19h20"/><circle cx="5.5" cy="13.7" r="1.3"/><path d="M7 14h10l3.5 4.2"/><path d="M9 14l-1 4.5M15 14l2.5 4.5"/></svg>`;

const CLINICAL_HTML = `
  <p>I can’t examine your shoulder, so this is a biomechanical reconstruction and general education — not a diagnosis. What you describe is a common pattern, and the exam is what separates the possibilities.</p>
  <h3>Most likely pattern</h3>
  <div class="tag-row">
    <span class="tag">Long-head biceps tendon</span>
    <span class="tag">Superior labrum (biceps anchor)</span>
    <span class="tag">Supraspinatus + subacromial bursa</span>
    <span class="tag">Fatigued rotator cuff</span>
  </div>
  <p>Pain at the bottom of a muscle-up — deep and anterior, triggered by pulling from a dead hang and strong enough to stop the rep — fits overload of the <strong>long-head biceps tendon and/or its labral anchor</strong>, with <strong>subacromial compression of the supraspinatus tendon and bursa</strong> as the linked mechanism. Fatigue of the cuff and scapular stabilisers is what makes that position poorly controlled.</p>
  <p>Other possibilities a clinician will consider: a pectoralis major strain, AC joint sprain, a rotator-cuff tear, biceps pulley instability, or anterior shoulder instability.</p>
  <h3>What likely went wrong</h3>
  <ul>
    <li>High-volume muscle-ups and endurance work: a high-force, high-skill movement repeated into fatigue.</li>
    <li>Attempting another rep from a dead hang after the stabilisers were already tired.</li>
    <li>Continuing through pain with pull-ups, parallel dips and push-ups instead of unloading the irritated tissue.</li>
    <li>Possibly kipping or pulling with a shrugged, internally rotated shoulder — this adds shear at the bottom. Your exact form may differ; the model uses a common risk pattern.</li>
  </ul>
  <div class="callout">
    <h3>Red flags — seek urgent care</h3>
    <ul>
      <li>A fall or blow with a “pop”, visible deformity, or severe swelling/bruising.</li>
      <li>Inability to lift the arm, or the arm feels unstable or “dead”.</li>
      <li>Numbness, tingling or new weakness in the arm or hand.</li>
      <li>Severe pain at rest, fever, chest pain, or breathlessness.</li>
    </ul>
  </div>
  <h3>What to do now</h3>
  <div class="dos-donts">
    <div class="do">
      <h4>Do</h4>
      <ul>
        <li>Unload overhead pulling, dips and presses that reproduce the pain.</li>
        <li>Keep gentle pain-free motion of the elbow, wrist and the rest of the body.</li>
        <li>Use ice for 10–15 minutes only if it comforts you.</li>
        <li>Arrange an assessment with a sports physiotherapist or shoulder specialist.</li>
      </ul>
    </div>
    <div class="dont">
      <h4>Don’t</h4>
      <ul>
        <li>Don’t re-test the painful muscle-up “to see if it still hurts”.</li>
        <li>Don’t stretch into pain or force the overhead range.</li>
        <li>Don’t train through a sharp pain or new weakness.</li>
        <li>Don’t rush back to muscle-ups for endurance.</li>
      </ul>
    </div>
  </div>
  <h3>Getting back to training</h3>
  <p>Return is guided by symptoms and function, not by a calendar: pain-free daily activities first, then pain-free scapular and cuff work, then rows and controlled pull-downs, then assisted or low-repetition pull-ups. Muscle-ups come last — fresh, with low repetitions, a set shoulder blade, a false grip, elbows driving down and back, chest to the bar before the transition, and no kipping. Stop if pain returns. A physiotherapist can progress this safely for you.</p>
  <h3>About this reconstruction</h3>
  <p>The movement is a fitted muscle-up animation; the load curves and structural stresses are an illustrative model built from your description, not a recording or a measurement. Values are shown as a 0–100 index to explain a mechanism, not to quantify your injury.</p>
  <div class="credit">
    Anatomy: human-muscle-rig © 2026 Robin Neubauer, licensed under CC BY 4.0 (creativecommons.org/licenses/by/4.0). Adapted from BodyParts3D, © The Database Center for Life Science, licensed under CC Attribution 4.0 International (dbarchive.biosciencedbc.jp/en/bodyparts3d/). Used under those licences; load visualisation, annotations and narrative are original to this project.
  </div>
`;

const ABOUT_HTML = `
  <p>This is an interactive anatomical reconstruction of a shoulder injury that happened on the muscle-up bar. It combines a rigged, anatomically detailed 3D body, a fitted muscle-up animation, and an illustrative load model to show how a fatigued shoulder can fail at the bottom of a rep.</p>
  <h3>What is real</h3>
  <ul>
    <li>The 3D anatomy: muscles, bones and connective tissue meshes from the open human-muscle-rig project (built from BodyParts3D).</li>
    <li>The movement: a fitted muscle-up, with a failed-attempt variant used at the incident.</li>
    <li>The described history: muscle-ups for endurance, pain at the bottom of the next rep, and continued pull-ups, dips and push-ups.</li>
  </ul>
  <h3>What is modelled</h3>
  <ul>
    <li>The exact joint angles of your rep are not known; the “as performed” pattern is a common high-risk fatigue pattern, not a motion capture of you.</li>
    <li>Tissue stress, pain signal, the “snap” and the intensity of each structure are illustrative. They are not measured forces, EMG, imaging or clinical data.</li>
    <li>The deep shoulder anatomy is enhanced with simplified, anatomically placed tendon, labrum, bursa and ligament geometry for legibility.</li>
  </ul>
  <h3>Important</h3>
  <div class="callout"><p>This tool cannot diagnose a shoulder injury. If you have pain that is severe, persistent, or accompanied by weakness, numbness, deformity or systemic symptoms, seek professional care. The “Clinical read” panel lists red flags and next steps.</p></div>
  <h3>Credits & licence</h3>
  <p><strong>human-muscle-rig</strong> © 2026 Robin Neubauer — assets licensed CC BY 4.0 (creativecommons.org/licenses/by/4.0), code MIT. Adapted from <strong>BodyParts3D</strong>, © The Database Center for Life Science — CC Attribution 4.0 International (dbarchive.biosciencedbc.jp/en/bodyparts3d/).</p>
  <div class="credit">
    Release used: human-muscle-rig 1.1.1 (male). The muscle-up key poses are adapted from the project's muscle-up fixture; the fictional narrative, annotations, interface and load model were created for this simulation. Fonts: Space Grotesk, Inter and JetBrains Mono (SIL OFL). Rendering: three.js (MIT).
  </div>
`;

const DEFAULT_BEAT_DOTS = 3;

export class UI {
  constructor(handlers) {
    this.handlers = handlers;
    this.els = {};
    const ids = [
      'loading', 'topbar', 'narrative', 'chapter-num', 'chapter-total', 'chapter-kicker', 'chapter-title', 'chapter-body',
      'chapter-points', 'beat-dots', 'beat-caption', 'metrics', 'load-chart', 'exercise-extra', 'view-badge', 'view-badge-text',
      'rail', 'btn-play', 'icon-play', 'icon-pause', 'time-current', 'time-total', 'btn-speed', 'btn-camera', 'btn-clinical',
      'btn-anatomy-jump', 'btn-about', 'drawer', 'drawer-backdrop', 'btn-drawer-close', 'drawer-kicker', 'drawer-title',
      'drawer-body', 'pain-vignette', 'cut-flash', 'pain-flash', 'burn',
    ];
    for (const id of ids) {
      if (id === 'burn') continue;
      this.els[id] = document.getElementById(id);
    }
    this.els.timeTotal = document.getElementById('time-total');
    this.els.timeCurrent = document.getElementById('time-current');
    this.els.chapterTotal = document.getElementById('chapter-total');
    this.els.exerciseExtra = document.getElementById('exercise-extra');
    this.els.timeTotal.textContent = fmt(TOTAL);
    this.els.chapterTotal.textContent = String(CHAPTERS.length).padStart(2, '0');
    this.railBlocks = [];
    this.beatButtons = [];
    this.currentChapter = null;
    this.currentBeat = -1;
    this.extraChapter = null;
    this.exerciseRefs = [];
    this._buildRail();
    this._bind();
    this.drawerOpen = false;
    document.body.classList.toggle('capture', new URLSearchParams(location.search).has('capture'));
  }

  _buildRail() {
    this.els.rail.innerHTML = '';
    this.railBlocks = (this.railBlocks || []);
    for (const c of CHAPTERS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'rail-chapter';
      btn.style.flex = `${c.dur} 1 0%`;
      btn.title = `${c.num} — ${c.title} (${Math.round(c.dur)}s)`;
      btn.innerHTML = `<span class="rail-fill"></span><span class="rail-num">${c.num}</span><span class="rail-name">${c.short}</span>`;
      this.els.rail.appendChild(btn);
      this.railBlocks.push({ el: btn, fill: btn.querySelector('.rail-fill'), chapter: c });
    }
  }

  _bind() {
    const E = this.els;
    E['btn-play'].addEventListener('click', () => this.handlers.onTogglePlay?.());
    E['btn-speed'].addEventListener('click', () => this.handlers.onCycleSpeed?.());
    E['btn-camera'].addEventListener('click', () => this.handlers.onToggleCamera?.());
    E['btn-anatomy-jump'].addEventListener('click', () => this.handlers.onJumpChapter?.('anatomy'));
    E['btn-clinical'].addEventListener('click', () => this.openDrawer('clinical'));
    E['btn-about'].addEventListener('click', () => this.openDrawer('about'));
    E['btn-drawer-close'].addEventListener('click', () => this.closeDrawer());
    E['drawer-backdrop'].addEventListener('click', () => this.closeDrawer());
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this.closeDrawer();
      const ae = document.activeElement;
      const tag = ae?.tagName || '';
      const typing = /INPUT|TEXTAREA|SELECT/.test(tag);
      if (e.key === ' ' && !typing && tag !== 'BUTTON' && !this.drawerOpen) {
        e.preventDefault();
        this.handlers.onTogglePlay?.();
      }
      if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !typing && tag !== 'BUTTON' && ae?.id !== 'rail' && !this.drawerOpen) {
        this.handlers.onStep?.(e.key === 'ArrowRight' ? 1 : -1);
      }
    });

    const rail = E.rail;
    rail.tabIndex = 0;
    rail.setAttribute('role', 'slider');
    rail.setAttribute('aria-label', 'Timeline');
    rail.setAttribute('aria-valuemin', '0');
    rail.setAttribute('aria-valuemax', String(TOTAL));
    let drag = null;
    const seekX = (clientX) => {
      const rect = rail.getBoundingClientRect();
      const u = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      this.handlers.onSeek?.(u * TOTAL);
    };
    rail.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      rail.setPointerCapture?.(e.pointerId);
      drag = { wasPlaying: this.handlers.getPlaying?.() ?? true };
      if (drag.wasPlaying) this.handlers.onPause?.();
      seekX(e.clientX);
      rail.focus();
    });
    rail.addEventListener('pointermove', (e) => {
      if (!drag) return;
      seekX(e.clientX);
    });
    const end = (e) => {
      if (!drag) return;
      const wasPlaying = drag.wasPlaying;
      drag = null;
      if (wasPlaying) this.handlers.onPlay?.();
    };
    rail.addEventListener('pointerup', end);
    rail.addEventListener('pointercancel', end);
    rail.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        this.handlers.onStep?.(e.key === 'ArrowRight' ? 2 : -2);
      }
      if (e.key === 'Home') { e.preventDefault(); this.handlers.onSeek?.(0); }
      if (e.key === 'End') { e.preventDefault(); this.handlers.onSeek?.(TOTAL - 0.01); }
    });
  }

  setLoadingDone() {
    this.els.loading?.classList.add('hidden');
    setTimeout(() => this.els.loading?.remove(), 800);
  }

  setPlaying(playing, ended = false) {
    this.els['icon-play'].style.display = playing ? 'none' : 'block';
    this.els['icon-pause'].style.display = playing ? 'block' : 'none';
    this.els['btn-play'].setAttribute('aria-label', playing ? 'Pause' : ended ? 'Replay' : 'Play');
    document.body.classList.toggle('playing', playing);
  }

  setSpeed(speed) {
    this.els['btn-speed'].textContent = `${speed}×`;
  }

  setCameraAuto(auto) {
    const btn = this.els['btn-camera'];
    btn.classList.toggle('camera-on', auto);
    btn.querySelector('span').textContent = auto ? 'Auto camera' : 'Free orbit';
  }

  setHandlers(handlers) { this.handlers = { ...this.handlers, ...handlers }; }

  updateTimeline(state) {
    const E = this.els;
    E['time-current'].textContent = fmt(state.t);
    E.rail?.setAttribute('aria-valuenow', state.t.toFixed(1));
    for (const b of this.railBlocks) {
      const c = b.chapter;
      const active = c.id === state.chapter.id;
      const done = state.t >= c.end - 0.001;
      b.el.classList.toggle('active', active);
      b.el.classList.toggle('done', done && !active);
      b.fill.style.width = active ? `${Math.max(2, Math.min(100, state.progress * 100))}%` : '';
    }
  }

  updateNarrative(state) {
    const { chapter, beat, beatIndex } = state;
    const signature = `${chapter.id}|${beatIndex}`;
    if (signature !== this._narrativeSignature) {
      this._narrativeSignature = signature;
      this.currentChapter = chapter.id;
      this.currentBeat = beatIndex;
      const E = this.els;
      E['chapter-num'].textContent = chapter.num;
      E['chapter-kicker'].textContent = chapter.kicker;
      E['chapter-title'].textContent = beat.title;
      E['chapter-body'].textContent = beat.body;
      E['chapter-points'].innerHTML = beat.points.map((p) => `<li>${p}</li>`).join('');
      E['beat-caption'].textContent = `${chapter.num} · BEAT ${beatIndex + 1} / ${chapter.beats.length}`;
      if (this._beatChapterId !== chapter.id) {
        this._beatChapterId = chapter.id;
        E['beat-dots'].innerHTML = '';
        this.beatButtons = chapter.beats.map((b, i) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'beat-dot';
          btn.title = b.title;
          btn.addEventListener('click', () => this.handlers.onSeek?.(chapter.start + b.at));
          E['beat-dots'].appendChild(btn);
          return btn;
        });
      }
      this.beatButtons.forEach((btn, i) => {
        btn.classList.toggle('active', i === beatIndex);
        btn.classList.toggle('done', i < beatIndex);
      });
      const narr = E.narrative;
      narr.classList.remove('swap');
      void narr.offsetWidth;
      narr.classList.add('swap');
    }
  }

  updateMetrics(state) {
    const s = state.stress;
    for (const el of this.els.metrics.querySelectorAll('.metric')) {
      const key = el.dataset.key;
      const v = Math.round((s[key] ?? 0) * 100);
      el.querySelector('[data-val]').textContent = `${v}`;
      el.querySelector('.bar i').style.width = `${Math.max(2, s[key] * 100)}%`;
    }
    const active = {
      supraspinatus: s.supraspinatus > 0.56,
      biceps: s.biceps > 0.56,
      labrum: s.labrum > 0.56,
      bursa: s.supraspinatus > 0.6,
      cuff: s.cuff > 0.72,
    };
    for (const chip of this.els.metrics.querySelectorAll('.chip')) {
      chip.classList.toggle('active', !!active[chip.dataset.structure]);
    }
    if (this.els.exerciseExtra) {
      if (this.currentExercise === 'warning') {
        const vals = [0.88, 0.91, 0.76];
        for (const c of this.els.exerciseExtra.querySelectorAll('[data-ex-bar]')) {
          const i = Number(c.dataset.exBar);
          c.style.width = `${Math.round(vals[i] * (0.88 + s.pain * 0.1) * 100)}%`;
        }
      }
    }
  }

  updateExtras(state) {
    const el = this.els.exerciseExtra;
    if (!el) return;
    const chapterId = state.chapter.id;
    if (this.extraChapter === chapterId) return;
    this.extraChapter = chapterId;
    this.currentExercise = null;
    el.innerHTML = '';
    if (chapterId === 'warning') {
      this.currentExercise = 'warning';
      el.innerHTML = `
        <div class="ex-title">Load continued · exercises added</div>
        ${[['Pull-ups', 'more pulling', iconPullup], ['Parallel dips', 'extension + internal rotation', iconDip], ['Push-ups', 'ongoing cuff load', iconPushup]]
          .map(([name, sub, icon], i) => `
            <div class="ex-card">
              <div class="ex-icon">${icon}</div>
              <div class="ex-main">
                <div class="ex-name"><span>${name}</span><span>${sub}</span></div>
                <div class="ex-bar"><i data-ex-bar="${i}" style="width:${[88, 91, 76][i]}%"></i></div>
              </div>
            </div>`).join('')}
      `;
    } else if (chapterId === 'fix') {
      el.innerHTML = `
        <div class="ex-title">Protected pattern · modelled peak load</div>
        <div class="ex-compare">
          <div class="big">${this._peak('fix')}<span> / 100</span></div>
          <div class="old">${this._peak('failure')} as performed</div>
        </div>
        <div class="ex-caption">Shoulder blade set, false grip, elbows down and back, chest to bar, controlled transition, no kipping.</div>
        <div class="fix-chip-list">
          <span class="fix-chip">Blade set</span><span class="fix-chip">False grip</span><span class="fix-chip">Elbows down</span><span class="fix-chip">Chest to bar</span><span class="fix-chip">No kipping</span><span class="fix-chip">Low reps</span>
        </div>
      `;
    } else if (chapterId === 'now') {
      el.innerHTML = `
        <div class="ex-title">If any of these are present</div>
        <div class="fix-chip-list" style="gap:7px">
          <span class="fix-chip" style="border-color:rgba(255,95,119,.35);background:rgba(255,95,119,.07);color:#ffd1d8">Deformity / “pop”</span>
          <span class="fix-chip" style="border-color:rgba(255,95,119,.35);background:rgba(255,95,119,.07);color:#ffd1d8">Can’t lift arm</span>
          <span class="fix-chip" style="border-color:rgba(255,95,119,.35);background:rgba(255,95,119,.07);color:#ffd1d8">Numbness / weakness</span>
          <span class="fix-chip" style="border-color:rgba(255,95,119,.35);background:rgba(255,95,119,.07);color:#ffd1d8">Chest pain / fever</span>
        </div>
        <div class="ex-caption">Seek urgent care. Otherwise arrange a sports physiotherapy or shoulder-specialist assessment.</div>
      `;
    }
  }

  _peak(chapterId) {
    const c = CHAPTERS.find((x) => x.id === chapterId);
    if (!c) return 0;
    let max = 0;
    for (let i = 0; i <= 100; i++) {
      const s = stressAt(c.start + (i / 100) * c.dur);
      max = Math.max(max, s.supraspinatus, s.biceps, s.labrum, s.cuff);
    }
    return Math.round(max * 100);
  }

  updateViewBadge(state) {
    let text = 'EXTERNAL VIEW · MODELLED';
    if (state.specimen) {
      if (state.chapter.id === 'failure') text = 'DEEP VIEW · SLOW MOTION';
      else if (state.chapter.id === 'anatomy') text = 'DEEP VIEW · ANATOMY';
      else if (state.chapter.id === 'warning') text = 'DEEP VIEW · ONGOING LOAD';
      else text = 'DEEP VIEW · SPECIMEN';
    } else if (state.chapter.id === 'bottom') text = 'EXTERNAL VIEW · FINAL REP';
    else if (state.chapter.id === 'fix') text = 'EXTERNAL VIEW · PROTECTED PATTERN';
    else if (state.chapter.id === 'now') text = 'EXTERNAL VIEW · REVIEW';
    if (text !== this._viewText) {
      this._viewText = text;
      this.els['view-badge-text'].textContent = text;
    }
  }

  updateFlashes(state) {
    const s = state.stress;
    this.els['pain-vignette'].style.opacity = String(Math.max(0, Math.min(0.4, s.pain * 0.28)));
    this.els['cut-flash'].style.opacity = String(Math.max(0, Math.min(1, state.cutFlash * 0.45)));
    this.els['pain-flash'].style.opacity = String(Math.max(0, Math.min(1, state.painFlash * 0.24)));
  }

  openDrawer(kind) {
    const isClinical = kind !== 'about';
    this.els['drawer-kicker'].textContent = isClinical ? 'CLINICAL READ' : 'ABOUT THIS SIMULATION';
    this.els['drawer-title'].textContent = isClinical ? 'What this might be' : 'How this was built';
    this.els['drawer-body'].innerHTML = isClinical ? CLINICAL_HTML : ABOUT_HTML;
    this.els.drawer.classList.add('open');
    this.els['drawer-backdrop'].classList.add('open');
    this.els.drawer.setAttribute('aria-hidden', 'false');
    this.drawerOpen = true;
    this.handlers.onDrawerOpen?.(kind);
  }

  closeDrawer() {
    if (!this.drawerOpen) return;
    this.els.drawer.classList.remove('open');
    this.els['drawer-backdrop'].classList.remove('open');
    this.els.drawer.setAttribute('aria-hidden', 'true');
    this.drawerOpen = false;
    this.handlers.onDrawerClose?.();
  }

  currentSafeArea() {
    const W = window.innerWidth;
    const H = window.innerHeight;
    const top = 96;
    const footer = document.getElementById('controls')?.getBoundingClientRect().top ?? H - 130;
    const bottom = Math.max(top + 100, footer - 18);
    let left = 24;
    let right = W - 24;
    const n = this.els.narrative?.getBoundingClientRect();
    const m = this.els.metrics?.getBoundingClientRect();
    if (n && n.width > 0 && W > 1000) left = n.right + 22;
    if (m && m.width > 0 && W > 1000) right = m.left - 22;
    return { left, right, top, bottom };
  }
}
