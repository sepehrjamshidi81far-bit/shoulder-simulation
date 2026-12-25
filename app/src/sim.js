// The incident reconstruction timeline. All load values are illustrative (0–1), not measurements.

export const CHAPTERS = [
  {
    id: 'incident',
    num: '01',
    kicker: 'CASE 01 · RIGHT SHOULDER',
    title: 'The incident',
    short: 'Incident',
    dur: 10,
    env: 'gym',
    beats: [
      {
        at: 0,
        title: 'The incident',
        body: 'A muscle-up session pushed into endurance. On the next rep, from a dead hang, the right shoulder stopped cooperating — and the pain did not go away.',
        points: ['Muscle-up + endurance volume', 'Pain at the bottom of the next rep', 'Continued: pull-ups, dips, push-ups'],
      },
      {
        at: 5,
        title: 'One more rep',
        body: 'The plan was simple: another muscle-up. The shoulder had other ideas. The moment the pull started from the bottom, something in the front-top of the shoulder gave way — and would not let the rep happen.',
        points: ['The rep stalled at the initiation', 'Pain was sharp enough to stop the movement', 'The session did not stop there'],
      },
    ],
  },
  {
    id: 'load',
    num: '02',
    kicker: 'LOAD · FATIGUE',
    title: 'Rep by rep, the reserve drops',
    short: 'Load',
    dur: 14,
    env: 'gym',
    beats: [
      {
        at: 0,
        title: 'A high-load skill',
        body: 'A muscle-up is not just a pull. The shoulder has to keep the ball of the humerus centred in a shallow socket while the arm moves through a high-load transition.',
        points: ['High force + high skill', 'The stabilisers work every rep', 'Fatigue changes the position'],
      },
      {
        at: 4.5,
        title: 'The hidden workers fatigue',
        body: 'The muscles that centre the humeral head and control the shoulder blade — rotator cuff, serratus anterior and lower trapezius — tire before the big movers.',
        points: ['Rotator cuff: fatigue rises', 'Scapular control degrades', 'The humeral head starts to drift'],
      },
      {
        at: 9.2,
        title: 'Same force, more shear',
        body: 'The lats and biceps keep pulling. The long-head biceps tendon, the subacromial tissues and the labral anchor absorb the extra shear. The reserve is nearly gone.',
        points: ['Long-head biceps load climbs', 'Subacromial tissues load up', 'Labral anchor takes more shear'],
      },
    ],
  },
  {
    id: 'bottom',
    num: '03',
    kicker: 'MECHANISM · THE BOTTOM',
    title: 'The bottom of the next rep',
    short: 'Bottom',
    dur: 12,
    env: 'mix',
    beats: [
      {
        at: 0,
        title: 'Re-grip. Dead hang.',
        body: 'You hang again. At the bottom, the shoulder is at end-range and the cuff is already tired. This is the worst time to demand an explosive start.',
        points: ['Dead hang + fatigue', 'Shoulder blade not set', 'A hard pull from the bottom'],
      },
      {
        at: 5,
        title: 'The joint starts to speak',
        body: 'As you try to pull, the shoulder blade should rotate up and the humeral head should stay centred. Under fatigue it rides upward and forward instead — narrowing the space under the acromion and pulling the long-head biceps tendon taut.',
        points: ['Humeral head rides up', 'Subacromial space narrows', 'Biceps tendon and labral anchor load'],
      },
      {
        at: 8.7,
        title: 'The rep stops there',
        body: 'The force is there, but the shoulder cannot produce a clean, pain-free rep. The signal is sharp, and the movement fails at the initiation.',
        points: ['The rep fails at the bottom', 'Pain is the brake', 'This is not a cue to push harder'],
      },
    ],
  },
  {
    id: 'failure',
    num: '04',
    kicker: 'FAILURE · SLOW MOTION',
    title: 'The failure point',
    short: 'Failure',
    dur: 18,
    env: 'specimen',
    beats: [
      {
        at: 0,
        title: 'This is the moment',
        body: 'The failed rep, slowed down and opened up. The deep structures of the right shoulder are shown with the big movers as ghost silhouettes.',
        points: ['Same rep, slower', 'Loads are modelled, not measured', 'Watch the space under the acromion'],
      },
      {
        at: 2.6,
        title: 'Compression under the arch',
        body: 'The humeral head rides up toward the acromion. The supraspinatus tendon and the subacromial bursa are squeezed in the narrowing space between them.',
        points: ['Supraspinatus tendon compressed', 'Subacromial bursa pinched', 'Humeral head loses its centre'],
      },
      {
        at: 7,
        title: 'Traction and shear',
        body: 'The long head of the biceps is pulled over the humeral head and through the bicipital groove. Its anchor at the superior labrum takes the shear — and pain refers to the front of the shoulder.',
        points: ['Biceps tendon stretched', 'Superior labrum loaded at the anchor', 'Pain felt anteriorly'],
      },
      {
        at: 11.5,
        title: 'Stop here',
        body: 'The signal is sharp enough to stop the rep. This is irritated tissue — not necessarily a tear. But repeating the movement while it is irritated is how a warning becomes an injury.',
        points: ['Stop at pain', 'Do not re-test the rep', 'Unload the irritated tissues'],
      },
      {
        at: 14.5,
        title: 'The warning was the rep',
        body: 'The session should have ended at the failed rep. Instead, the training continued — and every exercise kept loading the same tendons and labrum.',
        points: ['Pull-ups', 'Parallel dips', 'Push-ups'],
      },
    ],
  },
  {
    id: 'warning',
    num: '05',
    kicker: 'LOAD CONTINUED',
    title: 'The warning you trained through',
    short: 'Warning',
    dur: 12,
    env: 'specimen',
    beats: [
      {
        at: 0,
        title: 'Pull-ups kept pulling',
        body: 'More pulling reps meant more load through the long-head biceps tendon and labral anchor, with the cuff already tired.',
        points: ['Biceps tendon load stays high', 'Labral anchor repeatedly loaded', 'No tissue recovery time'],
      },
      {
        at: 4,
        title: 'Parallel dips add extension',
        body: 'Dips add shoulder extension with internal rotation. For the front of the shoulder and the subacromial tissues, that is often the most irritating position of all.',
        points: ['Shoulder extension + internal rotation', 'Subacromial compression spikes', 'Pain persists after the set'],
      },
      {
        at: 8,
        title: 'Push-ups are not a rest',
        body: 'Even push-ups load the cuff and subacromial tissues. Pain that continues after the session is a warning, not a badge.',
        points: ['Cuff and bursa still loaded', 'Pain becomes the baseline', 'Recovery is now compromised'],
      },
    ],
  },
  {
    id: 'anatomy',
    num: '06',
    kicker: 'ANATOMY · WHAT HURTS',
    title: 'What is hurt, and why',
    short: 'Anatomy',
    dur: 18,
    env: 'specimen',
    beats: [
      {
        at: 0,
        title: 'Four linked structures',
        body: 'There is rarely one isolated culprit. The ceiling of the shoulder, the tendon that passes under it, the bursa, and the biceps–labrum anchor are loaded together.',
        points: ['Acromion = the bony ceiling', 'Supraspinatus tendon runs under it', 'Biceps tendon → labral anchor'],
      },
      {
        at: 4.2,
        title: 'Supraspinatus + bursa',
        body: 'The supraspinatus tendon passes under the acromion to reach the greater tuberosity. When the humeral head rides up, the tendon and the subacromial bursa are compressed between bone and bone.',
        points: ['Compression', 'Pain with overhead pulling', 'Bursa becomes inflamed'],
      },
      {
        at: 8.8,
        title: 'Long head of biceps + superior labrum',
        body: 'The long-head biceps tendon starts at the supraglenoid tubercle, crosses the joint, and runs through the bicipital groove. Traction and internal rotation load its anchor — the superior labrum.',
        points: ['Tendon stretched over the humeral head', 'Anchor takes shear', 'Deep, anterior pain near the groove'],
      },
      {
        at: 13.2,
        title: 'Other possibilities',
        body: 'These are the most likely mechanisms from the description, not a diagnosis. A pectoralis strain, AC joint sprain, rotator cuff tear, or shoulder instability can look similar. A clinician can tell them apart.',
        points: ['Pectoralis strain', 'AC joint sprain', 'Cuff tear / instability'],
      },
    ],
  },
  {
    id: 'fix',
    num: '07',
    kicker: 'CORRECTION · THE PROTECTED REP',
    title: 'The protected rep',
    short: 'Fix',
    dur: 18,
    env: 'gym',
    beats: [
      {
        at: 0,
        title: 'The first fix is to stop',
        body: 'No cue fixes a tissue that is already irritated while you keep loading it. The first change is to stop the painful sets and let the warning settle.',
        points: ['Stop the painful reps', 'No overhead pull / dip / push until settled', 'Do not test it again today'],
      },
      {
        at: 4,
        title: 'Build a better position',
        body: 'Start from a set, depressed shoulder blade, a false grip, and a controlled pull. Drive the elbows down and back. Bring the chest to the bar before the transition.',
        points: ['Blade set down and back', 'False grip', 'Elbows down and back', 'Chest to bar first'],
      },
      {
        at: 9,
        title: 'A controlled transition',
        body: 'Keep the shoulder externally rotated and the ribs down. No kipping. No muscle-ups to failure for endurance. Build the skill and the shoulder’s capacity with low, clean repetitions.',
        points: ['No kipping', 'Controlled transition', 'Low repetitions, fresh', 'Band or reduced range if needed'],
      },
      {
        at: 13.5,
        title: 'Train the capacity elsewhere',
        body: 'Rows, pull-downs and progressive scapular work build the base. Muscle-ups are a skill-strength exercise, not an endurance finisher.',
        points: ['Separate strength and skill work', 'End endurance work elsewhere', 'Return only when pain-free'],
      },
    ],
  },
  {
    id: 'now',
    num: '08',
    kicker: 'NEXT STEPS',
    title: 'What to do now',
    short: 'Now',
    dur: 15,
    env: 'gym',
    beats: [
      {
        at: 0,
        title: 'Do not test it',
        body: 'Rest the shoulder relative to pain. Avoid overhead pulling, dips and presses that reproduce the pain. Keep gentle pain-free motion of the elbow, wrist and the rest of the body.',
        points: ['Unload the painful movements', 'Gentle pain-free motion', 'Ice for comfort only if it helps'],
      },
      {
        at: 4.5,
        title: 'Get it examined',
        body: 'See a sports physiotherapist or an orthopaedic shoulder specialist, especially if pain is severe, wakes you at night, or you notice weakness, instability or a change in shape.',
        points: ['Sports physiotherapist', 'Shoulder specialist', 'Imaging only if examination guides it'],
      },
      {
        at: 9,
        title: 'Seek urgent care for red flags',
        body: 'A blow or fall with a “pop”, a visible deformity, inability to lift the arm, numbness or tingling, severe swelling, fever, chest pain or breathlessness need urgent assessment.',
        points: ['Deformity / “pop” with trauma', 'Weakness, numbness or instability', 'Chest pain, breathlessness, fever'],
      },
    ],
  },
];

export const TOTAL = CHAPTERS.reduce((s, c) => s + c.dur, 0);
for (const c of CHAPTERS) {
  c.start = 0;
}
{
  let t = 0;
  for (const c of CHAPTERS) {
    c.start = t;
    c.end = t + c.dur;
    t += c.dur;
  }
}

const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const smooth = (t) => t * t * (3 - 2 * t);
const smoothstep = (a, b, x) => smooth(clamp((x - a) / (b - a)));
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const mix = (a, b, t) => a + (b - a) * t;
const pulse = (t, center, width) => Math.exp(-Math.pow((t - center) / width, 2));
const windowPulse = (t, a, b, fade = 0.55) => smoothstep(a - fade, a, t) * (1 - smoothstep(b, b + fade, t));

// ---------------------------------------------------------------- global model
// t: seconds. Values 0..1, illustrative.
const STRESS_KEYS = [
  { t: 0, s: 0.22, b: 0.25, l: 0.12, c: 0.12, p: 0.04 },
  { t: 10, s: 0.26, b: 0.30, l: 0.16, c: 0.18, p: 0.05 },
  { t: 14, s: 0.40, b: 0.45, l: 0.30, c: 0.42, p: 0.12 },
  { t: 19, s: 0.50, b: 0.55, l: 0.40, c: 0.65, p: 0.18 },
  { t: 24, s: 0.58, b: 0.68, l: 0.48, c: 0.85, p: 0.25 },
  { t: 28, s: 0.66, b: 0.74, l: 0.58, c: 0.88, p: 0.32 },
  { t: 31, s: 0.78, b: 0.84, l: 0.70, c: 0.90, p: 0.45 },
  { t: 34, s: 0.90, b: 0.94, l: 0.88, c: 0.93, p: 0.70 },
  { t: 36, s: 0.92, b: 0.96, l: 0.90, c: 0.94, p: 0.82 },
  { t: 39, s: 0.96, b: 0.99, l: 0.94, c: 0.96, p: 0.92 },
  { t: 41, s: 0.98, b: 1.0, l: 0.98, c: 0.97, p: 1.0 },
  { t: 44, s: 0.94, b: 0.96, l: 0.90, c: 0.95, p: 0.92 },
  { t: 48, s: 0.88, b: 0.90, l: 0.86, c: 0.93, p: 0.84 },
  { t: 54, s: 0.82, b: 0.84, l: 0.80, c: 0.92, p: 0.78 },
  { t: 57, s: 0.85, b: 0.88, l: 0.83, c: 0.93, p: 0.80 },
  { t: 60, s: 0.80, b: 0.84, l: 0.78, c: 0.92, p: 0.76 },
  { t: 62, s: 0.90, b: 0.87, l: 0.88, c: 0.94, p: 0.84 },
  { t: 65, s: 0.82, b: 0.83, l: 0.80, c: 0.93, p: 0.78 },
  { t: 66, s: 0.80, b: 0.80, l: 0.78, c: 0.92, p: 0.76 },
  { t: 70, s: 0.46, b: 0.45, l: 0.36, c: 0.58, p: 0.30 },
  { t: 84, s: 0.42, b: 0.43, l: 0.34, c: 0.55, p: 0.26 },
  { t: 87, s: 0.28, b: 0.30, l: 0.20, c: 0.36, p: 0.10 },
  { t: 100, s: 0.22, b: 0.25, l: 0.16, c: 0.30, p: 0.06 },
  { t: 102, s: 0.18, b: 0.20, l: 0.12, c: 0.24, p: 0.05 },
  { t: 117, s: 0.12, b: 0.14, l: 0.08, c: 0.16, p: 0.03 },
];

function sampleStressKeys(t) {
  if (t <= STRESS_KEYS[0].t) return { ...STRESS_KEYS[0] };
  for (let i = 0; i < STRESS_KEYS.length - 1; i++) {
    const a = STRESS_KEYS[i];
    const b = STRESS_KEYS[i + 1];
    if (t <= b.t) {
      const u = smooth((t - a.t) / (b.t - a.t));
      return {
        t,
        s: mix(a.s, b.s, u),
        b: mix(a.b, b.b, u),
        l: mix(a.l, b.l, u),
        c: mix(a.c, b.c, u),
        p: mix(a.p, b.p, u),
      };
    }
  }
  return { ...STRESS_KEYS[STRESS_KEYS.length - 1] };
}

export function anatomyFocus(local) {
  return {
    supra: windowPulse(local, 4.2, 8.8),
    biceps: windowPulse(local, 8.8, 13.2),
    other: windowPulse(local, 13.2, 18.0),
  };
}

export function stressAt(t) {
  const v = sampleStressKeys(t);
  const ev = pulse(t, 41.0, 0.46);
  const bot = pulse(t, 32.0, 0.42);
  v.s += ev * 0.06 + bot * 0.04;
  v.b += ev * 0.08 + bot * 0.03;
  v.l += ev * 0.1 + bot * 0.05;
  v.c += ev * 0.03;
  v.p += ev * 0.18 + bot * 0.08;
  // The anatomy chapter cycles a visual focus through the key structures.
  if (t >= 66 && t <= 84) {
    const f = anatomyFocus(t - 66);
    v.s += f.supra * 0.34;
    v.b += f.biceps * 0.34;
    v.l += f.biceps * 0.36;
    v.c += f.supra * 0.16;
  }
  // Fix chapter: low, clean values with one small protected-rep blip.
  if (t >= 84 && t <= 102) {
    const f = pulse(t, 84 + 7.0, 1.2) * 0.1;
    v.s += f;
    v.b += f;
    v.c += f * 0.5;
  }
  return {
    supraspinatus: clamp(v.s),
    biceps: clamp(v.b),
    labrum: clamp(v.l),
    cuff: clamp(v.c),
    pain: clamp(v.p),
  };
}

const CAM = {
  posteriorSuperior: [-0.42, 0.24, -0.48],
  anterior: [-0.36, 0.10, 0.66],
  lateral: [-0.50, 0.14, 0.24],
  lateralFar: [-0.55, 0.15, 0.18],
};

function cameraAtKeys(local, keys) {
  if (local <= keys[0].t) return keys[0].offset;
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (local <= b.t) {
      const u = smooth(clamp((local - a.t) / (b.t - a.t)));
      return [mix(a.offset[0], b.offset[0], u), mix(a.offset[1], b.offset[1], u), mix(a.offset[2], b.offset[2], u)];
    }
  }
  return keys[keys.length - 1].offset;
}

// --------------------------------------------------------------- chapter state
export function chapterAt(time) {
  // Clamp rather than wrap: the interactive player stops on the final card.
  const t = Math.max(0, Math.min(TOTAL - 0.0005, time));
  let idx = 0;
  for (let i = 0; i < CHAPTERS.length; i++) {
    if (t >= CHAPTERS[i].start && t < CHAPTERS[i].end) {
      idx = i;
      break;
    }
  }
  const chapter = CHAPTERS[idx];
  return { index: idx, chapter, local: t - chapter.start, t };
}

export function beatAt(chapter, local) {
  let beat = chapter.beats[0];
  let beatIndex = 0;
  for (let i = 0; i < chapter.beats.length; i++) {
    if (local >= chapter.beats[i].at) {
      beat = chapter.beats[i];
      beatIndex = i;
    }
  }
  return { beat, beatIndex };
}

export function failTimeForFailure(local) {
  if (local < 1.0) return 0;
  if (local < 5.0) return easeInOutCubic(clamp((local - 1) / 4)) * 0.42;
  if (local < 9.6) return 0.42 + smooth(clamp((local - 5) / 4.6)) * 0.05;
  if (local < 14.2) return 0.47 + smooth(clamp((local - 9.6) / 4.6)) * 0.53;
  return 1.0 + smooth(clamp((local - 14.2) / 3.8)) * 0.35;
}

export function eventPulseAt(chapterId, local) {
  if (chapterId === 'failure') return pulse(local, 5.0, 0.45);
  if (chapterId === 'bottom') return pulse(local, 9.5, 0.45) * 0.7;
  return 0;
}

export function stateAt(time) {
  const { index, chapter, local, t } = chapterAt(time);
  const { beat, beatIndex } = beatAt(chapter, local);
  const stress = stressAt(t);
  const event = eventPulseAt(chapter.id, local);
  const progress = clamp(local / chapter.dur);

  let pose;
  let env = chapter.env;
  let bar = 'full';
  let camera = null;
  let labels = [];
  let arrows = [];
  let cutFlash = 0;
  let painFlash = 0;
  let specimen = false;

  if (chapter.id === 'incident') {
    pose = { clip: 'faultRound', time: 0.0 };
    bar = 'full';
    camera = { kind: 'full', target: [0, 1.44, 0], offset: [-0.95, 0.22, 4.3], fov: 34 };
    labels = [
      { id: 'right-shoulder', text: 'Right shoulder', sub: 'pain at the bottom of the rep', target: 'joint', tone: 'cyan', side: 'right', dy: -8, from: 1.2 },
    ];
  } else if (chapter.id === 'load') {
    pose = { clip: 'faultRound', time: (local * 0.95 + 0.15) % 3.6 };
    bar = 'full';
    camera = { kind: 'body', target: [0, 0.05, 0], offset: [-1.0, 0.36, 4.35], fov: 34 };
    labels = [
      { id: 'load-cuff', text: 'Rotator cuff + scapular control', sub: 'working every rep', target: 'joint', tone: 'cyan', side: 'left', dy: -46, from: 1.0 },
      { id: 'load-biceps', text: 'Lats + biceps', sub: 'same force, more shear with fatigue', target: 'bicepsMid', tone: 'warn', side: 'right', dy: 34, from: 5.2 },
    ];
  } else if (chapter.id === 'bottom') {
    if (local < 4.6) {
      pose = { clip: 'fail', time: 0.0 };
      env = 'gym';
      bar = 'barOnly';
      camera = { kind: 'joint', target: 'joint', offset: [-0.86, 0.24, 1.62], fov: 34 };
      labels = [
        { id: 'bottom-shoulder', text: 'Dead hang · fatigued', sub: 'the shoulder blade is not set', target: 'joint', tone: 'cyan', side: 'left', dy: -18, from: 0.2 },
      ];
    } else {
      env = 'specimen';
      specimen = true;
      bar = 'none';
      const p = smooth(clamp((local - 4.6) / 7.0));
      pose = { clip: 'fail', time: 0.36 * p };
      cutFlash = pulse(local, 4.6, 0.25);
      camera = { kind: 'joint', target: 'joint', offset: [...CAM.posteriorSuperior], fov: 32 };
      labels = [
        { id: 'bottom-subac', text: 'Subacromial space', sub: 'compressing', target: 'subacromial', tone: 'warn', side: 'left', dy: -42, from: 5.0 },
        { id: 'bottom-biceps', text: 'Long-head biceps tendon', sub: 'pulled over the humeral head', target: 'bicepsMid', tone: 'danger', side: 'right', dy: 30, from: 7.4 },
      ];
      arrows = [
        { id: 'bottom-migrate', from: 'humeralHead', dx: 0, dy: -38, tone: 'danger', fromTime: 7.4 },
      ];
    }
  } else if (chapter.id === 'failure') {
    env = 'specimen';
    specimen = true;
    bar = 'none';
    pose = { clip: 'fail', time: failTimeForFailure(local) };
    const cams = [
      { t: 0, offset: [...CAM.posteriorSuperior] },
      { t: 2.0, offset: [-0.40, 0.22, -0.50] },
      { t: 6.2, offset: [-0.40, 0.22, -0.50] },
      { t: 7.5, offset: [...CAM.anterior] },
      { t: 11.0, offset: [...CAM.anterior] },
      { t: 12.4, offset: [...CAM.lateral] },
      { t: 18, offset: [...CAM.lateralFar] },
    ];
    camera = {
      kind: 'joint',
      target: 'joint',
      offset: cameraAtKeys(local, cams),
      fov: 31,
      shake: event * 1.0,
    };
    painFlash = event * 0.9;
    if (local >= 2.6 && local < 7.0) {
      labels = [
        { id: 'fail-supra', text: 'Supraspinatus tendon', sub: 'compressed under the acromion', target: 'supraspinatus', tone: 'danger', side: 'left', dy: -58, from: 2.6 },
        { id: 'fail-bursa', text: 'Subacromial bursa', sub: 'pinched in the narrowing space', target: 'subacromial', tone: 'warn', side: 'right', dy: 24, from: 2.6 },
      ];
      arrows = [
        { id: 'fail-compression', from: 'acromion', dx: 0, dy: 34, tone: 'danger', fromTime: 3.4 },
        { id: 'fail-migrate', from: 'humeralHead', dx: 0, dy: -30, tone: 'danger', fromTime: 3.4 },
      ];
    } else if (local >= 7.0 && local < 11.5) {
      labels = [
        { id: 'fail-biceps', text: 'Long-head biceps tendon', sub: 'traction over the humeral head', target: 'bicepsMid', tone: 'danger', side: 'left', dy: 24, from: 7.0 },
        { id: 'fail-labrum', text: 'Superior labrum · biceps anchor', sub: 'shear at the attachment', target: 'bicepsAnchor', tone: 'danger', side: 'right', dy: -44, from: 7.0 },
      ];
      arrows = [
        { id: 'fail-traction', from: 'bicepsGroove', dx: 20, dy: 36, tone: 'danger', fromTime: 7.6 },
      ];
    } else if (local < 2.6) {
      labels = [];
    } else {
      labels = [
        { id: 'fail-supra', text: 'Supraspinatus tendon', sub: 'compressed', target: 'supraspinatus', tone: 'danger', side: 'left', dy: -58, from: 11.5 },
        { id: 'fail-biceps', text: 'Long-head biceps tendon', sub: 'traction', target: 'bicepsMid', tone: 'danger', side: 'right', dy: 24, from: 11.5 },
      ];
    }
  } else if (chapter.id === 'warning') {
    env = 'specimen';
    specimen = true;
    bar = 'none';
    pose = { clip: 'fail', time: 0.5 + 0.008 * Math.sin(local * 1.7) };
    const orbit = Math.sin(local * 0.23) * 0.035;
    const cams = [
      { t: 0, offset: [...CAM.lateral] },
      { t: 4.0, offset: [-0.46, 0.19, -0.30] },
      { t: 8.0, offset: [...CAM.lateral] },
      { t: 12.0, offset: [-0.46, 0.12, 0.48] },
    ];
    camera = { kind: 'joint', target: 'joint', offset: cameraAtKeys(local, cams).map((v, i) => v + (i === 0 ? orbit : 0)), fov: 32 };
    labels = [
      { id: 'warn-biceps', text: 'Long-head biceps tendon', sub: 'still loaded', target: 'bicepsMid', tone: 'danger', side: 'left', dy: 22, from: 0.5 },
      { id: 'warn-supra', text: 'Supraspinatus + bursa', sub: 'still compressed', target: 'subacromial', tone: 'warn', side: 'right', dy: -36, from: 0.5 },
    ];
  } else if (chapter.id === 'anatomy') {
    env = 'specimen';
    specimen = true;
    bar = 'none';
    pose = { clip: 'fail', time: 0.0 };
    const f = anatomyFocus(local);
    const cams = [
      { t: 0, offset: [...CAM.lateral] },
      { t: 4.2, offset: [...CAM.posteriorSuperior] },
      { t: 8.8, offset: [...CAM.anterior] },
      { t: 13.2, offset: [...CAM.lateral] },
      { t: 18.0, offset: [...CAM.lateralFar] },
    ];
    const offset = cameraAtKeys(local, cams);
    camera = { kind: 'joint', target: 'joint', offset, fov: 32 };
    if (local < 4.2) {
      labels = [
        { id: 'ana-acromion', text: 'Acromion', sub: 'the bony ceiling', target: 'acromion', tone: 'cyan', side: 'left', dy: -36, from: 0.4 },
        { id: 'ana-head', text: 'Humeral head', sub: 'the ball of the shoulder', target: 'humeralHead', tone: 'cyan', side: 'right', dy: 26, from: 0.4 },
      ];
    } else if (local < 8.8) {
      labels = [
        { id: 'ana-supra', text: 'Supraspinatus tendon', sub: 'passes under the acromion', target: 'supraspinatus', tone: 'danger', side: 'left', dy: -42, from: 4.2 },
        { id: 'ana-bursa', text: 'Subacromial bursa', sub: 'the cushion that gets pinched', target: 'subacromial', tone: 'warn', side: 'right', dy: 20, from: 4.2 },
      ];
      arrows = [{ id: 'ana-compression', from: 'acromion', dx: 0, dy: 30, tone: 'danger', fromTime: 4.8 }];
    } else if (local < 13.2) {
      labels = [
        { id: 'ana-biceps', text: 'Long-head biceps tendon', sub: 'stretched over the humeral head', target: 'bicepsMid', tone: 'danger', side: 'left', dy: 24, from: 8.8 },
        { id: 'ana-labrum', text: 'Superior labrum', sub: 'anchor of the biceps tendon', target: 'bicepsAnchor', tone: 'danger', side: 'right', dy: -40, from: 8.8 },
      ];
      arrows = [{ id: 'ana-traction', from: 'bicepsGroove', dx: 22, dy: 34, tone: 'danger', fromTime: 9.4 }];
    } else {
      labels = [
        { id: 'ana-biceps', text: 'Long-head biceps tendon', sub: 'a common source of anterior pain', target: 'bicepsMid', tone: 'danger', side: 'left', dy: 24, from: 13.2 },
        { id: 'ana-labrum', text: 'Labrum + cuff', sub: 'often irritated together', target: 'bicepsAnchor', tone: 'warn', side: 'right', dy: -36, from: 13.2 },
      ];
    }
  } else if (chapter.id === 'fix') {
    env = 'gym';
    bar = 'full';
    pose = { clip: 'correctRound', time: (local * 0.92 + 0.15) % 3.9 };
    camera = { kind: 'body', target: [0, 0.06, 0], offset: [-0.95, 0.32, 4.2], fov: 34 };
    labels = [
      { id: 'fix-blade', text: 'Blade set · elbows down', sub: 'chest to bar before the transition', target: 'joint', tone: 'good', side: 'left', dy: -28, from: 4.0 },
      { id: 'fix-hollow', text: 'Controlled transition', sub: 'no kipping · low, fresh reps', target: 'bicepsMid', tone: 'good', side: 'right', dy: 26, from: 8.2 },
    ];
  } else if (chapter.id === 'now') {
    env = 'gym';
    bar = 'full';
    pose = { clip: 'faultRound', time: 0.0 };
    camera = { kind: 'full', target: [0, 1.44, 0], offset: [-0.95, 0.22, 4.3], fov: 34 };
    labels = [];
  }

  labels = labels.filter((l) => local >= (l.from ?? 0));
  arrows = arrows.filter((a) => local >= (a.fromTime ?? 0));

  return {
    t,
    chapter,
    chapterIndex: index,
    local,
    progress,
    beat,
    beatIndex,
    pose,
    env,
    specimen,
    bar,
    camera,
    labels,
    arrows,
    cutFlash,
    painFlash,
    event,
    stress,
    ui: { chapter, local, beat, beatIndex },
  };
}

// -------------------------------------------------------------- camera helpers
export function resolveCamera(state, ctx) {
  const cam = state.camera;
  if (!cam) return null;
  let target;
  if (cam.kind === 'joint') {
    target = ctx.jointPos.clone().add(ctx.jointOffset);
  } else if (cam.kind === 'body') {
    target = ctx.bodyPos.clone().add(new ctx.THREE.Vector3(...cam.target));
  } else if (cam.kind === 'anchor') {
    target = ctx.anchor(cam.target);
  } else {
    target = new ctx.THREE.Vector3(...cam.target);
  }
  const pos = target.clone().add(new ctx.THREE.Vector3(...cam.offset));
  return { target, pos, fov: cam.fov || 34, shake: cam.shake || 0 };
}

export function stressColor(v) {
  // amber -> orange -> red -> white hot
  const stops = [
    [0.0, [255, 189, 89]],
    [0.45, [255, 128, 61]],
    [0.72, [255, 79, 65]],
    [0.9, [255, 50, 82]],
    [1.0, [255, 236, 222]],
  ];
  const t = clamp(v);
  let i = 0;
  while (i < stops.length - 2 && t > stops[i + 1][0]) i++;
  const [ta, a] = stops[i];
  const [tb, b] = stops[i + 1];
  const u = clamp((t - ta) / (tb - ta));
  return `rgb(${Math.round(a[0] + (b[0] - a[0]) * u)}, ${Math.round(a[1] + (b[1] - a[1]) * u)}, ${Math.round(a[2] + (b[2] - a[2]) * u)})`;
}
