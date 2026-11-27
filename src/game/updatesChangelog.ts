export interface UpdateChangelogEntry {
  version: string;
  date: string;
  titleEs: string;
  titleEn: string;
  highlightsEs: string[];
  highlightsEn: string[];
}

export const CURRENT_APP_VERSION = '2.4.0';
export const LAST_SEEN_UPDATE_VERSION_KEY = 'infinite_catch_last_seen_update_version';

export const UPDATE_CHANGELOG: UpdateChangelogEntry[] = [
  {
    version: '2.4.0',
    date: '2026-11-26',
    titleEs: 'Santuario del Cielo, Rediseño de Cocardo y Mejoras de Mundo',
    titleEn: 'Sky Sanctuary, Cocardo Redesign & World Upgrades',
    highlightsEs: [
      'Nueva zona Santuario del Cielo desbloqueable al Nivel 20 con 800 capturas y 10.000 monedas, incluyendo 10 especies celestiales iniciales y multiplicador 1,4x de monedas.',
      'Multiplicadores de monedas por zona activos: Río 1,0x, Inframundo 1,2x y Cielo 1,4x.',
      'Rediseño completo de la skin "Cocardo de las nieves": cabeza de coco realista con tres puntitos sin gorro, camiseta verde oscuro con brazos visibles, delantal blanco de "HELADOS", cucurucho corto realista con 3 bolas encajadas y explosión congelante RTX.',
      'Pasarela de madera firme sobre la lava en el Mercado del Inframundo para que el pescador nunca flote sobre la lava.',
      'Explosión de la skin de Magma optimizada sin lag y rayos de captura circulares/orgánicos en todas las skins especiales.',
      'Control independiente de volumen y silencio para Efectos (SFX) y Música.',
      'Ajuste de precio de la Caña de Aluminio a 20.000 monedas (manteniendo Magma en 55.000 y Zafiro en 100.000), cabaña persistente en la nube y desbloqueada automáticamente con el Inframundo.',
    ],
    highlightsEn: [
      'New Sky Sanctuary zone unlockable at Level 20 with 800 catches and 10,000 coins, featuring 10 starter celestial species and a 1.4x coin multiplier.',
      'Active zone coin multipliers: River 1.0x, Underworld 1.2x, and Sky 1.4x.',
      'Complete redesign of the "Cocardo of the Snows" skin: realistic brown coconut head with 3 dots and no hat, dark green t-shirt with visible arms, white "ICE CREAMS" apron, shorter realistic waffle cone with 3 nestled scoops, and RTX frost explosion VFX.',
      'Sturdy charred-timber boardwalk over the lava in the Underworld Market so your angler never floats over lava.',
      'Optimized lag-free Magma explosion VFX and circular/organic catch emergence beams across special skins.',
      'Separate volume sliders and mute toggles for Sound Effects (SFX) and Music.',
      'Aluminum Rod adjusted to 20,000 coins (Magma remains 55,000 and Sapphire 100,000), persistent cloud Cabin auto-unlocked with the Underworld.',
    ],
  },
  {
    version: '2.3.0',
    date: '2026-11-20',
    titleEs: 'Expansión del Inframundo, Cabaña del Bosque y Nuevas Cañas',
    titleEn: 'Underworld Expansion, Forest Cabin & New Rods',
    highlightsEs: [
      '60 especies en el Inframundo Volcánico y 70 especies en el Río Normal.',
      'Nuevas cañas Profesional, Platino y Zafiro (exclusiva del Inframundo), además de cebos volcánicos de Carbón, Magma y Obsidiana.',
      'Mapa en Pergamino oficial con revelación progresiva de zonas y Cabaña del Bosque personalizable con muebles.',
    ],
    highlightsEn: [
      '60 species in the Volcanic Underworld and 70 species in the Normal River.',
      'New Professional, Platinum, and Underworld-exclusive Sapphire rods, plus Coal, Magma, and Obsidian baits.',
      'Official illustrated Parchment Map with progressive island reveal and customizable Forest Cabin.',
    ],
  },
];

interface StorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
}

function getSafeStorage(storage?: StorageLike): StorageLike | null {
  if (storage) return storage;
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  return null;
}

export function shouldShowUpdatesModal(storage?: StorageLike): boolean {
  const s = getSafeStorage(storage);
  if (!s) return false;
  try {
    return s.getItem(LAST_SEEN_UPDATE_VERSION_KEY) !== CURRENT_APP_VERSION;
  } catch {
    return false;
  }
}

export function markUpdatesModalSeen(storage?: StorageLike): void {
  const s = getSafeStorage(storage);
  if (!s) return;
  try {
    s.setItem(LAST_SEEN_UPDATE_VERSION_KEY, CURRENT_APP_VERSION);
  } catch {
    // ignore storage errors
  }
}
