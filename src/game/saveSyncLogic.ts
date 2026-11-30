import {
  ActiveTimedLuckBoost,
  ALL_FISH,
  CaughtPokemon,
  PokemonSpecies,
  RARITIES,
  Rarity,
  resolveActiveTimedLuckBoosts,
} from './pokemonData';
import { clampInventoryToCapacity, sanitizeBackpackCapacity } from './backpackLogic';
import {
  BaitInventory,
  createEmptyBaitInventory,
  reconcileEquippedBait,
  resolveUnderworldUnlockedFromLevel10,
  sanitizeBaitInventory,
  sanitizeClaimedLevelRewards,
  sanitizeEquippedBaitId,
  sanitizeLevelAndXp,
  WormBaitId,
} from './levelSystem';
import {
  normalizeZoneId,
  PlacedCabinFurniture,
  PlacedWallPlaque,
} from './parchmentMapAndCabin';
import { sanitizeSeenRarityTutorials } from './rarityTutorial';

export interface PlayerSettingsSnapshot {
  lang: 'en' | 'es';
  graphicsQuality: 'low' | 'normal' | 'rtx';
  characterBase: 'chico' | 'chica';
  hasChosenCharacter: boolean;
}

export interface CatchHistoryItemSnapshot {
  uid: string;
  fishId: number;
  fishName: string;
  rarity: Rarity;
  caughtAt: number;
  weightKg?: number;
  variantIndex?: number;
}

export interface SyncableSaveSnapshot {
  coins: number;
  fishCount: number;
  totalCoinsEarned: number;
  playTimeSeconds: number;
  level: number;
  xp: number;
  totalXp: number;
  discoveredFish: Record<number, number>;
  maxFishWeights: Record<number, number>;
  inventory: CaughtPokemon[];
  catchHistory: CatchHistoryItemSnapshot[];
  ownedCosmetics: string[];
  equippedCosmetics: string[];
  username: string;
  avatar: string;
  backpackCapacity: number;
  lastUsernameChangeAt: number;
  hasOgTitle: boolean;
  claimedIndexRewards: Record<number, boolean>;
  claimedLevelRewards: Record<number, boolean>;
  baitInventory: BaitInventory;
  equippedBaitId: WormBaitId | null;
  activeBaitCharges: number;
  luckBoostUntil: number;
  luckBoostMultiplier: number;
  activeTimedLuckBoosts: ActiveTimedLuckBoost[];
  underworldUnlocked: boolean;
  skyUnlocked: boolean;
  seenRarityTutorials: Rarity[];
  seenUnderworldIntro: boolean;
  seenUnderworldMarketIntro: boolean;
  hasVisitedUnderworld: boolean;
  cabinUnlocked: boolean;
  unlockedIslands: string[];
  activeIslandId: string;
  world: 'river' | 'underworld';
  ownedFurniture: string[];
  cabinFurniturePlacements: PlacedCabinFurniture[];
  cabinWallPlaques: PlacedWallPlaque[];
  settings?: Partial<PlayerSettingsSnapshot>;
  lastUpdated: number;
}

export interface StoredInventoryEntry {
  uid: string;
  speciesId?: number;
  species?: {
    id: number;
    name: string;
    rarity: Rarity;
    oneIn: number;
    baseValue: number;
    spriteColor: string;
    accentColor: string;
  };
  sellValue: number;
  caughtAt: number;
  weightKg?: number;
  variantIndex?: number;
}

const SPECIES_BY_ID: ReadonlyMap<number, PokemonSpecies> = new Map(
  ALL_FISH.map((f) => [f.id, f])
);

export function serializeInventoryForStorage(
  inventory: CaughtPokemon[],
  backpackCapacity: number
): StoredInventoryEntry[] {
  const safeCap = sanitizeBackpackCapacity(backpackCapacity);
  const clamped = clampInventoryToCapacity(inventory, safeCap);
  return clamped.map((item) => {
    const entry: StoredInventoryEntry = {
      uid: String(item.uid).slice(0, 96),
      speciesId: item.species.id,
      species: {
        id: item.species.id,
        name: item.species.name,
        rarity: item.species.rarity,
        oneIn: item.species.oneIn,
        baseValue: item.species.baseValue,
        spriteColor: item.species.spriteColor,
        accentColor: item.species.accentColor,
      },
      sellValue: Number.isFinite(item.sellValue) ? Math.max(0, Math.round(item.sellValue)) : 0,
      caughtAt: Number.isFinite(item.caughtAt) ? Math.max(0, Math.round(item.caughtAt)) : Date.now(),
    };
    if (
      typeof item.weightKg === 'number' &&
      Number.isFinite(item.weightKg) &&
      item.weightKg > 0
    ) {
      entry.weightKg = Math.round(item.weightKg * 100) / 100;
    }
    if (typeof item.variantIndex === 'number' && Number.isFinite(item.variantIndex)) {
      entry.variantIndex = item.variantIndex;
    }
    return entry;
  });
}

export function deserializeInventoryFromStorage(
  raw: unknown,
  backpackCapacity: number,
  speciesLookup: ReadonlyMap<number, PokemonSpecies> = SPECIES_BY_ID
): CaughtPokemon[] {
  if (!Array.isArray(raw)) return [];
  const safeCap = sanitizeBackpackCapacity(backpackCapacity);
  const restored: CaughtPokemon[] = [];

  for (let idx = 0; idx < raw.length; idx++) {
    const item = raw[idx];
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const rawSpecies =
      rec.species && typeof rec.species === 'object'
        ? (rec.species as Record<string, unknown>)
        : null;
    const speciesId = Number(rec.speciesId ?? rawSpecies?.id);
    const catalogSpecies = Number.isFinite(speciesId)
      ? speciesLookup.get(speciesId)
      : undefined;

    let species: PokemonSpecies | undefined = catalogSpecies;
    if (!species && rawSpecies) {
      const rarityRaw = String(rawSpecies.rarity ?? 'Común');
      const rarity: Rarity =
        rarityRaw in RARITIES ? (rarityRaw as Rarity) : 'Común';
      if (Number.isFinite(speciesId) && typeof rawSpecies.name === 'string' && rawSpecies.name.trim()) {
        species = {
          id: speciesId,
          name: rawSpecies.name.trim(),
          rarity,
          oneIn: Number(rawSpecies.oneIn) || 10,
          baseValue: Number(rawSpecies.baseValue) || 10,
          spriteColor: String(rawSpecies.spriteColor || '#38bdf8'),
          accentColor: String(rawSpecies.accentColor || '#0284c7'),
        };
      }
    }
    if (!species) continue;

    const uid =
      typeof rec.uid === 'string' && rec.uid.trim()
        ? rec.uid.trim().slice(0, 96)
        : `restored-${species.id}-${idx}-${Date.now()}`;
    const sellValue =
      typeof rec.sellValue === 'number' && Number.isFinite(rec.sellValue) && rec.sellValue >= 0
        ? Math.round(rec.sellValue)
        : species.baseValue;
    const caughtAt =
      typeof rec.caughtAt === 'number' && Number.isFinite(rec.caughtAt) && rec.caughtAt > 0
        ? Math.round(rec.caughtAt)
        : Date.now();

    const caught: CaughtPokemon = {
      uid,
      species,
      sellValue,
      caughtAt,
    };
    if (typeof rec.weightKg === 'number' && Number.isFinite(rec.weightKg) && rec.weightKg > 0) {
      caught.weightKg = Math.round(rec.weightKg * 100) / 100;
    }
    if (typeof rec.variantIndex === 'number' && Number.isFinite(rec.variantIndex)) {
      caught.variantIndex = rec.variantIndex;
    }
    restored.push(caught);
    if (restored.length >= safeCap) break;
  }

  return clampInventoryToCapacity(restored, safeCap);
}

export function extractTimestampMs(val: unknown): number {
  if (typeof val === 'number' && Number.isFinite(val) && val > 0) {
    return Math.round(val);
  }
  if (val && typeof val === 'object') {
    const obj = val as { toMillis?: () => number; seconds?: number; nanoseconds?: number };
    if (typeof obj.toMillis === 'function') {
      const ms = obj.toMillis();
      if (Number.isFinite(ms) && ms > 0) return Math.round(ms);
    }
    if (typeof obj.seconds === 'number' && Number.isFinite(obj.seconds)) {
      const nanos = typeof obj.nanoseconds === 'number' ? obj.nanoseconds : 0;
      const ms = obj.seconds * 1000 + Math.floor(nanos / 1_000_000);
      if (Number.isFinite(ms) && ms > 0) return Math.round(ms);
    }
  }
  return 0;
}

export function extractCloudUpdatedAtMs(cloudData: Record<string, unknown> | null | undefined): number {
  if (!cloudData) return 0;
  const clientMs = extractTimestampMs(cloudData.lastUpdated);
  const serverMs = extractTimestampMs(cloudData.updatedAt);
  return Math.max(clientMs, serverMs);
}

export function countDiscoveredSpecies(discovered: Record<number, number> | undefined): number {
  if (!discovered) return 0;
  let count = 0;
  for (const val of Object.values(discovered)) {
    if (typeof val === 'number' && val > 0) count++;
  }
  return count;
}

export function hasMeaningfulProgress(save: Partial<SyncableSaveSnapshot> | null | undefined): boolean {
  if (!save) return false;
  if ((save.fishCount ?? 0) > 0) return true;
  if ((save.coins ?? 0) > 0) return true;
  if ((save.totalCoinsEarned ?? 0) > 0) return true;
  if ((save.totalXp ?? 0) > 0) return true;
  if ((save.level ?? 1) > 1) return true;
  if ((save.ownedCosmetics?.length ?? 0) > 0) return true;
  if ((save.inventory?.length ?? 0) > 0) return true;
  if ((save.catchHistory?.length ?? 0) > 0) return true;
  if (countDiscoveredSpecies(save.discoveredFish) > 0) return true;
  if (Boolean(save.underworldUnlocked)) return true;
  if (Boolean(save.cabinUnlocked)) return true;
  if (Boolean(save.hasOgTitle)) return true;
  if ((save.backpackCapacity ?? 10) > 10) return true;
  if ((save.ownedFurniture?.length ?? 0) > 0) return true;
  if ((save.cabinFurniturePlacements?.length ?? 0) > 0) return true;
  if ((save.cabinWallPlaques?.length ?? 0) > 0) return true;
  if ((save.playTimeSeconds ?? 0) >= 5) return true;
  return false;
}

export function computeProgressScore(save: Partial<SyncableSaveSnapshot> | null | undefined): number {
  if (!save) return 0;
  const discoveredCount = countDiscoveredSpecies(save.discoveredFish);
  const ownedCosmeticsCount = save.ownedCosmetics?.length ?? 0;
  const ownedFurnitureCount = save.ownedFurniture?.length ?? 0;
  const claimedIndexCount = Object.values(save.claimedIndexRewards ?? {}).filter(Boolean).length;
  const claimedLevelCount = Object.values(save.claimedLevelRewards ?? {}).filter(Boolean).length;
  const totalBaits = Object.values(save.baitInventory ?? {}).reduce(
    (sum, n) => sum + (typeof n === 'number' && n > 0 ? n : 0),
    0
  );

  return (
    Math.max(0, save.fishCount ?? 0) * 100 +
    Math.max(0, save.totalXp ?? 0) * 2 +
    Math.max(0, (save.level ?? 1) - 1) * 500 +
    Math.max(0, save.totalCoinsEarned ?? 0) * 0.25 +
    Math.max(0, save.coins ?? 0) * 0.1 +
    discoveredCount * 400 +
    ownedCosmeticsCount * 600 +
    ownedFurnitureCount * 250 +
    Math.max(0, (save.backpackCapacity ?? 10) - 10) * 150 +
    (save.inventory?.length ?? 0) * 50 +
    claimedIndexCount * 200 +
    claimedLevelCount * 300 +
    totalBaits * 20 +
    (save.underworldUnlocked ? 5000 : 0) +
    (save.cabinUnlocked ? 1500 : 0) +
    (save.hasOgTitle ? 2000 : 0) +
    Math.max(0, save.playTimeSeconds ?? 0) * 0.5
  );
}

function mergeDiscoveredMaps(
  primary: Record<number, number>,
  secondary: Record<number, number>
): Record<number, number> {
  const merged: Record<number, number> = {};
  for (const [k, v] of Object.entries(secondary)) {
    const id = Number(k);
    if (Number.isFinite(id) && typeof v === 'number' && v >= 0) {
      merged[id] = v;
    }
  }
  for (const [k, v] of Object.entries(primary)) {
    const id = Number(k);
    if (Number.isFinite(id) && typeof v === 'number' && v >= 0) {
      merged[id] = Math.max(merged[id] ?? 0, v);
    }
  }
  return merged;
}

function mergeWeightMaps(
  primary: Record<number, number>,
  secondary: Record<number, number>
): Record<number, number> {
  const merged: Record<number, number> = {};
  for (const [k, v] of Object.entries(secondary)) {
    const id = Number(k);
    if (Number.isFinite(id) && typeof v === 'number' && Number.isFinite(v) && v > 0) {
      merged[id] = v;
    }
  }
  for (const [k, v] of Object.entries(primary)) {
    const id = Number(k);
    if (Number.isFinite(id) && typeof v === 'number' && Number.isFinite(v) && v > 0) {
      merged[id] = Math.max(merged[id] ?? 0, v);
    }
  }
  return merged;
}

function mergeBoolMaps(
  primary: Record<number, boolean>,
  secondary: Record<number, boolean>
): Record<number, boolean> {
  const merged: Record<number, boolean> = {};
  for (const [k, v] of Object.entries(secondary)) {
    if (v) merged[Number(k)] = true;
  }
  for (const [k, v] of Object.entries(primary)) {
    if (v) merged[Number(k)] = true;
  }
  return merged;
}

function mergeStringSet(primary: string[], secondary: string[], maxLen: number): string[] {
  return Array.from(
    new Set([...primary, ...secondary].map(String).filter((s) => s.length > 0))
  ).slice(0, maxLen);
}

function mergeMonotonicUnlocks(
  primary: SyncableSaveSnapshot,
  secondary: SyncableSaveSnapshot,
  resolvedLastUpdated: number
): { merged: SyncableSaveSnapshot; addedFromSecondary: boolean } {
  const mergedDiscovered = mergeDiscoveredMaps(primary.discoveredFish, secondary.discoveredFish);
  const mergedWeights = mergeWeightMaps(primary.maxFishWeights, secondary.maxFishWeights);
  const mergedOwnedCosmetics = mergeStringSet(primary.ownedCosmetics, secondary.ownedCosmetics, 500);
  const mergedOwnedFurniture = mergeStringSet(primary.ownedFurniture, secondary.ownedFurniture, 200);
  const mergedClaimedIndex = mergeBoolMaps(primary.claimedIndexRewards, secondary.claimedIndexRewards);
  const mergedClaimedLevel = sanitizeClaimedLevelRewards(
    mergeBoolMaps(primary.claimedLevelRewards, secondary.claimedLevelRewards)
  );
  const mergedSeenTutorials = sanitizeSeenRarityTutorials([
    ...primary.seenRarityTutorials,
    ...secondary.seenRarityTutorials,
  ]);
  const mergedTotalXp = Math.max(primary.totalXp, secondary.totalXp);
  const mergedLevelInfo = sanitizeLevelAndXp(
    Math.max(primary.level, secondary.level),
    primary.xp,
    mergedTotalXp
  );
  const mergedBackpackCapacity = sanitizeBackpackCapacity(
    Math.max(primary.backpackCapacity, secondary.backpackCapacity)
  );
  const mergedUnderworld =
    Boolean(primary.underworldUnlocked || secondary.underworldUnlocked) ||
    resolveUnderworldUnlockedFromLevel10({
      playerLevel: mergedLevelInfo.level,
      claimedLevelRewards: mergedClaimedLevel,
      savedUnderworldUnlocked: Boolean(primary.underworldUnlocked || secondary.underworldUnlocked),
    });
  const mergedSky = Boolean(primary.skyUnlocked || secondary.skyUnlocked);
  const mergedHasVisitedUw = Boolean(
    primary.hasVisitedUnderworld || secondary.hasVisitedUnderworld || mergedUnderworld
  );
  const mergedCabin = Boolean(
    primary.cabinUnlocked || secondary.cabinUnlocked || mergedUnderworld || mergedHasVisitedUw
  );
  const mergedIslands = Array.from(
    new Set([
      'earth_dock',
      ...primary.unlockedIslands.map(normalizeZoneId),
      ...secondary.unlockedIslands.map(normalizeZoneId),
      ...(mergedUnderworld ? ['underworld_volcanic'] : []),
      ...(mergedSky ? ['sky_sanctuary'] : []),
    ])
  ).slice(0, 20);
  const mergedHasOg = Boolean(primary.hasOgTitle || secondary.hasOgTitle);
  const mergedFishCount = Math.max(primary.fishCount, secondary.fishCount);
  const mergedTotalCoinsEarned = Math.max(primary.totalCoinsEarned, secondary.totalCoinsEarned);
  const mergedPlayTime = Math.max(primary.playTimeSeconds, secondary.playTimeSeconds);

  const primaryPlacements =
    primary.cabinFurniturePlacements.length > 0
      ? primary.cabinFurniturePlacements
      : secondary.cabinFurniturePlacements;
  const primaryPlaques =
    primary.cabinWallPlaques.length > 0
      ? primary.cabinWallPlaques
      : secondary.cabinWallPlaques;
  const primaryInventory = clampInventoryToCapacity(
    primary.inventory.length > 0 ? primary.inventory : secondary.inventory,
    mergedBackpackCapacity
  );
  const primaryHistory =
    primary.catchHistory.length > 0 ? primary.catchHistory : secondary.catchHistory;

  const nowMs = Date.now();
  const mergedLuckUntil = Math.max(
    primary.luckBoostUntil > nowMs ? primary.luckBoostUntil : 0,
    secondary.luckBoostUntil > nowMs ? secondary.luckBoostUntil : 0
  );
  const mergedLuckMult =
    mergedLuckUntil > nowMs
      ? primary.luckBoostUntil >= secondary.luckBoostUntil
        ? primary.luckBoostMultiplier
        : secondary.luckBoostMultiplier
      : primary.luckBoostMultiplier;
  const mergedBoosts = resolveActiveTimedLuckBoosts(
    [
      ...(primary.activeTimedLuckBoosts ?? []),
      ...(secondary.activeTimedLuckBoosts ?? []),
    ],
    nowMs
  );

  const merged: SyncableSaveSnapshot = {
    ...primary,
    fishCount: mergedFishCount,
    totalCoinsEarned: mergedTotalCoinsEarned,
    playTimeSeconds: mergedPlayTime,
    level: mergedLevelInfo.level,
    xp: mergedLevelInfo.xp,
    totalXp: mergedLevelInfo.totalXp,
    discoveredFish: mergedDiscovered,
    maxFishWeights: mergedWeights,
    inventory: primaryInventory,
    catchHistory: primaryHistory,
    ownedCosmetics: mergedOwnedCosmetics,
    backpackCapacity: mergedBackpackCapacity,
    hasOgTitle: mergedHasOg,
    claimedIndexRewards: mergedClaimedIndex,
    claimedLevelRewards: mergedClaimedLevel,
    luckBoostUntil: Math.max(mergedLuckUntil, mergedBoosts.maxExpiresAt),
    luckBoostMultiplier:
      mergedBoosts.combinedTimedMultiplier > 1
        ? mergedBoosts.combinedTimedMultiplier
        : mergedLuckMult,
    activeTimedLuckBoosts: mergedBoosts.activeBoosts,
    underworldUnlocked: mergedUnderworld,
    skyUnlocked: mergedSky,
    seenRarityTutorials: mergedSeenTutorials,
    seenUnderworldIntro: Boolean(primary.seenUnderworldIntro || secondary.seenUnderworldIntro),
    seenUnderworldMarketIntro: Boolean(
      primary.seenUnderworldMarketIntro || secondary.seenUnderworldMarketIntro
    ),
    hasVisitedUnderworld: mergedHasVisitedUw,
    cabinUnlocked: mergedCabin,
    unlockedIslands: mergedIslands,
    ownedFurniture: mergedOwnedFurniture,
    cabinFurniturePlacements: primaryPlacements,
    cabinWallPlaques: primaryPlaques,
    lastUpdated: resolvedLastUpdated,
  };

  const addedFromSecondary =
    mergedOwnedCosmetics.length > primary.ownedCosmetics.length ||
    mergedOwnedFurniture.length > primary.ownedFurniture.length ||
    mergedUnderworld !== primary.underworldUnlocked ||
    mergedCabin !== primary.cabinUnlocked ||
    mergedHasOg !== primary.hasOgTitle ||
    mergedBackpackCapacity > primary.backpackCapacity ||
    mergedFishCount > primary.fishCount ||
    mergedTotalXp > primary.totalXp ||
    mergedTotalCoinsEarned > primary.totalCoinsEarned ||
    countDiscoveredSpecies(mergedDiscovered) > countDiscoveredSpecies(primary.discoveredFish) ||
    (primary.cabinFurniturePlacements.length === 0 && secondary.cabinFurniturePlacements.length > 0) ||
    (primary.cabinWallPlaques.length === 0 && secondary.cabinWallPlaques.length > 0) ||
    (primary.inventory.length === 0 && secondary.inventory.length > 0);

  return { merged, addedFromSecondary };
}

export interface SaveConflictResolution {
  winner: 'local' | 'cloud' | 'merged_local' | 'merged_cloud';
  resolved: SyncableSaveSnapshot;
  shouldUploadToCloud: boolean;
  shouldApplyToLocal: boolean;
}

/**
 * Compares local and cloud saves safely so local progress is NEVER blindly
 * overwritten by an empty or older cloud save on login or page refresh.
 */
export function resolveLocalVsCloudSave(
  localSave: SyncableSaveSnapshot,
  cloudSave: SyncableSaveSnapshot | null,
  nowMs: number = Date.now()
): SaveConflictResolution {
  const localHasProgress = hasMeaningfulProgress(localSave);
  const cloudHasProgress = hasMeaningfulProgress(cloudSave);

  // 1. No cloud document yet, or cloud document is completely empty
  if (!cloudSave || !cloudHasProgress) {
    const resolvedTs = Math.max(localSave.lastUpdated || 0, nowMs);
    return {
      winner: 'local',
      resolved: {
        ...localSave,
        lastUpdated: resolvedTs,
      },
      shouldUploadToCloud: true,
      shouldApplyToLocal: false,
    };
  }

  // 2. Local save is empty / fresh install, while cloud has real progress
  if (!localHasProgress) {
    const resolvedTs = Math.max(cloudSave.lastUpdated || 0, nowMs);
    return {
      winner: 'cloud',
      resolved: {
        ...cloudSave,
        lastUpdated: resolvedTs,
      },
      shouldUploadToCloud: false,
      shouldApplyToLocal: true,
    };
  }

  // 3. Both local and cloud have real progress -> compare timestamps & progress metrics
  const localTs = Math.max(0, localSave.lastUpdated || 0);
  const cloudTs = Math.max(0, cloudSave.lastUpdated || 0);
  const localScore = computeProgressScore(localSave);
  const cloudScore = computeProgressScore(cloudSave);

  const localSignificantlyAhead =
    localScore > cloudScore * 1.01 + 50 ||
    localSave.fishCount > cloudSave.fishCount ||
    localSave.totalXp > cloudSave.totalXp;

  const cloudSignificantlyAhead =
    cloudScore > localScore * 1.01 + 50 ||
    cloudSave.fishCount > localSave.fishCount ||
    cloudSave.totalXp > localSave.totalXp;

  // Cloud is genuinely newer ONLY if its timestamp is newer (with 1.5s clock-skew grace)
  // AND it is not regressing significant local progress (e.g., offline play on local device).
  const cloudIsGenuinelyNewer =
    cloudTs > localTs + 1500 && !localSignificantlyAhead;

  // Local is newer, or local has higher progress than cloud (e.g. played offline or cloud save didn't flush before F5)
  const localWinsPrimary =
    !cloudIsGenuinelyNewer &&
    (localTs > cloudTs || localSignificantlyAhead || (!cloudSignificantlyAhead && localScore >= cloudScore));

  if (localWinsPrimary) {
    const resolvedTs = Math.max(localTs, cloudTs, nowMs);
    const { merged, addedFromSecondary } = mergeMonotonicUnlocks(
      localSave,
      cloudSave,
      resolvedTs
    );
    return {
      winner: addedFromSecondary ? 'merged_local' : 'local',
      resolved: merged,
      shouldUploadToCloud: true,
      shouldApplyToLocal: addedFromSecondary,
    };
  }

  // Cloud wins primary, while preserving any monotonic local-only unlocks
  const resolvedTs = Math.max(cloudTs, localTs);
  const { merged, addedFromSecondary } = mergeMonotonicUnlocks(
    cloudSave,
    localSave,
    addedFromSecondaryTimestamp(resolvedTs, nowMs)
  );
  return {
    winner: addedFromSecondary ? 'merged_cloud' : 'cloud',
    resolved: merged,
    shouldUploadToCloud: addedFromSecondary,
    shouldApplyToLocal: true,
  };
}

function addedFromSecondaryTimestamp(baseTs: number, nowMs: number): number {
  return baseTs > 0 ? baseTs : nowMs;
}

export function buildCloudSnapshotFromDoc(
  data: Record<string, unknown>,
  fallbackLocal: SyncableSaveSnapshot,
  isAdmin: boolean
): SyncableSaveSnapshot {
  const safeLevel = sanitizeLevelAndXp(
    typeof data.level === 'number' ? data.level : undefined,
    typeof data.xp === 'number' ? data.xp : undefined,
    typeof data.totalXp === 'number' ? data.totalXp : undefined
  );
  const discovered: Record<number, number> = {};
  if (data.discoveredFish && typeof data.discoveredFish === 'object') {
    for (const [k, v] of Object.entries(data.discoveredFish as Record<string, unknown>)) {
      const id = Number(k);
      if (Number.isFinite(id) && typeof v === 'number' && v >= 0) {
        discovered[id] = v;
      }
    }
  }
  const maxWeights: Record<number, number> = {};
  if (data.maxFishWeights && typeof data.maxFishWeights === 'object') {
    for (const [k, v] of Object.entries(data.maxFishWeights as Record<string, unknown>)) {
      const id = Number(k);
      if (Number.isFinite(id) && typeof v === 'number' && Number.isFinite(v) && v > 0) {
        maxWeights[id] = v;
      }
    }
  }
  const capacity = sanitizeBackpackCapacity(data.backpackCapacity);
  const inventory = deserializeInventoryFromStorage(data.inventory, capacity);
  const catchHistory: CatchHistoryItemSnapshot[] = Array.isArray(data.catchHistory)
    ? (data.catchHistory as Record<string, unknown>[])
        .filter((h) => h && typeof h === 'object' && Number.isFinite(Number(h.fishId)))
        .slice(0, 10)
        .map((h, i) => {
          const fishId = Number(h.fishId);
          const matched = SPECIES_BY_ID.get(fishId);
          const rawRarity = String(h.rarity ?? matched?.rarity ?? 'Común');
          const rarity: Rarity = rawRarity in RARITIES ? (rawRarity as Rarity) : 'Común';
          const entry: CatchHistoryItemSnapshot = {
            uid: typeof h.uid === 'string' && h.uid ? h.uid.slice(0, 80) : `hist-${fishId}-${i}`,
            fishId,
            fishName:
              typeof h.fishName === 'string' && h.fishName.trim()
                ? h.fishName.trim().slice(0, 64)
                : matched?.name ?? 'Fish',
            rarity,
            caughtAt: Number(h.caughtAt) || Date.now(),
          };
          if (typeof h.weightKg === 'number' && Number.isFinite(h.weightKg) && h.weightKg > 0) {
            entry.weightKg = h.weightKg;
          }
          if (typeof h.variantIndex === 'number' && Number.isFinite(h.variantIndex)) {
            entry.variantIndex = h.variantIndex;
          }
          return entry;
        })
    : [];

  const claimedIndex: Record<number, boolean> = {};
  if (data.claimedIndexRewards && typeof data.claimedIndexRewards === 'object') {
    for (const [k, v] of Object.entries(data.claimedIndexRewards as Record<string, unknown>)) {
      if (v) claimedIndex[Number(k)] = true;
    }
  }
  const claimedLevel = sanitizeClaimedLevelRewards(data.claimedLevelRewards);
  const baitInv =
    data.baitInventory !== undefined
      ? sanitizeBaitInventory(data.baitInventory)
      : createEmptyBaitInventory();
  const reconciledBait = reconcileEquippedBait(
    baitInv,
    sanitizeEquippedBaitId(data.equippedBaitId),
    typeof data.activeBaitCharges === 'number' ? data.activeBaitCharges : 0
  );

  const nowMs = Date.now();
  const luckUntil =
    typeof data.luckBoostUntil === 'number' &&
    Number.isFinite(data.luckBoostUntil) &&
    data.luckBoostUntil > nowMs
      ? data.luckBoostUntil
      : 0;
  const luckMult =
    typeof data.luckBoostMultiplier === 'number' &&
    Number.isFinite(data.luckBoostMultiplier) &&
    data.luckBoostMultiplier >= 1
      ? Math.min(1000, Math.round(data.luckBoostMultiplier * 100) / 100)
      : 2;

  const underworldUnlocked =
    Boolean(data.underworldUnlocked) ||
    resolveUnderworldUnlockedFromLevel10({
      playerLevel: safeLevel.level,
      claimedLevelRewards: claimedLevel,
      savedUnderworldUnlocked: Boolean(data.underworldUnlocked),
    });
  const skyUnlocked = Boolean(
    data.skyUnlocked ||
      (Array.isArray(data.unlockedIslands) && data.unlockedIslands.includes('sky_sanctuary'))
  );
  const hasVisitedUnderworld = Boolean(data.hasVisitedUnderworld || underworldUnlocked);
  const cabinUnlocked = Boolean(
    data.cabinUnlocked || underworldUnlocked || hasVisitedUnderworld
  );

  const rawIslands = Array.isArray(data.unlockedIslands)
    ? data.unlockedIslands.map((id) => normalizeZoneId(String(id)))
    : [];
  const unlockedIslands = Array.from(
    new Set([
      'earth_dock',
      ...rawIslands,
      ...(underworldUnlocked ? ['underworld_volcanic'] : []),
      ...(skyUnlocked ? ['sky_sanctuary'] : []),
    ])
  ).slice(0, 20);

  const rawAvatar = typeof data.avatar === 'string' && data.avatar.trim() ? data.avatar.trim() : fallbackLocal.avatar;
  const safeAvatar = rawAvatar === 'permadeath_admin' && !isAdmin ? '🐟' : rawAvatar;

  const activeIslandId =
    typeof data.activeIslandId === 'string' && data.activeIslandId.trim()
      ? normalizeZoneId(data.activeIslandId)
      : 'earth_dock';

  const cloudWorld: 'river' | 'underworld' =
    activeIslandId === 'underworld_volcanic' && underworldUnlocked ? 'underworld' : 'river';

  const placements: PlacedCabinFurniture[] = Array.isArray(data.cabinFurniturePlacements)
    ? (data.cabinFurniturePlacements as PlacedCabinFurniture[]).filter(
        (p) => Boolean(p && typeof p.instanceId === 'string' && typeof p.furnitureId === 'string')
      )
    : [];

  const plaques: PlacedWallPlaque[] = Array.isArray(data.cabinWallPlaques)
    ? (data.cabinWallPlaques as PlacedWallPlaque[]).filter(
        (w) => Boolean(w && typeof w.slotId === 'string' && typeof w.plaqueId === 'string')
      )
    : [];

  const rawSettings =
    data.settings && typeof data.settings === 'object'
      ? (data.settings as Record<string, unknown>)
      : undefined;
  const parsedSettings: Partial<PlayerSettingsSnapshot> = {};
  if (rawSettings?.lang === 'en' || rawSettings?.lang === 'es') {
    parsedSettings.lang = rawSettings.lang;
  }
  if (
    rawSettings?.graphicsQuality === 'low' ||
    rawSettings?.graphicsQuality === 'normal' ||
    rawSettings?.graphicsQuality === 'rtx'
  ) {
    parsedSettings.graphicsQuality = rawSettings.graphicsQuality;
  }
  if (data.characterGender === 'female' || rawSettings?.characterBase === 'chica') {
    parsedSettings.characterBase = 'chica';
    parsedSettings.hasChosenCharacter = true;
  } else if (data.characterGender === 'male' || rawSettings?.characterBase === 'chico') {
    parsedSettings.characterBase = 'chico';
    parsedSettings.hasChosenCharacter = true;
  }

  return {
    coins: typeof data.coins === 'number' && Number.isFinite(data.coins) ? Math.max(0, data.coins) : 0,
    fishCount: typeof data.fishCount === 'number' && Number.isFinite(data.fishCount) ? Math.max(0, data.fishCount) : 0,
    totalCoinsEarned:
      typeof data.totalCoinsEarned === 'number' && Number.isFinite(data.totalCoinsEarned)
        ? Math.max(0, data.totalCoinsEarned)
        : 0,
    playTimeSeconds:
      typeof data.playTimeSeconds === 'number' && Number.isFinite(data.playTimeSeconds)
        ? Math.max(0, data.playTimeSeconds)
        : 0,
    level: safeLevel.level,
    xp: safeLevel.xp,
    totalXp: safeLevel.totalXp,
    discoveredFish: discovered,
    maxFishWeights: maxWeights,
    inventory,
    catchHistory,
    ownedCosmetics: Array.isArray(data.ownedCosmetics) ? data.ownedCosmetics.map(String) : [],
    equippedCosmetics: Array.isArray(data.equippedCosmetics) ? data.equippedCosmetics.map(String) : [],
    username:
      typeof data.username === 'string' && data.username.trim()
        ? data.username.trim().slice(0, 32)
        : fallbackLocal.username,
    avatar: safeAvatar,
    backpackCapacity: capacity,
    lastUsernameChangeAt:
      typeof data.lastUsernameChangeAt === 'number' && Number.isFinite(data.lastUsernameChangeAt)
        ? Math.max(0, data.lastUsernameChangeAt)
        : 0,
    hasOgTitle: Boolean(data.hasOgTitle),
    claimedIndexRewards: claimedIndex,
    claimedLevelRewards: claimedLevel,
    baitInventory: baitInv,
    equippedBaitId: reconciledBait.equippedBaitId,
    activeBaitCharges: reconciledBait.activeCharges,
    luckBoostUntil: luckUntil,
    luckBoostMultiplier: luckMult,
    activeTimedLuckBoosts:
      luckUntil > nowMs
        ? [{ id: 'cloud_saved', multiplier: luckMult, expiresAt: luckUntil }]
        : [],
    underworldUnlocked,
    skyUnlocked,
    seenRarityTutorials: Array.isArray(data.seenRarityTutorials)
      ? sanitizeSeenRarityTutorials(data.seenRarityTutorials)
      : [],
    seenUnderworldIntro: Boolean(data.seenUnderworldIntro),
    seenUnderworldMarketIntro: Boolean(data.seenUnderworldMarketIntro),
    hasVisitedUnderworld,
    cabinUnlocked,
    unlockedIslands,
    activeIslandId,
    world: cloudWorld,
    ownedFurniture: Array.isArray(data.ownedFurniture) ? data.ownedFurniture.map(String) : [],
    cabinFurniturePlacements: placements,
    cabinWallPlaques: plaques,
    settings: Object.keys(parsedSettings).length > 0 ? parsedSettings : undefined,
    lastUpdated: extractCloudUpdatedAtMs(data),
  };
}

export function formatGoogleAuthError(error: unknown, lang: 'en' | 'es'): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: string }).code)
      : '';
  switch (code) {
    case 'auth/popup-closed-by-user':
      return lang === 'en'
        ? 'The Google window was closed before completing sign-in.'
        : 'Se cerró la ventana de Google antes de completar el acceso.';
    case 'auth/cancelled-popup-request':
      return lang === 'en'
        ? 'Another Google sign-in window was opened. Please try again.'
        : 'Se abrió otra ventana de acceso con Google. Inténtalo de nuevo.';
    case 'auth/popup-blocked':
      return lang === 'en'
        ? 'Your browser blocked the Google popup window. Please allow popups to continue.'
        : 'Tu navegador bloqueó la ventana emergente de Google. Permítela para continuar.';
    case 'auth/network-request-failed':
      return lang === 'en'
        ? 'Network error while connecting to Google. Your local progress is safe.'
        : 'Error de red al conectar con Google. Tu progreso local está a salvo.';
    case 'auth/unauthorized-domain':
      return lang === 'en'
        ? 'This domain is not authorized for Google Sign-In. Local save remains active.'
        : 'Este dominio no está autorizado para Google Sign-In. El guardado local sigue activo.';
    default:
      return lang === 'en'
        ? 'Could not sign in with Google. Your local progress is safe—please try again.'
        : 'No se pudo iniciar sesión con Google. Tu progreso local está a salvo; inténtalo de nuevo.';
  }
}
