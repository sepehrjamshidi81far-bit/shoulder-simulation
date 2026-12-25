import * as THREE from 'three';

export const CELL_COUNT = 512;

const MUSCLE_GROUPS = {
  rotator_cuff: [167, 66, 58],
  shoulders: [178, 78, 64],
  chest: [165, 64, 56],
  biceps: [172, 70, 58],
  triceps: [162, 66, 58],
  lats: [154, 62, 56],
  traps: [158, 64, 58],
  upper_back: [160, 64, 58],
  serratus: [170, 68, 56],
  forearm_flexors: [150, 61, 56],
  forearm_extensors: [146, 58, 54],
  neck: [150, 64, 58],
  abs: [155, 61, 55],
  obliques: [150, 58, 52],
  lower_back: [148, 60, 55],
  glutes: [150, 60, 56],
  quads: [152, 61, 55],
  hamstrings: [146, 58, 53],
  calves: [145, 58, 52],
  adductors: [150, 60, 54],
  hip_flexors: [148, 60, 55],
};

const hash = (str) => {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 1000) / 1000;
};

export function baseColorOf(structure, layer) {
  if (structure?.defaultColor) return structure.defaultColor;
  if (structure?.layer === 'bones' || layer?.id === 'bones') return [231, 222, 201];
  if (structure?.layer === 'connective' || layer?.id === 'connective') return [218, 207, 184];
  if (structure?.layer === 'shell' || layer?.id === 'shell') return [92, 97, 108];
  const id = structure?.id || 'muscle';
  const group = structure?.group || 'muscle';
  const base = MUSCLE_GROUPS[group] || [152, 61, 55];
  const v = (hash(id) - 0.5) * 22;
  const w = (hash(id + 'x') - 0.5) * 10;
  return [clamp(base[0] + v + w), clamp(base[1] + v * 0.35), clamp(base[2] + v * 0.3)];
}

const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));

export class Palette {
  constructor(meta) {
    this.meta = meta;
    const { width, height, cells, cellPixels, rows, shadeMin } = meta.palette;
    this.width = width;
    this.height = height;
    this.rows = rows;
    this.shadeMin = shadeMin;
    this.data = new Uint8Array(width * height * 4);
    this.texture = new THREE.DataTexture(this.data, width, height, THREE.RGBAFormat);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.flipY = false;
    this.texture.minFilter = THREE.LinearFilter;
    this.texture.magFilter = THREE.LinearFilter;
    this.texture.generateMipmaps = false;
    this.cells = cells;
    this.cellPixels = cellPixels;
    this.structures = new Map(meta.structures.map((s) => [s.id, s]));
    this.cellStructures = new Map(meta.structures.map((s) => [s.cell, s]));
    this.layerByCell = new Array(cells).fill(meta.layers[0]);
    for (const layer of meta.layers) {
      const ranges = [layer.cells, ...(layer.moreCells || [])];
      for (const [a, b] of ranges) for (let c = a; c <= b; c++) this.layerByCell[c] = layer;
    }
    this.base = new Map();
    for (let cell = 0; cell < cells; cell++) {
      const s = this.cellStructures.get(cell);
      this.base.set(cell, baseColorOf(s, this.layerByCell[cell]));
    }
  }

  paintCell(cell, rgb, alpha = 255, floor = this.shadeMin) {
    const { rows, cellPixels, width } = this;
    for (let row = 0; row < rows; row++) {
      const f = floor + (1 - floor) * (row / (rows - 1));
      for (let p = 0; p < cellPixels; p++) {
        const i = (row * width + cell * cellPixels + p) * 4;
        this.data[i] = clamp(rgb[0] * f);
        this.data[i + 1] = clamp(rgb[1] * f);
        this.data[i + 2] = clamp(rgb[2] * f);
        this.data[i + 3] = alpha;
      }
    }
  }

  refresh() {
    this.texture.needsUpdate = true;
  }

  reset() {
    for (const [cell, rgb] of this.base) this.paintCell(cell, rgb);
    this.refresh();
  }

  paintCells(cells, rgb, mix = 1) {
    for (const c of cells) {
      const base = this.base.get(c) || [170, 70, 60];
      const out = [
        base[0] * (1 - mix) + rgb[0] * mix,
        base[1] * (1 - mix) + rgb[1] * mix,
        base[2] * (1 - mix) + rgb[2] * mix,
      ];
      this.paintCell(c, out);
    }
    this.refresh();
  }

  /** Darken every cell except the kept ones, so the focus anatomy reads clearly. */
  emphasize(keptIds, dim = 0.38, desat = 0.5, floor = this.shadeMin) {
    const kept = new Set(keptIds);
    for (let cell = 0; cell < this.cells; cell++) {
      const s = this.cellStructures.get(cell);
      const layer = this.layerByCell[cell];
      const base = this.base.get(cell);
      if (!s || kept.has(s.id)) {
        this.paintCell(cell, base, 255, floor);
      } else {
        const lum = base[0] * 0.3 + base[1] * 0.55 + base[2] * 0.15;
        const gray = [lum * 0.7, lum * 0.74, lum * 0.82];
        const rgb = base.map((v, i) => (gray[i] * desat + v * (1 - desat)) * dim);
        this.paintCell(cell, rgb, 255, floor);
      }
      if (!s && layer) this.paintCell(cell, base);
    }
    this.refresh();
  }
}

const HEAT_GLSL = /* glsl */ `
vec3 anatomyHeat(float s) {
  vec3 c0 = vec3(1.00, 0.78, 0.36);
  vec3 c1 = vec3(1.00, 0.50, 0.14);
  vec3 c2 = vec3(1.00, 0.20, 0.10);
  vec3 c3 = vec3(1.00, 0.08, 0.20);
  vec3 c4 = vec3(1.00, 0.94, 0.86);
  if (s < 0.30) return mix(c0, c1, s / 0.30);
  if (s < 0.62) return mix(c1, c2, (s - 0.30) / 0.32);
  if (s < 0.86) return mix(c2, c3, (s - 0.62) / 0.24);
  return mix(c3, c4, clamp((s - 0.86) / 0.14, 0.0, 1.0));
}
`;

export function heatColorJs(s) {
  const stops = [
    [0.0, [1.0, 0.78, 0.36]],
    [0.3, [1.0, 0.5, 0.14]],
    [0.62, [1.0, 0.2, 0.1]],
    [0.86, [1.0, 0.08, 0.2]],
    [1.0, [1.0, 0.94, 0.86]],
  ];
  const t = Math.max(0, Math.min(1, s));
  let i = 0;
  while (i < stops.length - 2 && t > stops[i + 1][0]) i++;
  const [ta, a] = stops[i];
  const [tb, b] = stops[i + 1];
  const f = Math.max(0, Math.min(1, (t - ta) / (tb - ta)));
  return new THREE.Color(
    a[0] + (b[0] - a[0]) * f,
    a[1] + (b[1] - a[1]) * f,
    a[2] + (b[2] - a[2]) * f,
  );
}

export class CellFields {
  constructor(meta) {
    this.structures = new Map(meta.structures.map((s) => [s.id, s]));
    this.accent = new Uint8Array(CELL_COUNT * 4);
    this.stress = new Uint8Array(CELL_COUNT * 4);
    this.hidden = new Uint8Array(CELL_COUNT * 4);
    this.ghost = new Uint8Array(CELL_COUNT * 4);
    this.accentTex = this.#tex(this.accent);
    this.stressTex = this.#tex(this.stress);
    this.hiddenTex = this.#tex(this.hidden);
    this.ghostTex = this.#tex(this.ghost);
    this.byName = new Map();
    for (const s of meta.structures) {
      if (!this.byName.has(s.id)) this.byName.set(s.id, s.cell);
    }
  }

  #tex(data) {
    const t = new THREE.DataTexture(data, CELL_COUNT, 1, THREE.RGBAFormat);
    t.magFilter = THREE.NearestFilter;
    t.minFilter = THREE.NearestFilter;
    t.generateMipmaps = false;
    t.needsUpdate = true;
    return t;
  }

  #set(data, tex, cell, r, g, b, a) {
    const i = cell * 4;
    data[i] = Math.round(r * 255);
    data[i + 1] = Math.round(g * 255);
    data[i + 2] = Math.round(b * 255);
    data[i + 3] = Math.round(a * 255);
    tex.needsUpdate = true;
  }

  setAccent(cell, color, alpha) {
    this.#set(this.accent, this.accentTex, cell, color.r, color.g, color.b, alpha);
  }

  setStress(cell, value) {
    const v = Math.max(0, Math.min(1, value));
    this.#set(this.stress, this.stressTex, cell, v, v, v, 1);
  }

  setHidden(cell, hidden) {
    this.#set(this.hidden, this.hiddenTex, cell, hidden ? 1 : 0, 0, 0, 1);
  }

  clearAccent() {
    this.accent.fill(0);
    this.accentTex.needsUpdate = true;
  }

  clearStress() {
    this.stress.fill(0);
    this.stressTex.needsUpdate = true;
  }

  clearHidden() {
    this.hidden.fill(0);
    this.hiddenTex.needsUpdate = true;
  }

  setGhost(cell, amount) {
    const v = Math.max(0, Math.min(1, amount));
    this.#set(this.ghost, this.ghostTex, cell, v, v, v, 1);
  }

  clearGhost() {
    this.ghost.fill(0);
    this.ghostTex.needsUpdate = true;
  }
}

export function makeAnatomyMaterial(kind, maps, opts = {}) {
  const commonUniforms = {
    uAccent: { value: maps.accentTex },
    uStress: { value: maps.stressTex },
    uHidden: { value: maps.hiddenTex },
    uGhost: { value: maps.ghostTex },
    uAccentStrength: { value: 1.0 },
    uStressStrength: { value: 1.0 },
    uGlow: { value: 1.0 },
    uRimColor: { value: new THREE.Color(opts.rim || '#8ed8ff') },
    uRimStrength: { value: opts.rimStrength ?? 0.12 },
  };
  const params = {
    map: maps.palette,
    roughness: 0.62,
    metalness: 0,
    ...opts.material,
  };
  if (kind === 'muscle') {
    Object.assign(params, {
      roughness: 0.52,
      clearcoat: 0.18,
      clearcoatRoughness: 0.42,
      sheen: 0.22,
      sheenColor: new THREE.Color('#ff9a86'),
      sheenRoughness: 0.7,
      ...opts.material,
    });
  }
  const mat = new THREE.MeshPhysicalMaterial(params);
  mat.alphaHash = true;
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, commonUniforms);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform sampler2D uAccent;
        uniform sampler2D uStress;
        uniform sampler2D uHidden;
        uniform sampler2D uGhost;
        uniform float uAccentStrength;
        uniform float uStressStrength;
        uniform float uGlow;
        uniform vec3 uRimColor;
        uniform float uRimStrength;
        ${HEAT_GLSL}
        `,
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        float anatomyCell = floor(vMapUv.x * ${CELL_COUNT}.0);
        vec2 anatomyUv = vec2((anatomyCell + 0.5) / ${CELL_COUNT}.0, 0.5);
        if (texture2D(uHidden, anatomyUv).r > 0.5) discard;
        float anatomyGhost = texture2D(uGhost, anatomyUv).r;
        if (anatomyGhost > 0.5) discard;
        vec4 anatomyAccent = texture2D(uAccent, anatomyUv);
        float anatomyStress = texture2D(uStress, anatomyUv).r;
        diffuseColor.rgb = mix(diffuseColor.rgb, anatomyAccent.rgb, anatomyAccent.a * uAccentStrength);
        diffuseColor.rgb = mix(diffuseColor.rgb, anatomyHeat(anatomyStress), smoothstep(0.14, 0.7, anatomyStress) * uStressStrength * 0.34);
        `,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        vec4 anatomyAccentE = texture2D(uAccent, anatomyUv);
        float anatomyStressE = texture2D(uStress, anatomyUv).r;
        totalEmissiveRadiance += anatomyAccentE.rgb * anatomyAccentE.a * uAccentStrength * 0.32 * uGlow;
        totalEmissiveRadiance += anatomyHeat(anatomyStressE) * smoothstep(0.2, 0.95, anatomyStressE) * uGlow * 0.26;
        float anatomyRim = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 2.6);
        totalEmissiveRadiance += uRimColor * anatomyRim * uRimStrength;
        `,
      );
  };
  mat.customProgramCacheKey = () => `anatomy-${kind}-v1`;
  mat.userData.uniforms = commonUniforms;
  return mat;
}

export function makeVeilMaterial(maps, tint = '#62b7d6', opacity = 0.14) {
  const mat = new THREE.MeshBasicMaterial({
    map: maps.palette,
    transparent: true,
    opacity: 1,
    depthWrite: false,
    depthTest: true,
    blending: THREE.NormalBlending,
    side: THREE.FrontSide,
    toneMapped: true,
  });
  const uniforms = {
    uGhost: { value: maps.ghostTex },
    uStress: { value: maps.stressTex },
    uVeilTint: { value: new THREE.Color(tint) },
    uVeilOpacity: { value: opacity },
    uTintMix: { value: 0.5 },
  };
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform sampler2D uGhost;
        uniform sampler2D uStress;
        uniform vec3 uVeilTint;
        uniform float uVeilOpacity;
        uniform float uTintMix;
        ${HEAT_GLSL}
        `,
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        float veilCell = floor(vMapUv.x * ${CELL_COUNT}.0);
        vec2 veilUv = vec2((veilCell + 0.5) / ${CELL_COUNT}.0, 0.5);
        if (texture2D(uGhost, veilUv).r < 0.5) discard;
        float veilStress = texture2D(uStress, veilUv).r;
        diffuseColor.rgb = mix(diffuseColor.rgb, uVeilTint, uTintMix);
        diffuseColor.rgb = mix(diffuseColor.rgb, anatomyHeat(veilStress), smoothstep(0.1, 0.7, veilStress) * 0.42);
        diffuseColor.a = uVeilOpacity + veilStress * 0.12;
        `,
      );
  };
  mat.customProgramCacheKey = () => 'anatomy-veil-v1';
  mat.userData.uniforms = uniforms;
  return mat;
}
