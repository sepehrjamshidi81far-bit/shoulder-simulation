import * as THREE from 'three';
import { applyRigPose } from './model.js';

const SIDES = ['_r', '_l'];
const SPINE = ['spine_01', 'spine_02', 'spine_03', 'spine_04', 'spine_05'];
const NECK = ['neck_01', 'neck_02', 'head'];

function add(a, joint, rots) {
  a[joint] = { ...(a[joint] || {}), ...rots };
}
function both(a, base, rots) {
  for (const side of SIDES) add(a, base + side, rots);
}
function chain(a, joints, rots) {
  for (const j of joints) add(a, j, rots);
}
function chainValues(a, joints, rot, values) {
  joints.forEach((j, i) => add(a, j, { [rot]: values[i] }));
}

function gripBase() {
  const a = {};
  both(a, 'index_01', { flexion: 60 });
  both(a, 'index_02', { flexion: 38 });
  both(a, 'index_03', { flexion: 29 });
  both(a, 'middle_01', { flexion: 55 });
  both(a, 'middle_02', { flexion: 65 });
  both(a, 'middle_03', { flexion: 15 });
  both(a, 'ring_01', { flexion: 62 });
  both(a, 'ring_02', { flexion: 51 });
  both(a, 'ring_03', { flexion: 13 });
  both(a, 'little_01', { flexion: 44 });
  both(a, 'little_02', { flexion: 56 });
  both(a, 'little_03', { flexion: 26 });
  both(a, 'thumb_01', { flexion: -19, abduction: 38, rotation: 19 });
  both(a, 'thumb_02', { flexion: 49 });
  both(a, 'thumb_03', { flexion: 45 });
  return a;
}

function merge(...poses) {
  const out = {};
  for (const p of poses) {
    for (const [j, rots] of Object.entries(p)) {
      add(out, j, rots);
    }
  }
  return out;
}

function falseGripHang() {
  const a = gripBase();
  both(a, 'upper_arm', { flexion: 7.9, abduction: 155.1, rotation: 50 });
  both(a, 'forearm', { flexion: -0.8 });
  both(a, 'radius', { supination: -48 });
  both(a, 'hand', { flexion: 54.8, deviation: -5.8 });
  both(a, 'foot', { dorsiflexion: -20 });
  return a;
}

const CORRECT = (() => {
  const hang = falseGripHang();
  const halfway = merge(hang, {
    root: { flexion: -20 },
    upper_arm_r: { flexion: 97.7, abduction: 12, rotation: -21.1, horizontal: -4.4 },
    upper_arm_l: { flexion: 97.7, abduction: 12, rotation: -21.1, horizontal: -4.4 },
    forearm_r: { flexion: 75 }, forearm_l: { flexion: 75 },
    radius_r: { supination: -116.9 }, radius_l: { supination: -116.9 },
    hand_r: { flexion: 53.1, deviation: 28 }, hand_l: { flexion: 53.1, deviation: 28 },
  });
  const pull = merge(hang, {
    root: { flexion: -41.2 },
    scapula_r: { elevation: -9 }, scapula_l: { elevation: -9 },
    upper_arm_r: { flexion: -15.1, abduction: 11.9, rotation: -7.6, horizontal: 5.5 },
    upper_arm_l: { flexion: -15.1, abduction: 11.9, rotation: -7.6, horizontal: 5.5 },
    forearm_r: { flexion: 101 }, forearm_l: { flexion: 101 },
    radius_r: { supination: -134 }, radius_l: { supination: -134 },
    hand_r: { flexion: 32.4, deviation: 25.8 }, hand_l: { flexion: 32.4, deviation: 25.8 },
    neck_01: { flexion: -10 }, neck_02: { flexion: -10 }, head: { flexion: -10 },
    thigh_r: { flexion: 10 }, thigh_l: { flexion: 10 },
    shin_r: { flexion: 20 }, shin_l: { flexion: 20 },
  });
  const transition = merge(gripBase(), {
    root: { flexion: 25 },
    upper_arm_r: { flexion: -8.8, abduction: 19.3, rotation: -28.5, horizontal: -11.6 },
    upper_arm_l: { flexion: -8.8, abduction: 19.3, rotation: -28.5, horizontal: -11.6 },
    forearm_r: { flexion: 99.2 }, forearm_l: { flexion: 99.2 },
    radius_r: { supination: -134.5 }, radius_l: { supination: -134.5 },
    hand_r: { flexion: 24.2, deviation: 26.5 }, hand_l: { flexion: 24.2, deviation: 26.5 },
    thigh_r: { flexion: 70 }, thigh_l: { flexion: 70 },
    shin_r: { flexion: 45 }, shin_l: { flexion: 45 },
    foot_r: { dorsiflexion: -20 }, foot_l: { dorsiflexion: -20 },
  });
  const support = merge(hang, {
    root: { flexion: 31.9 },
    scapula_r: { elevation: -10 }, scapula_l: { elevation: -10 },
    upper_arm_r: { flexion: 10.1, abduction: -0.4, rotation: -61.3, horizontal: 4.2 },
    upper_arm_l: { flexion: 10.1, abduction: -0.4, rotation: -61.3, horizontal: 4.2 },
    forearm_r: { flexion: -2.4 }, forearm_l: { flexion: -2.4 },
    radius_r: { supination: -114.2 }, radius_l: { supination: -114.2 },
    hand_r: { flexion: -32.3, deviation: 8.8 }, hand_l: { flexion: -32.3, deviation: 8.8 },
    thigh_r: { flexion: 0 }, thigh_l: { flexion: 0 },
    shin_r: { flexion: 25 }, shin_l: { flexion: 25 },
  });
  return { hang, halfway, pull, transition, support };
})();

const FAULT = (() => {
  // Modelled risk pattern: fatigue + a shrugged, internally rotated shoulder at the bottom of the rep.
  const hang = merge(falseGripHang(), {
    root: { flexion: -9, side_bend: 2 },
    scapula_r: { elevation: 14, protraction: 9, upward: -4 },
    scapula_l: { elevation: 14, protraction: 9, upward: -4 },
    upper_arm_r: { flexion: 5, abduction: 161, rotation: 60 },
    upper_arm_l: { flexion: 5, abduction: 161, rotation: 60 },
    forearm_r: { flexion: 14 }, forearm_l: { flexion: 14 },
    hand_r: { flexion: 50, deviation: -11 }, hand_l: { flexion: 50, deviation: -11 },
    spine_01: { flexion: 2 }, spine_02: { flexion: 2 }, spine_03: { flexion: 0 },
    spine_04: { flexion: -3 }, spine_05: { flexion: -5 },
  });
  const halfway = merge(CORRECT.halfway, {
    root: { flexion: -28, side_bend: 3 },
    scapula_r: { elevation: 12, protraction: 11 }, scapula_l: { elevation: 12, protraction: 11 },
    upper_arm_r: { flexion: 91, abduction: 23, rotation: -4, horizontal: -13 },
    upper_arm_l: { flexion: 91, abduction: 23, rotation: -4, horizontal: -13 },
    forearm_r: { flexion: 66 }, forearm_l: { flexion: 66 },
    spine_03: { flexion: 4 }, spine_04: { flexion: 7 }, spine_05: { flexion: 9 },
    thigh_r: { flexion: 16 }, thigh_l: { flexion: 16 },
  });
  const pull = merge(CORRECT.pull, {
    root: { flexion: -49, side_bend: 2 },
    scapula_r: { elevation: 5, protraction: 12 }, scapula_l: { elevation: 5, protraction: 12 },
    upper_arm_r: { flexion: -12, abduction: 21, rotation: 4, horizontal: 8 },
    upper_arm_l: { flexion: -12, abduction: 21, rotation: 4, horizontal: 8 },
    forearm_r: { flexion: 94 }, forearm_l: { flexion: 94 },
    spine_03: { flexion: 5 }, spine_04: { flexion: 8 }, spine_05: { flexion: 10 },
    thigh_r: { flexion: 22 }, thigh_l: { flexion: 22 },
    shin_r: { flexion: 30 }, shin_l: { flexion: 30 },
  });
  const transition = merge(CORRECT.transition, {
    root: { flexion: 34, side_bend: 3 },
    scapula_r: { elevation: 9, protraction: 13 }, scapula_l: { elevation: 9, protraction: 13 },
    upper_arm_r: { flexion: -4, abduction: 29, rotation: -7, horizontal: -21 },
    upper_arm_l: { flexion: -4, abduction: 29, rotation: -7, horizontal: -21 },
    forearm_r: { flexion: 104 }, forearm_l: { flexion: 104 },
    spine_03: { flexion: 4 }, spine_04: { flexion: 8 }, spine_05: { flexion: 10 },
    thigh_r: { flexion: 82 }, thigh_l: { flexion: 82 },
  });
  const support = merge(CORRECT.support, {
    root: { flexion: 38 },
    scapula_r: { elevation: 2, protraction: 6 }, scapula_l: { elevation: 2, protraction: 6 },
    upper_arm_r: { flexion: 13, abduction: 2, rotation: -55, horizontal: 4 },
    upper_arm_l: { flexion: 13, abduction: 2, rotation: -55, horizontal: 4 },
    thigh_r: { flexion: 8 }, thigh_l: { flexion: 8 },
    shin_r: { flexion: 32 }, shin_l: { flexion: 32 },
  });
  return { hang, halfway, pull, transition, support };
})();

const SLERP = (a, b, t) => {
  const q = new THREE.Quaternion().slerpQuaternions(a, b, t);
  return q;
};
const smooth = (t) => t * t * (3 - 2 * t);

// Catmull-Rom through keys, in quaternion space.
function slerpThrough(poses, times, t) {
  let k = 0;
  while (k < times.length - 2 && t > times[k + 1]) k++;
  const [t1, t2] = [times[k], times[k + 1]];
  const [p1, p2] = [poses[k], poses[k + 1]];
  const [t0, p0] = k > 0 ? [times[k - 1], poses[k - 1]] : [2 * t1 - t2, p1];
  const [t3, p3] = k + 2 < times.length ? [times[k + 2], poses[k + 2]] : [2 * t2 - t1, p2];
  const lerp = (a, b, u) => a.map((q, i) => SLERP(q, b[i], u));
  const a1 = lerp(p0, p1, (t - t0) / (t1 - t0));
  const a2 = lerp(p1, p2, (t - t1) / (t2 - t1));
  const a3 = lerp(p2, p3, (t - t2) / (t3 - t2));
  const b1 = lerp(a1, a2, (t - t0) / (t2 - t0));
  const b2 = lerp(a2, a3, (t - t1) / (t3 - t1));
  return lerp(b1, b2, (t - t1) / (t2 - t1));
}

function anchorWorld(rig, world, joint, offset) {
  return new THREE.Vector3(...offset).applyQuaternion(world.rotation[joint]).add(world.position[joint]);
}

function placeOnBar(rig, q, target = [0, 2.3, 0]) {
  const world = rig.world(q);
  const anchorR = rig.index.get('hand_r');
  const anchorL = rig.index.get('hand_l');
  const offR = rig.metaAnchors?.false_grip_r || [0.002, -0.0077, 0.0341];
  const offL = rig.metaAnchors?.false_grip_l || [-0.002, -0.0077, 0.0341];
  const a = anchorWorld(rig, world, anchorR, offR);
  const b = anchorWorld(rig, world, anchorL, offL);
  const mid = a.clone().add(b).multiplyScalar(0.5);
  return [target[0] - mid.x, target[1] - mid.y, target[2] - mid.z];
}

/**
 * Bake a clip from named key poses. `keys` is [{time, angles, pass}], pose angles are expanded per joint.
 * The hands are kept on the bar at (0, 2.3, 0) by translating the root.
 */
export function bakeMuscleUp(rig, meta, keys, duration, opts = {}) {
  const fps = 30;
  const frames = Math.round(duration * fps) + 1;
  const qKeys = keys.map((k) => rig.solve(k.angles));
  const times = keys.map((k) => k.time);
  const rotations = [];
  const rootTranslation = [];
  rig.metaAnchors = {
    false_grip_r: meta.anchors.false_grip_r.offset,
    false_grip_l: meta.anchors.false_grip_l.offset,
  };
  for (let f = 0; f < frames; f++) {
    const t = f / fps;
    let q;
    if (keys.length === 2 && opts.ease !== false) {
      const s = smooth(Math.min(1, Math.max(0, (t - times[0]) / (times[1] - times[0]))));
      q = qKeys[0].map((r, j) => SLERP(r, qKeys[1][j], s));
    } else if (opts.linearEase) {
      // smoothstep between each adjacent pair, pausing at each key
      let k = 0;
      while (k < times.length - 2 && t > times[k + 1]) k++;
      const s = smooth(Math.min(1, Math.max(0, (t - times[k]) / (times[k + 1] - times[k]))));
      q = qKeys[k].map((r, j) => SLERP(r, qKeys[k + 1][j], s));
    } else {
      q = slerpThrough(qKeys, times, Math.min(times[times.length - 1], t));
    }
    const tr = placeOnBar(rig, q, opts.target || [0, 2.3, 0]);
    rotations.push(q);
    rootTranslation.push(tr);
  }
  return { times: Array.from({ length: frames }, (_, f) => f / fps), rotations, rootTranslation, duration };
}

export function buildAllClips(rig, meta) {
  const correctKeys = [
    { time: 0.0, angles: CORRECT.hang },
    { time: 0.5, angles: CORRECT.halfway, pass: true },
    { time: 0.9, angles: CORRECT.pull },
    { time: 1.3, angles: CORRECT.transition, pass: true },
    { time: 1.8, angles: CORRECT.support },
  ];
  const faultKeys = [
    { time: 0.0, angles: FAULT.hang },
    { time: 0.45, angles: FAULT.halfway, pass: true },
    { time: 0.82, angles: FAULT.pull },
    { time: 1.18, angles: FAULT.transition, pass: true },
    { time: 1.65, angles: FAULT.support },
  ];
  const failKeys = [
    { time: 0.0, angles: FAULT.hang },
    { time: 0.42, angles: FAULT.halfway },
    { time: 0.82, angles: FAULT.halfway },
    { time: 1.35, angles: FAULT.hang },
  ];
  const correctRoundKeys = [
    { time: 0.0, angles: CORRECT.hang },
    { time: 0.5, angles: CORRECT.halfway },
    { time: 0.9, angles: CORRECT.pull },
    { time: 1.3, angles: CORRECT.transition },
    { time: 1.8, angles: CORRECT.support },
    { time: 2.15, angles: CORRECT.support },
    { time: 2.55, angles: CORRECT.transition },
    { time: 2.95, angles: CORRECT.pull },
    { time: 3.4, angles: CORRECT.halfway },
    { time: 3.9, angles: CORRECT.hang },
  ];
  const faultRoundKeys = [
    { time: 0.0, angles: FAULT.hang },
    { time: 0.45, angles: FAULT.halfway },
    { time: 0.82, angles: FAULT.pull },
    { time: 1.18, angles: FAULT.transition },
    { time: 1.65, angles: FAULT.support },
    { time: 2.05, angles: FAULT.support },
    { time: 2.45, angles: FAULT.transition },
    { time: 2.8, angles: FAULT.pull },
    { time: 3.2, angles: FAULT.halfway },
    { time: 3.6, angles: FAULT.hang },
  ];
  return {
    correct: bakeMuscleUp(rig, meta, correctKeys, 1.8),
    fault: bakeMuscleUp(rig, meta, faultKeys, 1.65),
    fail: bakeMuscleUp(rig, meta, failKeys, 1.35, { linearEase: true }),
    correctRound: bakeMuscleUp(rig, meta, correctRoundKeys, 3.9),
    faultRound: bakeMuscleUp(rig, meta, faultRoundKeys, 3.6),
    failRig: { FAULT, CORRECT },
  };
}

export function sampleBaked(baked, time) {
  const fps = 1 / (baked.times[1] - baked.times[0]);
  const f = Math.max(0, Math.min(baked.rotations.length - 1, time * fps));
  const i = Math.min(baked.rotations.length - 2, Math.floor(f));
  const s = f - i;
  const rotations = baked.rotations[i].map((q, j) => SLERP(q, baked.rotations[i + 1][j], s));
  const a = baked.rootTranslation[i];
  const b = baked.rootTranslation[i + 1] || a;
  return {
    rotations,
    rootTranslation: [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s],
  };
}

export function applyClipPose(model, baked, time) {
  const pose = sampleBaked(baked, time);
  applyRigPose(model, pose.rotations, pose.rootTranslation);
}

export function applyChinUpFrame(model, clip, time) {
  const fps = clip.fps;
  const f = Math.max(0, Math.min(clip.frames - 1, time * fps));
  const i = Math.min(clip.frames - 2, Math.floor(f));
  const s = f - i;
  const rotations = model.rig.joints.map((j, k) => {
    const arr = clip.rotations[j.name];
    if (!arr) return new THREE.Quaternion();
    const a = new THREE.Quaternion(...arr[i]);
    const b = new THREE.Quaternion(...arr[i + 1]);
    return SLERP(a, b, s);
  });
  const a = clip.rootTranslation[i];
  const b = clip.rootTranslation[i + 1] || a;
  applyRigPose(model, rotations, [
    a[0] + (b[0] - a[0]) * s,
    a[1] + (b[1] - a[1]) * s,
    a[2] + (b[2] - a[2]) * s,
  ]);
}

export { CORRECT, FAULT };
