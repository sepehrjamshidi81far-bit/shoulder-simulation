import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

function canvasTexture(draw, w = 2048, h = 2048) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function makeBackdropTexture() {
  return canvasTexture((ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#020407');
    g.addColorStop(0.45, '#060b12');
    g.addColorStop(1, '#020407');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const r = ctx.createRadialGradient(w * 0.52, h * 0.44, 20, w * 0.52, h * 0.44, w * 0.55);
    r.addColorStop(0, 'rgba(24,48,64,0.34)');
    r.addColorStop(0.35, 'rgba(11,25,36,0.22)');
    r.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = r;
    ctx.fillRect(0, 0, w, h);
    // faint architectural grid
    ctx.strokeStyle = 'rgba(120,190,215,0.028)';
    ctx.lineWidth = 1.2;
    for (let x = 0; x < w; x += 128) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 128) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    // survey arcs behind the figure
    ctx.translate(w * 0.52, h * 0.45);
    for (const [rad, alpha] of [
      [w * 0.16, 0.17],
      [w * 0.23, 0.11],
      [w * 0.31, 0.07],
    ]) {
      ctx.beginPath();
      ctx.arc(0, 0, rad, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(98,196,224,${alpha * 0.55})`;
      ctx.lineWidth = 2.2;
      ctx.stroke();
    }
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      const inner = w * 0.226;
      const outer = inner + (i % 6 === 0 ? 28 : 12);
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
      ctx.lineTo(Math.cos(a) * outer, Math.sin(a) * outer);
      ctx.strokeStyle = 'rgba(112,208,232,0.07)';
      ctx.lineWidth = i % 6 === 0 ? 2 : 1;
      ctx.stroke();
    }
  });
}

function makeFloorGridTexture() {
  return canvasTexture((ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2;
    const cy = h / 2;
    ctx.translate(cx, cy);
    // polar grid
    for (let r = w * 0.045; r < w * 0.62; r += w * 0.045) {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(97,198,219,${r < w * 0.2 ? 0.07 : 0.03})`;
      ctx.lineWidth = r < w * 0.2 ? 2.4 : 1.4;
      ctx.stroke();
    }
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * w * 0.1, Math.sin(a) * w * 0.1);
      ctx.lineTo(Math.cos(a) * w * 0.36, Math.sin(a) * w * 0.36);
      ctx.strokeStyle = 'rgba(91,178,203,0.035)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    // cartesian fallback grid
    ctx.strokeStyle = 'rgba(80,140,165,0.022)';
    ctx.lineWidth = 1;
    for (let i = -w; i <= w; i += 96) {
      ctx.beginPath();
      ctx.moveTo(i, -h);
      ctx.lineTo(i, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-w, i);
      ctx.lineTo(w, i);
      ctx.stroke();
    }
  });
}

function makeGlowTexture() {
  return canvasTexture((ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.25, 'rgba(160,230,255,0.7)');
    g.addColorStop(0.55, 'rgba(60,140,180,0.2)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }, 128, 128);
}

export class Stage {
  constructor(container) {
    this.container = container;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x04070c);
    this.scene.fog = new THREE.FogExp2(0x04070c, 0.028);
    this.camera = new THREE.PerspectiveCamera(34, 1, 0.02, 60);
    this.camera.position.set(1.4, 1.9, 4.2);
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.92;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(this.renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;
    this.scene.environmentIntensity = 0.045;

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.minDistance = 0.22;
    this.controls.maxDistance = 9;
    this.controls.target.set(0, 1.7, 0);
    this.controls.enablePan = true;
    this.controls.zoomSpeed = 0.75;
    this.controls.rotateSpeed = 0.55;

    this._buildLights();
    this._buildEnvironment();

    this.composer = new EffectComposer(this.renderer);
    this.renderPass = new RenderPass(this.scene, this.camera);
    this.composer.addPass(this.renderPass);
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.15, 0.38, 1.2);
    this.composer.addPass(this.bloomPass);
    this.outputPass = new OutputPass();
    this.composer.addPass(this.outputPass);

    this.autoCamera = true;
    this.controls.addEventListener('start', () => {
      this.userOrbiting = true;
      this.onUserOrbit?.();
    });
    this.controls.addEventListener('end', () => {
      this.userOrbiting = false;
    });
    this.resize();
  }

  _buildLights() {
    const key = new THREE.DirectionalLight(0xffd7b6, 1.5);
    key.position.set(-2.6, 4.6, 3.9);
    key.target.position.set(-0.1, 1.45, 0);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -2.4;
    key.shadow.camera.right = 2.4;
    key.shadow.camera.top = 2.8;
    key.shadow.camera.bottom = -1.6;
    key.shadow.camera.near = 0.5;
    key.shadow.camera.far = 12;
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.025;
    key.shadow.radius = 2.5;
    this.scene.add(key, key.target);
    this.keyLight = key;

    const fill = new THREE.DirectionalLight(0x7fd8ff, 0.35);
    fill.position.set(3.2, 2.4, 2.6);
    fill.target.position.set(0, 1.5, 0);
    this.scene.add(fill, fill.target);
    this.fillLight = fill;

    const rim = new THREE.DirectionalLight(0xa9dcff, 1.0);
    rim.position.set(1.0, 3.4, -3.6);
    rim.target.position.set(-0.15, 1.5, 0.05);
    this.scene.add(rim, rim.target);
    this.rimLight = rim;

    const backWarm = new THREE.DirectionalLight(0xff8c5a, 0.35);
    backWarm.position.set(-2.8, 2.2, -2.2);
    backWarm.target.position.set(0, 1.2, 0);
    this.scene.add(backWarm, backWarm.target);

    const hemi = new THREE.HemisphereLight(0x8bb8d6, 0x1b0f0c, 0.18);
    this.scene.add(hemi);

    this.focusLight = new THREE.SpotLight(0xffe0c2, 0, 10, 0.4, 0.9, 1.2);
    this.focusLight.position.set(-1.2, 2.9, 1.8);
    this.focusLight.target.position.set(-0.18, 1.75, 0.05);
    this.scene.add(this.focusLight, this.focusLight.target);
  }

  _buildEnvironment() {
    this.env = {};
    // backdrop plane
    const backdrop = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 10),
      new THREE.MeshBasicMaterial({ map: makeBackdropTexture(), fog: false, depthWrite: false, color: 0x8fa2b2 }),
    );
    backdrop.position.set(0, 2.0, -4.2);
    backdrop.renderOrder = -10;
    this.scene.add(backdrop);
    this.env.backdrop = backdrop;

    // floor
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(9, 96),
      new THREE.MeshStandardMaterial({
        color: 0x020408,
        roughness: 0.95,
        metalness: 0.0,
        envMapIntensity: 0.05,
      }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);
    this.env.floor = floor;

    const gridMat = new THREE.MeshBasicMaterial({
      map: makeFloorGridTexture(),
      transparent: true,
      opacity: 0.38,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    });
    const grid = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 7.2), gridMat);
    grid.rotation.x = -Math.PI / 2;
    grid.position.y = 0.003;
    this.scene.add(grid);
    this.env.grid = grid;

    // giant halo ring vertical behind figure
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(2.2, 0.006, 8, 180),
      new THREE.MeshBasicMaterial({
        color: 0x4ab9dd,
        transparent: true,
        opacity: 0.22,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    halo.position.set(0.0, 1.65, -2.5);
    this.scene.add(halo);
    this.env.halo = halo;
    const halo2 = halo.clone();
    halo2.scale.setScalar(1.16);
    halo2.material = halo.material.clone();
    halo2.material.opacity = 0.12;
    this.scene.add(halo2);
    this.env.halo2 = halo2;

    // particles / dust
    const count = 900;
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    let s = 13;
    const rnd = () => {
      s = (s * 1664525 + 1013904223) % 4294967296;
      return s / 4294967296;
    };
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rnd() - 0.5) * 7.5;
      positions[i * 3 + 1] = 0.2 + rnd() * 4.4;
      positions[i * 3 + 2] = -2.8 + rnd() * 5.5;
      sizes[i] = 0.008 + rnd() * 0.022;
    }
    const pg = new THREE.BufferGeometry();
    pg.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    pg.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    const pm = new THREE.PointsMaterial({
      map: makeGlowTexture(),
      color: 0x8cd5ea,
      transparent: true,
      opacity: 0.45,
      size: 0.028,
      sizeAttenuation: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      alphaTest: 0.01,
    });
    this.dust = new THREE.Points(pg, pm);
    this.scene.add(this.dust);
    this.env.dust = this.dust;

    // volumetric-ish light shafts
    const shaftMat = new THREE.MeshBasicMaterial({
      color: 0x2e7996,
      transparent: true,
      opacity: 0.008,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.env.shafts = [];
    for (const [x, z, rot, w] of [
      [-1.6, -1.4, 0.25, 0.5],
      [1.9, -2.1, -0.18, 0.38],
      [-0.2, -2.8, 0.05, 0.65],
    ]) {
      const shaft = new THREE.Mesh(new THREE.ConeGeometry(w, 6.4, 32, 1, true), shaftMat);
      shaft.position.set(x, 3.1, z);
      shaft.rotation.z = rot;
      shaft.renderOrder = -2;
      this.scene.add(shaft);
      this.env.shafts.push(shaft);
    }
    // a very soft camera-side fill that can be raised for the deep specimen view
    this.anatomyLight = new THREE.PointLight(0xffead8, 0, 3.2, 2);
    this.camera.add(this.anatomyLight);
    this.scene.add(this.camera);
  }

  resize() {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.composer.setSize(w, h);
    this.bloomPass?.resolution.set(w, h);
  }

  render(time, updateControls = true) {
    if (updateControls) this.controls.update();
    if (this.dust) {
      this.dust.rotation.y = time * 0.006;
      this.dust.position.y = Math.sin(time * 0.14) * 0.025;
    }
    this.composer.render();
  }
}
