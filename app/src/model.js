import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Palette, CellFields, makeAnatomyMaterial, makeVeilMaterial } from './materials.js';
import { Rig } from './engine/rig.ts';

export async function loadRig() {
  const loader = new GLTFLoader();
  const [meta, gltf] = await Promise.all([
    fetch('/models/human-muscle-rig.json').then((r) => r.json()),
    loader.loadAsync('/models/human-muscle-rig.glb'),
  ]);

  const skinned = [];
  gltf.scene.traverse((o) => {
    if (o.isSkinnedMesh) skinned.push(o);
  });

  const palette = new Palette(meta);
  palette.reset();
  const cells = new CellFields(meta);

  const layers = meta.layers;
  const layerMeshes = {};
  const materials = {};
  const veils = {};
  const layerOrder = layers.slice().sort((a, b) => a.index - b.index);
  // The GLB holds one primitive per layer, in the order of the metadata layers.
  skinned.forEach((mesh, i) => {
    const layer = layerOrder[i] || layers[Math.min(i, layers.length - 1)];
    const kind = layer.id === 'muscles' ? 'muscle' : layer.id === 'bones' ? 'bone' : layer.id === 'connective' ? 'connective' : 'shell';
    const mat = makeAnatomyMaterial(kind, { palette: palette.texture, ...cells }, {
      material: {
        roughness: kind === 'bone' ? 0.68 : kind === 'connective' ? 0.36 : 0.5,
        clearcoat: kind === 'bone' ? 0.05 : kind === 'connective' ? 0.5 : 0.28,
        clearcoatRoughness: 0.35,
      },
      rim: kind === 'bone' ? '#ffd7a8' : '#8ed8ff',
      rimStrength: kind === 'bone' ? 0.06 : 0.12,
    });
    mesh.material = mat;
    mesh.frustumCulled = false;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.name = layer.id;
    layerMeshes[layer.id] = mesh;
    materials[layer.id] = mat;
    // Translucent ghost layer for x-ray / cutaway views (shares geometry and skeleton).
    if (layer.id !== 'shell') {
      const veilMat = makeVeilMaterial(
        { palette: palette.texture, ...cells },
        layer.id === 'bones' ? '#9fc6d8' : '#5f9fb9',
        layer.id === 'bones' ? 0.18 : layer.id === 'connective' ? 0.2 : 0.11,
      );
      const veil = new THREE.SkinnedMesh(mesh.geometry, veilMat);
      veil.position.copy(mesh.position);
      veil.quaternion.copy(mesh.quaternion);
      veil.scale.copy(mesh.scale);
      veil.frustumCulled = false;
      veil.castShadow = false;
      veil.receiveShadow = false;
      veil.visible = false;
      mesh.parent.add(veil);
      veil.bind(mesh.skeleton, mesh.bindMatrix);
      veil.name = layer.id + '-veil';
      veils[layer.id] = { mesh: veil, material: veilMat };
    }
  });

  const bones = [];
  gltf.scene.traverse((o) => {
    if (o.isBone) bones.push(o);
  });
  const rest = new Map();
  for (const bone of bones) {
    rest.set(bone.name, {
      position: bone.position.clone(),
      quaternion: bone.quaternion.clone(),
      scale: bone.scale.clone(),
    });
  }
  const boneByName = new Map(bones.map((b) => [b.name, b]));
  const root = boneByName.get('root');
  const rig = new Rig(meta);

  const model = {
    meta,
    scene: gltf.scene,
    skinned,
    layerMeshes,
    materials,
    veils,
    bones,
    boneByName,
    rest,
    root,
    rig,
    palette,
    cells,
  };

  applyRest(model);
  return model;
}

export function applyRest(model) {
  for (const bone of model.bones) {
    const r = model.rest.get(bone.name);
    bone.position.copy(r.position);
    bone.quaternion.copy(r.quaternion);
    bone.scale.copy(r.scale);
  }
  model.root.position.copy(model.rest.get('root').position);
  model.scene.updateMatrixWorld(true);
  for (const mesh of Object.values(model.layerMeshes)) mesh.skeleton.update();
}

/**
 * Apply local joint rotations (one THREE.Quaternion per joint, in metadata joint order) and a root offset.
 */
export function applyRigPose(model, rotations, rootTranslation = [0, 0, 0]) {
  for (const joint of model.rig.joints) {
    const bone = model.boneByName.get(joint.name);
    if (!bone) continue;
    const q = rotations[joint.index];
    if (q) bone.quaternion.copy(q);
    else bone.quaternion.identity();
  }
  const restRoot = model.rest.get('root');
  model.root.position.set(
    restRoot.position.x + rootTranslation[0],
    restRoot.position.y + rootTranslation[1],
    restRoot.position.z + rootTranslation[2],
  );
  model.scene.updateMatrixWorld(true);
  for (const mesh of Object.values(model.layerMeshes)) mesh.skeleton.update();
  for (const { mesh } of Object.values(model.veils)) mesh.skeleton.update();
}

export function applyBakedPose(model, pose) {
  const rot = model.rig.joints.map((j) => {
    const q = pose.rotations?.[j.name];
    return q ? new THREE.Quaternion(q[0], q[1], q[2], q[3]) : new THREE.Quaternion();
  });
  applyRigPose(model, rot, pose.rootTranslation || [0, 0, 0]);
}

export async function loadBar() {
  const gltf = await new GLTFLoader().loadAsync('/models/human-muscle-rig.setup.pullup_bar.glb');
  const steel = new THREE.MeshStandardMaterial({
    color: 0xbfc9d4,
    roughness: 0.23,
    metalness: 0.95,
    envMapIntensity: 1.1,
  });
  const dark = new THREE.MeshStandardMaterial({ color: 0x252a34, roughness: 0.4, metalness: 0.85 });
  gltf.scene.traverse((o) => {
    if (!o.isMesh) return;
    o.material = /bar|collar/i.test(o.name) ? steel : dark;
    o.castShadow = true;
    o.receiveShadow = true;
    o.frustumCulled = false;
  });
  return gltf.scene;
}

export function worldPoint(bone, local) {
  return bone.localToWorld(local.clone());
}

export function boneWorldPos(model, name) {
  return new THREE.Vector3().setFromMatrixPosition(model.boneByName.get(name).matrixWorld);
}

export function jointWorld(model, name, offset = [0, 0, 0]) {
  const bone = model.boneByName.get(name);
  const p = new THREE.Vector3(offset[0], offset[1], offset[2]);
  return p.applyMatrix4(bone.matrixWorld);
}

export function anchorWorld(model, anchorName, translation = [0, 0, 0]) {
  const a = model.meta.anchors[anchorName];
  const bone = model.boneByName.get(a.joint);
  const p = new THREE.Vector3(...a.offset).applyMatrix4(bone.matrixWorld);
  p.x += translation[0];
  p.y += translation[1];
  p.z += translation[2];
  return p;
}

/** Show the ghost veil of the given layers; hidden ghost cells are drawn only by the veil. */
export function setVeil(model, active) {
  for (const { mesh } of Object.values(model.veils)) mesh.visible = active;
  if (active) model.scene.updateMatrixWorld(true);
}

export function updateVeilSkeletons(model) {
  for (const { mesh } of Object.values(model.veils)) mesh.skeleton.update();
}
