// Show-through cells from the model's patch file (catalog/patches.yaml).
// These cells belong to a covering muscle but show the deep structure beneath it,
// so highlights and stress on a deep structure can also be painted here.
const RIGHT = [
  ['sartorius', 336, ['iliacus', 'psoas_major']],
  ['rectus_femoris', 340, ['vastus_intermedius']],
  ['vastus_lateralis', 342, ['vastus_intermedius']],
  ['vastus_medialis', 344, ['vastus_intermedius']],
  ['gluteus_medius', 346, ['gluteus_minimus']],
  ['gluteus_maximus', 350, ['piriformis', 'deep_hip_rotators']],
  ['adductor_longus', 352, ['adductor_brevis']],
  ['pectineus', 354, ['adductor_brevis']],
  ['trapezius_middle', 356, ['rhomboids']],
  ['trapezius_middle', 360, ['supraspinatus']],
  ['trapezius_lower', 362, ['supraspinatus']],
  ['pectoralis_major_sternocostal', 364, ['pectoralis_minor']],
  ['pectoralis_major_clavicular', 366, ['pectoralis_minor']],
  ['external_oblique', 368, ['internal_oblique', 'transversus_abdominis']],
  ['trapezius_upper', 370, ['splenius', 'semispinalis_capitis']],
  ['latissimus_dorsi', 372, ['erector_spinae', 'deep_spinal_muscles']],
  ['trapezius_lower', 374, ['erector_spinae', 'deep_spinal_muscles']],
  ['trapezius_upper', 376, ['erector_spinae', 'deep_spinal_muscles']],
  ['external_oblique', 378, ['iliacus', 'internal_oblique']],
  ['trapezius_lower', 380, ['rhomboids', 'erector_spinae']],
  ['trapezius_upper', 382, ['splenius', 'erector_spinae']],
  ['thoracolumbar_fascia', 402, ['erector_spinae', 'deep_spinal_muscles']],
];

export const patchCellsByDeep = new Map();
export const patchCellsByCover = new Map();
export const allPatchCells = [];

for (const [cover, rightCell, deeps] of RIGHT) {
  for (const side of ['r', 'l']) {
    const cell = side === 'r' ? rightCell : rightCell + 1;
    const coverId = `${cover}_${side}`;
    const deepIds = deeps.map((d) => `${d}_${side}`);
    allPatchCells.push(cell);
    if (!patchCellsByCover.has(coverId)) patchCellsByCover.set(coverId, []);
    patchCellsByCover.get(coverId).push({ cell, deep: deepIds });
    for (const deepId of deepIds) {
      if (!patchCellsByDeep.has(deepId)) patchCellsByDeep.set(deepId, []);
      patchCellsByDeep.get(deepId).push(cell);
    }
  }
}

export function cellsForStructure(id) {
  const out = [];
  for (const { cell, deep } of [...(patchCellsByDeep.get(id) || [])]) out.push(cell);
  return out;
}

export function coversOfStructure(id) {
  const out = [];
  for (const [coverId, list] of patchCellsByCover) {
    if (list.some((p) => p.deep.includes(id))) out.push(coverId);
  }
  return out;
}
