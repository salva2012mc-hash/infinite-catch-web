export type ParchmentRealmId = 'sky' | 'earth' | 'underworld';

export type IslandVisibilityState = 'unlocked' | 'next_question' | 'silhouetted';

export interface IslandRequirement {
  minLevel: number;
  minCatches: number;
  coinCost?: number;
  minGoldMasteries?: number;
  minPlatinumMasteries?: number;
  requiresUnderworldUnlocked?: boolean;
}

export type ZoneEnvironmentVisual = 'river_dock' | 'volcanic_underworld' | 'celestial_sky';

export interface ParchmentIslandDef {
  id: string;
  realm: ParchmentRealmId;
  orderIndex: number; // Strict sequential progression order (0..2) for the real zones
  worldType: 'river' | 'underworld' | 'sky';
  environmentVisual: ZoneEnvironmentVisual;
  nameEs: string;
  nameEn: string;
  subtitleEs: string;
  subtitleEn: string;
  descEs: string;
  descEn: string;
  speciesLabelEs: string;
  speciesLabelEn: string;
  accentColor: string;
  waterTint: string;
  skyTint: string;
  requirements: IslandRequirement;
  comingSoonLocked?: boolean;
  mapPos: { xPercent: number; yPercent: number };
}

export interface PlayerIslandProgressInput {
  level: number;
  totalCatches: number;
  goldMasteries: number;
  platinumMasteries: number;
  underworldUnlocked: boolean;
  skyUnlocked?: boolean;
  coins?: number;
}

export interface EvaluatedParchmentIsland {
  island: ParchmentIslandDef;
  visibility: IslandVisibilityState;
  canUnlockNow: boolean;
  requirementsMet: boolean;
  missingRequirementsEs: string[];
  missingRequirementsEn: string[];
}

/**
 * Official real zones of Infinite Catch across the 3 vertical realms on the Parchment Map.
 * No invented sub-islands or filler black circles:
 * 0. Río y Muelle junto al Río (Zona Uno — Río y Gran Mercado)
 * 1. Inframundo Volcánico (Zona Dos — Volcán con Magma · 60 especies de magma)
 * 2. Santuario del Cielo (El Cielo — Nivel 30 y 750 capturas, acceso bloqueado por ahora)
 */
export const PARCHMENT_ISLANDS: ParchmentIslandDef[] = [
  // 1. LA TIERRA (Zona Uno — Río y Gran Mercado)
  {
    id: 'earth_dock',
    realm: 'earth',
    orderIndex: 0,
    worldType: 'river',
    environmentVisual: 'river_dock',
    nameEs: 'Río y Muelle junto al Río',
    nameEn: 'River & Riverside Dock',
    subtitleEs: 'Zona Uno — Río y Gran Mercado',
    subtitleEn: 'Zone One — River & Grand Market',
    descEs:
      'Río cristalino de corriente serena con muelle de madera junto a la orilla, bosque de pinos y acceso directo al Gran Mercado.',
    descEn:
      'Crystalline river with a wooden dock along the shore, pine forest, and direct access to the Grand Market.',
    speciesLabelEs: '70 Especies de Río',
    speciesLabelEn: '70 River Species',
    accentColor: '#38bdf8',
    waterTint: '#0284c7',
    skyTint: '#0f172a',
    requirements: {
      minLevel: 1,
      minCatches: 0,
    },
    mapPos: { xPercent: 32, yPercent: 52 },
  },

  // 2. EL INFRAMUNDO (Zona Dos — Volcán con Magma)
  {
    id: 'underworld_volcanic',
    realm: 'underworld',
    orderIndex: 1,
    worldType: 'underworld',
    environmentVisual: 'volcanic_underworld',
    nameEs: 'Inframundo Volcánico',
    nameEn: 'Volcanic Underworld',
    subtitleEs: 'Zona Dos — Volcán con Magma',
    subtitleEn: 'Zone Two — Magma Volcano',
    descEs:
      'Volcán activo de roca basáltica y ríos de magma incandescente donde habitan 60 especies de magma exclusivas y letales.',
    descEn:
      'Active basalt volcano and incandescent magma rivers inhabited by 60 exclusive fiery magma species.',
    speciesLabelEs: '60 Especies de Magma',
    speciesLabelEn: '60 Magma Species',
    accentColor: '#f97316',
    waterTint: '#ea580c',
    skyTint: '#450a0a',
    requirements: {
      minLevel: 10,
      minCatches: 0,
      requiresUnderworldUnlocked: true,
    },
    mapPos: { xPercent: 50, yPercent: 52 },
  },

  // 3. EL CIELO (Zona Tres — Santuario del Cielo · Coming Soon para la próxima actualización)
  {
    id: 'sky_sanctuary',
    realm: 'sky',
    orderIndex: 2,
    worldType: 'sky',
    environmentVisual: 'celestial_sky',
    nameEs: 'Santuario del Cielo',
    nameEn: 'Celestial Sky Sanctuary',
    subtitleEs: 'COMING SOON · Próxima Actualización',
    subtitleEn: 'COMING SOON · Next Update',
    descEs:
      'Reino celestial sobre nubes doradas en preparación. Llegará muy pronto en la próxima actualización de Infinite Catch.',
    descEn:
      'Celestial realm above golden clouds currently in preparation. Arriving soon in the next Infinite Catch update.',
    speciesLabelEs: 'Coming Soon · Próxima Actualización',
    speciesLabelEn: 'Coming Soon · Next Update',
    accentColor: '#fbbf24',
    waterTint: '#38bdf8',
    skyTint: '#1e3a8a',
    comingSoonLocked: true,
    requirements: {
      minLevel: 20,
      minCatches: 800,
      coinCost: 10000,
    },
    mapPos: { xPercent: 50, yPercent: 50 },
  },
];

export function normalizeZoneId(rawId: string | undefined | null): string {
  if (!rawId) return 'earth_dock';
  if (rawId.startsWith('uw_') || rawId === 'underworld' || rawId === 'underworld_volcanic') {
    return 'underworld_volcanic';
  }
  if (rawId.startsWith('sky_') || rawId === 'sky') {
    return 'sky_sanctuary';
  }
  return 'earth_dock';
}

export function evaluateIslandRequirements(
  island: ParchmentIslandDef,
  progress: PlayerIslandProgressInput
): {
  met: boolean;
  missingEs: string[];
  missingEn: string[];
} {
  const missingEs: string[] = [];
  const missingEn: string[] = [];
  const req = island.requirements;

  if (progress.level < req.minLevel) {
    missingEs.push(`Alcanzar Nivel ${req.minLevel} (Actual: Nv. ${progress.level})`);
    missingEn.push(`Reach Level ${req.minLevel} (Current: Lv. ${progress.level})`);
  }
  if (req.minCatches > 0 && progress.totalCatches < req.minCatches) {
    missingEs.push(`${req.minCatches} capturas totales (Actual: ${progress.totalCatches})`);
    missingEn.push(`${req.minCatches} total catches (Current: ${progress.totalCatches})`);
  }
  if (req.minGoldMasteries && progress.goldMasteries < req.minGoldMasteries) {
    missingEs.push(
      `${req.minGoldMasteries} Maestría(s) de Oro (Actual: ${progress.goldMasteries})`
    );
    missingEn.push(
      `${req.minGoldMasteries} Gold Mastery(ies) (Current: ${progress.goldMasteries})`
    );
  }
  if (req.minPlatinumMasteries && progress.platinumMasteries < req.minPlatinumMasteries) {
    missingEs.push(
      `${req.minPlatinumMasteries} Maestría(s) de Platino (Actual: ${progress.platinumMasteries})`
    );
    missingEn.push(
      `${req.minPlatinumMasteries} Platinum Mastery(ies) (Current: ${progress.platinumMasteries})`
    );
  }
  if (req.coinCost && req.coinCost > 0) {
    const currentCoins = Math.max(0, Number(progress.coins) || 0);
    if (currentCoins < req.coinCost) {
      missingEs.push(
        `Gastar ${req.coinCost.toLocaleString('es-ES')} monedas (Actual: ${currentCoins.toLocaleString('es-ES')})`
      );
      missingEn.push(
        `Spend ${req.coinCost.toLocaleString('en-US')} coins (Current: ${currentCoins.toLocaleString('en-US')})`
      );
    }
  }
  if (req.requiresUnderworldUnlocked && !progress.underworldUnlocked) {
    if (island.id === 'underworld_volcanic') {
      missingEs.push('Reclamar el acceso al Inframundo (Nivel 10 en Camino de Recompensas)');
      missingEn.push('Claim Underworld access (Level 10 in Reward Road)');
    } else {
      missingEs.push('Desbloquear primero el Inframundo Volcánico');
      missingEn.push('Unlock the Volcanic Underworld first');
    }
  }

  return {
    met: missingEs.length === 0,
    missingEs,
    missingEn,
  };
}

/**
 * Computes progressive visibility for the real game zones across the 3 realms:
 * - Already unlocked zones -> 'unlocked' (illustrated in full color, 1-click travel)
 * - The next locked real zone in sequence -> 'next_question' (marked with '?' and clear requirements)
 * - Any further real zone beyond the next one -> 'silhouetted' (dark locked state without revealing details)
 */
export function getParchmentIslandsVisibility(
  unlockedIslandIds: string[],
  progress: PlayerIslandProgressInput
): EvaluatedParchmentIsland[] {
  const normalizedIds = unlockedIslandIds.map((id) => normalizeZoneId(id));
  const unlockedSet = new Set<string>(['earth_dock', ...normalizedIds]);

  // If the player has unlocked the Underworld in game state, underworld_volcanic is unlocked
  if (progress.underworldUnlocked) {
    unlockedSet.add('underworld_volcanic');
  }
  if (progress.skyUnlocked) {
    unlockedSet.add('sky_sanctuary');
  }

  const sorted = [...PARCHMENT_ISLANDS].sort((a, b) => a.orderIndex - b.orderIndex);
  let foundFirstLocked = false;

  return sorted.map((island) => {
    const isUnlocked = !island.comingSoonLocked && unlockedSet.has(island.id);
    const reqCheck = evaluateIslandRequirements(island, progress);

    if (isUnlocked) {
      return {
        island,
        visibility: 'unlocked' as IslandVisibilityState,
        canUnlockNow: true,
        requirementsMet: true,
        missingRequirementsEs: [],
        missingRequirementsEn: [],
      };
    }

    if (!foundFirstLocked) {
      foundFirstLocked = true;
      return {
        island,
        visibility: 'next_question' as IslandVisibilityState,
        canUnlockNow: !island.comingSoonLocked && reqCheck.met,
        requirementsMet: reqCheck.met,
        missingRequirementsEs: reqCheck.missingEs,
        missingRequirementsEn: reqCheck.missingEn,
      };
    }

    return {
      island,
      visibility: 'silhouetted' as IslandVisibilityState,
      canUnlockNow: false,
      requirementsMet: reqCheck.met,
      missingRequirementsEs: reqCheck.missingEs,
      missingRequirementsEn: reqCheck.missingEn,
    };
  });
}

/**
 * Forest Cabin unlock rule:
 * Unlocks if the player has unlocked the Underworld (`underworldUnlocked`),
 * or after the player has entered the Underworld and returned to the normal Earth world ('river'),
 * or if already unlocked previously.
 */
export function shouldUnlockForestCabin(params: {
  alreadyUnlocked: boolean;
  hasVisitedUnderworld: boolean;
  currentWorld: 'river' | 'underworld' | 'sky';
  underworldUnlocked?: boolean;
}): boolean {
  if (params.alreadyUnlocked || params.underworldUnlocked) return true;
  return params.hasVisitedUnderworld && params.currentWorld === 'river';
}

// ============================================================================
// CABIN FURNITURE & 2D-WITH-3D-DEPTH PERSPECTIVE FLOOR PLACEMENT
// ============================================================================

export type FurnitureCategory = 'furniture' | 'gaming' | 'decor' | 'lighting' | 'rugs';

export interface CabinFurnitureDef {
  id: string;
  nameEs: string;
  nameEn: string;
  descEs: string;
  descEn: string;
  price: number;
  category: FurnitureCategory;
  gridWidth: number;
  gridDepth: number;
  isRug?: boolean;
  previewColor: string;
}

export interface PlacedCabinFurniture {
  instanceId: string;
  furnitureId: string;
  gridX: number; // Legacy/approx grid coordinates within [-3..3]
  gridZ: number; // Legacy/approx grid coordinates within [-2..2]
  rotationDeg: 0 | 90 | 180 | 270;
  /** Optional continuous free-placement floor coordinates (percent inside cabin floor trapezoid) */
  freeXPercent?: number;
  freeYPercent?: number;
}

export const CABIN_GRID_MIN_X = -3;
export const CABIN_GRID_MAX_X = 3;
export const CABIN_GRID_MIN_Z = -2;
export const CABIN_GRID_MAX_Z = 2;

export const CABIN_FLOOR_MIN_Y_PERCENT = 52;
export const CABIN_FLOOR_MAX_Y_PERCENT = 86;

/**
 * Clamps any arbitrary manual floor drop/drag coordinate (xPercent, yPercent)
 * cleanly inside the cabin's 3D perspective hardwood floor trapezoid and computes
 * matching depth scale, z-index, and approximate legacy grid coordinates.
 */
export function clampCabinFloorPoint(
  rawXPercent: number,
  rawYPercent: number
): {
  xPercent: number;
  yPercent: number;
  depthScale: number;
  zIndex: number;
  approxGridX: number;
  approxGridZ: number;
} {
  const yPercent = Math.max(
    CABIN_FLOOR_MIN_Y_PERCENT,
    Math.min(CABIN_FLOOR_MAX_Y_PERCENT, rawYPercent)
  );
  const tDepth =
    (yPercent - CABIN_FLOOR_MIN_Y_PERCENT) /
    (CABIN_FLOOR_MAX_Y_PERCENT - CABIN_FLOOR_MIN_Y_PERCENT);

  // Perspective trapezoid widens from back wall (~[20%..80%]) to front foreground (~[7%..93%])
  const halfSpan = 30 + tDepth * 13;
  const minX = 50 - halfSpan;
  const maxX = 50 + halfSpan;
  const xPercent = Math.max(minX, Math.min(maxX, rawXPercent));

  const depthScale = 0.78 + tDepth * 0.36;
  const zIndex = Math.round(18 + tDepth * 46);

  const normalizedU = halfSpan > 0 ? (xPercent - 50) / halfSpan : 0;
  const approxGridX = Math.max(
    CABIN_GRID_MIN_X,
    Math.min(CABIN_GRID_MAX_X, Math.round(normalizedU * CABIN_GRID_MAX_X))
  );
  const approxGridZ = Math.max(
    CABIN_GRID_MIN_Z,
    Math.min(
      CABIN_GRID_MAX_Z,
      Math.round(CABIN_GRID_MIN_Z + tDepth * (CABIN_GRID_MAX_Z - CABIN_GRID_MIN_Z))
    )
  );

  return {
    xPercent: Math.round(xPercent * 100) / 100,
    yPercent: Math.round(yPercent * 100) / 100,
    depthScale,
    zIndex,
    approxGridX,
    approxGridZ,
  };
}

/**
 * Resolves a placed cabin furniture item's screen perspective position.
 * Uses free manual coordinates (freeXPercent/freeYPercent) if set, otherwise falls back
 * seamlessly to legacy integer gridX/gridZ coordinates.
 */
export function resolveCabinFurnitureFloorPos(placed: PlacedCabinFurniture): {
  xPercent: number;
  yPercent: number;
  depthScale: number;
  zIndex: number;
} {
  if (
    typeof placed.freeXPercent === 'number' &&
    Number.isFinite(placed.freeXPercent) &&
    typeof placed.freeYPercent === 'number' &&
    Number.isFinite(placed.freeYPercent)
  ) {
    const clamped = clampCabinFloorPoint(placed.freeXPercent, placed.freeYPercent);
    return {
      xPercent: clamped.xPercent,
      yPercent: clamped.yPercent,
      depthScale: clamped.depthScale,
      zIndex: clamped.zIndex,
    };
  }

  const tZ = (placed.gridZ - CABIN_GRID_MIN_Z) / (CABIN_GRID_MAX_Z - CABIN_GRID_MIN_Z);
  const uX = placed.gridX / CABIN_GRID_MAX_X;
  const perspectiveT = Math.pow(Math.max(0, Math.min(1, tZ)), 1.08);
  const yPercent = 54 + perspectiveT * 28;
  const halfSpan = 27 + perspectiveT * 13;
  const xPercent = 50 + uX * halfSpan;
  const clamped = clampCabinFloorPoint(xPercent, yPercent);
  return {
    xPercent: clamped.xPercent,
    yPercent: clamped.yPercent,
    depthScale: clamped.depthScale,
    zIndex: clamped.zIndex,
  };
}

export const CABIN_FURNITURE_CATALOG: CabinFurnitureDef[] = [
  {
    id: 'bed_rustic',
    nameEs: 'Cama Rústica del Bosque',
    nameEn: 'Rustic Forest Bed',
    descEs: 'Cama de madera maciza con cabecero tallado, almohadas mullidas y manta nórdica.',
    descEn: 'Solid wood bed with carved headboard, plush pillows, and Nordic blanket.',
    price: 280,
    category: 'furniture',
    gridWidth: 2,
    gridDepth: 2,
    previewColor: '#b91c1c',
  },
  {
    id: 'pc_gamer_rgb',
    nameEs: 'PC Gamer RGB "TroutMaster"',
    nameEn: 'RGB Gamer PC Setup',
    descEs: 'Escritorio gaming con torre de cristal y ventiladores RGB, doble monitor curvo y teclado mecánico.',
    descEn: 'Gaming desk with tempered glass RGB tower, dual curved monitors, and mechanical keyboard.',
    price: 520,
    category: 'gaming',
    gridWidth: 2,
    gridDepth: 1,
    previewColor: '#8b5cf6',
  },
  {
    id: 'console_polystation5',
    nameEs: 'Consola "Polystation 5" + TV',
    nameEn: '"Polystation 5" Console & TV',
    descEs: 'Consola parodia de nueva generación con aletas blancas, LED azul, dos mandos y pantalla 4K.',
    descEn: 'Next-gen parody console with white fins, blue LED glow, two controllers, and 4K screen.',
    price: 480,
    category: 'gaming',
    gridWidth: 2,
    gridDepth: 1,
    previewColor: '#2563eb',
  },
  {
    id: 'table_oak',
    nameEs: 'Mesa de Roble',
    nameEn: 'Oak Dining Table',
    descEs: 'Mesa artesanal de roble macizo tallada en el bosque.',
    descEn: 'Handcrafted solid oak table carved in the forest.',
    price: 180,
    category: 'furniture',
    gridWidth: 2,
    gridDepth: 1,
    previewColor: '#b45309',
  },
  {
    id: 'chair_cozy',
    nameEs: 'Sillón Nórdico',
    nameEn: 'Nordic Armchair',
    descEs: 'Sillón acolchado perfecto para descansar tras una jornada de pesca.',
    descEn: 'Cushioned armchair perfect for resting after a fishing trip.',
    price: 140,
    category: 'furniture',
    gridWidth: 1,
    gridDepth: 1,
    previewColor: '#dc2626',
  },
  {
    id: 'rug_nordic',
    nameEs: 'Alfombra del Bosque',
    nameEn: 'Forest Woven Rug',
    descEs: 'Alfombra tejida tradicional que puedes colocar bajo otros muebles.',
    descEn: 'Traditional woven rug that can be placed underneath other furniture.',
    price: 120,
    category: 'rugs',
    gridWidth: 2,
    gridDepth: 2,
    isRug: true,
    previewColor: '#991b1b',
  },
  {
    id: 'bookshelf_pine',
    nameEs: 'Estantería de Pino',
    nameEn: 'Pine Bookshelf',
    descEs: 'Repleta de tomos antiguos de navegación y enciclopedias marinas.',
    descEn: 'Filled with vintage navigation tomes and marine encyclopedias.',
    price: 260,
    category: 'furniture',
    gridWidth: 2,
    gridDepth: 1,
    previewColor: '#78350f',
  },
  {
    id: 'painting_sunset',
    nameEs: 'Cuadro del Lago Dorado',
    nameEn: 'Golden Lake Easel Painting',
    descEs: 'Caballete artístico con un cuadro al óleo del río helado al atardecer.',
    descEn: 'Artistic easel displaying an oil painting of the icy river at sunset.',
    price: 210,
    category: 'decor',
    gridWidth: 1,
    gridDepth: 1,
    previewColor: '#f59e0b',
  },
  {
    id: 'fireplace_stone',
    nameEs: 'Chimenea de Piedra',
    nameEn: 'Hearth Stone Fireplace',
    descEs: 'Cálida chimenea de piedra con brasas vivas para calentar la cabaña.',
    descEn: 'Warm stone fireplace with glowing embers to heat the cabin.',
    price: 350,
    category: 'furniture',
    gridWidth: 2,
    gridDepth: 1,
    previewColor: '#ea580c',
  },
  {
    id: 'aquarium_glow',
    nameEs: 'Acuario Luminoso',
    nameEn: 'Luminous Aquarium',
    descEs: 'Pecera de cristal iluminada con peces exóticos nadando en su interior.',
    descEn: 'Illuminated glass tank with exotic fish swimming inside.',
    price: 450,
    category: 'decor',
    gridWidth: 2,
    gridDepth: 1,
    previewColor: '#06b6d4',
  },
  {
    id: 'lamp_lantern',
    nameEs: 'Farol de Ámbar',
    nameEn: 'Amber Floor Lantern',
    descEs: 'Lámpara de pie de madera y hierro con luz cálida dorada.',
    descEn: 'Wood and iron floor lamp casting warm golden light.',
    price: 160,
    category: 'lighting',
    gridWidth: 1,
    gridDepth: 1,
    previewColor: '#f59e0b',
  },
  {
    id: 'trophy_pedestal',
    nameEs: 'Pedestal del Campeón',
    nameEn: 'Champion Trophy Pedestal',
    descEs: 'Pedestal de mármol y oro con una escultura de pez legendario.',
    descEn: 'Marble and gold pedestal displaying a legendary fish sculpture.',
    price: 600,
    category: 'decor',
    gridWidth: 1,
    gridDepth: 1,
    previewColor: '#eab308',
  },
  {
    id: 'plant_bonsai',
    nameEs: 'Bonsái Escarchado',
    nameEn: 'Frosted Pine Bonsai',
    descEs: 'Árbol en miniatura del bosque helado en maceta de cerámica.',
    descEn: 'Miniature frozen forest tree in a ceramic planter.',
    price: 150,
    category: 'decor',
    gridWidth: 1,
    gridDepth: 1,
    previewColor: '#10b981',
  },
  {
    id: 'chest_decor',
    nameEs: 'Arcón del Corsario',
    nameEn: 'Corsair Treasure Chest',
    descEs: 'Cofre reforzado en hierro con reliquias y monedas brillantes.',
    descEn: 'Iron-reinforced chest brimming with relics and shiny coins.',
    price: 320,
    category: 'decor',
    gridWidth: 1,
    gridDepth: 1,
    previewColor: '#d97706',
  },
];

export function getFurnitureFootprintCells(
  def: CabinFurnitureDef,
  gridX: number,
  gridZ: number,
  rotationDeg: 0 | 90 | 180 | 270
): Array<{ x: number; z: number }> {
  const isRotated = rotationDeg === 90 || rotationDeg === 270;
  const w = isRotated ? def.gridDepth : def.gridWidth;
  const d = isRotated ? def.gridWidth : def.gridDepth;

  const cells: Array<{ x: number; z: number }> = [];
  for (let dx = 0; dx < w; dx++) {
    for (let dz = 0; dz < d; dz++) {
      cells.push({ x: gridX + dx, z: gridZ + dz });
    }
  }
  return cells;
}

export function validateFurniturePlacement(
  candidate: PlacedCabinFurniture,
  existingPlacements: PlacedCabinFurniture[],
  catalog: CabinFurnitureDef[] = CABIN_FURNITURE_CATALOG
): { valid: boolean; reason?: 'unknown_item' | 'out_of_bounds' | 'collision' } {
  const def = catalog.find((item) => item.id === candidate.furnitureId);
  if (!def) {
    return { valid: false, reason: 'unknown_item' };
  }

  const candidateCells = getFurnitureFootprintCells(
    def,
    candidate.gridX,
    candidate.gridZ,
    candidate.rotationDeg
  );

  for (const cell of candidateCells) {
    if (
      cell.x < CABIN_GRID_MIN_X ||
      cell.x > CABIN_GRID_MAX_X ||
      cell.z < CABIN_GRID_MIN_Z ||
      cell.z > CABIN_GRID_MAX_Z
    ) {
      return { valid: false, reason: 'out_of_bounds' };
    }
  }

  for (const existing of existingPlacements) {
    if (existing.instanceId === candidate.instanceId) continue;
    const existingDef = catalog.find((item) => item.id === existing.furnitureId);
    if (!existingDef) continue;

    if (Boolean(def.isRug) !== Boolean(existingDef.isRug)) {
      continue;
    }

    const existingCells = getFurnitureFootprintCells(
      existingDef,
      existing.gridX,
      existing.gridZ,
      existing.rotationDeg
    );

    const overlaps = candidateCells.some((c1) =>
      existingCells.some((c2) => c1.x === c2.x && c1.z === c2.z)
    );
    if (overlaps) {
      return { valid: false, reason: 'collision' };
    }
  }

  return { valid: true };
}

export function rotateFurniture90(current: 0 | 90 | 180 | 270): 0 | 90 | 180 | 270 {
  if (current === 0) return 90;
  if (current === 90) return 180;
  if (current === 180) return 270;
  return 0;
}

// ============================================================================
// MANUAL WALL STAT PLAQUES
// ============================================================================

export type WallPlaqueTypeId =
  | 'plaque_gold_mastery'
  | 'plaque_platinum_mastery'
  | 'plaque_hours_played'
  | 'plaque_coins'
  | 'plaque_leaderboard_rank'
  | 'plaque_total_catches';

export type CabinWallSlotId =
  | 'back_left'
  | 'back_center_left'
  | 'back_center_right'
  | 'back_right'
  | 'left_wall_1'
  | 'right_wall_1';

export interface WallPlaqueDef {
  id: WallPlaqueTypeId;
  nameEs: string;
  nameEn: string;
  frameColor: string;
  badgeColor: string;
}

export interface PlacedWallPlaque {
  slotId: CabinWallSlotId;
  plaqueId: WallPlaqueTypeId;
}

export interface CabinOwnerStats {
  goldMasteries: number;
  platinumMasteries: number;
  hoursPlayed: number;
  coins: number;
  leaderboardRank: number | null;
  totalCatches: number;
}

export const CABIN_WALL_SLOTS: Array<{
  slotId: CabinWallSlotId;
  labelEs: string;
  labelEn: string;
  position: [number, number, number];
  rotationY: number;
  screenPos: { leftPercent: number; topPercent: number; perspectiveSkewDeg: number };
}> = [
  {
    slotId: 'left_wall_1',
    labelEs: 'Pared Izquierda',
    labelEn: 'Left Side Wall',
    position: [-4.38, 2.2, -0.5],
    rotationY: Math.PI / 2,
    screenPos: { leftPercent: 9, topPercent: 34, perspectiveSkewDeg: -10 },
  },
  {
    slotId: 'back_left',
    labelEs: 'Pared Frontal · Izquierda',
    labelEn: 'Back Wall · Left',
    position: [-2.7, 2.2, -3.38],
    rotationY: 0,
    screenPos: { leftPercent: 25, topPercent: 18, perspectiveSkewDeg: 0 },
  },
  {
    slotId: 'back_center_left',
    labelEs: 'Pared Frontal · Centro Izq.',
    labelEn: 'Back Wall · Center Left',
    position: [-1.1, 2.2, -3.38],
    rotationY: 0,
    screenPos: { leftPercent: 41, topPercent: 18, perspectiveSkewDeg: 0 },
  },
  {
    slotId: 'back_center_right',
    labelEs: 'Pared Frontal · Centro Der.',
    labelEn: 'Back Wall · Center Right',
    position: [1.1, 2.2, -3.38],
    rotationY: 0,
    screenPos: { leftPercent: 59, topPercent: 18, perspectiveSkewDeg: 0 },
  },
  {
    slotId: 'back_right',
    labelEs: 'Pared Frontal · Derecha',
    labelEn: 'Back Wall · Right',
    position: [2.7, 2.2, -3.38],
    rotationY: 0,
    screenPos: { leftPercent: 75, topPercent: 18, perspectiveSkewDeg: 0 },
  },
  {
    slotId: 'right_wall_1',
    labelEs: 'Pared Derecha',
    labelEn: 'Right Side Wall',
    position: [4.38, 2.2, -0.5],
    rotationY: -Math.PI / 2,
    screenPos: { leftPercent: 91, topPercent: 34, perspectiveSkewDeg: 10 },
  },
];

export const CABIN_WALL_PLAQUES: WallPlaqueDef[] = [
  {
    id: 'plaque_gold_mastery',
    nameEs: 'Placa de Maestrías de Oro',
    nameEn: 'Gold Masteries Plaque',
    frameColor: '#d97706',
    badgeColor: '#fbbf24',
  },
  {
    id: 'plaque_platinum_mastery',
    nameEs: 'Placa de Maestrías de Platino',
    nameEn: 'Platinum Masteries Plaque',
    frameColor: '#0284c7',
    badgeColor: '#38bdf8',
  },
  {
    id: 'plaque_hours_played',
    nameEs: 'Placa de Tiempo Jugado',
    nameEn: 'Time Played Plaque',
    frameColor: '#059669',
    badgeColor: '#34d399',
  },
  {
    id: 'plaque_coins',
    nameEs: 'Placa de Fortuna Acumulada',
    nameEn: 'Coins Fortune Plaque',
    frameColor: '#b45309',
    badgeColor: '#f59e0b',
  },
  {
    id: 'plaque_leaderboard_rank',
    nameEs: 'Placa de Rango en el Top',
    nameEn: 'Leaderboard Top Rank Plaque',
    frameColor: '#7c3aed',
    badgeColor: '#a78bfa',
  },
  {
    id: 'plaque_total_catches',
    nameEs: 'Placa de Capturas Totales',
    nameEn: 'Total Catches Plaque',
    frameColor: '#be123c',
    badgeColor: '#fb7185',
  },
];

export function formatPlaqueStatValue(
  plaqueId: WallPlaqueTypeId,
  stats: CabinOwnerStats,
  lang: 'es' | 'en' = 'es'
): { title: string; valueText: string; subtitle: string } {
  switch (plaqueId) {
    case 'plaque_gold_mastery':
      return {
        title: lang === 'es' ? 'MAESTRÍAS DE ORO' : 'GOLD MASTERIES',
        valueText: `${stats.goldMasteries}`,
        subtitle: lang === 'es' ? 'Especies dominadas' : 'Mastered species',
      };
    case 'plaque_platinum_mastery':
      return {
        title: lang === 'es' ? 'MAESTRÍAS PLATINO' : 'PLATINUM MASTERIES',
        valueText: `${stats.platinumMasteries}`,
        subtitle: lang === 'es' ? 'Colección de élite' : 'Elite collection',
      };
    case 'plaque_hours_played': {
      const hours = Math.max(0.1, Math.round(stats.hoursPlayed * 10) / 10);
      return {
        title: lang === 'es' ? 'TIEMPO DE PESCA' : 'FISHING TIME',
        valueText: `${hours} h`,
        subtitle: lang === 'es' ? 'Horas en el agua' : 'Hours on the water',
      };
    }
    case 'plaque_coins':
      return {
        title: lang === 'es' ? 'FORTUNA ACTUAL' : 'CURRENT FORTUNE',
        valueText: stats.coins.toLocaleString(),
        subtitle: lang === 'es' ? 'Monedas de oro' : 'Gold coins',
      };
    case 'plaque_leaderboard_rank':
      return {
        title: lang === 'es' ? 'CLASIFICACIÓN' : 'LEADERBOARD',
        valueText:
          stats.leaderboardRank && stats.leaderboardRank > 0
            ? `#${stats.leaderboardRank}`
            : 'Top —',
        subtitle: lang === 'es' ? 'Rango mundial' : 'Global rank',
      };
    case 'plaque_total_catches':
      return {
        title: lang === 'es' ? 'CAPTURAS TOTALES' : 'TOTAL CATCHES',
        valueText: stats.totalCatches.toLocaleString(),
        subtitle: lang === 'es' ? 'Peces pescados' : 'Fish caught',
      };
  }
}

export function placeWallPlaqueOnSlot(
  currentPlaques: PlacedWallPlaque[],
  plaqueId: WallPlaqueTypeId,
  slotId: CabinWallSlotId
): PlacedWallPlaque[] {
  const validSlot = CABIN_WALL_SLOTS.some((s) => s.slotId === slotId);
  const validPlaque = CABIN_WALL_PLAQUES.some((p) => p.id === plaqueId);
  if (!validSlot || !validPlaque) return currentPlaques;

  const filtered = currentPlaques.filter(
    (entry) => entry.plaqueId !== plaqueId && entry.slotId !== slotId
  );
  return [...filtered, { slotId, plaqueId }];
}

export function removeWallPlaqueFromSlot(
  currentPlaques: PlacedWallPlaque[],
  slotId: CabinWallSlotId
): PlacedWallPlaque[] {
  return currentPlaques.filter((entry) => entry.slotId !== slotId);
}

// ============================================================================
// VISITING FRIENDS & CLAN MEMBERS' CABINS (READ-ONLY ACCESS GUARD)
// ============================================================================

export function canVisitPlayerCabin(params: {
  visitorUid: string;
  targetUid: string;
  friendUids: string[];
  clanMemberUids: string[];
}): boolean {
  if (!params.targetUid || params.targetUid === params.visitorUid) {
    return false;
  }
  const isFriend = params.friendUids.includes(params.targetUid);
  const isClanMember = params.clanMemberUids.includes(params.targetUid);
  return isFriend || isClanMember;
}
