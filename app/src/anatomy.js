import * as THREE from 'three';
import { heatColorJs } from './materials.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

function makeFiberTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, c.height);
  grad.addColorStop(0, '#d9c9ad');
  grad.addColorStop(0.45, '#f4ead8');
  grad.addColorStop(1, '#cdbb9d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, c.width, c.height);
  let seed = 1;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  for (let i = 0; i < 240; i++) {
    const y = rnd() * c.height;
    const alpha = 0.05 + rnd() * 0.18;
    const light = rnd() > 0.5;
    ctx.strokeStyle = light ? `rgba(255,250,236,${alpha})` : `rgba(108,84,58,${alpha * 0.75})`;
    ctx.lineWidth = 0.6 + rnd() * 1.6;
    ctx.beginPath();
    ctx.moveTo(0, y);
    let yy = y;
    for (let x = 0; x <= c.width; x += 16) {
      yy += (rnd() - 0.5) * 2.2;
      ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeGlowTexture(inner = 'rgba(255,255,255,1)', mid = 'rgba(255,140,80,0.55)') {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, inner);
  g.addColorStop(0.28, mid);
  g.addColorStop(0.62, 'rgba(255,80,40,0.12)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeTendonGeometry(segments, radial) {
  const geom = new THREE.BufferGeometry();
  const count = (segments + 1) * (radial + 1);
  const positions = new Float32Array(count * 3);
  const normals = new Float32Array(count * 3);
  const uvs = new Float32Array(count * 2);
  const indices = [];
  for (let i = 0; i <= segments; i++) {
    for (let j = 0; j <= radial; j++) {
      const k = i * (radial + 1) + j;
      uvs[k * 2] = i / segments;
      uvs[k * 2 + 1] = j / radial;
    }
  }
  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < radial; j++) {
      const a = i * (radial + 1) + j;
      const b = (i + 1) * (radial + 1) + j;
      const c = (i + 1) * (radial + 1) + j + 1;
      const d = i * (radial + 1) + j + 1;
      indices.push(a, b, d, b, c, d);
    }
  }
  geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geom.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.userData = { segments, radial };
  return geom;
}

function updateTendonGeometry(geom, curve, radiusFn) {
  const { segments, radial } = geom.userData;
  const pos = geom.attributes.position.array;
  const nor = geom.attributes.normal.array;
  const frames = curve.computeFrenetFrames(segments, false);
  const point = new THREE.Vector3();
  const n = new THREE.Vector3();
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    curve.getPointAt(t, point);
    const radius = radiusFn(t);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    for (let j = 0; j <= radial; j++) {
      const ang = (j / radial) * Math.PI * 2;
      const cx = Math.cos(ang);
      const sx = Math.sin(ang);
      n.copy(N).multiplyScalar(cx).addScaledVector(B, sx).normalize();
      const k = (i * (radial + 1) + j) * 3;
      pos[k] = point.x + n.x * radius;
      pos[k + 1] = point.y + n.y * radius;
      pos[k + 2] = point.z + n.z * radius;
      nor[k] = n.x;
      nor[k + 1] = n.y;
      nor[k + 2] = n.z;
    }
  }
  geom.attributes.position.needsUpdate = true;
  geom.attributes.normal.needsUpdate = true;
  geom.computeBoundingSphere();
}

function localPoint(bone, world) {
  return bone.worldToLocal(world.clone());
}

function localQuat(bone, worldQuat) {
  const inv = new THREE.Quaternion();
  bone.getWorldQuaternion(inv);
  return inv.invert().multiply(worldQuat);
}

export class OverlayAnatomy {
  constructor(model) {
    this.model = model;
    this.scene = model.scene;
    this.bones = model.boneByName;
    this.scapula = this.bones.get('scapula_r');
    this.humerus = this.bones.get('upper_arm_r');
    this.forearm = this.bones.get('forearm_r');
    this.root = new THREE.Group();
    this.root.name = 'overlay-anatomy';
    this.scene.add(this.root);

    this.fiberTex = makeFiberTexture();
    this.materials = {};
    this.parts = {};
    this.anchors = {};
    this.visible = true;
    this.stress = { biceps: 0, supraspinatus: 0, labrum: 0, bursa: 0 };
    this._build();
    this.setVisible(true);
    this.update();
  }

  _build() {
    const scap = this.scapula;
    const hum = this.humerus;

    // --- Labrum: a pear-shaped fibrocartilage ring around the glenoid rim.
    {
      const glenoid = V(-0.1645, 1.315, 0.0755);
      const normal = V(-0.93, -0.06, 0.36).normalize();
      const geom = new THREE.TorusGeometry(0.0238, 0.0039, 18, 96);
      // pear shape: slightly taller and with a fuller inferior rim
      const p = geom.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i);
        const y = p.getY(i);
        const yy = y * 1.14;
        const lift = y < 0 ? 0.0015 : 0;
        p.setXYZ(i, x, yy, p.getZ(i) + lift);
      }
      geom.computeVertexNormals();
      const mat = new THREE.MeshPhysicalMaterial({
        color: 0xd8c8ad,
        roughness: 0.26,
        clearcoat: 0.75,
        clearcoatRoughness: 0.2,
        emissive: 0x000000,
        emissiveIntensity: 0,
        sheen: 0.8,
        sheenColor: new THREE.Color('#ffe6d0'),
      });
      const mesh = new THREE.Mesh(geom, mat);
      mesh.position.copy(localPoint(scap, glenoid));
      mesh.quaternion.copy(localQuat(scap, new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), normal)));
      mesh.scale.set(0.96, 1.0, 1.0);
      mesh.castShadow = false;
      mesh.renderOrder = 3;
      scap.add(mesh);
      this.parts.labrum = mesh;
      this.materials.labrum = mat;
      this.anchors.labrumCenter = { bone: scap, local: localPoint(scap, glenoid) };
    }

    // --- Coracoacromial ligament: the arch above the subacromial space.
    {
      const curve = new THREE.CatmullRomCurve3([
        V(-0.1335, 1.3215, 0.1015),
        V(-0.1395, 1.3395, 0.0915),
        V(-0.1475, 1.3485, 0.0795),
        V(-0.1565, 1.3505, 0.0715),
      ]);
      const geom = makeTendonGeometry(28, 10);
      const mat = new THREE.MeshPhysicalMaterial({
        color: 0xd8cdb7,
        roughness: 0.34,
        clearcoat: 0.45,
        transparent: true,
        opacity: 0.94,
        map: this.fiberTex,
      });
      const mesh = new THREE.Mesh(geom, mat);
      updateTendonGeometry(geom, curve, (t) => 0.0022 + 0.0009 * Math.sin(Math.PI * t));
      mesh.matrixAutoUpdate = false;
      scap.updateMatrixWorld(true);
      // static curve defined in rest-world space; attach to the scapula in its local space.
      const pointsLocal = curve.points.map((p) => localPoint(scap, p));
      const localCurve = new THREE.CatmullRomCurve3(pointsLocal);
      updateTendonGeometry(geom, localCurve, (t) => 0.0022 + 0.0009 * Math.sin(Math.PI * t));
      mesh.matrixAutoUpdate = true;
      scap.add(mesh);
      this.parts.arch = mesh;
      this.materials.arch = mat;
      this.anchors.acromion = { bone: scap, local: localPoint(scap, V(-0.148, 1.351, 0.074)) };
      this.anchors.coracoid = { bone: scap, local: localPoint(scap, V(-0.1335, 1.3215, 0.1015)) };
    }

    // --- Bursa: the subacromial bursa, a thin fluid-filled cushion.
    {
      const geom = new THREE.SphereGeometry(1, 28, 18);
      const mat = new THREE.MeshPhysicalMaterial({
        color: 0x8ed3e8,
        roughness: 0.16,
        clearcoat: 0.8,
        transparent: true,
        opacity: 0.3,
        depthWrite: false,
        emissive: 0x000000,
        emissiveIntensity: 0,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(geom, mat);
      mesh.position.copy(localPoint(scap, V(-0.1785, 1.3435, 0.0785)));
      mesh.scale.set(0.026, 0.0065, 0.033);
      mesh.renderOrder = 2;
      scap.add(mesh);
      this.parts.bursa = mesh;
      this.materials.bursa = mat;
      this.anchors.subacromial = { bone: scap, local: localPoint(scap, V(-0.1775, 1.3425, 0.078)) };
    }

    // --- Supraspinatus tendon (dynamic): lateral muscle to the greater tuberosity.
    {
      const geom = makeTendonGeometry(26, 10);
      const mat = new THREE.MeshPhysicalMaterial({
        color: 0xe9dcc1,
        roughness: 0.24,
        clearcoat: 0.85,
        clearcoatRoughness: 0.18,
        map: this.fiberTex,
        emissive: 0x000000,
        emissiveIntensity: 0,
        sheen: 0.9,
        sheenColor: new THREE.Color('#fff0da'),
      });
      const mesh = new THREE.Mesh(geom, mat);
      mesh.frustumCulled = false;
      mesh.renderOrder = 2;
      this.root.add(mesh);
      this.parts.supraspinatusTendon = mesh;
      this.materials.supraspinatusTendon = mat;
      this.supraspinatusPoints = {
        scap: [localPoint(scap, V(-0.168, 1.3375, 0.071)), localPoint(scap, V(-0.1775, 1.3415, 0.077))],
        hum: [localPoint(hum, V(-0.188, 1.3305, 0.0825))],
      };
    }

    // --- Long head of biceps tendon (dynamic): supraglenoid anchor, over the head, through the groove.
    {
      const geom = makeTendonGeometry(56, 12);
      const mat = new THREE.MeshPhysicalMaterial({
        color: 0xefe2c9,
        roughness: 0.22,
        clearcoat: 0.9,
        clearcoatRoughness: 0.16,
        map: this.fiberTex,
        emissive: 0x000000,
        emissiveIntensity: 0,
        sheen: 1.0,
        sheenColor: new THREE.Color('#fff1dc'),
      });
      const mesh = new THREE.Mesh(geom, mat);
      mesh.frustumCulled = false;
      mesh.renderOrder = 2;
      this.root.add(mesh);
      this.parts.bicepsTendon = mesh;
      this.materials.bicepsTendon = mat;
      this.bicepsPoints = {
        scap: [localPoint(scap, V(-0.1535, 1.3385, 0.0765))],
        hum: [
          localPoint(hum, V(-0.1655, 1.338, 0.0905)),
          localPoint(hum, V(-0.176, 1.307, 0.1005)),
          localPoint(hum, V(-0.186, 1.252, 0.1045)),
          localPoint(hum, V(-0.201, 1.176, 0.0995)),
        ],
      };
      this.anchors.bicepsAnchor = { bone: scap, local: localPoint(scap, V(-0.1535, 1.3385, 0.0765)) };
      this.anchors.bicepsGroove = { bone: hum, local: localPoint(hum, V(-0.176, 1.307, 0.1005)) };
      this.anchors.bicepsMid = { bone: hum, local: localPoint(hum, V(-0.186, 1.252, 0.1045)) };
      this.anchors.humeralHead = { bone: hum, local: localPoint(hum, V(-0.166, 1.333, 0.079)) };
    }

    // --- Biceps pulley / transverse ligament at the groove.
    {
      const geom = new THREE.TorusGeometry(0.0058, 0.0014, 12, 48);
      const mat = new THREE.MeshPhysicalMaterial({
        color: 0xd9cdb5,
        roughness: 0.3,
        clearcoat: 0.55,
        transparent: true,
        opacity: 0.95,
        map: this.fiberTex,
      });
      const mesh = new THREE.Mesh(geom, mat);
      const p = localPoint(hum, V(-0.180, 1.283, 0.1025));
      mesh.position.copy(p);
      // The band wraps the tendon, so its axis follows the tendon (roughly down the arm).
      const axis = V(0.18, 0.96, -0.2).normalize();
      mesh.quaternion.copy(localQuat(hum, new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), axis)));
      mesh.renderOrder = 2;
      hum.add(mesh);
      this.parts.pulley = mesh;
      this.materials.pulley = mat;
    }

    // --- Biceps anchor glow bead at the supraglenoid origin.
    {
      const geom = new THREE.SphereGeometry(0.0045, 20, 14);
      const mat = new THREE.MeshBasicMaterial({
        color: 0x9fe8ff,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(geom, mat);
      mesh.position.copy(this.anchors.bicepsAnchor.local);
      mesh.renderOrder = 4;
      scap.add(mesh);
      this.parts.anchorBead = mesh;
      this.materials.anchorBead = mat;
    }

    // --- Hotspot glow sprites: subacromial compression and biceps tendon traction.
    {
      this.glowTex = makeGlowTexture('rgba(255,255,255,1)', 'rgba(255,120,50,0.6)');
      this.glowTexCool = makeGlowTexture('rgba(255,255,255,1)', 'rgba(80,190,255,0.45)');
      const make = (tex, order) => {
        const mat = new THREE.SpriteMaterial({
          map: tex,
          color: 0xff6a3a,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthTest: false,
          depthWrite: false,
        });
        const sprite = new THREE.Sprite(mat);
        sprite.renderOrder = order;
        sprite.scale.setScalar(0.08);
        sprite.visible = false;
        this.root.add(sprite);
        return sprite;
      };
      this.parts.glowSubacromial = make(this.glowTex, 8);
      this.parts.glowBiceps = make(this.glowTex, 9);
      this.materials.glowSubacromial = this.parts.glowSubacromial.material;
      this.materials.glowBiceps = this.parts.glowBiceps.material;
    }
  }

  setVisible(visible) {
    this.visible = visible;
    this.root.visible = visible;
    for (const name of ['glowSubacromial', 'glowBiceps']) {
      const mesh = this.parts[name];
      if (mesh) mesh.visible = visible;
    }
    for (const name of ['labrum', 'arch', 'bursa', 'pulley', 'anchorBead']) {
      const mesh = this.parts[name];
      if (mesh) mesh.visible = visible;
    }
    for (const name of ['bicepsTendon', 'supraspinatusTendon']) {
      const mesh = this.parts[name];
      if (mesh) mesh.visible = visible;
    }
  }

  setParts(flags) {
    for (const [name, on] of Object.entries(flags)) {
      const mesh = this.parts[name];
      if (mesh) mesh.visible = on && this.visible;
    }
  }

  getTendonPoint(which, t = 0.4) {
    const curve = which === 'biceps' ? this.bicepsCurve : this.supraspinatusCurve;
    return curve ? curve.getPointAt(t, new THREE.Vector3()) : new THREE.Vector3();
  }

  _point(anchor) {
    return anchor.bone.localToWorld(anchor.local.clone());
  }

  getAnchor(name) {
    const a = this.anchors[name];
    return a ? this._point(a) : new THREE.Vector3();
  }

  setStress(name, value) {
    this.stress[name] = value;
  }

  _tint(mat, value, baseColor = 0xe9dcc1) {
    const s = Math.max(0, Math.min(1, value));
    const heat = heatColorJs(s);
    if (s > 0.04) {
      mat.emissive.copy(heat);
      mat.emissiveIntensity = 0.04 + s * 0.55;
      mat.color.copy(new THREE.Color(baseColor).lerp(heat, Math.min(0.34, s * 0.34)));
    } else {
      mat.emissive.setRGB(0, 0, 0);
      mat.emissiveIntensity = 0;
      mat.color.set(baseColor);
    }
  }

  update(time = 0) {
    if (!this.visible) return;
    const scap = this.scapula;
    const hum = this.humerus;
    const pulse = 1 + Math.sin(time * 3.2) * 0.035;

    // Long head of biceps path.
    {
      const pts = [
        scap.localToWorld(this.bicepsPoints.scap[0].clone()),
        ...this.bicepsPoints.hum.map((p) => hum.localToWorld(p.clone())),
      ];
      const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.35);
      const geom = this.parts.bicepsTendon.geometry;
      updateTendonGeometry(geom, curve, (t) => {
        const base = 0.0018 + 0.0028 * Math.pow(t, 1.25) + 0.0005 * Math.sin(Math.PI * t);
        const taper = Math.min(1, t / 0.06, (1 - t) / 0.03);
        return base * (0.7 + 0.3 * Math.max(0, taper));
      });
      this._tint(this.materials.bicepsTendon, this.stress.biceps, 0xefe2c9);
      this.bicepsCurve = curve;
    }

    // Supraspinatus tendon.
    {
      const pts = [
        scap.localToWorld(this.supraspinatusPoints.scap[0].clone()),
        scap.localToWorld(this.supraspinatusPoints.scap[1].clone()),
        hum.localToWorld(this.supraspinatusPoints.hum[0].clone()),
      ];
      const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.35);
      const geom = this.parts.supraspinatusTendon.geometry;
      updateTendonGeometry(geom, curve, (t) => 0.0038 - 0.0012 * t + 0.0003 * Math.sin(Math.PI * t));
      this._tint(this.materials.supraspinatusTendon, this.stress.supraspinatus, 0xe9dcc1);
      this.supraspinatusCurve = curve;
    }

    // Labrum.
    {
      const mat = this.materials.labrum;
      const s = Math.max(0, Math.min(1, this.stress.labrum));
      const heat = heatColorJs(s);
      mat.emissive.copy(heat);
      mat.emissiveIntensity = s * 0.55;
      mat.color.set(0xd8c8ad).lerp(heat, Math.min(0.36, s * 0.4));
    }

    // Bursa.
    {
      const mat = this.materials.bursa;
      const s = Math.max(0, Math.min(1, this.stress.bursa));
      const heat = heatColorJs(s);
      mat.color.set(0x8ed3e8).lerp(heat, s * 0.85);
      mat.emissive.copy(heat);
      mat.emissiveIntensity = s * 0.4;
      mat.opacity = 0.2 + s * 0.2;
      const grow = 1 + s * 0.12;
      this.parts.bursa.scale.set(0.026 * grow, 0.0065 * grow, 0.033 * grow);
    }

    // Anchor bead.
    {
      const s = Math.max(this.stress.labrum, this.stress.biceps * 0.8);
      const mat = this.materials.anchorBead;
      const heat = heatColorJs(Math.max(0.45, s));
      mat.color.copy(heat);
      mat.opacity = 0.2 + 0.3 * s;
      this.parts.anchorBead.scale.setScalar((0.65 + 0.5 * s) * pulse);
    }

    // Hotspot glows (visible when the overlay is shown and stress is high).
    {
      const sb = Math.max(0, Math.min(1, this.stress.bursa));
      const bs = Math.max(0, Math.min(1, this.stress.biceps));
      const gs = this.parts.glowSubacromial;
      const gb = this.parts.glowBiceps;
      gs.position.copy(this._point(this.anchors.subacromial));
      gb.position.copy(this._point(this.anchors.bicepsGroove));
      gs.visible = this.visible && this.parts.bursa.visible;
      gb.visible = this.visible && this.parts.bicepsTendon.visible;
      gs.material.opacity = sb * 0.13 * (0.85 + 0.15 * pulse);
      gs.material.color.copy(heatColorJs(sb));
      gs.scale.setScalar(0.028 + 0.062 * sb);
      gb.material.opacity = bs * 0.10 * (0.85 + 0.15 * pulse);
      gb.material.color.copy(heatColorJs(bs));
      gb.scale.setScalar(0.024 + 0.052 * bs);
    }
  }
}
