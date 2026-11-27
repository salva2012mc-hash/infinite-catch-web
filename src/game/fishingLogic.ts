export type FishingPhase = 'IDLE' | 'CASTING' | 'WAITING' | 'BITING' | 'CAUGHT' | 'MISSED';

export interface FishingState {
  phase: FishingPhase;
  fishCount: number;
  phaseTimer: number;
  waitDuration: number;
  biteWindow: number;
}

export const TIMING = {
  CAST_DURATION: 0.68,
  BASE_FISHING_SECONDS: 5.0,
  CARBON_FISHING_SECONDS: 4.0,
  SAPPHIRE_FISHING_SECONDS: 4.0,
  ALUMINUM_FISHING_SECONDS: 3.5,
  GOLD_FISHING_SECONDS: 3.0,
  PRO_FISHING_SECONDS: 3.0,
  PLATINUM_FISHING_SECONDS: 3.0,
  MAGMA_FISHING_SECONDS: 3.0,
  OG_FISHING_SECONDS: 2.0,
  MIN_WAIT: 3.6,
  MAX_WAIT: 4.32,
  CARBON_MIN_WAIT: 2.72,
  CARBON_MAX_WAIT: 3.32,
  ALUMINUM_MIN_WAIT: 2.32,
  ALUMINUM_MAX_WAIT: 2.82,
  GOLD_MIN_WAIT: 1.82,
  GOLD_MAX_WAIT: 2.32,
  OG_MIN_WAIT: 1.1,
  OG_MAX_WAIT: 1.32,
  BITE_WINDOW: 1.8,
  RESULT_DURATION: 1.25,
} as const;

export type EquippedRodId =
  | 'default'
  | 'rod_carbon'
  | 'rod_gold'
  | 'rod_pro'
  | 'rod_platinum'
  | 'rod_aluminum'
  | 'rod_magma'
  | 'rod_sapphire'
  | 'rod_og';

export interface RodStats {
  rodId: EquippedRodId;
  baseFishingSeconds: number;
  luckMultiplier: number;
  coinMultiplier: number;
  tensionControlBonus: boolean;
  worldOrigin: 'earth' | 'underworld';
}

export function getEquippedRodStats(equippedCosmetics: string[]): RodStats {
  if (equippedCosmetics.includes('rod_og')) {
    return {
      rodId: 'rod_og',
      baseFishingSeconds: TIMING.OG_FISHING_SECONDS,
      luckMultiplier: 1,
      coinMultiplier: 1,
      tensionControlBonus: false,
      worldOrigin: 'earth',
    };
  }
  if (equippedCosmetics.includes('rod_sapphire')) {
    return {
      rodId: 'rod_sapphire',
      baseFishingSeconds: TIMING.SAPPHIRE_FISHING_SECONDS,
      luckMultiplier: 3,
      coinMultiplier: 2,
      tensionControlBonus: true,
      worldOrigin: 'underworld',
    };
  }
  if (equippedCosmetics.includes('rod_magma')) {
    return {
      rodId: 'rod_magma',
      baseFishingSeconds: TIMING.MAGMA_FISHING_SECONDS,
      luckMultiplier: 2.5,
      coinMultiplier: 1.8,
      tensionControlBonus: true,
      worldOrigin: 'underworld',
    };
  }
  if (equippedCosmetics.includes('rod_platinum')) {
    return {
      rodId: 'rod_platinum',
      baseFishingSeconds: TIMING.PLATINUM_FISHING_SECONDS,
      luckMultiplier: 1,
      coinMultiplier: 3,
      tensionControlBonus: true,
      worldOrigin: 'earth',
    };
  }
  if (equippedCosmetics.includes('rod_aluminum')) {
    return {
      rodId: 'rod_aluminum',
      baseFishingSeconds: TIMING.ALUMINUM_FISHING_SECONDS,
      luckMultiplier: 2.2,
      coinMultiplier: 1.4,
      tensionControlBonus: false,
      worldOrigin: 'underworld',
    };
  }
  if (equippedCosmetics.includes('rod_pro')) {
    return {
      rodId: 'rod_pro',
      baseFishingSeconds: TIMING.PRO_FISHING_SECONDS,
      luckMultiplier: 2,
      coinMultiplier: 1.3,
      tensionControlBonus: false,
      worldOrigin: 'earth',
    };
  }
  if (equippedCosmetics.includes('rod_gold')) {
    return {
      rodId: 'rod_gold',
      baseFishingSeconds: TIMING.GOLD_FISHING_SECONDS,
      luckMultiplier: 1.5,
      coinMultiplier: 1,
      tensionControlBonus: true,
      worldOrigin: 'earth',
    };
  }
  if (equippedCosmetics.includes('rod_carbon')) {
    return {
      rodId: 'rod_carbon',
      baseFishingSeconds: TIMING.CARBON_FISHING_SECONDS,
      luckMultiplier: 1,
      coinMultiplier: 1,
      tensionControlBonus: false,
      worldOrigin: 'earth',
    };
  }
  return {
    rodId: 'default',
    baseFishingSeconds: TIMING.BASE_FISHING_SECONDS,
    luckMultiplier: 1,
    coinMultiplier: 1,
    tensionControlBonus: false,
    worldOrigin: 'earth',
  };
}

/**
 * Returns the zone coin multiplier for each world:
 * - Normal world ('river'): 1.0x
 * - Underworld ('underworld'): 1.2x
 * - Sky Sanctuary ('sky'): 1.4x
 */
export function getZoneCoinMultiplier(
  world: 'river' | 'underworld' | 'sky' = 'river'
): number {
  if (world === 'sky') return 1.4;
  if (world === 'underworld') return 1.2;
  return 1;
}

/**
 * Returns the combined coin multiplier from the current zone, equipped rod, and equipped skin/suit.
 * - Zones: Río Normal (1.0x), Inframundo (1.2x), Santuario del Cielo (1.4x).
 * - Rods: Profesional (1.3x), Platino (3x), Aluminio (1.4x), Magma (1.8x), Zafiro (2x).
 * - Skins: Traje de Magma (1.5x), Traje de Millonario (1.5x), Cocardo de las nieves (1.5x in Underworld).
 */
export function getCombinedCoinMultiplier(
  equippedCosmetics: string[],
  world: 'river' | 'underworld' | 'sky' = 'river'
): number {
  const zoneMult = getZoneCoinMultiplier(world);
  const rodMult = getEquippedRodStats(equippedCosmetics).coinMultiplier || 1;
  let skinMult = 1;
  if (
    equippedCosmetics.includes('suit_magma') ||
    equippedCosmetics.includes('suit_millionaire')
  ) {
    skinMult = 1.5;
  } else if (
    equippedCosmetics.includes('suit_cocardo') &&
    world === 'underworld'
  ) {
    skinMult = 1.5;
  }
  return Math.round(zoneMult * rodMult * skinMult * 10000) / 10000;
}

export function createInitialFishingState(): FishingState {
  return {
    phase: 'IDLE',
    fishCount: 0,
    phaseTimer: 0,
    waitDuration: 0,
    biteWindow: TIMING.BITE_WINDOW,
  };
}

export interface FishingWaitOptions {
  hasOgRod?: boolean;
  hasGoldRod?: boolean;
  hasCarbonRod?: boolean;
  rodId?: EquippedRodId;
  speedMultiplier?: number;
}

export function randomWaitDuration(
  rng: () => number = Math.random,
  optionsOrHasOgRod: boolean | FishingWaitOptions = false
): number {
  const opts: FishingWaitOptions =
    typeof optionsOrHasOgRod === 'boolean'
      ? { hasOgRod: optionsOrHasOgRod }
      : optionsOrHasOgRod ?? {};

  const rodId: EquippedRodId =
    opts.rodId ??
    (opts.hasOgRod
      ? 'rod_og'
      : opts.hasGoldRod
        ? 'rod_gold'
        : opts.hasCarbonRod
          ? 'rod_carbon'
          : 'default');

  let baseWait: number;
  if (rodId === 'rod_og') {
    baseWait = TIMING.OG_MIN_WAIT + rng() * (TIMING.OG_MAX_WAIT - TIMING.OG_MIN_WAIT);
  } else if (
    rodId === 'rod_gold' ||
    rodId === 'rod_pro' ||
    rodId === 'rod_platinum' ||
    rodId === 'rod_magma'
  ) {
    baseWait = TIMING.GOLD_MIN_WAIT + rng() * (TIMING.GOLD_MAX_WAIT - TIMING.GOLD_MIN_WAIT);
  } else if (rodId === 'rod_aluminum') {
    baseWait =
      TIMING.ALUMINUM_MIN_WAIT +
      rng() * (TIMING.ALUMINUM_MAX_WAIT - TIMING.ALUMINUM_MIN_WAIT);
  } else if (rodId === 'rod_carbon' || rodId === 'rod_sapphire') {
    baseWait =
      TIMING.CARBON_MIN_WAIT + rng() * (TIMING.CARBON_MAX_WAIT - TIMING.CARBON_MIN_WAIT);
  } else {
    baseWait = TIMING.MIN_WAIT + rng() * (TIMING.MAX_WAIT - TIMING.MIN_WAIT);
  }

  const speedMult =
    typeof opts.speedMultiplier === 'number' &&
    Number.isFinite(opts.speedMultiplier) &&
    opts.speedMultiplier > 1
      ? opts.speedMultiplier
      : 1;

  return Math.max(0.35, baseWait / speedMult);
}

export function triggerFishingAction(
  state: FishingState,
  rng: () => number = Math.random,
  options?: FishingWaitOptions
): { next: FishingState; event: 'cast' | 'catch' | 'early_pull' | 'none' } {
  switch (state.phase) {
    case 'IDLE':
    case 'CAUGHT':
    case 'MISSED':
      return {
        next: {
          ...state,
          phase: 'CASTING',
          phaseTimer: 0,
          waitDuration: randomWaitDuration(rng, options ?? {}),
        },
        event: 'cast',
      };
    case 'BITING':
      return {
        next: {
          ...state,
          phase: 'CAUGHT',
          fishCount: state.fishCount + 1,
          phaseTimer: 0,
        },
        event: 'catch',
      };
    case 'WAITING':
      // Pulling too early scares the fish away and resets to IDLE
      return {
        next: {
          ...state,
          phase: 'IDLE',
          phaseTimer: 0,
        },
        event: 'early_pull',
      };
    case 'CASTING':
    default:
      return { next: state, event: 'none' };
  }
}

export function stepFishingState(
  state: FishingState,
  dt: number
): { next: FishingState; event: 'bite_start' | 'bite_missed' | 'ready' | 'none' } {
  const nextTimer = state.phaseTimer + dt;

  switch (state.phase) {
    case 'CASTING':
      if (nextTimer >= TIMING.CAST_DURATION) {
        return {
          next: { ...state, phase: 'WAITING', phaseTimer: 0 },
          event: 'none',
        };
      }
      return { next: { ...state, phaseTimer: nextTimer }, event: 'none' };

    case 'WAITING':
      if (nextTimer >= state.waitDuration) {
        return {
          next: { ...state, phase: 'BITING', phaseTimer: 0 },
          event: 'bite_start',
        };
      }
      return { next: { ...state, phaseTimer: nextTimer }, event: 'none' };

    case 'BITING':
      if (nextTimer >= state.biteWindow) {
        return {
          next: { ...state, phase: 'MISSED', phaseTimer: 0 },
          event: 'bite_missed',
        };
      }
      return { next: { ...state, phaseTimer: nextTimer }, event: 'none' };

    case 'CAUGHT':
      return { next: { ...state, phaseTimer: nextTimer }, event: 'none' };

    case 'MISSED':
      if (nextTimer >= TIMING.RESULT_DURATION) {
        return {
          next: { ...state, phase: 'IDLE', phaseTimer: 0 },
          event: 'ready',
        };
      }
      return { next: { ...state, phaseTimer: nextTimer }, event: 'none' };

    case 'IDLE':
    default:
      return { next: state, event: 'none' };
  }
}

export interface AccountProgressSnapshot {
  fishCount?: number;
  totalCoinsEarned?: number;
  coins?: number;
  playTimeSeconds?: number;
  discoveredFish?: Record<number, number>;
  ownedCosmetics?: unknown[];
  inventoryLength?: number;
  catchHistoryLength?: number;
  hasOgTitle?: boolean;
  underworldUnlocked?: boolean;
}

export function getAccountCatchCount(
  snapshot: AccountProgressSnapshot
): number {
  const explicitCatches = Math.max(0, Number(snapshot.fishCount) || 0);
  const discoveredCatches = snapshot.discoveredFish
    ? Object.values(snapshot.discoveredFish).reduce(
        (sum, count) => sum + Math.max(0, Number(count) || 0),
        0
      )
    : 0;
  return Math.max(explicitCatches, discoveredCatches);
}

export function hasAccountProgress(snapshot: AccountProgressSnapshot): boolean {
  if (getAccountCatchCount(snapshot) > 0) return true;
  if ((snapshot.totalCoinsEarned ?? 0) > 0) return true;
  if ((snapshot.coins ?? 0) > 0) return true;
  if ((snapshot.playTimeSeconds ?? 0) >= 60) return true;
  if (snapshot.hasOgTitle || snapshot.underworldUnlocked) return true;
  if ((snapshot.ownedCosmetics?.length ?? 0) > 0) return true;
  if ((snapshot.inventoryLength ?? 0) > 0) return true;
  if ((snapshot.catchHistoryLength ?? 0) > 0) return true;
  return false;
}

export function resolveInitialTutorialStep(options: {
  tutorialDoneFlag: boolean;
  legacyTutorialDoneFlag?: boolean;
  accountProgress: AccountProgressSnapshot;
}): number {
  // Always keep tutorial active until the player / account achieves their first catch.
  if (getAccountCatchCount(options.accountProgress) === 0) {
    return 1;
  }
  if (
    options.tutorialDoneFlag ||
    options.legacyTutorialDoneFlag ||
    hasAccountProgress(options.accountProgress)
  ) {
    return 0;
  }
  return 1;
}

