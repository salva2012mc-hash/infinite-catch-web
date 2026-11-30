import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FishingMinigame } from './game/FishingMinigame';
import {
  Volume2,
  VolumeX,
  Pause,
  Trash2,
  AlertTriangle,
  Store,
  Shirt,
  X,
  BookOpen,
  Trophy,
  Clock,
  Music,
  Medal,
  Lock,
  ChevronDown,
  ChevronUp,
  Users,
  Fish,
  Info,
  Star,
  Crown,
  Heart,
  Sparkles,
  ArrowUp,
  ArrowDown,
  Search,
  User as UserIcon,
  Terminal,
  Globe,
  Monitor,
  Sun,
  ScrollText,
  CheckCircle2,
  Flame,
  Shield,
  Compass,
  Home,
  ArrowRight,
} from 'lucide-react';
import {
  buildCloudSnapshotFromDoc,
  deserializeInventoryFromStorage,
  formatGoogleAuthError,
  type PlayerSettingsSnapshot,
  resolveLocalVsCloudSave,
  serializeInventoryForStorage,
  type StoredInventoryEntry,
  type SyncableSaveSnapshot,
} from './game/saveSyncLogic';
import { WorldTravelOverlay } from './components/WorldSwitcher';
import { ClanEmblemBadge } from './components/ClanEmblemBadge';
import { FriendsPanel } from './components/FriendsPanel';
import { ClansPanel } from './components/ClansPanel';
import { EditorialPortal } from './components/EditorialPortal';
import {
  BAIT_GUIDE_ROWS,
  EDITORIAL_HEADER_COPY,
  EXPANDED_FAQS,
  ROD_GUIDE_ROWS,
} from './game/editorialPortalContent';
import {
  getRuntimeContext,
  isTargetInsideScrollableArea,
} from './game/runtimeEnvironment';
import { ParchmentMapModal } from './game/ParchmentMapModal';
import {
  Cabin3DScene,
  CabinFurnitureIllustrationSvg,
  type CabinCharacterAppearance,
  type CabinVisitTarget,
} from './game/Cabin3DScene';
import {
  CABIN_FURNITURE_CATALOG,
  normalizeZoneId,
  shouldUnlockForestCabin,
  canVisitPlayerCabin,
  type CabinFurnitureDef,
  type PlacedCabinFurniture,
  type PlacedWallPlaque,
} from './game/parchmentMapAndCabin';
import { adManager, AdManager } from './game/AdManager';
import {
  createInitialFishingState,
  FishingPhase,
  FishingState,
  getAccountCatchCount,
  getCombinedCoinMultiplier,
  getEquippedRodStats,
  getZoneCoinMultiplier,
  resolveInitialTutorialStep,
  triggerFishingAction,
} from './game/fishingLogic';
import {
  MAX_BACKPACK_CAPACITY,
  canStartOrContinueFishingAction,
  canStoreCatchInBackpack,
  clampInventoryToCapacity,
  getBackpackUpgradeInfo,
  isBackpackFull,
  sanitizeBackpackCapacity,
  tryAddCatchToBackpack,
} from './game/backpackLogic';
import {
  FightFailReason,
  FightTelemetry,
  createInitialFightTelemetry,
} from './game/fightPhysics';
import {
  GameMode,
  GraphicsQuality,
  IceFishingCanvas,
} from './game/IceFishingCanvas';
import {
  MarketTutorialSubStep,
  getHighlightedStallForTutorial,
  getMarketTourCardContent,
  getNextMarketTutorialSubStep,
  isMarketTourStallStep,
  resolveMarketSubStepOnSceneState,
  shouldCompleteMarketTutorial,
} from './game/marketTutorial';
import {
  BaitInventory,
  LEVEL_REWARD_MAX_LUCK_DURATION_MS,
  LEVEL_REWARD_MAX_LUCK_MULTIPLIER,
  MAX_PLAYER_LEVEL,
  REWARD_ROAD_MAX_LEVEL,
  REWARD_ROAD_MILESTONES,
  RewardBadgeType,
  WORM_BAIT_CATALOG,
  WormBaitId,
  WormBaitItem,
  applyXpGain,
  calculateCatchXp,
  canEquipWormBait,
  claimLevelReward,
  consumeWormCastCharge,
  createEmptyBaitInventory,
  formatRewardDuration,
  getBaitsForWorldMarket,
  getLevelProgressFromTotalXp,
  getRewardRoadStatus,
  getTotalBaitCastsAvailable,
  getUnclaimedRewardRoadCount,
  getWormBaitById,
  getXpRequiredForLevel,
  reconcileEquippedBait,
  resolveClaimAllLuckReward,
  resolveUnderworldUnlockedFromLevel10,
  sanitizeBaitInventory,
  sanitizeClaimedLevelRewards,
  sanitizeEquippedBaitId,
  sanitizeLevelAndXp,
} from './game/levelSystem';
import {
  RealisticFishThumb,
} from './game/RealisticFishThumb';
import {
  Language,
  t,
  getFishName,
  getRarityName,
  getRarityFilterLabel,
  getCosmeticName,
  getCosmeticDescription,
  formatNumber,
} from './game/i18n';
import {
  AnglerSkinPreview,
  CoinIcon,
  CosmeticItemDrawing,
  equipCosmeticWithRules,
  getCosmeticCategory,
  getCosmeticEquipGroup,
  PANTS_COLORS,
  SHIRT_COLORS,
  SkinStudioModal,
  SUIT_IDS,
} from './game/CosmeticVisuals';
import {
  ActiveTimedLuckBoost,
  CaughtPokemon,
  COSMETICS_CATALOG,
  ALL_COSMETICS_CATALOG,
  MAX_COMBINED_LUCK_MULTIPLIER,
  PLATINUM_SHIRT_PREFIX,
  GOLD_MASTERY_THRESHOLD,
  PLATINUM_MASTERY_THRESHOLD,
  calculateCombinedLuckMultiplier,
  calculateWeightedSellValue,
  findCosmeticById,
  formatFishWeight,
  getBestFishFromDiscovered,
  getEquippedSkinStats,
  getMissingPlatinumFishShirts,
  getPlatinumFishShirtId,
  isItemVisibleInWorldMarket,
  isPlatinumFishShirtId,
  getRarityProbabilitySummary,
  getSpeciesOddsLabel,
  getSpeciesSellValue,
  isSkySpecies,
  isUnderworldSpecies,
  KANTO_SNOW_POKEMON,
  UNDERWORLD_POKEMON,
  SKY_POKEMON,
  ALL_FISH,
  LocalQuickSellMarket,
  mergeMaxFishWeightRecords,
  PokemonSpecies,
  RARITIES,
  Rarity,
  resolveActiveTimedLuckBoosts,
  rollFishWeightKg,
  rollPokemonCatch,
  sanitizeMaxFishWeights,
  updateMaxFishWeightRecord,
} from './game/pokemonData';
import {
  CURRENT_APP_VERSION,
  UPDATE_CHANGELOG,
  markUpdatesModalSeen,
  shouldShowUpdatesModal,
} from './game/updatesChangelog';
import {
  FriendEntry,
  FriendRequestRecord,
  deriveDeterministicFriendStats,
  normalizeUsernameKey,
  sanitizeEquippedCosmetics,
  sanitizePlayerNameWithFallback,
  validateFriendRequestAttempt,
  validatePlayerName,
} from './game/friendsLogic';
import {
  ClanMemberRecord,
  ClanRecord,
  MAX_CLAN_MEMBERS,
  calculateClanTotalCatches,
  canDemoteVicePresident,
  canEditClanInfo,
  canJoinClan,
  canKickClanMember,
  canLeaveClan,
  canPromoteToVicePresident,
  canTransferPresidency,
  sortClansByTotalCatches,
  validateClanDescription,
  validateClanName,
} from './game/clansLogic';
import { sound } from './game/sound';
import {
  parseAdminCommand,
  formatLuckTimeRemaining,
  AdminLuckResult,
} from './game/adminCommands';
import {
  OG_OFFER_END_MS,
  canClaimOgRod,
  formatOgOfferRemaining,
  latchOgOfferExpired,
  observeOgOfferClock,
  syncServerOgNowMs,
} from './game/ogOffer';
import {
  RARITY_TUTORIAL_STORAGE_KEY,
  loadSeenRarityTutorialsFromStorage,
  markRarityTutorialSeen,
  sanitizeSeenRarityTutorials,
  saveSeenRarityTutorialsToStorage,
} from './game/rarityTutorial';
import {
  UnderworldGuideKind,
  clearUnderworldGuidesFromStorage,
  getUnderworldGuideContent,
  loadUnderworldGuideSeen,
  resolveActiveUnderworldGuide,
  saveUnderworldGuideSeen,
} from './game/underworldGuide';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutFromGoogle,
} from './firebase';

import {
  DailyQuestsState,
  applyCatchToDailyQuests,
  applyCoinsToDailyQuests,
  applyPlayTimeToDailyQuests,
  claimDailyQuestReward,
  createDailyQuestsForDate,
  ensureDailyQuestsCurrent,
  formatQuestProgressLabel,
  getDailyDateKey,
  getMsUntilNextDailyReset,
  loadDailyQuestsState,
  saveDailyQuestsState,
} from './game/dailyQuests';

type ActivePanel = 'none' | 'market' | 'locker' | 'index' | 'leaderboard' | 'friends' | 'clans' | 'profile' | 'quests' | 'rewards';
type LeaderboardTab = 'time' | 'money' | 'catches' | 'clans';
type DeleteProgressStep = 'none' | 'warn1' | 'warn2' | 'minigame';

const SAVE_KEY = 'infinite_catch_save_v2';
const BACKUP_SAVE_KEY = 'infinite_catch_backup_v1';
const TUTORIAL_STORAGE_KEY = 'infinite_catch_tutorial_v2_done';
const MINIGAME_TUTORIAL_STORAGE_KEY = 'infinite_catch_minigame_tutorial_done';
const ADMIN_EMAIL = 'salva2012mc@gmail.com';

const DELETE_LEGENDARY_CHALLENGE: CaughtPokemon = {
  uid: 'delete-progress-legendary',
  species:
    KANTO_SNOW_POKEMON.find((p) => p.rarity === 'Legendaria') ??
    KANTO_SNOW_POKEMON[0],
  sellValue: 0,
  caughtAt: 0,
};

interface CloudLeaderboardEntry {
  ownerUid: string;
  username: string;
  avatar: string;
  catches: number;
  money: number;
  timeSeconds: number;
  isAdmin: boolean;
  hasOgTitle: boolean;
  bestFishId?: number;
  discoveredCount?: number;
  masteredCount?: number;
  underworldUnlocked?: boolean;
  equippedCosmetics?: string[];
  clanId?: string | null;
  clanName?: string;
  clanIconId?: string;
}

interface InspectedPlayerProfile {
  source: 'leaderboard' | 'friends' | 'clan' | 'profile';
  ownerUid?: string;
  username: string;
  avatar: string;
  catches: number;
  money: number;
  timeSeconds: number;
  isAdmin?: boolean;
  hasOgTitle?: boolean;
  isMe?: boolean;
  isFavorite?: boolean;
  rank?: number;
  bestFishId?: number;
  discoveredCount?: number;
  masteredCount?: number;
  underworldUnlocked?: boolean;
  equippedCosmetics?: string[];
  clanId?: string | null;
  clanName?: string;
  clanIconId?: string;
}

interface CatchHistoryEntry {
  uid: string;
  fishId: number;
  fishName: string;
  rarity: Rarity;
  weightKg?: number;
  caughtAt: number;
  variantIndex?: number;
}

function toCatchHistoryEntry(caught: CaughtPokemon): CatchHistoryEntry {
  const entry: CatchHistoryEntry = {
    uid: caught.uid,
    fishId: caught.species.id,
    fishName: caught.species.name,
    rarity: caught.species.rarity,
    caughtAt: Number(caught.caughtAt) || Date.now(),
  };
  if (typeof caught.weightKg === 'number' && Number.isFinite(caught.weightKg) && caught.weightKg > 0) {
    entry.weightKg = caught.weightKg;
  }
  if (typeof caught.variantIndex === 'number') {
    entry.variantIndex = caught.variantIndex;
  }
  return entry;
}

function sanitizeCatchHistory(raw: unknown): CatchHistoryEntry[] {
  if (!Array.isArray(raw)) return [];
  const result: CatchHistoryEntry[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const fishId = Number(obj.fishId);
    const matched = ALL_FISH.find((f) => f.id === fishId);
    const fishName =
      typeof obj.fishName === 'string' && obj.fishName.trim()
        ? obj.fishName.trim().slice(0, 64)
        : matched?.name;
    const rarityRaw = obj.rarity;
    const rarity: Rarity =
      typeof rarityRaw === 'string' && rarityRaw in RARITIES
        ? (rarityRaw as Rarity)
        : matched?.rarity ?? 'Común';
    if (!Number.isFinite(fishId) || !fishName) continue;
    const entry: CatchHistoryEntry = {
      uid:
        typeof obj.uid === 'string' && obj.uid
          ? obj.uid.slice(0, 80)
          : `hist-${fishId}-${result.length}`,
      fishId,
      fishName,
      rarity,
      caughtAt: Number(obj.caughtAt) || Date.now(),
    };
    if (typeof obj.weightKg === 'number' && Number.isFinite(obj.weightKg) && obj.weightKg > 0) {
      entry.weightKg = obj.weightKg;
    }
    if (typeof obj.variantIndex === 'number') {
      entry.variantIndex = obj.variantIndex;
    }
    result.push(entry);
    if (result.length >= 10) break;
  }
  return result;
}

function formatCatchDateTime(ts: number, lang: Language = 'en'): string {
  if (!ts || !Number.isFinite(ts)) return '—';
  const locale = lang === 'en' ? 'en-US' : 'es-ES';
  try {
    return new Intl.DateTimeFormat(locale, {
      day: '2-digit',
      month: '2-digit',
      year: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }).format(new Date(ts));
  } catch {
    return new Date(ts).toLocaleString(locale);
  }
}

interface SaveData {
  coins: number;
  fishCount: number;
  totalCoinsEarned: number;
  playTimeSeconds: number;
  level?: number;
  xp?: number;
  totalXp?: number;
  discoveredFish: Record<number, number>;
  maxFishWeights?: Record<number, number>;
  ownedCosmetics: string[];
  equippedCosmetics: string[];
  googleSignedIn: boolean;
  username: string;
  avatar: string;
  friends: FriendEntry[];
  backpackCapacity: number;
  lastUsernameChangeAt?: number;
  hasOgTitle?: boolean;
  claimedIndexRewards?: Record<number, boolean>;
  claimedLevelRewards?: Record<number, boolean>;
  baitInventory?: BaitInventory;
  equippedBaitId?: WormBaitId | null;
  activeBaitCharges?: number;
  luckBoostUntil?: number;
  luckBoostMultiplier?: number;
  activeTimedLuckBoosts?: ActiveTimedLuckBoost[];
  underworldUnlocked?: boolean;
  skyUnlocked?: boolean;
  catchHistory?: CatchHistoryEntry[];
  seenRarityTutorials?: Rarity[];
  seenUnderworldIntro?: boolean;
  seenUnderworldMarketIntro?: boolean;
  hasVisitedUnderworld?: boolean;
  cabinUnlocked?: boolean;
  unlockedIslands?: string[];
  activeIslandId?: string;
  ownedFurniture?: string[];
  cabinFurniturePlacements?: PlacedCabinFurniture[];
  cabinWallPlaques?: PlacedWallPlaque[];
  inventory?: StoredInventoryEntry[];
  world?: 'river' | 'underworld';
  settings?: Partial<PlayerSettingsSnapshot>;
  lastUpdated?: number;
}

const LUCK_BOOST_DURATION_MS = 90_000;
const OG_CLAIMS_KEY = 'infinite_catch_og_claims_v1';

function loadOgClaims(): number {
  try {
    const raw = localStorage.getItem(OG_CLAIMS_KEY);
    return raw ? Math.max(0, Number(raw) || 0) : 0;
  } catch {
    return 0;
  }
}

const REGISTERED_ACCOUNTS_KEY = 'infinite_catch_accounts_v1';

const DEFAULT_REGISTERED_ACCOUNTS: Record<string, FriendEntry> = {};

function loadAccountRegistry(): Record<string, FriendEntry> {
  try {
    const raw = localStorage.getItem(REGISTERED_ACCOUNTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, FriendEntry>;
      return { ...DEFAULT_REGISTERED_ACCOUNTS, ...parsed };
    }
  } catch {
    // ignore storage errors
  }
  return { ...DEFAULT_REGISTERED_ACCOUNTS };
}

function saveAccountRegistry(registry: Record<string, FriendEntry>) {
  try {
    localStorage.setItem(REGISTERED_ACCOUNTS_KEY, JSON.stringify(registry));
  } catch {
    // ignore storage errors
  }
}

function formatLongTime(secs: number): string {
  const safeSecs = Math.max(0, Math.floor(secs));
  const h = Math.floor(safeSecs / 3600);
  const m = Math.floor((safeSecs % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  const s = safeSecs % 60;
  return `${m}m ${s}s`;
}

const FORBIDDEN_WORDS = [
  'puta', 'putas', 'puto', 'putos', 'putita', 'puton', 'putoncio', 'putero',
  'mierda', 'mierdas', 'mierdon', 'caca',
  'polla', 'pollas', 'pollon', 'cipote', 'nabo', 'verga', 'vergas', 'vergon', 'pito', 'pija', 'rabo',
  'cono', 'coño', 'coños', 'chocho', 'coñazo',
  'cabron', 'cabrona', 'cabrones', 'cabronas', 'cabronazo', 'gilipollas', 'subnormal', 'retrasado', 'imbecil',
  'maricon', 'maricones', 'marica', 'maricas', 'mariconazo', 'bujarra',
  'chupala', 'mamada', 'mamarla', 'follar', 'folla', 'follada', 'follador',
  'capullo', 'capullos', 'hdp', 'hijoputa', 'hijadeputa', 'hijo de puta', 'malparido', 'malparida', 'gonorrea',
  'culiao', 'culiaos', 'conchetumadre', 'pendejo', 'pendeja', 'pendejos', 'zorra', 'zorras', 'zorron',
  'fuck', 'fucking', 'fucker', 'shit', 'shitty', 'bitch', 'bitches', 'cunt', 'dick', 'cock', 'pussy',
  'asshole', 'bastard', 'nigger', 'nigga', 'faggot', 'whore', 'slut', 'nazi', 'hitler'
];

function normalizeForProfanity(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[@4]/g, 'a')
    .replace(/[$5]/g, 's')
    .replace(/[0]/g, 'o')
    .replace(/[1!|]/g, 'i')
    .replace(/[3]/g, 'e');
}

export function validateFriendUsername(
  rawName: string,
  lang: Language = 'en'
): {
  valid: boolean;
  cleanName: string;
  error?: string;
} {
  const cleanName = rawName.trim();
  if (cleanName.length < 2 || cleanName.length > 20) {
    return {
      valid: false,
      cleanName,
      error:
        lang === 'en'
          ? 'Name must be between 2 and 20 characters.'
          : 'El nombre debe tener entre 2 y 20 caracteres.',
    };
  }

  // Standard names: letters, numbers, spaces, hyphens, underscores, and dots
  if (!/^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑüÜ _.-]+$/.test(cleanName)) {
    return {
      valid: false,
      cleanName,
      error:
        lang === 'en'
          ? 'Name contains unsupported characters. Use standard letters and numbers.'
          : 'El nombre contiene caracteres no permitidos. Usa letras y números normales.',
    };
  }

  // Must include at least one letter
  if (!/[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ]/.test(cleanName)) {
    return {
      valid: false,
      cleanName,
      error:
        lang === 'en'
          ? 'Name must contain at least one letter.'
          : 'El nombre debe contener al menos una letra.',
    };
  }

  const normalized = normalizeForProfanity(cleanName);
  const words = normalized.split(/[\s_.-]+/);

  for (const bad of FORBIDDEN_WORDS) {
    if (words.some((w) => w === bad)) {
      return {
        valid: false,
        cleanName,
        error:
          lang === 'en'
            ? 'Inappropriate or offensive words are not allowed.'
            : 'No se permiten palabras malsonantes ni inapropiadas.',
      };
    }
    if (bad.length >= 4 && normalized.includes(bad)) {
      return {
        valid: false,
        cleanName,
        error:
          lang === 'en'
            ? 'Inappropriate or offensive words are not allowed.'
            : 'No se permiten palabras malsonantes ni inapropiadas.',
      };
    }
  }

  return { valid: true, cleanName };
}

function getOrGenerateFriendEntry(
  rawName: string,
  leaderboardEntries: CloudLeaderboardEntry[]
): FriendEntry {
  const clean = rawName.trim();
  const key = clean.toLowerCase();

  // 1. Check live online leaderboard
  const online = leaderboardEntries.find(
    (e) => e.username.trim().toLowerCase() === key
  );
  if (online) {
    return {
      ownerUid: online.ownerUid,
      username: online.username,
      avatar: online.avatar,
      catches: online.catches,
      money: online.money,
      timeSeconds: online.timeSeconds,
      bestFishId: online.bestFishId,
      discoveredCount: online.discoveredCount,
      masteredCount: online.masteredCount,
      underworldUnlocked: online.underworldUnlocked,
      equippedCosmetics: online.equippedCosmetics ?? [],
    };
  }

  // 2. Check local account registry
  const registry = loadAccountRegistry();
  if (registry[key]) {
    const existing = registry[key];
    if (
      existing.bestFishId === undefined ||
      existing.equippedCosmetics === undefined
    ) {
      const derived = deriveDeterministicFriendStats(
        existing.username,
        existing.catches
      );
      return {
        ...existing,
        ...derived,
        equippedCosmetics:
          existing.equippedCosmetics ?? derived.equippedCosmetics,
      };
    }
    return existing;
  }

  // 3. Generate deterministic stats based on name hash
  let hash = 0;
  for (let i = 0; i < clean.length; i++) {
    hash = (hash << 5) - hash + clean.charCodeAt(i);
    hash |= 0;
  }
  const abs = Math.abs(hash);
  const avatars = ['🎣', '🐟', '🦈', '🌊', '🚣', '🐠', '🐳', '🌟', '🏆', '⚓', '🦦', '🐧'];
  const avatar = avatars[abs % avatars.length];
  const catches = 35 + (abs % 420);
  const money = 950 + ((abs * 47) % 68000);
  const timeSeconds = 2400 + ((abs * 83) % 48000);
  const extra = deriveDeterministicFriendStats(clean, catches);

  const newEntry: FriendEntry = {
    username: clean,
    avatar,
    catches,
    money,
    timeSeconds,
    ...extra,
  };

  registry[key] = newEntry;
  saveAccountRegistry(registry);
  return newEntry;
}

function calculateBestFriendScore(f: FriendEntry): number {
  const favWeight = f.isFavorite ? 100_000_000 : 0;
  return favWeight + (f.money || 0) + (f.catches || 0) * 60 + (f.timeSeconds || 0);
}

function extractWeightsFromHistory(
  history?: CatchHistoryEntry[],
  inv?: CaughtPokemon[]
): Record<number, number> {
  let acc: Record<number, number> = {};
  if (history) {
    for (const h of history) {
      acc = updateMaxFishWeightRecord(acc, h.fishId, h.weightKg);
    }
  }
  if (inv) {
    for (const item of inv) {
      if (item?.species?.id) {
        acc = updateMaxFishWeightRecord(acc, item.species.id, item.weightKg);
      }
    }
  }
  return acc;
}

function loadSaveData(): SaveData {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SaveData>;
      const discovered = parsed.discoveredFish ?? {};
      const history = sanitizeCatchHistory(parsed.catchHistory);
      const maxWeights = mergeMaxFishWeightRecords(
        sanitizeMaxFishWeights(parsed.maxFishWeights),
        extractWeightsFromHistory(history)
      );
      const safeName = sanitizePlayerNameWithFallback(
        parsed.username,
        'male',
        'en'
      );
      const safeLevelXp = sanitizeLevelAndXp(
        parsed.level,
        parsed.xp,
        parsed.totalXp
      );
      const loadedBaitInventory = sanitizeBaitInventory(parsed.baitInventory);
      const reconciledBait = reconcileEquippedBait(
        loadedBaitInventory,
        sanitizeEquippedBaitId(parsed.equippedBaitId),
        typeof parsed.activeBaitCharges === 'number' ? parsed.activeBaitCharges : 0
      );
      const savedLuckUntil =
        typeof parsed.luckBoostUntil === 'number' &&
        Number.isFinite(parsed.luckBoostUntil) &&
        parsed.luckBoostUntil > Date.now()
          ? parsed.luckBoostUntil
          : 0;
      const savedLuckMult =
        typeof parsed.luckBoostMultiplier === 'number' &&
        Number.isFinite(parsed.luckBoostMultiplier) &&
        parsed.luckBoostMultiplier >= 1
          ? Math.min(1000, Math.round(parsed.luckBoostMultiplier * 100) / 100)
          : 2;
      const safeBackpackCapacity = sanitizeBackpackCapacity(parsed.backpackCapacity);
      const restoredInventory = deserializeInventoryFromStorage(
        parsed.inventory,
        safeBackpackCapacity
      );
      const maxWeightsWithInventory = mergeMaxFishWeightRecords(
        maxWeights,
        extractWeightsFromHistory(history, restoredInventory)
      );
      const resolvedUnderworldUnlocked =
        Boolean(parsed.underworldUnlocked) ||
        resolveUnderworldUnlockedFromLevel10({
          playerLevel: safeLevelXp.level,
          claimedLevelRewards: sanitizeClaimedLevelRewards(
            parsed.claimedLevelRewards
          ),
          savedUnderworldUnlocked: Boolean(parsed.underworldUnlocked),
        });
      const nowMs = Date.now();
      const rawTimedBoosts: ActiveTimedLuckBoost[] = Array.isArray(parsed.activeTimedLuckBoosts)
        ? parsed.activeTimedLuckBoosts
        : savedLuckUntil > nowMs
          ? [{ id: 'legacy_saved', multiplier: savedLuckMult, expiresAt: savedLuckUntil }]
          : [];
      const resolvedTimedBoosts = resolveActiveTimedLuckBoosts(rawTimedBoosts, nowMs);
      const savedWorld: 'river' | 'underworld' =
        resolvedUnderworldUnlocked &&
        (parsed.world === 'underworld' || parsed.activeIslandId === 'underworld_volcanic')
          ? 'underworld'
          : 'river';
      const savedSettings: Partial<PlayerSettingsSnapshot> = {
        ...(parsed.settings ?? {}),
      };
      const savedLastUpdated =
        typeof parsed.lastUpdated === 'number' &&
        Number.isFinite(parsed.lastUpdated) &&
        parsed.lastUpdated > 0
          ? Math.round(parsed.lastUpdated)
          : 0;
      return {
        coins: parsed.coins ?? 0,
        fishCount: parsed.fishCount ?? 0,
        totalCoinsEarned: parsed.totalCoinsEarned ?? 0,
        playTimeSeconds: parsed.playTimeSeconds ?? 0,
        level: safeLevelXp.level,
        xp: safeLevelXp.xp,
        totalXp: safeLevelXp.totalXp,
        discoveredFish: discovered,
        maxFishWeights: maxWeightsWithInventory,
        ownedCosmetics: parsed.ownedCosmetics ?? [],
        equippedCosmetics: parsed.equippedCosmetics ?? [],
        googleSignedIn: parsed.googleSignedIn ?? false,
        username: safeName,
        avatar: parsed.avatar ?? '🐟',
        friends: (parsed.friends ?? []).filter(
          (f) => Boolean(loadAccountRegistry()[f.username.toLowerCase()])
        ),
        backpackCapacity: safeBackpackCapacity,
        lastUsernameChangeAt: parsed.lastUsernameChangeAt ?? 0,
        hasOgTitle: parsed.hasOgTitle ?? false,
        claimedIndexRewards: parsed.claimedIndexRewards ?? {},
        claimedLevelRewards: sanitizeClaimedLevelRewards(
          parsed.claimedLevelRewards
        ),
        baitInventory: loadedBaitInventory,
        equippedBaitId: reconciledBait.equippedBaitId,
        activeBaitCharges: reconciledBait.activeCharges,
        luckBoostUntil: resolvedTimedBoosts.maxExpiresAt,
        luckBoostMultiplier: resolvedTimedBoosts.combinedTimedMultiplier > 1 ? resolvedTimedBoosts.combinedTimedMultiplier : savedLuckMult,
        activeTimedLuckBoosts: resolvedTimedBoosts.activeBoosts,
        underworldUnlocked: resolvedUnderworldUnlocked,
        skyUnlocked: Boolean(
          parsed.skyUnlocked ||
            (Array.isArray(parsed.unlockedIslands) &&
              parsed.unlockedIslands.includes('sky_sanctuary')) ||
            localStorage.getItem('infinite_catch_sky_unlocked') === '1'
        ),
        catchHistory: history,
        seenRarityTutorials: sanitizeSeenRarityTutorials(
          parsed.seenRarityTutorials ?? loadSeenRarityTutorialsFromStorage()
        ),
        seenUnderworldIntro:
          Boolean(parsed.seenUnderworldIntro) ||
          loadUnderworldGuideSeen('underworld'),
        seenUnderworldMarketIntro:
          Boolean(parsed.seenUnderworldMarketIntro) ||
          loadUnderworldGuideSeen('underworld_market'),
        hasVisitedUnderworld: Boolean(parsed.hasVisitedUnderworld || resolvedUnderworldUnlocked),
        cabinUnlocked: Boolean(parsed.cabinUnlocked || resolvedUnderworldUnlocked || parsed.hasVisitedUnderworld),
        unlockedIslands: Array.isArray(parsed.unlockedIslands) && parsed.unlockedIslands.length > 0
          ? Array.from(new Set(['earth_dock', ...parsed.unlockedIslands.map(String)]))
          : ['earth_dock'],
        activeIslandId: typeof parsed.activeIslandId === 'string' && parsed.activeIslandId
          ? parsed.activeIslandId
          : 'earth_dock',
        ownedFurniture: Array.isArray(parsed.ownedFurniture)
          ? parsed.ownedFurniture.map(String)
          : [],
        cabinFurniturePlacements: Array.isArray(parsed.cabinFurniturePlacements)
          ? parsed.cabinFurniturePlacements
          : [],
        cabinWallPlaques: Array.isArray(parsed.cabinWallPlaques)
          ? parsed.cabinWallPlaques
          : [],
        inventory: serializeInventoryForStorage(restoredInventory, safeBackpackCapacity),
        world: savedWorld,
        settings: savedSettings,
        lastUpdated: savedLastUpdated,
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    coins: 0,
    fishCount: 0,
    totalCoinsEarned: 0,
    playTimeSeconds: 0,
    level: 1,
    xp: 0,
    totalXp: 0,
    discoveredFish: {},
    maxFishWeights: {},
    ownedCosmetics: [],
    equippedCosmetics: [],
    googleSignedIn: false,
    username: 'Angler',
    avatar: '🐟',
    friends: [],
    backpackCapacity: 10,
    lastUsernameChangeAt: 0,
    hasOgTitle: false,
    claimedIndexRewards: {},
    claimedLevelRewards: {},
    baitInventory: createEmptyBaitInventory(),
    equippedBaitId: null,
    activeBaitCharges: 0,
    luckBoostUntil: 0,
    luckBoostMultiplier: 2,
    underworldUnlocked: false,
    skyUnlocked: false,
    catchHistory: [],
    seenRarityTutorials: loadSeenRarityTutorialsFromStorage(),
    seenUnderworldIntro: loadUnderworldGuideSeen('underworld'),
    seenUnderworldMarketIntro: loadUnderworldGuideSeen('underworld_market'),
    hasVisitedUnderworld: false,
    cabinUnlocked: false,
    unlockedIslands: ['earth_dock'],
    activeIslandId: 'earth_dock',
    ownedFurniture: [],
    cabinFurniturePlacements: [],
    cabinWallPlaques: [],
    inventory: [],
    world: 'river',
    settings: {},
    lastUpdated: 0,
  };
}

function WormBaitIllustrationSvg({
  baitId,
  size = 48,
}: {
  baitId: WormBaitId;
  size?: number;
}) {
  if (baitId === 'worm_harbor') {
    return (
      <div
        style={{ width: size, height: size }}
        className="rounded-xl bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#0c4a6e] border border-[#38bdf8]/45 p-1 flex items-center justify-center shrink-0 shadow-inner"
      >
        <svg viewBox="0 0 48 48" className="w-full h-full">
          {/* Harbor water ripples */}
          <ellipse cx="24" cy="40" rx="14" ry="3" fill="#38bdf8" opacity="0.28" />
          {/* Steel hook */}
          <path
            d="M25 6 V22 C25 27 19 27 19 22"
            stroke="#cbd5e1"
            strokeWidth="2.2"
            fill="none"
            strokeLinecap="round"
          />
          <circle cx="25" cy="5.5" r="1.8" fill="none" stroke="#e2e8f0" strokeWidth="1.6" />
          {/* Harbor coral-red segmented worm */}
          <path
            d="M14 33 C11 27, 17 20, 24 22 C31 24, 36 19, 34 13"
            stroke="#991b1b"
            strokeWidth="8.5"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M14 33 C11 27, 17 20, 24 22 C31 24, 36 19, 34 13"
            stroke="#fb7185"
            strokeWidth="6"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M14 33 C11 27, 17 20, 24 22 C31 24, 36 19, 34 13"
            stroke="#fecdd3"
            strokeWidth="2"
            strokeDasharray="1.8 4.2"
            strokeLinecap="round"
            fill="none"
          />
          {/* 2x Luck clover spark */}
          <circle cx="37" cy="33" r="6.5" fill="#166534" stroke="#4ade80" strokeWidth="1.3" />
          <text
            x="37"
            y="35.5"
            textAnchor="middle"
            fontSize="7.2"
            fontWeight="900"
            fill="#dcfce7"
          >
            2x
          </text>
        </svg>
      </div>
    );
  }

  if (baitId === 'worm_korean') {
    return (
      <div
        style={{ width: size, height: size }}
        className="rounded-xl bg-gradient-to-br from-[#1c1917] via-[#292524] to-[#451a03] border border-[#f59e0b]/55 p-1 flex items-center justify-center shrink-0 shadow-inner"
      >
        <svg viewBox="0 0 48 48" className="w-full h-full">
          {/* Speed breeze lines */}
          <path
            d="M7 16 H15 M6 23 H13 M9 30 H16"
            stroke="#fde047"
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity="0.7"
          />
          {/* Hook */}
          <path
            d="M26 6 V20 C26 25 20 25 20 20"
            stroke="#e2e8f0"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
          />
          {/* Coherent natural golden-amber Korean worm */}
          <path
            d="M15 35 C13 27, 19 20, 25 21 C32 22, 37 17, 35 11"
            stroke="#92400e"
            strokeWidth="9"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M15 35 C13 27, 19 20, 25 21 C32 22, 37 17, 35 11"
            stroke="#f59e0b"
            strokeWidth="6.4"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M15 35 C13 27, 19 20, 25 21 C32 22, 37 17, 35 11"
            stroke="#fef08a"
            strokeWidth="2.4"
            strokeDasharray="2 3.8"
            strokeLinecap="round"
            fill="none"
          />
          {/* Natural lateral bristles of Korean ragworm */}
          <circle cx="19" cy="26" r="1" fill="#fde047" />
          <circle cx="25" cy="21" r="1" fill="#fde047" />
          <circle cx="31" cy="18" r="1" fill="#fde047" />
          {/* 5 casts badge */}
          <rect
            x="29"
            y="28"
            width="15"
            height="12"
            rx="4"
            fill="#78350f"
            stroke="#fbbf24"
            strokeWidth="1.3"
          />
          <text
            x="36.5"
            y="36.5"
            textAnchor="middle"
            fontSize="7"
            fontWeight="900"
            fill="#fef08a"
          >
            x5
          </text>
        </svg>
      </div>
    );
  }

  if (baitId === 'worm_coal') {
    return (
      <div
        style={{ width: size, height: size }}
        className="rounded-xl bg-gradient-to-br from-[#18181b] via-[#27272a] to-[#431407] border border-[#f97316]/55 p-1 flex items-center justify-center shrink-0 shadow-inner"
      >
        <svg viewBox="0 0 48 48" className="w-full h-full">
          <circle cx="24" cy="24" r="15" fill="#ea580c" opacity="0.16" />
          <path d="M25 6 V20 C25 25 19 25 19 20" stroke="#cbd5e1" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M14 34 C11 26, 18 19, 25 21 C32 23, 37 17, 35 11" stroke="#18181b" strokeWidth="9" strokeLinecap="round" fill="none" />
          <path d="M14 34 C11 26, 18 19, 25 21 C32 23, 37 17, 35 11" stroke="#3f3f46" strokeWidth="6.2" strokeLinecap="round" fill="none" />
          <path d="M14 34 C11 26, 18 19, 25 21 C32 23, 37 17, 35 11" stroke="#f97316" strokeWidth="2.4" strokeDasharray="2 3.8" strokeLinecap="round" fill="none" />
          <circle cx="36" cy="33" r="7.5" fill="#431407" stroke="#fb923c" strokeWidth="1.4" />
          <text x="36" y="35.6" textAnchor="middle" fontSize="6.4" fontWeight="900" fill="#fed7aa">2.5x</text>
        </svg>
      </div>
    );
  }

  if (baitId === 'worm_magma') {
    return (
      <div
        style={{ width: size, height: size }}
        className="rounded-xl bg-gradient-to-br from-[#450a0a] via-[#7c2d12] to-[#1c1917] border border-[#fb923c]/65 p-1 flex items-center justify-center shrink-0 shadow-inner"
      >
        <svg viewBox="0 0 48 48" className="w-full h-full">
          <circle cx="24" cy="24" r="15" fill="#f97316" opacity="0.24" />
          <path d="M25 6 V20 C25 25 19 25 19 20" stroke="#fde047" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M13 34 C11 26, 18 19, 25 21 C32 23, 38 17, 35 10" stroke="#991b1b" strokeWidth="9.2" strokeLinecap="round" fill="none" />
          <path d="M13 34 C11 26, 18 19, 25 21 C32 23, 38 17, 35 10" stroke="#f97316" strokeWidth="6.4" strokeLinecap="round" fill="none" />
          <path d="M13 34 C11 26, 18 19, 25 21 C32 23, 38 17, 35 10" stroke="#fef08a" strokeWidth="2.5" strokeDasharray="2.2 3.6" strokeLinecap="round" fill="none" />
          <circle cx="36" cy="33" r="7.5" fill="#7c2d12" stroke="#fde047" strokeWidth="1.4" />
          <text x="36" y="35.6" textAnchor="middle" fontSize="6.4" fontWeight="900" fill="#fef08a">3.5x</text>
        </svg>
      </div>
    );
  }

  if (baitId === 'worm_obsidian') {
    return (
      <div
        style={{ width: size, height: size }}
        className="rounded-xl bg-gradient-to-br from-[#090d16] via-[#2e1065] to-[#1e1b4b] border border-[#c084fc]/65 p-1 flex items-center justify-center shrink-0 shadow-inner"
      >
        <svg viewBox="0 0 48 48" className="w-full h-full">
          <circle cx="24" cy="24" r="15" fill="#a855f7" opacity="0.22" />
          <path d="M25 6 V20 C25 25 19 25 19 20" stroke="#e9d5ff" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M13 34 C11 26, 18 19, 25 21 C32 23, 38 17, 35 10" stroke="#1e1b4b" strokeWidth="9.2" strokeLinecap="round" fill="none" />
          <path d="M13 34 C11 26, 18 19, 25 21 C32 23, 38 17, 35 10" stroke="#7e22ce" strokeWidth="6.4" strokeLinecap="round" fill="none" />
          <path d="M13 34 C11 26, 18 19, 25 21 C32 23, 38 17, 35 10" stroke="#e9d5ff" strokeWidth="2.5" strokeDasharray="2.2 3.8" strokeLinecap="round" fill="none" />
          <circle cx="36" cy="33" r="7.5" fill="#3b0764" stroke="#e9d5ff" strokeWidth="1.4" />
          <text x="36" y="35.8" textAnchor="middle" fontSize="7.4" fontWeight="900" fill="#f3e8ff">6x</text>
        </svg>
      </div>
    );
  }

  // worm_luck5 (Gusano Marea x5)
  return (
    <div
      style={{ width: size, height: size }}
      className="rounded-xl bg-gradient-to-br from-[#042f2e] via-[#0f172a] to-[#1e1b4b] border border-[#2dd4bf]/60 p-1 flex items-center justify-center shrink-0 shadow-inner"
    >
      <svg viewBox="0 0 48 48" className="w-full h-full">
        {/* Tide aura */}
        <circle cx="24" cy="24" r="15" fill="#14b8a6" opacity="0.16" />
        {/* Hook */}
        <path
          d="M25 6 V20 C25 25 19 25 19 20"
          stroke="#fef08a"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
        {/* High-luck tide worm body */}
        <path
          d="M13 34 C11 26, 18 19, 25 21 C32 23, 38 17, 35 10"
          stroke="#0f766e"
          strokeWidth="9"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M13 34 C11 26, 18 19, 25 21 C32 23, 38 17, 35 10"
          stroke="#2dd4bf"
          strokeWidth="6.2"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M13 34 C11 26, 18 19, 25 21 C32 23, 38 17, 35 10"
          stroke="#fde047"
          strokeWidth="2.4"
          strokeDasharray="2.2 3.8"
          strokeLinecap="round"
          fill="none"
        />
        {/* 5x Luck Star Crest */}
        <circle cx="36" cy="33" r="7.5" fill="#065f46" stroke="#fde047" strokeWidth="1.4" />
        <text
          x="36"
          y="35.8"
          textAnchor="middle"
          fontSize="7.4"
          fontWeight="900"
          fill="#fde047"
        >
          5x
        </text>
      </svg>
    </div>
  );
}

function RewardRoadBadgeSvg({ badgeType }: { badgeType: RewardBadgeType }) {
  switch (badgeType) {
    case 'worm_harbor':
    case 'worm_korean':
    case 'worm_luck5':
      return <WormBaitIllustrationSvg baitId={badgeType} size={36} />;
    case 'coin_pouch':
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7">
          <path
            d="M13 10 L23 10 L20 14 L16 14 Z"
            fill="#b45309"
            stroke="#78350f"
            strokeWidth="1.2"
          />
          <path
            d="M10 23 C10 16, 14 14, 18 14 C22 14, 26 16, 26 23 C26 28, 23 30, 18 30 C13 30, 10 28, 10 23 Z"
            fill="#f59e0b"
            stroke="#92400e"
            strokeWidth="1.6"
          />
          <circle cx="18" cy="22" r="4.5" fill="#fde047" stroke="#b45309" strokeWidth="1.2" />
          <text x="18" y="24.5" textAnchor="middle" fontSize="7" fontWeight="900" fill="#78350f">
            $
          </text>
        </svg>
      );
    case 'coin_chest':
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7">
          <rect
            x="6"
            y="14"
            width="24"
            height="15"
            rx="3"
            fill="#b45309"
            stroke="#451a03"
            strokeWidth="1.6"
          />
          <path
            d="M6 17 H30"
            stroke="#fde047"
            strokeWidth="2.2"
          />
          <circle cx="14" cy="13" r="3" fill="#fde047" stroke="#92400e" strokeWidth="1" />
          <circle cx="19" cy="12" r="3.2" fill="#facc15" stroke="#92400e" strokeWidth="1" />
          <circle cx="23" cy="13.5" r="2.8" fill="#fde047" stroke="#92400e" strokeWidth="1" />
          <rect x="16" y="16" width="4" height="5" rx="1" fill="#fde047" stroke="#78350f" strokeWidth="1" />
        </svg>
      );
    case 'coin_vault':
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7">
          <rect
            x="6"
            y="7"
            width="24"
            height="22"
            rx="4"
            fill="#312e81"
            stroke="#fbbf24"
            strokeWidth="1.8"
          />
          <circle cx="18" cy="18" r="6.5" fill="#fde047" stroke="#b45309" strokeWidth="1.5" />
          <path d="M18 13 V23 M13 18 H23" stroke="#92400e" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="18" cy="18" r="2.2" fill="#78350f" />
        </svg>
      );
    case 'clover_luck':
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7">
          <circle cx="14.5" cy="14" r="5" fill="#22c55e" stroke="#14532d" strokeWidth="1.3" />
          <circle cx="21.5" cy="14" r="5" fill="#22c55e" stroke="#14532d" strokeWidth="1.3" />
          <circle cx="14.5" cy="21" r="5" fill="#16a34a" stroke="#14532d" strokeWidth="1.3" />
          <circle cx="21.5" cy="21" r="5" fill="#16a34a" stroke="#14532d" strokeWidth="1.3" />
          <circle cx="18" cy="17.5" r="2.5" fill="#fde047" />
          <path d="M18 23 Q18 28 15 30" stroke="#15803d" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'demon_portal':
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7">
          <circle cx="18" cy="19" r="11" fill="#7f1d1d" stroke="#ef4444" strokeWidth="1.6" />
          <path d="M9 13 C7 8, 11 6, 13 11" fill="#fde047" stroke="#991b1b" strokeWidth="1.2" />
          <path d="M27 13 C29 8, 25 6, 23 11" fill="#fde047" stroke="#991b1b" strokeWidth="1.2" />
          <circle cx="14.5" cy="18" r="2" fill="#fde047" />
          <circle cx="21.5" cy="18" r="2" fill="#fde047" />
          <path d="M13 24 Q18 27 23 24" stroke="#fde047" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'master_trophy':
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7">
          <path
            d="M11 8 H25 V16 C25 20.5 22 23 18 23 C14 23 11 20.5 11 16 Z"
            fill="#fbbf24"
            stroke="#92400e"
            strokeWidth="1.5"
          />
          <path d="M11 10 H7 C7 15 9 17 11 17 M25 10 H29 C29 15 27 17 25 17" stroke="#d97706" strokeWidth="1.6" fill="none" />
          <rect x="16" y="23" width="4" height="5" fill="#d97706" />
          <rect x="12" y="27" width="12" height="3" rx="1.2" fill="#92400e" />
          <circle cx="18" cy="15" r="2.5" fill="#38bdf8" stroke="#0369a1" strokeWidth="1" />
        </svg>
      );
    case 'legend_crown':
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7">
          <path
            d="M6 25 L8 12 L14 18 L18 9 L22 18 L28 12 L30 25 Z"
            fill="#fde047"
            stroke="#b45309"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <rect x="6" y="25" width="24" height="3.5" rx="1.5" fill="#d97706" stroke="#78350f" strokeWidth="1.2" />
          <circle cx="18" cy="19" r="2.2" fill="#ef4444" />
          <circle cx="12" cy="21" r="1.6" fill="#38bdf8" />
          <circle cx="24" cy="21" r="1.6" fill="#38bdf8" />
        </svg>
      );
  }
}

function PermadeathSkullAvatar({ size = 24 }: { size?: number }) {
  return (
    <span
      style={{ width: size, height: size }}
      className="inline-flex items-center justify-center rounded-lg bg-gradient-to-b from-[#991b1b] to-[#450a0a] border border-[#ef4444] shadow-[0_0_10px_rgba(220,38,38,0.85)] shrink-0 overflow-hidden"
    >
      <svg
        width={Math.round(size * 0.78)}
        height={Math.round(size * 0.78)}
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
      >
        {/* Cráneo blanco pixelado */}
        <rect x="3" y="2" width="10" height="2" fill="#f8fafc" />
        <rect x="2" y="4" width="12" height="6" fill="#f8fafc" />
        <rect x="3" y="10" width="10" height="2" fill="#e2e8f0" />
        {/* Mandíbula y dientes */}
        <rect x="4" y="12" width="2" height="2" fill="#f8fafc" />
        <rect x="7" y="12" width="2" height="2" fill="#f8fafc" />
        <rect x="10" y="12" width="2" height="2" fill="#f8fafc" />
        {/* Cuencas de ojos */}
        <rect x="4" y="5" width="3" height="3" fill="#0f172a" />
        <rect x="9" y="5" width="3" height="3" fill="#0f172a" />
        {/* Pupilas rojas Permadeath */}
        <rect x="5" y="6" width="1" height="1" fill="#ef4444" />
        <rect x="10" y="6" width="1" height="1" fill="#ef4444" />
        {/* Nariz */}
        <rect x="7" y="9" width="2" height="2" fill="#0f172a" />
      </svg>
    </span>
  );
}

const MASTERY_AVATAR_PREFIX = 'fish_mastery_';
const REAL_FISH_AVATARS = ALL_FISH;

function getMasteryAvatarFrameStyle(): string {
  return 'from-[#fef08a] via-[#eab308] to-[#b45309] border-[#fde047] shadow-[0_0_10px_rgba(250,204,21,0.8)]';
}

function MasteryFishAvatar({
  species,
  size = 24,
}: {
  species: PokemonSpecies;
  size?: number;
}) {
  const frameCls = getMasteryAvatarFrameStyle();
  return (
    <span
      style={{ width: size, height: size }}
      className={`relative inline-flex items-center justify-center rounded-lg bg-gradient-to-br border shrink-0 overflow-hidden ${frameCls}`}
    >
      <span className="absolute inset-0 bg-[radial-gradient(circle_at_30%_25%,rgba(255,255,255,0.48),transparent_65%)] pointer-events-none" />
      <RealisticFishThumb
        fishId={species.id}
        alt={species.name}
        square
        className="relative w-[88%] h-[88%] object-contain drop-shadow-[0_1px_2px_rgba(69,26,3,0.75)]"
      />
    </span>
  );
}

function renderAvatar(av: string, size = 24) {
  if (av === 'permadeath_admin') {
    return <PermadeathSkullAvatar size={size} />;
  }
  if (av.startsWith(MASTERY_AVATAR_PREFIX)) {
    const fishId = Number(av.slice(MASTERY_AVATAR_PREFIX.length));
    const species = ALL_FISH.find((f) => f.id === fishId);
    if (species) {
      return <MasteryFishAvatar species={species} size={size} />;
    }
  }
  return <span className="leading-none">{av}</span>;
}

export default function App() {
  const initialSave = useRef<SaveData>(loadSaveData()).current;

  const [mode, setMode] = useState<GameMode>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') return 'playing';
    }
    return 'title';
  });

  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('infinite_catch_lang');
      if (saved === 'en' || saved === 'es') return saved;
    } catch {}
    if (initialSave.settings?.lang === 'en' || initialSave.settings?.lang === 'es') {
      return initialSave.settings.lang;
    }
    return 'en';
  });

  const setLanguage = useCallback((next: Language) => {
    sound.playClick();
    setLang(next);
    try {
      localStorage.setItem('infinite_catch_lang', next);
    } catch {}
  }, []);

  const [graphicsQuality, setGraphicsQuality] = useState<GraphicsQuality>(() => {
    try {
      const saved = localStorage.getItem('infinite_catch_graphics');
      if (saved === 'low' || saved === 'normal' || saved === 'rtx') return saved;
    } catch {}
    if (
      initialSave.settings?.graphicsQuality === 'low' ||
      initialSave.settings?.graphicsQuality === 'normal' ||
      initialSave.settings?.graphicsQuality === 'rtx'
    ) {
      return initialSave.settings.graphicsQuality;
    }
    return 'normal';
  });

  const setGraphics = useCallback((next: GraphicsQuality) => {
    sound.playClick();
    setGraphicsQuality(next);
    try {
      localStorage.setItem('infinite_catch_graphics', next);
    } catch {}
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const fishingStateRef = useRef<FishingState>({
    ...createInitialFishingState(),
    fishCount: initialSave.fishCount,
  });

  const [phase, setPhase] = useState<FishingPhase>('IDLE');
  const [fishCount, setFishCount] = useState<number>(initialSave.fishCount);
  const [coins, setCoins] = useState<number>(initialSave.coins);
  const [totalCoinsEarned, setTotalCoinsEarned] = useState<number>(
    initialSave.totalCoinsEarned
  );
  const [playTimeSeconds, setPlayTimeSeconds] = useState<number>(
    initialSave.playTimeSeconds
  );
  const [totalXp, setTotalXp] = useState<number>(
    () => sanitizeLevelAndXp(initialSave.level, initialSave.xp, initialSave.totalXp).totalXp
  );
  const totalXpRef = useRef<number>(totalXp);
  totalXpRef.current = totalXp;
  const levelProgress = useMemo(
    () => getLevelProgressFromTotalXp(totalXp),
    [totalXp]
  );
  const [lastXpGain, setLastXpGain] = useState<{ amount: number; key: number } | null>(
    null
  );
  const xpGainTimerRef = useRef<number | null>(null);
  const [levelUpAlert, setLevelUpAlert] = useState<{
    newLevel: number;
    levelsGained: number;
    nextTargetXp: number;
    key: number;
  } | null>(null);
  const levelUpTimerRef = useRef<number | null>(null);
  const [levelUpGlowActive, setLevelUpGlowActive] = useState<boolean>(false);
  const levelUpGlowTimerRef = useRef<number | null>(null);
  const [seenRarityTutorials, setSeenRarityTutorials] = useState<Rarity[]>(() =>
    sanitizeSeenRarityTutorials(
      initialSave.seenRarityTutorials ?? loadSeenRarityTutorialsFromStorage()
    )
  );
  const [seenUnderworldIntro, setSeenUnderworldIntro] = useState<boolean>(
    () =>
      Boolean(initialSave.seenUnderworldIntro) ||
      loadUnderworldGuideSeen('underworld')
  );
  const [seenUnderworldMarketIntro, setSeenUnderworldMarketIntro] =
    useState<boolean>(
      () =>
        Boolean(initialSave.seenUnderworldMarketIntro) ||
        loadUnderworldGuideSeen('underworld_market')
    );
  const [discoveredFish, setDiscoveredFish] = useState<Record<number, number>>(
    initialSave.discoveredFish
  );
  const [maxFishWeights, setMaxFishWeights] = useState<Record<number, number>>(
    initialSave.maxFishWeights ?? {}
  );
  const [inventory, setInventory] = useState<CaughtPokemon[]>(() =>
    deserializeInventoryFromStorage(
      initialSave.inventory,
      initialSave.backpackCapacity
    )
  );
  const inventoryRef = useRef<CaughtPokemon[]>(inventory);
  inventoryRef.current = inventory;
  const [catchHistory, setCatchHistory] = useState<CatchHistoryEntry[]>(
    initialSave.catchHistory ?? []
  );
  const [lastCaught, setLastCaught] = useState<CaughtPokemon | null>(null);
  const [pendingCatch, setPendingCatch] = useState<CaughtPokemon | null>(null);
  const [activeMinigame, setActiveMinigame] = useState<CaughtPokemon | null>(null);
  const [ownedCosmetics, setOwnedCosmetics] = useState<string[]>(
    initialSave.ownedCosmetics
  );
  const [equippedCosmetics, setEquippedCosmetics] = useState<string[]>(
    initialSave.equippedCosmetics
  );
  const [googleSignedIn, setGoogleSignedIn] = useState<boolean>(
    initialSave.googleSignedIn
  );
  const [username, setUsername] = useState<string>(initialSave.username);
  const [usernameDraft, setUsernameDraft] = useState<string>(initialSave.username);
  const [usernameError, setUsernameError] = useState<string>('');
  const [usernameSaved, setUsernameSaved] = useState<boolean>(false);
  const [avatar, setAvatar] = useState<string>(initialSave.avatar);
  const [friends, setFriends] = useState<FriendEntry[]>(initialSave.friends);
  const [backpackCapacity, setBackpackCapacity] = useState<number>(() =>
    sanitizeBackpackCapacity(initialSave.backpackCapacity)
  );
  const backpackCapacityRef = useRef<number>(backpackCapacity);
  backpackCapacityRef.current = backpackCapacity;
  const [backpackFullAlertPulse, setBackpackFullAlertPulse] = useState<number>(0);
  const [backpackFullLostNotice, setBackpackFullLostNotice] = useState<boolean>(false);

  const applyInventory = useCallback(
    (
      nextOrUpdater:
        | CaughtPokemon[]
        | ((prev: CaughtPokemon[]) => CaughtPokemon[])
    ) => {
      const prev = inventoryRef.current;
      const rawNext =
        typeof nextOrUpdater === 'function' ? nextOrUpdater(prev) : nextOrUpdater;
      const clamped = clampInventoryToCapacity(
        rawNext,
        backpackCapacityRef.current
      );
      inventoryRef.current = clamped;
      setInventory(clamped);
      return clamped;
    },
    []
  );

  const applyBackpackCapacity = useCallback((nextCapRaw: number) => {
    const nextCap = sanitizeBackpackCapacity(nextCapRaw);
    backpackCapacityRef.current = nextCap;
    setBackpackCapacity(nextCap);
    const clamped = clampInventoryToCapacity(inventoryRef.current, nextCap);
    if (clamped.length !== inventoryRef.current.length) {
      inventoryRef.current = clamped;
      setInventory(clamped);
    }
    return nextCap;
  }, []);

  const tryStoreCatchInBackpack = useCallback(
    (caught: CaughtPokemon): boolean => {
      const result = tryAddCatchToBackpack(
        inventoryRef.current,
        caught,
        backpackCapacityRef.current
      );
      inventoryRef.current = result.nextInventory;
      setInventory(result.nextInventory);
      return result.added;
    },
    []
  );

  const triggerBackpackFullAlert = useCallback((lostCatch = false) => {
    setBackpackFullAlertPulse((n) => n + 1);
    setBackpackFullLostNotice((prev) => prev || lostCatch);
  }, []);

  useEffect(() => {
    if (!isBackpackFull(inventory.length, backpackCapacity)) {
      setBackpackFullLostNotice(false);
    }
  }, [inventory.length, backpackCapacity]);
  const [lastUsernameChangeAt, setLastUsernameChangeAt] = useState<number>(
    initialSave.lastUsernameChangeAt ?? 0
  );
  const [adminSelectedFishId, setAdminSelectedFishId] = useState<number>(
    KANTO_SNOW_POKEMON[0].id
  );
  const [previewCosmeticId, setPreviewCosmeticId] = useState<string | null>(null);
  const [skinStudioTab, setSkinStudioTab] = useState<'wardrobe' | 'shop'>('wardrobe');
  const [hasOgTitle, setHasOgTitle] = useState<boolean>(
    initialSave.hasOgTitle ?? false
  );
  const [ogClaims, setOgClaims] = useState<number>(() => loadOgClaims());
  const [ogClaimLoading, setOgClaimLoading] = useState<boolean>(false);
  const [ogClaimError, setOgClaimError] = useState<string>('');
  const [ogClockState, setOgClockState] = useState(() => observeOgOfferClock());
  const ogOfferNowMs = ogClockState.effectiveNowMs;
  const ogOfferActive = ogClockState.active;
  const [tutorialStep, setTutorialStep] = useState<number>(() => {
    const localProgress = {
      fishCount: initialSave.fishCount,
      totalCoinsEarned: initialSave.totalCoinsEarned,
      coins: initialSave.coins,
      playTimeSeconds: initialSave.playTimeSeconds,
      discoveredFish: initialSave.discoveredFish,
      ownedCosmetics: initialSave.ownedCosmetics,
      catchHistoryLength: initialSave.catchHistory?.length,
      hasOgTitle: initialSave.hasOgTitle,
      underworldUnlocked: initialSave.underworldUnlocked,
    };
    try {
      const doneNew = Boolean(localStorage.getItem(TUTORIAL_STORAGE_KEY));
      const doneLegacy = Boolean(
        localStorage.getItem('infinite_catch_tutorial_done')
      );
      const step = resolveInitialTutorialStep({
        tutorialDoneFlag: doneNew,
        legacyTutorialDoneFlag: doneLegacy,
        accountProgress: localProgress,
      });
      if (step === 0 && !doneNew) {
        localStorage.setItem(TUTORIAL_STORAGE_KEY, '1');
      }
      return step;
    } catch {
      return resolveInitialTutorialStep({
        tutorialDoneFlag: false,
        accountProgress: localProgress,
      });
    }
  });
  const [minigameTutorialDone, setMinigameTutorialDone] = useState<boolean>(() => {
    if (
      getAccountCatchCount({
        fishCount: initialSave.fishCount,
        discoveredFish: initialSave.discoveredFish,
      }) > 0
    ) {
      return true;
    }
    try {
      return Boolean(localStorage.getItem(MINIGAME_TUTORIAL_STORAGE_KEY));
    } catch {
      return false;
    }
  });
  const dismissTutorial = useCallback(() => {
    sound.playClick();
    if (getAccountCatchCount({ fishCount, discoveredFish }) === 0) {
      setTutorialStep(1);
      setActivePanel('none');
      return;
    }
    setTutorialStep(0);
    setActivePanel('none');
    try {
      localStorage.setItem(TUTORIAL_STORAGE_KEY, '1');
    } catch {}
  }, [fishCount, discoveredFish]);
  const [marketClothingFilter, setMarketClothingFilter] = useState<
    'all' | 'suits' | 'shirts' | 'pants' | 'head'
  >('all');
  const [claimedIndexRewards, setClaimedIndexRewards] = useState<
    Record<number, boolean>
  >(initialSave.claimedIndexRewards ?? {});
  const [claimedLevelRewards, setClaimedLevelRewards] = useState<
    Record<number, boolean>
  >(() => sanitizeClaimedLevelRewards(initialSave.claimedLevelRewards));
  const [rewardRoadBanner, setRewardRoadBanner] = useState<string>('');
  const [baitInventory, setBaitInventory] = useState<BaitInventory>(() =>
    sanitizeBaitInventory(initialSave.baitInventory)
  );
  const baitInventoryRef = useRef<BaitInventory>(baitInventory);
  baitInventoryRef.current = baitInventory;
  const initialReconciledBait = reconcileEquippedBait(
    sanitizeBaitInventory(initialSave.baitInventory),
    sanitizeEquippedBaitId(initialSave.equippedBaitId),
    initialSave.activeBaitCharges ?? 0
  );
  const [equippedBaitId, setEquippedBaitId] = useState<WormBaitId | null>(
    initialReconciledBait.equippedBaitId
  );
  const equippedBaitIdRef = useRef<WormBaitId | null>(equippedBaitId);
  equippedBaitIdRef.current = equippedBaitId;
  const [activeBaitCharges, setActiveBaitCharges] = useState<number>(
    initialReconciledBait.activeCharges
  );
  const activeBaitChargesRef = useRef<number>(activeBaitCharges);
  activeBaitChargesRef.current = activeBaitCharges;
  const [lastCastWorm, setLastCastWorm] = useState<WormBaitItem | null>(null);
  const lastCastWormRef = useRef<WormBaitItem | null>(null);
  lastCastWormRef.current = lastCastWorm;
  const [rodsShopNotice, setRodsShopNotice] = useState<string>('');
  const [newFishAlert, setNewFishAlert] = useState<PokemonSpecies | null>(null);
  const newFishTimerRef = useRef<number | null>(null);
  const newFishDelayRef = useRef<number | null>(null);
  const [masteryAlert, setMasteryAlert] = useState<{
    species: PokemonSpecies;
    tier: 'gold' | 'platinum';
  } | null>(null);
  const masteryTimerRef = useRef<number | null>(null);
  const [customLuckMultiplier, setCustomLuckMultiplier] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('infinite_catch_custom_luck_mult');
      if (saved) {
        const val = parseFloat(saved);
        if (Number.isFinite(val) && val >= 1) return val;
      }
    } catch {
      // fallback
    }
    if (
      typeof initialSave.luckBoostMultiplier === 'number' &&
      Number.isFinite(initialSave.luckBoostMultiplier) &&
      initialSave.luckBoostMultiplier >= 1
    ) {
      return initialSave.luckBoostMultiplier;
    }
    return 2;
  });
  const [luckBoostUntil, setLuckBoostUntil] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('infinite_catch_luck_boost_until');
      if (saved) {
        const val = parseInt(saved, 10);
        if (Number.isFinite(val) && val > Date.now()) return val;
      }
    } catch {
      // fallback
    }
    if (
      typeof initialSave.luckBoostUntil === 'number' &&
      Number.isFinite(initialSave.luckBoostUntil) &&
      initialSave.luckBoostUntil > Date.now()
    ) {
      return initialSave.luckBoostUntil;
    }
    return 0;
  });
  const [activeTimedLuckBoosts, setActiveTimedLuckBoosts] = useState<ActiveTimedLuckBoost[]>(() => {
    const nowMs = Date.now();
    if (Array.isArray(initialSave.activeTimedLuckBoosts) && initialSave.activeTimedLuckBoosts.length > 0) {
      return resolveActiveTimedLuckBoosts(initialSave.activeTimedLuckBoosts, nowMs).activeBoosts;
    }
    if (luckBoostUntil > nowMs) {
      return [{ id: 'init_boost', multiplier: customLuckMultiplier, expiresAt: luckBoostUntil }];
    }
    return [];
  });
  const activeTimedLuckBoostsRef = useRef<ActiveTimedLuckBoost[]>(activeTimedLuckBoosts);
  const [luckNowMs, setLuckNowMs] = useState<number>(() => Date.now());
  const customLuckMultiplierRef = useRef<number>(customLuckMultiplier);
  const luckBoostUntilRef = useRef<number>(luckBoostUntil);
  useEffect(() => {
    customLuckMultiplierRef.current = customLuckMultiplier;
    luckBoostUntilRef.current = luckBoostUntil;
    activeTimedLuckBoostsRef.current = activeTimedLuckBoosts;
  }, [customLuckMultiplier, luckBoostUntil, activeTimedLuckBoosts]);
  const [dailyQuests, setDailyQuests] = useState<DailyQuestsState>(() =>
    loadDailyQuestsState()
  );
  const dailyQuestsRef = useRef<DailyQuestsState>(dailyQuests);
  const [questClaimBanner, setQuestClaimBanner] = useState<string>('');
  const [luckChestMilestone, setLuckChestMilestone] = useState<number | null>(null);
  const [luckChestExtended, setLuckChestExtended] = useState<boolean>(false);
  const runtimeContext = useMemo(() => getRuntimeContext(), []);
  const isAppMode = runtimeContext.isAppMode;
  const [showGuidePrivacyModal, setShowGuidePrivacyModal] = useState<boolean>(false);
  const [guideModalTab, setGuideModalTab] = useState<'guide' | 'faq' | 'legal' | 'support'>('guide');
  const openInfoModal = useCallback((tab: 'guide' | 'faq' | 'legal' | 'support' = 'guide') => {
    sound.playClick();
    setGuideModalTab(tab);
    setShowGuidePrivacyModal(true);
  }, []);
  const [hasChosenCharacter, setHasChosenCharacter] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('infinite_catch_character_base');
      if (saved === 'chico' || saved === 'chica') return true;
    } catch {}
    return Boolean(initialSave.settings?.hasChosenCharacter || initialSave.settings?.characterBase);
  });
  const [characterBase, setCharacterBase] = useState<'chico' | 'chica'>(() => {
    try {
      const saved = localStorage.getItem('infinite_catch_character_base');
      if (saved === 'chico' || saved === 'chica') return saved;
    } catch {}
    if (
      initialSave.settings?.characterBase === 'chico' ||
      initialSave.settings?.characterBase === 'chica'
    ) {
      return initialSave.settings.characterBase;
    }
    return 'chico';
  });
  const [showCharacterSelectorModal, setShowCharacterSelectorModal] = useState<boolean>(false);

  const selectAndSaveCharacterBase = useCallback((choice: 'chico' | 'chica') => {
    setCharacterBase(choice);
    setHasChosenCharacter(true);
    try {
      localStorage.setItem('infinite_catch_character_base', choice);
    } catch {}
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    document.documentElement.dataset.runtimeMode = runtimeContext.mode;
    const shouldLockViewport = isAppMode || mode !== 'title';
    document.documentElement.classList.toggle('app-viewport-locked', shouldLockViewport);
    document.body.classList.toggle('app-viewport-locked', shouldLockViewport);
    document.documentElement.style.overflowY = shouldLockViewport ? 'hidden' : '';
    document.body.style.overflowY = shouldLockViewport ? 'hidden' : '';
    if (shouldLockViewport) {
      window.scrollTo(0, 0);
    }

    const onTouchMove = (e: TouchEvent) => {
      if (!shouldLockViewport) return;
      if (e.touches.length > 1) return;
      if (!isTargetInsideScrollableArea(e.target)) {
        e.preventDefault();
      }
    };

    if (shouldLockViewport) {
      window.addEventListener('touchmove', onTouchMove, { passive: false });
    }

    return () => {
      window.removeEventListener('touchmove', onTouchMove);
      document.documentElement.classList.remove('app-viewport-locked');
      document.body.classList.remove('app-viewport-locked');
      document.documentElement.style.overflowY = '';
      document.body.style.overflowY = '';
    };
  }, [isAppMode, mode, runtimeContext.mode]);

  useEffect(() => {
    const onFirstPointerUnlock = () => {
      sound.unlockAudio();
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        sound.suspendAudio();
      } else if (document.visibilityState === 'visible') {
        sound.resumeAudio(mode === 'playing' && !sound.musicMuted);
      }
    };
    window.addEventListener('pointerdown', onFirstPointerUnlock, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.removeEventListener('pointerdown', onFirstPointerUnlock);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [mode]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (mode === 'title') {
        return;
      }
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        if (
          document.activeElement?.tagName === 'INPUT' ||
          document.activeElement?.tagName === 'TEXTAREA' ||
          showGuidePrivacyModal
        ) {
          return;
        }
        e.preventDefault();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mode, showGuidePrivacyModal]);

  useEffect(() => {
    AdManager.getInstance({
      onAudioPause: () => {
        sound.stopBackgroundMusic();
      },
      onAudioResume: () => {
        if (!sound.musicMuted) {
          sound.startBackgroundMusic();
        }
      },
    });
  }, []);
  const luckChestTriggeredRef = useRef<number>(
    Math.floor(initialSave.fishCount / 100) * 100
  );
  const [failedMinigameCatch, setFailedMinigameCatch] =
    useState<CaughtPokemon | null>(null);
  const [failedMinigameReason, setFailedMinigameReason] =
    useState<FightFailReason>('none');
  const fightTelemetryRef = useRef<FightTelemetry>(
    createInitialFightTelemetry()
  );
  const [minigameReviveCost, setMinigameReviveCost] = useState<number>(10);
  const [minigameKey, setMinigameKey] = useState<number>(0);
  const [deleteStep, setDeleteStep] = useState<DeleteProgressStep>('none');
  const [deleteMinigameKey, setDeleteMinigameKey] = useState<number>(0);
  const [deleteMinigameFailed, setDeleteMinigameFailed] = useState<boolean>(false);
  const [adminCoinsInput, setAdminCoinsInput] = useState<string>(() =>
    String(initialSave.coins)
  );
  const [adminCatchesInput, setAdminCatchesInput] = useState<string>(() =>
    String(initialSave.fishCount)
  );
  const [adminTotalMoneyInput, setAdminTotalMoneyInput] = useState<string>(() =>
    String(initialSave.totalCoinsEarned)
  );
  const [adminMinutesInput, setAdminMinutesInput] = useState<string>(() =>
    String(Math.floor(initialSave.playTimeSeconds / 60))
  );
  const [adminRestoreSaved, setAdminRestoreSaved] = useState<boolean>(false);
  const [adminRestoreMsg, setAdminRestoreMsg] = useState<string>('');
  const [adminMasteryFishId, setAdminMasteryFishId] = useState<number>(
    REAL_FISH_AVATARS[0]?.id ?? ALL_FISH[0].id
  );
  const [showMasteryAvatars, setShowMasteryAvatars] = useState<boolean>(false);
  const [showAdminTools, setShowAdminTools] = useState<boolean>(false);
  const [adminSectionTab, setAdminSectionTab] = useState<'invocar' | 'restaurar' | 'indice' | 'suerte'>('restaurar');
  const [showAdminCommandModal, setShowAdminCommandModal] = useState<boolean>(false);
  const [adminCommandInput, setAdminCommandInput] = useState<string>('/luck 50 1h');
  const [adminCommandFeedback, setAdminCommandFeedback] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);
  const [adminLuckMultField, setAdminLuckMultField] = useState<string>('50');
  const [adminLuckDurationField, setAdminLuckDurationField] = useState<string>('1h');
  const [incomingFriendRequests, setIncomingFriendRequests] = useState<
    FriendRequestRecord[]
  >([]);
  const [outgoingFriendRequests, setOutgoingFriendRequests] = useState<
    FriendRequestRecord[]
  >([]);
  const [friendActionError, setFriendActionError] = useState<string | null>(null);
  const [friendActionSuccess, setFriendActionSuccess] = useState<string | null>(null);
  const [isSubmittingFriendRequest, setIsSubmittingFriendRequest] =
    useState<boolean>(false);
  const [myClanId, setMyClanId] = useState<string | null>(null);
  const [myClan, setMyClan] = useState<ClanRecord | null>(null);
  const [myClanMembers, setMyClanMembers] = useState<ClanMemberRecord[]>([]);
  const [topClans, setTopClans] = useState<ClanRecord[]>([]);
  const [clanActionError, setClanActionError] = useState<string | null>(null);
  const [clanActionSuccess, setClanActionSuccess] = useState<string | null>(null);
  const [isSubmittingClanAction, setIsSubmittingClanAction] =
    useState<boolean>(false);
  const [activePanel, setActivePanel] = useState<ActivePanel>('none');
  const [inspectedProfile, setInspectedProfile] = useState<InspectedPlayerProfile | null>(null);
  const [leaderboardTab, setLeaderboardTab] = useState<LeaderboardTab>('catches');
  const leaderboardScrollRef = useRef<HTMLDivElement | null>(null);
  const myLeaderboardRowRef = useRef<HTMLButtonElement | null>(null);
  const [muted, setMuted] = useState<boolean>(() => sound.muted);
  const [sfxVolume, setSfxVolume] = useState<number>(() => sound.sfxVolume);
  const [musicMuted, setMusicMuted] = useState<boolean>(() => sound.musicMuted);
  const [musicVolume, setMusicVolume] = useState<number>(() => sound.musicVolume);
  const [showAudioPopover, setShowAudioPopover] = useState<boolean>(false);
  const [showUpdatesModal, setShowUpdatesModal] = useState<boolean>(() => shouldShowUpdatesModal());
  const [world, setWorld] = useState<'river' | 'underworld' | 'sky'>(() =>
    initialSave.world === 'underworld' && initialSave.underworldUnlocked
      ? 'underworld'
      : 'river'
  );
  const [scene, setScene] = useState<'dock' | 'market'>('dock');
  const [walkRequest, setWalkRequest] = useState<{ id: number; target: 'market' | 'dock' | 'cabin' } | null>(null);
  const [isWalkingScene, setIsWalkingScene] = useState<boolean>(false);
  const [hasVisitedUnderworld, setHasVisitedUnderworld] = useState<boolean>(() =>
    Boolean(initialSave.hasVisitedUnderworld || initialSave.underworldUnlocked)
  );
  const [cabinUnlocked, setCabinUnlocked] = useState<boolean>(() =>
    Boolean(initialSave.cabinUnlocked || initialSave.underworldUnlocked || initialSave.hasVisitedUnderworld)
  );
  const [unlockedIslands, setUnlockedIslands] = useState<string[]>(() =>
    initialSave.unlockedIslands && initialSave.unlockedIslands.length > 0
      ? Array.from(new Set(['earth_dock', ...initialSave.unlockedIslands.map(normalizeZoneId)]))
      : ['earth_dock']
  );
  const [activeIslandId, setActiveIslandId] = useState<string>(() =>
    normalizeZoneId(initialSave.activeIslandId || 'earth_dock')
  );
  const [ownedFurniture, setOwnedFurniture] = useState<string[]>(() =>
    initialSave.ownedFurniture ?? []
  );
  const [cabinFurniturePlacements, setCabinFurniturePlacements] = useState<PlacedCabinFurniture[]>(
    () => initialSave.cabinFurniturePlacements ?? []
  );
  const [cabinWallPlaques, setCabinWallPlaques] = useState<PlacedWallPlaque[]>(
    () => initialSave.cabinWallPlaques ?? []
  );
  const [isParchmentMapOpen, setIsParchmentMapOpen] = useState<boolean>(false);
  const [isInsideCabin3D, setIsInsideCabin3D] = useState<boolean>(false);
  const [cabinVisitTarget, setCabinVisitTarget] = useState<CabinVisitTarget | null>(null);
  const [marketTutorialSubStep, setMarketTutorialSubStep] =
    useState<MarketTutorialSubStep>('go_to_market');
  const [marketStallModal, setMarketStallModal] = useState<'none' | 'rods' | 'pvp' | 'furniture'>('none');
  const [marketSectionTab, setMarketSectionTab] = useState<'sell' | 'clothing'>('sell');
  const [marketFurnitureFilter, setMarketFurnitureFilter] = useState<'all' | 'furniture' | 'gaming' | 'decor' | 'rugs'>('all');
  const [rodsStallTab, setRodsStallTab] = useState<'rods' | 'baits'>('rods');
  const [underworldUnlocked, setUnderworldUnlocked] = useState<boolean>(() =>
    Boolean(initialSave.underworldUnlocked) ||
    resolveUnderworldUnlockedFromLevel10({
      playerLevel: sanitizeLevelAndXp(
        initialSave.level,
        initialSave.xp,
        initialSave.totalXp
      ).level,
      claimedLevelRewards: initialSave.claimedLevelRewards ?? {},
      savedUnderworldUnlocked: Boolean(initialSave.underworldUnlocked),
    })
  );
  const underworldUnlockedRef = useRef<boolean>(underworldUnlocked);
  underworldUnlockedRef.current = underworldUnlocked;
  const [skyUnlocked, setSkyUnlocked] = useState<boolean>(() =>
    Boolean(
      initialSave.skyUnlocked ||
        (initialSave.unlockedIslands ?? []).includes('sky_sanctuary')
    )
  );
  const skyUnlockedRef = useRef<boolean>(skyUnlocked);
  skyUnlockedRef.current = skyUnlocked;
  const [showDevilModal, setShowDevilModal] = useState<boolean>(false);
  const [showHellUnlockAnim, setShowHellUnlockAnim] = useState<boolean>(false);
  const [isTransitioningWorld, setIsTransitioningWorld] = useState<boolean>(false);
  const [transitioningWorldName, setTransitioningWorldName] = useState<'river' | 'underworld' | 'sky' | null>(null);
  const [indexTab, setIndexTab] = useState<'river' | 'underworld' | 'sky'>('river');
  const [indexRarityFilter, setIndexRarityFilter] = useState<'Todas' | Rarity>('Todas');
  const [indexSearch, setIndexSearch] = useState<string>('');
  const [indexStatusFilter, setIndexStatusFilter] = useState<'all' | 'discovered' | 'missing'>('all');
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string>('');
  const [leaderboardEntries, setLeaderboardEntries] = useState<
    CloudLeaderboardEntry[]
  >([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState<boolean>(false);
  const cloudDocExistsRef = useRef<boolean>(false);
  const leaderboardDocExistsRef = useRef<boolean>(false);
  const cloudHydratedUidRef = useRef<string | null>(null);
  const lastUpdatedRef = useRef<number>(initialSave.lastUpdated ?? 0);
  const hasHydratedMountRef = useRef<boolean>(false);
  const isApplyingCloudSyncRef = useRef<boolean>(false);
  const authSyncSeqRef = useRef<number>(0);
  const cloudSyncDirtyRef = useRef<boolean>(false);
  const adminPanelRef = useRef<HTMLDivElement | null>(null);
  const activePanelRef = useRef<ActivePanel>(activePanel);
  activePanelRef.current = activePanel;
  const playTimeSecondsRef = useRef<number>(playTimeSeconds);
  const setPlayTimeExact = useCallback((seconds: number) => {
    const clean = Math.max(0, Math.round(seconds));
    playTimeSecondsRef.current = clean;
    setPlayTimeSeconds(clean);
  }, []);

  const triggerMasteryCelebration = useCallback(
    (species: PokemonSpecies, tier: 'gold' | 'platinum' = 'gold') => {
      sound.playCelebration();
      if (masteryTimerRef.current !== null) {
        window.clearTimeout(masteryTimerRef.current);
      }
      setMasteryAlert({ species, tier });
      masteryTimerRef.current = window.setTimeout(() => {
        setMasteryAlert(null);
        masteryTimerRef.current = null;
      }, 4500);
    },
    []
  );

  const pendingInterstitialAdRef = useRef<boolean>(false);

  // Automatically grant light-blue Platinum Fish T-shirts for every species reaching Platinum Mastery (100+ catches), and strip any legacy hat_fish_ IDs
  useEffect(() => {
    const hasLegacyHats = ownedCosmetics.some((id) => id.startsWith('hat_fish_'));
    const hasEquippedLegacyHats = equippedCosmetics.some((id) => id.startsWith('hat_fish_'));
    const missingShirts = getMissingPlatinumFishShirts(discoveredFish, ownedCosmetics);
    if (hasEquippedLegacyHats) {
      setEquippedCosmetics((prev) => prev.filter((id) => !id.startsWith('hat_fish_')));
    }
    if (!hasLegacyHats && missingShirts.length === 0) return;
    setOwnedCosmetics((prev) => {
      const next = prev.filter((id) => !id.startsWith('hat_fish_'));
      for (const itemId of missingShirts) {
        if (!next.includes(itemId)) next.push(itemId);
      }
      return next;
    });
  }, [discoveredFish, ownedCosmetics, equippedCosmetics]);

  const isCurrentUserAdmin = Boolean(
    firebaseUser &&
      firebaseUser.emailVerified &&
      firebaseUser.email?.toLowerCase() === ADMIN_EMAIL
  );

  useEffect(() => {
    if (!isCurrentUserAdmin && avatar === 'permadeath_admin') {
      setAvatar('🐟');
    }
  }, [isCurrentUserAdmin, avatar]);

  useEffect(() => {
    if (!avatar.startsWith(MASTERY_AVATAR_PREFIX)) return;
    if (firebaseUser && cloudHydratedUidRef.current !== firebaseUser.uid) return;
    const fishId = Number(avatar.slice(MASTERY_AVATAR_PREFIX.length));
    if (!Number.isFinite(fishId) || (discoveredFish[fishId] ?? 0) < 50) {
      setAvatar('🐟');
    }
  }, [avatar, discoveredFish, firebaseUser]);

  const adminCoinsRef = useRef<number>(coins);
  adminCoinsRef.current = coins;
  const adminCatchesRef = useRef<number>(fishCount);
  adminCatchesRef.current = fishCount;
  const adminTotalCoinsRef = useRef<number>(totalCoinsEarned);
  adminTotalCoinsRef.current = totalCoinsEarned;

  useEffect(() => {
    if (activePanel === 'profile' && isCurrentUserAdmin) {
      setAdminCoinsInput(String(adminCoinsRef.current));
      setAdminCatchesInput(String(adminCatchesRef.current));
      setAdminTotalMoneyInput(String(adminTotalCoinsRef.current));
      setAdminMinutesInput(String(Math.floor(playTimeSecondsRef.current / 60)));
      setAdminRestoreSaved(false);
      setAdminRestoreMsg('');
    }
  }, [activePanel, isCurrentUserAdmin]);

  const buildCloudPayloadFromSnapshot = useCallback(
    (
      uid: string,
      snapshot: SyncableSaveSnapshot,
      includeCreatedAt: boolean,
      allowAdminAvatar: boolean
    ) => {
      const cleanDiscovered: Record<string, number> = {};
      for (const [k, v] of Object.entries(snapshot.discoveredFish || {})) {
        if (Object.keys(cleanDiscovered).length >= 500) break;
        if (typeof v === 'number' && Number.isFinite(v) && v >= 0) {
          cleanDiscovered[String(k)] = Math.round(v);
        }
      }
      const cleanMaxWeights: Record<string, number> = {};
      for (const [k, v] of Object.entries(snapshot.maxFishWeights || {})) {
        if (Object.keys(cleanMaxWeights).length >= 500) break;
        if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
          cleanMaxWeights[String(k)] = Number(v.toFixed(2));
        }
      }
      const cleanClaimed: Record<string, boolean> = {};
      for (const [k, v] of Object.entries(snapshot.claimedIndexRewards || {})) {
        if (Object.keys(cleanClaimed).length >= 500) break;
        if (v) {
          cleanClaimed[String(k)] = true;
        }
      }
      const cleanClaimedLevels: Record<string, boolean> = {};
      for (const [k, v] of Object.entries(snapshot.claimedLevelRewards || {})) {
        if (Object.keys(cleanClaimedLevels).length >= 500) break;
        const lvl = Number(k);
        if (v && Number.isInteger(lvl) && lvl >= 1 && lvl <= MAX_PLAYER_LEVEL) {
          cleanClaimedLevels[String(lvl)] = true;
        }
      }
      const safeCap = sanitizeBackpackCapacity(snapshot.backpackCapacity);
      const cleanInventory = clampInventoryToCapacity(
        Array.isArray(snapshot.inventory) ? snapshot.inventory : [],
        safeCap
      ).map((item) => {
        const entry: Record<string, unknown> = {
          uid: String(item.uid).slice(0, 96),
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
        if (typeof item.weightKg === 'number' && Number.isFinite(item.weightKg) && item.weightKg > 0) {
          entry.weightKg = Math.round(item.weightKg * 100) / 100;
        }
        if (typeof item.variantIndex === 'number' && Number.isFinite(item.variantIndex)) {
          entry.variantIndex = item.variantIndex;
        }
        return entry;
      });
      const cleanCatchHistory = (Array.isArray(snapshot.catchHistory) ? snapshot.catchHistory : [])
        .slice(0, 10)
        .map((item) => {
          const entry: Record<string, unknown> = {
            uid: String(item.uid).slice(0, 80),
            fishId: Number(item.fishId) || 0,
            fishName: String(item.fishName).slice(0, 64),
            rarity: String(item.rarity),
            caughtAt: Number(item.caughtAt) || Date.now(),
          };
          if (typeof item.weightKg === 'number' && Number.isFinite(item.weightKg) && item.weightKg > 0) {
            entry.weightKg = item.weightKg;
          }
          if (typeof item.variantIndex === 'number' && Number.isFinite(item.variantIndex)) {
            entry.variantIndex = item.variantIndex;
          }
          return entry;
        });
      const activeLang: 'es' | 'en' =
        snapshot.settings?.lang === 'en' || snapshot.settings?.lang === 'es'
          ? snapshot.settings.lang
          : lang;
      const safeUsername =
        sanitizePlayerNameWithFallback(snapshot.username, 'male', activeLang)
          .trim()
          .slice(0, 32) || 'Angler';
      const rawAvatar = (snapshot.avatar || '🐟').trim().slice(0, 32) || '🐟';
      const safeAvatar =
        rawAvatar === 'permadeath_admin' && !allowAdminAvatar ? '🐟' : rawAvatar;
      const cloudLevelProgress = getLevelProgressFromTotalXp(snapshot.totalXp);
      const cleanBaitInv = sanitizeBaitInventory(snapshot.baitInventory);
      const reconciledCloudBait = reconcileEquippedBait(
        cleanBaitInv,
        snapshot.equippedBaitId,
        snapshot.activeBaitCharges
      );
      const nowMs = Date.now();
      const cloudLuckActive =
        Number.isFinite(snapshot.luckBoostUntil) && snapshot.luckBoostUntil > nowMs;
      const cleanCloudLuckUntil = cloudLuckActive
        ? Math.max(0, Math.round(snapshot.luckBoostUntil))
        : 0;
      const cleanCloudLuckMult =
        cloudLuckActive && Number.isFinite(snapshot.luckBoostMultiplier)
          ? Math.max(1, Math.min(1000, Math.round(snapshot.luckBoostMultiplier * 100) / 100))
          : 1;
      const cleanOwnedCosmetics = Array.from(
        new Set(
          (Array.isArray(snapshot.ownedCosmetics) ? snapshot.ownedCosmetics : [])
            .map(String)
            .filter((s) => s.length > 0)
        )
      ).slice(0, 500);
      const cleanEquippedCosmetics = Array.from(
        new Set(
          (Array.isArray(snapshot.equippedCosmetics) ? snapshot.equippedCosmetics : [])
            .map(String)
            .filter((s) => s.length > 0)
        )
      ).slice(0, 50);
      const cleanUnlockedIslands = Array.from(
        new Set(
          (Array.isArray(snapshot.unlockedIslands) ? snapshot.unlockedIslands : [])
            .map(String)
            .filter((s) => s.length > 0)
        )
      ).slice(0, 20);
      const cleanOwnedFurniture = Array.from(
        new Set(
          (Array.isArray(snapshot.ownedFurniture) ? snapshot.ownedFurniture : [])
            .map(String)
            .filter((s) => s.length > 0)
        )
      ).slice(0, 200);
      const safeCharacterBase: 'chico' | 'chica' =
        snapshot.settings?.characterBase === 'chico' || snapshot.settings?.characterBase === 'chica'
          ? snapshot.settings.characterBase
          : characterBase;
      const safeGraphics: 'low' | 'normal' | 'rtx' =
        snapshot.settings?.graphicsQuality === 'low' ||
        snapshot.settings?.graphicsQuality === 'normal' ||
        snapshot.settings?.graphicsQuality === 'rtx'
          ? snapshot.settings.graphicsQuality
          : graphicsQuality;
      const safeLastUpdated =
        typeof snapshot.lastUpdated === 'number' &&
        Number.isFinite(snapshot.lastUpdated) &&
        snapshot.lastUpdated > 0
          ? Math.round(snapshot.lastUpdated)
          : nowMs;

      const payload: Record<string, unknown> = {
        ownerUid: uid,
        coins: Number.isFinite(snapshot.coins) ? Math.max(0, Math.round(snapshot.coins)) : 0,
        fishCount: Number.isFinite(snapshot.fishCount) ? Math.max(0, Math.round(snapshot.fishCount)) : 0,
        totalCoinsEarned: Number.isFinite(snapshot.totalCoinsEarned)
          ? Math.max(0, Math.round(snapshot.totalCoinsEarned))
          : 0,
        playTimeSeconds: Number.isFinite(snapshot.playTimeSeconds)
          ? Math.max(0, Math.round(snapshot.playTimeSeconds))
          : 0,
        level: Math.max(1, Math.min(100, Math.floor(cloudLevelProgress.level) || 1)),
        xp: Math.max(0, Math.min(1_000_000_000, Math.floor(cloudLevelProgress.currentLevelXp) || 0)),
        totalXp: Math.max(0, Math.min(1_000_000_000, Math.floor(cloudLevelProgress.totalXp) || 0)),
        discoveredFish: cleanDiscovered,
        maxFishWeights: cleanMaxWeights,
        ownedCosmetics: cleanOwnedCosmetics,
        equippedCosmetics: cleanEquippedCosmetics,
        username: safeUsername,
        avatar: safeAvatar,
        characterGender: safeCharacterBase === 'chica' ? 'female' : 'male',
        backpackCapacity: safeCap,
        lastUsernameChangeAt: Number.isFinite(Number(snapshot.lastUsernameChangeAt))
          ? Math.max(0, Math.round(Number(snapshot.lastUsernameChangeAt)))
          : 0,
        hasOgTitle: Boolean(snapshot.hasOgTitle),
        claimedIndexRewards: cleanClaimed,
        claimedLevelRewards: cleanClaimedLevels,
        baitInventory: cleanBaitInv,
        equippedBaitId: reconciledCloudBait.equippedBaitId,
        activeBaitCharges: Math.max(
          0,
          Math.min(9999, Math.floor(reconciledCloudBait.activeCharges) || 0)
        ),
        luckBoostUntil: cleanCloudLuckUntil,
        luckBoostMultiplier: cleanCloudLuckMult,
        underworldUnlocked: Boolean(snapshot.underworldUnlocked),
        skyUnlocked: Boolean(snapshot.skyUnlocked),
        inventory: cleanInventory,
        catchHistory: cleanCatchHistory,
        seenRarityTutorials: sanitizeSeenRarityTutorials(snapshot.seenRarityTutorials),
        seenUnderworldIntro: Boolean(snapshot.seenUnderworldIntro),
        seenUnderworldMarketIntro: Boolean(snapshot.seenUnderworldMarketIntro),
        hasVisitedUnderworld: Boolean(snapshot.hasVisitedUnderworld || snapshot.underworldUnlocked),
        cabinUnlocked: Boolean(snapshot.cabinUnlocked || snapshot.underworldUnlocked),
        unlockedIslands: cleanUnlockedIslands,
        activeIslandId: String(snapshot.activeIslandId || 'earth_dock').slice(0, 40) || 'earth_dock',
        ownedFurniture: cleanOwnedFurniture,
        cabinFurniturePlacements: (
          Array.isArray(snapshot.cabinFurniturePlacements) ? snapshot.cabinFurniturePlacements : []
        )
          .slice(0, 100)
          .map((p) => {
            const entry: Record<string, unknown> = {
              instanceId: String(p.instanceId).slice(0, 64),
              furnitureId: String(p.furnitureId).slice(0, 64),
              gridX: Number.isFinite(p.gridX) ? Math.round(p.gridX) : 0,
              gridZ: Number.isFinite(p.gridZ) ? Math.round(p.gridZ) : 0,
              rotationDeg:
                p.rotationDeg === 90 || p.rotationDeg === 180 || p.rotationDeg === 270
                  ? p.rotationDeg
                  : 0,
            };
            if (typeof p.freeXPercent === 'number' && Number.isFinite(p.freeXPercent)) {
              entry.freeXPercent = Math.round(p.freeXPercent * 100) / 100;
            }
            if (typeof p.freeYPercent === 'number' && Number.isFinite(p.freeYPercent)) {
              entry.freeYPercent = Math.round(p.freeYPercent * 100) / 100;
            }
            return entry;
          }),
        cabinWallPlaques: (Array.isArray(snapshot.cabinWallPlaques) ? snapshot.cabinWallPlaques : [])
          .slice(0, 10)
          .map((w) => ({
            slotId: String(w.slotId).slice(0, 32),
            plaqueId: String(w.plaqueId).slice(0, 48),
          })),
        settings: {
          lang: activeLang,
          graphicsQuality: safeGraphics,
          characterBase: safeCharacterBase,
        },
        lastUpdated: safeLastUpdated,
        updatedAt: serverTimestamp(),
      };
      if (includeCreatedAt) {
        payload.createdAt = serverTimestamp();
      }
      return payload;
    },
    [lang, characterBase, graphicsQuality]
  );

  const buildLocalSyncSnapshot = useCallback((): SyncableSaveSnapshot => {
    const lp = getLevelProgressFromTotalXp(totalXpRef.current);
    const cleanBait = sanitizeBaitInventory(baitInventoryRef.current);
    const reconciled = reconcileEquippedBait(
      cleanBait,
      equippedBaitIdRef.current,
      activeBaitChargesRef.current
    );
    const resolvedBoosts = resolveActiveTimedLuckBoosts(
      activeTimedLuckBoostsRef.current,
      Date.now()
    );
    const safeWorld: 'river' | 'underworld' =
      world === 'underworld' && underworldUnlockedRef.current ? 'underworld' : 'river';
    return {
      coins,
      fishCount,
      totalCoinsEarned,
      playTimeSeconds: Math.max(0, Math.round(playTimeSecondsRef.current)),
      level: lp.level,
      xp: lp.currentLevelXp,
      totalXp: lp.totalXp,
      discoveredFish,
      maxFishWeights,
      inventory: clampInventoryToCapacity(inventoryRef.current, backpackCapacityRef.current),
      catchHistory,
      ownedCosmetics,
      equippedCosmetics,
      username,
      avatar,
      backpackCapacity: sanitizeBackpackCapacity(backpackCapacityRef.current),
      lastUsernameChangeAt,
      hasOgTitle,
      claimedIndexRewards,
      claimedLevelRewards,
      baitInventory: cleanBait,
      equippedBaitId: reconciled.equippedBaitId,
      activeBaitCharges: reconciled.activeCharges,
      luckBoostUntil: resolvedBoosts.maxExpiresAt,
      luckBoostMultiplier:
        resolvedBoosts.combinedTimedMultiplier > 1
          ? resolvedBoosts.combinedTimedMultiplier
          : customLuckMultiplierRef.current,
      activeTimedLuckBoosts: resolvedBoosts.activeBoosts,
      underworldUnlocked: Boolean(underworldUnlockedRef.current),
      skyUnlocked: Boolean(skyUnlockedRef.current),
      seenRarityTutorials: sanitizeSeenRarityTutorials(seenRarityTutorials),
      seenUnderworldIntro,
      seenUnderworldMarketIntro,
      hasVisitedUnderworld: Boolean(hasVisitedUnderworld || underworldUnlockedRef.current),
      cabinUnlocked: Boolean(cabinUnlocked || underworldUnlockedRef.current),
      unlockedIslands,
      activeIslandId,
      world: safeWorld,
      ownedFurniture,
      cabinFurniturePlacements,
      cabinWallPlaques,
      settings: {
        lang,
        graphicsQuality,
        characterBase,
        hasChosenCharacter,
      },
      lastUpdated: Math.max(0, Math.round(lastUpdatedRef.current || 0)),
    };
  }, [
    coins,
    fishCount,
    totalCoinsEarned,
    totalXp,
    discoveredFish,
    maxFishWeights,
    inventory,
    catchHistory,
    ownedCosmetics,
    equippedCosmetics,
    username,
    avatar,
    backpackCapacity,
    lastUsernameChangeAt,
    hasOgTitle,
    claimedIndexRewards,
    claimedLevelRewards,
    baitInventory,
    equippedBaitId,
    activeBaitCharges,
    luckBoostUntil,
    customLuckMultiplier,
    activeTimedLuckBoosts,
    underworldUnlocked,
    skyUnlocked,
    seenRarityTutorials,
    seenUnderworldIntro,
    seenUnderworldMarketIntro,
    hasVisitedUnderworld,
    cabinUnlocked,
    unlockedIslands,
    activeIslandId,
    world,
    ownedFurniture,
    cabinFurniturePlacements,
    cabinWallPlaques,
    lang,
    graphicsQuality,
    characterBase,
    hasChosenCharacter,
  ]);

  const buildCloudPayload = useCallback(
    (uid: string, includeCreatedAt: boolean, allowAdminAvatar: boolean) => {
      const snap = buildLocalSyncSnapshot();
      return buildCloudPayloadFromSnapshot(uid, snap, includeCreatedAt, allowAdminAvatar);
    },
    [buildLocalSyncSnapshot, buildCloudPayloadFromSnapshot]
  );

  const buildLeaderboardPayload = useCallback(
    (uid: string, includeCreatedAt: boolean, allowAdmin: boolean) => {
      const safeUsername =
        (username || 'Angler').trim().slice(0, 32) || 'Angler';
      const rawAvatar = (avatar || '🐟').trim().slice(0, 32) || '🐟';
      const safeAvatar =
        rawAvatar === 'permadeath_admin' && !allowAdmin ? '🐟' : rawAvatar;
      const bestFish = getBestFishFromDiscovered(discoveredFish);
      const discoveredCount = ALL_FISH.filter(
        (f) => (discoveredFish[f.id] ?? 0) > 0
      ).length;
      const masteredCount = ALL_FISH.filter(
        (f) => (discoveredFish[f.id] ?? 0) >= 50
      ).length;
      const payload: Record<string, unknown> = {
        ownerUid: uid,
        username: safeUsername,
        usernameLower: safeUsername.toLowerCase(),
        avatar: safeAvatar,
        catches: Math.max(0, Math.round(fishCount)),
        money: Math.max(0, Math.round(totalCoinsEarned)),
        timeSeconds: Math.max(0, Math.round(playTimeSecondsRef.current)),
        isAdmin: Boolean(allowAdmin),
        hasOgTitle: Boolean(hasOgTitle),
        bestFishId: bestFish ? bestFish.id : 0,
        discoveredCount,
        masteredCount,
        underworldUnlocked: Boolean(underworldUnlocked),
        equippedCosmetics: sanitizeEquippedCosmetics(equippedCosmetics),
        clanId: myClan?.id ?? myClanId ?? null,
        clanName: myClan?.name ?? '',
        clanIconId: myClan?.iconId ?? '',
        updatedAt: serverTimestamp(),
      };
      if (includeCreatedAt) {
        payload.createdAt = serverTimestamp();
      }
      return payload;
    },
    [
      username,
      avatar,
      fishCount,
      totalCoinsEarned,
      hasOgTitle,
      discoveredFish,
      underworldUnlocked,
      equippedCosmetics,
      myClan?.id,
      myClan?.name,
      myClan?.iconId,
      myClanId,
    ]
  );

  const buildLocalSyncSnapshotRef = useRef(buildLocalSyncSnapshot);
  buildLocalSyncSnapshotRef.current = buildLocalSyncSnapshot;
  const buildCloudPayloadFromSnapshotRef = useRef(buildCloudPayloadFromSnapshot);
  buildCloudPayloadFromSnapshotRef.current = buildCloudPayloadFromSnapshot;
  const buildCloudPayloadRef = useRef(buildCloudPayload);
  buildCloudPayloadRef.current = buildCloudPayload;
  const buildLeaderboardPayloadRef = useRef(buildLeaderboardPayload);
  buildLeaderboardPayloadRef.current = buildLeaderboardPayload;

  const persistSnapshotToLocalStorage = useCallback(
    (snapshot: SyncableSaveSnapshot, isSignedInFlag: boolean) => {
      try {
        const safeCap = sanitizeBackpackCapacity(snapshot.backpackCapacity);
        const data: SaveData = {
          coins: snapshot.coins,
          fishCount: snapshot.fishCount,
          totalCoinsEarned: snapshot.totalCoinsEarned,
          playTimeSeconds: Math.max(0, Math.round(snapshot.playTimeSeconds)),
          level: snapshot.level,
          xp: snapshot.xp,
          totalXp: snapshot.totalXp,
          discoveredFish: snapshot.discoveredFish,
          maxFishWeights: snapshot.maxFishWeights,
          ownedCosmetics: snapshot.ownedCosmetics,
          equippedCosmetics: snapshot.equippedCosmetics,
          googleSignedIn: isSignedInFlag,
          username: snapshot.username,
          avatar: snapshot.avatar,
          friends,
          backpackCapacity: safeCap,
          lastUsernameChangeAt: snapshot.lastUsernameChangeAt,
          hasOgTitle: snapshot.hasOgTitle,
          claimedIndexRewards: snapshot.claimedIndexRewards,
          claimedLevelRewards: snapshot.claimedLevelRewards,
          baitInventory: snapshot.baitInventory,
          equippedBaitId: snapshot.equippedBaitId,
          activeBaitCharges: snapshot.activeBaitCharges,
          luckBoostUntil: snapshot.luckBoostUntil,
          luckBoostMultiplier: snapshot.luckBoostMultiplier,
          activeTimedLuckBoosts: snapshot.activeTimedLuckBoosts,
          underworldUnlocked: snapshot.underworldUnlocked,
          skyUnlocked: snapshot.skyUnlocked,
          catchHistory: snapshot.catchHistory,
          seenRarityTutorials: snapshot.seenRarityTutorials,
          seenUnderworldIntro: snapshot.seenUnderworldIntro,
          seenUnderworldMarketIntro: snapshot.seenUnderworldMarketIntro,
          hasVisitedUnderworld: snapshot.hasVisitedUnderworld,
          cabinUnlocked: snapshot.cabinUnlocked,
          unlockedIslands: snapshot.unlockedIslands,
          activeIslandId: snapshot.activeIslandId,
          ownedFurniture: snapshot.ownedFurniture,
          cabinFurniturePlacements: snapshot.cabinFurniturePlacements,
          cabinWallPlaques: snapshot.cabinWallPlaques,
          inventory: serializeInventoryForStorage(snapshot.inventory, safeCap),
          world: snapshot.world,
          settings: snapshot.settings,
          lastUpdated: Math.max(0, Math.round(snapshot.lastUpdated || Date.now())),
        };
        localStorage.setItem(SAVE_KEY, JSON.stringify(data));
        saveSeenRarityTutorialsToStorage(snapshot.seenRarityTutorials);
        saveUnderworldGuideSeen('underworld', snapshot.seenUnderworldIntro);
        saveUnderworldGuideSeen('underworld_market', snapshot.seenUnderworldMarketIntro);
        localStorage.setItem(
          'ice_fishing_underworld_unlocked',
          snapshot.underworldUnlocked ? '1' : '0'
        );
        localStorage.setItem(
          'infinite_catch_sky_unlocked',
          snapshot.skyUnlocked ? '1' : '0'
        );
        if (snapshot.settings?.lang === 'en' || snapshot.settings?.lang === 'es') {
          localStorage.setItem('infinite_catch_lang', snapshot.settings.lang);
        }
        if (
          snapshot.settings?.graphicsQuality === 'low' ||
          snapshot.settings?.graphicsQuality === 'normal' ||
          snapshot.settings?.graphicsQuality === 'rtx'
        ) {
          localStorage.setItem('infinite_catch_graphics', snapshot.settings.graphicsQuality);
        }
        if (
          snapshot.settings?.characterBase === 'chico' ||
          snapshot.settings?.characterBase === 'chica'
        ) {
          localStorage.setItem(
            'infinite_catch_character_base',
            snapshot.settings.characterBase
          );
        }
      } catch {
        // ignore storage quota/privacy errors
      }
    },
    [friends]
  );

  const persistSnapshotToLocalStorageRef = useRef(persistSnapshotToLocalStorage);
  persistSnapshotToLocalStorageRef.current = persistSnapshotToLocalStorage;

  const applyResolvedSnapshotToState = useCallback(
    (resolved: SyncableSaveSnapshot, userIsAdmin: boolean, isSignedInFlag: boolean) => {
      isApplyingCloudSyncRef.current = true;
      lastUpdatedRef.current = Math.max(0, Math.round(resolved.lastUpdated || Date.now()));

      setCoins(resolved.coins);
      setFishCount(resolved.fishCount);
      luckChestTriggeredRef.current = Math.floor(resolved.fishCount / 100) * 100;
      fishingStateRef.current = {
        ...fishingStateRef.current,
        fishCount: resolved.fishCount,
      };
      setTotalCoinsEarned(resolved.totalCoinsEarned);
      setPlayTimeExact(resolved.playTimeSeconds);
      totalXpRef.current = resolved.totalXp;
      setTotalXp(resolved.totalXp);
      setDiscoveredFish(resolved.discoveredFish);
      setMaxFishWeights(resolved.maxFishWeights);
      const safeCap = applyBackpackCapacity(resolved.backpackCapacity);
      applyInventory(clampInventoryToCapacity(resolved.inventory, safeCap));
      setCatchHistory(resolved.catchHistory);
      setOwnedCosmetics(resolved.ownedCosmetics);
      setEquippedCosmetics(sanitizeEquippedCosmetics(resolved.equippedCosmetics));
      const cleanName = sanitizePlayerNameWithFallback(
        resolved.username,
        'male',
        resolved.settings?.lang ?? lang
      );
      setUsername(cleanName);
      setUsernameDraft(cleanName);
      const safeAvatar =
        resolved.avatar === 'permadeath_admin' && !userIsAdmin ? '🐟' : resolved.avatar;
      setAvatar(safeAvatar);
      setLastUsernameChangeAt(resolved.lastUsernameChangeAt);
      setHasOgTitle(resolved.hasOgTitle);
      setClaimedIndexRewards(resolved.claimedIndexRewards);
      setClaimedLevelRewards(resolved.claimedLevelRewards);
      baitInventoryRef.current = resolved.baitInventory;
      setBaitInventory(resolved.baitInventory);
      equippedBaitIdRef.current = resolved.equippedBaitId;
      setEquippedBaitId(resolved.equippedBaitId);
      activeBaitChargesRef.current = resolved.activeBaitCharges;
      setActiveBaitCharges(resolved.activeBaitCharges);

      if (resolved.luckBoostUntil > Date.now()) {
        luckBoostUntilRef.current = resolved.luckBoostUntil;
        customLuckMultiplierRef.current = resolved.luckBoostMultiplier;
        setLuckBoostUntil(resolved.luckBoostUntil);
        setCustomLuckMultiplier(resolved.luckBoostMultiplier);
        setActiveTimedLuckBoosts(resolved.activeTimedLuckBoosts);
        setLuckNowMs(Date.now());
        try {
          localStorage.setItem(
            'infinite_catch_custom_luck_mult',
            String(resolved.luckBoostMultiplier)
          );
          localStorage.setItem(
            'infinite_catch_luck_boost_until',
            String(resolved.luckBoostUntil)
          );
        } catch {
          // ignore
        }
      }

      setSeenRarityTutorials(resolved.seenRarityTutorials);
      setSeenUnderworldIntro(resolved.seenUnderworldIntro);
      setSeenUnderworldMarketIntro(resolved.seenUnderworldMarketIntro);
      underworldUnlockedRef.current = resolved.underworldUnlocked;
      setUnderworldUnlocked(resolved.underworldUnlocked);
      skyUnlockedRef.current = resolved.skyUnlocked;
      setSkyUnlocked(resolved.skyUnlocked);
      setHasVisitedUnderworld(resolved.hasVisitedUnderworld);
      setCabinUnlocked(resolved.cabinUnlocked);
      setUnlockedIslands(resolved.unlockedIslands);
      setActiveIslandId(resolved.activeIslandId);
      setWorld(resolved.world === 'underworld' && resolved.underworldUnlocked ? 'underworld' : 'river');
      setOwnedFurniture(resolved.ownedFurniture);
      setCabinFurniturePlacements(resolved.cabinFurniturePlacements);
      setCabinWallPlaques(resolved.cabinWallPlaques);

      if (resolved.settings?.lang === 'en' || resolved.settings?.lang === 'es') {
        setLang(resolved.settings.lang);
      }
      if (
        resolved.settings?.graphicsQuality === 'low' ||
        resolved.settings?.graphicsQuality === 'normal' ||
        resolved.settings?.graphicsQuality === 'rtx'
      ) {
        setGraphicsQuality(resolved.settings.graphicsQuality);
      }
      if (
        resolved.settings?.characterBase === 'chico' ||
        resolved.settings?.characterBase === 'chica'
      ) {
        setCharacterBase(resolved.settings.characterBase);
        setHasChosenCharacter(true);
      }

      persistSnapshotToLocalStorageRef.current(resolved, isSignedInFlag);
    },
    [applyBackpackCapacity, applyInventory, lang, setPlayTimeExact]
  );

  const applyResolvedSnapshotToStateRef = useRef(applyResolvedSnapshotToState);
  applyResolvedSnapshotToStateRef.current = applyResolvedSnapshotToState;

  const writePlayerSaveToCloud = useCallback(
    async (
      uid: string,
      allowAdmin: boolean,
      snapshotOverride?: SyncableSaveSnapshot
    ): Promise<boolean> => {
      const savePath = `playerSaves/${uid}`;
      const saveRef = doc(db, 'playerSaves', uid);
      const snapshot = snapshotOverride ?? buildLocalSyncSnapshotRef.current();
      const attemptCreate = !cloudDocExistsRef.current;
      const writeTargetUpdatedAt = Math.max(
        lastUpdatedRef.current,
        snapshot.lastUpdated || 0
      );

      try {
        if (attemptCreate) {
          const payload = buildCloudPayloadFromSnapshotRef.current(
            uid,
            snapshot,
            true,
            allowAdmin
          );
          await setDoc(saveRef, payload);
          cloudDocExistsRef.current = true;
        } else {
          const payload = buildCloudPayloadFromSnapshotRef.current(
            uid,
            snapshot,
            false,
            allowAdmin
          );
          try {
            await updateDoc(saveRef, payload);
          } catch (updateErr) {
            const code =
              typeof updateErr === 'object' && updateErr !== null && 'code' in updateErr
                ? String((updateErr as { code?: string }).code)
                : '';
            const msg = updateErr instanceof Error ? updateErr.message : String(updateErr);
            if (
              code === 'not-found' ||
              code === 'permission-denied' ||
              msg.toLowerCase().includes('no document to update') ||
              msg.toLowerCase().includes('permission') ||
              msg.toLowerCase().includes('insufficient')
            ) {
              const createPayload = buildCloudPayloadFromSnapshotRef.current(
                uid,
                snapshot,
                true,
                allowAdmin
              );
              await setDoc(saveRef, createPayload);
              cloudDocExistsRef.current = true;
            } else {
              throw updateErr;
            }
          }
        }
        if (lastUpdatedRef.current <= writeTargetUpdatedAt) {
          cloudSyncDirtyRef.current = false;
        }
        return true;
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error);
        if (
          msg.toLowerCase().includes('permission') ||
          msg.toLowerCase().includes('insufficient')
        ) {
          try {
            handleFirestoreError(
              error,
              attemptCreate ? OperationType.CREATE : OperationType.UPDATE,
              savePath
            );
          } catch {
            // Structured error already logged by handleFirestoreError; keep gameplay uninterrupted
          }
        }
        return false;
      }
    },
    []
  );

  const writePlayerSaveToCloudRef = useRef(writePlayerSaveToCloud);
  writePlayerSaveToCloudRef.current = writePlayerSaveToCloud;

  const writeLeaderboardToCloud = useCallback(
    async (
      uid: string,
      allowAdmin: boolean,
      snapshotOverride?: SyncableSaveSnapshot
    ): Promise<void> => {
      const lbPath = `leaderboard/${uid}`;
      const lbRef = doc(db, 'leaderboard', uid);
      try {
        let lbPayload: Record<string, unknown>;
        if (snapshotOverride) {
          const safeName = (snapshotOverride.username || 'Angler').trim().slice(0, 32) || 'Angler';
          const rawAv = (snapshotOverride.avatar || '🐟').trim().slice(0, 32) || '🐟';
          const safeAv = rawAv === 'permadeath_admin' && !allowAdmin ? '🐟' : rawAv;
          const bestFish = getBestFishFromDiscovered(snapshotOverride.discoveredFish);
          const discoveredCount = ALL_FISH.filter(
            (f) => (snapshotOverride.discoveredFish[f.id] ?? 0) > 0
          ).length;
          const masteredCount = ALL_FISH.filter(
            (f) => (snapshotOverride.discoveredFish[f.id] ?? 0) >= 50
          ).length;
          lbPayload = {
            ownerUid: uid,
            username: safeName,
            usernameLower: safeName.toLowerCase(),
            avatar: safeAv,
            catches: Math.max(0, Math.round(snapshotOverride.fishCount)),
            money: Math.max(0, Math.round(snapshotOverride.totalCoinsEarned)),
            timeSeconds: Math.max(0, Math.round(snapshotOverride.playTimeSeconds)),
            isAdmin: Boolean(allowAdmin),
            hasOgTitle: Boolean(snapshotOverride.hasOgTitle),
            bestFishId: bestFish ? bestFish.id : 0,
            discoveredCount,
            masteredCount,
            underworldUnlocked: Boolean(snapshotOverride.underworldUnlocked),
            equippedCosmetics: sanitizeEquippedCosmetics(snapshotOverride.equippedCosmetics),
            clanId: myClan?.id ?? myClanId ?? null,
            clanName: myClan?.name ?? '',
            clanIconId: myClan?.iconId ?? '',
            updatedAt: serverTimestamp(),
          };
        } else {
          lbPayload = buildLeaderboardPayloadRef.current(
            uid,
            !leaderboardDocExistsRef.current,
            allowAdmin
          );
        }

        if (leaderboardDocExistsRef.current) {
          const updatePayload = { ...lbPayload };
          delete updatePayload.ownerUid;
          delete updatePayload.createdAt;
          try {
            await updateDoc(lbRef, updatePayload);
          } catch (updateErr) {
            const code =
              typeof updateErr === 'object' && updateErr !== null && 'code' in updateErr
                ? String((updateErr as { code?: string }).code)
                : '';
            const msg = updateErr instanceof Error ? updateErr.message : String(updateErr);
            if (
              code === 'not-found' ||
              code === 'permission-denied' ||
              msg.toLowerCase().includes('no document to update') ||
              msg.toLowerCase().includes('permission') ||
              msg.toLowerCase().includes('insufficient')
            ) {
              await setDoc(lbRef, {
                ...lbPayload,
                ownerUid: uid,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              });
              leaderboardDocExistsRef.current = true;
            } else {
              throw updateErr;
            }
          }
        } else {
          await setDoc(lbRef, {
            ...lbPayload,
            ownerUid: uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          leaderboardDocExistsRef.current = true;
        }
      } catch (lbError) {
        const lbMsg = lbError instanceof Error ? lbError.message : String(lbError);
        if (
          lbMsg.toLowerCase().includes('permission') ||
          lbMsg.toLowerCase().includes('insufficient')
        ) {
          try {
            handleFirestoreError(
              lbError,
              leaderboardDocExistsRef.current
                ? OperationType.UPDATE
                : OperationType.CREATE,
              lbPath
            );
          } catch {
            // Structured error already logged
          }
        }
      }
    },
    [myClan?.id, myClan?.name, myClan?.iconId, myClanId]
  );

  const writeLeaderboardToCloudRef = useRef(writeLeaderboardToCloud);
  writeLeaderboardToCloudRef.current = writeLeaderboardToCloud;

  useEffect(() => {
    let onlineRetryCleanup: (() => void) | null = null;

    const runCloudSyncForUser = async (user: User, syncSeq: number) => {
      const userIsAdmin = Boolean(
        user.emailVerified && user.email?.toLowerCase() === ADMIN_EMAIL
      );
      const savePath = `playerSaves/${user.uid}`;
      const saveRef = doc(db, 'playerSaves', user.uid);
      const lbRef = doc(db, 'leaderboard', user.uid);

      // Always read the FRESH live local state (never stale mount-time closure)
      const localSnapshot = buildLocalSyncSnapshotRef.current();
      let resolvedSnapshot: SyncableSaveSnapshot = localSnapshot;
      let cloudSaveSynced = false;

      try {
        const snap = await getDoc(saveRef);
        if (authSyncSeqRef.current !== syncSeq) return;

        if (snap.exists()) {
          cloudDocExistsRef.current = true;
          const rawCloudData = snap.data() as Record<string, unknown>;
          const cloudSnapshot = buildCloudSnapshotFromDoc(
            rawCloudData,
            localSnapshot,
            userIsAdmin
          );

          // Special legacy account check
          if (
            user.email?.toLowerCase() === 'push0to70k@gmail.com' &&
            !cloudSnapshot.claimedLevelRewards[10]
          ) {
            cloudSnapshot.underworldUnlocked = false;
          }

          const resolution = resolveLocalVsCloudSave(localSnapshot, cloudSnapshot);
          resolvedSnapshot = resolution.resolved;

          // If local won and username is still default, adopt Google display name cleanly
          if (
            (resolution.winner === 'local' || resolution.winner === 'merged_local') &&
            (resolvedSnapshot.username === 'Pescador' || resolvedSnapshot.username === 'Angler') &&
            user.displayName?.trim()
          ) {
            const googleName = sanitizePlayerNameWithFallback(
              user.displayName,
              'male',
              resolvedSnapshot.settings?.lang ?? lang
            );
            resolvedSnapshot = { ...resolvedSnapshot, username: googleName };
            setUsername(googleName);
            setUsernameDraft(googleName);
          }

          if (resolution.shouldApplyToLocal) {
            applyResolvedSnapshotToStateRef.current(resolvedSnapshot, userIsAdmin, true);
          } else {
            lastUpdatedRef.current = Math.max(
              lastUpdatedRef.current,
              resolvedSnapshot.lastUpdated
            );
            persistSnapshotToLocalStorageRef.current(resolvedSnapshot, true);
          }

          if (resolution.shouldUploadToCloud) {
            await writePlayerSaveToCloudRef.current(
              user.uid,
              userIsAdmin,
              resolvedSnapshot
            );
          } else {
            cloudSyncDirtyRef.current = false;
          }
        } else {
          // No cloud document yet -> preserve ALL local progress and upload it safely
          cloudDocExistsRef.current = false;
          resolvedSnapshot = {
            ...localSnapshot,
            lastUpdated: Math.max(localSnapshot.lastUpdated || 0, Date.now()),
          };
          if (
            (resolvedSnapshot.username === 'Pescador' ||
              resolvedSnapshot.username === 'Angler') &&
            user.displayName?.trim()
          ) {
            const googleName = sanitizePlayerNameWithFallback(
              user.displayName,
              'male',
              resolvedSnapshot.settings?.lang ?? lang
            );
            resolvedSnapshot = { ...resolvedSnapshot, username: googleName };
            setUsername(googleName);
            setUsernameDraft(googleName);
          }
          lastUpdatedRef.current = resolvedSnapshot.lastUpdated;
          persistSnapshotToLocalStorageRef.current(resolvedSnapshot, true);
          await writePlayerSaveToCloudRef.current(
            user.uid,
            userIsAdmin,
            resolvedSnapshot
          );
        }

        if (authSyncSeqRef.current !== syncSeq) return;

        // Reconcile tutorial flags against the resolved account progress
        let doneNew = false;
        let doneLegacy = false;
        try {
          doneNew = Boolean(localStorage.getItem(TUTORIAL_STORAGE_KEY));
          doneLegacy = Boolean(localStorage.getItem('infinite_catch_tutorial_done'));
        } catch {
          // ignore
        }
        const resolvedTutorialStep = resolveInitialTutorialStep({
          tutorialDoneFlag: doneNew,
          legacyTutorialDoneFlag: doneLegacy,
          accountProgress: {
            fishCount: resolvedSnapshot.fishCount,
            totalCoinsEarned: resolvedSnapshot.totalCoinsEarned,
            coins: resolvedSnapshot.coins,
            playTimeSeconds: resolvedSnapshot.playTimeSeconds,
            discoveredFish: resolvedSnapshot.discoveredFish,
            ownedCosmetics: resolvedSnapshot.ownedCosmetics,
            inventoryLength: resolvedSnapshot.inventory.length,
            catchHistoryLength: resolvedSnapshot.catchHistory.length,
            hasOgTitle: resolvedSnapshot.hasOgTitle,
            underworldUnlocked: resolvedSnapshot.underworldUnlocked,
          },
        });
        setTutorialStep(resolvedTutorialStep);
        if (resolvedTutorialStep === 0) {
          setMinigameTutorialDone(true);
          try {
            localStorage.setItem(TUTORIAL_STORAGE_KEY, '1');
            localStorage.setItem(MINIGAME_TUTORIAL_STORAGE_KEY, '1');
          } catch {
            // ignore
          }
        }

        cloudSaveSynced = true;
      } catch (error) {
        if (authSyncSeqRef.current !== syncSeq) return;
        const msg = error instanceof Error ? error.message : String(error);
        if (
          msg.toLowerCase().includes('permission') ||
          msg.toLowerCase().includes('insufficient')
        ) {
          try {
            handleFirestoreError(error, OperationType.GET, savePath);
          } catch {
            // Structured error already logged; keep local progress safe
          }
        }
        // Retry automatically when browser reconnects online
        if (typeof window !== 'undefined') {
          const retryOnOnline = () => {
            if (authSyncSeqRef.current === syncSeq && auth.currentUser?.uid === user.uid) {
              void runCloudSyncForUser(user, syncSeq);
            }
          };
          window.addEventListener('online', retryOnOnline, { once: true });
          onlineRetryCleanup = () => window.removeEventListener('online', retryOnOnline);
        }
      }

      if (!cloudSaveSynced || authSyncSeqRef.current !== syncSeq) {
        return;
      }

      // Mark hydrated BEFORE leaderboard sync so cloud progress saving is immediately active
      cloudHydratedUidRef.current = user.uid;
      if (cloudSyncDirtyRef.current) {
        await writePlayerSaveToCloudRef.current(user.uid, userIsAdmin);
        if (authSyncSeqRef.current !== syncSeq) return;
      }

      // Ensure public leaderboard entry exists and reflects resolved progress
      try {
        const lbSnap = await getDoc(lbRef);
        if (authSyncSeqRef.current !== syncSeq) return;
        if (lbSnap.exists()) {
          leaderboardDocExistsRef.current = true;
          const lbData = lbSnap.data();
          if (typeof lbData.clanId === 'string' && lbData.clanId.trim()) {
            setMyClanId(lbData.clanId.trim());
          } else {
            setMyClanId(null);
          }
        } else {
          leaderboardDocExistsRef.current = false;
          setMyClanId(null);
        }
        await writeLeaderboardToCloudRef.current(user.uid, userIsAdmin, resolvedSnapshot);
      } catch {
        // Non-fatal leaderboard read failure; save remains hydrated and intact
      }
    };

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      const syncSeq = ++authSyncSeqRef.current;
      if (onlineRetryCleanup) {
        onlineRetryCleanup();
        onlineRetryCleanup = null;
      }

      // Always clear any lingering Google Sign-In loading state when auth resolves
      setAuthLoading(false);

      if (!user) {
        setFirebaseUser(null);
        setGoogleSignedIn(false);
        cloudDocExistsRef.current = false;
        leaderboardDocExistsRef.current = false;
        cloudHydratedUidRef.current = null;
        setIncomingFriendRequests([]);
        setOutgoingFriendRequests([]);
        setMyClanId(null);
        setMyClan(null);
        setMyClanMembers([]);
        return;
      }

      setFirebaseUser(user);
      setGoogleSignedIn(true);
      setAuthError('');

      await runCloudSyncForUser(user, syncSeq);
    });

    return () => {
      authSyncSeqRef.current += 1;
      if (onlineRetryCleanup) {
        onlineRetryCleanup();
      }
      unsubscribe();
    };
  }, []);

  // Debounced cloud auto-save whenever player progress changes while signed in
  useEffect(() => {
    if (!firebaseUser || cloudHydratedUidRef.current !== firebaseUser.uid) {
      return;
    }
    if (!cloudSyncDirtyRef.current) {
      return;
    }
    const uid = firebaseUser.uid;
    const allowAdmin = Boolean(
      firebaseUser.emailVerified &&
        firebaseUser.email?.toLowerCase() === ADMIN_EMAIL
    );
    const timeoutId = window.setTimeout(async () => {
      if (!cloudSyncDirtyRef.current) return;
      const ok = await writePlayerSaveToCloudRef.current(uid, allowAdmin);
      if (ok) {
        await writeLeaderboardToCloudRef.current(uid, allowAdmin);
      }
    }, 700);

    return () => window.clearTimeout(timeoutId);
  }, [firebaseUser, buildLocalSyncSnapshot, buildLeaderboardPayload]);

  // Live Top-50 Google-authenticated leaderboard listener (active in Leaderboard & Friends)
  useEffect(() => {
    if (
      mode !== 'playing' ||
      (activePanel !== 'leaderboard' && activePanel !== 'friends')
    ) {
      return;
    }

    if (firebaseUser && cloudHydratedUidRef.current === firebaseUser.uid) {
      const uid = firebaseUser.uid;
      const allowAdmin = Boolean(
        firebaseUser.emailVerified &&
          firebaseUser.email?.toLowerCase() === ADMIN_EMAIL
      );
      const lbRef = doc(db, 'leaderboard', uid);
      const lbPath = `leaderboard/${uid}`;
      if (leaderboardDocExistsRef.current) {
        const lbPayload = buildLeaderboardPayloadRef.current(
          uid,
          false,
          allowAdmin
        );
        delete lbPayload.ownerUid;
        updateDoc(lbRef, lbPayload).catch((err) => {
          const msg = err instanceof Error ? err.message : String(err);
          if (
            msg.toLowerCase().includes('permission') ||
            msg.toLowerCase().includes('insufficient')
          ) {
            handleFirestoreError(err, OperationType.UPDATE, lbPath);
          }
        });
      }
    }

    setLeaderboardLoading(true);
    const orderField =
      activePanel === 'leaderboard'
        ? leaderboardTab === 'time'
          ? 'timeSeconds'
          : leaderboardTab === 'money'
            ? 'money'
            : 'catches'
        : 'catches';
    const lbQuery = query(
      collection(db, 'leaderboard'),
      where(orderField, '>=', 0),
      orderBy(orderField, 'desc'),
      limit(50)
    );
    const unsubscribe = onSnapshot(
      lbQuery,
      (snapshot) => {
        const rows: CloudLeaderboardEntry[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            ownerUid: String(data.ownerUid || d.id),
            username: String(data.username || 'Angler'),
            avatar: String(data.avatar || '🐟'),
            catches: Number(data.catches) || 0,
            money: Number(data.money) || 0,
            timeSeconds: Number(data.timeSeconds) || 0,
            isAdmin: Boolean(data.isAdmin),
            hasOgTitle: Boolean(data.hasOgTitle),
            bestFishId:
              typeof data.bestFishId === 'number' ? data.bestFishId : undefined,
            discoveredCount:
              typeof data.discoveredCount === 'number'
                ? data.discoveredCount
                : undefined,
            masteredCount:
              typeof data.masteredCount === 'number'
                ? data.masteredCount
                : undefined,
            underworldUnlocked:
              typeof data.underworldUnlocked === 'boolean'
                ? data.underworldUnlocked
                : undefined,
            equippedCosmetics: Array.isArray(data.equippedCosmetics)
              ? sanitizeEquippedCosmetics(data.equippedCosmetics)
              : undefined,
            clanId: typeof data.clanId === 'string' ? data.clanId : null,
            clanName: typeof data.clanName === 'string' ? data.clanName : undefined,
            clanIconId: typeof data.clanIconId === 'string' ? data.clanIconId : undefined,
          };
        });
        setLeaderboardEntries(rows);
        setLeaderboardLoading(false);
      },
      (error) => {
        setLeaderboardLoading(false);
        const msg = error instanceof Error ? error.message : String(error);
        if (
          msg.toLowerCase().includes('permission') ||
          msg.toLowerCase().includes('insufficient')
        ) {
          handleFirestoreError(error, OperationType.LIST, 'leaderboard');
        }
        console.error('Error cargando clasificación:', error);
      }
    );

    return () => unsubscribe();
  }, [mode, activePanel, leaderboardTab, firebaseUser]);

  // Real-time Friend Requests & Mutual Friends Listeners (Google-authenticated users only)
  useEffect(() => {
    if (!firebaseUser) return;
    const uid = firebaseUser.uid;

    const toMillisSafe = (val: unknown): number => {
      if (typeof val === 'number' && Number.isFinite(val)) return val;
      if (
        val &&
        typeof val === 'object' &&
        'toMillis' in val &&
        typeof (val as { toMillis?: () => number }).toMillis === 'function'
      ) {
        return (val as { toMillis: () => number }).toMillis();
      }
      return 0;
    };

    const incomingQ = query(
      collection(db, 'friendRequests'),
      where('toUid', '==', uid),
      limit(50)
    );
    const outgoingQ = query(
      collection(db, 'friendRequests'),
      where('fromUid', '==', uid),
      limit(50)
    );
    const friendsColQ = query(
      collection(db, 'userFriends', uid, 'friends'),
      limit(100)
    );

    const unsubIncoming = onSnapshot(
      incomingQ,
      (snap) => {
        const list: FriendRequestRecord[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            fromUid: String(data.fromUid || ''),
            fromUsername: String(data.fromUsername || 'Angler'),
            fromAvatar: String(data.fromAvatar || '🎣'),
            toUid: String(data.toUid || uid),
            toUsername: String(data.toUsername || username),
            toAvatar: String(data.toAvatar || avatar),
            status: (data.status as FriendRequestRecord['status']) || 'pending',
            createdAtMs: toMillisSafe(data.createdAt),
            updatedAtMs: toMillisSafe(data.updatedAt),
          };
        });
        setIncomingFriendRequests(list);
      },
      (err) => {
        console.error('Error cargando solicitudes entrantes:', err);
      }
    );

    const unsubOutgoing = onSnapshot(
      outgoingQ,
      (snap) => {
        const list: FriendRequestRecord[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            fromUid: String(data.fromUid || uid),
            fromUsername: String(data.fromUsername || username),
            fromAvatar: String(data.fromAvatar || avatar),
            toUid: String(data.toUid || ''),
            toUsername: String(data.toUsername || 'Angler'),
            toAvatar: String(data.toAvatar || '🎣'),
            status: (data.status as FriendRequestRecord['status']) || 'pending',
            createdAtMs: toMillisSafe(data.createdAt),
            updatedAtMs: toMillisSafe(data.updatedAt),
          };
        });
        setOutgoingFriendRequests(list);
      },
      (err) => {
        console.error('Error cargando solicitudes salientes:', err);
      }
    );

    let active = true;
    const unsubFriends = onSnapshot(
      friendsColQ,
      async (snap) => {
        const friendDocs = snap.docs.map((d) => ({
          friendUid: d.id,
          data: d.data(),
        }));
        try {
          const hydrated = await Promise.all(
            friendDocs.map(async ({ friendUid, data }) => {
              let lbData: Record<string, unknown> | null = null;
              try {
                const lbSnap = await getDoc(doc(db, 'leaderboard', friendUid));
                if (lbSnap.exists()) {
                  lbData = lbSnap.data() as Record<string, unknown>;
                }
              } catch {
                // fallback to friend edge metadata
              }
              return {
                ownerUid: friendUid,
                username: String(lbData?.username || data.username || 'Angler'),
                avatar: String(lbData?.avatar || data.avatar || '🎣'),
                catches: Number(lbData?.catches) || 0,
                money: Number(lbData?.money) || 0,
                timeSeconds: Number(lbData?.timeSeconds) || 0,
                bestFishId:
                  typeof lbData?.bestFishId === 'number'
                    ? lbData.bestFishId
                    : undefined,
                discoveredCount:
                  typeof lbData?.discoveredCount === 'number'
                    ? lbData.discoveredCount
                    : undefined,
                masteredCount:
                  typeof lbData?.masteredCount === 'number'
                    ? lbData.masteredCount
                    : undefined,
                underworldUnlocked:
                  typeof lbData?.underworldUnlocked === 'boolean'
                    ? lbData.underworldUnlocked
                    : undefined,
                equippedCosmetics: Array.isArray(lbData?.equippedCosmetics)
                  ? sanitizeEquippedCosmetics(lbData.equippedCosmetics)
                  : [],
                clanId:
                  typeof lbData?.clanId === 'string' ? lbData.clanId : null,
                clanName:
                  typeof lbData?.clanName === 'string'
                    ? lbData.clanName
                    : undefined,
                clanIconId:
                  typeof lbData?.clanIconId === 'string'
                    ? lbData.clanIconId
                    : undefined,
              } as FriendEntry;
            })
          );
          if (!active) return;
          setFriends((prev) => {
            const favMap = new Map<string, boolean>();
            for (const f of prev) {
              if (f.ownerUid && f.isFavorite) favMap.set(f.ownerUid, true);
              else if (f.isFavorite)
                favMap.set(normalizeUsernameKey(f.username), true);
            }
            return hydrated.map((item) => ({
              ...item,
              isFavorite:
                (item.ownerUid && favMap.get(item.ownerUid)) ||
                favMap.get(normalizeUsernameKey(item.username)) ||
                false,
            }));
          });
        } catch (err) {
          console.error('Error hidratando amigos:', err);
        }
      },
      (err) => {
        console.error('Error cargando lista de amigos:', err);
      }
    );

    return () => {
      active = false;
      unsubIncoming();
      unsubOutgoing();
      unsubFriends();
    };
  }, [firebaseUser]);

  // Keep caller's clan membership synced from leaderboard doc, and listen to own clan + members
  useEffect(() => {
    if (!firebaseUser) return;
    const unsubSelfLb = onSnapshot(
      doc(db, 'leaderboard', firebaseUser.uid),
      (snap) => {
        if (!snap.exists()) return;
        const cId = snap.data().clanId;
        setMyClanId(typeof cId === 'string' && cId.trim() ? cId.trim() : null);
      },
      () => {}
    );
    return () => unsubSelfLb();
  }, [firebaseUser]);

  useEffect(() => {
    if (!firebaseUser || !myClanId) {
      setMyClan(null);
      setMyClanMembers([]);
      return;
    }

    const toMillisSafe = (val: unknown): number => {
      if (typeof val === 'number' && Number.isFinite(val)) return val;
      if (
        val &&
        typeof val === 'object' &&
        'toMillis' in val &&
        typeof (val as { toMillis?: () => number }).toMillis === 'function'
      ) {
        return (val as { toMillis: () => number }).toMillis();
      }
      return 0;
    };

    const unsubClan = onSnapshot(
      doc(db, 'clans', myClanId),
      (snap) => {
        if (!snap.exists()) {
          setMyClan(null);
          setMyClanMembers([]);
          setMyClanId(null);
          return;
        }
        const d = snap.data();
        setMyClan({
          id: snap.id,
          name: String(d.name || 'Clan'),
          nameLower: String(d.nameLower || ''),
          description: String(d.description || ''),
          iconId: String(d.iconId || 'gold_1'),
          presidentUid: String(d.presidentUid || ''),
          presidentUsername: String(d.presidentUsername || 'President'),
          memberCount: Number(d.memberCount) || 1,
          totalCatches: Number(d.totalCatches) || 0,
          createdAtMs: toMillisSafe(d.createdAt),
          updatedAtMs: toMillisSafe(d.updatedAt),
        });
      },
      (err) => {
        console.error('Error cargando clan actual:', err);
      }
    );

    const membersQ = query(
      collection(db, 'clans', myClanId, 'members'),
      limit(MAX_CLAN_MEMBERS)
    );
    const unsubMembers = onSnapshot(
      membersQ,
      (snap) => {
        const list: ClanMemberRecord[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            ownerUid: String(data.ownerUid || d.id),
            clanId: String(data.clanId || myClanId),
            username: String(data.username || 'Angler'),
            avatar: String(data.avatar || '🎣'),
            role:
              data.role === 'president' ||
              data.role === 'vice_president' ||
              data.role === 'member'
                ? data.role
                : 'member',
            catches: Math.max(0, Number(data.catches) || 0),
            hasOgTitle: Boolean(data.hasOgTitle),
            joinedAtMs: toMillisSafe(data.joinedAt),
            updatedAtMs: toMillisSafe(data.updatedAt),
          };
        });
        setMyClanMembers(list);
      },
      (err) => {
        console.error('Error cargando miembros del clan:', err);
      }
    );

    return () => {
      unsubClan();
      unsubMembers();
    };
  }, [firebaseUser, myClanId]);

  // Live Top-50 Clans Ranking listener (active in Clans Hub or Leaderboard Clans tab)
  useEffect(() => {
    if (
      mode !== 'playing' ||
      (activePanel !== 'clans' &&
        !(activePanel === 'leaderboard' && leaderboardTab === 'clans'))
    ) {
      return;
    }

    const clansQ = query(
      collection(db, 'clans'),
      orderBy('totalCatches', 'desc'),
      limit(50)
    );
    const unsubClans = onSnapshot(
      clansQ,
      (snap) => {
        const list: ClanRecord[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            name: String(data.name || 'Clan'),
            nameLower: String(data.nameLower || ''),
            description: String(data.description || ''),
            iconId: String(data.iconId || 'gold_1'),
            presidentUid: String(data.presidentUid || ''),
            presidentUsername: String(data.presidentUsername || 'President'),
            memberCount: Number(data.memberCount) || 1,
            totalCatches: Math.max(0, Number(data.totalCatches) || 0),
            createdAtMs: 0,
            updatedAtMs: 0,
          };
        });
        setTopClans(sortClansByTotalCatches(list));
      },
      (err) => {
        console.error('Error cargando Top Clanes:', err);
      }
    );
    return () => unsubClans();
  }, [mode, activePanel, leaderboardTab]);

  // Keep player's clan member fish catches & clan totalCatches accurately synced
  useEffect(() => {
    if (!firebaseUser || !myClanId || !myClan) return;
    const uid = firebaseUser.uid;
    const myMember = myClanMembers.find((m) => m.ownerUid === uid);
    if (!myMember) return;

    const cleanCatches = Math.max(0, Math.round(fishCount));
    const cleanName = (username || 'Angler').trim().slice(0, 32) || 'Angler';
    const cleanAvatar = (avatar || '🐟').trim().slice(0, 32) || '🐟';
    const expectedTotal = calculateClanTotalCatches(
      myClanMembers.map((m) =>
        m.ownerUid === uid ? { ...m, catches: cleanCatches } : m
      )
    );

    const memberChanged =
      myMember.catches !== cleanCatches ||
      myMember.username !== cleanName ||
      myMember.avatar !== cleanAvatar ||
      Boolean(myMember.hasOgTitle) !== Boolean(hasOgTitle);
    const clanTotalDiffers =
      expectedTotal !== myClan.totalCatches ||
      (myClanMembers.length > 0 && myClan.memberCount !== myClanMembers.length);

    if (!memberChanged && !clanTotalDiffers) return;

    const timer = window.setTimeout(async () => {
      try {
        await runTransaction(db, async (tx) => {
          const clanRef = doc(db, 'clans', myClanId);
          const memRef = doc(db, 'clans', myClanId, 'members', uid);
          const [clanSnap, memSnap] = await Promise.all([
            tx.get(clanRef),
            tx.get(memRef),
          ]);
          if (!clanSnap.exists() || !memSnap.exists()) return;
          if (memberChanged) {
            tx.update(memRef, {
              username: cleanName,
              avatar: cleanAvatar,
              catches: cleanCatches,
              hasOgTitle: Boolean(hasOgTitle),
              updatedAt: serverTimestamp(),
            });
          }
          if (clanTotalDiffers || memberChanged) {
            tx.update(clanRef, {
              totalCatches: expectedTotal,
              memberCount: Math.max(1, Math.min(MAX_CLAN_MEMBERS, myClanMembers.length || 1)),
              ...(myMember.role === 'president'
                ? { presidentUsername: cleanName }
                : {}),
              updatedAt: serverTimestamp(),
            });
          }
        });
      } catch (err) {
        console.error('Error sincronizando capturas del clan:', err);
      }
    }, 1500);

    return () => window.clearTimeout(timer);
  }, [
    firebaseUser,
    myClanId,
    myClan,
    myClanMembers,
    fishCount,
    username,
    avatar,
    hasOgTitle,
  ]);

  const handleSendFriendRequest = useCallback(
    async (rawName: string) => {
      setFriendActionError(null);
      setFriendActionSuccess(null);

      if (!firebaseUser || !googleSignedIn) {
        setFriendActionError(
          lang === 'en'
            ? 'Sign in with Google to add friends.'
            : 'Inicia sesión con Google para añadir amigos.'
        );
        return;
      }

      const nameCheck = validateFriendUsername(rawName);
      if (!nameCheck.valid) {
        setFriendActionError(
          nameCheck.error ||
            (lang === 'en' ? 'Invalid player name.' : 'Nombre de jugador no válido.')
        );
        return;
      }

      const cleanName = nameCheck.cleanName;
      const key = normalizeUsernameKey(cleanName);
      setIsSubmittingFriendRequest(true);
      try {
        // Real database lookup ONLY: check usernameLower first, then exact username for legacy entries
        const lowerSnap = await getDocs(
          query(
            collection(db, 'leaderboard'),
            where('usernameLower', '==', key),
            limit(5)
          )
        );
        let foundDoc = lowerSnap.docs[0] ?? null;
        if (!foundDoc) {
          const exactSnap = await getDocs(
            query(
              collection(db, 'leaderboard'),
              where('username', '==', cleanName),
              limit(5)
            )
          );
          foundDoc = exactSnap.docs[0] ?? null;
        }

        const targetPlayer = foundDoc
          ? {
              ownerUid: String(foundDoc.data().ownerUid || foundDoc.id),
              username: String(foundDoc.data().username || cleanName),
              avatar: String(foundDoc.data().avatar || '🎣'),
            }
          : null;

        const attempt = validateFriendRequestAttempt({
          isGoogleSignedIn: Boolean(firebaseUser && googleSignedIn),
          currentUid: firebaseUser.uid,
          targetPlayer,
          friends,
          outgoingRequests: outgoingFriendRequests,
          incomingRequests: incomingFriendRequests,
          lang,
        });

        if (!attempt.ok || !targetPlayer) {
          setFriendActionError(
            attempt.error ||
              (lang === 'en'
                ? 'That player does not exist in Infinite Catch.'
                : 'Ese jugador no existe en Infinite Catch.')
          );
          return;
        }

        if (attempt.autoAcceptRequestId) {
          const inc = incomingFriendRequests.find(
            (r) => r.id === attempt.autoAcceptRequestId
          );
          if (inc) {
            const batch = writeBatch(db);
            batch.set(doc(db, 'userFriends', firebaseUser.uid, 'friends', inc.fromUid), {
              ownerUid: inc.fromUid,
              username: inc.fromUsername,
              avatar: inc.fromAvatar,
              createdAt: serverTimestamp(),
            });
            batch.set(doc(db, 'userFriends', inc.fromUid, 'friends', firebaseUser.uid), {
              ownerUid: firebaseUser.uid,
              username: (username || 'Angler').trim().slice(0, 32) || 'Angler',
              avatar: (avatar || '🐟').trim().slice(0, 32) || '🐟',
              createdAt: serverTimestamp(),
            });
            batch.update(doc(db, 'friendRequests', inc.id), {
              status: 'accepted',
              toUsername: (username || 'Angler').trim().slice(0, 32) || 'Angler',
              toAvatar: (avatar || '🐟').trim().slice(0, 32) || '🐟',
              updatedAt: serverTimestamp(),
            });
            await batch.commit();
            sound.playCelebration();
            setFriendActionSuccess(
              lang === 'en'
                ? `${inc.fromUsername} had already requested you — you are now friends!`
                : `¡${inc.fromUsername} ya te había enviado solicitud — ya sois amigos!`
            );
            return;
          }
        }

        const reqId = `${firebaseUser.uid}_${targetPlayer.ownerUid}`;
        const reqRef = doc(db, 'friendRequests', reqId);
        const existingReq = await getDoc(reqRef);
        const myCleanName = (username || 'Angler').trim().slice(0, 32) || 'Angler';
        const myCleanAvatar = (avatar || '🐟').trim().slice(0, 32) || '🐟';

        if (existingReq.exists()) {
          await updateDoc(reqRef, {
            fromUsername: myCleanName,
            fromAvatar: myCleanAvatar,
            toUsername: targetPlayer.username,
            toAvatar: targetPlayer.avatar,
            status: 'pending',
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(reqRef, {
            fromUid: firebaseUser.uid,
            fromUsername: myCleanName,
            fromAvatar: myCleanAvatar,
            toUid: targetPlayer.ownerUid,
            toUsername: targetPlayer.username,
            toAvatar: targetPlayer.avatar,
            status: 'pending',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        sound.playClick();
        setFriendActionSuccess(
          lang === 'en'
            ? `Friend request sent to ${targetPlayer.username}.`
            : `Solicitud de amistad enviada a ${targetPlayer.username}.`
        );
      } catch (error) {
        console.error('Error enviando solicitud de amistad:', error);
        setFriendActionError(
          lang === 'en'
            ? 'Could not verify player or send request. Please try again.'
            : 'No se pudo comprobar el jugador ni enviar la solicitud. Inténtalo de nuevo.'
        );
      } finally {
        setIsSubmittingFriendRequest(false);
      }
    },
    [
      firebaseUser,
      googleSignedIn,
      lang,
      friends,
      outgoingFriendRequests,
      incomingFriendRequests,
      username,
      avatar,
    ]
  );

  const handleAcceptFriendRequest = useCallback(
    async (req: FriendRequestRecord) => {
      if (!firebaseUser) return;
      setFriendActionError(null);
      setFriendActionSuccess(null);
      try {
        const myCleanName = (username || 'Angler').trim().slice(0, 32) || 'Angler';
        const myCleanAvatar = (avatar || '🐟').trim().slice(0, 32) || '🐟';
        const batch = writeBatch(db);
        batch.set(doc(db, 'userFriends', firebaseUser.uid, 'friends', req.fromUid), {
          ownerUid: req.fromUid,
          username: req.fromUsername,
          avatar: req.fromAvatar,
          createdAt: serverTimestamp(),
        });
        batch.set(doc(db, 'userFriends', req.fromUid, 'friends', firebaseUser.uid), {
          ownerUid: firebaseUser.uid,
          username: myCleanName,
          avatar: myCleanAvatar,
          createdAt: serverTimestamp(),
        });
        batch.update(doc(db, 'friendRequests', req.id), {
          status: 'accepted',
          toUsername: myCleanName,
          toAvatar: myCleanAvatar,
          updatedAt: serverTimestamp(),
        });
        await batch.commit();
        sound.playCelebration();
        setFriendActionSuccess(
          lang === 'en'
            ? `You are now friends with ${req.fromUsername}!`
            : `¡Ahora eres amigo de ${req.fromUsername}!`
        );
      } catch (error) {
        console.error('Error aceptando solicitud:', error);
        setFriendActionError(
          lang === 'en'
            ? 'Could not accept friend request.'
            : 'No se pudo aceptar la solicitud de amistad.'
        );
      }
    },
    [firebaseUser, username, avatar, lang]
  );

  const handleRejectFriendRequest = useCallback(
    async (req: FriendRequestRecord) => {
      if (!firebaseUser) return;
      setFriendActionError(null);
      try {
        await updateDoc(doc(db, 'friendRequests', req.id), {
          status: 'rejected',
          updatedAt: serverTimestamp(),
        });
        sound.playClick();
      } catch (error) {
        console.error('Error rechazando solicitud:', error);
        setFriendActionError(
          lang === 'en'
            ? 'Could not reject friend request.'
            : 'No se pudo rechazar la solicitud.'
        );
      }
    },
    [firebaseUser, lang]
  );

  const handleCancelOutgoingRequest = useCallback(
    async (req: FriendRequestRecord) => {
      if (!firebaseUser) return;
      try {
        await deleteDoc(doc(db, 'friendRequests', req.id));
        sound.playClick();
      } catch (error) {
        console.error('Error cancelando solicitud:', error);
      }
    },
    [firebaseUser]
  );

  const handleToggleFavoriteFriend = useCallback((friend: FriendEntry) => {
    sound.playClick();
    setFriends((prev) =>
      prev.map((f) =>
        (f.ownerUid && friend.ownerUid && f.ownerUid === friend.ownerUid) ||
        normalizeUsernameKey(f.username) === normalizeUsernameKey(friend.username)
          ? { ...f, isFavorite: !f.isFavorite }
          : f
      )
    );
  }, []);

  const handleRemoveFriend = useCallback(
    async (friend: FriendEntry) => {
      sound.playClick();
      if (firebaseUser && friend.ownerUid) {
        try {
          const batch = writeBatch(db);
          batch.delete(
            doc(db, 'userFriends', firebaseUser.uid, 'friends', friend.ownerUid)
          );
          batch.delete(
            doc(db, 'userFriends', friend.ownerUid, 'friends', firebaseUser.uid)
          );
          batch.delete(
            doc(db, 'friendRequests', `${firebaseUser.uid}_${friend.ownerUid}`)
          );
          batch.delete(
            doc(db, 'friendRequests', `${friend.ownerUid}_${firebaseUser.uid}`)
          );
          await batch.commit();
        } catch (err) {
          console.error('Error eliminando amigo:', err);
        }
      }
      setFriends((prev) =>
        prev.filter(
          (f) =>
            !(
              (f.ownerUid && friend.ownerUid && f.ownerUid === friend.ownerUid) ||
              normalizeUsernameKey(f.username) ===
                normalizeUsernameKey(friend.username)
            )
        )
      );
    },
    [firebaseUser]
  );

  const handleCreateClan = useCallback(
    async (params: {
      name: string;
      description: string;
      iconId: string;
    }): Promise<boolean> => {
      setClanActionError(null);
      setClanActionSuccess(null);
      if (!firebaseUser || !googleSignedIn) {
        setClanActionError(
          lang === 'en'
            ? 'Sign in with Google to create a clan.'
            : 'Inicia sesión con Google para crear un clan.'
        );
        return false;
      }
      if (myClanId) {
        setClanActionError(
          lang === 'en'
            ? 'Leave your current clan before creating another one.'
            : 'Sal de tu clan actual antes de crear otro.'
        );
        return false;
      }
      const nameCheck = validateClanName(params.name, lang);
      if (!nameCheck.valid) {
        setClanActionError(nameCheck.error || 'Invalid clan name');
        return false;
      }
      const descCheck = validateClanDescription(params.description, lang);
      if (!descCheck.valid) {
        setClanActionError(descCheck.error || 'Invalid description');
        return false;
      }

      setIsSubmittingClanAction(true);
      try {
        const dupSnap = await getDocs(
          query(
            collection(db, 'clans'),
            where('nameLower', '==', nameCheck.nameLower),
            limit(3)
          )
        );
        if (!dupSnap.empty) {
          setClanActionError(
            lang === 'en'
              ? 'A clan with that name already exists.'
              : 'Ya existe un clan con ese nombre.'
          );
          return false;
        }

        const clanRef = doc(collection(db, 'clans'));
        const clanId = clanRef.id;
        const myCleanName = (username || 'Angler').trim().slice(0, 32) || 'Angler';
        const myCleanAvatar = (avatar || '🐟').trim().slice(0, 32) || '🐟';
        const cleanCatches = Math.max(0, Math.round(fishCount));

        const batch = writeBatch(db);
        batch.set(clanRef, {
          name: nameCheck.cleanName,
          nameLower: nameCheck.nameLower,
          description: descCheck.cleanDescription,
          iconId: params.iconId,
          presidentUid: firebaseUser.uid,
          presidentUsername: myCleanName,
          memberCount: 1,
          totalCatches: cleanCatches,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        batch.set(doc(db, 'clans', clanId, 'members', firebaseUser.uid), {
          ownerUid: firebaseUser.uid,
          clanId,
          username: myCleanName,
          avatar: myCleanAvatar,
          role: 'president',
          catches: cleanCatches,
          hasOgTitle: Boolean(hasOgTitle),
          joinedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        batch.update(doc(db, 'leaderboard', firebaseUser.uid), {
          clanId,
          clanName: nameCheck.cleanName,
          clanIconId: params.iconId,
          updatedAt: serverTimestamp(),
        });
        await batch.commit();

        setMyClanId(clanId);
        sound.playCelebration();
        setClanActionSuccess(
          lang === 'en'
            ? `Clan "${nameCheck.cleanName}" created!`
            : `¡Clan "${nameCheck.cleanName}" creado con éxito!`
        );
        return true;
      } catch (error) {
        console.error('Error creando clan:', error);
        setClanActionError(
          lang === 'en' ? 'Could not create clan.' : 'No se pudo crear el clan.'
        );
        return false;
      } finally {
        setIsSubmittingClanAction(false);
      }
    },
    [firebaseUser, googleSignedIn, lang, myClanId, username, avatar, fishCount, hasOgTitle]
  );

  const handleUpdateClanInfo = useCallback(
    async (params: {
      clanId: string;
      name: string;
      description: string;
      iconId: string;
    }): Promise<boolean> => {
      setClanActionError(null);
      setClanActionSuccess(null);
      if (!firebaseUser || !myClan) return false;
      const myRole =
        myClanMembers.find((m) => m.ownerUid === firebaseUser.uid)?.role ?? null;
      if (!canEditClanInfo(myRole)) {
        setClanActionError(
          lang === 'en'
            ? 'Only President or Vice Presidents can edit clan info.'
            : 'Solo el Presidente o los Vicepresidentes pueden editar el clan.'
        );
        return false;
      }
      const nameCheck = validateClanName(params.name, lang);
      if (!nameCheck.valid) {
        setClanActionError(nameCheck.error || 'Invalid clan name');
        return false;
      }
      const descCheck = validateClanDescription(params.description, lang);
      if (!descCheck.valid) {
        setClanActionError(descCheck.error || 'Invalid description');
        return false;
      }

      setIsSubmittingClanAction(true);
      try {
        if (nameCheck.nameLower !== myClan.nameLower) {
          const dupSnap = await getDocs(
            query(
              collection(db, 'clans'),
              where('nameLower', '==', nameCheck.nameLower),
              limit(3)
            )
          );
          if (dupSnap.docs.some((d) => d.id !== params.clanId)) {
            setClanActionError(
              lang === 'en'
                ? 'A clan with that name already exists.'
                : 'Ya existe un clan con ese nombre.'
            );
            return false;
          }
        }
        const batch = writeBatch(db);
        batch.update(doc(db, 'clans', params.clanId), {
          name: nameCheck.cleanName,
          nameLower: nameCheck.nameLower,
          description: descCheck.cleanDescription,
          iconId: params.iconId,
          updatedAt: serverTimestamp(),
        });
        batch.update(doc(db, 'leaderboard', firebaseUser.uid), {
          clanId: params.clanId,
          clanName: nameCheck.cleanName,
          clanIconId: params.iconId,
          updatedAt: serverTimestamp(),
        });
        await batch.commit();
        sound.playClick();
        setClanActionSuccess(
          lang === 'en' ? 'Clan details updated!' : '¡Datos del clan actualizados!'
        );
        return true;
      } catch (error) {
        console.error('Error editando clan:', error);
        setClanActionError(
          lang === 'en' ? 'Could not update clan.' : 'No se pudo actualizar el clan.'
        );
        return false;
      } finally {
        setIsSubmittingClanAction(false);
      }
    },
    [firebaseUser, myClan, myClanMembers, lang]
  );

  const handleJoinClan = useCallback(
    async (clan: ClanRecord) => {
      setClanActionError(null);
      setClanActionSuccess(null);
      if (!firebaseUser || !googleSignedIn) return;
      if (!canJoinClan(clan, myClanId)) {
        setClanActionError(
          clan.memberCount >= MAX_CLAN_MEMBERS
            ? lang === 'en'
              ? 'This clan is already full (30/30).'
              : 'Este clan ya está lleno (30/30).'
            : lang === 'en'
              ? 'Leave your current clan first.'
              : 'Debes salir de tu clan actual primero.'
        );
        return;
      }

      setIsSubmittingClanAction(true);
      try {
        const myCleanName = (username || 'Angler').trim().slice(0, 32) || 'Angler';
        const myCleanAvatar = (avatar || '🐟').trim().slice(0, 32) || '🐟';
        const cleanCatches = Math.max(0, Math.round(fishCount));

        await runTransaction(db, async (tx) => {
          const clanRef = doc(db, 'clans', clan.id);
          const memRef = doc(db, 'clans', clan.id, 'members', firebaseUser.uid);
          const lbRef = doc(db, 'leaderboard', firebaseUser.uid);
          const [clanSnap, memSnap] = await Promise.all([
            tx.get(clanRef),
            tx.get(memRef),
          ]);
          if (!clanSnap.exists()) throw new Error('CLAN_MISSING');
          if (memSnap.exists()) throw new Error('ALREADY_MEMBER');
          const cData = clanSnap.data();
          const currentCount = Number(cData.memberCount) || 1;
          if (currentCount >= MAX_CLAN_MEMBERS) throw new Error('CLAN_FULL');

          tx.set(memRef, {
            ownerUid: firebaseUser.uid,
            clanId: clan.id,
            username: myCleanName,
            avatar: myCleanAvatar,
            role: 'member',
            catches: cleanCatches,
            hasOgTitle: Boolean(hasOgTitle),
            joinedAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          tx.update(clanRef, {
            memberCount: currentCount + 1,
            totalCatches: (Number(cData.totalCatches) || 0) + cleanCatches,
            updatedAt: serverTimestamp(),
          });
          tx.update(lbRef, {
            clanId: clan.id,
            clanName: String(cData.name || clan.name),
            clanIconId: String(cData.iconId || clan.iconId),
            updatedAt: serverTimestamp(),
          });
        });

        setMyClanId(clan.id);
        sound.playCelebration();
        setClanActionSuccess(
          lang === 'en'
            ? `Joined "${clan.name}"!`
            : `¡Te has unido a "${clan.name}"!`
        );
      } catch (error) {
        const code = error instanceof Error ? error.message : '';
        setClanActionError(
          code === 'CLAN_FULL'
            ? lang === 'en'
              ? 'This clan is full (30/30).'
              : 'Este clan ya alcanzó el límite de 30 miembros.'
            : lang === 'en'
              ? 'Could not join clan.'
              : 'No se pudo unir al clan.'
        );
      } finally {
        setIsSubmittingClanAction(false);
      }
    },
    [firebaseUser, googleSignedIn, myClanId, lang, username, avatar, fishCount, hasOgTitle]
  );

  const handleLeaveClan = useCallback(async () => {
    setClanActionError(null);
    setClanActionSuccess(null);
    if (!firebaseUser || !myClan) return;
    const myMember = myClanMembers.find((m) => m.ownerUid === firebaseUser.uid);
    const check = canLeaveClan(
      myMember?.role,
      myClanMembers.length || myClan.memberCount
    );
    if (!check.allowed) {
      setClanActionError(
        lang === 'en'
          ? 'Transfer Presidency to another member before leaving.'
          : 'Transfiere la Presidencia a otro miembro antes de salir.'
      );
      return;
    }

    setIsSubmittingClanAction(true);
    try {
      const clanRef = doc(db, 'clans', myClan.id);
      const memRef = doc(db, 'clans', myClan.id, 'members', firebaseUser.uid);
      const lbRef = doc(db, 'leaderboard', firebaseUser.uid);

      if (check.disbandsClan) {
        const batch = writeBatch(db);
        batch.delete(memRef);
        batch.delete(clanRef);
        batch.update(lbRef, {
          clanId: null,
          clanName: '',
          clanIconId: '',
          updatedAt: serverTimestamp(),
        });
        await batch.commit();
      } else {
        await runTransaction(db, async (tx) => {
          const clanSnap = await tx.get(clanRef);
          const memSnap = await tx.get(memRef);
          if (memSnap.exists()) tx.delete(memRef);
          if (clanSnap.exists()) {
            const cData = clanSnap.data();
            const removedCatches = memSnap.exists()
              ? Number(memSnap.data().catches) || 0
              : 0;
            tx.update(clanRef, {
              memberCount: Math.max(1, (Number(cData.memberCount) || 1) - 1),
              totalCatches: Math.max(
                0,
                (Number(cData.totalCatches) || 0) - removedCatches
              ),
              updatedAt: serverTimestamp(),
            });
          }
          tx.update(lbRef, {
            clanId: null,
            clanName: '',
            clanIconId: '',
            updatedAt: serverTimestamp(),
          });
        });
      }

      setMyClanId(null);
      setMyClan(null);
      setMyClanMembers([]);
      sound.playClick();
    } catch (error) {
      console.error('Error saliendo del clan:', error);
      setClanActionError(
        lang === 'en' ? 'Could not leave clan.' : 'No se pudo salir del clan.'
      );
    } finally {
      setIsSubmittingClanAction(false);
    }
  }, [firebaseUser, myClan, myClanMembers, lang]);

  const handleSetMemberRole = useCallback(
    async (
      member: ClanMemberRecord,
      newRole: 'vice_president' | 'member'
    ) => {
      setClanActionError(null);
      if (!firebaseUser || !myClan) return;
      const myRole =
        myClanMembers.find((m) => m.ownerUid === firebaseUser.uid)?.role ?? null;
      const allowed =
        newRole === 'vice_president'
          ? canPromoteToVicePresident(myRole, member.role)
          : canDemoteVicePresident(myRole, member.role);
      if (!allowed) return;

      setIsSubmittingClanAction(true);
      try {
        await updateDoc(doc(db, 'clans', myClan.id, 'members', member.ownerUid), {
          role: newRole,
          updatedAt: serverTimestamp(),
        });
        sound.playClick();
      } catch (error) {
        console.error('Error actualizando rol:', error);
        setClanActionError(
          lang === 'en' ? 'Could not update role.' : 'No se pudo actualizar el rol.'
        );
      } finally {
        setIsSubmittingClanAction(false);
      }
    },
    [firebaseUser, myClan, myClanMembers, lang]
  );

  const handleTransferPresidency = useCallback(
    async (member: ClanMemberRecord) => {
      setClanActionError(null);
      if (!firebaseUser || !myClan) return;
      const myRole =
        myClanMembers.find((m) => m.ownerUid === firebaseUser.uid)?.role ?? null;
      if (!canTransferPresidency(myRole, firebaseUser.uid, member.ownerUid)) return;

      setIsSubmittingClanAction(true);
      try {
        await runTransaction(db, async (tx) => {
          const clanRef = doc(db, 'clans', myClan.id);
          const targetRef = doc(db, 'clans', myClan.id, 'members', member.ownerUid);
          const selfRef = doc(db, 'clans', myClan.id, 'members', firebaseUser.uid);
          const [clanSnap, targetSnap, selfSnap] = await Promise.all([
            tx.get(clanRef),
            tx.get(targetRef),
            tx.get(selfRef),
          ]);
          if (!clanSnap.exists() || !targetSnap.exists() || !selfSnap.exists()) {
            throw new Error('MISSING_DOC');
          }
          tx.update(clanRef, {
            presidentUid: member.ownerUid,
            presidentUsername: member.username,
            updatedAt: serverTimestamp(),
          });
          tx.update(targetRef, {
            role: 'president',
            updatedAt: serverTimestamp(),
          });
          tx.update(selfRef, {
            role: 'vice_president',
            updatedAt: serverTimestamp(),
          });
        });
        sound.playCelebration();
        setClanActionSuccess(
          lang === 'en'
            ? `${member.username} is now the Clan President.`
            : `${member.username} es ahora el Presidente del Clan.`
        );
      } catch (error) {
        console.error('Error transfiriendo presidencia:', error);
        setClanActionError(
          lang === 'en'
            ? 'Could not transfer presidency.'
            : 'No se pudo transferir la presidencia.'
        );
      } finally {
        setIsSubmittingClanAction(false);
      }
    },
    [firebaseUser, myClan, myClanMembers, lang]
  );

  const handleKickMember = useCallback(
    async (member: ClanMemberRecord) => {
      setClanActionError(null);
      if (!firebaseUser || !myClan) return;
      const myRole =
        myClanMembers.find((m) => m.ownerUid === firebaseUser.uid)?.role ?? null;
      if (
        !canKickClanMember(myRole, firebaseUser.uid, member.role, member.ownerUid)
      ) {
        return;
      }

      setIsSubmittingClanAction(true);
      try {
        await runTransaction(db, async (tx) => {
          const clanRef = doc(db, 'clans', myClan.id);
          const memRef = doc(db, 'clans', myClan.id, 'members', member.ownerUid);
          const targetLbRef = doc(db, 'leaderboard', member.ownerUid);
          const [clanSnap, memSnap] = await Promise.all([
            tx.get(clanRef),
            tx.get(memRef),
          ]);
          if (!clanSnap.exists() || !memSnap.exists()) return;
          const cData = clanSnap.data();
          const removedCatches = Number(memSnap.data().catches) || 0;
          tx.delete(memRef);
          tx.update(clanRef, {
            memberCount: Math.max(1, (Number(cData.memberCount) || 1) - 1),
            totalCatches: Math.max(
              0,
              (Number(cData.totalCatches) || 0) - removedCatches
            ),
            updatedAt: serverTimestamp(),
          });
          tx.update(targetLbRef, {
            clanId: null,
            clanName: '',
            clanIconId: '',
            updatedAt: serverTimestamp(),
          });
        });
        sound.playClick();
      } catch (error) {
        console.error('Error expulsando miembro:', error);
        setClanActionError(
          lang === 'en' ? 'Could not kick member.' : 'No se pudo expulsar al miembro.'
        );
      } finally {
        setIsSubmittingClanAction(false);
      }
    },
    [firebaseUser, myClan, myClanMembers, lang]
  );

  // Global live listener for unlimited 20-day orange OG rod claims
  useEffect(() => {
    const ogRef = doc(db, 'globalEvents', 'ogRod');
    const unsubscribe = onSnapshot(
      ogRef,
      (snapshot) => {
        const count = snapshot.exists()
          ? Math.max(0, Number(snapshot.data().claimedCount) || 0)
          : 0;
        setOgClaims(count);
        try {
          localStorage.setItem(OG_CLAIMS_KEY, String(count));
        } catch {
          // ignore storage errors
        }
      },
      (error) => {
        const msg = error instanceof Error ? error.message : String(error);
        if (
          msg.toLowerCase().includes('permission') ||
          msg.toLowerCase().includes('insufficient')
        ) {
          handleFirestoreError(error, OperationType.GET, 'globalEvents/ogRod');
        }
      }
    );
    return () => unsubscribe();
  }, []);

  // Also restore verified OG claim receipt if user signed in
  useEffect(() => {
    if (!firebaseUser) return;
    let active = true;
    const claimRef = doc(db, 'globalEvents', 'ogRod', 'claims', firebaseUser.uid);
    getDoc(claimRef)
      .then((snap) => {
        if (!active || !snap.exists()) return;
        setHasOgTitle(true);
        setOwnedCosmetics((prev) => (prev.includes('rod_og') ? prev : [...prev, 'rod_og']));
      })
      .catch((error) => {
        const msg = error instanceof Error ? error.message : String(error);
        if (
          msg.toLowerCase().includes('permission') ||
          msg.toLowerCase().includes('insufficient')
        ) {
          handleFirestoreError(
            error,
            OperationType.GET,
            `globalEvents/ogRod/claims/${firebaseUser.uid}`
          );
        }
      });
    return () => {
      active = false;
    };
  }, [firebaseUser]);

  // Keep the 20-day OG rod offer countdown updated with monotonic + HTTP server clock sync
  useEffect(() => {
    let cancelled = false;
    const syncClock = async () => {
      const localCheck = observeOgOfferClock();
      if (!cancelled) {
        setOgClockState(localCheck);
      }
      const serverNow = await syncServerOgNowMs();
      if (cancelled || serverNow === null) return;
      const synced = observeOgOfferClock(serverNow);
      if (!cancelled) {
        setOgClockState(synced);
      }
    };

    void syncClock();

    const onVisibilityOrFocus = () => {
      if (document.visibilityState === 'hidden') return;
      void syncClock();
    };
    window.addEventListener('focus', onVisibilityOrFocus);
    document.addEventListener('visibilitychange', onVisibilityOrFocus);

    const intervalMs =
      activePanel === 'market' || marketStallModal === 'rods' ? 1000 : 30_000;
    const timer = window.setInterval(() => {
      const tick = observeOgOfferClock();
      setOgClockState(tick);
      if (!tick.active) {
        window.clearInterval(timer);
      }
    }, intervalMs);

    return () => {
      cancelled = true;
      window.removeEventListener('focus', onVisibilityOrFocus);
      document.removeEventListener('visibilitychange', onVisibilityOrFocus);
      window.clearInterval(timer);
    };
  }, [activePanel, marketStallModal, ogOfferActive]);

  const handleGoogleSignIn = useCallback(async () => {
    if (authLoading) return;
    sound.playClick();
    setAuthError('');
    setAuthLoading(true);
    try {
      // Flush local progress right before popup so nothing is lost during login
      flushLocalSaveRef.current(false);
      await signInWithGoogle();
    } catch (error) {
      setAuthError(formatGoogleAuthError(error, lang));
    } finally {
      setAuthLoading(false);
    }
  }, [authLoading, lang]);

  const handleClaimOgRod = useCallback(async () => {
    if (hasOgTitle || ogClaimLoading) return;
    const localSnapshot = observeOgOfferClock();
    setOgClockState(localSnapshot);
    if (
      !canClaimOgRod({
        effectiveNowMs: localSnapshot.effectiveNowMs,
        hasClaimed: hasOgTitle,
        expiredLocked: localSnapshot.expiredLocked,
      })
    ) {
      setOgClaimError(
        lang === 'en'
          ? 'The 20-day OG Rod offer has ended.'
          : 'La oferta de 20 días de la Caña OG ha finalizado.'
      );
      return;
    }

    setOgClaimError('');
    setOgClaimLoading(true);
    try {
      const serverNow = await syncServerOgNowMs();
      const verifiedSnapshot = observeOgOfferClock(serverNow);
      setOgClockState(verifiedSnapshot);
      if (
        !canClaimOgRod({
          effectiveNowMs: verifiedSnapshot.effectiveNowMs,
          hasClaimed: hasOgTitle,
          expiredLocked: verifiedSnapshot.expiredLocked,
        })
      ) {
        setOgClaimError(
          lang === 'en'
            ? 'The 20-day OG Rod offer has ended.'
            : 'La oferta de 20 días de la Caña OG ha finalizado.'
        );
        return;
      }

      if (!firebaseUser) {
        const nextCount = ogClaims + 1;
        setOgClaims(nextCount);
        try {
          localStorage.setItem(OG_CLAIMS_KEY, String(nextCount));
        } catch {
          // ignore storage errors
        }
        setHasOgTitle(true);
        setOwnedCosmetics((prev) =>
          prev.includes('rod_og') ? prev : [...prev, 'rod_og']
        );
        setEquippedCosmetics((prev) => [
          ...prev.filter((id) => getCosmeticEquipGroup(id) !== 'rod'),
          'rod_og',
        ]);
        sound.playCelebration();
        return;
      }

      const ogRef = doc(db, 'globalEvents', 'ogRod');
      const claimRef = doc(db, 'globalEvents', 'ogRod', 'claims', firebaseUser.uid);
      const result = await runTransaction(db, async (tx) => {
        const [ogSnap, claimSnap] = await Promise.all([
          tx.get(ogRef),
          tx.get(claimRef),
        ]);
        const currentCount = ogSnap.exists()
          ? Math.max(0, Number(ogSnap.data().claimedCount) || 0)
          : 0;
        if (claimSnap.exists()) {
          return { status: 'already_claimed' as const, count: currentCount };
        }
        const nextCount = currentCount + 1;
        tx.set(claimRef, {
          ownerUid: firebaseUser.uid,
          claimedAt: serverTimestamp(),
        });
        if (!ogSnap.exists()) {
          tx.set(ogRef, {
            claimedCount: 1,
            maxClaims: 0,
            updatedAt: serverTimestamp(),
          });
        } else {
          tx.update(ogRef, {
            claimedCount: nextCount,
            updatedAt: serverTimestamp(),
          });
        }
        return { status: 'claimed' as const, count: nextCount };
      });

      setOgClaims(result.count);
      try {
        localStorage.setItem(OG_CLAIMS_KEY, String(result.count));
      } catch {
        // ignore storage errors
      }

      setHasOgTitle(true);
      setOwnedCosmetics((prev) =>
        prev.includes('rod_og') ? prev : [...prev, 'rod_og']
      );
      setEquippedCosmetics((prev) => [
        ...prev.filter((id) => getCosmeticEquipGroup(id) !== 'rod'),
        'rod_og',
      ]);
      sound.playCelebration();
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      const lowerMsg = msg.toLowerCase();
      if (
        lowerMsg.includes('permission') ||
        lowerMsg.includes('insufficient') ||
        lowerMsg.includes('failed-precondition')
      ) {
        latchOgOfferExpired();
        setOgClockState({
          effectiveNowMs: OG_OFFER_END_MS,
          active: false,
          expiredLocked: true,
        });
        handleFirestoreError(error, OperationType.WRITE, 'globalEvents/ogRod');
        setOgClaimError(
          lang === 'en'
            ? 'The 20-day OG Rod offer has ended.'
            : 'La oferta de 20 días de la Caña OG ha finalizado.'
        );
      } else {
        setOgClaimError(
          lang === 'en'
            ? 'Could not verify the OG Rod claim. Check your connection and try again.'
            : 'No se pudo verificar el reclamo de la Caña OG. Revisa tu conexión e inténtalo de nuevo.'
        );
      }
    } finally {
      setOgClaimLoading(false);
    }
  }, [hasOgTitle, ogClaimLoading, firebaseUser, ogClaims, lang]);

  const handleGoogleSignOut = useCallback(async () => {
    sound.playClick();
    setAuthError('');
    setAuthLoading(true);
    try {
      await signOutFromGoogle();
    } catch {
      setAuthError(
        lang === 'en'
          ? 'Could not sign out from Google.'
          : 'No se pudo cerrar la sesión de Google.'
      );
    } finally {
      setAuthLoading(false);
    }
  }, [lang]);

  const travelToWorld = useCallback((targetWorld: 'river' | 'underworld' | 'sky') => {
    const isSkyLockedComingSoon = Boolean(true);
    if (isSkyLockedComingSoon && targetWorld === 'sky') {
      sound.playMiss();
      return;
    }
    setIsTransitioningWorld(true);
    setTransitioningWorldName(targetWorld);
    setPendingCatch(null);
    setActivePanel('none');
    setMarketStallModal('none');
    setIsInsideCabin3D(false);
    setCabinVisitTarget(null);
    sound.playTravel();
    setTimeout(() => {
      setWorld(targetWorld);
      if (targetWorld === 'underworld') {
        setHasVisitedUnderworld(true);
        setUnlockedIslands((prev) =>
          prev.includes('underworld_volcanic') ? prev : [...prev, 'underworld_volcanic']
        );
        setActiveIslandId('underworld_volcanic');
      } else if (targetWorld === 'sky') {
        setSkyUnlocked(true);
        setUnlockedIslands((prev) =>
          prev.includes('sky_sanctuary') ? prev : [...prev, 'sky_sanctuary']
        );
        setActiveIslandId('sky_sanctuary');
      } else {
        setActiveIslandId((prev) =>
          prev === 'underworld_volcanic' || prev === 'sky_sanctuary' ? 'earth_dock' : prev
        );
      }
      setScene('dock');
      setIndexTab(targetWorld);
    }, 450);
    setTimeout(() => {
      setIsTransitioningWorld(false);
      setTransitioningWorldName(null);
    }, 950);
  }, []);

  // Automatically unlock Forest Cabin once player has visited Underworld or has Underworld unlocked
  useEffect(() => {
    if ((world === 'underworld' || underworldUnlocked) && !hasVisitedUnderworld) {
      setHasVisitedUnderworld(true);
    }
    if (
      shouldUnlockForestCabin({
        alreadyUnlocked: cabinUnlocked,
        hasVisitedUnderworld,
        currentWorld: world,
        underworldUnlocked,
      }) &&
      !cabinUnlocked
    ) {
      setCabinUnlocked(true);
    }
  }, [world, hasVisitedUnderworld, cabinUnlocked, underworldUnlocked]);

  const flushLocalSaveRef = useRef<(bumpTimestamp?: boolean) => void>(() => {});
  flushLocalSaveRef.current = (bumpTimestamp = true) => {
    const nextTs = bumpTimestamp
      ? Date.now()
      : Math.max(lastUpdatedRef.current || 0, Date.now());
    if (bumpTimestamp) {
      lastUpdatedRef.current = nextTs;
    }
    const snapshot: SyncableSaveSnapshot = {
      ...buildLocalSyncSnapshotRef.current(),
      lastUpdated: bumpTimestamp ? nextTs : lastUpdatedRef.current,
    };
    persistSnapshotToLocalStorageRef.current(snapshot, googleSignedIn);
    if (bumpTimestamp) {
      if (firebaseUser && cloudHydratedUidRef.current === firebaseUser.uid) {
        cloudSyncDirtyRef.current = true;
      }
    }
  };

  // Immediate local persistence on EVERY meaningful state change (never overwrites localStorage on initial mount)
  useEffect(() => {
    if (!hasHydratedMountRef.current) {
      hasHydratedMountRef.current = true;
      return;
    }
    if (isApplyingCloudSyncRef.current) {
      isApplyingCloudSyncRef.current = false;
      flushLocalSaveRef.current(false);
      return;
    }
    flushLocalSaveRef.current(true);
  }, [
    coins,
    fishCount,
    totalCoinsEarned,
    totalXp,
    discoveredFish,
    maxFishWeights,
    inventory,
    ownedCosmetics,
    equippedCosmetics,
    googleSignedIn,
    username,
    avatar,
    friends,
    backpackCapacity,
    lastUsernameChangeAt,
    hasOgTitle,
    claimedIndexRewards,
    claimedLevelRewards,
    baitInventory,
    equippedBaitId,
    activeBaitCharges,
    luckBoostUntil,
    customLuckMultiplier,
    activeTimedLuckBoosts,
    underworldUnlocked,
    skyUnlocked,
    catchHistory,
    seenRarityTutorials,
    seenUnderworldIntro,
    seenUnderworldMarketIntro,
    hasVisitedUnderworld,
    cabinUnlocked,
    unlockedIslands,
    activeIslandId,
    world,
    ownedFurniture,
    cabinFurniturePlacements,
    cabinWallPlaques,
    lang,
    graphicsQuality,
    characterBase,
    hasChosenCharacter,
  ]);

  useEffect(() => {
    const flushBackupNow = (attemptCloudFlush: boolean) => {
      flushLocalSaveRef.current(false);
      saveDailyQuestsState(dailyQuestsRef.current);
      if (
        attemptCloudFlush &&
        cloudSyncDirtyRef.current &&
        auth.currentUser &&
        cloudHydratedUidRef.current === auth.currentUser.uid
      ) {
        const uid = auth.currentUser.uid;
        const allowAdmin = Boolean(
          auth.currentUser.emailVerified &&
            auth.currentUser.email?.toLowerCase() === ADMIN_EMAIL
        );
        void writePlayerSaveToCloudRef.current(uid, allowAdmin);
      }
    };
    const handleVisibilityOrUnload = () => {
      if (document.visibilityState === 'hidden') {
        flushBackupNow(true);
      }
    };
    const handleBeforeUnload = () => {
      flushBackupNow(false);
    };
    const handlePageHide = () => {
      flushBackupNow(true);
    };
    document.addEventListener('visibilitychange', handleVisibilityOrUnload);
    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('pagehide', handlePageHide);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityOrUnload);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('pagehide', handlePageHide);
    };
  }, []);

  // Sync playtime/quests state immediately when viewing stats/quests or leaving active play
  useEffect(() => {
    const needsFreshTimer =
      mode !== 'playing' ||
      activePanel === 'profile' ||
      activePanel === 'quests' ||
      activePanel === 'leaderboard' ||
      activePanel === 'friends';
    if (!needsFreshTimer) return;
    setPlayTimeSeconds((prev) =>
      prev === playTimeSecondsRef.current ? prev : playTimeSecondsRef.current
    );
    setDailyQuests(dailyQuestsRef.current);
    if (mode !== 'playing') {
      flushLocalSaveRef.current();
    }
  }, [mode, activePanel]);

  // Active play time counter + daily playtime quest progress (ref-accumulated to avoid 1Hz full-App re-renders)
  useEffect(() => {
    if (mode !== 'playing') return;
    let tickCount = 0;
    const timer = window.setInterval(() => {
      playTimeSecondsRef.current += 1;
      tickCount += 1;
      const prevQ = dailyQuestsRef.current;
      const nextQ = applyPlayTimeToDailyQuests(prevQ, 1);
      dailyQuestsRef.current = nextQ;
      const justCompleted = nextQ.quests.some(
        (q, idx) =>
          q.metric === 'play_seconds' &&
          q.progress >= q.target &&
          (prevQ.quests[idx]?.progress ?? 0) < q.target
      );
      const viewingTimerUi =
        activePanelRef.current === 'profile' ||
        activePanelRef.current === 'quests' ||
        activePanelRef.current === 'leaderboard' ||
        activePanelRef.current === 'friends';
      if (
        viewingTimerUi ||
        tickCount % 15 === 0 ||
        justCompleted ||
        nextQ.dateKey !== prevQ.dateKey
      ) {
        setPlayTimeSeconds(playTimeSecondsRef.current);
        setDailyQuests(nextQ);
        saveDailyQuestsState(nextQ);
        if (tickCount % 15 === 0) {
          flushLocalSaveRef.current();
        }
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [mode]);

  useEffect(() => {
    document.body.dataset.state = mode;
  }, [mode]);

  const startGame = useCallback(() => {
    sound.playClick();
    if (!sound.musicMuted) {
      sound.startBackgroundMusic();
    }
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    const hasProgress =
      fishCount > 0 ||
      totalCoinsEarned > 0 ||
      levelProgress.level > 1 ||
      Object.keys(discoveredFish).length > 0;
    if (!hasChosenCharacter && (!hasProgress || tutorialStep > 0)) {
      setShowCharacterSelectorModal(true);
      return;
    }
    setMode('playing');
  }, [
    fishCount,
    totalCoinsEarned,
    levelProgress.level,
    discoveredFish,
    hasChosenCharacter,
    tutorialStep,
  ]);

  const syncTimedLuckBoostsState = useCallback((boosts: ActiveTimedLuckBoost[], nowMs: number) => {
    const resolved = resolveActiveTimedLuckBoosts(boosts, nowMs);
    activeTimedLuckBoostsRef.current = resolved.activeBoosts;
    setActiveTimedLuckBoosts(resolved.activeBoosts);
    const nextUntil = resolved.maxExpiresAt;
    const nextMult = resolved.combinedTimedMultiplier;
    luckBoostUntilRef.current = nextUntil;
    customLuckMultiplierRef.current = nextMult > 1 ? nextMult : 2;
    setLuckNowMs(nowMs);
    setLuckBoostUntil(nextUntil);
    setCustomLuckMultiplier(nextMult > 1 ? nextMult : 2);
    try {
      if (nextUntil > nowMs) {
        localStorage.setItem('infinite_catch_custom_luck_mult', String(nextMult));
        localStorage.setItem('infinite_catch_luck_boost_until', String(nextUntil));
      } else {
        localStorage.removeItem('infinite_catch_luck_boost_until');
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (luckBoostUntil <= Date.now() && activeTimedLuckBoostsRef.current.length === 0) {
      setLuckNowMs(Date.now());
      return;
    }
    setLuckNowMs(Date.now());
    const timer = window.setInterval(() => {
      const now = Date.now();
      const prevCount = activeTimedLuckBoostsRef.current.length;
      const resolved = resolveActiveTimedLuckBoosts(activeTimedLuckBoostsRef.current, now);
      setLuckNowMs(now);
      if (resolved.activeBoosts.length !== prevCount) {
        syncTimedLuckBoostsState(resolved.activeBoosts, now);
      }
      if (resolved.activeBoosts.length === 0 && now >= luckBoostUntil) {
        window.clearInterval(timer);
        luckBoostUntilRef.current = 0;
        setLuckBoostUntil(0);
        try {
          localStorage.removeItem('infinite_catch_luck_boost_until');
        } catch {
          // ignore
        }
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [luckBoostUntil, syncTimedLuckBoostsState]);

  const resolvedHudTimedBoosts = useMemo(
    () => resolveActiveTimedLuckBoosts(activeTimedLuckBoosts, luckNowMs),
    [activeTimedLuckBoosts, luckNowMs]
  );

  // Show the countdown of the next expiring boost (or longest if single) so players see each independent timer
  const nextExpiringUntil =
    resolvedHudTimedBoosts.nearestExpiresAt > luckNowMs
      ? resolvedHudTimedBoosts.nearestExpiresAt
      : luckBoostUntil;

  const luckSecondsLeft = Math.max(
    0,
    Math.ceil((nextExpiringUntil - luckNowMs) / 1000)
  );
  const activeLuckMultiplier =
    resolvedHudTimedBoosts.activeBoosts.length > 0
      ? resolvedHudTimedBoosts.combinedTimedMultiplier
      : luckSecondsLeft > 0 && Number.isFinite(customLuckMultiplier)
        ? Math.min(MAX_COMBINED_LUCK_MULTIPLIER, Math.max(1, customLuckMultiplier))
        : 1;

  const getLiveLuckMultiplier = useCallback((): number => {
    const now = Date.now();
    const resolved = resolveActiveTimedLuckBoosts(activeTimedLuckBoostsRef.current, now);
    if (resolved.activeBoosts.length > 0) {
      return resolved.combinedTimedMultiplier;
    }
    if (luckBoostUntilRef.current > now) {
      const m = customLuckMultiplierRef.current;
      return Number.isFinite(m) ? Math.min(MAX_COMBINED_LUCK_MULTIPLIER, Math.max(1, m)) : 1;
    }
    return 1;
  }, []);

  const getCombinedCastLuckMultiplier = useCallback(
    (wormOverride?: WormBaitItem | null): number => {
      const timedLuck = getLiveLuckMultiplier();
      const rodLuck = getEquippedRodStats(equippedCosmetics).luckMultiplier;
      const skinLuck = getEquippedSkinStats(equippedCosmetics, world).luckMultiplier;
      const activeWorm =
        wormOverride !== undefined
          ? wormOverride
          : lastCastWormRef.current ??
            (equippedBaitIdRef.current &&
            ((baitInventoryRef.current[equippedBaitIdRef.current] ?? 0) > 0 ||
              activeBaitChargesRef.current > 0)
              ? getWormBaitById(equippedBaitIdRef.current)
              : null);
      return calculateCombinedLuckMultiplier({
        timedLuck,
        rodLuck,
        wormLuck: activeWorm?.luckMultiplier ?? 1,
        skinLuck,
      });
    },
    [getLiveLuckMultiplier, equippedCosmetics, world]
  );

  const equippedRodLuckForHud =
    getEquippedRodStats(equippedCosmetics).luckMultiplier;
  const equippedSkinLuckForHud =
    getEquippedSkinStats(equippedCosmetics, world).luckMultiplier;
  const equippedWormForHud =
    equippedBaitId &&
    ((baitInventory[equippedBaitId] ?? 0) > 0 || activeBaitCharges > 0)
      ? getWormBaitById(equippedBaitId)
      : null;
  const totalEffectiveHudLuck = calculateCombinedLuckMultiplier({
    timedLuck: activeLuckMultiplier,
    rodLuck: equippedRodLuckForHud,
    wormLuck: equippedWormForHud?.luckMultiplier ?? 1,
    skinLuck: equippedSkinLuckForHud,
  });

  const grantLuckBoost = useCallback(
    (multiplier: number, durationMs: number) => {
      const now = Date.now();
      const safeMult = Number.isFinite(multiplier)
        ? Math.min(MAX_COMBINED_LUCK_MULTIPLIER, Math.max(1, Math.round(multiplier * 100) / 100))
        : 2;
      const safeDuration = Number.isFinite(durationMs) ? Math.max(0, durationMs) : 0;
      if (safeDuration <= 0 || safeMult <= 1) return;

      // Strictly independent timer: never accumulate time onto an existing boost
      const nextBoost: ActiveTimedLuckBoost = {
        id: `boost_${now}_${Math.random().toString(36).slice(2, 7)}`,
        multiplier: safeMult,
        expiresAt: now + safeDuration,
      };
      const currentActive = resolveActiveTimedLuckBoosts(
        activeTimedLuckBoostsRef.current,
        now
      ).activeBoosts;
      syncTimedLuckBoostsState([...currentActive, nextBoost], now);
      sound.playCelebration();
    },
    [syncTimedLuckBoostsState]
  );

  const applyLevelRewardLuck = useCallback(
    (multiplier: number, durationMs: number, rewardLevel: number) => {
      const now = Date.now();
      const rawMult = Number.isFinite(multiplier)
        ? Math.max(1, Math.round(multiplier * 100) / 100)
        : 2;
      const rawDuration = Number.isFinite(durationMs)
        ? Math.max(0, Math.round(durationMs))
        : 0;
      if (rawDuration <= 0 || rawMult <= 1) return;

      const isPost20Tier = rewardLevel >= 20;
      const cappedMult = isPost20Tier
        ? Math.min(LEVEL_REWARD_MAX_LUCK_MULTIPLIER, rawMult)
        : rawMult;
      const cappedDuration = isPost20Tier
        ? Math.min(LEVEL_REWARD_MAX_LUCK_DURATION_MS, rawDuration)
        : rawDuration;

      // Replace only the level_reward slot or add independent level reward timer (never accumulates duration)
      const currentActive = resolveActiveTimedLuckBoosts(
        activeTimedLuckBoostsRef.current,
        now
      ).activeBoosts.filter((b) => !b.id.startsWith('level_reward_'));

      const nextBoost: ActiveTimedLuckBoost = {
        id: `level_reward_${rewardLevel}_${now}`,
        multiplier: cappedMult,
        expiresAt: now + cappedDuration,
      };
      syncTimedLuckBoostsState([...currentActive, nextBoost], now);
      sound.playCelebration();
    },
    [syncTimedLuckBoostsState]
  );

  const applyAdminLuck = useCallback(
    (multiplier: number, durationMs: number) => {
      const now = Date.now();
      const safeMult = Number.isFinite(multiplier)
        ? Math.min(MAX_COMBINED_LUCK_MULTIPLIER, Math.max(1, Math.round(multiplier * 10) / 10))
        : 2;
      const safeDuration = Number.isFinite(durationMs) ? Math.max(0, durationMs) : 0;
      if (safeDuration <= 0) return;
      const nextBoost: ActiveTimedLuckBoost = {
        id: `admin_${now}`,
        multiplier: safeMult,
        expiresAt: now + safeDuration,
      };
      syncTimedLuckBoostsState([nextBoost], now);
      sound.playCelebration();
    },
    [syncTimedLuckBoostsState]
  );

  const resetAdminLuck = useCallback(() => {
    syncTimedLuckBoostsState([], Date.now());
    sound.playClick();
  }, [syncTimedLuckBoostsState]);

  const executeAdminLuckCommand = useCallback(
    (rawCommand: string): AdminLuckResult => {
      if (!isCurrentUserAdmin) {
        return {
          success: false,
          message:
            lang === 'en'
              ? 'You do not have administrator permissions to run this command.'
              : 'No tienes permisos de administrador para ejecutar este comando.',
        };
      }
      const result = parseAdminCommand(rawCommand, lang);
      if (!result.success) {
        return result;
      }
      if (result.isReset) {
        resetAdminLuck();
        return result;
      }
      if (result.multiplier && result.durationMs !== undefined) {
        applyAdminLuck(result.multiplier, result.durationMs);
      }
      return result;
    },
    [isCurrentUserAdmin, applyAdminLuck, resetAdminLuck, lang]
  );

  const maybeTriggerLuckChest = useCallback((nextFishCount: number) => {
    if (nextFishCount <= 0) return;
    const milestone = Math.floor(nextFishCount / 100) * 100;
    if (milestone >= 100 && milestone > luckChestTriggeredRef.current) {
      luckChestTriggeredRef.current = milestone;
      setLuckChestMilestone(milestone);
      setLuckChestExtended(false);
      sound.playCelebration();
    }
  }, []);

  const handleOpenLuckChest = useCallback(() => {
    grantLuckBoost(2, LUCK_BOOST_DURATION_MS);
    setLuckChestMilestone(null);
    setLuckChestExtended(false);
  }, [grantLuckBoost]);

  const recordDailyQuestCatch = useCallback((species: PokemonSpecies) => {
    const next = applyCatchToDailyQuests(dailyQuestsRef.current, species);
    if (next !== dailyQuestsRef.current) {
      dailyQuestsRef.current = next;
      saveDailyQuestsState(next);
      setDailyQuests(next);
    }
  }, []);

  const recordDailyQuestCoins = useCallback((earnedCoins: number) => {
    if (earnedCoins <= 0) return;
    const next = applyCoinsToDailyQuests(dailyQuestsRef.current, earnedCoins);
    if (next !== dailyQuestsRef.current) {
      dailyQuestsRef.current = next;
      saveDailyQuestsState(next);
      setDailyQuests(next);
    }
  }, []);

  const handleClaimDailyQuest = useCallback(
    (questId: string) => {
      const { nextState, claimedQuest } = claimDailyQuestReward(
        dailyQuestsRef.current,
        questId
      );
      if (!claimedQuest) return;
      dailyQuestsRef.current = nextState;
      setDailyQuests(nextState);
      saveDailyQuestsState(nextState);

      if (claimedQuest.rewardCoins > 0) {
        setCoins((c) => c + claimedQuest.rewardCoins);
        setTotalCoinsEarned((t) => t + claimedQuest.rewardCoins);
      }

      if (
        claimedQuest.rewardLuckDurationMs &&
        claimedQuest.rewardLuckDurationMs > 0 &&
        claimedQuest.rewardLuckMultiplier &&
        claimedQuest.rewardLuckMultiplier > 1
      ) {
        grantLuckBoost(
          claimedQuest.rewardLuckMultiplier,
          claimedQuest.rewardLuckDurationMs
        );
      } else {
        sound.playCelebration();
      }

      const coinPart =
        claimedQuest.rewardCoins > 0
          ? `+${formatNumber(claimedQuest.rewardCoins, lang)} ${lang === 'en' ? 'coins' : 'monedas'}`
          : '';
      const luckPart =
        claimedQuest.rewardLuckDurationMs && claimedQuest.rewardLuckMultiplier
          ? `🍀 ${lang === 'en' ? 'Luck' : 'Suerte'} x${claimedQuest.rewardLuckMultiplier} (${Math.round(claimedQuest.rewardLuckDurationMs / 60_000)}m)`
          : '';
      const combined = [coinPart, luckPart].filter(Boolean).join(' · ');
      setQuestClaimBanner(
        lang === 'en' ? `Reward claimed: ${combined}!` : `¡Recompensa reclamada: ${combined}!`
      );
    },
    [grantLuckBoost, lang]
  );

  const unclaimedLevelRewardsCount = useMemo(
    () => getUnclaimedRewardRoadCount(levelProgress.level, claimedLevelRewards),
    [levelProgress.level, claimedLevelRewards]
  );

  const handleClaimLevelReward = useCallback(
    (milestoneLevel: number) => {
      const result = claimLevelReward(
        milestoneLevel,
        levelProgress.level,
        claimedLevelRewards
      );
      if (!result.success || !result.entry) return;

      const entry = result.entry;
      setClaimedLevelRewards(result.nextClaimed);

      if (entry.coins > 0) {
        setCoins((c) => c + entry.coins);
        setTotalCoinsEarned((tot) => tot + entry.coins);
        recordDailyQuestCoins(entry.coins);
      }

      if (entry.baitId && entry.baitCount && entry.baitCount > 0) {
        const addedBaitId = entry.baitId;
        const addedCount = entry.baitCount;
        setBaitInventory((prev) => {
          const next = {
            ...prev,
            [addedBaitId]: (prev[addedBaitId] ?? 0) + addedCount,
          };
          baitInventoryRef.current = next;
          return next;
        });
        if (!equippedBaitIdRef.current) {
          equippedBaitIdRef.current = addedBaitId;
          setEquippedBaitId(addedBaitId);
        }
      }

      if (entry.unlocksUnderworld) {
        underworldUnlockedRef.current = true;
        setUnderworldUnlocked(true);
        setShowHellUnlockAnim(true);
        sound.playCelebration();
        try {
          localStorage.setItem('ice_fishing_underworld_unlocked', '1');
        } catch {
          // ignore storage errors
        }
      }

      if (
        entry.luckMultiplier &&
        entry.luckMultiplier > 1 &&
        entry.luckDurationMs &&
        entry.luckDurationMs > 0
      ) {
        applyLevelRewardLuck(
          entry.luckMultiplier,
          entry.luckDurationMs,
          entry.level
        );
      } else {
        sound.playCelebration();
      }

      const parts: string[] = [];
      if (entry.coins > 0) {
        parts.push(
          `+${formatNumber(entry.coins, lang)} ${lang === 'en' ? 'coins' : 'monedas'}`
        );
      }
      if (entry.luckMultiplier && entry.luckDurationMs) {
        parts.push(
          `🍀 ${lang === 'en' ? 'Luck' : 'Suerte'} x${entry.luckMultiplier} (${formatRewardDuration(
            entry.luckDurationMs
          )})`
        );
      }
      if (entry.baitId && entry.baitCount) {
        const bLabel =
          (lang === 'en' ? entry.baitLabelEn : entry.baitLabelEs) ||
          (lang === 'en' ? 'Bait' : 'Cebo');
        parts.push(`🪱 x${entry.baitCount} ${bLabel}`);
      }
      if (entry.unlocksUnderworld) {
        parts.push(
          lang === 'en'
            ? '😈 Mini Demon & Underworld unlocked'
            : '😈 Mini Demonio e Inframundo desbloqueados'
        );
      }
      if (entry.perkLabelEs || entry.perkLabelEn) {
        parts.push(
          (lang === 'en' ? entry.perkLabelEn : entry.perkLabelEs) ?? ''
        );
      }
      const summary = parts.filter(Boolean).join(' · ');
      setRewardRoadBanner(
        lang === 'en'
          ? `Level ${entry.level} claimed: ${summary}!`
          : `¡Nivel ${entry.level} reclamado: ${summary}!`
      );
    },
    [
      levelProgress.level,
      claimedLevelRewards,
      recordDailyQuestCoins,
      applyLevelRewardLuck,
      lang,
    ]
  );

  const handleClaimAllLevelRewards = useCallback(() => {
    let workingClaimed = { ...claimedLevelRewards };
    let totalCoinsAdded = 0;
    const claimedEntries: (typeof REWARD_ROAD_MILESTONES)[number][] = [];
    let unlockedUw = false;
    const addedWorms: Partial<Record<WormBaitId, number>> = {};
    let firstAddedWorm: WormBaitId | null = null;

    for (const milestone of REWARD_ROAD_MILESTONES) {
      const res = claimLevelReward(
        milestone.level,
        levelProgress.level,
        workingClaimed
      );
      if (res.success && res.entry) {
        workingClaimed = res.nextClaimed;
        claimedEntries.push(res.entry);
        totalCoinsAdded += res.entry.coins;
        if (res.entry.baitId && res.entry.baitCount && res.entry.baitCount > 0) {
          addedWorms[res.entry.baitId] =
            (addedWorms[res.entry.baitId] ?? 0) + res.entry.baitCount;
          if (!firstAddedWorm) {
            firstAddedWorm = res.entry.baitId;
          }
        }
        if (res.entry.unlocksUnderworld) {
          unlockedUw = true;
        }
      }
    }

    if (claimedEntries.length === 0) return;
    setClaimedLevelRewards(workingClaimed);

    if (totalCoinsAdded > 0) {
      setCoins((c) => c + totalCoinsAdded);
      setTotalCoinsEarned((tot) => tot + totalCoinsAdded);
      recordDailyQuestCoins(totalCoinsAdded);
    }

    if (Object.keys(addedWorms).length > 0) {
      setBaitInventory((prev) => {
        const next: BaitInventory = {
          worm_harbor: prev.worm_harbor + (addedWorms.worm_harbor ?? 0),
          worm_korean: prev.worm_korean + (addedWorms.worm_korean ?? 0),
          worm_luck5: prev.worm_luck5 + (addedWorms.worm_luck5 ?? 0),
          worm_coal: prev.worm_coal + (addedWorms.worm_coal ?? 0),
          worm_magma: prev.worm_magma + (addedWorms.worm_magma ?? 0),
          worm_obsidian: prev.worm_obsidian + (addedWorms.worm_obsidian ?? 0),
        };
        baitInventoryRef.current = next;
        return next;
      });
      if (!equippedBaitIdRef.current && firstAddedWorm) {
        equippedBaitIdRef.current = firstAddedWorm;
        setEquippedBaitId(firstAddedWorm);
      }
    }

    if (unlockedUw) {
      const wasLocked = !underworldUnlockedRef.current;
      underworldUnlockedRef.current = true;
      setUnderworldUnlocked(true);
      if (wasLocked) {
        setShowHellUnlockAnim(true);
        sound.playCelebration();
      }
      try {
        localStorage.setItem('ice_fishing_underworld_unlocked', '1');
      } catch {
        // ignore storage errors
      }
    }

    const bestLuckReward = resolveClaimAllLuckReward(claimedEntries);
    if (bestLuckReward) {
      applyLevelRewardLuck(
        bestLuckReward.luckMultiplier,
        bestLuckReward.luckDurationMs,
        bestLuckReward.level
      );
    } else {
      sound.playCelebration();
    }

    setRewardRoadBanner(
      lang === 'en'
        ? `Claimed ${claimedEntries.length} rewards (+${formatNumber(totalCoinsAdded, lang)} coins${unlockedUw ? ' · 😈 Underworld unlocked' : ''})!`
        : `¡Reclamadas ${claimedEntries.length} recompensas (+${formatNumber(totalCoinsAdded, lang)} monedas${unlockedUw ? ' · 😈 Inframundo desbloqueado' : ''})!`
    );
  }, [
    claimedLevelRewards,
    levelProgress.level,
    recordDailyQuestCoins,
    applyLevelRewardLuck,
    lang,
  ]);

  const awardCatchXp = useCallback(
    (caught: CaughtPokemon, suppressLevelUpSound = false) => {
      const xpEarned = calculateCatchXp(caught.species, caught.weightKg);
      const result = applyXpGain(totalXpRef.current, xpEarned);
      totalXpRef.current = result.progress.totalXp;
      setTotalXp(result.progress.totalXp);

      if (xpGainTimerRef.current !== null) {
        window.clearTimeout(xpGainTimerRef.current);
      }
      const nowKey = Date.now();
      setLastXpGain({ amount: xpEarned, key: nowKey });
      xpGainTimerRef.current = window.setTimeout(() => {
        setLastXpGain(null);
        xpGainTimerRef.current = null;
      }, 2400);

      if (result.leveledUp) {
        if (!suppressLevelUpSound) {
          sound.playCelebration();
        }
        if (levelUpTimerRef.current !== null) {
          window.clearTimeout(levelUpTimerRef.current);
        }
        if (levelUpGlowTimerRef.current !== null) {
          window.clearTimeout(levelUpGlowTimerRef.current);
        }
        setLevelUpAlert({
          newLevel: result.newLevel,
          levelsGained: result.levelsGained,
          nextTargetXp: result.progress.xpForNextLevel,
          key: nowKey,
        });
        setLevelUpGlowActive(true);
        levelUpTimerRef.current = window.setTimeout(() => {
          setLevelUpAlert(null);
          levelUpTimerRef.current = null;
        }, 4800);
        levelUpGlowTimerRef.current = window.setTimeout(() => {
          setLevelUpGlowActive(false);
          levelUpGlowTimerRef.current = null;
        }, 12000);
      }

      return xpEarned;
    },
    []
  );

  useEffect(() => {
    return () => {
      if (xpGainTimerRef.current !== null) {
        window.clearTimeout(xpGainTimerRef.current);
      }
      if (levelUpTimerRef.current !== null) {
        window.clearTimeout(levelUpTimerRef.current);
      }
      if (levelUpGlowTimerRef.current !== null) {
        window.clearTimeout(levelUpGlowTimerRef.current);
      }
    };
  }, []);

  const executeDeleteProgress = useCallback(() => {
    try {
      const lp = getLevelProgressFromTotalXp(totalXpRef.current);
      const backup: SaveData = {
        coins,
        fishCount,
        totalCoinsEarned,
        playTimeSeconds: playTimeSecondsRef.current,
        level: lp.level,
        xp: lp.currentLevelXp,
        totalXp: lp.totalXp,
        discoveredFish,
        maxFishWeights,
        ownedCosmetics,
        equippedCosmetics,
        googleSignedIn,
        username,
        avatar,
        friends,
        backpackCapacity,
        lastUsernameChangeAt,
        hasOgTitle,
        claimedIndexRewards,
        claimedLevelRewards,
        baitInventory,
        equippedBaitId,
        activeBaitCharges,
        luckBoostUntil: luckBoostUntil > Date.now() ? luckBoostUntil : 0,
        luckBoostMultiplier: customLuckMultiplier,
        underworldUnlocked,
        catchHistory,
        seenRarityTutorials,
      };
      localStorage.setItem(BACKUP_SAVE_KEY, JSON.stringify(backup));
      localStorage.setItem('ice_fishing_underworld_unlocked', '0');
      localStorage.removeItem('infinite_catch_tutorial_done');
      localStorage.removeItem(TUTORIAL_STORAGE_KEY);
      localStorage.removeItem(MINIGAME_TUTORIAL_STORAGE_KEY);
      localStorage.removeItem(RARITY_TUTORIAL_STORAGE_KEY);
      clearUnderworldGuidesFromStorage();
      localStorage.removeItem('infinite_catch_luck_boost_until');
      localStorage.removeItem('infinite_catch_custom_luck_mult');
      localStorage.removeItem('infinite_catch_character_base');
    } catch {
      // ignore storage errors
    }
    if (xpGainTimerRef.current !== null) {
      window.clearTimeout(xpGainTimerRef.current);
      xpGainTimerRef.current = null;
    }
    if (levelUpTimerRef.current !== null) {
      window.clearTimeout(levelUpTimerRef.current);
      levelUpTimerRef.current = null;
    }
    if (levelUpGlowTimerRef.current !== null) {
      window.clearTimeout(levelUpGlowTimerRef.current);
      levelUpGlowTimerRef.current = null;
    }
    totalXpRef.current = 0;
    setTotalXp(0);
    setLastXpGain(null);
    setLevelUpAlert(null);
    setLevelUpGlowActive(false);
    setSeenRarityTutorials([]);
    setSeenUnderworldIntro(false);
    setSeenUnderworldMarketIntro(false);
    setTutorialStep(1);
    setMinigameTutorialDone(false);
    fishingStateRef.current = createInitialFishingState();
    setPhase('IDLE');
    setFishCount(0);
    setCoins(0);
    setTotalCoinsEarned(0);
    setPlayTimeExact(0);
    setDiscoveredFish({});
    setMaxFishWeights({});
    applyBackpackCapacity(10);
    applyInventory([]);
    setBackpackFullLostNotice(false);
    setCatchHistory([]);
    setOwnedCosmetics([]);
    setEquippedCosmetics([]);
    setClaimedIndexRewards({});
    setClaimedLevelRewards({});
    const emptyBaits = createEmptyBaitInventory();
    baitInventoryRef.current = emptyBaits;
    setBaitInventory(emptyBaits);
    equippedBaitIdRef.current = null;
    setEquippedBaitId(null);
    activeBaitChargesRef.current = 0;
    setActiveBaitCharges(0);
    lastCastWormRef.current = null;
    setLastCastWorm(null);
    setRewardRoadBanner('');
    setUnderworldUnlocked(false);
    setWorld('river');
    setHasVisitedUnderworld(false);
    setCabinUnlocked(false);
    setUnlockedIslands(['earth_dock']);
    setActiveIslandId('earth_dock');
    setOwnedFurniture([]);
    setCabinFurniturePlacements([]);
    setCabinWallPlaques([]);
    setIsInsideCabin3D(false);
    setCabinVisitTarget(null);
    setIsParchmentMapOpen(false);
    if (avatar.startsWith(MASTERY_AVATAR_PREFIX)) {
      setAvatar('🐟');
    }
    setLastCaught(null);
    setPendingCatch(null);
    luckBoostUntilRef.current = 0;
    customLuckMultiplierRef.current = 2;
    setLuckBoostUntil(0);
    setCustomLuckMultiplier(2);
    setLuckChestMilestone(null);
    luckChestTriggeredRef.current = 0;
    const freshQuests = createDailyQuestsForDate(getDailyDateKey());
    dailyQuestsRef.current = freshQuests;
    setDailyQuests(freshQuests);
    saveDailyQuestsState(freshQuests);
    setQuestClaimBanner('');
    setActivePanel('none');
    setDeleteStep('none');
    setDeleteMinigameFailed(false);
    setHasChosenCharacter(false);
    setCharacterBase('chico');
    setShowCharacterSelectorModal(true);
    setMode('playing');
    lastUpdatedRef.current = Date.now();
    cloudSyncDirtyRef.current = true;
  }, [
    coins,
    fishCount,
    totalCoinsEarned,
    discoveredFish,
    maxFishWeights,
    ownedCosmetics,
    equippedCosmetics,
    googleSignedIn,
    username,
    avatar,
    friends,
    backpackCapacity,
    lastUsernameChangeAt,
    hasOgTitle,
    claimedIndexRewards,
    claimedLevelRewards,
    baitInventory,
    equippedBaitId,
    activeBaitCharges,
    luckBoostUntil,
    customLuckMultiplier,
    underworldUnlocked,
    catchHistory,
    seenRarityTutorials,
  ]);

  const handleCatchPokemon = useCallback(() => {
    const caught =
      pendingCatch ??
      rollPokemonCatch(Math.random, world, getCombinedCastLuckMultiplier());
    if (!tryStoreCatchInBackpack(caught)) {
      sound.playMiss();
      fishingStateRef.current = {
        ...fishingStateRef.current,
        phase: 'IDLE',
        phaseTimer: 0,
      };
      setPhase('IDLE');
      setPendingCatch(null);
      triggerBackpackFullAlert(true);
      return;
    }
    const prevCount = discoveredFish[caught.species.id] ?? 0;
    const unlockedPlatinumNow = prevCount === 99;
    const unlockedGoldNow = prevCount === 49;
    if (unlockedPlatinumNow) {
      const platShirtId = getPlatinumFishShirtId(caught.species.id);
      setOwnedCosmetics((prev) =>
        prev.includes(platShirtId) ? prev : [...prev, platShirtId]
      );
      triggerMasteryCelebration(caught.species, 'platinum');
    } else if (unlockedGoldNow) {
      triggerMasteryCelebration(caught.species, 'gold');
    }
    setLastCaught(caught);
    setPendingCatch(null);
    setCatchHistory((prev) => [toCatchHistoryEntry(caught), ...prev].slice(0, 10));
    setDiscoveredFish((prev) => ({
      ...prev,
      [caught.species.id]: (prev[caught.species.id] ?? 0) + 1,
    }));
    setMaxFishWeights((prev) =>
      updateMaxFishWeightRecord(prev, caught.species.id, caught.weightKg)
    );
    awardCatchXp(caught);
    setMinigameTutorialDone(true);
    try {
      localStorage.setItem(MINIGAME_TUTORIAL_STORAGE_KEY, '1');
    } catch {}
    recordDailyQuestCatch(caught.species);
    maybeTriggerLuckChest(fishingStateRef.current.fishCount);
    if (tutorialStep === 2) {
      setTutorialStep(3);
    }
  }, [
    pendingCatch,
    world,
    getCombinedCastLuckMultiplier,
    tryStoreCatchInBackpack,
    triggerBackpackFullAlert,
    awardCatchXp,
    recordDailyQuestCatch,
    maybeTriggerLuckChest,
    tutorialStep,
  ]);

  const handlePhaseChange = useCallback(
    (nextPhase: FishingPhase, nextCount: number) => {
      if (
        nextPhase === 'BITING' &&
        isBackpackFull(inventoryRef.current.length, backpackCapacityRef.current)
      ) {
        fishingStateRef.current = {
          ...fishingStateRef.current,
          phase: 'IDLE',
          phaseTimer: 0,
        };
        setPhase('IDLE');
        setPendingCatch(null);
        triggerBackpackFullAlert(false);
        return;
      }
      setPhase(nextPhase);
      setFishCount(nextCount);
      if (nextPhase === 'BITING') {
        setPendingCatch(
          (prev) =>
            prev ??
            rollPokemonCatch(Math.random, world, getCombinedCastLuckMultiplier())
        );
      } else if (nextPhase === 'MISSED' || nextPhase === 'IDLE') {
        setPendingCatch(null);
        setLastCaught(null);
        lastCastWormRef.current = null;
        setLastCastWorm(null);
        if (nextCount === 0) {
          setTutorialStep((prev) => (prev === 2 ? 1 : prev));
        }
        if (nextPhase === 'IDLE' && pendingInterstitialAdRef.current) {
          pendingInterstitialAdRef.current = false;
          adManager.showInterstitial();
        }
      }
    },
    [world, getCombinedCastLuckMultiplier, triggerBackpackFullAlert]
  );

  useEffect(() => {
    if (shouldCompleteMarketTutorial(tutorialStep, scene, isWalkingScene, marketTutorialSubStep)) {
      setMarketTutorialSubStep('go_to_market');
      setTutorialStep(5);
      return;
    }
    const nextSub = resolveMarketSubStepOnSceneState(
      tutorialStep,
      scene,
      isWalkingScene,
      marketTutorialSubStep
    );
    if (nextSub !== marketTutorialSubStep) {
      setMarketTutorialSubStep(nextSub);
    }
  }, [tutorialStep, scene, isWalkingScene, marketTutorialSubStep]);

  const tutorialHighlightedStall = getHighlightedStallForTutorial(
    tutorialStep,
    scene,
    isWalkingScene,
    marketTutorialSubStep
  );

  const handleAdvanceMarketTour = useCallback(() => {
    sound.playClick();
    if (marketTutorialSubStep === 'pvp') {
      setMarketTutorialSubStep('returning');
      setActivePanel('none');
      setMarketStallModal('none');
      setWalkRequest({ id: Date.now(), target: 'dock' });
      return;
    }
    setMarketTutorialSubStep((prev) => getNextMarketTutorialSubStep(prev));
  }, [marketTutorialSubStep]);

  const closeActivePanel = useCallback(() => {
    sound.playClick();
    setInspectedProfile(null);
    if (
      activePanel === 'locker' ||
      activePanel === 'leaderboard' ||
      activePanel === 'friends' ||
      activePanel === 'clans'
    ) {
      setActivePanel('profile');
      return;
    }
    if (tutorialStep === 3 && activePanel === 'index') {
      setMarketTutorialSubStep('go_to_market');
      setTutorialStep(4);
    }
    setActivePanel('none');
  }, [tutorialStep, activePanel]);

  const handleBuyWormBait = useCallback(
    (baitId: WormBaitId, quantity = 1) => {
      const bait = getWormBaitById(baitId);
      const safeQty = Math.max(1, Math.min(99, Math.floor(quantity)));
      const totalCost = bait.price * safeQty;
      if (coins < totalCost) return;
      sound.playClick();
      setCoins((c) => c - totalCost);
      setBaitInventory((prev) => {
        const next: BaitInventory = {
          ...prev,
          [baitId]: (prev[baitId] ?? 0) + safeQty,
        };
        baitInventoryRef.current = next;
        return next;
      });
      if (!equippedBaitIdRef.current) {
        equippedBaitIdRef.current = baitId;
        setEquippedBaitId(baitId);
      }
      setRodsShopNotice(
        lang === 'en'
          ? `Bought +${safeQty} ${bait.nameEn}!`
          : `¡Comprado +${safeQty} ${bait.nameEs}!`
      );
    },
    [coins, lang]
  );

  const handleToggleEquipWormBait = useCallback(
    (baitId: WormBaitId) => {
      if (equippedBaitIdRef.current === baitId) {
        sound.playClick();
        equippedBaitIdRef.current = null;
        setEquippedBaitId(null);
        activeBaitChargesRef.current = 0;
        setActiveBaitCharges(0);
        return;
      }
      if (
        !canEquipWormBait(
          baitId,
          baitInventoryRef.current,
          equippedBaitIdRef.current,
          activeBaitChargesRef.current
        )
      ) {
        sound.playMiss();
        const bait = getWormBaitById(baitId);
        setRodsShopNotice(
          lang === 'en'
            ? `${bait.nameEn} is out of stock (0). Buy more to use it.`
            : `${bait.nameEs} sin stock (0). Compra más para usarlo.`
        );
        return;
      }
      sound.playClick();
      // Switching to a different worm resets active multi-cast charges of the previous worm
      if (equippedBaitIdRef.current !== baitId) {
        activeBaitChargesRef.current = 0;
        setActiveBaitCharges(0);
      }
      equippedBaitIdRef.current = baitId;
      setEquippedBaitId(baitId);
      const bait = getWormBaitById(baitId);
      setRodsShopNotice(
        lang === 'en'
          ? `Equipped ${bait.nameEn}`
          : `Equipado: ${bait.nameEs}`
      );
    },
    [lang]
  );

  const handleAction = useCallback(() => {
    if (
      mode !== 'playing' ||
      activePanel !== 'none' ||
      activeMinigame !== null ||
      failedMinigameCatch !== null ||
      luckChestMilestone !== null
    ) {
      return;
    }
    if (!sound.musicMuted && !sound.isMusicPlaying()) {
      sound.startBackgroundMusic();
    }
    if (tutorialStep >= 3) {
      return;
    }
    const actionGate = canStartOrContinueFishingAction({
      phase: fishingStateRef.current.phase,
      inventoryLength: inventoryRef.current.length,
      capacity: backpackCapacityRef.current,
    });
    if (!actionGate.allowed) {
      if (actionGate.reason === 'backpack_full') {
        sound.playMiss();
        if (fishingStateRef.current.phase === 'BITING') {
          fishingStateRef.current = {
            ...fishingStateRef.current,
            phase: 'IDLE',
            phaseTimer: 0,
          };
          setPhase('IDLE');
          setPendingCatch(null);
        }
        triggerBackpackFullAlert(false);
      }
      return;
    }
    if (fishingStateRef.current.phase === 'CAUGHT') {
      sound.playClick();
      fishingStateRef.current = {
        ...fishingStateRef.current,
        phase: 'IDLE',
        phaseTimer: 0,
      };
      setPhase('IDLE');
      setLastCaught(null);
      setPendingCatch(null);
      if (pendingInterstitialAdRef.current) {
        pendingInterstitialAdRef.current = false;
        adManager.showInterstitial();
      }
      return;
    }

    const rodStats = getEquippedRodStats(equippedCosmetics);
    if (fishingStateRef.current.phase === 'BITING') {
      sound.playClick();
      setLastCaught(null);
      setFailedMinigameReason('none');
      fightTelemetryRef.current = createInitialFightTelemetry();
      const currentTotalLuck = getCombinedCastLuckMultiplier(
        lastCastWormRef.current
      );
      const rolled =
        pendingCatch ?? rollPokemonCatch(Math.random, world, currentTotalLuck);
      setActiveMinigame(rolled);
      return;
    }

    const canCastNow =
      fishingStateRef.current.phase === 'IDLE' ||
      fishingStateRef.current.phase === 'MISSED';

    const wormCast = canCastNow
      ? consumeWormCastCharge({
          inventory: baitInventoryRef.current,
          equippedBaitId: equippedBaitIdRef.current,
          activeCharges: activeBaitChargesRef.current,
        })
      : null;

    const { next, event } = triggerFishingAction(
      fishingStateRef.current,
      Math.random,
      {
        rodId: rodStats.rodId,
        speedMultiplier: wormCast?.appliedBait?.speedMultiplier ?? 1,
      }
    );
    fishingStateRef.current = next;
    setPhase(next.phase);
    setFishCount(next.fishCount);

    if (event === 'cast') {
      if (wormCast) {
        baitInventoryRef.current = wormCast.nextInventory;
        setBaitInventory(wormCast.nextInventory);
        equippedBaitIdRef.current = wormCast.nextEquippedBaitId;
        setEquippedBaitId(wormCast.nextEquippedBaitId);
        activeBaitChargesRef.current = wormCast.nextActiveCharges;
        setActiveBaitCharges(wormCast.nextActiveCharges);
        lastCastWormRef.current = wormCast.appliedBait;
        setLastCastWorm(wormCast.appliedBait);
      } else {
        lastCastWormRef.current = null;
        setLastCastWorm(null);
      }
      const castLuck = getCombinedCastLuckMultiplier(
        wormCast?.appliedBait ?? null
      );
      fightTelemetryRef.current = createInitialFightTelemetry();
      setFailedMinigameReason('none');
      setLastCaught(null);
      setPendingCatch(rollPokemonCatch(Math.random, world, castLuck));
      sound.playCast();
      if (tutorialStep === 1) {
        setTutorialStep(2);
      }
    } else if (event === 'early_pull') {
      sound.playMiss();
      setPendingCatch(null);
      lastCastWormRef.current = null;
      setLastCastWorm(null);
      if (next.fishCount === 0) {
        setTutorialStep((prev) => (prev === 2 ? 1 : prev));
      }
    }
  }, [
    mode,
    activePanel,
    activeMinigame,
    failedMinigameCatch,
    luckChestMilestone,
    tutorialStep,
    world,
    equippedCosmetics,
    pendingCatch,
    getCombinedCastLuckMultiplier,
    triggerBackpackFullAlert,
  ]);

  const toggleMute = useCallback((e?: React.MouseEvent<HTMLButtonElement>) => {
    e?.currentTarget.blur();
    setMuted((prev) => {
      const next = !prev;
      sound.setSfxMuted(next);
      return next;
    });
  }, []);

  const toggleMusicMute = useCallback((e?: React.MouseEvent<HTMLButtonElement>) => {
    e?.currentTarget.blur();
    setMusicMuted((prev) => {
      const next = !prev;
      sound.setMusicMuted(next);
      return next;
    });
  }, []);

  const handleSfxVolumeChange = useCallback((vol: number) => {
    sound.setSfxVolume(vol);
    setSfxVolume(sound.getSfxVolume());
    setMuted(sound.muted);
  }, []);

  const handleMusicVolumeChange = useCallback((vol: number) => {
    sound.setMusicVolume(vol);
    setMusicVolume(sound.getMusicVolume());
    setMusicMuted(sound.musicMuted);
  }, []);

  const activeCoinMultiplier = useMemo(
    () => getCombinedCoinMultiplier(equippedCosmetics, world),
    [equippedCosmetics, world]
  );

  const handleQuickSellAll = async () => {
    const snapshot = inventoryRef.current;
    if (snapshot.length === 0) return;
    sound.playClick();
    const baseEarned = await LocalQuickSellMarket.sellAll(snapshot);
    const earned = Math.max(0, Math.round(baseEarned * getCombinedCoinMultiplier(equippedCosmetics, world)));
    setCoins((c) => c + earned);
    setTotalCoinsEarned((t) => t + earned);
    recordDailyQuestCoins(earned);
    applyInventory([]);
    setBackpackFullLostNotice(false);
  };

  const handleSellOne = async (uid: string) => {
    const target = inventoryRef.current.find((p) => p.uid === uid);
    if (!target) return;
    sound.playClick();
    const baseEarned = await LocalQuickSellMarket.sellOne(target);
    const earned = Math.max(0, Math.round(baseEarned * getCombinedCoinMultiplier(equippedCosmetics, world)));
    setCoins((c) => c + earned);
    setTotalCoinsEarned((t) => t + earned);
    recordDailyQuestCoins(earned);
    applyInventory((prev) => prev.filter((p) => p.uid !== uid));
  };

  const handleBuyOrToggleCosmetic = (id: string, price: number) => {
    if (ownedCosmetics.includes(id)) {
      setEquippedCosmetics((prev) =>
        prev.includes(id)
          ? prev.filter((x) => x !== id)
          : equipCosmeticWithRules(prev, id)
      );
      return;
    }
    // Event-exclusive OG rod & Platinum fish shirts can never be purchased outside their unlock flows
    if (id === 'rod_og' || id.startsWith(PLATINUM_SHIRT_PREFIX)) {
      return;
    }
    if (coins >= price) {
      setCoins((c) => c - price);
      setOwnedCosmetics((prev) => (prev.includes(id) ? prev : [...prev, id]));
      setEquippedCosmetics((prev) => equipCosmeticWithRules(prev, id));
    }
  };

  const dismissUnderworldGuide = useCallback((kind: UnderworldGuideKind) => {
    sound.playClick();
    saveUnderworldGuideSeen(kind, true);
    if (kind === 'underworld') {
      setSeenUnderworldIntro(true);
    } else {
      setSeenUnderworldMarketIntro(true);
    }
  }, []);

  const activeUnderworldGuide = resolveActiveUnderworldGuide({
    mode,
    world,
    scene,
    tutorialStep,
    isTransitioningWorld,
    isWalkingScene,
    activePanel,
    marketStallModal,
    hasPendingCatch: Boolean(pendingCatch),
    isMinigameOpen: Boolean(activeMinigame || failedMinigameCatch),
    seenUnderworldIntro,
    seenUnderworldMarketIntro,
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;

      if (mode === 'title') {
        if (showGuidePrivacyModal) {
          if (e.code === 'Escape') {
            e.preventDefault();
            setShowGuidePrivacyModal(false);
          }
          return;
        }
        if (e.code === 'Space' || e.code === 'Enter') {
          const targetEl = e.target as HTMLElement | null;
          const isInteractiveTarget = Boolean(
            targetEl?.closest(
              'a, button, input, textarea, select, [role="button"], #editorial-guide'
            )
          );
          if (!isInteractiveTarget && window.scrollY < 120) {
            e.preventDefault();
            startGame();
          }
        }
        return;
      }

      if (showAdminCommandModal) {
        if (e.code === 'Escape') {
          e.preventDefault();
          setShowAdminCommandModal(false);
          return;
        }
      }

      if (
        isCurrentUserAdmin &&
        (e.key === '/' || e.code === 'F2') &&
        !showAdminCommandModal
      ) {
        const targetTag = (e.target as HTMLElement)?.tagName?.toLowerCase();
        if (targetTag !== 'input' && targetTag !== 'textarea') {
          e.preventDefault();
          sound.playClick();
          setShowAdminCommandModal(true);
          return;
        }
      }

      if (e.code === 'Escape') {
        e.preventDefault();
        if (activeUnderworldGuide) {
          dismissUnderworldGuide(activeUnderworldGuide);
          return;
        }
        if (inspectedProfile) {
          sound.playClick();
          setInspectedProfile(null);
          return;
        }
        if (deleteStep === 'warn1' || deleteStep === 'warn2') {
          setDeleteStep('none');
          return;
        }
        if (deleteStep === 'minigame') {
          return;
        }
        if (activePanel !== 'none') {
          closeActivePanel();
        } else {
          setMode((m) => (m === 'playing' ? 'paused' : 'playing'));
        }
        return;
      }

      if (e.code === 'KeyP' && activePanel === 'none' && deleteStep === 'none') {
        e.preventDefault();
        setMode((m) => (m === 'playing' ? 'paused' : 'playing'));
        return;
      }

      if (e.code === 'KeyM') {
        e.preventDefault();
        toggleMute();
        return;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    mode,
    activePanel,
    deleteStep,
    inspectedProfile,
    startGame,
    toggleMute,
    closeActivePanel,
    showAdminCommandModal,
    isCurrentUserAdmin,
    activeUnderworldGuide,
    dismissUnderworldGuide,
  ]);

  const hasWizardWand = equippedCosmetics.includes('suit_wizard');
  const backpackFull = isBackpackFull(inventory.length, backpackCapacity);

  const actionLabel = (() => {
    switch (phase) {
      case 'IDLE':
        if (backpackFull) {
          return `${t('backpackFullShort', lang)} (${inventory.length}/${backpackCapacity})`;
        }
        return hasWizardWand ? t('castWithWand', lang) : t('castHook', lang);
      case 'CASTING':
        return hasWizardWand
          ? lang === 'en'
            ? 'Conjuring...'
            : 'Conjurando...'
          : t('casting', lang);
      case 'WAITING':
        return hasWizardWand ? t('canalizing', lang) : t('waiting', lang);
      case 'BITING':
        if (pendingCatch?.species.rarity === 'Secreto') {
          return t('bitingMystery', lang);
        }
        if (pendingCatch?.species.rarity === 'Secreto Abisal') {
          return t('bitingAbyss', lang);
        }
        return hasWizardWand ? t('attractMagic', lang) : t('pullNow', lang);
      case 'CAUGHT':
        return lastCaught
          ? `${getFishName(lastCaught.species.id, lang)} (${getRarityName(lastCaught.species.rarity, lang)}${
              typeof lastCaught.weightKg === 'number' && lastCaught.weightKg > 0
                ? ` · ${formatFishWeight(lastCaught.weightKg, lang)}`
                : ''
            }${lastXpGain ? ` · +${lastXpGain.amount} XP` : ''})!`
          : t('caught', lang);
      case 'MISSED':
        if (backpackFull) {
          return `${t('backpackFullShort', lang)} (${inventory.length}/${backpackCapacity})`;
        }
        return t('escaped', lang);
    }
  })();

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}m ${s.toString().padStart(2, '0')}s`;
  };

  const rarityOrder: Rarity[] = [
    'Común',
    'Rara',
    'Épica',
    'Mítica',
    'Legendaria',
    'Secreto',
    'Secreto Abisal',
  ];

  const activeCanvasWormId: WormBaitId | null =
    (phase === 'CASTING' || phase === 'WAITING' || phase === 'BITING') && lastCastWorm
      ? lastCastWorm.id
      : equippedBaitId && ((baitInventory[equippedBaitId] ?? 0) > 0 || activeBaitCharges > 0)
        ? equippedBaitId
        : null;

  return (
    <main
      data-runtime-mode={runtimeContext.mode}
      className={
        mode === 'title' && !isAppMode
          ? 'relative w-full min-h-[100dvh] bg-[#071426]'
          : 'relative w-full h-[100dvh] overflow-hidden overscroll-none bg-[#071426]'
      }
    >
      {mode !== 'title' && (
        <IceFishingCanvas
          mode={mode}
          world={world}
          lang={lang}
          fishingStateRef={fishingStateRef}
          equippedCosmetics={equippedCosmetics}
          characterBase={characterBase}
          lastCaught={lastCaught}
          pendingCatch={pendingCatch}
          onPhaseChange={handlePhaseChange}
          onCatchPokemon={handleCatchPokemon}
          tutorialStep={tutorialStep}
          isMinigameOpen={Boolean(activeMinigame || failedMinigameCatch)}
          graphicsQuality={graphicsQuality}
          fightTelemetryRef={fightTelemetryRef}
          scene={scene}
          onSceneChange={setScene}
          walkRequest={walkRequest}
          onWalkStateChange={setIsWalkingScene}
          onEnterCabin={() => {
            setCabinVisitTarget(null);
            setIsInsideCabin3D(true);
          }}
          tutorialHighlightedStall={tutorialHighlightedStall}
          activeWormId={activeCanvasWormId}
          onOpenMarketStall={(stall) => {
            if (tutorialStep === 4) return;
            if (stall === 'pvp' && world === 'underworld') return;
            sound.playClick();
            if (stall === 'sell') {
              setMarketSectionTab('sell');
              setActivePanel('market');
            } else if (stall === 'rods') {
              setRodsStallTab('rods');
              setMarketStallModal('rods');
            } else if (stall === 'pvp') {
              setMarketStallModal('pvp');
            }
          }}
        />
      )}

      {/* DEDICATED FURNITURE SHOP BUTTON INSIDE THE MARKET SCENE */}
      {mode === 'playing' &&
        scene === 'market' &&
        !isInsideCabin3D &&
        !isWalkingScene &&
        activePanel === 'none' &&
        marketStallModal === 'none' &&
        tutorialStep !== 4 && (
          <div className="fixed left-3 sm:left-5 bottom-4 sm:bottom-5 z-30 pointer-events-auto">
            <button
              type="button"
              data-testid="market-open-furniture-shop-btn"
              onClick={() => {
                sound.playClick();
                setMarketStallModal('furniture');
              }}
              className="group px-3.5 sm:px-4 py-2.5 rounded-2xl bg-gradient-to-r from-[#3e2412] via-[#5c3a21] to-[#3e2412] hover:from-[#5c3a21] hover:to-[#78350f] text-amber-100 border-2 border-amber-400/80 shadow-[0_10px_28px_rgba(0,0,0,0.65)] flex items-center gap-2 cursor-pointer transition-transform hover:scale-105 active:scale-95"
            >
              <Home className="w-4 h-4 sm:w-5 sm:h-5 text-amber-300 shrink-0" />
              <div className="text-left leading-tight">
                <span className="block text-[9px] font-black uppercase tracking-wider text-amber-300">
                  {lang === 'en' ? 'Separate Shop' : 'Tienda Aparte'}
                </span>
                <span className="block text-xs sm:text-sm font-display font-extrabold text-white">
                  {lang === 'en' ? 'Furniture & Decor' : 'Tienda de Muebles'}
                </span>
              </div>
            </button>
          </div>
        )}

      {/* RIGHT-EDGE FOREST & WOODEN CABIN ARROW (Unlocks in Earth after visiting Underworld & returning) */}
      {mode === 'playing' &&
        world === 'river' &&
        scene === 'dock' &&
        cabinUnlocked &&
        !isInsideCabin3D &&
        !isWalkingScene &&
        activePanel === 'none' &&
        !activeMinigame &&
        !failedMinigameCatch && (
          <div className="fixed right-2.5 sm:right-4 top-1/2 -translate-y-1/2 z-30 pointer-events-auto">
            <button
              type="button"
              data-testid="forest-cabin-right-arrow-btn"
              onClick={() => {
                sound.playClick();
                setWalkRequest({ id: Date.now(), target: 'cabin' });
              }}
              className="group px-3 sm:px-4 py-2.5 sm:py-3 rounded-2xl bg-gradient-to-r from-[#3e2412] via-[#5c3a21] to-[#3e2412] hover:from-[#5c3a21] hover:to-[#6b4423] text-amber-100 border-2 border-amber-400/80 shadow-[0_10px_28px_rgba(0,0,0,0.65)] flex items-center gap-2 cursor-pointer transition-transform hover:scale-105 active:scale-95"
            >
              <Home className="w-4 h-4 sm:w-5 sm:h-5 text-amber-300 shrink-0" />
              <div className="text-left leading-tight">
                <span className="block text-[10px] font-black uppercase tracking-wider text-amber-300">
                  {lang === 'en' ? 'Forest Trail' : 'Sendero del Bosque'}
                </span>
                <span className="block text-xs sm:text-sm font-display font-extrabold text-white">
                  {lang === 'en' ? 'Forest Cabin' : 'Cabaña del Bosque'}
                </span>
              </div>
              <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 text-amber-300 group-hover:translate-x-1 transition-transform shrink-0" />
            </button>
          </div>
        )}

      {/* Interactive Market Stall Guided Tour (Step 4 inside Market scene) */}
      {mode === 'playing' &&
        tutorialStep === 4 &&
        scene === 'market' &&
        !isWalkingScene &&
        activePanel === 'none' &&
        isMarketTourStallStep(marketTutorialSubStep) &&
        (() => {
          const card = getMarketTourCardContent(marketTutorialSubStep, lang);
          return (
            <div
              data-testid="tutorial-market-tour-card"
              className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-40 w-[94%] max-w-xl rounded-2xl bg-gradient-to-r from-[#0f172a]/96 via-[#1e293b]/96 to-[#0f172a]/96 border-2 shadow-[0_14px_38px_rgba(2,6,23,0.72)] px-4 sm:px-5 py-3.5 text-white animate-ui-pop pointer-events-auto"
              style={{ borderColor: card.accentColor }}
            >
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 border"
                    style={{
                      backgroundColor: `${card.accentColor}22`,
                      borderColor: `${card.accentColor}88`,
                    }}
                  >
                    {card.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md border"
                        style={{
                          color: card.accentColor,
                          borderColor: `${card.accentColor}66`,
                          backgroundColor: `${card.accentColor}1a`,
                        }}
                      >
                        {lang === 'en'
                          ? `Market Tour ${card.stepIndex}/${card.totalSteps}`
                          : `Tienda ${card.stepIndex} de ${card.totalSteps}`}
                      </span>
                      <h4
                        className="font-display font-extrabold text-sm sm:text-base"
                        style={{ color: card.accentColor }}
                      >
                        {card.title}
                      </h4>
                    </div>
                    <p className="text-xs sm:text-[13px] text-slate-200 mt-1 leading-snug">
                      {card.description}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  data-testid="market-tour-next-btn"
                  onClick={handleAdvanceMarketTour}
                  className="btn-arcade btn-shine shrink-0 px-4 py-2.5 rounded-xl font-display font-extrabold text-xs sm:text-sm border-2 cursor-pointer whitespace-nowrap transition-transform active:scale-95"
                  style={
                    card.isLastStall
                      ? {
                          background: 'linear-gradient(to bottom, #22c55e, #16a34a)',
                          borderColor: '#bbf7d0',
                          color: '#ffffff',
                        }
                      : {
                          background: 'linear-gradient(to bottom, #fde047, #f59e0b)',
                          borderColor: '#fef9c3',
                          color: '#1e1b4b',
                        }
                  }
                >
                  {card.buttonLabel}
                </button>
              </div>
            </div>
          );
        })()}

      {/* Interactive Tutorial Onboarding Banner (5 Mandatory Interactive Steps) */}
      {mode === 'playing' &&
        tutorialStep > 0 &&
        !isWalkingScene &&
        !(tutorialStep === 4 && scene === 'market') &&
        activePanel === 'none' &&
        !activeMinigame &&
        !failedMinigameCatch &&
        luckChestMilestone === null && (
          <div
            data-testid="tutorial-banner"
            className={`fixed left-1/2 -translate-x-1/2 z-40 bg-gradient-to-r from-[#0f172a]/95 via-[#1e293b]/95 to-[#0f172a]/95 border-2 border-[#fbbf24] shadow-[0_12px_35px_rgba(245,158,11,0.48)] px-3 sm:px-5 py-2 sm:py-3 rounded-2xl flex items-center gap-2 sm:gap-3.5 text-white max-w-lg w-[94%] pointer-events-none animate-ui-pop ${
              tutorialStep <= 2
                ? 'top-[5.75rem] sm:top-[4.75rem] [@media(max-height:460px)]:top-12'
                : 'bottom-[5.25rem] sm:bottom-24 lg:bottom-28 [@media(max-height:460px)]:bottom-16'
            }`}
          >
            <div className="relative shrink-0">
              <span className="text-2xl sm:text-3xl block animate-bounce">
                {tutorialStep === 1
                  ? '🎣'
                  : tutorialStep === 2
                    ? '🐟'
                    : tutorialStep === 3
                      ? '📖'
                      : tutorialStep === 4
                        ? '🏪'
                        : '🧭'}
              </span>
              <Sparkles className="w-4 h-4 text-[#fde047] absolute -top-1.5 -right-2 animate-tutorial-sparkle" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-display font-extrabold text-sm text-[#fde047] flex items-center gap-1.5">
                  <span>
                    {tutorialStep === 1
                      ? t('tutorialStep1', lang)
                      : tutorialStep === 2
                        ? phase === 'BITING'
                          ? t('bitingRiver', lang)
                          : t('tutorialStep2', lang)
                        : tutorialStep === 3
                          ? t('tutorialStep3', lang)
                          : tutorialStep === 4
                            ? t('tutorialStep4', lang)
                            : t('tutorialStep5', lang)}
                  </span>
                </h4>
                <span className="text-[10px] bg-[#f59e0b]/30 border border-[#fbbf24]/50 px-2 py-0.5 rounded-full font-extrabold text-[#fef08a] shrink-0">
                  {lang === 'en' ? `Step ${tutorialStep} of 5` : `Paso ${tutorialStep} de 5`}
                </span>
              </div>
              <p className="text-xs text-slate-200 mt-0.5 leading-snug">
                {tutorialStep === 1
                  ? t('tutorialDesc1', lang)
                  : tutorialStep === 2
                    ? phase === 'BITING'
                      ? t('tutorialDesc2', lang)
                      : lang === 'en'
                        ? 'Wait at the river until «!» appears and tap the hook button to reel in.'
                        : 'Espera en el río a que aparezca «¡!» y pulsa el botón del anzuelo para recoger.'
                    : tutorialStep === 3
                      ? t('tutorialDesc3', lang)
                      : tutorialStep === 4
                        ? t('tutorialDesc4', lang)
                        : t('tutorialDesc5', lang)}
              </p>
            </div>
            <Sparkles className="w-5 h-5 text-[#facc15] shrink-0 animate-tutorial-sparkle" />
          </div>
        )}

      {/* TITLE SCREEN & EDITORIAL PORTAL (Web Mode) / FULL-VIEWPORT COVER (App Mode) */}
      {mode === 'title' && (
        <>
          <section
            className={
              isAppMode
                ? 'relative w-full h-[100dvh] flex flex-col items-center justify-between pb-[max(0.85rem,env(safe-area-inset-bottom))] sm:pb-6 pt-[max(0.75rem,env(safe-area-inset-top))] sm:pt-4 px-3 sm:px-6 bg-[#071426] overflow-hidden overscroll-none'
                : 'relative w-full h-[100dvh] min-h-[540px] max-h-[940px] flex flex-col items-center justify-between pb-[max(1rem,env(safe-area-inset-bottom))] sm:pb-8 pt-[max(0.75rem,env(safe-area-inset-top))] sm:pt-4 px-3 sm:px-6 bg-[#071426] overflow-hidden'
            }
          >
            <img
              src="./assets/aistudio/Pesca_infinita_en_el_hielo_44c07a7f.webp"
              alt="Infinite Catch"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-[center_28%] select-none pointer-events-none"
            />
            {/* Subtle top & bottom gradient scrims for crisp UI contrast without hiding the cover logo or jumping fish */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-24 sm:h-28 bg-gradient-to-b from-[#040e21]/75 via-[#040e21]/35 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[48%] min-h-[190px] sm:min-h-[260px] bg-gradient-to-t from-[#040e21]/95 via-[#071836]/75 to-transparent"
            />

            {/* Clean Top Navigation Header */}
            <header
              className={
                isAppMode
                  ? 'relative z-20 w-full max-w-6xl mx-auto flex items-center justify-between gap-2'
                  : 'relative z-20 w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 items-center gap-4'
              }
            >
              <div
                className={
                  isAppMode
                    ? 'flex items-center justify-start'
                    : 'flex items-center justify-center lg:justify-start'
                }
              >
                {isAppMode ? (
                  <span className="font-display font-extrabold text-base sm:text-lg tracking-tight text-white whitespace-nowrap shrink-0">
                    Infinite Catch
                  </span>
                ) : (
                  <a
                    href="#editorial-guide"
                    onClick={(e) => {
                      e.preventDefault();
                      document.getElementById('editorial-guide')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="font-display font-extrabold text-base sm:text-lg tracking-tight text-white whitespace-nowrap shrink-0"
                  >
                    Infinite Catch
                  </a>
                )}
              </div>

              {!isAppMode && (
                <nav
                  aria-label={lang === 'en' ? 'Guide sections' : 'Secciones de la guía'}
                  className="hidden lg:flex items-center justify-center gap-6 text-xs sm:text-sm font-semibold text-sky-100/90"
                >
                  <a href="#sec-overview" className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0">
                    {lang === 'en' ? 'Guide' : 'Guía'}
                  </a>
                  <a href="#sec-worlds" className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0">
                    {lang === 'en' ? 'Worlds' : 'Mundos'}
                  </a>
                  <a href="#sec-progression" className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0">
                    {lang === 'en' ? 'Gear' : 'Equipo'}
                  </a>
                  <a href="#sec-faq" className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0">
                    FAQ
                  </a>
                  <a href="#sec-privacy" className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0">
                    {lang === 'en' ? 'Privacy' : 'Privacidad'}
                  </a>
                </nav>
              )}

              <div
                className={
                  isAppMode
                    ? 'flex items-center justify-end gap-2 shrink-0'
                    : 'flex items-center justify-center lg:justify-end gap-2 shrink-0'
                }
              >
                <button
                  type="button"
                  data-testid="guide-privacy-btn"
                  onClick={() => {
                    if (isAppMode) {
                      openInfoModal('guide');
                    } else {
                      document.getElementById('editorial-guide')?.scrollIntoView({ behavior: 'smooth' });
                    }
                  }}
                  className="px-3 py-1.5 rounded-xl bg-[#0b1f3a]/85 backdrop-blur-md border border-white/25 text-xs font-bold text-sky-200 hover:text-white shadow-[0_8px_24px_rgba(4,14,33,0.45)] cursor-pointer transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    {isAppMode
                      ? lang === 'en'
                        ? 'Help & Privacy'
                        : 'Ayuda y Privacidad'
                      : lang === 'en'
                        ? 'Guide & Privacy'
                        : 'Guía y Privacidad'}
                  </span>
                </button>

                <div
                  data-testid="title-language-switcher"
                  role="group"
                  aria-label={lang === 'en' ? 'Select language' : 'Seleccionar idioma'}
                  className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#0b1f3a]/85 backdrop-blur-md border border-white/25 shadow-[0_8px_24px_rgba(4,14,33,0.45)] shrink-0"
                >
                  <span className="pl-1.5 pr-0.5 text-[#7dd3fc] flex items-center" aria-hidden="true">
                    <Globe className="w-3.5 h-3.5" />
                  </span>
                  <button
                    type="button"
                    data-testid="title-lang-en"
                    onClick={() => setLanguage('en')}
                    aria-pressed={lang === 'en'}
                    className={`px-2 sm:px-2.5 py-1 rounded-lg font-display font-extrabold text-xs tracking-wide transition-all cursor-pointer ${
                      lang === 'en'
                        ? 'bg-gradient-to-b from-[#38bdf8] to-[#0284c7] text-white shadow-sm ring-1 ring-white/50'
                        : 'text-slate-200 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    data-testid="title-lang-es"
                    onClick={() => setLanguage('es')}
                    aria-pressed={lang === 'es'}
                    className={`px-2 sm:px-2.5 py-1 rounded-lg font-display font-extrabold text-xs tracking-wide transition-all cursor-pointer ${
                      lang === 'es'
                        ? 'bg-gradient-to-b from-[#38bdf8] to-[#0284c7] text-white shadow-sm ring-1 ring-white/50'
                        : 'text-slate-200 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    ES
                  </button>
                </div>
              </div>
            </header>

            <div className="relative z-10 w-full max-w-md flex flex-col items-center gap-2 sm:gap-3 [@media(max-height:460px)]:gap-1.5">
              <button
                type="button"
                data-start="true"
                onClick={startGame}
                className="btn-arcade btn-shine px-10 sm:px-16 py-3 sm:py-4 [@media(max-height:460px)]:py-2.5 [@media(max-height:460px)]:px-10 rounded-2xl bg-gradient-to-b from-[#fbbf24] via-[#f59e0b] to-[#d97706] hover:from-[#fcd34d] hover:to-[#b45309] text-[#1e1b4b] font-display font-extrabold text-lg sm:text-2xl [@media(max-height:460px)]:text-base tracking-wider shadow-[0_10px_28px_rgba(245,158,11,0.55),inset_0_2px_0_rgba(255,255,255,0.65)] border-2 border-[#fef08a] border-b-[5px] border-b-[#92400e] active:border-b-2 cursor-pointer"
              >
                {t('play', lang)}
              </button>

              <div className="w-full flex flex-col items-center gap-2">
                {firebaseUser ? (
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <div
                      data-testid="google-login-btn"
                      className="px-3.5 py-2 rounded-xl bg-[#0b1f3a]/85 backdrop-blur-md text-white font-semibold text-xs sm:text-sm shadow-lg border border-white/25 flex items-center gap-2 max-w-full"
                    >
                      <span className="w-2.5 h-2.5 rounded-full bg-[#22c55e] ring-2 ring-[#22c55e]/30 shrink-0" />
                      <span className="truncate max-w-[210px] sm:max-w-[260px]">
                        {firebaseUser.email ||
                          firebaseUser.displayName ||
                          (lang === 'en' ? 'Google Account' : 'Cuenta Google')}{' '}
                        · {t('cloudActive', lang)}
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={authLoading}
                      onClick={handleGoogleSignOut}
                      className="btn-arcade px-3.5 py-2 rounded-xl bg-white/95 hover:bg-white text-[#b91c1c] font-bold text-xs shadow-md border border-[#fecaca] cursor-pointer shrink-0"
                    >
                      {t('signOut', lang)}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    data-testid="google-login-btn"
                    disabled={authLoading}
                    onClick={handleGoogleSignIn}
                    className="btn-arcade px-5 py-2 rounded-xl bg-white/95 hover:bg-white text-[#0f172a] font-semibold text-xs sm:text-sm shadow-[0_6px_18px_rgba(4,14,33,0.45)] border border-white/80 flex items-center gap-2.5 cursor-pointer disabled:opacity-70"
                  >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                      <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
                    </svg>
                    <span>
                      {authLoading
                        ? t('connectingGoogle', lang)
                        : t('loginGoogle', lang)}
                    </span>
                  </button>
                )}
                {authError && (
                  <p className="text-xs font-bold text-[#fecaca] bg-[#7f1d1d]/95 px-3 py-1.5 rounded-lg border border-[#ef4444] text-center shadow-md">
                    {authError}
                  </p>
                )}
              </div>

              <p className="mt-0.5 text-xs sm:text-sm font-semibold text-sky-50/95 tracking-wide text-center leading-snug">
                {t('pressHookToFish', lang)}
              </p>

              {!isAppMode && (
                <a
                  href="#editorial-guide"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-200 hover:text-white underline underline-offset-4 transition-colors"
                >
                  <span>
                    {lang === 'en'
                      ? EDITORIAL_HEADER_COPY.heroScrollCtaEn
                      : EDITORIAL_HEADER_COPY.heroScrollCtaEs}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </section>

          {!isAppMode && (
            <EditorialPortal
              lang={lang}
              onStartGame={startGame}
              onScrollToTop={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            />
          )}
        </>
      )}

      {/* PLAYING HUD */}
      {mode === 'playing' && (
        <div className="fixed inset-0 pointer-events-none flex flex-col justify-between p-1.5 sm:p-2.5 lg:p-3.5 pl-[max(0.375rem,env(safe-area-inset-left))] pr-[max(0.375rem,env(safe-area-inset-right))] pt-[max(0.375rem,env(safe-area-inset-top))] pb-[max(0.375rem,env(safe-area-inset-bottom))]">
          {/* Top Bar: Compact Left Counters & Right Navigation */}
          <div className="flex flex-col sm:flex-row [@media(max-height:460px)]:flex-row sm:items-start [@media(max-height:460px)]:items-center justify-between gap-1.5 sm:gap-2 xl:flex-nowrap w-full">
             {/* Left Counters: Catches, Coins, Backpack, Level/XP (plus active Boosts) */}
            <div className="flex items-center gap-1 sm:gap-1.5 flex-wrap min-w-0 max-w-full">
              <div
                data-testid="fish-counter"
                title={t('captures', lang)}
                className="h-7 sm:h-8 lg:h-9 flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2 lg:px-2.5 rounded-lg lg:rounded-xl bg-gradient-to-b from-white to-[#f1f5f9] border border-[#cbd5e1] shadow-[0_3px_8px_rgba(15,41,66,0.16)] whitespace-nowrap shrink-0"
              >
                <span className="lg:hidden text-[11px] leading-none" aria-hidden="true">
                  🐟
                </span>
                <span className="hidden lg:inline text-[10px] font-bold uppercase tracking-wider text-[#475569]">
                  {t('captures', lang)}
                </span>
                <span className="text-[11px] sm:text-xs lg:text-sm font-display font-extrabold text-[#0f2942] tabular-nums">
                  {fishCount}
                </span>
              </div>

              <div
                data-testid="coins-counter"
                className="h-7 sm:h-8 lg:h-9 flex items-center gap-1 px-1.5 sm:px-2 lg:px-2.5 rounded-lg lg:rounded-xl bg-gradient-to-b from-[#fefce8] to-[#fef3c7] border border-[#fcd34d] shadow-[0_3px_8px_rgba(217,119,6,0.18)] whitespace-nowrap shrink-0"
              >
                <CoinIcon size={13} />
                <span className="text-[11px] sm:text-xs lg:text-sm font-display font-extrabold text-[#92400e] tabular-nums">
                  {coins}
                </span>
              </div>

              <div
                data-testid="backpack-counter"
                data-backpack-full={backpackFull ? 'true' : 'false'}
                title={
                  backpackFull
                    ? `${t('backpackFullTitle', lang)} (${inventory.length}/${backpackCapacity})`
                    : t('backpack', lang)
                }
                className={`h-7 sm:h-8 lg:h-9 flex items-center gap-1 px-1.5 sm:px-2 lg:px-2.5 rounded-lg lg:rounded-xl border shadow-[0_3px_8px_rgba(15,41,66,0.16)] whitespace-nowrap shrink-0 ${
                  backpackFull
                    ? 'bg-gradient-to-b from-[#fef2f2] to-[#fee2e2] border-[#ef4444]'
                    : 'bg-gradient-to-b from-white to-[#f1f5f9] border-[#cbd5e1]'
                }`}
              >
                <span className="lg:hidden text-[11px] leading-none" aria-hidden="true">
                  🎒
                </span>
                <span className="hidden lg:inline text-[10px] font-bold uppercase tracking-wider text-[#475569]">
                  {t('backpack', lang)}
                </span>
                <span
                  className={`text-[11px] sm:text-xs lg:text-sm font-display font-extrabold tabular-nums ${
                    backpackFull ? 'text-[#dc2626]' : 'text-[#0f2942]'
                  }`}
                >
                  {inventory.length}/{backpackCapacity}
                </span>
              </div>

              {/* Exterior Level & XP Crest Button — Click/Tap opens Reward Road */}
              <div className="relative shrink-0">
                {levelUpGlowActive && (
                  <>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-1.5 rounded-2xl bg-gradient-to-r from-[#fef08a] via-[#f59e0b] to-[#fde047] opacity-85 blur-md animate-pulse"
                    />
                    <div
                      data-testid="level-xp-square-burst"
                      className="pointer-events-none absolute left-1/2 -translate-x-1/2 top-full mt-1 z-30 px-2 py-0.5 rounded-md bg-gradient-to-r from-[#fef08a] via-[#facc15] to-[#f59e0b] border border-white text-[#451a03] font-display font-extrabold text-[8px] sm:text-[9px] uppercase tracking-wider shadow-[0_4px_14px_rgba(250,204,21,0.9)] whitespace-nowrap flex items-center gap-1 animate-levelup-burst-badge"
                    >
                      <Sparkles className="w-2.5 h-2.5 text-[#78350f] shrink-0" />
                      <span>
                        {lang === 'en'
                          ? `LEVEL ${levelProgress.level} UP!`
                          : `¡SUBIDA NV. ${levelProgress.level}!`}
                      </span>
                      <Sparkles className="w-2.5 h-2.5 text-[#78350f] shrink-0" />
                    </div>
                  </>
                )}

                <button
                  type="button"
                  data-testid="level-xp-hud"
                  data-levelup-glow={levelUpGlowActive ? 'true' : 'false'}
                  onClick={() => {
                    sound.playClick();
                    setRewardRoadBanner('');
                    setLevelUpAlert(null);
                    setActivePanel((p) => (p === 'rewards' ? 'none' : 'rewards'));
                  }}
                  title={
                    lang === 'en'
                      ? `Level ${levelProgress.level} · ${formatNumber(levelProgress.currentLevelXp, lang)}/${formatNumber(levelProgress.xpForNextLevel, lang)} XP — Click to open Reward Road`
                      : `Nivel ${levelProgress.level} · ${formatNumber(levelProgress.currentLevelXp, lang)}/${formatNumber(levelProgress.xpForNextLevel, lang)} XP — Pulsa para abrir el Camino de Recompensas`
                  }
                  className={`group relative overflow-hidden pointer-events-auto h-7 sm:h-8 lg:h-9 flex items-center gap-1 sm:gap-1.5 pl-1 pr-1.5 sm:pr-2 lg:pr-2.5 rounded-lg lg:rounded-xl border whitespace-nowrap transition-all ${
                    levelUpGlowActive
                      ? 'cursor-pointer bg-gradient-to-r from-[#fef08a] via-[#facc15] to-[#f59e0b] hover:brightness-105 active:scale-95 border-2 border-white ring-2 sm:ring-4 ring-[#fde047] text-[#1e1b4b] animate-levelup-gold-glow'
                      : activePanel === 'rewards'
                        ? 'cursor-pointer bg-gradient-to-r from-[#312e81] via-[#4338ca] to-[#312e81] border-[#fde047] text-white shadow-[0_0_14px_rgba(250,204,21,0.45)] scale-[1.02]'
                        : 'cursor-pointer bg-gradient-to-r from-[#1e1b4b]/95 via-[#312e81]/95 to-[#1e1b4b]/95 hover:from-[#312e81] hover:to-[#3730a3] active:scale-95 border-[#818cf8] text-white shadow-[0_3px_10px_rgba(49,46,129,0.35)]'
                  }`}
                >
                  {levelUpGlowActive && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-transparent via-white/95 to-transparent animate-levelup-shimmer"
                    />
                  )}
                  {/* Level Medallion Crest */}
                  <span
                    data-testid="player-level-badge"
                    className={`relative z-10 h-5 sm:h-6 px-1 sm:px-1.5 rounded-md border inline-flex items-center gap-0.5 text-[10px] sm:text-[11px] lg:text-xs font-display font-extrabold tabular-nums shrink-0 ${
                      levelUpGlowActive
                        ? 'bg-gradient-to-b from-[#78350f] via-[#451a03] to-[#1e1b4b] border-[#fef9c3] text-[#fde047] shadow-[0_0_10px_rgba(254,240,138,0.85)]'
                        : 'bg-gradient-to-b from-[#fde047] via-[#f59e0b] to-[#d97706] border-[#fef9c3] text-[#1e1b4b] shadow-[inset_0_1px_0_rgba(255,255,255,0.65)]'
                    }`}
                  >
                    <Star
                      className={`w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0 ${
                        levelUpGlowActive
                          ? 'text-[#fde047] fill-[#fde047] animate-spin'
                          : 'text-[#78350f] fill-[#78350f]'
                      }`}
                    />
                    <span>
                      {lang === 'en' ? `LV ${levelProgress.level}` : `NV ${levelProgress.level}`}
                    </span>
                  </span>

                  {/* Glowing XP Progress Bar & Counter */}
                  <div className="relative z-10 flex flex-col gap-0.5 min-w-[42px] sm:min-w-[54px] lg:min-w-[68px] text-left">
                    <div
                      className={`w-full h-1.5 rounded-full border p-[1px] overflow-hidden shadow-inner ${
                        levelUpGlowActive
                          ? 'bg-[#451a03]/65 border-[#fef9c3]'
                          : 'bg-[#090d16]/85 border-white/20'
                      }`}
                    >
                      <div
                        data-testid="level-xp-bar-fill"
                        className={`h-full w-full origin-left rounded-full transition-transform duration-300 ease-out ${
                          levelUpGlowActive
                            ? 'bg-gradient-to-r from-[#ffffff] via-[#fef08a] to-[#fde047]'
                            : 'bg-gradient-to-r from-[#38bdf8] via-[#818cf8] to-[#fde047]'
                        }`}
                        style={{
                          transform: `scaleX(${levelProgress.progressRatio.toFixed(4)})`,
                        }}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-1">
                      <span
                        data-testid="level-xp-text"
                        className={`text-[8px] sm:text-[9px] lg:text-[10px] leading-none font-extrabold tabular-nums ${
                          levelUpGlowActive ? 'text-[#451a03]' : 'text-[#e0e7ff]'
                        }`}
                      >
                        {levelProgress.level >= MAX_PLAYER_LEVEL ? (
                          <span>MAX</span>
                        ) : (
                          <>
                            {formatNumber(levelProgress.currentLevelXp, lang)}/
                            {formatNumber(levelProgress.xpForNextLevel, lang)}
                            <span className="hidden sm:inline"> XP</span>
                          </>
                        )}
                      </span>
                      <Trophy
                        className={`w-2.5 h-2.5 shrink-0 group-hover:scale-110 transition-transform ${
                          levelUpGlowActive ? 'text-[#78350f]' : 'text-[#fde047] opacity-90'
                        }`}
                      />
                    </div>
                  </div>

                  {unclaimedLevelRewardsCount > 0 && (
                    <span
                      data-testid="level-reward-unclaimed-badge"
                      className="relative z-10 ml-0.5 px-1 py-0.5 rounded bg-gradient-to-b from-[#4ade80] to-[#16a34a] border border-[#bbf7d0] text-[#052e16] font-display font-extrabold text-[8px] sm:text-[9px] leading-none tabular-nums shadow-sm animate-pulse"
                    >
                      !{unclaimedLevelRewardsCount}
                    </span>
                  )}
                </button>

                {lastXpGain && !levelUpGlowActive && (
                  <div
                    key={lastXpGain.key}
                    data-testid="xp-gain-toast"
                    className="pointer-events-none absolute left-1 top-full mt-1 z-30 px-2 py-0.5 rounded-lg bg-[#312e81]/95 border border-[#fde047] text-[#fef08a] font-display font-extrabold text-[9px] sm:text-[10px] tabular-nums shadow-md whitespace-nowrap animate-ui-pop"
                  >
                    +{formatNumber(lastXpGain.amount, lang)} XP
                  </div>
                )}
              </div>

              {(luckSecondsLeft > 0 || totalEffectiveHudLuck > 1) && (
                <button
                  type="button"
                  data-testid="luck-boost-badge"
                  data-total-luck={totalEffectiveHudLuck}
                  onClick={() => {
                    if (isCurrentUserAdmin) {
                      sound.playClick();
                      setShowAdminCommandModal(true);
                    }
                  }}
                  title={
                    isCurrentUserAdmin
                      ? lang === 'en'
                        ? `🍀 Total Luck x${totalEffectiveHudLuck} active. Click to open Admin console.`
                        : `🍀 Suerte Total x${totalEffectiveHudLuck} activa. Haz clic para abrir consola de Admin.`
                      : lang === 'en'
                        ? `🍀 Total Luck x${totalEffectiveHudLuck} active (all luck sources multiplied)`
                        : `🍀 Suerte Total x${totalEffectiveHudLuck} activa (todas las fuentes multiplicadas)`
                  }
                  className={`pointer-events-auto h-7 sm:h-8 lg:h-9 flex items-center gap-1 px-1.5 sm:px-2 rounded-lg lg:rounded-xl bg-gradient-to-b from-[#dcfce7] to-[#bbf7d0] border border-[#22c55e] shadow-[0_3px_8px_rgba(34,197,94,0.22)] whitespace-nowrap text-left shrink-0 ${
                    isCurrentUserAdmin
                      ? 'cursor-pointer hover:brightness-105 active:scale-95 transition-transform'
                      : 'cursor-default'
                  }`}
                >
                  <span className="text-[11px] sm:text-xs leading-none">🍀</span>
                  <span className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider text-[#166534] tabular-nums">
                    x{totalEffectiveHudLuck}
                  </span>
                  {luckSecondsLeft > 0 && (
                    <span className="text-[10px] sm:text-xs font-display font-extrabold text-[#14532d] tabular-nums">
                      {formatLuckTimeRemaining(luckSecondsLeft)}
                    </span>
                  )}
                </button>
              )}

              {/* Active Equipped Worm Bait HUD Badge */}
              {equippedBaitId &&
                ((baitInventory[equippedBaitId] ?? 0) > 0 || activeBaitCharges > 0) &&
                (() => {
                  const activeWorm = getWormBaitById(equippedBaitId);
                  const remainingCasts = getTotalBaitCastsAvailable(
                    equippedBaitId,
                    baitInventory,
                    equippedBaitId,
                    activeBaitCharges
                  );
                  return (
                    <button
                      type="button"
                      data-testid="active-worm-hud-badge"
                      onClick={() => {
                        sound.playClick();
                        setRodsStallTab('baits');
                        setMarketStallModal('rods');
                      }}
                      title={
                        lang === 'en'
                          ? `${activeWorm.nameEn} equipped (${remainingCasts} casts left)`
                          : `${activeWorm.nameEs} equipado (${remainingCasts} tiradas restantes)`
                      }
                      className="pointer-events-auto h-7 sm:h-8 lg:h-9 flex items-center gap-1 px-1.5 sm:px-2 rounded-lg lg:rounded-xl bg-gradient-to-b from-[#fef3c7] to-[#fde68a] border border-[#f59e0b] shadow-[0_3px_8px_rgba(245,158,11,0.2)] whitespace-nowrap cursor-pointer hover:brightness-105 active:scale-95 transition-transform shrink-0 max-w-[118px] sm:max-w-[144px] lg:max-w-none"
                    >
                      <WormBaitIllustrationSvg baitId={equippedBaitId} size={18} />
                      <div className="flex flex-col text-left leading-none gap-0.5 min-w-0">
                        <span className="text-[8px] sm:text-[9px] font-display font-extrabold text-[#78350f] truncate">
                          {lang === 'en' ? activeWorm.nameEn : activeWorm.nameEs}
                        </span>
                        <span className="text-[8px] font-extrabold text-[#b45309] tabular-nums">
                          {activeWorm.luckMultiplier}x · {remainingCasts}{' '}
                          {lang === 'en' ? 'casts' : 'tir.'}
                        </span>
                      </div>
                    </button>
                  );
                })()}
            </div>

            {/* Right Controls: Single Official Parchment Map Button, Navigation & Pause (Audio inside Pause) */}
            <div className="flex items-center justify-between sm:justify-end gap-1 sm:gap-1.5 gap-y-1.5 pointer-events-auto flex-wrap lg:flex-nowrap w-full sm:w-auto sm:ml-auto max-w-full relative z-20">
              {/* Official Map Button (Parchment Scroll of the Three Realms: El Cielo, La Tierra, El Inframundo + Forest Cabin) */}
              <div className="relative shrink-0">
                <button
                  type="button"
                  data-testid="open-parchment-map-btn"
                  disabled={tutorialStep > 0 || isWalkingScene || isTransitioningWorld}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    if (tutorialStep > 0 || isWalkingScene || isTransitioningWorld) return;
                    sound.playClick();
                    setIsParchmentMapOpen(true);
                  }}
                  title={
                    lang === 'en'
                      ? 'Official Parchment Map (The Three Realms)'
                      : 'Mapa Oficial en Pergamino (Los Tres Reinos)'
                  }
                  className={`btn-arcade btn-shine h-9 sm:h-8 lg:h-9 [@media(max-height:460px)]:h-8 px-2.5 sm:px-3 flex items-center gap-1.5 rounded-lg lg:rounded-xl bg-gradient-to-b from-[#d97706] via-[#b45309] to-[#78350f] text-amber-100 font-display font-extrabold text-[11px] lg:text-xs border border-amber-300 shadow-[0_3px_10px_rgba(120,53,15,0.45)] whitespace-nowrap shrink-0 ${
                    tutorialStep > 0 || isWalkingScene || isTransitioningWorld
                      ? 'opacity-50 cursor-not-allowed'
                      : 'cursor-pointer'
                  }`}
                >
                  <Compass className="w-3.5 h-3.5 text-amber-200 shrink-0" />
                  <span>{lang === 'en' ? 'Map' : 'Mapa'}</span>
                  <span className="px-1.5 py-0.2 rounded bg-black/30 text-[9px] text-amber-200 font-black uppercase tracking-wider hidden sm:inline">
                    {world === 'underworld'
                      ? lang === 'en'
                        ? 'Underworld'
                        : 'Inframundo'
                      : world === 'sky'
                        ? lang === 'en'
                          ? 'Sky'
                          : 'Cielo'
                        : lang === 'en'
                          ? 'Earth'
                          : 'Tierra'}
                  </span>
                </button>
              </div>

              <div className="relative shrink-0">
                <button
                  type="button"
                  data-testid="open-index-btn"
                  disabled={tutorialStep > 0 && tutorialStep !== 3}
                  title={
                    world === 'underworld'
                      ? lang === 'en'
                        ? 'Underworld Fishing Index'
                        : 'Índice del Inframundo'
                      : world === 'sky'
                        ? lang === 'en'
                          ? 'Sky Sanctuary Fishing Index'
                          : 'Índice del Santuario del Cielo'
                        : lang === 'en'
                          ? 'Fishing Index'
                          : 'Índice de Pesca'
                  }
                  onClick={(e) => {
                    e.currentTarget.blur();
                    if (tutorialStep > 0 && tutorialStep !== 3) return;
                    sound.playClick();
                    setIndexTab(world);
                    setActivePanel((p) => (p === 'index' ? 'none' : 'index'));
                  }}
                  className={`btn-arcade btn-shine h-9 sm:h-8 lg:h-9 [@media(max-height:460px)]:h-8 px-2 sm:px-2 lg:px-2.5 flex items-center gap-1 rounded-lg lg:rounded-xl font-display font-extrabold text-[11px] lg:text-xs border border-white shadow-[0_3px_10px_rgba(15,41,66,0.25)] text-white whitespace-nowrap shrink-0 ${
                    world === 'underworld'
                      ? 'bg-gradient-to-b from-[#f87171] via-[#dc2626] to-[#991b1b]'
                      : world === 'sky'
                        ? 'bg-gradient-to-b from-[#38bdf8] via-[#0284c7] to-[#0369a1]'
                        : 'bg-gradient-to-b from-[#34d399] via-[#10b981] to-[#059669]'
                  } ${
                    tutorialStep === 3 && activePanel === 'none'
                      ? 'animate-tutorial-glow ring-4 ring-yellow-300/90 cursor-pointer'
                      : tutorialStep > 0 && tutorialStep !== 3
                        ? 'opacity-50 cursor-not-allowed'
                        : 'cursor-pointer'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5 shrink-0" />
                  <span>{t('index', lang)}</span>
                </button>
                {tutorialStep === 3 && activePanel === 'none' && (
                  <div className="pointer-events-none absolute top-full left-1/2 -translate-x-1/2 mt-2 flex flex-col items-center z-50 animate-tutorial-arrow-up">
                    <div className="flex items-center gap-1 text-[#fde047] drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]">
                      <Sparkles className="w-3.5 h-3.5 animate-tutorial-sparkle" />
                      <ArrowUp className="w-6 h-6 stroke-[3]" />
                      <Sparkles className="w-3.5 h-3.5 animate-tutorial-sparkle" />
                    </div>
                    <span className="mt-0.5 px-2.5 py-1 rounded-lg bg-gradient-to-r from-[#fef08a] to-[#facc15] text-[#1e1b4b] font-display font-extrabold text-[11px] border border-white shadow-lg whitespace-nowrap">
                      {t('openIndexPrompt', lang)}
                    </span>
                  </div>
                )}
              </div>

              <div className="relative shrink-0">
                <button
                  type="button"
                  data-testid="open-market-btn"
                  disabled={
                    (tutorialStep > 0 && tutorialStep !== 4) ||
                    isWalkingScene ||
                    (tutorialStep === 4 &&
                      scene === 'market' &&
                      marketTutorialSubStep !== 'pvp' &&
                      marketTutorialSubStep !== 'returning')
                  }
                  onClick={(e) => {
                    e.currentTarget.blur();
                    if ((tutorialStep > 0 && tutorialStep !== 4) || isWalkingScene) return;
                    if (
                      tutorialStep === 4 &&
                      scene === 'market' &&
                      marketTutorialSubStep !== 'pvp' &&
                      marketTutorialSubStep !== 'returning'
                    ) {
                      return;
                    }
                    sound.playClick();
                    setActivePanel('none');
                    setMarketStallModal('none');
                    if (scene === 'dock') {
                      if (tutorialStep === 4) {
                        setMarketTutorialSubStep('go_to_market');
                      }
                      setWalkRequest({ id: Date.now(), target: 'market' });
                    } else {
                      if (tutorialStep === 4) {
                        setMarketTutorialSubStep('returning');
                      }
                      setWalkRequest({ id: Date.now(), target: 'dock' });
                    }
                  }}
                  className={`btn-arcade btn-shine h-9 sm:h-8 lg:h-9 [@media(max-height:460px)]:h-8 px-2 sm:px-2 lg:px-2.5 flex items-center gap-1 rounded-lg lg:rounded-xl ${
                    scene === 'market'
                      ? 'bg-gradient-to-b from-[#f59e0b] via-[#d97706] to-[#b45309] text-[#1e1b4b] border-[#fef08a] shadow-[0_3px_10px_rgba(245,158,11,0.42)]'
                      : 'bg-gradient-to-b from-[#38bdf8] via-[#0284c7] to-[#0369a1] text-white border-white shadow-[0_3px_10px_rgba(2,132,199,0.38)]'
                  } font-display font-extrabold text-[11px] lg:text-xs border whitespace-nowrap shrink-0 ${
                    tutorialStep === 4 &&
                    activePanel === 'none' &&
                    !isWalkingScene &&
                    (scene === 'dock' || marketTutorialSubStep === 'pvp')
                      ? 'animate-tutorial-glow ring-4 ring-yellow-300/90 cursor-pointer'
                      : (tutorialStep > 0 && tutorialStep !== 4) ||
                          isWalkingScene ||
                          (tutorialStep === 4 &&
                            scene === 'market' &&
                            marketTutorialSubStep !== 'pvp' &&
                            marketTutorialSubStep !== 'returning')
                        ? 'opacity-60 cursor-not-allowed'
                        : 'cursor-pointer'
                  }`}
                >
                  <Store className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {isWalkingScene
                      ? lang === 'en'
                        ? 'Walking...'
                        : 'Andando...'
                      : scene === 'market'
                        ? world === 'underworld'
                          ? lang === 'en'
                            ? 'Fish →'
                            : 'Pescar →'
                          : lang === 'en'
                            ? 'Dock →'
                            : 'Muelle →'
                        : `${t('market', lang)} (${inventory.length})`}
                  </span>
                </button>
                {tutorialStep === 4 &&
                  scene === 'dock' &&
                  !isWalkingScene &&
                  activePanel === 'none' && (
                    <div className="pointer-events-none absolute top-full left-1/2 -translate-x-1/2 mt-2 flex flex-col items-center z-50 animate-tutorial-arrow-up">
                      <div className="flex items-center gap-1 text-[#fde047] drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]">
                        <Sparkles className="w-3.5 h-3.5 animate-tutorial-sparkle" />
                        <ArrowUp className="w-6 h-6 stroke-[3]" />
                        <Sparkles className="w-3.5 h-3.5 animate-tutorial-sparkle" />
                      </div>
                      <span className="mt-0.5 px-2.5 py-1 rounded-lg bg-gradient-to-r from-[#fef08a] to-[#facc15] text-[#1e1b4b] font-display font-extrabold text-[11px] border border-white shadow-lg whitespace-nowrap">
                        {t('openMarketPrompt', lang)}
                      </span>
                    </div>
                  )}
              </div>

              {(() => {
                const currentDaily = ensureDailyQuestsCurrent(dailyQuests);
                const claimableCount = currentDaily.quests.filter(
                  (q) => q.progress >= q.target && !q.claimed
                ).length;
                return (
                  <div className="relative shrink-0">
                    <button
                      type="button"
                      data-testid="open-profile-btn"
                      disabled={tutorialStep > 0 && tutorialStep !== 5}
                      onClick={(e) => {
                        e.currentTarget.blur();
                        if (tutorialStep > 0 && tutorialStep !== 5) return;
                        sound.playClick();
                        setActivePanel((p) => (p === 'profile' ? 'none' : 'profile'));
                      }}
                      className={`btn-arcade btn-shine relative h-9 sm:h-8 lg:h-9 [@media(max-height:460px)]:h-8 px-2 sm:px-2 lg:px-2.5 flex items-center gap-1 rounded-lg lg:rounded-xl bg-gradient-to-b from-[#64748b] via-[#475569] to-[#334155] text-white font-display font-extrabold text-[11px] lg:text-xs border border-white shadow-[0_3px_10px_rgba(30,41,59,0.38)] whitespace-nowrap shrink-0 ${
                        tutorialStep === 5 && activePanel === 'none'
                          ? 'animate-tutorial-glow ring-4 ring-yellow-300/90 cursor-pointer'
                          : tutorialStep > 0 && tutorialStep !== 5
                            ? 'opacity-50 cursor-not-allowed'
                            : 'cursor-pointer'
                      }`}
                    >
                      <span className="text-xs sm:text-sm leading-none flex items-center">
                        {renderAvatar(avatar, 15)}
                      </span>
                      <span>{t('menu', lang)}</span>
                      {claimableCount > 0 && tutorialStep === 0 && (
                        <span
                          data-testid="menu-quests-claimable-badge"
                          className="ml-0.5 px-1 py-0.5 rounded bg-[#dc2626] text-white text-[8px] sm:text-[9px] font-black leading-none border border-white animate-pulse"
                        >
                          {claimableCount}
                        </span>
                      )}
                    </button>
                    {tutorialStep === 5 && activePanel === 'none' && (
                      <div className="pointer-events-none absolute top-full right-0 mt-2 flex flex-col items-end z-50 animate-tutorial-arrow-up">
                        <div className="flex items-center gap-1 pr-3 text-[#fde047] drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]">
                          <Sparkles className="w-3.5 h-3.5 animate-tutorial-sparkle" />
                          <ArrowUp className="w-6 h-6 stroke-[3]" />
                          <Sparkles className="w-3.5 h-3.5 animate-tutorial-sparkle" />
                        </div>
                        <span className="mt-0.5 px-2.5 py-1 rounded-lg bg-gradient-to-r from-[#fef08a] to-[#facc15] text-[#1e1b4b] font-display font-extrabold text-[11px] border border-white shadow-lg whitespace-nowrap">
                          {t('openMenuPrompt', lang)}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })()}

              <div className="relative shrink-0">
                <button
                  type="button"
                  data-testid="hud-audio-btn"
                  tabIndex={-1}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    sound.playClick();
                    setShowAudioPopover((v) => !v);
                  }}
                  aria-label={lang === 'en' ? 'Audio controls' : 'Controles de audio'}
                  title={lang === 'en' ? 'Audio: SFX & Music' : 'Audio: Efectos y Música'}
                  className="btn-arcade w-9 h-9 sm:w-8 sm:h-8 lg:w-9 lg:h-9 [@media(max-height:460px)]:w-8 [@media(max-height:460px)]:h-8 flex items-center justify-center rounded-lg lg:rounded-xl bg-gradient-to-b from-white to-[#e2e8f0] hover:to-[#cbd5e1] border border-[#cbd5e1] text-[#1e3a5f] shadow-md cursor-pointer shrink-0"
                >
                  {muted && musicMuted ? (
                    <VolumeX className="w-4 h-4 text-[#dc2626]" />
                  ) : (
                    <Volume2 className="w-4 h-4 text-[#0284c7]" />
                  )}
                </button>
                {showAudioPopover && (
                  <div
                    data-testid="hud-audio-popover"
                    className="pointer-events-auto absolute top-full right-0 mt-2 w-60 rounded-2xl bg-white/97 border-2 border-[#cbd5e1] shadow-2xl p-3 z-50 flex flex-col gap-2.5 text-[#0f2942]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display font-extrabold text-xs uppercase tracking-wider text-[#475569]">
                        {lang === 'en' ? 'Audio Controls' : 'Controles de Audio'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowAudioPopover(false)}
                        className="p-0.5 rounded hover:bg-[#e2e8f0] text-[#64748b] cursor-pointer"
                        aria-label={lang === 'en' ? 'Close audio panel' : 'Cerrar audio'}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <button
                          type="button"
                          data-testid="hud-sfx-toggle"
                          onClick={toggleMute}
                          className="inline-flex items-center gap-1.5 cursor-pointer hover:text-[#0284c7]"
                        >
                          {muted ? <VolumeX className="w-3.5 h-3.5 text-[#dc2626]" /> : <Volume2 className="w-3.5 h-3.5 text-[#16a34a]" />}
                          <span>{lang === 'en' ? 'SFX' : 'Efectos'}</span>
                        </button>
                        <span className="text-[11px] tabular-nums text-[#64748b]">
                          {muted ? 'Off' : `${Math.round(sfxVolume * 100)}%`}
                        </span>
                      </div>
                      <input
                        type="range"
                        data-testid="hud-sfx-slider"
                        min={0}
                        max={100}
                        value={muted ? 0 : Math.round(sfxVolume * 100)}
                        onChange={(e) => handleSfxVolumeChange(Number(e.target.value) / 100)}
                        className="w-full accent-[#16a34a] cursor-pointer h-1.5"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <button
                          type="button"
                          data-testid="hud-music-toggle"
                          onClick={toggleMusicMute}
                          className="inline-flex items-center gap-1.5 cursor-pointer hover:text-[#0284c7]"
                        >
                          <Music className={`w-3.5 h-3.5 ${musicMuted ? 'text-[#dc2626]' : 'text-[#0284c7]'}`} />
                          <span>{lang === 'en' ? 'Music' : 'Música'}</span>
                        </button>
                        <span className="text-[11px] tabular-nums text-[#64748b]">
                          {musicMuted ? 'Off' : `${Math.round(musicVolume * 100)}%`}
                        </span>
                      </div>
                      <input
                        type="range"
                        data-testid="hud-music-slider"
                        min={0}
                        max={100}
                        value={musicMuted ? 0 : Math.round(musicVolume * 100)}
                        onChange={(e) => handleMusicVolumeChange(Number(e.target.value) / 100)}
                        className="w-full accent-[#0284c7] cursor-pointer h-1.5"
                      />
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                data-testid="pause-btn"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  sound.playClick();
                  setShowAudioPopover(false);
                  setMode('paused');
                }}
                aria-label={lang === 'en' ? 'Pause and audio settings' : 'Pausa y audio'}
                title={lang === 'en' ? 'Pause · Music & Sound' : 'Pausa · Música y Sonido'}
                className="btn-arcade w-9 h-9 sm:w-8 sm:h-8 lg:w-9 lg:h-9 [@media(max-height:460px)]:w-8 [@media(max-height:460px)]:h-8 flex items-center justify-center rounded-lg lg:rounded-xl bg-gradient-to-b from-white to-[#e2e8f0] hover:to-[#cbd5e1] border border-[#cbd5e1] text-[#1e3a5f] shadow-md cursor-pointer shrink-0"
              >
                <Pause className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Bottom Action Button (only on the Dock while not walking) */}
          {scene === 'dock' && !isWalkingScene ? (
          <div className="flex flex-col items-center gap-1.5 sm:gap-2 mb-1 sm:mb-2">
            {backpackFull &&
              (phase === 'IDLE' || phase === 'CAUGHT' || phase === 'MISSED') &&
              activePanel === 'none' &&
              !activeMinigame &&
              !failedMinigameCatch &&
              tutorialStep < 3 && (
                <div
                  key={`backpack-full-${backpackFullAlertPulse}`}
                  data-testid="backpack-full-alert"
                  className="pointer-events-auto max-w-[94vw] sm:max-w-lg rounded-xl bg-gradient-to-r from-[#fef2f2]/95 via-[#fee2e2]/95 to-[#fef2f2]/95 border-2 border-[#ef4444] px-3 py-1.5 sm:px-3.5 sm:py-2 shadow-[0_8px_22px_rgba(185,28,28,0.3)] flex items-center justify-between gap-2.5 animate-ui-pop"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <AlertTriangle className="w-4 h-4 text-[#dc2626] shrink-0" />
                    <div className="min-w-0 text-left leading-tight">
                      <div className="font-display font-extrabold text-[11px] sm:text-xs text-[#991b1b] flex items-center gap-1.5 flex-wrap">
                        <span>{t('backpackFullTitle', lang)}</span>
                        <span className="tabular-nums font-black">
                          ({inventory.length}/{backpackCapacity})
                        </span>
                      </div>
                      <p className="text-[10px] sm:text-[11px] font-semibold text-[#7f1d1d] leading-snug">
                        {backpackFullLostNotice
                          ? lang === 'en'
                            ? 'Catch could not be stored because your backpack is full.'
                            : 'No se pudo guardar la captura porque tu mochila está llena.'
                          : t('backpackFullDesc', lang)}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    data-testid="backpack-full-market-btn"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      sound.playClick();
                      setMarketSectionTab('sell');
                      setActivePanel('market');
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-gradient-to-b from-[#dc2626] to-[#991b1b] hover:brightness-110 border border-[#fca5a5] text-white font-display font-extrabold text-[10px] sm:text-[11px] whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
                  >
                    {t('goToMarket', lang)}
                  </button>
                </div>
              )}

            <div className="relative flex flex-col items-center">
              {((tutorialStep === 1 && phase === 'IDLE') ||
                (tutorialStep === 2 &&
                  (phase === 'BITING' || phase === 'IDLE' || phase === 'MISSED'))) &&
                activePanel === 'none' &&
                !activeMinigame &&
                !failedMinigameCatch && (
                  <div className="pointer-events-none absolute bottom-full mb-2 sm:mb-3 flex flex-col items-center z-40 animate-tutorial-arrow-down">
                    <span className="px-3 sm:px-3.5 py-1 sm:py-1.5 rounded-xl bg-gradient-to-r from-[#fef08a] to-[#facc15] text-[#1e1b4b] font-display font-extrabold text-[11px] sm:text-sm border-2 border-white shadow-[0_6px_20px_rgba(250,204,21,0.85)] whitespace-nowrap flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#b45309] animate-tutorial-sparkle" />
                      <span>
                        {tutorialStep === 1
                          ? t('tapToCastPrompt', lang)
                          : phase === 'BITING'
                            ? t('tapToReelPrompt', lang)
                            : t('tapToCastAgainPrompt', lang)}
                      </span>
                      <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#b45309] animate-tutorial-sparkle" />
                    </span>
                    <ArrowDown className="w-6 h-6 sm:w-7 sm:h-7 text-[#fde047] stroke-[3] mt-1 drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]" />
                  </div>
                )}

              <button
                type="button"
                data-testid="fish-action-btn"
                data-backpack-full={backpackFull ? 'true' : 'false'}
                onClick={(e) => {
                  e.currentTarget.blur();
                  handleAction();
                }}
                disabled={phase === 'CASTING' || tutorialStep >= 3}
                className={`btn-arcade btn-shine pointer-events-auto inline-flex items-center justify-center gap-2 sm:gap-2.5 min-h-[46px] sm:min-h-0 px-5 py-2.5 sm:px-7 sm:py-3 lg:px-8 lg:py-4 [@media(max-height:460px)]:min-h-[38px] [@media(max-height:460px)]:py-2 [@media(max-height:460px)]:px-5 rounded-xl sm:rounded-2xl font-display font-extrabold text-sm sm:text-base lg:text-lg [@media(max-height:460px)]:text-sm tracking-wide border-2 border-b-[4px] sm:border-b-[5px] active:border-b-2 max-w-[92vw] sm:max-w-none whitespace-normal text-center leading-tight ${
                  tutorialStep >= 3 || phase === 'CASTING'
                    ? 'opacity-45 cursor-not-allowed'
                    : backpackFull && (phase === 'IDLE' || phase === 'MISSED')
                      ? 'cursor-not-allowed'
                      : 'cursor-pointer'
                } ${
                  phase === 'BITING'
                    ? 'animate-pulse ring-4 ring-yellow-300/80 shadow-[0_0_32px_rgba(253,224,71,0.85)]'
                    : ''
                } ${
                  ((tutorialStep === 1 && phase === 'IDLE') ||
                    (tutorialStep === 2 &&
                      (phase === 'BITING' || phase === 'IDLE' || phase === 'MISSED'))) &&
                  activePanel === 'none'
                    ? 'animate-tutorial-glow ring-4 ring-yellow-300/90'
                    : ''
                } ${
                  phase === 'BITING'
                    ? pendingCatch?.species.rarity === 'Épica'
                      ? 'bg-gradient-to-b from-[#c084fc] to-[#7e22ce] border-[#f3e8ff] text-white shadow-[0_0_24px_rgba(168,85,247,0.75)] scale-105'
                      : pendingCatch?.species.rarity === 'Mítica'
                        ? 'bg-gradient-to-b from-[#f87171] to-[#dc2626] border-[#fee2e2] text-white shadow-[0_0_24px_rgba(239,68,68,0.75)] scale-105'
                        : pendingCatch?.species.rarity === 'Legendaria'
                          ? 'bg-gradient-to-b from-[#fde047] to-[#ca8a04] border-[#fef9c3] text-[#1e1b4b] shadow-[0_0_26px_rgba(234,179,8,0.85)] scale-105'
                          : pendingCatch?.species.rarity === 'Secreto'
                            ? 'bg-gradient-to-b from-[#334155] to-[#0f172a] border-[#94a3b8] text-white shadow-[0_0_24px_rgba(15,23,42,0.85)] scale-105'
                            : pendingCatch?.species.rarity === 'Secreto Abisal'
                              ? 'bg-gradient-to-b from-[#67e8f9] to-[#0891b2] border-[#cffafe] text-[#083344] shadow-[0_0_28px_rgba(34,211,238,0.9)] scale-105'
                              : 'bg-gradient-to-b from-[#fbbf24] to-[#d97706] border-[#fef08a] text-[#1e1b4b] shadow-[0_0_24px_rgba(245,158,11,0.7)] scale-105'
                    : phase === 'CAUGHT'
                      ? 'bg-gradient-to-b from-[#38bdf8] to-[#0284c7] border-[#bae6fd] text-white shadow-[0_6px_20px_rgba(2,132,199,0.5)]'
                      : backpackFull && (phase === 'IDLE' || phase === 'MISSED')
                        ? 'bg-gradient-to-b from-[#dc2626] to-[#991b1b] border-[#fca5a5] text-white shadow-[0_6px_20px_rgba(185,28,28,0.45)]'
                        : phase === 'MISSED'
                          ? 'bg-gradient-to-b from-[#94a3b8] to-[#64748b] border-[#cbd5e1] text-white shadow-md'
                          : 'bg-gradient-to-b from-[#2563eb] to-[#1e3a8a] hover:from-[#3b82f6] hover:to-[#1e40af] border-[#93c5fd] text-white shadow-[0_6px_20px_rgba(37,99,235,0.45)]'
                }`}
              >
                {hasWizardWand ? (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                    className={`w-6 h-6 shrink-0 ${
                      phase === 'BITING' ? 'animate-bounce' : ''
                    }`}
                  >
                    <line
                      x1="4"
                      y1="20"
                      x2="15"
                      y2="9"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                    <path
                      d="M17.5 3L18.6 5.6L21.2 6.7L18.6 7.8L17.5 10.4L16.4 7.8L13.8 6.7L16.4 5.6L17.5 3Z"
                      fill="#fde047"
                      stroke="currentColor"
                      strokeWidth="1.2"
                      strokeLinejoin="round"
                    />
                    <circle cx="11" cy="5" r="1.2" fill="#fde047" />
                    <circle cx="20" cy="13" r="1.2" fill="#fde047" />
                  </svg>
                ) : (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                    className={`w-6 h-6 shrink-0 ${
                      phase === 'BITING' ? 'animate-bounce' : ''
                    }`}
                  >
                    <circle cx="14" cy="4.5" r="2" stroke="currentColor" strokeWidth="2.2" />
                    <path
                      d="M14 6.5V14.5C14 17.5376 11.5376 20 8.5 20C5.46243 20 3 17.5376 3 14.5V13L5.8 14.8"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
                <span>{actionLabel}</span>
              </button>
            </div>
          </div>
          ) : (
            <div className="mb-2" />
          )}
        </div>
      )}

      {/* LEVEL UP CELEBRATION BANNER (Large, Golden, Unmistakable) */}
      {mode === 'playing' && levelUpAlert && !activeMinigame && (
        <div
          key={`level-up-${levelUpAlert.key}`}
          className="fixed left-1/2 -translate-x-1/2 top-[5.5rem] sm:top-16 [@media(max-height:460px)]:top-11 z-40 pointer-events-none px-3 w-full max-w-[92vw] sm:max-w-md flex justify-center"
        >
          <button
            type="button"
            data-testid="level-up-banner"
            onClick={() => {
              sound.playClick();
              setLevelUpAlert(null);
              setRewardRoadBanner('');
              setActivePanel('rewards');
            }}
            className="pointer-events-auto relative overflow-hidden w-full max-w-[380px] rounded-2xl bg-gradient-to-br from-[#1e1b4b]/98 via-[#312e81]/98 to-[#451a03]/98 border-2 border-[#fde047] px-4 py-3 text-left text-white shadow-[0_16px_44px_rgba(15,23,42,0.72),0_0_36px_rgba(250,204,21,0.58)] flex items-center gap-3.5 cursor-pointer animate-ui-pop hover:brightness-105 transition-transform active:scale-98"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-transparent via-[#fef08a]/30 to-transparent animate-levelup-shimmer"
            />
            <div className="relative w-14 h-14 rounded-2xl bg-gradient-to-b from-[#fef9c3] via-[#facc15] to-[#d97706] border-2 border-white shadow-[0_4px_16px_rgba(250,204,21,0.75)] flex flex-col items-center justify-center shrink-0 text-[#451a03]">
              <span className="text-[9px] font-black uppercase tracking-wider leading-none">
                {lang === 'en' ? 'LEVEL' : 'NIVEL'}
              </span>
              <span className="font-display font-extrabold text-2xl leading-none tabular-nums mt-0.5">
                {levelUpAlert.newLevel}
              </span>
            </div>
            <div className="flex-1 min-w-0 flex flex-col gap-0.5">
              <div className="flex items-center gap-1.5 flex-wrap">
                <Sparkles className="w-4 h-4 text-[#fde047] shrink-0 animate-tutorial-sparkle" />
                <span className="font-display font-extrabold text-sm sm:text-base tracking-wide text-[#fde047] uppercase">
                  {lang === 'en' ? 'LEVEL UP!' : '¡SUBIDA DE NIVEL!'}
                </span>
                {levelUpAlert.levelsGained > 1 && (
                  <span className="px-1.5 py-0.5 rounded-md bg-[#fbbf24] text-[#1e1b4b] font-display font-black text-[10px]">
                    +{levelUpAlert.levelsGained}
                  </span>
                )}
              </div>
              <div className="font-display font-extrabold text-base sm:text-lg text-white leading-tight">
                {lang === 'en'
                  ? `Reached Level ${levelUpAlert.newLevel}!`
                  : `¡Has alcanzado el Nivel ${levelUpAlert.newLevel}!`}
              </div>
              <div className="flex items-center justify-between gap-2 flex-wrap pt-0.5">
                <span className="text-[11px] font-bold text-[#e0e7ff] tabular-nums">
                  {levelUpAlert.newLevel >= MAX_PLAYER_LEVEL
                    ? lang === 'en'
                      ? 'Maximum Level 100 reached!'
                      : '¡Nivel máximo 100 alcanzado!'
                    : lang === 'en'
                      ? `Next goal: ${formatNumber(levelUpAlert.nextTargetXp, lang)} XP`
                      : `Siguiente meta: ${formatNumber(levelUpAlert.nextTargetXp, lang)} XP`}
                </span>
                {unclaimedLevelRewardsCount > 0 && (
                  <span className="px-2 py-0.5 rounded-md bg-gradient-to-b from-[#4ade80] to-[#16a34a] border border-[#bbf7d0] text-[#052e16] font-display font-extrabold text-[10px]">
                    {lang === 'en' ? '🎁 Rewards Ready!' : '🎁 ¡Recompensa lista!'}
                  </span>
                )}
              </div>
            </div>
          </button>
        </div>
      )}

      {/* NEW FISH ALERT */}
      {mode === 'playing' && newFishAlert && (
        <div
          data-testid="new-fish-alert"
          style={{
            borderColor: RARITIES[newFishAlert.rarity].color,
            boxShadow: `0 8px 24px rgba(2, 6, 23, 0.45), 0 0 22px ${RARITIES[newFishAlert.rarity].color}66`,
          }}
          className={`fixed left-1/2 -translate-x-1/2 z-40 pointer-events-none px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-2xl bg-gradient-to-r from-[#0f172a]/95 via-[#1e293b]/95 to-[#0f172a]/95 border-2 text-white font-display font-extrabold text-xs sm:text-sm max-w-[92vw] truncate animate-ui-pop flex items-center gap-2 ${
            backpackFull || (tutorialStep >= 3 && activePanel === 'none')
              ? 'bottom-36 sm:bottom-44'
              : 'bottom-20 sm:bottom-24 lg:bottom-28'
          }`}
        >
          <span
            className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider border border-white/25"
            style={{
              color: RARITIES[newFishAlert.rarity].color,
              backgroundColor: RARITIES[newFishAlert.rarity].bgColor,
            }}
          >
            {getRarityName(newFishAlert.rarity, lang)}
          </span>
          <span className="text-[#fef08a]">
            {lang === 'en'
              ? `✨ New fish: ${getFishName(newFishAlert.id, lang)}! ✨`
              : `✨ ¡Nuevo pez: ${getFishName(newFishAlert.id, lang)}! ✨`}
          </span>
        </div>
      )}

      {/* GOLD / PLATINUM MEDAL CENTER CELEBRATION — SPECIES MASTERY */}
      {mode === 'playing' && masteryAlert && (() => {
        const isPlatinum = masteryAlert.tier === 'platinum';
        const unlockedShirtId = getPlatinumFishShirtId(masteryAlert.species.id);
        return (
          <div
            key={`mastery-medal-${masteryAlert.tier}-${masteryAlert.species.id}`}
            data-testid="mastery-unlock-alert"
            className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center p-4"
          >
            <div className="animate-mastery-pop relative flex flex-col items-center text-center">
              <div className="relative flex items-center justify-center w-44 h-44">
                <div
                  className="absolute inset-0 rounded-full opacity-85 blur-xl"
                  style={{
                    background: isPlatinum
                      ? 'radial-gradient(circle, rgba(224,242,254,0.95) 0%, rgba(56,189,248,0.6) 45%, rgba(56,189,248,0) 75%)'
                      : 'radial-gradient(circle, rgba(254,240,138,0.85) 0%, rgba(234,179,8,0.45) 45%, rgba(234,179,8,0) 75%)',
                  }}
                />
                <svg
                  viewBox="0 0 200 200"
                  className="animate-mastery-rays absolute inset-0 w-full h-full opacity-85"
                  aria-hidden="true"
                >
                  {Array.from({ length: 12 }).map((_, i) => (
                    <polygon
                      key={i}
                      points="100,100 91,8 109,8"
                      fill={isPlatinum ? 'url(#platinumRayGrad)' : 'url(#masteryRayGrad)'}
                      transform={`rotate(${i * 30} 100 100)`}
                    />
                  ))}
                  <defs>
                    <linearGradient id="masteryRayGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#fef08a" stopOpacity="0" />
                      <stop offset="55%" stopColor="#facc15" stopOpacity="0.55" />
                      <stop offset="100%" stopColor="#fef9c3" stopOpacity="0.9" />
                    </linearGradient>
                    <linearGradient id="platinumRayGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0" />
                      <stop offset="55%" stopColor="#38bdf8" stopOpacity="0.65" />
                      <stop offset="100%" stopColor="#bae6fd" stopOpacity="0.95" />
                    </linearGradient>
                  </defs>
                </svg>

                <div className="absolute top-2 flex gap-1 z-10">
                  <span
                    className={`w-5 h-7 rounded-t-sm border shadow-md -rotate-6 ${
                      isPlatinum
                        ? 'bg-gradient-to-b from-[#38bdf8] to-[#0284c7] border-[#e0f2fe]/80'
                        : 'bg-gradient-to-b from-[#dc2626] to-[#991b1b] border-[#fca5a5]/70'
                    }`}
                  />
                  <span
                    className={`w-5 h-7 rounded-t-sm border shadow-md rotate-6 ${
                      isPlatinum
                        ? 'bg-gradient-to-b from-[#7dd3fc] to-[#0369a1] border-[#e0f2fe]/80'
                        : 'bg-gradient-to-b from-[#ef4444] to-[#7f1d1d] border-[#fca5a5]/70'
                    }`}
                  />
                </div>

                <div
                  className={`relative z-20 mt-4 w-28 h-28 rounded-full p-1.5 border-2 ${
                    isPlatinum
                      ? 'bg-gradient-to-br from-[#f0f9ff] via-[#7dd3fc] to-[#0284c7] shadow-[0_12px_36px_rgba(56,189,248,0.85),0_0_24px_rgba(186,230,253,0.95)] border-[#e0f2fe]'
                      : 'bg-gradient-to-br from-[#fef9c3] via-[#facc15] to-[#b45309] shadow-[0_12px_36px_rgba(202,138,4,0.85),0_0_24px_rgba(254,240,138,0.9)] border-[#fef9c3]'
                  }`}
                >
                  <div
                    className={`relative w-full h-full rounded-full border-2 flex flex-col items-center justify-center overflow-hidden shadow-inner ${
                      isPlatinum
                        ? 'bg-gradient-to-b from-[#e0f2fe] via-[#7dd3fc] to-[#38bdf8] border-[#ffffff]/90'
                        : 'bg-gradient-to-b from-[#fde047] via-[#eab308] to-[#a16207] border-[#fef08a]/80'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="animate-mastery-shimmer absolute inset-y-0 w-10 bg-gradient-to-r from-transparent via-white/80 to-transparent pointer-events-none"
                    />
                    {isPlatinum ? (
                      <Medal className="w-12 h-12 text-[#0c4a6e] fill-[#e0f2fe] drop-shadow-[0_2px_2px_rgba(255,255,255,0.85)]" />
                    ) : (
                      <Medal className="w-12 h-12 text-[#713f12] fill-[#fef08a] drop-shadow-[0_2px_2px_rgba(255,255,255,0.65)]" />
                    )}
                    <span
                      className={`font-display font-extrabold text-[11px] tracking-wider uppercase mt-0.5 tabular-nums ${
                        isPlatinum ? 'text-[#0c4a6e]' : 'text-[#451a03]'
                      }`}
                    >
                      {isPlatinum ? '100 / 100' : '50 / 50'}
                    </span>
                  </div>
                </div>
              </div>

              <div
                className={`-mt-1 px-6 py-3 rounded-2xl border-2 shadow-[0_14px_34px_rgba(15,23,42,0.7)] flex flex-col items-center gap-1.5 max-w-xs ${
                  isPlatinum
                    ? 'bg-[#0f172a]/95 border-[#7dd3fc]'
                    : 'bg-[#1e1b4b]/95 border-[#facc15]'
                }`}
              >
                <span
                  className={`text-[11px] font-extrabold uppercase tracking-wider ${
                    isPlatinum ? 'text-[#7dd3fc]' : 'text-[#fde047]'
                  }`}
                >
                  {isPlatinum
                    ? lang === 'en'
                      ? 'Platinum Mastery Unlocked'
                      : 'Maestría de Platino Desbloqueada'
                    : lang === 'en'
                      ? 'Species Mastery Unlocked'
                      : 'Maestría de Especie Desbloqueada'}
                </span>
                <div className="flex items-center gap-2">
                  {isPlatinum ? (
                    <CosmeticItemDrawing itemId={unlockedShirtId} size={50} />
                  ) : (
                    <RealisticFishThumb
                      fishId={masteryAlert.species.id}
                      alt={getFishName(masteryAlert.species.id, lang)}
                      className="w-11 h-7 object-contain shrink-0 drop-shadow"
                    />
                  )}
                  <span className="font-display font-extrabold text-lg text-white">
                    {getFishName(masteryAlert.species.id, lang)}
                  </span>
                </div>
                <span
                  className={`text-xs font-semibold ${
                    isPlatinum ? 'text-[#bae6fd]' : 'text-[#fef3c7]'
                  }`}
                >
                  {isPlatinum
                    ? lang === 'en'
                      ? 'Light-blue "I LOVE" Fish T-Shirt unlocked in your Locker!'
                      : '¡Camiseta azul clarito "I LOVE" del pez desbloqueada!'
                    : lang === 'en'
                      ? 'Gold medal and profile avatar unlocked'
                      : 'Medalla de oro y fondo de perfil obtenidos'}
                </span>
              </div>
            </div>
          </div>
        );
      })()}

      {/* RARITY MINIGAME MODAL */}
      {mode === 'playing' && activeMinigame && (
        <FishingMinigame
          key={minigameKey}
          caught={activeMinigame}
          lang={lang}
          hasGoldRod={equippedCosmetics.includes('rod_gold')}
          fightTelemetryRef={fightTelemetryRef}
          showFirstCatchTutorial={
            getAccountCatchCount({ fishCount, discoveredFish }) === 0 &&
            !minigameTutorialDone
          }
          onCompleteFirstCatchTutorial={() => {
            setMinigameTutorialDone(true);
            try {
              localStorage.setItem(MINIGAME_TUTORIAL_STORAGE_KEY, '1');
            } catch {}
          }}
          seenRarityTutorials={seenRarityTutorials}
          onDismissRarityTutorial={(seenRarity) => {
            setSeenRarityTutorials((prev) => {
              const next = markRarityTutorialSeen(prev, seenRarity);
              saveSeenRarityTutorialsToStorage(next);
              return next;
            });
          }}
          onSuccess={(wonCatch) => {
            if (!tryStoreCatchInBackpack(wonCatch)) {
              sound.playMiss();
              fishingStateRef.current = {
                ...fishingStateRef.current,
                phase: 'IDLE',
                phaseTimer: 0,
              };
              setPhase('IDLE');
              setPendingCatch(null);
              setActiveMinigame(null);
              setFailedMinigameCatch(null);
              setFailedMinigameReason('none');
              fightTelemetryRef.current = createInitialFightTelemetry();
              setMinigameReviveCost(10);
              triggerBackpackFullAlert(true);
              return;
            }
            const prevCount = discoveredFish[wonCatch.species.id] ?? 0;
            const isNew = prevCount === 0;
            const unlockedGoldNow = prevCount === 49;
            const unlockedPlatinumNow = prevCount === 99;
            const unlockedMasteryNow = unlockedGoldNow || unlockedPlatinumNow;
            const isHighRarityCatch =
              wonCatch.species.rarity === 'Legendaria' ||
              wonCatch.species.rarity === 'Secreto' ||
              wonCatch.species.rarity === 'Secreto Abisal';
            if (unlockedPlatinumNow) {
              const platShirtId = getPlatinumFishShirtId(wonCatch.species.id);
              setOwnedCosmetics((prev) =>
                prev.includes(platShirtId) ? prev : [...prev, platShirtId]
              );
              triggerMasteryCelebration(wonCatch.species, 'platinum');
            } else if (unlockedGoldNow) {
              triggerMasteryCelebration(wonCatch.species, 'gold');
            } else if (!isHighRarityCatch) {
              sound.playCatch(world);
            }
            if (newFishDelayRef.current !== null) {
              window.clearTimeout(newFishDelayRef.current);
              newFishDelayRef.current = null;
            }
            if (newFishTimerRef.current !== null) {
              window.clearTimeout(newFishTimerRef.current);
              newFishTimerRef.current = null;
            }
            if (isNew) {
              const showAlert = () => {
                setNewFishAlert(wonCatch.species);
                newFishTimerRef.current = window.setTimeout(() => {
                  setNewFishAlert(null);
                  newFishTimerRef.current = null;
                }, 2400);
              };
              if (isHighRarityCatch) {
                setNewFishAlert(null);
                newFishDelayRef.current = window.setTimeout(showAlert, 5000);
              } else {
                showAlert();
              }
            }
            const nextFishCount = fishingStateRef.current.fishCount + 1;
            fishingStateRef.current = {
              ...fishingStateRef.current,
              phase: 'CAUGHT',
              phaseTimer: 0,
              fishCount: nextFishCount,
            };
            setPhase('CAUGHT');
            setFishCount(nextFishCount);
            setLastCaught(wonCatch);
            setPendingCatch(null);
            setActiveMinigame(null);
            setFailedMinigameCatch(null);
            setFailedMinigameReason('none');
            fightTelemetryRef.current = createInitialFightTelemetry();
            setMinigameReviveCost(10);
            setCatchHistory((prev) =>
              [toCatchHistoryEntry(wonCatch), ...prev].slice(0, 10)
            );
            setDiscoveredFish((prev) => ({
              ...prev,
              [wonCatch.species.id]: (prev[wonCatch.species.id] ?? 0) + 1,
            }));
            setMaxFishWeights((prev) =>
              updateMaxFishWeightRecord(prev, wonCatch.species.id, wonCatch.weightKg)
            );
            awardCatchXp(wonCatch, unlockedMasteryNow);
            setMinigameTutorialDone(true);
            try {
              localStorage.setItem(MINIGAME_TUTORIAL_STORAGE_KEY, '1');
            } catch {}
            recordDailyQuestCatch(wonCatch.species);
            maybeTriggerLuckChest(nextFishCount);
            if (nextFishCount > 0 && nextFishCount % 40 === 0) {
              pendingInterstitialAdRef.current = true;
            }
            if (tutorialStep === 2) {
              setTutorialStep(3);
            }
          }}
          onFail={(reason = 'fish_escaped') => {
            setFailedMinigameReason(reason);
            setFailedMinigameCatch(activeMinigame);
            setActiveMinigame(null);
          }}
        />
      )}

      {/* LUCK CHEST x2 (Every 100 catches) */}
      {mode === 'playing' &&
        luckChestMilestone !== null &&
        !activeMinigame &&
        !failedMinigameCatch && (
          <div className="fixed inset-0 bg-[#0f2942]/60 backdrop-blur-[2px] flex items-center justify-center p-2 sm:p-4 z-30 animate-ui-backdrop">
            <div
              data-testid="luck-chest-modal"
              className="w-full max-w-sm max-h-[92dvh] overflow-y-auto overscroll-contain rounded-2xl bg-gradient-to-b from-[#fffbeb] via-[#fef3c7] to-[#fde68a] border-2 border-[#f59e0b] p-4 sm:p-6 shadow-[0_18px_45px_rgba(217,119,6,0.45)] flex flex-col items-center text-center gap-3 sm:gap-3.5 animate-ui-modal-in"
            >
              <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-[#fef9c3] to-[#f59e0b]/25 border-2 border-[#fbbf24] p-2.5 flex items-center justify-center shadow-inner">
                <svg viewBox="0 0 80 80" className="w-full h-full drop-shadow">
                  <path
                    d="M12 34 C12 20 22 14 40 14 C58 14 68 20 68 34 Z"
                    fill="#b45309"
                    stroke="#78350f"
                    strokeWidth="3"
                  />
                  <rect
                    x="12"
                    y="34"
                    width="56"
                    height="32"
                    rx="6"
                    fill="#92400e"
                    stroke="#78350f"
                    strokeWidth="3"
                  />
                  <rect x="20" y="15" width="7" height="51" fill="#facc15" stroke="#a16207" strokeWidth="1.5" />
                  <rect x="53" y="15" width="7" height="51" fill="#facc15" stroke="#a16207" strokeWidth="1.5" />
                  <rect x="11" y="31" width="58" height="7" rx="2" fill="#fde047" stroke="#a16207" strokeWidth="1.5" />
                  <rect x="34" y="29" width="12" height="14" rx="3" fill="#fef08a" stroke="#854d0e" strokeWidth="2" />
                  <circle cx="40" cy="36" r="2.2" fill="#78350f" />
                </svg>
              </div>
              <span className="px-3 py-0.5 rounded-full bg-[#16a34a] text-white text-[11px] font-extrabold uppercase tracking-wider shadow-sm">
                {lang === 'en'
                  ? `${luckChestMilestone} catches reached!`
                  : `¡${luckChestMilestone} pescas alcanzadas!`}
              </span>
              <h2 className="font-display font-extrabold text-2xl text-[#78350f]">
                {t('luckChestTitle', lang)}
              </h2>
              <p className="text-sm font-semibold text-[#92400e]">
                {t('luckChestDesc', lang)}
              </p>
              <button
                type="button"
                data-testid="open-luck-chest-btn"
                onClick={handleOpenLuckChest}
                className="btn-arcade btn-shine w-full py-3 rounded-xl bg-gradient-to-b from-[#22c55e] to-[#15803d] text-white font-display font-extrabold text-base shadow-lg border border-[#86efac] border-b-4 border-b-[#14532d] active:border-b cursor-pointer"
              >
                {t('openChest', lang)}
              </button>
              {!luckChestExtended && (
                <button
                  type="button"
                  data-testid="luck-chest-ad-btn"
                  onClick={async () => {
                    await adManager.showRewarded('luck_extension', () => {
                      grantLuckBoost(2, 60_000);
                      setLuckChestExtended(true);
                    });
                  }}
                  className="btn-arcade btn-shine w-full py-2.5 rounded-xl bg-gradient-to-b from-[#3b82f6] to-[#1d4ed8] text-white font-display font-extrabold text-sm shadow-md border-b-4 border-b-[#1e40af] active:border-b cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>📺</span> {lang === 'en' ? 'Watch Ad (+1 min 2x Luck)' : 'Ver anuncio (+1 min 2x Suerte)'}
                </button>
              )}
            </div>
          </div>
        )}

      {/* REVIVE MINIGAME MODAL */}
      {mode === 'playing' && failedMinigameCatch && (
        <div className="fixed inset-0 bg-[#0f2942]/70 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 z-40 animate-ui-backdrop">
          <div className="w-full max-w-sm max-h-[92dvh] overflow-y-auto overscroll-contain rounded-2xl bg-[#f8fafc] border-2 border-[#cbd5e1] p-4 sm:p-5 shadow-2xl flex flex-col gap-3 sm:gap-4 text-center animate-ui-modal-in">
            <h2 className="font-display font-extrabold text-xl text-[#dc2626]">
              {failedMinigameReason === 'line_snapped'
                ? lang === 'en'
                  ? 'Line snapped!'
                  : '¡Se rompió el sedal!'
                : t('reviveTitle', lang)}
            </h2>
            <p className="text-sm text-[#475569]">
              {failedMinigameReason === 'line_snapped'
                ? lang === 'en'
                  ? 'The tension exceeded your rod limit. Do you want to revive and fight this fish again?'
                  : 'La tensión superó el límite de la caña. ¿Quieres revivir y volver a pelear con este pez?'
                : t('reviveDesc', lang)}
            </p>
            <div className="flex flex-col gap-2">
              {backpackFull && (
                <p className="text-xs font-bold text-[#dc2626] bg-[#fef2f2] border border-[#fecaca] rounded-lg px-3 py-2">
                  {t('backpackFullTitle', lang)} ({inventory.length}/{backpackCapacity}) — {t('backpackFullDesc', lang)}
                </p>
              )}
              <button
                type="button"
                disabled={coins < minigameReviveCost || backpackFull}
                onClick={() => {
                  if (
                    coins < minigameReviveCost ||
                    isBackpackFull(
                      inventoryRef.current.length,
                      backpackCapacityRef.current
                    )
                  ) {
                    return;
                  }
                  setCoins((c) => c - minigameReviveCost);
                  setMinigameReviveCost((cost) => cost * 2);
                  fightTelemetryRef.current = createInitialFightTelemetry();
                  setFailedMinigameReason('none');
                  setMinigameKey((k) => k + 1);
                  setActiveMinigame(failedMinigameCatch);
                  setFailedMinigameCatch(null);
                }}
                className="btn-arcade btn-shine w-full py-3 rounded-xl bg-gradient-to-b from-[#10b981] to-[#059669] disabled:opacity-45 text-white font-display font-extrabold text-sm shadow-md border-b-4 border-b-[#047857] active:border-b cursor-pointer"
              >
                {t('reviveForCoins', lang)} {minigameReviveCost} {t('coins', lang).toLowerCase()}
              </button>
              <button
                type="button"
                disabled={backpackFull}
                onClick={async () => {
                  if (isBackpackFull(inventoryRef.current.length, backpackCapacityRef.current)) return;
                  await adManager.showRewarded('revive', () => {
                    fightTelemetryRef.current = createInitialFightTelemetry();
                    setFailedMinigameReason('none');
                    setMinigameKey((k) => k + 1);
                    setActiveMinigame(failedMinigameCatch);
                    setFailedMinigameCatch(null);
                  });
                }}
                className="btn-arcade btn-shine w-full py-2.5 rounded-xl bg-gradient-to-b from-[#3b82f6] to-[#1d4ed8] disabled:opacity-45 text-white font-display font-extrabold text-sm shadow-md border-b-4 border-b-[#1e40af] active:border-b cursor-pointer flex items-center justify-center gap-2"
              >
                <span>📺</span> {lang === 'en' ? 'Watch Ad to Revive (Free)' : 'Ver anuncio para revivir (Gratis)'}
              </button>
              <button
                type="button"
                onClick={() => {
                  fishingStateRef.current = {
                    ...fishingStateRef.current,
                    phase: 'MISSED',
                    phaseTimer: 0,
                  };
                  fightTelemetryRef.current = createInitialFightTelemetry();
                  setFailedMinigameReason('none');
                  setPhase('MISSED');
                  setLastCaught(null);
                  setFailedMinigameCatch(null);
                  setPendingCatch(null);
                  setMinigameReviveCost(10);
                }}
                className="btn-arcade w-full py-2.5 rounded-xl bg-[#e2e8f0] hover:bg-[#cbd5e1] text-[#334155] font-bold text-sm cursor-pointer"
              >
                {t('giveUp', lang)}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MENU & PROFILE MODAL */}
      {mode === 'playing' && activePanel === 'profile' && (
        <div className="fixed inset-0 bg-[#0f2942]/55 backdrop-blur-[2px] flex items-center justify-center p-2 sm:p-4 z-30 animate-ui-backdrop">
          <div className="w-full max-w-md sm:max-w-lg max-h-[92dvh] rounded-2xl bg-[#f8fafc] border-2 border-[#cbd5e1] shadow-2xl flex flex-col overflow-hidden animate-ui-modal-in">
            {/* Fixed header */}
            <div className="shrink-0 flex items-center justify-between gap-2 px-5 pt-4 pb-3 border-b border-[#e2e8f0] bg-[#f8fafc]">
              <div className="flex items-center gap-2 min-w-0">
                <h2 className="font-display font-extrabold text-xl text-[#0f2942] truncate">
                  {lang === 'en' ? 'Menu & Profile' : 'Menú y Perfil'}
                </h2>
                {isCurrentUserAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowAdminTools(true);
                      window.setTimeout(() => {
                        adminPanelRef.current?.scrollIntoView({
                          behavior: 'smooth',
                          block: 'start',
                        });
                      }, 40);
                    }}
                    title={lang === 'en' ? 'Jump to Admin Panel' : 'Bajar al Panel de Admin'}
                    className="px-2 py-0.5 rounded-md bg-gradient-to-r from-[#7f1d1d] to-[#450a0a] hover:brightness-110 border border-[#dc2626] text-[#fecaca] text-[10px] font-extrabold uppercase tracking-wider shrink-0 cursor-pointer"
                  >
                    💀 ADMIN ↓
                  </button>
                )}
                {hasOgTitle && (
                  <span className="px-2 py-0.5 rounded-md bg-gradient-to-r from-[#f97316] to-[#ea580c] border border-[#fdba74] text-white text-[10px] font-extrabold uppercase tracking-wider shrink-0">
                    OG
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={closeActivePanel}
                aria-label={lang === 'en' ? 'Close menu' : 'Cerrar menú'}
                className="p-1.5 rounded-lg hover:bg-[#e2e8f0] text-[#475569] cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable body */}
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-5 pt-4 flex flex-col gap-4">
              {tutorialStep === 5 && (
                <div
                  data-testid="tutorial-menu-card"
                  className="shrink-0 rounded-2xl bg-gradient-to-r from-[#0f172a] via-[#1e293b] to-[#0f172a] border-2 border-[#fbbf24] p-4 text-white shadow-[0_8px_24px_rgba(245,158,11,0.35)] flex flex-col gap-2.5 animate-tutorial-glow"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display font-extrabold text-sm text-[#fde047] flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-[#facc15] animate-tutorial-sparkle" />
                      {lang === 'en'
                        ? 'Step 5 of 5 · How the Menu Works'
                        : 'Paso 5 de 5 · Así funciona el Menú'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed">
                    {lang === 'en' ? (
                      <>
                        In <strong className="text-white">Skin / Shop</strong> customize outfits and rods; in <strong className="text-white">Leaderboard</strong> and <strong className="text-white">Friends</strong> compete with fellow anglers; and with the <strong className="text-[#fde047]">Luck Chest</strong> earn Luck x2 every 100 catches.
                      </>
                    ) : (
                      <>
                        En <strong className="text-white">Skin / Tienda</strong> personalizas ropa y cañas; en <strong className="text-white">Clasificación</strong> y <strong className="text-white">Amigos</strong> compites con otros pescadores; y con el <strong className="text-[#fde047]">Cofre de Suerte</strong> ganas Suerte x2 cada 100 capturas.
                      </>
                    )}
                  </p>
                  <button
                    type="button"
                    data-testid="complete-tutorial-btn"
                    onClick={dismissTutorial}
                    className="btn-arcade btn-shine w-full py-2.5 px-4 rounded-xl bg-gradient-to-b from-[#22c55e] to-[#16a34a] text-white font-display font-extrabold text-sm border-2 border-[#bbf7d0] shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 animate-tutorial-sparkle" />
                    <span>
                      {lang === 'en'
                        ? 'Got it! Complete Tutorial'
                        : '¡Entendido! Completar Tutorial'}
                    </span>
                    <Sparkles className="w-4 h-4 animate-tutorial-sparkle" />
                  </button>
                </div>
              )}

              {/* Quick actions */}
              <div className="shrink-0 grid grid-cols-2 sm:grid-cols-5 gap-2">
                <button
                  type="button"
                  data-testid="open-locker-btn"
                  onClick={() => {
                    setSkinStudioTab('wardrobe');
                    setActivePanel('locker');
                  }}
                  className="btn-arcade btn-shine py-2.5 px-2 rounded-xl bg-gradient-to-b from-[#a855f7] to-[#7e22ce] text-white font-display font-bold text-[11px] sm:text-xs shadow-sm cursor-pointer flex flex-col items-center justify-center gap-1 text-center leading-tight"
                >
                  <Shirt className="w-4 h-4 shrink-0" />
                  <span>{lang === 'en' ? 'Skin / Shop' : 'Skin / Tienda'}</span>
                </button>
                {(() => {
                  const currentDaily = ensureDailyQuestsCurrent(dailyQuests);
                  const claimableCount = currentDaily.quests.filter(
                    (q) => q.progress >= q.target && !q.claimed
                  ).length;
                  return (
                    <button
                      type="button"
                      data-testid="open-quests-btn"
                      onClick={() => {
                        sound.playClick();
                        setQuestClaimBanner('');
                        const synced = ensureDailyQuestsCurrent(dailyQuestsRef.current);
                        dailyQuestsRef.current = synced;
                        saveDailyQuestsState(synced);
                        setDailyQuests(synced);
                        setActivePanel('quests');
                      }}
                      className="btn-arcade btn-shine relative py-2.5 px-2 rounded-xl bg-gradient-to-b from-[#fbbf24] via-[#f59e0b] to-[#d97706] text-[#1e1b4b] font-display font-extrabold text-[11px] sm:text-xs shadow-sm cursor-pointer flex flex-col items-center justify-center gap-1 text-center leading-tight"
                    >
                      <ScrollText className="w-4 h-4 shrink-0" />
                      <span>{lang === 'en' ? 'Quests' : 'Misiones'}</span>
                      {claimableCount > 0 && (
                        <span
                          data-testid="quests-claimable-badge"
                          className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-md bg-[#dc2626] text-white text-[10px] font-black leading-none border border-white animate-pulse"
                        >
                          {claimableCount}
                        </span>
                      )}
                    </button>
                  );
                })()}
                <button
                  type="button"
                  data-testid="open-leaderboard-btn"
                  onClick={() => setActivePanel('leaderboard')}
                  className="btn-arcade btn-shine py-2.5 px-2 rounded-xl bg-gradient-to-b from-[#f59e0b] to-[#d97706] text-white font-display font-bold text-[11px] sm:text-xs shadow-sm cursor-pointer flex flex-col items-center justify-center gap-1 text-center leading-tight"
                >
                  <Trophy className="w-4 h-4 shrink-0" />
                  <span>{lang === 'en' ? 'Leaderboard' : 'Clasificación'}</span>
                </button>
                <button
                  type="button"
                  data-testid="open-friends-btn"
                  onClick={() => {
                    setFriendActionError(null);
                    setFriendActionSuccess(null);
                    setActivePanel('friends');
                  }}
                  className="btn-arcade btn-shine relative py-2.5 px-2 rounded-xl bg-gradient-to-b from-[#0284c7] to-[#0369a1] text-white font-display font-bold text-[11px] sm:text-xs shadow-sm cursor-pointer flex flex-col items-center justify-center gap-1 text-center leading-tight"
                >
                  <Users className="w-4 h-4 shrink-0" />
                  <span>
                    {lang === 'en' ? `Friends (${friends.length})` : `Amigos (${friends.length})`}
                  </span>
                  {incomingFriendRequests.filter((r) => r.status === 'pending').length > 0 && (
                    <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-md bg-[#ef4444] text-white text-[10px] font-black leading-none border border-white animate-pulse">
                      {incomingFriendRequests.filter((r) => r.status === 'pending').length}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  data-testid="open-clans-btn"
                  onClick={() => {
                    setClanActionError(null);
                    setClanActionSuccess(null);
                    setActivePanel('clans');
                  }}
                  className="col-span-2 sm:col-span-1 btn-arcade btn-shine py-2.5 px-2 rounded-xl bg-gradient-to-b from-[#4f46e5] to-[#312e81] text-white font-display font-bold text-[11px] sm:text-xs shadow-sm cursor-pointer flex flex-col items-center justify-center gap-1 text-center leading-tight"
                >
                  <Shield className="w-4 h-4 shrink-0" />
                  <span>{lang === 'en' ? 'Clans' : 'Clanes'}</span>
                </button>
              </div>

              {/* Upgraded Language Switcher inside Menu */}
              <div
                data-testid="menu-language-card"
                className="shrink-0 rounded-xl bg-white border border-[#e2e8f0] p-3 shadow-sm flex flex-col gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-7 h-7 rounded-lg bg-[#e0f2fe] border border-[#bae6fd] text-[#0284c7] flex items-center justify-center shrink-0">
                      <Globe className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold uppercase tracking-wider text-[#0f2942]">
                        {lang === 'en' ? 'Language' : 'Idioma'}
                      </div>
                      <div className="text-[11px] font-medium text-[#64748b] truncate">
                        {lang === 'en'
                          ? 'Choose your interface language'
                          : 'Elige el idioma de la interfaz'}
                      </div>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-[#f1f5f9] border border-[#cbd5e1] text-[10px] font-extrabold uppercase tracking-wider text-[#0f2942] shrink-0">
                    {lang.toUpperCase()}
                  </span>
                </div>

                <div
                  role="group"
                  aria-label={lang === 'en' ? 'Game language' : 'Idioma del juego'}
                  className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#f1f5f9] border border-[#e2e8f0]"
                >
                  <button
                    type="button"
                    data-testid="lang-btn-en"
                    aria-pressed={lang === 'en'}
                    onClick={() => setLanguage('en')}
                    className={`py-2 px-3 rounded-lg font-display font-extrabold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      lang === 'en'
                        ? 'bg-gradient-to-b from-[#0284c7] to-[#0369a1] text-white shadow-sm'
                        : 'text-[#475569] hover:text-[#0f2942] hover:bg-white/70'
                    }`}
                  >
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-black/15">
                      EN
                    </span>
                    <span>English</span>
                  </button>
                  <button
                    type="button"
                    data-testid="lang-btn-es"
                    aria-pressed={lang === 'es'}
                    onClick={() => setLanguage('es')}
                    className={`py-2 px-3 rounded-lg font-display font-extrabold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      lang === 'es'
                        ? 'bg-gradient-to-b from-[#0284c7] to-[#0369a1] text-white shadow-sm'
                        : 'text-[#475569] hover:text-[#0f2942] hover:bg-white/70'
                    }`}
                  >
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-black/15">
                      ES
                    </span>
                    <span>Español</span>
                  </button>
                </div>
              </div>

              {/* Graphics Quality Selector (RTX Ultra -> Normal -> Low) */}
              <div
                data-testid="menu-graphics-card"
                className="shrink-0 rounded-xl bg-white border border-[#e2e8f0] p-3 shadow-sm flex flex-col gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div
                      className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 ${
                        graphicsQuality === 'rtx'
                          ? 'bg-[#fef3c7] border-[#fcd34d] text-[#d97706]'
                          : 'bg-[#e0f2fe] border-[#bae6fd] text-[#0284c7]'
                      }`}
                    >
                      {graphicsQuality === 'rtx' ? (
                        <Sun className="w-4 h-4" />
                      ) : (
                        <Monitor className="w-4 h-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold uppercase tracking-wider text-[#0f2942]">
                        {lang === 'en' ? 'Graphics Quality' : 'Calidad de Gráficos'}
                      </div>
                      <div className="text-[11px] font-medium text-[#64748b] truncate">
                        {graphicsQuality === 'rtx'
                          ? lang === 'en'
                            ? 'RTX Shadows, reflections & god-rays'
                            : 'Sombras RTX, reflejos y rayos de luz'
                          : graphicsQuality === 'normal'
                            ? lang === 'en'
                              ? 'Balanced smooth graphics (Default)'
                              : 'Gráficos equilibrados fluidos (Por defecto)'
                            : lang === 'en'
                              ? 'Maximum FPS · Ultra light mode'
                              : 'Máximos FPS · Modo ultra ligero'}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-md border text-[10px] font-extrabold uppercase tracking-wider shrink-0 ${
                      graphicsQuality === 'rtx'
                        ? 'bg-[#0f172a] border-[#facc15] text-[#fde047]'
                        : 'bg-[#f1f5f9] border-[#cbd5e1] text-[#0f2942]'
                    }`}
                  >
                    {graphicsQuality === 'rtx'
                      ? 'RTX'
                      : graphicsQuality === 'normal'
                        ? 'NORMAL'
                        : lang === 'en'
                          ? 'LOW'
                          : 'BAJO'}
                  </span>
                </div>

                <div
                  role="group"
                  aria-label={lang === 'en' ? 'Graphics quality' : 'Calidad gráfica'}
                  className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#f1f5f9] border border-[#e2e8f0]"
                >
                  <button
                    type="button"
                    data-testid="gfx-btn-rtx"
                    aria-pressed={graphicsQuality === 'rtx'}
                    onClick={() => setGraphics('rtx')}
                    className={`py-2 px-2 rounded-lg font-display font-extrabold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      graphicsQuality === 'rtx'
                        ? 'bg-gradient-to-b from-[#0f172a] to-[#1e293b] text-[#fde047] shadow-sm ring-1 ring-[#facc15]'
                        : 'text-[#475569] hover:text-[#0f2942] hover:bg-white/70'
                    }`}
                  >
                    <Sun className="w-3.5 h-3.5 shrink-0" />
                    <span>RTX Ultra</span>
                  </button>
                  <button
                    type="button"
                    data-testid="gfx-btn-normal"
                    aria-pressed={graphicsQuality === 'normal'}
                    onClick={() => setGraphics('normal')}
                    className={`py-2 px-2 rounded-lg font-display font-extrabold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      graphicsQuality === 'normal'
                        ? 'bg-gradient-to-b from-[#0284c7] to-[#0369a1] text-white shadow-sm'
                        : 'text-[#475569] hover:text-[#0f2942] hover:bg-white/70'
                    }`}
                  >
                    <span>Normal</span>
                  </button>
                  <button
                    type="button"
                    data-testid="gfx-btn-low"
                    aria-pressed={graphicsQuality === 'low'}
                    onClick={() => setGraphics('low')}
                    className={`py-2 px-2 rounded-lg font-display font-extrabold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      graphicsQuality === 'low'
                        ? 'bg-gradient-to-b from-[#475569] to-[#334155] text-white shadow-sm'
                        : 'text-[#475569] hover:text-[#0f2942] hover:bg-white/70'
                    }`}
                  >
                    <span>{lang === 'en' ? 'Low' : 'Bajo'}</span>
                  </button>
                </div>
              </div>

              {/* Skin Preview & Public Profile */}
              {(() => {
                const activeSuitItem = ALL_COSMETICS_CATALOG.find(
                  (c) =>
                    getCosmeticCategory(c.id) === 'suits' &&
                    equippedCosmetics.includes(c.id)
                );
                const equippedList = ALL_COSMETICS_CATALOG.filter((c) =>
                  equippedCosmetics.includes(c.id)
                );
                return (
                  <div
                    data-testid="menu-skin-preview-card"
                    className="shrink-0 rounded-xl bg-white border border-[#e2e8f0] p-3 shadow-sm flex items-center gap-3"
                  >
                    <div
                      className={`w-20 h-24 rounded-xl border flex items-center justify-center shrink-0 overflow-hidden ${
                        activeSuitItem?.id === 'suit_magma'
                          ? 'bg-gradient-to-b from-[#450a0a] to-[#1c1917] border-[#f97316]'
                          : activeSuitItem?.id === 'suit_wizard'
                            ? 'bg-gradient-to-b from-[#1e1b4b] to-[#312e81] border-[#a855f7]'
                            : activeSuitItem?.id === 'suit_millionaire'
                              ? 'bg-gradient-to-b from-[#0f172a] to-[#422006] border-[#facc15]'
                              : 'bg-gradient-to-b from-[#e0f2fe] to-[#bae6fd] border-[#7dd3fc]'
                      }`}
                    >
                      <AnglerSkinPreview
                        cosmetics={equippedCosmetics}
                        world={world}
                        size="md"
                      />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#64748b]">
                          {lang === 'en' ? 'Your Equipped Skin' : 'Tu Skin Equipada'}
                        </span>
                        <span className="text-[10px] font-bold text-[#0284c7] tabular-nums">
                          {equippedList.length}{' '}
                          {lang === 'en'
                            ? equippedList.length === 1
                              ? 'item'
                              : 'items'
                            : equippedList.length === 1
                              ? 'pieza'
                              : 'piezas'}
                        </span>
                      </div>
                      <div className="font-display font-extrabold text-sm text-[#0f2942] truncate">
                        {activeSuitItem
                          ? getCosmeticName(activeSuitItem.id, lang, activeSuitItem.name)
                          : equippedList.length > 0
                            ? lang === 'en'
                              ? 'Custom Skin'
                              : 'Skin Personalizada'
                            : lang === 'en'
                              ? 'Classic Look'
                              : 'Aspecto Clásico'}
                      </div>
                      <p className="text-[11px] text-[#64748b] truncate">
                        {equippedList.length > 0
                          ? equippedList
                              .map((i) => getCosmeticName(i.id, lang, i.name))
                              .join(' · ')
                          : lang === 'en'
                            ? 'Classic angler with no accessories'
                            : 'Pescador clásico sin accesorios'}
                      </p>
                      <div className="flex items-center gap-1.5 pt-0.5">
                        <button
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            setSkinStudioTab('wardrobe');
                            setActivePanel('locker');
                          }}
                          className="px-2.5 py-1 rounded-lg bg-[#7e22ce] hover:bg-[#6b21a8] text-white text-[11px] font-bold cursor-pointer transition-colors"
                        >
                          {lang === 'en' ? 'Edit Skin' : 'Editar Skin'}
                        </button>
                        <button
                          type="button"
                          data-testid="open-my-public-profile-btn"
                          onClick={() => {
                            sound.playClick();
                            const myBest =
                              getBestFishFromDiscovered(discoveredFish);
                            setInspectedProfile({
                              source: 'profile',
                              ownerUid: firebaseUser?.uid,
                              username,
                              avatar,
                              catches: fishCount,
                              money: totalCoinsEarned,
                              timeSeconds: playTimeSeconds,
                              isAdmin: isCurrentUserAdmin,
                              hasOgTitle,
                              isMe: true,
                              bestFishId: myBest?.id ?? 0,
                              discoveredCount: ALL_FISH.filter(
                                (f) => (discoveredFish[f.id] ?? 0) > 0
                              ).length,
                              masteredCount: ALL_FISH.filter(
                                (f) => (discoveredFish[f.id] ?? 0) >= 50
                              ).length,
                              underworldUnlocked,
                              equippedCosmetics: [...equippedCosmetics],
                            });
                          }}
                          className="px-2.5 py-1 rounded-lg bg-[#e0f2fe] hover:bg-[#bae6fd] text-[#0369a1] text-[11px] font-bold cursor-pointer transition-colors"
                        >
                          {lang === 'en' ? 'View profile' : 'Ver mi perfil'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Luck Chest Progress Counter (Every 100 catches) */}
              <div
                data-testid="menu-luck-chest-counter"
                className="shrink-0 rounded-xl bg-gradient-to-r from-[#fffbeb] to-[#fef3c7] border border-[#fbbf24] p-3 shadow-sm flex flex-col gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-extrabold text-[#78350f]">
                    <span className="text-base leading-none">🧰</span>
                    <span>{t('luckChestTitle', lang)}</span>
                  </span>
                  {luckSecondsLeft > 0 ? (
                    <span className="px-2 py-0.5 rounded-md bg-[#16a34a] text-white text-[11px] font-extrabold tabular-nums">
                      🍀 {t('luckBoost', lang)} x{activeLuckMultiplier} · {formatLuckTimeRemaining(luckSecondsLeft)}
                    </span>
                  ) : (
                    <span className="text-xs font-extrabold text-[#92400e] tabular-nums">
                      {fishCount % 100}/100 {lang === 'en' ? 'catches' : 'pescas'}
                    </span>
                  )}
                </div>
                <div className="w-full h-2 rounded-full bg-[#fde68a] overflow-hidden border border-[#f59e0b]/40">
                  <div
                    className="h-full bg-gradient-to-r from-[#f59e0b] to-[#16a34a] transition-all duration-300"
                    style={{ width: `${Math.min(100, fishCount % 100)}%` }}
                  />
                </div>
                <p className="text-[11px] font-semibold text-[#92400e]">
                  {luckSecondsLeft > 0
                    ? lang === 'en'
                      ? `Luck x${activeLuckMultiplier} boost active! Next chest in ${100 - (fishCount % 100)} catches.`
                      : `¡Potenciador de Suerte x${activeLuckMultiplier} activo! Próximo cofre en ${100 - (fishCount % 100)} pescas.`
                    : lang === 'en'
                      ? `${100 - (fishCount % 100)} catches left until your next chest (Luck x2 for 1:30 min).`
                      : `Faltan ${100 - (fishCount % 100)} pescas para tu próximo cofre (Suerte x2 durante 1:30 min).`}
                </p>
              </div>

              {/* Profile Block: Username & Avatars */}
              <div className="shrink-0 flex flex-col gap-3 p-3.5 rounded-xl bg-white border border-[#e2e8f0] shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-[#e0f2fe] border border-[#7dd3fc] flex items-center justify-center text-2xl shrink-0 overflow-hidden">
                  {renderAvatar(avatar, 44)}
                </div>
                <div className="flex-1 min-w-0">
                  <label className="text-[11px] font-bold uppercase tracking-wide text-[#64748b]">
                    {lang === 'en' ? 'Username (every 24h)' : 'Nombre de usuario (cada 24h)'}
                  </label>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const now = Date.now();
                      const isAdmin = isCurrentUserAdmin;
                      const dayMs = 24 * 60 * 60 * 1000;
                      if (
                        !isAdmin &&
                        lastUsernameChangeAt > 0 &&
                        now - lastUsernameChangeAt < dayMs
                      ) {
                        const remH = Math.ceil(
                          (dayMs - (now - lastUsernameChangeAt)) / (60 * 60 * 1000)
                        );
                        setUsernameError(
                          lang === 'en'
                            ? `You can only change your name once every 24h (~${remH}h left).`
                            : `Solo puedes cambiar tu nombre cada 24h (faltan ~${remH}h).`
                        );
                        setUsernameSaved(false);
                        return;
                      }
                      const validation = validatePlayerName(usernameDraft, lang);
                      if (!validation.valid) {
                        setUsernameError(
                          validation.error ??
                            (lang === 'en'
                              ? 'Invalid or inappropriate name.'
                              : 'Nombre no válido o inapropiado.')
                        );
                        setUsernameSaved(false);
                        return;
                      }
                      const candidate = validation.cleanName;
                      const registry = loadAccountRegistry();
                      const key = candidate.toLowerCase();
                      const currentKey = username.toLowerCase();
                      if (key !== currentKey && registry[key]) {
                        setUsernameError(
                          lang === 'en'
                            ? 'That name is already taken. Pick another or add a number.'
                            : 'Ese nombre ya está en uso. Elige otro o añade un número.'
                        );
                        setUsernameSaved(false);
                        return;
                      }
                      if (currentKey !== key) {
                        delete registry[currentKey];
                      }
                      registry[key] = {
                        username: candidate,
                        avatar,
                        catches: fishCount,
                        money: totalCoinsEarned,
                        timeSeconds: playTimeSeconds,
                        equippedCosmetics:
                          sanitizeEquippedCosmetics(equippedCosmetics),
                      };
                      saveAccountRegistry(registry);
                      setUsername(candidate);
                      setUsernameDraft(candidate);
                      setLastUsernameChangeAt(now);
                      setUsernameError('');
                      setUsernameSaved(true);
                    }}
                    className="flex items-center gap-1.5 mt-0.5"
                  >
                    <input
                      type="text"
                      value={usernameDraft}
                      maxLength={16}
                      onChange={(e) => {
                        setUsernameDraft(e.target.value);
                        setUsernameError('');
                        setUsernameSaved(false);
                      }}
                      className="flex-1 min-w-0 text-base font-bold text-[#0f2942] bg-transparent border-b border-[#cbd5e1] focus:border-[#0284c7] outline-none"
                    />
                    <button
                      type="submit"
                      className="px-2.5 py-1 rounded-lg bg-[#0284c7] hover:bg-[#0369a1] text-white text-xs font-bold cursor-pointer shrink-0"
                    >
                      {lang === 'en' ? 'Save' : 'Guardar'}
                    </button>
                  </form>
                  {usernameError && (
                    <p className="text-[11px] font-semibold text-[#dc2626] mt-1">
                      {usernameError}
                    </p>
                  )}
                  {usernameSaved && !usernameError && (
                    <p className="text-[11px] font-semibold text-[#059669] mt-1">
                      {lang === 'en'
                        ? 'Username saved successfully.'
                        : 'Nombre guardado correctamente.'}
                    </p>
                  )}
                </div>
              </div>

              {/* Standard Icons */}
              <div className="pt-2.5 border-t border-[#f1f5f9] flex flex-col gap-2">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#64748b]">
                  {lang === 'en' ? 'Profile Icon' : 'Icono de perfil'}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {isCurrentUserAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        if (!isCurrentUserAdmin) return;
                        setAvatar('permadeath_admin');
                      }}
                      title={lang === 'en' ? 'Admin Exclusive Icon' : 'Icono exclusivo Admin'}
                      className={`w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer transition-transform hover:scale-110 ${
                        avatar === 'permadeath_admin'
                          ? 'ring-2 ring-[#ef4444]'
                          : ''
                      }`}
                    >
                      <PermadeathSkullAvatar size={28} />
                    </button>
                  )}
                  {[
                    '🐟',
                    '🐠',
                    '🐡',
                    '🦈',
                    '🐙',
                    '🎣',
                    '👑',
                    '🏆',
                    '⚓',
                    '🔱',
                    '⭐',
                  ].map((icon) => (
                    <button
                      key={icon}
                      type="button"
                      onClick={() => setAvatar(icon)}
                      className={`w-8 h-8 rounded-lg flex items-center justify-center text-lg cursor-pointer transition-transform hover:scale-110 ${
                        avatar === icon
                          ? 'bg-[#bae6fd] border-2 border-[#0284c7]'
                          : 'bg-[#f8fafc] border border-[#e2e8f0]'
                      }`}
                    >
                      {icon}
                    </button>
                  ))}
                </div>
              </div>

              {/* Collapsible Section: Mastery Icons */}
              {(() => {
                const unlockedMasteryAvatars = REAL_FISH_AVATARS.filter(
                  (f) => (discoveredFish[f.id] ?? 0) >= 50
                ).length;
                return (
                  <div className="pt-2 border-t border-[#f1f5f9] flex flex-col gap-2">
                    <button
                      type="button"
                      data-testid="toggle-mastery-avatars-btn"
                      aria-expanded={showMasteryAvatars}
                      onClick={() => setShowMasteryAvatars((prev) => !prev)}
                      className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-[#f8fafc] hover:bg-[#f1f5f9] border border-[#e2e8f0] text-left transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-1.5 text-xs font-bold text-[#0f2942]">
                        <Medal className="w-3.5 h-3.5 text-[#ca8a04] fill-[#fde047] shrink-0" />
                        <span>{lang === 'en' ? 'Mastery Icons' : 'Iconos de Maestría'}</span>
                        <span className="text-[11px] font-semibold text-[#64748b] tabular-nums">
                          · {unlockedMasteryAvatars}/{REAL_FISH_AVATARS.length}
                        </span>
                      </span>
                      <span className="flex items-center gap-1 text-[11px] font-bold text-[#0284c7] shrink-0">
                        <span>
                          {showMasteryAvatars
                            ? lang === 'en'
                              ? 'Hide'
                              : 'Ocultar'
                            : lang === 'en'
                              ? 'Show'
                              : 'Mostrar'}
                        </span>
                        {showMasteryAvatars ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </span>
                    </button>

                    {showMasteryAvatars && (
                      <div
                        data-testid="mastery-avatars-panel"
                        className="flex flex-col gap-2 pt-0.5"
                      >
                        <p className="text-[11px] text-[#64748b]">
                          {lang === 'en'
                            ? 'Unlocked by reaching 50 catches of that species in the index.'
                            : 'Se desbloquean al conseguir 50 capturas de la especie en el índice.'}
                        </p>
                        <div className="grid grid-cols-6 gap-2 max-h-36 overflow-y-auto p-1 bg-[#f8fafc] rounded-lg border border-[#e2e8f0]">
                          {REAL_FISH_AVATARS.map((species) => {
                            const count = discoveredFish[species.id] ?? 0;
                            const mastered = count >= 50;
                            const avatarKey = `${MASTERY_AVATAR_PREFIX}${species.id}`;
                            const isSelected = avatar === avatarKey;
                            const localizedName = getFishName(species.id, lang);
                            return (
                              <button
                                key={avatarKey}
                                type="button"
                                data-testid={`mastery-avatar-${species.id}`}
                                disabled={!mastered}
                                onClick={() => {
                                  if (!mastered) return;
                                  setAvatar(avatarKey);
                                }}
                                title={
                                  mastered
                                    ? lang === 'en'
                                      ? `${localizedName} · Mastery unlocked (${count} catches)`
                                      : `${localizedName} · Maestría desbloqueada (${count} capturas)`
                                    : lang === 'en'
                                      ? `${localizedName} · Locked (${count}/50)`
                                      : `${localizedName} · Bloqueado (${count}/50)`
                                }
                                className={`relative w-10 h-10 rounded-lg flex items-center justify-center transition-transform ${
                                  mastered
                                    ? `cursor-pointer hover:scale-105 ${
                                        isSelected
                                          ? 'ring-2 ring-[#eab308] ring-offset-1'
                                          : ''
                                      }`
                                    : 'opacity-45 grayscale cursor-not-allowed'
                                }`}
                              >
                                <MasteryFishAvatar species={species} size={36} />
                                {!mastered && (
                                  <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#0f172a] border border-[#64748b] flex items-center justify-center">
                                    <Lock className="w-2.5 h-2.5 text-[#f8fafc]" />
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>

            {/* Catch History (Last 10 fish with date & time) */}
            <div
              data-testid="catch-history-section"
              className="shrink-0 rounded-xl bg-white border border-[#e2e8f0] p-3.5 shadow-sm flex flex-col gap-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0f2942]">
                  <Clock className="w-3.5 h-3.5 text-[#0284c7] shrink-0" />
                  <span>{lang === 'en' ? 'Catch History' : 'Historial de capturas'}</span>
                </span>
                <span className="text-[11px] font-bold text-[#64748b] tabular-nums">
                  {Math.min(catchHistory.length, 10)}/10
                </span>
              </div>

              {catchHistory.length === 0 ? (
                <p className="text-xs text-[#64748b] py-2 text-center bg-[#f8fafc] rounded-lg border border-dashed border-[#cbd5e1]">
                  {lang === 'en'
                    ? 'No catches recorded yet. Cast your line to start your history!'
                    : 'Aún no hay capturas registradas. ¡Lanza la caña para empezar tu historial!'}
                </p>
              ) : (
                <div className="flex flex-col gap-1.5 max-h-52 overflow-y-auto pr-0.5">
                  {catchHistory.slice(0, 10).map((entry, idx) => {
                    const speciesObj = ALL_FISH.find((f) => f.id === entry.fishId);
                    const rarityStyle = RARITIES[entry.rarity] ?? RARITIES['Común'];
                    const hasRealThumb = Boolean(speciesObj);
                    const localizedFishName = getFishName(entry.fishId, lang);
                    return (
                      <div
                        key={`${entry.uid}-${idx}`}
                        data-testid={`catch-history-item-${idx}`}
                        className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[#f8fafc] border border-[#e2e8f0]"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {hasRealThumb ? (
                            <div
                              className={`w-11 h-7 rounded-lg p-0.5 flex items-center justify-center shrink-0 border ${
                                isUnderworldSpecies(entry.fishId)
                                  ? 'bg-gradient-to-br from-[#2b0909] via-[#450a0a] to-[#170404] border-[#ef4444]/40'
                                  : 'bg-gradient-to-br from-[#132f4c] via-[#1b4965] to-[#0b1f33] border-[#38bdf8]/35'
                              }`}
                            >
                              <RealisticFishThumb
                                fishId={entry.fishId}
                                alt={localizedFishName}
                                variantIndex={entry.variantIndex}
                                className="w-full h-full object-contain drop-shadow-[0_2px_3px_rgba(0,0,0,0.45)]"
                              />
                            </div>
                          ) : (
                            <span
                              className="w-4 h-4 rounded-full border border-[#0f172a] shrink-0"
                              style={{
                                backgroundColor: speciesObj?.spriteColor ?? '#38bdf8',
                              }}
                            />
                          )}
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[#0f2942] truncate">
                              {localizedFishName}
                            </div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span
                                className="inline-block text-[10px] font-bold px-1.5 py-0 rounded"
                                style={{
                                  backgroundColor: rarityStyle.bgColor,
                                  color: rarityStyle.color,
                                }}
                              >
                                {getRarityName(entry.rarity, lang)}
                              </span>
                              {typeof entry.weightKg === 'number' && entry.weightKg > 0 && (
                                <span className="text-[10px] font-bold text-[#475569] tabular-nums">
                                  · {formatFishWeight(entry.weightKg, lang)}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <span className="text-[11px] font-semibold text-[#475569] tabular-nums shrink-0 text-right">
                          {formatCatchDateTime(entry.caughtAt, lang)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Total Stats Summary */}
            <div
              data-testid="profile-total-stats"
              className="shrink-0 rounded-xl bg-white border border-[#e2e8f0] p-3.5 shadow-sm flex flex-col gap-2.5"
            >
              <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0f2942]">
                <Trophy className="w-3.5 h-3.5 text-[#f59e0b] shrink-0" />
                <span>{lang === 'en' ? 'Total Stats' : 'Estadísticas totales'}</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-lg bg-[#f0f9ff] border border-[#bae6fd] p-2.5 flex flex-col items-center text-center gap-0.5">
                  <Fish className="w-4 h-4 text-[#0284c7]" />
                  <span className="font-display font-extrabold text-sm text-[#0f2942] tabular-nums">
                    {formatNumber(fishCount, lang)}
                  </span>
                  <span className="text-[10px] font-bold text-[#475569] leading-tight">
                    {lang === 'en' ? 'Fish caught' : 'Peces atrapados'}
                  </span>
                </div>
                <div className="rounded-lg bg-[#fefce8] border border-[#fde047] p-2.5 flex flex-col items-center text-center gap-0.5">
                  <CoinIcon size={17} />
                  <span className="font-display font-extrabold text-sm text-[#0f2942] tabular-nums">
                    {formatNumber(totalCoinsEarned, lang)}
                  </span>
                  <span className="text-[10px] font-bold text-[#475569] leading-tight">
                    {lang === 'en' ? 'Coins earned' : 'Monedas ganadas'}
                  </span>
                </div>
                <div className="rounded-lg bg-[#f8fafc] border border-[#cbd5e1] p-2.5 flex flex-col items-center text-center gap-0.5">
                  <Clock className="w-4 h-4 text-[#475569]" />
                  <span className="font-display font-extrabold text-sm text-[#0f2942] tabular-nums">
                    {playTimeSeconds >= 3600
                      ? `${Math.floor(playTimeSeconds / 3600)}h ${Math.floor((playTimeSeconds % 3600) / 60)}m`
                      : formatTime(playTimeSeconds)}
                  </span>
                  <span className="text-[10px] font-bold text-[#475569] leading-tight">
                    {lang === 'en' ? 'Playtime' : 'Tiempo de juego'}
                  </span>
                </div>
              </div>
            </div>

            {/* Google Account */}
            <div className="shrink-0 rounded-xl bg-white border border-[#e2e8f0] p-3 flex items-center justify-between gap-2 shadow-sm">
              <div className="min-w-0">
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#64748b]">
                  {lang === 'en'
                    ? 'Google Account · Cloud Save'
                    : 'Cuenta de Google · Guardado en la nube'}
                </div>
                <div className="text-xs font-bold text-[#0f2942] truncate mt-0.5">
                  {firebaseUser
                    ? firebaseUser.email ||
                      firebaseUser.displayName ||
                      (lang === 'en' ? 'Connected' : 'Conectado')
                    : lang === 'en'
                      ? 'Not signed in (local only)'
                      : 'Sin iniciar sesión (solo local)'}
                </div>
              </div>
              {firebaseUser ? (
                <button
                  type="button"
                  disabled={authLoading}
                  onClick={handleGoogleSignOut}
                  className="px-3 py-1.5 rounded-lg bg-[#fee2e2] hover:bg-[#fecaca] text-[#b91c1c] text-xs font-bold cursor-pointer shrink-0"
                >
                  {t('signOut', lang)}
                </button>
              ) : (
                <button
                  type="button"
                  disabled={authLoading}
                  onClick={handleGoogleSignIn}
                  className="px-3 py-1.5 rounded-lg bg-[#0284c7] hover:bg-[#0369a1] text-white text-xs font-bold cursor-pointer shrink-0"
                >
                  {authLoading
                    ? lang === 'en'
                      ? 'Connecting...'
                      : 'Conectando...'
                    : lang === 'en'
                      ? 'Connect Google'
                      : 'Conectar Google'}
                </button>
              )}
            </div>

            {/* Panel de Admin organizado y plegable (exclusivo salva2012mc@gmail.com) */}
            {isCurrentUserAdmin && (
              <div
                ref={adminPanelRef}
                className="shrink-0 rounded-xl bg-[#450a0a]/95 border border-[#dc2626] shadow-[0_0_12px_rgba(185,28,28,0.35)]"
              >
                <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                  <button
                    type="button"
                    data-testid="toggle-admin-tools-btn"
                    aria-expanded={showAdminTools}
                    onClick={() => {
                      const next = !showAdminTools;
                      setShowAdminTools(next);
                      if (next) {
                        window.setTimeout(() => {
                          adminPanelRef.current?.scrollIntoView({
                            behavior: 'smooth',
                            block: 'start',
                          });
                        }, 40);
                      }
                    }}
                    className="flex-1 flex items-center justify-between gap-2 hover:opacity-90 transition-opacity cursor-pointer text-left"
                  >
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#fecaca]">
                      {lang === 'en' ? '💀 Admin & Luck Panel' : '💀 Panel de Admin y Suerte'}
                    </span>
                    <span className="flex items-center gap-1 text-[11px] font-bold text-[#fde047]">
                      <span>
                        {showAdminTools
                          ? lang === 'en'
                            ? 'Hide'
                            : 'Ocultar'
                          : lang === 'en'
                            ? 'Open'
                            : 'Abrir'}
                      </span>
                      {showAdminTools ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </span>
                  </button>
                  <button
                    type="button"
                    data-testid="open-admin-command-btn"
                    onClick={() => {
                      sound.playClick();
                      setShowAdminCommandModal(true);
                    }}
                    title={
                      lang === 'en'
                        ? 'Open Luck Command Console (/luck)'
                        : 'Abrir Consola de Comando de Suerte (/suerte)'
                    }
                    className="px-2.5 py-1 rounded-lg bg-[#2a0606] hover:bg-[#450a0a] border border-[#f87171] text-[#fde047] font-mono text-[11px] font-black flex items-center gap-1 cursor-pointer shrink-0 shadow-sm"
                  >
                    <Terminal className="w-3.5 h-3.5 text-[#fde047]" />
                    <span>/cmd</span>
                  </button>
                </div>

                {showAdminTools && (
                  <div className="px-3 pb-3 pt-1 flex flex-col gap-3 border-t border-[#dc2626]/40">
                    {/* Sub-tabs */}
                    <div className="grid grid-cols-4 gap-1 p-1 rounded-lg bg-[#2a0606]">
                      <button
                        type="button"
                        onClick={() => setAdminSectionTab('restaurar')}
                        className={`py-1.5 px-1.5 rounded-md text-[11px] font-extrabold transition-colors cursor-pointer text-center ${
                          adminSectionTab === 'restaurar'
                            ? 'bg-[#ca8a04] text-[#1e1b4b]'
                            : 'text-[#fecaca] hover:bg-[#450a0a]'
                        }`}
                      >
                        {lang === 'en' ? 'Stats' : 'Estadísticas'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setAdminSectionTab('indice')}
                        className={`py-1.5 px-1.5 rounded-md text-[11px] font-extrabold transition-colors cursor-pointer text-center ${
                          adminSectionTab === 'indice'
                            ? 'bg-[#ca8a04] text-[#1e1b4b]'
                            : 'text-[#fecaca] hover:bg-[#450a0a]'
                        }`}
                      >
                        {t('index', lang)}
                      </button>
                      <button
                        type="button"
                        onClick={() => setAdminSectionTab('invocar')}
                        className={`py-1.5 px-1.5 rounded-md text-[11px] font-extrabold transition-colors cursor-pointer text-center ${
                          adminSectionTab === 'invocar'
                            ? 'bg-[#ca8a04] text-[#1e1b4b]'
                            : 'text-[#fecaca] hover:bg-[#450a0a]'
                        }`}
                      >
                        {lang === 'en' ? 'Summon' : 'Invocar'}
                      </button>
                      <button
                        type="button"
                        data-testid="admin-tab-suerte"
                        onClick={() => setAdminSectionTab('suerte')}
                        className={`py-1.5 px-1.5 rounded-md text-[11px] font-extrabold transition-colors cursor-pointer text-center flex items-center justify-center gap-1 ${
                          adminSectionTab === 'suerte'
                            ? 'bg-[#ca8a04] text-[#1e1b4b]'
                            : 'text-[#fecaca] hover:bg-[#450a0a]'
                        }`}
                      >
                        <span>⚡</span>
                        <span>{t('luckBoost', lang)}</span>
                      </button>
                    </div>

                    {adminSectionTab === 'restaurar' && (
                      <div className="flex flex-col gap-2">
                        <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                          <label className="flex flex-col gap-0.5 text-[#fecaca]">
                            <span>{t('coins', lang)}</span>
                            <input
                              type="number"
                              min={0}
                              value={adminCoinsInput}
                              onChange={(e) => {
                                setAdminCoinsInput(e.target.value);
                                setAdminRestoreSaved(false);
                              }}
                              className="px-2 py-1 rounded bg-[#2a0606] border border-[#f87171]/50 text-white font-bold outline-none"
                            />
                          </label>
                          <label className="flex flex-col gap-0.5 text-[#fecaca]">
                            <span>{t('captures', lang)}</span>
                            <input
                              type="number"
                              min={0}
                              value={adminCatchesInput}
                              onChange={(e) => {
                                setAdminCatchesInput(e.target.value);
                                setAdminRestoreSaved(false);
                              }}
                              className="px-2 py-1 rounded bg-[#2a0606] border border-[#f87171]/50 text-white font-bold outline-none"
                            />
                          </label>
                          <label className="flex flex-col gap-0.5 text-[#fecaca]">
                            <span>{lang === 'en' ? 'Total coins earned' : 'Dinero total ganado'}</span>
                            <input
                              type="number"
                              min={0}
                              value={adminTotalMoneyInput}
                              onChange={(e) => {
                                setAdminTotalMoneyInput(e.target.value);
                                setAdminRestoreSaved(false);
                              }}
                              className="px-2 py-1 rounded bg-[#2a0606] border border-[#f87171]/50 text-white font-bold outline-none"
                            />
                          </label>
                          <label className="flex flex-col gap-0.5 text-[#fecaca]">
                            <span>{lang === 'en' ? 'Time (minutes)' : 'Tiempo (minutos)'}</span>
                            <input
                              type="number"
                              min={0}
                              value={adminMinutesInput}
                              onChange={(e) => {
                                setAdminMinutesInput(e.target.value);
                                setAdminRestoreSaved(false);
                              }}
                              className="px-2 py-1 rounded bg-[#2a0606] border border-[#f87171]/50 text-white font-bold outline-none"
                            />
                          </label>
                        </div>
                        <label className="flex items-center gap-2 text-xs text-[#fecaca] font-semibold cursor-pointer">
                          <input
                            type="checkbox"
                            checked={underworldUnlocked}
                            onChange={(e) => {
                              if (!isCurrentUserAdmin) return;
                              const checked = e.target.checked;
                              setUnderworldUnlocked(checked);
                              try {
                                localStorage.setItem(
                                  'ice_fishing_underworld_unlocked',
                                  checked ? '1' : '0'
                                );
                              } catch {
                                // ignore
                              }
                            }}
                          />
                          <span>
                            {lang === 'en' ? 'Underworld unlocked' : 'Inframundo desbloqueado'}
                          </span>
                        </label>
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              if (!isCurrentUserAdmin) return;
                              const nextCoins = Math.max(0, Math.round(Number(adminCoinsInput) || 0));
                              const nextCatches = Math.max(0, Math.round(Number(adminCatchesInput) || 0));
                              const nextTotalMoney = Math.max(
                                0,
                                Math.round(Number(adminTotalMoneyInput) || 0)
                              );
                              const nextSeconds =
                                Math.max(0, Math.round(Number(adminMinutesInput) || 0)) * 60;
                              setCoins(nextCoins);
                              setFishCount(nextCatches);
                              luckChestTriggeredRef.current =
                                Math.floor(nextCatches / 100) * 100;
                              fishingStateRef.current = {
                                ...fishingStateRef.current,
                                fishCount: nextCatches,
                              };
                              setTotalCoinsEarned(nextTotalMoney);
                              setPlayTimeExact(nextSeconds);
                              setAdminRestoreMsg(
                                lang === 'en'
                                  ? '✓ Stats restored and saved to the cloud.'
                                  : '✓ Estadísticas restauradas y guardadas en la nube.'
                              );
                              setAdminRestoreSaved(true);
                              sound.playCelebration();
                            }}
                            className="flex-1 py-1.5 px-2.5 rounded-lg bg-[#ca8a04] hover:bg-[#eab308] text-[#1e1b4b] text-xs font-extrabold cursor-pointer"
                          >
                            {lang === 'en' ? 'Apply stats' : 'Aplicar estadísticas'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (!isCurrentUserAdmin) return;
                              try {
                                const raw = localStorage.getItem(BACKUP_SAVE_KEY);
                                if (!raw) return;
                                const b = JSON.parse(raw) as Partial<SaveData>;
                                if (typeof b.coins === 'number') {
                                  setCoins(b.coins);
                                  setAdminCoinsInput(String(b.coins));
                                }
                                if (typeof b.fishCount === 'number') {
                                  setFishCount(b.fishCount);
                                  fishingStateRef.current = {
                                    ...fishingStateRef.current,
                                    fishCount: b.fishCount,
                                  };
                                  setAdminCatchesInput(String(b.fishCount));
                                }
                                if (typeof b.totalCoinsEarned === 'number') {
                                  setTotalCoinsEarned(b.totalCoinsEarned);
                                  setAdminTotalMoneyInput(String(b.totalCoinsEarned));
                                }
                                if (typeof b.playTimeSeconds === 'number') {
                                  setPlayTimeExact(b.playTimeSeconds);
                                  setAdminMinutesInput(String(Math.floor(b.playTimeSeconds / 60)));
                                }
                                if (
                                  typeof b.totalXp === 'number' ||
                                  typeof b.level === 'number' ||
                                  typeof b.xp === 'number'
                                ) {
                                  const restoredLvl = sanitizeLevelAndXp(
                                    b.level,
                                    b.xp,
                                    b.totalXp
                                  );
                                  totalXpRef.current = restoredLvl.totalXp;
                                  setTotalXp(restoredLvl.totalXp);
                                }
                                if (b.discoveredFish) setDiscoveredFish(b.discoveredFish);
                                if (b.maxFishWeights) {
                                  setMaxFishWeights(
                                    sanitizeMaxFishWeights(b.maxFishWeights)
                                  );
                                }
                                if (b.ownedCosmetics) setOwnedCosmetics(b.ownedCosmetics);
                                if (b.equippedCosmetics) setEquippedCosmetics(b.equippedCosmetics);
                                if (typeof b.backpackCapacity === 'number') {
                                  applyBackpackCapacity(b.backpackCapacity);
                                }
                                if (b.claimedIndexRewards) {
                                  setClaimedIndexRewards(b.claimedIndexRewards);
                                }
                                if (b.claimedLevelRewards) {
                                  setClaimedLevelRewards(
                                    sanitizeClaimedLevelRewards(
                                      b.claimedLevelRewards
                                    )
                                  );
                                }
                                if (
                                  b.baitInventory !== undefined ||
                                  b.equippedBaitId !== undefined ||
                                  b.activeBaitCharges !== undefined
                                ) {
                                  const restoredBaitInv = sanitizeBaitInventory(
                                    b.baitInventory
                                  );
                                  const restoredBait = reconcileEquippedBait(
                                    restoredBaitInv,
                                    sanitizeEquippedBaitId(b.equippedBaitId),
                                    typeof b.activeBaitCharges === 'number'
                                      ? b.activeBaitCharges
                                      : 0
                                  );
                                  baitInventoryRef.current = restoredBaitInv;
                                  setBaitInventory(restoredBaitInv);
                                  equippedBaitIdRef.current =
                                    restoredBait.equippedBaitId;
                                  setEquippedBaitId(
                                    restoredBait.equippedBaitId
                                  );
                                  activeBaitChargesRef.current =
                                    restoredBait.activeCharges;
                                  setActiveBaitCharges(
                                    restoredBait.activeCharges
                                  );
                                }
                                if (Array.isArray(b.catchHistory)) {
                                  setCatchHistory(sanitizeCatchHistory(b.catchHistory));
                                }
                                const restoredLevelInfo =
                                  typeof b.totalXp === 'number' ||
                                  typeof b.level === 'number' ||
                                  typeof b.xp === 'number'
                                    ? sanitizeLevelAndXp(b.level, b.xp, b.totalXp)
                                    : levelProgress;
                                const restoredUnderworld = resolveUnderworldUnlockedFromLevel10({
                                  playerLevel: restoredLevelInfo.level,
                                  claimedLevelRewards: sanitizeClaimedLevelRewards(
                                    b.claimedLevelRewards
                                  ),
                                  savedUnderworldUnlocked: Boolean(b.underworldUnlocked),
                                });
                                setUnderworldUnlocked(restoredUnderworld);
                                localStorage.setItem(
                                  'ice_fishing_underworld_unlocked',
                                  restoredUnderworld ? '1' : '0'
                                );
                                const restoredTutorialStep = resolveInitialTutorialStep({
                                  tutorialDoneFlag: false,
                                  accountProgress: {
                                    fishCount: b.fishCount,
                                    totalCoinsEarned: b.totalCoinsEarned,
                                    coins: b.coins,
                                    playTimeSeconds: b.playTimeSeconds,
                                    discoveredFish: b.discoveredFish,
                                    ownedCosmetics: b.ownedCosmetics,
                                    catchHistoryLength: b.catchHistory?.length,
                                    hasOgTitle: b.hasOgTitle,
                                    underworldUnlocked: restoredUnderworld,
                                  },
                                });
                                setTutorialStep(restoredTutorialStep);
                                if (restoredTutorialStep === 0) {
                                  setMinigameTutorialDone(true);
                                  localStorage.setItem(TUTORIAL_STORAGE_KEY, '1');
                                  localStorage.setItem(MINIGAME_TUTORIAL_STORAGE_KEY, '1');
                                } else {
                                  setMinigameTutorialDone(false);
                                  localStorage.removeItem(TUTORIAL_STORAGE_KEY);
                                  localStorage.removeItem('infinite_catch_tutorial_done');
                                  localStorage.removeItem(MINIGAME_TUTORIAL_STORAGE_KEY);
                                }
                                setAdminRestoreMsg(
                                  lang === 'en'
                                    ? '✓ Full backup restored and saved to the cloud.'
                                    : '✓ Respaldo completo restaurado y guardado en la nube.'
                                );
                                setAdminRestoreSaved(true);
                                sound.playCelebration();
                              } catch {
                                // ignore
                              }
                            }}
                            className="py-1.5 px-2.5 rounded-lg bg-[#7f1d1d] hover:bg-[#991b1b] border border-[#fca5a5]/40 text-[#fecaca] text-xs font-bold cursor-pointer"
                          >
                            {lang === 'en' ? 'Load backup' : 'Cargar respaldo'}
                          </button>
                        </div>
                      </div>
                    )}

                    {adminSectionTab === 'indice' && (
                      <div className="flex flex-col gap-2">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                          <button
                            type="button"
                            data-testid="admin-recover-full-index"
                            onClick={() => {
                              if (!isCurrentUserAdmin) return;
                              setDiscoveredFish((prev) => {
                                const next: Record<number, number> = { ...prev };
                                for (const fish of ALL_FISH) {
                                  next[fish.id] = Math.max(1, next[fish.id] ?? 0);
                                }
                                return next;
                              });
                              setAdminRestoreMsg(
                                lang === 'en'
                                  ? '✓ Full index recovered and saved to the cloud.'
                                  : '✓ Todo el índice recuperado y guardado en la nube.'
                              );
                              setAdminRestoreSaved(true);
                              sound.playCelebration();
                            }}
                            className="py-1.5 px-2 rounded-lg bg-[#0369a1] hover:bg-[#0284c7] text-white text-[11px] font-extrabold cursor-pointer"
                          >
                            {lang === 'en' ? 'Unlock full index' : 'Recuperar todo el índice'}
                          </button>
                          <button
                            type="button"
                            data-testid="admin-mastery-all-fish"
                            onClick={() => {
                              if (!isCurrentUserAdmin) return;
                              setDiscoveredFish((prev) => {
                                const next: Record<number, number> = { ...prev };
                                for (const fish of ALL_FISH) {
                                  next[fish.id] = Math.max(50, next[fish.id] ?? 0);
                                }
                                return next;
                              });
                              setAdminRestoreMsg(
                                lang === 'en'
                                  ? '✓ Gold Mastery (50+) applied to entire index.'
                                  : '✓ Maestría de Oro (50+) aplicada a todo el índice.'
                              );
                              setAdminRestoreSaved(true);
                              sound.playCelebration();
                            }}
                            className="py-1.5 px-2 rounded-lg bg-[#a16207] hover:bg-[#ca8a04] text-[#fef9c3] text-[11px] font-extrabold cursor-pointer"
                          >
                            {lang === 'en' ? 'Gold all (50+)' : 'Oro en todos (50+)'}
                          </button>
                          <button
                            type="button"
                            data-testid="admin-platinum-all-fish"
                            onClick={() => {
                              if (!isCurrentUserAdmin) return;
                              setDiscoveredFish((prev) => {
                                const next: Record<number, number> = { ...prev };
                                for (const fish of ALL_FISH) {
                                  next[fish.id] = Math.max(
                                    PLATINUM_MASTERY_THRESHOLD,
                                    next[fish.id] ?? 0
                                  );
                                }
                                return next;
                              });
                              setOwnedCosmetics((prev) => {
                                const next = [...prev];
                                for (const fish of ALL_FISH) {
                                  const shirtId = getPlatinumFishShirtId(fish.id);
                                  if (!next.includes(shirtId)) next.push(shirtId);
                                }
                                return next;
                              });
                              setAdminRestoreMsg(
                                lang === 'en'
                                  ? '✓ Platinum Mastery (100+) & all "I LOVE" Fish Tees unlocked!'
                                  : '✓ ¡Maestría de Platino (100+) y todas las camisetas "I LOVE" desbloqueadas!'
                              );
                              setAdminRestoreSaved(true);
                              sound.playCelebration();
                            }}
                            className="py-1.5 px-2 rounded-lg bg-gradient-to-r from-[#0284c7] to-[#4f46e5] hover:brightness-110 text-white text-[11px] font-extrabold cursor-pointer"
                          >
                            {lang === 'en' ? 'Platinum all (100+)' : 'Platino todos (100+)'}
                          </button>
                        </div>

                        <div className="flex flex-wrap gap-1.5 items-center">
                          <select
                            value={adminMasteryFishId}
                            onChange={(e) => setAdminMasteryFishId(Number(e.target.value))}
                            className="flex-1 min-w-[140px] px-2 py-1.5 rounded-lg bg-[#2a0606] border border-[#f87171]/50 text-[#fecaca] text-xs font-bold outline-none"
                          >
                            {ALL_FISH.map((p) => {
                              const cnt = discoveredFish[p.id] ?? 0;
                              return (
                                <option key={p.id} value={p.id}>
                                  {p.id >= 101 ? '🔥' : '🐟'} {getFishName(p.id, lang)} ({cnt}/100
                                  {cnt >= 100 ? ' 💎' : cnt >= 50 ? ' ★' : ''})
                                </option>
                              );
                            })}
                          </select>
                          <button
                            type="button"
                            data-testid="admin-give-fish-mastery"
                            onClick={() => {
                              if (!isCurrentUserAdmin) return;
                              const target = ALL_FISH.find((f) => f.id === adminMasteryFishId);
                              const prevCount = discoveredFish[adminMasteryFishId] ?? 0;
                              setDiscoveredFish((prev) => ({
                                ...prev,
                                [adminMasteryFishId]: Math.max(50, prev[adminMasteryFishId] ?? 0),
                              }));
                              const targetName = target
                                ? getFishName(target.id, lang)
                                : lang === 'en'
                                  ? 'fish'
                                  : 'pez';
                              setAdminRestoreMsg(
                                lang === 'en'
                                  ? `✓ Gold Mastery (50+) granted to ${targetName}.`
                                  : `✓ Maestría de Oro (50+) aplicada a ${targetName}.`
                              );
                              setAdminRestoreSaved(true);
                              if (target && prevCount < 50) {
                                triggerMasteryCelebration(target, 'gold');
                              } else {
                                sound.playCelebration();
                              }
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-[#eab308] hover:bg-[#facc15] text-[#451a03] text-[11px] font-extrabold cursor-pointer shrink-0"
                          >
                            {lang === 'en' ? 'Gold (50+)' : 'Oro (50+)'}
                          </button>
                          <button
                            type="button"
                            data-testid="admin-give-fish-platinum"
                            onClick={() => {
                              if (!isCurrentUserAdmin) return;
                              const target = ALL_FISH.find((f) => f.id === adminMasteryFishId);
                              const prevCount = discoveredFish[adminMasteryFishId] ?? 0;
                              const platShirtId = getPlatinumFishShirtId(adminMasteryFishId);
                              setDiscoveredFish((prev) => ({
                                ...prev,
                                [adminMasteryFishId]: Math.max(
                                  PLATINUM_MASTERY_THRESHOLD,
                                  prev[adminMasteryFishId] ?? 0
                                ),
                              }));
                              setOwnedCosmetics((prev) =>
                                prev.includes(platShirtId) ? prev : [...prev, platShirtId]
                              );
                              const targetName = target
                                ? getFishName(target.id, lang)
                                : lang === 'en'
                                  ? 'fish'
                                  : 'pez';
                              setAdminRestoreMsg(
                                lang === 'en'
                                  ? `✓ Platinum (100+) + "I LOVE" Tee granted to ${targetName}.`
                                  : `✓ Platino (100+) + Camiseta "I LOVE" otorgada a ${targetName}.`
                              );
                              setAdminRestoreSaved(true);
                              if (target && prevCount < PLATINUM_MASTERY_THRESHOLD) {
                                triggerMasteryCelebration(target, 'platinum');
                              } else {
                                sound.playCelebration();
                              }
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-[#0284c7] to-[#4f46e5] hover:brightness-110 text-white text-[11px] font-extrabold cursor-pointer shrink-0"
                          >
                            {lang === 'en' ? 'Plat (100+)' : 'Platino (100+)'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (!isCurrentUserAdmin) return;
                              const target = ALL_FISH.find((f) => f.id === adminMasteryFishId);
                              setDiscoveredFish((prev) => ({
                                ...prev,
                                [adminMasteryFishId]: Math.max(1, prev[adminMasteryFishId] ?? 0),
                              }));
                              const targetName = target
                                ? getFishName(target.id, lang)
                                : lang === 'en'
                                  ? 'fish'
                                  : 'pez';
                              setAdminRestoreMsg(
                                lang === 'en'
                                  ? `✓ Discovered in index: ${targetName}.`
                                  : `✓ Descubierto en el índice: ${targetName}.`
                              );
                              setAdminRestoreSaved(true);
                              sound.playCelebration();
                            }}
                            className="px-2 py-1.5 rounded-lg bg-[#7f1d1d] hover:bg-[#991b1b] border border-[#f87171]/40 text-[#fecaca] text-[11px] font-bold cursor-pointer shrink-0"
                          >
                            1+
                          </button>
                        </div>
                      </div>
                    )}

                    {adminSectionTab === 'invocar' && (
                      <div className="flex flex-col gap-2">
                        <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#fca5a5]">
                          {lang === 'en' ? 'Test Minigames' : 'Probar Minijuegos'}
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          {rarityOrder.map((rarity) => (
                            <button
                              key={rarity}
                              type="button"
                              onClick={() => {
                                if (!isCurrentUserAdmin) return;
                                if (
                                  !canStoreCatchInBackpack(
                                    inventoryRef.current.length,
                                    backpackCapacityRef.current
                                  )
                                ) {
                                  sound.playMiss();
                                  triggerBackpackFullAlert(false);
                                  setAdminRestoreMsg(
                                    lang === 'en'
                                      ? `Backpack full (${inventoryRef.current.length}/${backpackCapacityRef.current}). Sell fish first.`
                                      : `Mochila llena (${inventoryRef.current.length}/${backpackCapacityRef.current}). Vende peces primero.`
                                  );
                                  return;
                                }
                                const currentPool =
                                  world === 'underworld'
                                    ? UNDERWORLD_POKEMON
                                    : world === 'sky'
                                      ? SKY_POKEMON
                                      : KANTO_SNOW_POKEMON;
                                const pool = currentPool.filter((p) => p.rarity === rarity);
                                const species =
                                  pool[Math.floor(Math.random() * pool.length)] ??
                                  currentPool[0];
                                const rolledW = rollFishWeightKg(species);
                                const testCatch: CaughtPokemon = {
                                  uid: `admin-${Date.now()}-${Math.random()}`,
                                  species,
                                  sellValue: calculateWeightedSellValue(species, rolledW),
                                  weightKg: rolledW,
                                  caughtAt: Date.now(),
                                  variantIndex:
                                    species.id === 103
                                      ? Math.floor(Math.random() * 10)
                                      : undefined,
                                };
                                setActivePanel('none');
                                setActiveMinigame(testCatch);
                              }}
                              className="px-2 py-1.5 rounded-lg bg-[#7f1d1d] hover:bg-[#991b1b] border border-[#ef4444]/60 text-[#fecaca] text-[11px] font-bold cursor-pointer truncate"
                            >
                              {lang === 'en' ? 'Summon' : 'Invocar'} {getRarityName(rarity, lang)}
                            </button>
                          ))}
                        </div>
                        <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#fca5a5] mt-1">
                          {lang === 'en' ? 'Test Animation' : 'Probar Animación'}
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          {rarityOrder.map((rarity) => (
                            <button
                              key={`anim-${rarity}`}
                              type="button"
                              onClick={() => {
                                if (!isCurrentUserAdmin) return;
                                const currentPool =
                                  world === 'underworld'
                                    ? UNDERWORLD_POKEMON
                                    : world === 'sky'
                                      ? SKY_POKEMON
                                      : KANTO_SNOW_POKEMON;
                                const pool = currentPool.filter((p) => p.rarity === rarity);
                                const species =
                                  pool[Math.floor(Math.random() * pool.length)] ??
                                  currentPool[0];
                                const rolledW = rollFishWeightKg(species);
                                const testCatch: CaughtPokemon = {
                                  uid: `admin-anim-${Date.now()}-${Math.random()}`,
                                  species,
                                  sellValue: calculateWeightedSellValue(species, rolledW),
                                  weightKg: rolledW,
                                  caughtAt: Date.now(),
                                  variantIndex:
                                    species.id === 103
                                      ? Math.floor(Math.random() * 10)
                                      : undefined,
                                };
                                fishingStateRef.current = {
                                  ...fishingStateRef.current,
                                  phase: 'CAUGHT',
                                  phaseTimer: 0,
                                };
                                setPhase('CAUGHT');
                                setLastCaught(testCatch);
                                setActivePanel('none');
                              }}
                              className="px-2 py-1.5 rounded-lg bg-[#2a0606] hover:bg-[#7f1d1d] border border-[#f87171]/50 text-[#fecaca] text-[11px] font-bold cursor-pointer truncate"
                            >
                              {lang === 'en' ? 'Anim' : 'Animación'} {getRarityName(rarity, lang)}
                            </button>
                          ))}
                        </div>
                        <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#fca5a5] mt-1">
                          {lang === 'en' ? 'Summon Specific Fish' : 'Invocar Pez Específico'}
                        </div>
                        <div className="flex gap-1.5">
                          <select
                            value={adminSelectedFishId}
                            onChange={(e) => setAdminSelectedFishId(Number(e.target.value))}
                            className="flex-1 min-w-0 px-2 py-1.5 rounded-lg bg-[#2a0606] border border-[#f87171]/50 text-[#fecaca] text-xs font-bold outline-none"
                          >
                            {ALL_FISH.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.id >= 101 ? '🔥 ' : '🐟 '} {getFishName(p.id, lang)} ({getRarityName(p.rarity, lang)})
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => {
                              if (!isCurrentUserAdmin) return;
                              const species =
                                ALL_FISH.find((p) => p.id === adminSelectedFishId) ??
                                ALL_FISH[0];
                              const rolledW = rollFishWeightKg(species);
                              const testCatch: CaughtPokemon = {
                                uid: `admin-fish-${Date.now()}-${Math.random()}`,
                                species,
                                sellValue: calculateWeightedSellValue(species, rolledW),
                                weightKg: rolledW,
                                caughtAt: Date.now(),
                                variantIndex:
                                  species.id === 103
                                    ? Math.floor(Math.random() * 10)
                                    : undefined,
                              };
                              if (!tryStoreCatchInBackpack(testCatch)) {
                                sound.playMiss();
                                triggerBackpackFullAlert(true);
                                setAdminRestoreMsg(
                                  lang === 'en'
                                    ? `Backpack full (${inventoryRef.current.length}/${backpackCapacityRef.current}). Sell fish first.`
                                    : `Mochila llena (${inventoryRef.current.length}/${backpackCapacityRef.current}). Vende peces primero.`
                                );
                                return;
                              }
                              const nextCount = fishingStateRef.current.fishCount + 1;
                              fishingStateRef.current = {
                                ...fishingStateRef.current,
                                phase: 'CAUGHT',
                                phaseTimer: 0,
                                fishCount: nextCount,
                              };
                              setPhase('CAUGHT');
                              setFishCount(nextCount);
                              setLastCaught(testCatch);
                              setCatchHistory((prev) =>
                                [toCatchHistoryEntry(testCatch), ...prev].slice(0, 10)
                              );
                              setDiscoveredFish((prev) => ({
                                ...prev,
                                [species.id]: (prev[species.id] ?? 0) + 1,
                              }));
                              setActivePanel('none');
                            }}
                            className="px-3 py-1.5 rounded-lg bg-[#991b1b] hover:bg-[#b91c1c] border border-[#ef4444] text-white text-xs font-bold cursor-pointer shrink-0"
                          >
                            {lang === 'en' ? 'Summon' : 'Invocar'}
                          </button>
                        </div>
                      </div>
                    )}

                    {adminSectionTab === 'suerte' && (
                      <div className="flex flex-col gap-2.5">
                        {/* Current Luck Status */}
                        <div className="p-2.5 rounded-lg bg-[#2a0606] border border-[#f87171]/40 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xl">🍀</span>
                            <div>
                              <div className="text-[11px] font-bold uppercase tracking-wider text-[#fecaca]">
                                {lang === 'en' ? 'Luck Status' : 'Estado de Suerte'}
                              </div>
                              <div className="text-xs font-display font-extrabold text-[#fde047]">
                                {luckSecondsLeft > 0
                                  ? lang === 'en'
                                    ? `Active: Luck x${activeLuckMultiplier}`
                                    : `Activo: Suerte x${activeLuckMultiplier}`
                                  : lang === 'en'
                                    ? 'Inactive: Normal Luck (x1)'
                                    : 'Inactivo: Suerte Normal (x1)'}
                              </div>
                            </div>
                          </div>
                          {luckSecondsLeft > 0 ? (
                            <div className="text-right">
                              <span className="px-2 py-0.5 rounded bg-[#15803d] text-white text-[11px] font-mono font-bold">
                                {formatLuckTimeRemaining(luckSecondsLeft)}
                              </span>
                            </div>
                          ) : (
                            <span className="text-[11px] font-bold text-[#fca5a5]">
                              {lang === 'en' ? 'No boost' : 'Sin boost'}
                            </span>
                          )}
                        </div>

                        {/* Inputs: Multiplier & Duration */}
                        <div className="grid grid-cols-2 gap-2 text-[11px]">
                          <label className="flex flex-col gap-0.5 text-[#fecaca]">
                            <span>
                              {lang === 'en'
                                ? 'Multiplier (e.g. 10, 50, 100)'
                                : 'Multiplicador (ej: 10, 50, 100)'}
                            </span>
                            <div className="flex items-center bg-[#2a0606] border border-[#f87171]/50 rounded overflow-hidden">
                              <span className="pl-2 pr-1 text-[#fde047] font-bold">x</span>
                              <input
                                type="number"
                                min={1}
                                max={100000}
                                step={1}
                                value={adminLuckMultField}
                                onChange={(e) => setAdminLuckMultField(e.target.value)}
                                className="w-full px-1 py-1 bg-transparent text-white font-bold outline-none"
                              />
                            </div>
                          </label>

                          <label className="flex flex-col gap-0.5 text-[#fecaca]">
                            <span>
                              {lang === 'en'
                                ? 'Duration (e.g. 30m, 1h, 24h, max)'
                                : 'Duración (ej: 30m, 1h, 24h, max)'}
                            </span>
                            <input
                              type="text"
                              value={adminLuckDurationField}
                              onChange={(e) => setAdminLuckDurationField(e.target.value)}
                              placeholder="1h / 30m / max"
                              className="px-2 py-1 rounded bg-[#2a0606] border border-[#f87171]/50 text-white font-bold outline-none"
                            />
                          </label>
                        </div>

                        {/* Quick Presets */}
                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#fca5a5]">
                            {lang === 'en' ? 'Quick Luck Presets:' : 'Atajos Rápidos de Suerte:'}
                          </span>
                          <div className="grid grid-cols-5 gap-1">
                            {[
                              { label: 'x5 · 15m', mult: 5, dur: '15m' },
                              { label: 'x10 · 30m', mult: 10, dur: '30m' },
                              { label: 'x50 · 1h', mult: 50, dur: '1h' },
                              { label: 'x100 · 24h', mult: 100, dur: '24h' },
                              { label: 'x1000 · Max', mult: 1000, dur: 'max' },
                            ].map((preset) => (
                              <button
                                key={preset.label}
                                type="button"
                                onClick={() => {
                                  if (!isCurrentUserAdmin) return;
                                  setAdminLuckMultField(String(preset.mult));
                                  setAdminLuckDurationField(preset.dur);
                                  const cmd = `/${lang === 'en' ? 'luck' : 'suerte'} ${preset.mult} ${preset.dur}`;
                                  const res = executeAdminLuckCommand(cmd);
                                  setAdminRestoreSaved(true);
                                  setAdminRestoreMsg(res.message);
                                }}
                                className="py-1 px-1 rounded bg-[#3b0a0a] hover:bg-[#5c0d0d] border border-[#ef4444]/60 text-[10px] font-bold text-[#fef08a] cursor-pointer text-center whitespace-nowrap"
                              >
                                {preset.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              if (!isCurrentUserAdmin) return;
                              const cmd = `/${lang === 'en' ? 'luck' : 'suerte'} ${adminLuckMultField} ${adminLuckDurationField}`;
                              const res = executeAdminLuckCommand(cmd);
                              setAdminRestoreSaved(true);
                              setAdminRestoreMsg(res.message);
                            }}
                            className="flex-1 py-1.5 px-3 rounded-lg bg-[#b91c1c] hover:bg-[#dc2626] border border-[#f87171] text-white text-xs font-extrabold cursor-pointer text-center"
                          >
                            {lang === 'en'
                              ? '⚡ Activate Custom Luck'
                              : '⚡ Activar Suerte Personalizada'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (!isCurrentUserAdmin) return;
                              const res = executeAdminLuckCommand('/luck reset');
                              setAdminRestoreSaved(true);
                              setAdminRestoreMsg(res.message);
                            }}
                            className="py-1.5 px-3 rounded-lg bg-[#3b0a0a] hover:bg-[#5c0d0d] border border-[#ef4444]/60 text-[#fca5a5] text-xs font-bold cursor-pointer"
                          >
                            {lang === 'en' ? 'Disable' : 'Desactivar'}
                          </button>
                        </div>

                        {/* Direct console command */}
                        <div className="pt-2 border-t border-[#dc2626]/30 flex flex-col gap-1.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#fca5a5] flex items-center justify-between">
                            <span>{lang === 'en' ? 'Console command' : 'Comando de consola'}</span>
                            <span className="text-[#fde047] lowercase font-mono">
                              {lang === 'en' ? '/ or F2 key' : 'tecla / o F2'}
                            </span>
                          </span>
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              value={adminCommandInput}
                              onChange={(e) => setAdminCommandInput(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  const res = executeAdminLuckCommand(adminCommandInput);
                                  setAdminRestoreSaved(true);
                                  setAdminRestoreMsg(res.message);
                                }
                              }}
                              placeholder={
                                lang === 'en'
                                  ? '/luck <multiplier> <time>'
                                  : '/suerte <multiplicador> <tiempo>'
                              }
                              className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#1a0505] border border-[#ef4444]/50 text-white font-mono text-xs outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const res = executeAdminLuckCommand(adminCommandInput);
                                setAdminRestoreSaved(true);
                                setAdminRestoreMsg(res.message);
                              }}
                              className="px-3 py-1.5 rounded-lg bg-[#ca8a04] hover:bg-[#eab308] text-[#1e1b4b] text-xs font-extrabold cursor-pointer shrink-0"
                            >
                              {lang === 'en' ? 'Run' : 'Ejecutar'}
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => setShowAdminCommandModal(true)}
                            className="w-full py-1 text-center text-[11px] font-bold text-[#fde047] hover:underline cursor-pointer flex items-center justify-center gap-1.5"
                          >
                            <Terminal className="w-3.5 h-3.5" />
                            <span>
                              {lang === 'en'
                                ? 'Open Floating Command Console'
                                : 'Abrir Consola Flotante de Comandos'}
                            </span>
                          </button>
                        </div>
                      </div>
                    )}

                    {adminRestoreSaved && (
                      <span className="text-[11px] font-bold text-[#fde047]">
                        {adminRestoreMsg ||
                          (lang === 'en'
                            ? '✓ Changes applied and saved to the cloud.'
                            : '✓ Cambios aplicados y guardados en la nube.')}
                      </span>
                    )}
                  </div>
                )}
              </div>
            )}
            </div>
          </div>
        </div>
      )}

      {/* DAILY QUESTS MODAL */}
      {mode === 'playing' && activePanel === 'quests' && (() => {
        const currentDaily = ensureDailyQuestsCurrent(dailyQuests);
        const completedCount = currentDaily.quests.filter((q) => q.claimed).length;
        const resetMs = getMsUntilNextDailyReset();
        const resetHours = Math.floor(resetMs / 3_600_000);
        const resetMins = Math.floor((resetMs % 3_600_000) / 60_000);

        return (
          <div className="fixed inset-0 bg-[#0f2942]/65 backdrop-blur-sm flex items-center justify-center p-2 sm:p-5 z-30 animate-ui-backdrop">
            <div
              data-testid="daily-quests-modal"
              className="w-full max-w-lg max-h-[92dvh] rounded-2xl bg-[#f8fafc] border-2 border-[#f59e0b] shadow-2xl flex flex-col overflow-hidden animate-ui-modal-in"
            >
              <div className="px-5 py-4 bg-gradient-to-r from-[#0f172a] via-[#1e293b] to-[#0f172a] text-white flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#fbbf24] to-[#d97706] text-[#1e1b4b] flex items-center justify-center shadow-md shrink-0">
                    <ScrollText className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-display font-extrabold text-lg sm:text-xl leading-tight">
                      {lang === 'en' ? 'Daily Quests' : 'Misiones Diarias'}
                    </h2>
                    <p className="text-[11px] font-semibold text-[#cbd5e1] flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#fbbf24] shrink-0" />
                      <span>
                        {lang === 'en'
                          ? `Resets in ${resetHours}h ${String(resetMins).padStart(2, '0')}m`
                          : `Se reinician en ${resetHours}h ${String(resetMins).padStart(2, '0')}m`}
                      </span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/20 text-xs font-extrabold text-[#fde047] tabular-nums">
                    {completedCount}/{currentDaily.quests.length}
                  </span>
                  <button
                    type="button"
                    onClick={closeActivePanel}
                    aria-label={lang === 'en' ? 'Close' : 'Cerrar'}
                    className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="p-4 sm:p-5 flex-1 overflow-y-auto flex flex-col gap-3">
                {questClaimBanner && (
                  <div
                    data-testid="quest-claim-banner"
                    className="rounded-xl bg-gradient-to-r from-[#dcfce7] to-[#bbf7d0] border border-[#22c55e] px-3.5 py-2.5 text-xs font-extrabold text-[#166534] flex items-center gap-2 shadow-sm"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-[#16a34a]" />
                    <span>{questClaimBanner}</span>
                  </div>
                )}

                {currentDaily.quests.map((q) => {
                  const pct = Math.min(100, Math.round((q.progress / Math.max(1, q.target)) * 100));
                  const isReady = q.progress >= q.target && !q.claimed;
                  const isHard = q.difficulty === 'hard';

                  return (
                    <div
                      key={q.id}
                      data-testid={`daily-quest-${q.id}`}
                      className={`rounded-2xl border-2 p-4 flex flex-col gap-3 transition-all ${
                        q.claimed
                          ? 'bg-[#f1f5f9] border-[#cbd5e1] opacity-75'
                          : isHard
                            ? 'bg-gradient-to-br from-[#fffbeb] via-[#fef3c7]/60 to-[#fff7ed] border-[#f59e0b] shadow-md'
                            : 'bg-white border-[#e2e8f0] shadow-sm'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex flex-col gap-1 min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider inline-flex items-center gap-1 ${
                                isHard
                                  ? 'bg-gradient-to-r from-[#dc2626] to-[#ea580c] text-white'
                                  : q.difficulty === 'medium'
                                    ? 'bg-[#e0f2fe] text-[#0369a1]'
                                    : 'bg-[#dcfce7] text-[#15803d]'
                              }`}
                            >
                              {isHard && <Flame className="w-3 h-3" />}
                              {isHard
                                ? lang === 'en'
                                  ? 'Hard Challenge'
                                  : 'Misión Difícil'
                                : q.difficulty === 'medium'
                                  ? lang === 'en'
                                    ? 'Medium'
                                    : 'Media'
                                  : lang === 'en'
                                    ? 'Daily'
                                    : 'Diaria'}
                            </span>
                            <span className="font-display font-extrabold text-sm text-[#0f2942]">
                              {lang === 'en' ? q.titleEn : q.titleEs}
                            </span>
                          </div>
                          <p className="text-xs font-semibold text-[#475569]">
                            {lang === 'en' ? q.descEn : q.descEs}
                          </p>
                        </div>

                        <button
                          type="button"
                          data-testid={`claim-quest-${q.id}`}
                          disabled={!isReady}
                          onClick={() => handleClaimDailyQuest(q.id)}
                          className={`px-3.5 py-2 rounded-xl font-display font-extrabold text-xs shrink-0 transition-all ${
                            q.claimed
                              ? 'bg-[#e2e8f0] text-[#64748b] cursor-default'
                              : isReady
                                ? 'bg-gradient-to-b from-[#22c55e] to-[#16a34a] hover:brightness-110 text-white shadow-md active:scale-95 cursor-pointer ring-2 ring-[#86efac]'
                                : 'bg-[#e2e8f0] text-[#94a3b8] cursor-not-allowed'
                          }`}
                        >
                          {q.claimed
                            ? lang === 'en'
                              ? 'Claimed'
                              : 'Reclamada'
                            : isReady
                              ? lang === 'en'
                                ? 'Claim'
                                : 'Reclamar'
                              : lang === 'en'
                                ? 'In Progress'
                                : 'En curso'}
                        </button>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between text-[11px] font-bold">
                          <span className="text-[#475569] tabular-nums">
                            {formatQuestProgressLabel(q, lang)}
                          </span>
                          <span className="text-[#0f2942] tabular-nums">{pct}%</span>
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-[#e2e8f0] overflow-hidden">
                          <div
                            className={`h-full transition-all duration-300 ${
                              q.claimed
                                ? 'bg-[#94a3b8]'
                                : isHard
                                  ? 'bg-gradient-to-r from-[#f59e0b] to-[#ea580c]'
                                  : 'bg-gradient-to-r from-[#38bdf8] to-[#0284c7]'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-wrap pt-0.5">
                        <span className="text-[11px] font-bold text-[#64748b]">
                          {lang === 'en' ? 'Reward:' : 'Recompensa:'}
                        </span>
                        {q.rewardCoins > 0 && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#fef9c3] border border-[#fde047] text-[11px] font-extrabold text-[#92400e] tabular-nums">
                            <CoinIcon size={14} />
                            +{formatNumber(q.rewardCoins, lang)}
                          </span>
                        )}
                        {q.rewardLuckDurationMs && q.rewardLuckMultiplier && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#dcfce7] border border-[#4ade80] text-[11px] font-extrabold text-[#166534]">
                            🍀 {lang === 'en' ? 'Luck' : 'Suerte'} x{q.rewardLuckMultiplier} (
                            {Math.round(q.rewardLuckDurationMs / 60_000)}m)
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })()}

      {/* REWARD ROAD MODAL (CAMINO DE RECOMPENSAS NIVEL 1 A 100) */}
      {mode === 'playing' && activePanel === 'rewards' && (() => {
        const claimedTotal = REWARD_ROAD_MILESTONES.filter(
          (m) => Boolean(claimedLevelRewards[m.level])
        ).length;
        const unlockedTotal = REWARD_ROAD_MILESTONES.filter(
          (m) => levelProgress.level >= m.level
        ).length;
        const levelPct = Math.min(
          100,
          Math.max(0, Math.round(levelProgress.progressRatio * 100))
        );

        return (
          <div
            onClick={closeActivePanel}
            className="fixed inset-0 bg-[#0f2942]/65 backdrop-blur-sm flex items-center justify-center p-2 sm:p-5 z-30 animate-ui-backdrop"
          >
            <div
              data-testid="reward-road-modal"
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl max-h-[92dvh] rounded-2xl bg-[#f8fafc] border-2 border-[#6366f1] shadow-2xl flex flex-col overflow-hidden animate-ui-modal-in"
            >
              {/* Modal Header */}
              <div className="px-4 sm:px-5 py-3 bg-gradient-to-r from-[#1e1b4b] via-[#312e81] to-[#1e1b4b] text-white flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#818cf8] to-[#4f46e5] text-white flex items-center justify-center shadow-md shrink-0 border border-white/25">
                    <Trophy className="w-5 h-5 text-[#fde047]" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-display font-extrabold text-base sm:text-lg leading-tight truncate">
                      {lang === 'en'
                        ? `Reward Road · Levels 1–${REWARD_ROAD_MAX_LEVEL}`
                        : `Camino de Recompensas · Niveles 1–${REWARD_ROAD_MAX_LEVEL}`}
                    </h2>
                    <p className="text-[11px] font-semibold text-[#c7d2fe] truncate">
                      {lang === 'en'
                        ? 'Lv. 10 Underworld · Lv. 20–100 Scaling (Max 5x · 1:30)'
                        : 'Nv. 10 Inframundo · Nv. 20–100 Escalado (Máx 5x · 1:30)'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/20 text-xs font-extrabold text-[#fde047] tabular-nums">
                    {claimedTotal}/{REWARD_ROAD_MILESTONES.length}
                  </span>
                  <button
                    type="button"
                    data-testid="close-reward-road-btn"
                    onClick={closeActivePanel}
                    aria-label={lang === 'en' ? 'Close' : 'Cerrar'}
                    className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 active:scale-95 flex items-center justify-center text-white cursor-pointer transition-transform"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Current Player Level & XP Summary Bar */}
              <div className="px-4 sm:px-5 py-2.5 bg-gradient-to-b from-[#eef2ff] to-[#e0e7ff] border-b border-[#c7d2fe] flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-[#312e81] text-white font-display font-extrabold text-xs sm:text-sm tabular-nums shadow-sm">
                      <Star className="w-3.5 h-3.5 text-[#fde047] fill-[#fde047]" />
                      {lang === 'en'
                        ? `LV ${levelProgress.level}`
                        : `NV ${levelProgress.level}`}
                    </span>
                    <span className="text-xs font-extrabold text-[#3730a3] tabular-nums">
                      {levelProgress.level >= MAX_PLAYER_LEVEL
                        ? lang === 'en'
                          ? 'MAX LEVEL (100%)'
                          : 'NIVEL MÁXIMO (100%)'
                        : `${formatNumber(levelProgress.currentLevelXp, lang)} / ${formatNumber(levelProgress.xpForNextLevel, lang)} XP (${levelPct}%)`}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold text-[#4338ca] tabular-nums">
                      {lang === 'en'
                        ? `${unlockedTotal}/${REWARD_ROAD_MILESTONES.length} unlocked`
                        : `${unlockedTotal}/${REWARD_ROAD_MILESTONES.length} desbloqueados`}
                    </span>
                    {unclaimedLevelRewardsCount > 0 && (
                      <button
                        type="button"
                        data-testid="claim-all-level-rewards-btn"
                        onClick={handleClaimAllLevelRewards}
                        className="px-3 py-1 rounded-lg bg-[#16a34a] hover:bg-[#15803d] active:scale-95 text-white font-display font-extrabold text-xs cursor-pointer shadow-sm transition-transform"
                      >
                        {lang === 'en'
                          ? `Claim All (${unclaimedLevelRewardsCount})`
                          : `Reclamar todo (${unclaimedLevelRewardsCount})`}
                      </button>
                    )}
                  </div>
                </div>

                <div className="w-full h-2 rounded-full bg-[#c7d2fe] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#6366f1] via-[#4f46e5] to-[#3730a3] transition-all duration-300"
                    style={{ width: `${levelPct}%` }}
                  />
                </div>
              </div>

              {rewardRoadBanner && (
                <div
                  data-testid="reward-road-claim-banner"
                  className="mx-4 mt-2.5 px-3 py-1.5 rounded-xl bg-[#dcfce7] border border-[#22c55e] text-[#14532d] text-xs font-extrabold flex items-center justify-between gap-2"
                >
                  <span className="truncate">{rewardRoadBanner}</span>
                  <button
                    type="button"
                    onClick={() => setRewardRoadBanner('')}
                    className="text-[#166534] hover:underline text-[11px] cursor-pointer shrink-0"
                  >
                    OK
                  </button>
                </div>
              )}

              {/* Ordered 100-Level Milestones List (Visual, low-text, mobile/desktop friendly) */}
              <div
                data-testid="reward-road-list"
                className="flex-1 min-h-0 p-3.5 sm:p-4 overflow-y-auto overscroll-contain flex flex-col gap-2.5"
              >
                {REWARD_ROAD_MILESTONES.map((milestone, idx) => {
                  const status = getRewardRoadStatus(
                    milestone.level,
                    levelProgress.level,
                    claimedLevelRewards
                  );
                  const isCurrentLevel = milestone.level === levelProgress.level;
                  const isNextTarget = milestone.level === levelProgress.level + 1;
                  const xpNeededForThis = getXpRequiredForLevel(milestone.level);
                  const isLast = idx === REWARD_ROAD_MILESTONES.length - 1;
                  const isUnderworldMilestone = Boolean(milestone.unlocksUnderworld);
                  const isMajor = Boolean(milestone.isMajorMilestone);

                  return (
                    <div
                      key={milestone.level}
                      data-testid={`reward-road-item-${milestone.level}`}
                      data-status={status}
                      data-hell-theme={isUnderworldMilestone ? 'true' : undefined}
                      className="relative flex items-stretch gap-2.5"
                    >
                      {/* Left Road Node & Connector Line */}
                      <div className="flex flex-col items-center shrink-0 w-10">
                        <div
                          className={`w-9 h-9 rounded-xl flex flex-col items-center justify-center font-display font-extrabold text-xs tabular-nums border-2 shadow-sm ${
                            isUnderworldMilestone
                              ? 'bg-gradient-to-br from-[#dc2626] via-[#991b1b] to-[#450a0a] border-[#fb923c] text-[#fef08a] shadow-[0_0_16px_rgba(239,68,68,0.7)]'
                              : status === 'claimed'
                                ? 'bg-gradient-to-br from-[#dcfce7] to-[#bbf7d0] border-[#22c55e] text-[#15803d]'
                                : status === 'claimable'
                                  ? 'bg-gradient-to-br from-[#fde047] via-[#f59e0b] to-[#d97706] border-[#fef08a] text-[#1e1b4b] shadow-[0_0_12px_rgba(245,158,11,0.45)]'
                                  : isMajor
                                    ? 'bg-gradient-to-br from-[#e0e7ff] to-[#c7d2fe] border-[#6366f1] text-[#312e81]'
                                    : 'bg-[#e2e8f0] border-[#cbd5e1] text-[#64748b]'
                          }`}
                        >
                          <span className="text-[8px] uppercase leading-none opacity-80">
                            {lang === 'en' ? 'LV' : 'NV'}
                          </span>
                          <span className="text-xs leading-tight">
                            {milestone.level}
                          </span>
                        </div>
                        {!isLast && (
                          <div
                            className={`w-1 flex-1 my-0.5 rounded-full ${
                              levelProgress.level > milestone.level
                                ? 'bg-gradient-to-b from-[#6366f1] to-[#4f46e5]'
                                : 'bg-[#cbd5e1]'
                            }`}
                          />
                        )}
                      </div>

                      {/* Compact Visual Milestone Card */}
                      <div
                        className={`relative overflow-hidden flex-1 min-w-0 px-3 py-2.5 rounded-xl border-2 transition-all flex items-center justify-between gap-2.5 ${
                          isUnderworldMilestone
                            ? status === 'claimable'
                              ? 'bg-gradient-to-r from-[#450a0a] via-[#991b1b] to-[#dc2626] border-[#fde047] ring-2 ring-[#f97316]/80 shadow-[0_0_26px_rgba(239,68,68,0.7)]'
                              : 'bg-gradient-to-r from-[#450a0a] via-[#7f1d1d] to-[#b91c1c] border-[#ef4444] shadow-[0_0_22px_rgba(220,38,38,0.5)]'
                            : status === 'claimed'
                              ? 'bg-gradient-to-r from-[#f0fdf4] to-[#dcfce7]/50 border-[#86efac]'
                              : status === 'claimable'
                                ? 'bg-gradient-to-r from-[#fffbeb] via-[#fef3c7]/70 to-[#fffbeb] border-[#f59e0b] shadow-md'
                                : isMajor || isCurrentLevel || isNextTarget
                                  ? 'bg-gradient-to-r from-[#eef2ff]/70 to-white border-[#818cf8] shadow-sm'
                                  : 'bg-white/90 border-[#cbd5e1]'
                        }`}
                      >
                        {isUnderworldMilestone && (
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(251,146,60,0.28),transparent_58%)]"
                          />
                        )}
                        <div className="relative z-10 flex items-center gap-2.5 min-w-0">
                          <div
                            data-testid={`reward-badge-${milestone.level}`}
                            data-badge-type={milestone.badgeType}
                            className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border-2 shadow-inner ${
                              isUnderworldMilestone
                                ? 'bg-gradient-to-br from-[#7f1d1d] to-[#450a0a] border-[#f97316]'
                                : status === 'claimed'
                                  ? 'bg-[#dcfce7] border-[#4ade80]'
                                  : status === 'claimable'
                                    ? 'bg-gradient-to-br from-[#fef9c3] to-[#fde68a] border-[#f59e0b]'
                                    : isMajor
                                      ? 'bg-[#e0e7ff] border-[#818cf8]'
                                      : 'bg-[#f1f5f9] border-[#cbd5e1]'
                            }`}
                          >
                            <RewardRoadBadgeSvg badgeType={milestone.badgeType} />
                          </div>

                          <div className="min-w-0 flex flex-col gap-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <h3
                                className={`font-display font-extrabold text-xs sm:text-sm leading-tight truncate ${
                                  isUnderworldMilestone ? 'text-[#fef2f2]' : 'text-[#0f2942]'
                                }`}
                              >
                                {lang === 'en' ? milestone.titleEn : milestone.titleEs}
                              </h3>
                              {isCurrentLevel && (
                                <span className="px-1.5 py-0.5 rounded bg-[#e0e7ff] border border-[#818cf8] text-[#312e81] font-extrabold text-[9px] uppercase">
                                  {lang === 'en' ? 'Current' : 'Actual'}
                                </span>
                              )}
                              <span
                                className={`text-[10px] font-bold tabular-nums ${
                                  isUnderworldMilestone ? 'text-[#fecaca]' : 'text-[#64748b]'
                                }`}
                              >
                                · {formatNumber(xpNeededForThis, lang)} XP
                              </span>
                            </div>

                            {/* Visual Reward Chips */}
                            <div className="flex items-center gap-1.5 flex-wrap">
                              {milestone.coins > 0 && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#fef9c3] border border-[#fde047] text-[11px] font-extrabold text-[#92400e] tabular-nums">
                                  <CoinIcon size={12} />
                                  +{formatNumber(milestone.coins, lang)}
                                </span>
                              )}
                              {milestone.luckMultiplier && milestone.luckDurationMs && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#dcfce7] border border-[#4ade80] text-[11px] font-extrabold text-[#166534] tabular-nums">
                                  🍀 x{milestone.luckMultiplier} (
                                  {formatRewardDuration(milestone.luckDurationMs)})
                                </span>
                              )}
                              {milestone.baitId && milestone.baitCount && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#e0e7ff] border border-[#818cf8] text-[11px] font-extrabold text-[#312e81]">
                                  🪱 x{milestone.baitCount}{' '}
                                  {lang === 'en'
                                    ? milestone.baitLabelEn || 'Bait'
                                    : milestone.baitLabelEs || 'Cebo'}
                                </span>
                              )}
                              {milestone.unlocksUnderworld && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#450a0a] border border-[#fb923c] text-[11px] font-extrabold text-[#fde047] shadow-sm">
                                  🔥{' '}
                                  {lang === 'en'
                                    ? 'Hell · Underworld'
                                    : 'Infierno · Inframundo'}
                                </span>
                              )}
                              {(milestone.perkLabelEs || milestone.perkLabelEn) && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#fae8ff] border border-[#d946ef] text-[11px] font-extrabold text-[#701a75]">
                                  {lang === 'en'
                                    ? milestone.perkLabelEn
                                    : milestone.perkLabelEs}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Claim / Status Action */}
                        <div className="relative z-10 shrink-0">
                          {status === 'claimed' ? (
                            <span
                              data-testid={`reward-claimed-badge-${milestone.level}`}
                              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-extrabold ${
                                isUnderworldMilestone
                                  ? 'bg-[#450a0a]/90 border border-[#fb923c] text-[#fde047]'
                                  : 'bg-[#dcfce7] border border-[#4ade80] text-[#15803d]'
                              }`}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span className="hidden sm:inline">
                                {lang === 'en' ? 'Claimed' : 'Reclamado'}
                              </span>
                            </span>
                          ) : status === 'claimable' ? (
                            <button
                              type="button"
                              data-testid={`claim-level-reward-${milestone.level}`}
                              onClick={() => handleClaimLevelReward(milestone.level)}
                              className={`px-3.5 py-1.5 rounded-xl font-display font-extrabold text-xs cursor-pointer shadow-md transition-transform active:scale-95 ${
                                isUnderworldMilestone
                                  ? 'bg-gradient-to-b from-[#fbbf24] to-[#ea580c] hover:brightness-110 text-[#450a0a] border border-[#fef08a]'
                                  : 'bg-gradient-to-b from-[#22c55e] to-[#16a34a] hover:from-[#16a34a] hover:to-[#15803d] text-white'
                              }`}
                            >
                              {lang === 'en' ? 'Claim' : 'Reclamar'}
                            </button>
                          ) : (
                            <span
                              data-testid={`reward-locked-badge-${milestone.level}`}
                              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold tabular-nums ${
                                isUnderworldMilestone
                                  ? 'bg-[#450a0a]/85 border border-[#f87171]/70 text-[#fecaca]'
                                  : 'bg-[#f1f5f9] border border-[#cbd5e1] text-[#64748b]'
                              }`}
                            >
                              <Lock className="w-3.5 h-3.5" />
                              {lang === 'en'
                                ? `LV ${milestone.level}`
                                : `NV ${milestone.level}`}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })()}

      {/* ÍNDICE DE PESCA MODAL (Diseño limpio, amplio y organizado) */}
      {mode === 'playing' && activePanel === 'index' && (() => {
        const MASTERY_TARGET = GOLD_MASTERY_THRESHOLD;
        const PLATINUM_TARGET = PLATINUM_MASTERY_THRESHOLD;
        const isUw = indexTab === 'underworld';
        const isSkyIdx = indexTab === 'sky';
        const currentPool = isUw
          ? UNDERWORLD_POKEMON
          : isSkyIdx
            ? SKY_POKEMON
            : KANTO_SNOW_POKEMON;
        const discoveredCount = currentPool.filter(
          (p) => (discoveredFish[p.id] ?? 0) > 0
        ).length;
        const masteredCount = currentPool.filter(
          (p) => (discoveredFish[p.id] ?? 0) >= MASTERY_TARGET
        ).length;
        const platinumCount = currentPool.filter(
          (p) => (discoveredFish[p.id] ?? 0) >= PLATINUM_TARGET
        ).length;
        const collectionPct = Math.round(
          (discoveredCount / Math.max(1, currentPool.length)) * 100
        );
        const unclaimedFish = currentPool.filter(
          (p) => (discoveredFish[p.id] ?? 0) > 0 && !claimedIndexRewards[p.id]
        );
        const unclaimedCoins = unclaimedFish.length * 50;

        const availableRarities = rarityOrder.filter((r) =>
          currentPool.some((p) => p.rarity === r)
        );
        const activeRarityFilter =
          indexRarityFilter === 'Todas' ||
          availableRarities.includes(indexRarityFilter)
            ? indexRarityFilter
            : 'Todas';
        const visibleRarities =
          activeRarityFilter === 'Todas'
            ? availableRarities
            : [activeRarityFilter];

        const searchNorm = indexSearch.trim().toLowerCase();
        const matchesFilters = (fish: PokemonSpecies) => {
          const count = discoveredFish[fish.id] ?? 0;
          const unlocked = count > 0;
          if (indexStatusFilter === 'discovered' && !unlocked) return false;
          if (indexStatusFilter === 'missing' && unlocked) return false;
          if (searchNorm) {
            if (!unlocked) return false;
            return (
              getFishName(fish.id, lang).toLowerCase().includes(searchNorm) ||
              fish.name.toLowerCase().includes(searchNorm)
            );
          }
          return true;
        };

        const totalShown = visibleRarities.reduce(
          (sum, rarity) =>
            sum +
            currentPool.filter((p) => p.rarity === rarity && matchesFilters(p)).length,
          0
        );

        return (
          <div className="fixed inset-0 bg-[#0f2942]/65 backdrop-blur-[2px] flex items-center justify-center p-2 sm:p-5 z-20 animate-ui-backdrop">
            <div
              className={`w-full max-w-5xl rounded-2xl shadow-2xl flex flex-col max-h-[92dvh] overflow-hidden animate-ui-modal-in ${
                isUw
                  ? 'bg-[#140606] border border-[#ef4444]/40 text-[#fef2f2]'
                  : 'bg-[#f8fafc] border border-[#cbd5e1] text-[#0f2942]'
              }`}
            >
              {/* Cabecera limpia y barra de progreso */}
              <div
                className={`shrink-0 px-5 sm:px-6 pt-5 pb-4 border-b ${
                  isUw ? 'border-[#ef4444]/20 bg-[#1a0808]' : 'border-[#e2e8f0] bg-white'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5">
                      <h2
                        className={`font-display font-extrabold text-xl sm:text-2xl tracking-tight ${
                          isUw ? 'text-[#fef2f2]' : 'text-[#0f2942]'
                        }`}
                      >
                        {isUw
                          ? lang === 'en'
                            ? 'Fishing Index · Underworld'
                            : 'Índice de Pesca · Inframundo'
                          : lang === 'en'
                            ? 'Fishing Index · Normal River'
                            : 'Índice de Pesca · Río Normal'}
                      </h2>
                    </div>
                    <div
                      data-testid="index-mastery-summary"
                      className={`mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm tabular-nums ${
                        isUw ? 'text-[#fca5a5]' : 'text-[#64748b]'
                      }`}
                    >
                      <span>
                        <strong className={isUw ? 'text-white' : 'text-[#0f2942]'}>
                          {discoveredCount}/{currentPool.length}
                        </strong>{' '}
                        {lang === 'en'
                          ? `species discovered (${collectionPct}%)`
                          : `especies descubiertas (${collectionPct}%)`}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Medal className="w-3.5 h-3.5 text-[#ca8a04] fill-[#facc15] shrink-0" />
                        <strong className={isUw ? 'text-[#fde68a]' : 'text-[#854d0e]'}>
                          {masteredCount}/{currentPool.length}
                        </strong>{' '}
                        {lang === 'en' ? 'gold (50+)' : 'oro (50+)'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Crown className="w-3.5 h-3.5 text-[#38bdf8] fill-[#bae6fd] shrink-0" />
                        <strong className={isUw ? 'text-[#bae6fd]' : 'text-[#0369a1]'}>
                          {platinumCount}/{currentPool.length}
                        </strong>{' '}
                        {lang === 'en' ? 'platinum (100+)' : 'platino (100+)'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 flex-wrap sm:flex-nowrap shrink-0">
                    {unclaimedCoins > 0 && (
                      <button
                        type="button"
                        data-testid="claim-all-index-btn"
                        onClick={() => {
                          sound.playCelebration();
                          setCoins((c) => c + unclaimedCoins);
                          setTotalCoinsEarned((t) => t + unclaimedCoins);
                          setClaimedIndexRewards((prev) => {
                            const next = { ...prev };
                            for (const fish of unclaimedFish) {
                              next[fish.id] = true;
                            }
                            return next;
                          });
                        }}
                        className="px-3.5 py-2 rounded-xl bg-gradient-to-b from-[#facc15] to-[#eab308] hover:brightness-105 active:scale-[0.98] text-[#451a03] font-display font-extrabold text-xs shadow-sm transition-all cursor-pointer whitespace-nowrap"
                      >
                        {lang === 'en'
                          ? `Claim all (+${formatNumber(unclaimedCoins, lang)} coins)`
                          : `Reclamar todo (+${formatNumber(unclaimedCoins, lang)} monedas)`}
                      </button>
                    )}

                    {tutorialStep === 3 && (
                      <span className="hidden md:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gradient-to-r from-[#fef08a] to-[#facc15] text-[#1e1b4b] font-display font-extrabold text-[11px] border border-white shadow-md whitespace-nowrap animate-bounce">
                        <Sparkles className="w-3.5 h-3.5 text-[#b45309] animate-tutorial-sparkle" />
                        {lang === 'en'
                          ? 'Press ✕ to go to Market ➔'
                          : 'Pulsa ✕ para ir al Mercado ➔'}
                      </span>
                    )}

                    <button
                      type="button"
                      data-testid="close-index-btn"
                      onClick={closeActivePanel}
                      aria-label={lang === 'en' ? 'Close index' : 'Cerrar índice'}
                      className={`p-2 rounded-xl transition-colors cursor-pointer ${
                        tutorialStep === 3
                          ? 'bg-[#fef08a] text-[#92400e] ring-2 ring-[#f59e0b] animate-tutorial-glow'
                          : isUw
                            ? 'hover:bg-[#3f1414] text-[#fca5a5]'
                            : 'hover:bg-[#f1f5f9] text-[#475569]'
                      }`}
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* Barra de progreso general de la colección */}
                <div
                  className={`mt-3 h-2 w-full rounded-full overflow-hidden ${
                    isUw ? 'bg-[#351010]' : 'bg-[#e2e8f0]'
                  }`}
                >
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isUw
                        ? 'bg-gradient-to-r from-[#f97316] to-[#ef4444]'
                        : 'bg-gradient-to-r from-[#10b981] to-[#0284c7]'
                    }`}
                    style={{ width: `${collectionPct}%` }}
                  />
                </div>

                {tutorialStep === 3 && (
                  <div
                    data-testid="tutorial-index-card"
                    className="mt-3 rounded-xl bg-gradient-to-r from-[#0f172a] via-[#1e293b] to-[#0f172a] border-2 border-[#fbbf24] px-4 py-3 text-white shadow-[0_8px_22px_rgba(245,158,11,0.35)] flex items-start gap-3 animate-tutorial-glow"
                  >
                    <Sparkles className="w-5 h-5 text-[#facc15] shrink-0 mt-0.5 animate-tutorial-sparkle" />
                    <div className="text-xs leading-relaxed">
                      <div className="font-display font-extrabold text-[#fde047] mb-0.5">
                        {lang === 'en'
                          ? 'Step 3 of 5 · Fishing Index Guide'
                          : 'Paso 3 de 5 · Guía del Índice de Pesca'}
                      </div>
                      <p className="text-slate-200">
                        {lang === 'en' ? (
                          <>
                            Here you can see every species in the river, their rarity, and drop odds (<strong className="text-white">1 in X</strong>). Claim <strong className="text-[#fde047]">+50 coins</strong> for each new species and reach 50 catches for its Mastery Medal. Press <strong className="text-[#fde047]">✕</strong> above to continue.
                          </>
                        ) : (
                          <>
                            Aquí ves todas las especies del río, su rareza y probabilidad (<strong className="text-white">1 entre X</strong>). Reclama <strong className="text-[#fde047]">+50 monedas</strong> por cada especie nueva y consigue 50 capturas para su Medalla de Maestría. Pulsa <strong className="text-[#fde047]">✕</strong> arriba para continuar.
                          </>
                        )}
                      </p>
                    </div>
                  </div>
                )}

                {/* Barra de controles: Mundos + Estado + Buscador */}
                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <div
                      className={`inline-flex p-1 rounded-xl ${
                        isUw ? 'bg-[#2b0d0d]' : 'bg-[#f1f5f9]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setIndexTab('river')}
                        className={`px-3 py-1.5 rounded-lg font-bold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          indexTab === 'river'
                            ? 'bg-white text-[#0f2942] shadow-xs'
                            : isUw
                              ? 'text-[#fca5a5] hover:text-white'
                              : 'text-[#475569] hover:text-[#0f2942]'
                        }`}
                      >
                        🌲 {t('riverNormal', lang)} ({KANTO_SNOW_POKEMON.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setIndexTab('underworld')}
                        className={`px-3 py-1.5 rounded-lg font-bold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          isUw
                            ? 'bg-[#dc2626] text-white shadow-xs'
                            : 'text-[#991b1b] hover:bg-[#fee2e2]/70'
                        }`}
                      >
                        🔥 {t('underworld', lang)} ({UNDERWORLD_POKEMON.length})
                      </button>
                      <button
                        type="button"
                        data-testid="index-tab-sky"
                        disabled
                        title={
                          lang === 'en'
                            ? 'Sky Sanctuary — Coming Soon (Next Update)'
                            : 'Santuario del Cielo — Coming Soon (Próxima Actualización)'
                        }
                        className="px-3 py-1.5 rounded-lg font-bold text-xs transition-colors cursor-not-allowed whitespace-nowrap shrink-0 opacity-65 bg-slate-200/70 text-slate-500 border border-slate-300/70"
                      >
                        ☁️ {lang === 'en' ? 'Sky · Coming Soon' : 'Cielo · Coming Soon'}
                      </button>
                    </div>

                    <div
                      className={`inline-flex p-1 rounded-xl ${
                        isUw ? 'bg-[#2b0d0d]' : 'bg-[#f1f5f9]'
                      }`}
                    >
                      {(
                        [
                          { id: 'all', label: lang === 'en' ? 'All' : 'Todos' },
                          { id: 'discovered', label: lang === 'en' ? 'Discovered' : 'Descubiertos' },
                          { id: 'missing', label: lang === 'en' ? 'Missing' : 'Faltantes' },
                        ] as const
                      ).map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setIndexStatusFilter(st.id)}
                          className={`px-2.5 py-1.5 rounded-lg font-bold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                            indexStatusFilter === st.id
                              ? isUw
                                ? 'bg-[#7f1d1d] text-white shadow-xs'
                                : 'bg-white text-[#0f2942] shadow-xs'
                              : isUw
                                ? 'text-[#fca5a5]/80 hover:text-white'
                                : 'text-[#64748b] hover:text-[#0f2942]'
                          }`}
                        >
                          {st.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Buscador limpio */}
                  <div className="relative w-full sm:w-56">
                    <Search
                      className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none ${
                        isUw ? 'text-[#fca5a5]/70' : 'text-[#94a3b8]'
                      }`}
                    />
                    <input
                      type="text"
                      value={indexSearch}
                      onChange={(e) => setIndexSearch(e.target.value)}
                      placeholder={lang === 'en' ? 'Search species...' : 'Buscar especie...'}
                      aria-label={lang === 'en' ? 'Search species in index' : 'Buscar especie en el índice'}
                      className={`w-full pl-9 pr-8 py-1.5 rounded-xl text-xs font-medium border outline-none transition-colors ${
                        isUw
                          ? 'bg-[#240a0a] border-[#7f1d1d] text-white placeholder:text-[#fca5a5]/50 focus:border-[#ef4444]'
                          : 'bg-[#f8fafc] border-[#cbd5e1] text-[#0f2942] placeholder:text-[#94a3b8] focus:border-[#0284c7] focus:bg-white'
                      }`}
                    />
                    {indexSearch && (
                      <button
                        type="button"
                        onClick={() => setIndexSearch('')}
                        aria-label={lang === 'en' ? 'Clear search' : 'Limpiar búsqueda'}
                        className={`absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded cursor-pointer ${
                          isUw
                            ? 'text-[#fca5a5] hover:text-white'
                            : 'text-[#64748b] hover:text-[#0f2942]'
                        }`}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Pestañas de rareza */}
                <div
                  role="tablist"
                  aria-label={lang === 'en' ? 'Filter fish by rarity' : 'Filtrar peces por rareza'}
                  data-testid="index-rarity-filter"
                  className="mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-0.5"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeRarityFilter === 'Todas'}
                    data-testid="filter-rarity-all"
                    onClick={() => setIndexRarityFilter('Todas')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      activeRarityFilter === 'Todas'
                        ? isUw
                          ? 'bg-[#ef4444] text-white shadow-xs'
                          : 'bg-[#0f2942] text-white shadow-xs'
                        : isUw
                          ? 'bg-[#2b0d0d] text-[#fca5a5] hover:bg-[#3f1414]'
                          : 'bg-[#f1f5f9] text-[#475569] hover:bg-[#e2e8f0]'
                    }`}
                  >
                    {lang === 'en' ? 'All' : 'Todas'} ({currentPool.length})
                  </button>
                  {availableRarities.map((rarity) => {
                    const countInRarity = currentPool.filter(
                      (p) => p.rarity === rarity
                    ).length;
                    const isActive = activeRarityFilter === rarity;
                    const rCfg = RARITIES[rarity];
                    const probInfo = getRarityProbabilitySummary(rarity, currentPool, lang);
                    return (
                      <button
                        key={rarity}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        title={probInfo.fullText}
                        data-testid={`filter-rarity-${rarity}`}
                        onClick={() => setIndexRarityFilter(rarity)}
                        style={
                          isActive
                            ? isUw
                              ? undefined
                              : { backgroundColor: rCfg.color, color: '#ffffff' }
                            : undefined
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                          isActive
                            ? isUw
                              ? 'bg-[#ef4444] text-white shadow-xs'
                              : 'shadow-xs'
                            : isUw
                              ? 'bg-[#2b0d0d] text-[#fca5a5] hover:bg-[#3f1414]'
                              : 'bg-[#f1f5f9] text-[#475569] hover:bg-[#e2e8f0]'
                        }`}
                      >
                        {getRarityFilterLabel(rarity, lang)} ({countInRarity})
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Contenido desplazable de especies */}
              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-5 sm:p-6 flex flex-col gap-6">
                {totalShown === 0 ? (
                  <div className="py-12 flex flex-col items-center justify-center text-center gap-3">
                    <Fish
                      className={`w-10 h-10 ${
                        isUw ? 'text-[#fca5a5]/50' : 'text-[#94a3b8]'
                      }`}
                    />
                    <p
                      className={`text-sm font-semibold ${
                        isUw ? 'text-[#fca5a5]' : 'text-[#475569]'
                      }`}
                    >
                      {lang === 'en'
                        ? 'No species match the current filters.'
                        : 'No se encontraron especies con los filtros actuales.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setIndexSearch('');
                        setIndexStatusFilter('all');
                        setIndexRarityFilter('Todas');
                      }}
                      className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                        isUw
                          ? 'bg-[#7f1d1d] hover:bg-[#991b1b] text-white'
                          : 'bg-[#0f2942] hover:bg-[#1e3a5f] text-white'
                      }`}
                    >
                      {lang === 'en' ? 'Show all species' : 'Mostrar todas las especies'}
                    </button>
                  </div>
                ) : (
                  visibleRarities.map((rarity) => {
                    const allInRarity = currentPool.filter((p) => p.rarity === rarity);
                    const list = allInRarity.filter(matchesFilters);
                    if (list.length === 0) return null;
                    const discoveredInRarity = allInRarity.filter(
                      (p) => (discoveredFish[p.id] ?? 0) > 0
                    ).length;
                    const rCfg = RARITIES[rarity];
                    const probInfo = getRarityProbabilitySummary(rarity, currentPool, lang);

                    return (
                      <section key={rarity} className="flex flex-col gap-3">
                        <div
                          className={`flex items-center justify-between gap-3 pb-2 border-b ${
                            isUw ? 'border-[#ef4444]/20' : 'border-[#e2e8f0]'
                          }`}
                        >
                          <div className="relative group flex items-center gap-2">
                            <div
                              tabIndex={0}
                              title={probInfo.fullText}
                              data-testid={`rarity-badge-${rarity}`}
                              className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-lg cursor-help outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]"
                              style={{
                                color: isUw ? '#ffffff' : rCfg.color,
                                backgroundColor: isUw ? '#7f1d1d' : rCfg.bgColor,
                              }}
                            >
                              <span>{getRarityName(rarity, lang)}</span>
                              <Info className="w-3.5 h-3.5 opacity-75" />
                            </div>
                            <span
                              className={`text-xs font-medium hidden sm:inline ${
                                isUw ? 'text-[#fca5a5]/75' : 'text-[#64748b]'
                              }`}
                            >
                              {probInfo.pctLabel} · {probInfo.oneInLabel}
                            </span>
                            <div
                              role="tooltip"
                              data-testid={`rarity-tooltip-${rarity}`}
                              className={`pointer-events-none opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-150 absolute left-0 top-full mt-1.5 sm:left-full sm:top-1/2 sm:-translate-y-1/2 sm:ml-2.5 sm:mt-0 z-30 w-64 max-w-[calc(100vw-3rem)] rounded-xl px-3 py-2 text-[11px] leading-snug shadow-lg border ${
                                isUw
                                  ? 'bg-[#1a0505] border-[#ef4444]/70 text-[#fef2f2]'
                                  : 'bg-[#0f2942] border-[#38bdf8]/40 text-white'
                              }`}
                            >
                              <div className="font-extrabold flex items-center justify-between gap-2 mb-0.5">
                                <span>
                                  {lang === 'en' ? 'Odds:' : 'Probabilidad:'} {probInfo.pctLabel}
                                </span>
                                <span className="opacity-80 font-bold tabular-nums">
                                  {probInfo.oneInLabel}
                                </span>
                              </div>
                              <p className="opacity-90 font-medium">{probInfo.description}</p>
                            </div>
                          </div>

                          <span
                            className={`text-xs font-semibold tabular-nums ${
                              isUw ? 'text-[#fca5a5]' : 'text-[#64748b]'
                            }`}
                          >
                            {discoveredInRarity}/{allInRarity.length}{' '}
                            {lang === 'en' ? 'discovered' : 'descubiertos'}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                          {list.map((fish) => {
                            const count = discoveredFish[fish.id] ?? 0;
                            const unlocked = count > 0;
                            const mastered = count >= MASTERY_TARGET;
                            const platinum = count >= PLATINUM_TARGET;
                            const masteryPct = Math.min(
                              100,
                              Math.round((count / MASTERY_TARGET) * 100)
                            );
                            const platinumPct = Math.min(
                              100,
                              Math.round((count / PLATINUM_TARGET) * 100)
                            );
                            const platShirtId = getPlatinumFishShirtId(fish.id);
                            const isPlatShirtEquipped = equippedCosmetics.includes(platShirtId);
                            const value = getSpeciesSellValue(fish);
                            const hasUnclaimed = unlocked && !claimedIndexRewards[fish.id];

                            return (
                              <div
                                key={fish.id}
                                data-testid={`index-fish-${fish.id}`}
                                className={`p-3.5 rounded-xl border flex items-center gap-3.5 transition-colors ${
                                  platinum
                                    ? isUw
                                      ? 'bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#2b0909] border-[#7dd3fc] text-white shadow-sm'
                                      : 'bg-gradient-to-br from-[#f8fafc] via-[#e0f2fe] to-white border-[#38bdf8] text-[#0f2942] shadow-sm'
                                    : mastered
                                      ? isUw
                                        ? 'bg-[#2a1209] border-[#eab308] text-[#fef2f2]'
                                        : 'bg-gradient-to-br from-[#fefce8] to-white border-[#eab308] text-[#0f2942] shadow-xs'
                                      : isUw
                                        ? unlocked
                                          ? 'bg-[#220a0a] border-[#7f1d1d] text-[#fef2f2]'
                                          : 'bg-[#1a0707] border-[#450a0a] text-[#fca5a5]/70'
                                        : unlocked
                                          ? 'bg-white border-[#e2e8f0] text-[#0f2942] shadow-xs'
                                          : 'bg-[#f1f5f9]/85 border-[#e2e8f0] text-[#64748b]'
                                }`}
                              >
                                {/* Contenedor de espécimen cohesivo con su bioma */}
                                <div
                                  className={`relative w-20 h-14 rounded-xl flex items-center justify-center shrink-0 overflow-hidden p-1.5 ${
                                    isUw
                                      ? unlocked
                                        ? 'bg-gradient-to-br from-[#2b0909] via-[#450a0a] to-[#170404] border border-[#ef4444]/45 shadow-inner'
                                        : 'bg-[#140505] border border-[#450a0a]/60'
                                      : unlocked
                                        ? 'bg-gradient-to-br from-[#132f4c] via-[#1b4965] to-[#0b1f33] border border-[#38bdf8]/35 shadow-inner'
                                        : 'bg-[#e2e8f0]/75 border border-[#cbd5e1]/70'
                                  }`}
                                >
                                  {unlocked && (
                                    <div
                                      aria-hidden="true"
                                      className="pointer-events-none absolute inset-0"
                                      style={{
                                        background: isUw
                                          ? 'radial-gradient(circle at 50% 45%, rgba(249,115,22,0.22), transparent 72%)'
                                          : 'radial-gradient(circle at 50% 45%, rgba(125,211,252,0.24), transparent 72%)',
                                      }}
                                    />
                                  )}
                                  {unlocked ? (
                                    <RealisticFishThumb
                                      fishId={fish.id}
                                      alt={getFishName(fish.id, lang)}
                                      className="relative z-10 w-full h-full object-contain drop-shadow-[0_4px_6px_rgba(0,0,0,0.48)]"
                                    />
                                  ) : (
                                    <Fish
                                      className={`w-7 h-7 opacity-30 ${
                                        isUw ? 'text-[#fca5a5]' : 'text-[#475569]'
                                      }`}
                                    />
                                  )}
                                </div>

                                {/* Datos de la especie */}
                                <div className="min-w-0 flex-1 flex flex-col gap-1">
                                  <div className="flex items-center justify-between gap-1.5">
                                    <h3
                                      className={`font-display font-bold text-sm truncate ${
                                        unlocked
                                          ? isUw
                                            ? 'text-white'
                                            : 'text-[#0f2942]'
                                          : isUw
                                            ? 'text-[#fca5a5]/60'
                                            : 'text-[#64748b]'
                                      }`}
                                    >
                                      {unlocked ? getFishName(fish.id, lang) : (lang === 'en' ? 'Unknown Species' : 'Especie desconocida')}
                                    </h3>
                                    {platinum ? (
                                      <span
                                        data-testid={`platinum-medal-${fish.id}`}
                                        title={
                                          lang === 'en'
                                            ? 'Light-Blue Platinum Medal (100+ catches)'
                                            : 'Medalla de Platino Azul Clarito (100+ capturas)'
                                        }
                                        className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-gradient-to-r from-[#e0f2fe] via-[#bae6fd] to-[#7dd3fc] border border-[#0284c7] text-[10px] font-black text-[#0c4a6e] shadow-xs shrink-0"
                                      >
                                        <Medal className="w-3.5 h-3.5 text-[#0284c7] fill-[#e0f2fe]" />
                                        <span>100+</span>
                                      </span>
                                    ) : mastered ? (
                                      <span
                                        data-testid={`mastery-medal-${fish.id}`}
                                        title={
                                          lang === 'en'
                                            ? 'Gold Medal · Species Mastery (50+ catches)'
                                            : 'Medalla de Oro · Maestría de Especie (50+ capturas)'
                                        }
                                        className="inline-flex items-center gap-0.5 text-[11px] font-extrabold text-[#ca8a04] shrink-0"
                                      >
                                        <Medal className="w-3.5 h-3.5 text-[#ca8a04] fill-[#fde047]" />
                                        <span>50+</span>
                                      </span>
                                    ) : null}
                                  </div>

                                  {(() => {
                                    const bestWeight = maxFishWeights[fish.id] ?? 0;
                                    const bestWeightText =
                                      bestWeight > 0
                                        ? `${lang === 'en' ? 'Best' : 'Récord'}: ${formatFishWeight(bestWeight, lang)} · `
                                        : '';
                                    return (
                                      <div
                                        className={`text-xs tabular-nums truncate ${
                                          isUw ? 'text-[#fca5a5]/85' : 'text-[#64748b]'
                                        }`}
                                      >
                                        {unlocked
                                          ? `x${count} · ${bestWeightText}~${formatNumber(value, lang)} ${lang === 'en' ? 'coins' : 'monedas'} · ${getSpeciesOddsLabel(fish, lang)}`
                                          : `${lang === 'en' ? 'Undiscovered' : 'Sin descubrir'} · ${getSpeciesOddsLabel(fish, lang)}`}
                                      </div>
                                    );
                                  })()}

                                  {hasUnclaimed && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        sound.playCelebration();
                                        setCoins((c) => c + 50);
                                        setTotalCoinsEarned((t) => t + 50);
                                        setClaimedIndexRewards((prev) => ({
                                          ...prev,
                                          [fish.id]: true,
                                        }));
                                      }}
                                      className={`mt-0.5 w-full py-1 px-2.5 rounded-lg text-[11px] font-extrabold cursor-pointer transition-transform active:scale-95 ${
                                        isUw
                                          ? 'bg-gradient-to-b from-[#ef4444] to-[#991b1b] hover:brightness-110 text-white'
                                          : 'bg-gradient-to-b from-[#facc15] to-[#eab308] hover:brightness-105 text-[#451a03]'
                                      }`}
                                    >
                                      {lang === 'en' ? 'Claim +50 coins' : 'Reclamar +50 monedas'}
                                    </button>
                                  )}
                                  {!hasUnclaimed && unlocked && !mastered ? (
                                    <div className="mt-0.5 flex items-center gap-2">
                                      <div
                                        className={`flex-1 h-1.5 rounded-full overflow-hidden ${
                                          isUw ? 'bg-[#450a0a]' : 'bg-[#e2e8f0]'
                                        }`}
                                      >
                                        <div
                                          className="h-full rounded-full bg-gradient-to-r from-[#facc15] to-[#eab308] transition-all duration-300"
                                          style={{ width: `${masteryPct}%` }}
                                        />
                                      </div>
                                      <span
                                        className={`text-[11px] font-bold tabular-nums shrink-0 ${
                                          isUw ? 'text-[#fde68a]' : 'text-[#92400e]'
                                        }`}
                                      >
                                        {count}/50
                                      </span>
                                    </div>
                                  ) : !hasUnclaimed && mastered && !platinum ? (
                                    <div className="mt-0.5 flex items-center gap-2">
                                      <div
                                        className={`flex-1 h-1.5 rounded-full overflow-hidden ${
                                          isUw ? 'bg-[#1e293b]' : 'bg-[#e2e8f0]'
                                        }`}
                                      >
                                        <div
                                          className="h-full rounded-full bg-gradient-to-r from-[#bae6fd] to-[#0284c7] transition-all duration-300"
                                          style={{ width: `${platinumPct}%` }}
                                        />
                                      </div>
                                      <span
                                        className={`text-[11px] font-bold tabular-nums shrink-0 ${
                                          isUw ? 'text-[#bae6fd]' : 'text-[#0369a1]'
                                        }`}
                                      >
                                        {count}/100
                                      </span>
                                    </div>
                                  ) : platinum ? (
                                    <div className="mt-1 flex items-center justify-between gap-1.5 flex-wrap">
                                      <span
                                        className={`inline-flex items-center gap-1 text-[10px] font-extrabold ${
                                          isUw ? 'text-[#7dd3fc]' : 'text-[#0284c7]'
                                        }`}
                                      >
                                        <CosmeticItemDrawing itemId={platShirtId} size={22} />
                                        <span>
                                          {lang === 'en'
                                            ? 'Platinum · "I LOVE" Tee'
                                            : 'Platino · Camiseta "I LOVE"'}
                                        </span>
                                      </span>
                                      <div className="flex items-center gap-1 shrink-0">
                                        <button
                                          type="button"
                                          data-testid={`equip-platinum-shirt-${fish.id}`}
                                          onClick={() => {
                                            sound.playClick();
                                            handleBuyOrToggleCosmetic(platShirtId, 0);
                                          }}
                                          className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold cursor-pointer transition-colors shrink-0 border ${
                                            isPlatShirtEquipped
                                              ? 'bg-[#0284c7] border-[#0369a1] text-white'
                                              : 'bg-[#e0f2fe] hover:bg-[#bae6fd] border-[#38bdf8] text-[#0c4a6e]'
                                          }`}
                                        >
                                          {isPlatShirtEquipped
                                            ? lang === 'en'
                                              ? 'Tee Equipped'
                                              : 'Camiseta Puesta'
                                            : lang === 'en'
                                              ? 'Equip Tee'
                                              : 'Poner Camiseta'}
                                        </button>
                                      </div>
                                    </div>
                                  ) : null}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </section>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* CLASIFICACIÓN (LEADERBOARD) MODAL */}
      {mode === 'playing' && activePanel === 'leaderboard' && (() => {
        const sortedEntries = [...leaderboardEntries]
          .sort((a, b) =>
            leaderboardTab === 'time'
              ? b.timeSeconds - a.timeSeconds
              : leaderboardTab === 'money'
                ? b.money - a.money
                : b.catches - a.catches
          )
          .slice(0, 50);

        const formatMetric = (entry: CloudLeaderboardEntry) =>
          leaderboardTab === 'time'
            ? formatTime(entry.timeSeconds)
            : leaderboardTab === 'money'
              ? `${formatNumber(entry.money, lang)} ${lang === 'en' ? 'coins' : 'monedas'}`
              : `${formatNumber(entry.catches, lang)} ${lang === 'en' ? 'fish' : 'peces'}`;

        const metricColumnTitle =
          leaderboardTab === 'time'
            ? lang === 'en'
              ? 'Time'
              : 'Tiempo'
            : leaderboardTab === 'money'
              ? lang === 'en'
                ? 'Coins'
                : 'Monedas'
              : lang === 'en'
                ? 'Catches'
                : 'Capturas';

        const myIndex = firebaseUser
          ? sortedEntries.findIndex((e) => e.ownerUid === firebaseUser.uid)
          : -1;
        const myEntry = myIndex >= 0 ? sortedEntries[myIndex] : null;

        const podiumMeta = [
          {
            rank: 2,
            idx: 1,
            label: lang === 'en' ? '2nd Silver' : '2.º Plata',
            cardCls:
              'bg-gradient-to-b from-[#f8fafc] to-[#e2e8f0] border-[#94a3b8] min-h-[116px]',
            badgeCls: 'bg-[#64748b] text-white',
            trophyCls: 'text-[#64748b] fill-[#cbd5e1]',
            valueCls: 'text-[#334155]',
          },
          {
            rank: 1,
            idx: 0,
            label: lang === 'en' ? '1st Gold' : '1.º Oro',
            cardCls:
              'bg-gradient-to-b from-[#fef9c3] via-[#fef08a]/70 to-[#fde047]/60 border-[#eab308] min-h-[132px] shadow-[0_6px_18px_rgba(234,179,8,0.28)]',
            badgeCls: 'bg-[#ca8a04] text-white',
            trophyCls: 'text-[#b45309] fill-[#facc15]',
            valueCls: 'text-[#854d0e]',
          },
          {
            rank: 3,
            idx: 2,
            label: lang === 'en' ? '3rd Bronze' : '3.º Bronce',
            cardCls:
              'bg-gradient-to-b from-[#fff7ed] to-[#fed7aa]/70 border-[#d97706] min-h-[108px]',
            badgeCls: 'bg-[#b45309] text-white',
            trophyCls: 'text-[#9a3412] fill-[#fb923c]',
            valueCls: 'text-[#9a3412]',
          },
        ];

        const sortedClans = sortClansByTotalCatches(topClans);
        const myClanRankIdx = myClan
          ? sortedClans.findIndex((c) => c.id === myClan.id)
          : -1;

        const openLeaderboardProfile = (
          entry: CloudLeaderboardEntry,
          rank: number
        ) => {
          sound.playClick();
          const isMe = firebaseUser?.uid === entry.ownerUid;
          const liveBestId = isMe
            ? (getBestFishFromDiscovered(discoveredFish)?.id ??
              entry.bestFishId ??
              0)
            : entry.bestFishId;
          const liveDiscovered = isMe
            ? ALL_FISH.filter((f) => (discoveredFish[f.id] ?? 0) > 0).length
            : entry.discoveredCount;
          const liveMastered = isMe
            ? ALL_FISH.filter((f) => (discoveredFish[f.id] ?? 0) >= 50).length
            : entry.masteredCount;
          const liveUnderworld = isMe
            ? Boolean(underworldUnlocked)
            : entry.underworldUnlocked;
          const liveCosmetics = isMe
            ? sanitizeEquippedCosmetics(equippedCosmetics)
            : sanitizeEquippedCosmetics(entry.equippedCosmetics);

          setInspectedProfile({
            source: 'leaderboard',
            ownerUid: entry.ownerUid,
            username: entry.username,
            avatar: entry.avatar,
            catches: entry.catches,
            money: entry.money,
            timeSeconds: entry.timeSeconds,
            isAdmin: entry.isAdmin,
            hasOgTitle: entry.hasOgTitle,
            isMe,
            rank,
            bestFishId: liveBestId,
            discoveredCount: liveDiscovered,
            masteredCount: liveMastered,
            underworldUnlocked: liveUnderworld,
            equippedCosmetics: liveCosmetics,
            clanId: isMe ? (myClan?.id ?? myClanId ?? null) : (entry.clanId ?? null),
            clanName: isMe ? (myClan?.name ?? '') : (entry.clanName ?? ''),
            clanIconId: isMe ? (myClan?.iconId ?? '') : (entry.clanIconId ?? ''),
          });
        };

        return (
          <div className="fixed inset-0 bg-[#0f2942]/55 flex items-center justify-center p-2 sm:p-4 z-20 backdrop-blur-xs animate-ui-backdrop">
            <div className="w-full max-w-2xl h-[92dvh] max-h-[92dvh] rounded-2xl bg-[#f8fafc] border-2 border-[#cbd5e1] shadow-2xl flex flex-col overflow-hidden animate-ui-modal-in">
              {/* CABECERA FIJA Y PESTAÑAS */}
              <div className="shrink-0 px-4 sm:px-5 pt-4 pb-3 bg-white border-b border-[#e2e8f0] flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-[#fef3c7] border border-[#fde68a] text-[#b45309] flex items-center justify-center shrink-0">
                      {leaderboardTab === 'clans' ? (
                        <Shield className="w-5 h-5 text-[#4338ca]" />
                      ) : (
                        <Trophy className="w-5 h-5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h2 className="font-display font-extrabold text-lg sm:text-xl text-[#0f2942] leading-tight">
                        {leaderboardTab === 'clans'
                          ? lang === 'en'
                            ? 'Top Clans Ranking'
                            : 'Top Clanes Global'
                          : lang === 'en'
                            ? 'Global Leaderboard'
                            : 'Clasificación Global'}
                      </h2>
                      <p className="text-[11px] font-semibold text-[#64748b] truncate">
                        {leaderboardTab === 'clans'
                          ? lang === 'en'
                            ? 'Ranked by total fish caught across all members'
                            : 'Ordenados por la suma total de peces pescados por sus miembros'
                          : lang === 'en'
                            ? 'Top 50 best anglers · Tap anyone to view their profile'
                            : 'Top 50 mejores pescadores · Pulsa en cualquiera para ver su perfil'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={closeActivePanel}
                    aria-label={lang === 'en' ? 'Back to menu' : 'Volver al menú'}
                    className="p-2 rounded-xl hover:bg-[#e2e8f0] text-[#475569] cursor-pointer transition-colors shrink-0"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-xl bg-[#e2e8f0]">
                  <button
                    type="button"
                    onClick={() => {
                      setLeaderboardTab('time');
                      leaderboardScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`py-2 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                      leaderboardTab === 'time'
                        ? 'bg-white text-[#0f2942] shadow-sm'
                        : 'text-[#475569] hover:text-[#0f2942]'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    {lang === 'en' ? 'Time' : 'Tiempo'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLeaderboardTab('money');
                      leaderboardScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`py-2 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                      leaderboardTab === 'money'
                        ? 'bg-white text-[#0f2942] shadow-sm'
                        : 'text-[#475569] hover:text-[#0f2942]'
                    }`}
                  >
                    <CoinIcon size={14} />
                    {lang === 'en' ? 'Coins' : 'Dinero'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLeaderboardTab('catches');
                      leaderboardScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`py-2 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                      leaderboardTab === 'catches'
                        ? 'bg-white text-[#0f2942] shadow-sm'
                        : 'text-[#475569] hover:text-[#0f2942]'
                    }`}
                  >
                    <Trophy className="w-3.5 h-3.5" />
                    {lang === 'en' ? 'Catches' : 'Capturas'}
                  </button>
                  <button
                    type="button"
                    data-testid="leaderboard-tab-clans"
                    onClick={() => {
                      setLeaderboardTab('clans');
                      leaderboardScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`py-2 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                      leaderboardTab === 'clans'
                        ? 'bg-gradient-to-r from-[#4f46e5] to-[#4338ca] text-white shadow-sm'
                        : 'text-[#475569] hover:text-[#0f2942]'
                    }`}
                  >
                    <Shield className="w-3.5 h-3.5" />
                    {lang === 'en' ? 'Top Clans' : 'Top Clanes'}
                  </button>
                </div>

                {leaderboardTab === 'clans' ? (
                  <div className="rounded-xl bg-gradient-to-r from-[#eef2ff] to-[#f5f3ff] border border-[#c7d2fe] px-3 py-2 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#312e81] truncate">
                        {myClan
                          ? lang === 'en'
                            ? `Your clan: ${myClan.name}${myClanRankIdx >= 0 ? ` (#${myClanRankIdx + 1})` : ''}`
                            : `Tu clan: ${myClan.name}${myClanRankIdx >= 0 ? ` (#${myClanRankIdx + 1})` : ''}`
                          : lang === 'en'
                            ? 'Join or create a clan of up to 30 anglers!'
                            : '¡Únete o crea un clan de hasta 30 pescadores!'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setClanActionError(null);
                        setClanActionSuccess(null);
                        setActivePanel('clans');
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#4f46e5] hover:bg-[#4338ca] text-white text-xs font-bold cursor-pointer shrink-0 transition-colors"
                    >
                      {lang === 'en' ? 'Open Clans' : 'Abrir Clanes'}
                    </button>
                  </div>
                ) : !firebaseUser ? (
                  <div className="rounded-xl bg-[#eff6ff] border border-[#bfdbfe] px-3 py-2 flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#1e3a8a]">
                      {lang === 'en'
                        ? 'Only the Top 50 players signed in with Google appear.'
                        : 'Solo aparecen los 50 mejores jugadores con Google.'}
                    </p>
                    <button
                      type="button"
                      disabled={authLoading}
                      onClick={handleGoogleSignIn}
                      className="px-3 py-1.5 rounded-lg bg-[#0284c7] hover:bg-[#0369a1] text-white text-xs font-bold cursor-pointer shrink-0"
                    >
                      {authLoading
                        ? lang === 'en'
                          ? 'Connecting...'
                          : 'Conectando...'
                        : lang === 'en'
                          ? 'Connect Google'
                          : 'Conectar Google'}
                    </button>
                  </div>
                ) : myEntry ? (
                  <div className="rounded-xl bg-gradient-to-r from-[#fefce8] to-[#fffbeb] border border-[#fcd34d] px-3 py-2 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="px-2 py-0.5 rounded-md bg-[#f59e0b] text-white text-xs font-extrabold tabular-nums shrink-0">
                        #{myIndex + 1}
                      </span>
                      <span className="text-xs font-bold text-[#78350f] truncate">
                        {lang === 'en' ? 'Your rank:' : 'Tu puesto:'} {formatMetric(myEntry)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          myLeaderboardRowRef.current?.scrollIntoView({
                            behavior: 'smooth',
                            block: 'center',
                          })
                        }
                        className="px-2.5 py-1 rounded-lg bg-white hover:bg-[#fef3c7] border border-[#f59e0b]/60 text-[#92400e] text-[11px] font-bold cursor-pointer transition-colors"
                      >
                        {lang === 'en' ? 'Go to my rank' : 'Ir a mi puesto'}
                      </button>
                      <button
                        type="button"
                        onClick={() => openLeaderboardProfile(myEntry, myIndex + 1)}
                        className="px-2.5 py-1 rounded-lg bg-[#0284c7] hover:bg-[#0369a1] text-white text-[11px] font-bold cursor-pointer transition-colors"
                      >
                        {lang === 'en' ? 'My profile' : 'Mi perfil'}
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>

              {/* CONTENEDOR ÚNICO DESPLAZABLE (FÁCIL DE BAJAR POR TODA LA TABLA) */}
              <div
                ref={leaderboardScrollRef}
                data-testid="leaderboard-scroll-container"
                className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 sm:px-5 py-4 space-y-4 scroll-smooth [scrollbar-width:thin] [scrollbar-color:#94a3b8_#e2e8f0] [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-[#e2e8f0]/70 [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#94a3b8] [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-[#64748b]"
              >
                {leaderboardTab === 'clans' ? (
                  sortedClans.length === 0 ? (
                    <div className="py-12 px-4 rounded-xl border-2 border-dashed border-[#cbd5e1] bg-white text-center flex flex-col items-center gap-3">
                      <Shield className="w-10 h-10 text-[#94a3b8]" />
                      <p className="text-sm font-bold text-[#334155]">
                        {lang === 'en'
                          ? 'No clans registered yet. Be the first President to found one!'
                          : 'Aún no hay clanes registrados. ¡Sé el primer Presidente en fundar uno!'}
                      </p>
                      <button
                        type="button"
                        onClick={() => setActivePanel('clans')}
                        className="px-4 py-2 rounded-xl bg-[#4f46e5] hover:bg-[#4338ca] text-white text-xs font-extrabold cursor-pointer"
                      >
                        {lang === 'en' ? 'Create a Clan' : 'Crear un Clan'}
                      </button>
                    </div>
                  ) : (
                    <section
                      data-testid="leaderboard-top-clans"
                      className="rounded-xl border border-[#cbd5e1] bg-white overflow-hidden shadow-xs"
                    >
                      <div className="sticky top-0 z-10 grid grid-cols-[42px_minmax(0,1fr)_auto] items-center gap-2 px-3 py-2 bg-[#eef2ff] border-b border-[#c7d2fe] text-[10px] font-extrabold uppercase tracking-wider text-[#312e81]">
                        <span className="text-center">{lang === 'en' ? 'Rank' : 'Puesto'}</span>
                        <span>{lang === 'en' ? 'Clan & President' : 'Clan y Presidente'}</span>
                        <span className="text-right pr-1">
                          {lang === 'en' ? 'Total Fish' : 'Peces Totales'}
                        </span>
                      </div>
                      <div className="divide-y divide-[#e2e8f0]">
                        {sortedClans.map((clan, idx) => {
                          const isMine = myClan?.id === clan.id;
                          return (
                            <div
                              key={clan.id}
                              data-testid={`leaderboard-clan-${clan.id}`}
                              className={`px-3 py-3 grid grid-cols-[42px_minmax(0,1fr)_auto] items-center gap-2.5 ${
                                isMine
                                  ? 'bg-[#eef2ff]'
                                  : idx === 0
                                    ? 'bg-[#fffbeb]/80'
                                    : idx === 1
                                      ? 'bg-[#f8fafc]'
                                      : idx === 2
                                        ? 'bg-[#fff7ed]/70'
                                        : 'bg-white'
                              }`}
                            >
                              <div className="flex justify-center">
                                <span
                                  className={`w-7 h-7 rounded-lg border text-[11px] font-extrabold flex items-center justify-center tabular-nums ${
                                    idx === 0
                                      ? 'bg-[#fef08a] border-[#eab308] text-[#854d0e]'
                                      : idx === 1
                                        ? 'bg-[#e2e8f0] border-[#94a3b8] text-[#334155]'
                                        : idx === 2
                                          ? 'bg-[#fed7aa] border-[#d97706] text-[#9a3412]'
                                          : 'bg-[#f1f5f9] border-[#cbd5e1] text-[#475569]'
                                  }`}
                                >
                                  #{idx + 1}
                                </span>
                              </div>
                              <div className="flex items-center gap-2.5 min-w-0">
                                <ClanEmblemBadge
                                  iconId={clan.iconId}
                                  size={38}
                                  className="shrink-0"
                                />
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="font-display font-extrabold text-sm text-[#0f2942] break-words">
                                      {clan.name}
                                    </span>
                                    {isMine && (
                                      <span className="px-1.5 py-0.5 rounded bg-[#4f46e5] text-white text-[9px] font-extrabold uppercase shrink-0">
                                        {lang === 'en' ? 'Your Clan' : 'Tu Clan'}
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[11px] font-semibold text-[#64748b] flex flex-wrap items-center gap-x-2">
                                    <span>
                                      👑 {clan.presidentUsername}
                                    </span>
                                    <span>
                                      · {clan.memberCount}/{MAX_CLAN_MEMBERS}{' '}
                                      {lang === 'en' ? 'members' : 'miembros'}
                                    </span>
                                  </div>
                                </div>
                              </div>
                              <div className="text-right shrink-0">
                                <div className="font-display font-extrabold text-xs sm:text-sm text-[#4338ca] tabular-nums flex items-center justify-end gap-1">
                                  <Fish className="w-3.5 h-3.5 text-[#4f46e5]" />
                                  <span>{formatNumber(clan.totalCatches, lang)}</span>
                                </div>
                                <div className="text-[10px] font-semibold text-[#64748b]">
                                  {lang === 'en' ? 'total caught' : 'en total'}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </section>
                  )
                ) : leaderboardLoading && sortedEntries.length === 0 ? (
                  <p className="text-center text-sm text-[#64748b] py-12">
                    {lang === 'en'
                      ? 'Loading Top 50 Google players...'
                      : 'Cargando Top 50 de jugadores con Google...'}
                  </p>
                ) : sortedEntries.length === 0 ? (
                  <p className="text-center text-sm text-[#64748b] py-12">
                    {lang === 'en'
                      ? 'No Google players are on the leaderboard yet. Sign in with Google to be the first!'
                      : 'Todavía no hay jugadores con Google registrados en la clasificación. ¡Inicia sesión con Google para ser el primero!'}
                  </p>
                ) : (
                  <>
                    {/* SECCIÓN 1: TOP 3 PODIO */}
                    <section
                      data-testid="leaderboard-top3"
                      className="rounded-xl bg-gradient-to-b from-[#eff6ff] to-white border border-[#cbd5e1] p-3"
                    >
                      <div className="flex items-center justify-between mb-2.5">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#334155]">
                          {lang === 'en' ? 'Top 3 Podium' : 'Podio Top 3'}
                        </span>
                        <span className="text-[11px] font-semibold text-[#64748b]">
                          {metricColumnTitle}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 items-end">
                        {podiumMeta.map((slot) => {
                          const leader = sortedEntries[slot.idx];
                          if (!leader) return <div key={slot.rank} />;
                          const isMe = firebaseUser?.uid === leader.ownerUid;
                          const leaderSkin = isMe
                            ? sanitizeEquippedCosmetics(equippedCosmetics)
                            : sanitizeEquippedCosmetics(leader.equippedCosmetics);
                          return (
                            <button
                              key={slot.rank}
                              type="button"
                              data-testid={`top3-rank-${slot.rank}`}
                              title={
                                lang === 'en'
                                  ? `View ${leader.username}'s skin, profile & best fish`
                                  : `Ver skin, perfil y mejor pez de ${leader.username}`
                              }
                              onClick={() => openLeaderboardProfile(leader, slot.rank)}
                              className={`rounded-xl border-2 p-2.5 flex flex-col items-center justify-between text-center gap-1 transition-all duration-150 hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer ${slot.cardCls}`}
                            >
                              <div className="flex items-center gap-1">
                                <Trophy
                                  className={`${slot.rank === 1 ? 'w-5 h-5' : 'w-4 h-4'} ${slot.trophyCls}`}
                                />
                                <span
                                  className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold leading-none ${slot.badgeCls}`}
                                >
                                  #{slot.rank}
                                </span>
                              </div>
                              <div className="flex items-center justify-center gap-1.5">
                                {renderAvatar(leader.avatar, slot.rank === 1 ? 26 : 22)}
                                <div className="rounded-lg bg-white/75 border border-black/10 px-0.5 flex items-center justify-center">
                                  <AnglerSkinPreview
                                    cosmetics={leaderSkin}
                                    world="river"
                                    size="sm"
                                  />
                                </div>
                              </div>
                              <div className="w-full min-w-0">
                                <div className="font-extrabold text-xs text-[#0f2942] truncate">
                                  {leader.username}
                                  {isMe ? (lang === 'en' ? ' (You)' : ' (Tú)') : ''}
                                </div>
                                <div
                                  className={`font-display font-extrabold text-[11px] tabular-nums truncate ${slot.valueCls}`}
                                >
                                  {formatMetric(leader)}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </section>

                    {/* SECCIÓN 2: TABLA COMPLETA ORGANIZADA (#1 – #50) */}
                    <section className="rounded-xl border border-[#cbd5e1] bg-white overflow-hidden shadow-xs">
                      <div className="sticky top-0 z-10 grid grid-cols-[42px_minmax(0,1fr)_auto] items-center gap-2 px-3 py-2 bg-[#f1f5f9] border-b border-[#cbd5e1] text-[10px] font-extrabold uppercase tracking-wider text-[#475569]">
                        <span className="text-center">{lang === 'en' ? 'Rank' : 'Puesto'}</span>
                        <span>{lang === 'en' ? 'Angler & best fish' : 'Pescador y mejor pez'}</span>
                        <span className="text-right pr-1">{metricColumnTitle}</span>
                      </div>

                      <div className="divide-y divide-[#e2e8f0]">
                        {sortedEntries.map((entry, idx) => {
                          const isMe = firebaseUser?.uid === entry.ownerUid;
                          const entryBestId = isMe
                            ? (getBestFishFromDiscovered(discoveredFish)?.id ??
                              entry.bestFishId)
                            : entry.bestFishId;
                          const bestSpecies =
                            entryBestId && entryBestId > 0
                              ? ALL_FISH.find((f) => f.id === entryBestId)
                              : undefined;
                          const rankBadge =
                            idx === 0 ? (
                              <span
                                title={lang === 'en' ? '1st Gold' : '1.º Oro'}
                                className="w-7 h-7 rounded-lg bg-[#fef08a] border border-[#eab308] flex items-center justify-center mx-auto"
                              >
                                <Trophy className="w-3.5 h-3.5 text-[#b45309] fill-[#facc15]" />
                              </span>
                            ) : idx === 1 ? (
                              <span
                                title={lang === 'en' ? '2nd Silver' : '2.º Plata'}
                                className="w-7 h-7 rounded-lg bg-[#e2e8f0] border border-[#94a3b8] flex items-center justify-center mx-auto"
                              >
                                <Trophy className="w-3.5 h-3.5 text-[#475569] fill-[#cbd5e1]" />
                              </span>
                            ) : idx === 2 ? (
                              <span
                                title={lang === 'en' ? '3rd Bronze' : '3.º Bronce'}
                                className="w-7 h-7 rounded-lg bg-[#fed7aa] border border-[#d97706] flex items-center justify-center mx-auto"
                              >
                                <Trophy className="w-3.5 h-3.5 text-[#9a3412] fill-[#fb923c]" />
                              </span>
                            ) : (
                              <span className="w-7 h-7 rounded-lg bg-[#f1f5f9] border border-[#cbd5e1] text-[11px] font-extrabold text-[#475569] flex items-center justify-center mx-auto tabular-nums">
                                #{idx + 1}
                              </span>
                            );

                          return (
                            <button
                              key={entry.ownerUid}
                              ref={isMe ? myLeaderboardRowRef : undefined}
                              type="button"
                              data-testid={`leaderboard-entry-${entry.ownerUid}`}
                              onClick={() => openLeaderboardProfile(entry, idx + 1)}
                              className={`w-full text-left px-3 py-2.5 grid grid-cols-[42px_minmax(0,1fr)_auto] items-center gap-2 transition-colors hover:bg-[#f0f9ff] active:bg-[#e0f2fe] cursor-pointer ${
                                isMe
                                  ? 'bg-[#fefce8] hover:bg-[#fef9c3]/80'
                                  : idx === 0
                                    ? 'bg-[#fffbeb]/70'
                                    : idx === 1
                                      ? 'bg-[#f8fafc]/80'
                                      : idx === 2
                                        ? 'bg-[#fff7ed]/60'
                                        : 'bg-white'
                              }`}
                            >
                              <div>{rankBadge}</div>

                              <div className="flex items-center gap-2 min-w-0">
                                <div className="shrink-0">
                                  {renderAvatar(entry.avatar, 24)}
                                </div>
                                <div
                                  title={lang === 'en' ? 'Equipped skin' : 'Skin equipada'}
                                  className="shrink-0 w-9 h-10 rounded-lg bg-[#f0f9ff] border border-[#cbd5e1] flex items-center justify-center overflow-hidden"
                                >
                                  <AnglerSkinPreview
                                    cosmetics={
                                      isMe
                                        ? sanitizeEquippedCosmetics(equippedCosmetics)
                                        : sanitizeEquippedCosmetics(entry.equippedCosmetics)
                                    }
                                    world="river"
                                    size="sm"
                                  />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                                    <span className="font-bold text-sm text-[#0f2942] truncate">
                                      {entry.username}
                                      {isMe ? (lang === 'en' ? ' (You)' : ' (Tú)') : ''}
                                    </span>
                                    {entry.isAdmin && (
                                      <span className="px-1.5 py-0.5 rounded bg-gradient-to-r from-[#7f1d1d] to-[#450a0a] border border-[#dc2626] text-[#fecaca] text-[9px] font-extrabold uppercase tracking-wider shrink-0 shadow-[0_0_8px_rgba(185,28,28,0.75)]">
                                        💀 ADMIN
                                      </span>
                                    )}
                                    {entry.hasOgTitle && (
                                      <span className="px-1.5 py-0.5 rounded bg-gradient-to-r from-[#f97316] to-[#ea580c] border border-[#fdba74] text-white text-[9px] font-extrabold uppercase tracking-wider shrink-0">
                                        OG
                                      </span>
                                    )}
                                    {entry.clanName && (
                                      <span className="px-1.5 py-0.5 rounded bg-[#eef2ff] border border-[#c7d2fe] text-[#4338ca] text-[9px] font-extrabold shrink-0">
                                        🛡️ {entry.clanName}
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[11px] font-medium text-[#64748b] truncate">
                                    {bestSpecies
                                      ? `${lang === 'en' ? 'Best fish:' : 'Mejor pez:'} ${getFishName(bestSpecies.id, lang)} (${getRarityName(bestSpecies.rarity, lang)})`
                                      : lang === 'en'
                                        ? 'No best fish recorded'
                                        : 'Sin mejor pez registrado'}
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                <span className="font-display font-extrabold text-xs sm:text-sm text-[#0284c7] tabular-nums">
                                  {formatMetric(entry)}
                                </span>
                                <UserIcon className="w-4 h-4 text-[#94a3b8]" />
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </section>
                  </>
                )}
              </div>

              {/* PIE FIJO CON NAVEGACIÓN RÁPIDA ARRIBA */}
              <div className="shrink-0 px-4 sm:px-5 py-2.5 bg-white border-t border-[#e2e8f0] flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-[#64748b]">
                  {leaderboardTab === 'clans'
                    ? lang === 'en'
                      ? `Showing ${sortedClans.length} clans`
                      : `Mostrando ${sortedClans.length} clanes`
                    : lang === 'en'
                      ? `Showing ${sortedEntries.length} of 50 players`
                      : `Mostrando ${sortedEntries.length} de 50 jugadores`}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    leaderboardScrollRef.current?.scrollTo({
                      top: 0,
                      behavior: 'smooth',
                    })
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#f1f5f9] hover:bg-[#e2e8f0] border border-[#cbd5e1] text-xs font-bold text-[#334155] cursor-pointer transition-colors"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                  {lang === 'en' ? 'Back to top' : 'Subir arriba'}
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* AMIGOS MEJORADO (SOLICITUDES REALES + REQUISITO GOOGLE) */}
      {mode === 'playing' && activePanel === 'friends' && (
        <FriendsPanel
          lang={lang}
          isGoogleSignedIn={Boolean(firebaseUser && googleSignedIn)}
          isSigningIn={authLoading}
          friends={friends}
          incomingRequests={incomingFriendRequests}
          outgoingRequests={outgoingFriendRequests}
          friendActionError={friendActionError}
          friendActionSuccess={friendActionSuccess}
          isSubmittingRequest={isSubmittingFriendRequest}
          onSignInWithGoogle={handleGoogleSignIn}
          onSendFriendRequest={handleSendFriendRequest}
          onAcceptFriendRequest={handleAcceptFriendRequest}
          onRejectFriendRequest={handleRejectFriendRequest}
          onCancelOutgoingRequest={handleCancelOutgoingRequest}
          onToggleFavorite={handleToggleFavoriteFriend}
          onRemoveFriend={handleRemoveFriend}
          onInspectFriend={(friend) => {
            sound.playClick();
            const live = leaderboardEntries.find(
              (e) =>
                (friend.ownerUid && e.ownerUid === friend.ownerUid) ||
                normalizeUsernameKey(e.username) ===
                  normalizeUsernameKey(friend.username)
            );
            setInspectedProfile({
              source: 'friends',
              ownerUid: live?.ownerUid ?? friend.ownerUid,
              username: live?.username ?? friend.username,
              avatar: live?.avatar ?? friend.avatar,
              catches: live?.catches ?? friend.catches,
              money: live?.money ?? friend.money,
              timeSeconds: live?.timeSeconds ?? friend.timeSeconds,
              isAdmin: live?.isAdmin ?? friend.isAdmin,
              hasOgTitle: live?.hasOgTitle ?? friend.hasOgTitle,
              isFavorite: friend.isFavorite,
              bestFishId: live?.bestFishId ?? friend.bestFishId,
              discoveredCount: live?.discoveredCount ?? friend.discoveredCount,
              masteredCount: live?.masteredCount ?? friend.masteredCount,
              underworldUnlocked:
                live?.underworldUnlocked ?? friend.underworldUnlocked,
              equippedCosmetics: sanitizeEquippedCosmetics(
                live?.equippedCosmetics ?? friend.equippedCosmetics
              ),
              clanId: live?.clanId ?? friend.clanId ?? null,
              clanName: live?.clanName ?? friend.clanName ?? '',
              clanIconId: live?.clanIconId ?? friend.clanIconId ?? '',
            });
            if (friend.ownerUid && !live) {
              getDoc(doc(db, 'leaderboard', friend.ownerUid))
                .then((snap) => {
                  if (!snap.exists()) return;
                  const data = snap.data();
                  setInspectedProfile((curr) =>
                    curr && curr.ownerUid === friend.ownerUid
                      ? {
                          ...curr,
                          username: String(data.username || curr.username),
                          avatar: String(data.avatar || curr.avatar),
                          catches: Number(data.catches) || curr.catches,
                          money: Number(data.money) || curr.money,
                          timeSeconds: Number(data.timeSeconds) || curr.timeSeconds,
                          isAdmin: Boolean(data.isAdmin),
                          hasOgTitle: Boolean(data.hasOgTitle),
                          bestFishId:
                            typeof data.bestFishId === 'number'
                              ? data.bestFishId
                              : curr.bestFishId,
                          discoveredCount:
                            typeof data.discoveredCount === 'number'
                              ? data.discoveredCount
                              : curr.discoveredCount,
                          masteredCount:
                            typeof data.masteredCount === 'number'
                              ? data.masteredCount
                              : curr.masteredCount,
                          underworldUnlocked:
                            typeof data.underworldUnlocked === 'boolean'
                              ? data.underworldUnlocked
                              : curr.underworldUnlocked,
                          equippedCosmetics: Array.isArray(data.equippedCosmetics)
                            ? sanitizeEquippedCosmetics(data.equippedCosmetics)
                            : curr.equippedCosmetics,
                          clanId:
                            typeof data.clanId === 'string'
                              ? data.clanId
                              : curr.clanId,
                          clanName:
                            typeof data.clanName === 'string'
                              ? data.clanName
                              : curr.clanName,
                          clanIconId:
                            typeof data.clanIconId === 'string'
                              ? data.clanIconId
                              : curr.clanIconId,
                        }
                      : curr
                  );
                })
                .catch(() => {
                  // ignore non-fatal lookup error
                });
            }
          }}
          onVisitFriendCabin={(friend) => {
            sound.playClick();
            const targetId = friend.ownerUid || friend.username;
            const friendUids = friends.map((f) => f.ownerUid || f.username);
            const clanMemberUids = myClanMembers.map((m) => m.ownerUid);
            if (
              !canVisitPlayerCabin({
                visitorUid: firebaseUser?.uid ?? 'local_me',
                targetUid: targetId,
                friendUids,
                clanMemberUids,
              })
            ) {
              return;
            }
            const live = leaderboardEntries.find(
              (e) =>
                (friend.ownerUid && e.ownerUid === friend.ownerUid) ||
                normalizeUsernameKey(e.username) ===
                  normalizeUsernameKey(friend.username)
            );
            const eq = sanitizeEquippedCosmetics(
              live?.equippedCosmetics ?? friend.equippedCosmetics
            );
            const shirt =
              eq.find(
                (id) =>
                  isPlatinumFishShirtId(id) ||
                  getCosmeticEquipGroup(id) === 'shirt' ||
                  getCosmeticEquipGroup(id) === 'suit'
              ) ?? null;
            const hat = eq.find((id) => getCosmeticEquipGroup(id) === 'hat') ?? null;
            const glasses =
              eq.find((id) => getCosmeticEquipGroup(id) === 'glasses') ?? null;
            const goldM = live?.masteredCount ?? friend.masteredCount ?? 1;
            setCabinVisitTarget({
              uid: targetId,
              username: live?.username ?? friend.username,
              relation: 'friend',
              appearance: {
                gender: 'boy',
                hatId: hat,
                glassesId: glasses,
                shirtId: shirt,
              },
              stats: {
                goldMasteries: goldM,
                platinumMasteries: Math.floor(goldM / 2),
                hoursPlayed:
                  Math.round(
                    ((live?.timeSeconds ?? friend.timeSeconds ?? 3600) / 3600) * 10
                  ) / 10,
                coins: live?.money ?? friend.money ?? 0,
                leaderboardRank: null,
                totalCatches: live?.catches ?? friend.catches ?? 0,
              },
              furniturePlacements: [
                {
                  instanceId: 'friend_fp',
                  furnitureId: 'fireplace_stone',
                  gridX: -2,
                  gridZ: -2,
                  rotationDeg: 0,
                },
                {
                  instanceId: 'friend_rug',
                  furnitureId: 'rug_nordic',
                  gridX: 0,
                  gridZ: 0,
                  rotationDeg: 0,
                },
                {
                  instanceId: 'friend_aq',
                  furnitureId: 'aquarium_glow',
                  gridX: 1,
                  gridZ: -2,
                  rotationDeg: 0,
                },
              ],
              wallPlaques: [
                {
                  slotId: 'back_left',
                  plaqueId: 'plaque_total_catches',
                },
                {
                  slotId: 'back_right',
                  plaqueId: 'plaque_gold_mastery',
                },
              ],
            });
            setActivePanel('none');
            setInspectedProfile(null);
            setIsInsideCabin3D(true);
          }}
          onClearFeedback={() => {
            setFriendActionError(null);
            setFriendActionSuccess(null);
          }}
          onClose={closeActivePanel}
        />
      )}

      {/* SISTEMA DE CLANES (MÁX 30, ROLES Y TOP CLANES) */}
      {mode === 'playing' && activePanel === 'clans' && (
        <ClansPanel
          lang={lang}
          isGoogleSignedIn={Boolean(firebaseUser && googleSignedIn)}
          isSigningIn={authLoading}
          currentUid={firebaseUser?.uid ?? null}
          myClan={myClan}
          myClanMembers={myClanMembers}
          topClans={topClans}
          clanActionError={clanActionError}
          clanActionSuccess={clanActionSuccess}
          isSubmittingClanAction={isSubmittingClanAction}
          onSignInWithGoogle={handleGoogleSignIn}
          onCreateClan={handleCreateClan}
          onUpdateClanInfo={handleUpdateClanInfo}
          onJoinClan={handleJoinClan}
          onLeaveClan={handleLeaveClan}
          onSetMemberRole={handleSetMemberRole}
          onTransferPresidency={handleTransferPresidency}
          onKickMember={handleKickMember}
          onInspectPlayer={(member) => {
            sound.playClick();
            const isMe = firebaseUser?.uid === member.ownerUid;
            const live = leaderboardEntries.find(
              (e) => e.ownerUid === member.ownerUid
            );
            setInspectedProfile({
              source: 'clan',
              ownerUid: member.ownerUid,
              username: live?.username ?? member.username,
              avatar: live?.avatar ?? member.avatar,
              catches: live?.catches ?? member.catches,
              money: live?.money ?? 0,
              timeSeconds: live?.timeSeconds ?? 0,
              isAdmin: live?.isAdmin ?? false,
              hasOgTitle: live?.hasOgTitle ?? member.hasOgTitle,
              isMe,
              bestFishId: live?.bestFishId,
              discoveredCount: live?.discoveredCount,
              masteredCount: live?.masteredCount,
              underworldUnlocked: live?.underworldUnlocked,
              equippedCosmetics: sanitizeEquippedCosmetics(
                live?.equippedCosmetics ?? []
              ),
              clanId: myClan?.id ?? member.clanId,
              clanName: myClan?.name ?? '',
              clanIconId: myClan?.iconId ?? '',
            });
            if (!live) {
              getDoc(doc(db, 'leaderboard', member.ownerUid))
                .then((snap) => {
                  if (!snap.exists()) return;
                  const data = snap.data();
                  setInspectedProfile((curr) =>
                    curr && curr.ownerUid === member.ownerUid
                      ? {
                          ...curr,
                          username: String(data.username || curr.username),
                          avatar: String(data.avatar || curr.avatar),
                          catches: Number(data.catches) || curr.catches,
                          money: Number(data.money) || curr.money,
                          timeSeconds: Number(data.timeSeconds) || curr.timeSeconds,
                          isAdmin: Boolean(data.isAdmin),
                          hasOgTitle: Boolean(data.hasOgTitle),
                          bestFishId:
                            typeof data.bestFishId === 'number'
                              ? data.bestFishId
                              : curr.bestFishId,
                          discoveredCount:
                            typeof data.discoveredCount === 'number'
                              ? data.discoveredCount
                              : curr.discoveredCount,
                          masteredCount:
                            typeof data.masteredCount === 'number'
                              ? data.masteredCount
                              : curr.masteredCount,
                          underworldUnlocked:
                            typeof data.underworldUnlocked === 'boolean'
                              ? data.underworldUnlocked
                              : curr.underworldUnlocked,
                          equippedCosmetics: Array.isArray(data.equippedCosmetics)
                            ? sanitizeEquippedCosmetics(data.equippedCosmetics)
                            : curr.equippedCosmetics,
                        }
                      : curr
                  );
                })
                .catch(() => {
                  // ignore non-fatal lookup error
                });
            }
          }}
          onVisitMemberCabin={(member) => {
            sound.playClick();
            const friendUids = friends.map((f) => f.ownerUid || f.username);
            const clanMemberUids = myClanMembers.map((m) => m.ownerUid);
            if (
              !canVisitPlayerCabin({
                visitorUid: firebaseUser?.uid ?? 'local_me',
                targetUid: member.ownerUid,
                friendUids,
                clanMemberUids,
              })
            ) {
              return;
            }
            const live = leaderboardEntries.find(
              (e) => e.ownerUid === member.ownerUid
            );
            const eq = sanitizeEquippedCosmetics(live?.equippedCosmetics ?? []);
            const shirt =
              eq.find(
                (id) =>
                  isPlatinumFishShirtId(id) ||
                  getCosmeticEquipGroup(id) === 'shirt' ||
                  getCosmeticEquipGroup(id) === 'suit'
              ) ?? null;
            const hat = eq.find((id) => getCosmeticEquipGroup(id) === 'hat') ?? null;
            const glasses =
              eq.find((id) => getCosmeticEquipGroup(id) === 'glasses') ?? null;
            const goldM = live?.masteredCount ?? 1;
            setCabinVisitTarget({
              uid: member.ownerUid,
              username: live?.username ?? member.username,
              relation: 'clan',
              appearance: {
                gender: 'boy',
                hatId: hat,
                glassesId: glasses,
                shirtId: shirt,
              },
              stats: {
                goldMasteries: goldM,
                platinumMasteries: Math.floor(goldM / 2),
                hoursPlayed:
                  Math.round(((live?.timeSeconds ?? 3600) / 3600) * 10) / 10,
                coins: live?.money ?? 0,
                leaderboardRank: null,
                totalCatches: live?.catches ?? member.catches ?? 0,
              },
              furniturePlacements: [
                {
                  instanceId: 'clan_fp',
                  furnitureId: 'fireplace_stone',
                  gridX: -2,
                  gridZ: -2,
                  rotationDeg: 0,
                },
                {
                  instanceId: 'clan_trophy',
                  furnitureId: 'trophy_pedestal',
                  gridX: 2,
                  gridZ: -1,
                  rotationDeg: 0,
                },
                {
                  instanceId: 'clan_table',
                  furnitureId: 'table_oak',
                  gridX: -1,
                  gridZ: 1,
                  rotationDeg: 0,
                },
              ],
              wallPlaques: [
                {
                  slotId: 'back_left',
                  plaqueId: 'plaque_total_catches',
                },
                {
                  slotId: 'back_right',
                  plaqueId: 'plaque_coins',
                },
              ],
            });
            setActivePanel('none');
            setInspectedProfile(null);
            setIsInsideCabin3D(true);
          }}
          onClearFeedback={() => {
            setClanActionError(null);
            setClanActionSuccess(null);
          }}
          onClose={closeActivePanel}
        />
      )}

      {/* PERFIL PÚBLICO DE JUGADOR (CLASIFICACIÓN & AMIGOS) */}
      {mode === 'playing' && inspectedProfile && (() => {
        const bestSpecies =
          inspectedProfile.bestFishId && inspectedProfile.bestFishId > 0
            ? ALL_FISH.find((f) => f.id === inspectedProfile.bestFishId)
            : undefined;
        const bestRarityStyle = bestSpecies
          ? RARITIES[bestSpecies.rarity]
          : undefined;
        const hasRealThumb = Boolean(bestSpecies);
        const collectionPct =
          typeof inspectedProfile.discoveredCount === 'number'
            ? Math.min(
                100,
                Math.round(
                  (inspectedProfile.discoveredCount /
                    Math.max(1, ALL_FISH.length)) *
                    100
                )
              )
            : null;
        const alreadyFriend = friends.some(
          (f) =>
            (inspectedProfile.ownerUid && f.ownerUid === inspectedProfile.ownerUid) ||
            normalizeUsernameKey(f.username) ===
              normalizeUsernameKey(inspectedProfile.username)
        );
        const alreadyPendingRequest = outgoingFriendRequests.some(
          (r) =>
            r.status === 'pending' &&
            ((inspectedProfile.ownerUid && r.toUid === inspectedProfile.ownerUid) ||
              normalizeUsernameKey(r.toUsername) ===
                normalizeUsernameKey(inspectedProfile.username))
        );
        const canAddFriend =
          (inspectedProfile.source === 'leaderboard' ||
            inspectedProfile.source === 'clan') &&
          !inspectedProfile.isMe &&
          normalizeUsernameKey(inspectedProfile.username) !==
            normalizeUsernameKey(username);

        const profileCosmetics = inspectedProfile.isMe
          ? sanitizeEquippedCosmetics(equippedCosmetics)
          : sanitizeEquippedCosmetics(inspectedProfile.equippedCosmetics);
        const profileSuit = ALL_COSMETICS_CATALOG.find(
          (c) =>
            getCosmeticCategory(c.id) === 'suits' &&
            profileCosmetics.includes(c.id)
        );
        const profileCosmeticItems = ALL_COSMETICS_CATALOG.filter((c) =>
          profileCosmetics.includes(c.id)
        );

        return (
          <div
            data-testid="player-profile-modal"
            onClick={() => {
              sound.playClick();
              setInspectedProfile(null);
            }}
            className="fixed inset-0 bg-[#0f2942]/65 backdrop-blur-[2px] flex items-center justify-center p-2 sm:p-4 z-30 animate-ui-backdrop"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md max-h-[92dvh] rounded-2xl bg-[#f8fafc] border border-[#cbd5e1] shadow-2xl overflow-hidden flex flex-col animate-ui-modal-in"
            >
              {/* Cabecera del jugador */}
              <div className="px-5 pt-5 pb-4 bg-white border-b border-[#e2e8f0] flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-14 h-14 rounded-2xl bg-[#e0f2fe] border border-[#bae6fd] flex items-center justify-center text-3xl shrink-0 overflow-hidden shadow-xs">
                    {renderAvatar(inspectedProfile.avatar, 48)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h3 className="font-display font-extrabold text-lg text-[#0f2942] break-words">
                        {inspectedProfile.username}
                        {inspectedProfile.isMe ? (lang === 'en' ? ' (You)' : ' (Tú)') : ''}
                      </h3>
                      {inspectedProfile.isAdmin && (
                        <span className="px-1.5 py-0.5 rounded bg-gradient-to-r from-[#7f1d1d] to-[#450a0a] border border-[#dc2626] text-[#fecaca] text-[9px] font-extrabold uppercase tracking-wider shrink-0">
                          💀 ADMIN
                        </span>
                      )}
                      {inspectedProfile.hasOgTitle && (
                        <span className="px-1.5 py-0.5 rounded bg-gradient-to-r from-[#f97316] to-[#ea580c] border border-[#fdba74] text-white text-[9px] font-extrabold uppercase tracking-wider shrink-0">
                          OG
                        </span>
                      )}
                      {inspectedProfile.isFavorite && (
                        <span className="px-1.5 py-0.5 rounded bg-[#fef08a] border border-[#fde047] text-[#854d0e] text-[9px] font-black uppercase shrink-0">
                          {lang === 'en' ? '⭐ Favorite' : '⭐ Favorito'}
                        </span>
                      )}
                    </div>
                    {inspectedProfile.clanName && (
                      <div className="mt-1 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-[#eef2ff] border border-[#c7d2fe]">
                        <ClanEmblemBadge
                          iconId={inspectedProfile.clanIconId}
                          size={22}
                        />
                        <span className="text-[11px] font-extrabold text-[#312e81]">
                          {inspectedProfile.clanName}
                        </span>
                      </div>
                    )}
                    <p className="text-xs text-[#64748b] mt-0.5">
                      {inspectedProfile.source === 'leaderboard'
                        ? lang === 'en'
                          ? `Rank #${inspectedProfile.rank ?? '—'} · Google Player`
                          : `Puesto #${inspectedProfile.rank ?? '—'} · Jugador con Google`
                        : inspectedProfile.source === 'clan'
                          ? lang === 'en'
                            ? 'Clan Member · Google Account'
                            : 'Miembro del Clan · Cuenta Google'
                          : inspectedProfile.source === 'profile'
                            ? lang === 'en'
                              ? 'Your public profile'
                              : 'Tu perfil público'
                            : lang === 'en'
                              ? 'Friend · Google Account'
                              : 'Amigo · Cuenta Google'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  data-testid="close-player-profile-btn"
                  aria-label={lang === 'en' ? 'Close player profile' : 'Cerrar perfil de jugador'}
                  onClick={() => {
                    sound.playClick();
                    setInspectedProfile(null);
                  }}
                  className="p-1.5 rounded-lg hover:bg-[#f1f5f9] text-[#475569] cursor-pointer shrink-0 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Cuerpo: Skin Equipada + Mejor Pez + Estadísticas */}
              <div className="p-4 sm:p-5 flex-1 min-h-0 flex flex-col gap-3.5 sm:gap-4 overflow-y-auto overscroll-contain">
                {/* Skin puesta o creada del jugador */}
                <div
                  data-testid="player-profile-skin"
                  className="flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#475569]">
                      {lang === 'en' ? 'Angler Skin' : 'Skin del Pescador'}
                    </span>
                    <span className="text-[11px] font-bold text-[#0284c7]">
                      {profileSuit
                        ? getCosmeticName(profileSuit.id, lang, profileSuit.name)
                        : profileCosmeticItems.length > 0
                          ? lang === 'en'
                            ? `Custom (${profileCosmeticItems.length})`
                            : `Personalizada (${profileCosmeticItems.length})`
                          : lang === 'en'
                            ? 'Classic Look'
                            : 'Aspecto Clásico'}
                    </span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white border border-[#e2e8f0] shadow-xs flex items-center gap-3.5">
                    <div
                      className={`w-28 h-32 rounded-xl border-2 flex items-center justify-center shrink-0 overflow-hidden shadow-inner ${
                        profileSuit?.id === 'suit_magma'
                          ? 'bg-gradient-to-b from-[#450a0a] via-[#7c2d12] to-[#1c1917] border-[#f97316]'
                          : profileSuit?.id === 'suit_wizard'
                            ? 'bg-gradient-to-b from-[#1e1b4b] via-[#312e81] to-[#4c1d95] border-[#a855f7]'
                            : profileSuit?.id === 'suit_millionaire'
                              ? 'bg-gradient-to-b from-[#0f172a] via-[#1e293b] to-[#422006] border-[#facc15]'
                              : 'bg-gradient-to-b from-[#e0f2fe] to-[#bae6fd] border-[#7dd3fc]'
                      }`}
                    >
                      <AnglerSkinPreview
                        cosmetics={profileCosmetics}
                        world="river"
                        size="lg"
                      />
                    </div>
                    <div className="min-w-0 flex-1 flex flex-col gap-2">
                      {profileCosmeticItems.length === 0 ? (
                        <p className="text-xs text-[#64748b] leading-relaxed">
                          {lang === 'en'
                            ? 'Wearing the classic angler outfit with no special gear or rods equipped.'
                            : 'Lleva el atuendo clásico de pescador sin prendas ni cañas especiales equipadas.'}
                        </p>
                      ) : (
                        <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pr-0.5">
                          {profileCosmeticItems.map((item) => (
                            <div
                              key={item.id}
                              className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[#f8fafc] border border-[#e2e8f0]"
                            >
                              <CosmeticItemDrawing
                                itemId={item.id}
                                size={22}
                              />
                              <span className="text-[11px] font-bold text-[#0f2942] leading-tight">
                                {getCosmeticName(item.id, lang, item.name)}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                      {inspectedProfile.isMe && (
                        <button
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            setInspectedProfile(null);
                            setSkinStudioTab('wardrobe');
                            setActivePanel('locker');
                          }}
                          className="self-start px-2.5 py-1 rounded-lg bg-[#7e22ce] hover:bg-[#6b21a8] text-white text-[11px] font-bold cursor-pointer transition-colors"
                        >
                          {lang === 'en' ? 'Edit in Locker' : 'Editar en Taquilla'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Foco principal: Mejor Pez */}
                <div data-testid="player-profile-best-fish" className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#475569]">
                      {lang === 'en' ? 'Best Fish Caught' : 'Mejor Pez Capturado'}
                    </span>
                    {bestSpecies && bestRarityStyle && (
                      <span
                        className="text-[11px] font-extrabold uppercase tracking-wide px-2 py-0.5 rounded-md"
                        style={{
                          backgroundColor: bestRarityStyle.bgColor,
                          color: bestRarityStyle.color,
                        }}
                      >
                        {getRarityName(bestSpecies.rarity, lang)}
                      </span>
                    )}
                  </div>

                  {bestSpecies ? (
                    <div className="p-3.5 rounded-xl bg-white border border-[#e2e8f0] shadow-xs flex items-center gap-3.5">
                      <div
                        className={`relative w-24 h-16 rounded-xl border p-1.5 flex items-center justify-center shrink-0 overflow-hidden shadow-inner ${
                          isUnderworldSpecies(bestSpecies.id)
                            ? 'bg-gradient-to-br from-[#2b0909] via-[#450a0a] to-[#170404] border-[#ef4444]/45'
                            : 'bg-gradient-to-br from-[#132f4c] via-[#1b4965] to-[#0b1f33] border-[#38bdf8]/40'
                        }`}
                      >
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0"
                          style={{
                            background: isUnderworldSpecies(bestSpecies.id)
                              ? 'radial-gradient(circle at 50% 45%, rgba(249,115,22,0.22), transparent 72%)'
                              : 'radial-gradient(circle at 50% 45%, rgba(125,211,252,0.24), transparent 72%)',
                          }}
                        />
                        {hasRealThumb ? (
                          <RealisticFishThumb
                            fishId={bestSpecies.id}
                            alt={getFishName(bestSpecies.id, lang)}
                            className="relative z-10 w-full h-full object-contain drop-shadow-[0_4px_6px_rgba(0,0,0,0.48)]"
                          />
                        ) : (
                          <Fish
                            className="relative z-10 w-9 h-9 drop-shadow"
                            style={{ color: bestSpecies.spriteColor }}
                          />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-display font-extrabold text-base text-[#0f2942] truncate">
                          {getFishName(bestSpecies.id, lang)}
                        </div>
                        <div className="mt-1 text-xs text-[#64748b] tabular-nums">
                          {getSpeciesOddsLabel(bestSpecies, lang)}
                          <span aria-hidden="true"> · </span>
                          {formatNumber(getSpeciesSellValue(bestSpecies), lang)}{' '}
                          {lang === 'en' ? 'coins' : 'monedas'}
                          <span aria-hidden="true"> · </span>
                          {isUnderworldSpecies(bestSpecies.id)
                            ? t('underworld', lang)
                            : t('riverNormal', lang)}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 rounded-xl bg-white border border-dashed border-[#cbd5e1] flex items-center gap-3 text-[#64748b]">
                      <Fish className="w-7 h-7 text-[#94a3b8] shrink-0" />
                      <p className="text-xs font-medium leading-relaxed">
                        {inspectedProfile.catches === 0
                          ? lang === 'en'
                            ? 'This angler hasn’t caught their first fish yet.'
                            : 'Este pescador todavía no ha capturado su primer pez.'
                          : lang === 'en'
                            ? 'This player hasn’t synced their best catch from their latest session yet.'
                            : 'Este jugador aún no ha sincronizado su mejor pez desde su última partida.'}
                      </p>
                    </div>
                  )}
                </div>

                {/* Cuadrícula de Estadísticas */}
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#475569]">
                    {lang === 'en' ? 'Angler Stats' : 'Estadísticas del Pescador'}
                  </span>
                  <div
                    data-testid="player-profile-stats"
                    className="grid grid-cols-2 sm:grid-cols-3 gap-2.5"
                  >
                    <div className="p-3 rounded-xl bg-white border border-[#e2e8f0]">
                      <div className="text-[11px] font-semibold text-[#64748b]">
                        {t('captures', lang)}
                      </div>
                      <div className="mt-0.5 font-display font-extrabold text-base text-[#0f2942] tabular-nums">
                        {formatNumber(inspectedProfile.catches, lang)}
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-white border border-[#e2e8f0]">
                      <div className="text-[11px] font-semibold text-[#64748b]">
                        {lang === 'en' ? 'Total coins' : 'Dinero total'}
                      </div>
                      <div className="mt-0.5 font-display font-extrabold text-base text-[#b45309] tabular-nums flex items-center gap-1">
                        <CoinIcon size={14} />
                        <span className="truncate">
                          {formatNumber(inspectedProfile.money, lang)}
                        </span>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-white border border-[#e2e8f0]">
                      <div className="text-[11px] font-semibold text-[#64748b]">
                        {lang === 'en' ? 'Time played' : 'Tiempo jugado'}
                      </div>
                      <div className="mt-0.5 font-display font-extrabold text-base text-[#0f2942] tabular-nums">
                        {formatLongTime(inspectedProfile.timeSeconds)}
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-white border border-[#e2e8f0]">
                      <div className="text-[11px] font-semibold text-[#64748b]">
                        {t('index', lang)}
                      </div>
                      <div className="mt-0.5 font-display font-extrabold text-base text-[#0284c7] tabular-nums">
                        {typeof inspectedProfile.discoveredCount === 'number'
                          ? `${inspectedProfile.discoveredCount}/${ALL_FISH.length}`
                          : '—'}
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-white border border-[#e2e8f0]">
                      <div className="text-[11px] font-semibold text-[#64748b]">
                        {lang === 'en' ? 'Masteries (50+)' : 'Maestrías (50+)'}
                      </div>
                      <div className="mt-0.5 font-display font-extrabold text-base text-[#ca8a04] tabular-nums flex items-center gap-1">
                        <Medal className="w-3.5 h-3.5 text-[#ca8a04] fill-[#fde047] shrink-0" />
                        <span>
                          {typeof inspectedProfile.masteredCount === 'number'
                            ? inspectedProfile.masteredCount
                            : '—'}
                        </span>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-white border border-[#e2e8f0]">
                      <div className="text-[11px] font-semibold text-[#64748b]">
                        {t('underworld', lang)}
                      </div>
                      <div
                        className={`mt-0.5 font-display font-extrabold text-sm ${
                          inspectedProfile.underworldUnlocked === true
                            ? 'text-[#dc2626]'
                            : inspectedProfile.underworldUnlocked === false
                              ? 'text-[#64748b]'
                              : 'text-[#94a3b8]'
                        }`}
                      >
                        {inspectedProfile.underworldUnlocked === true
                          ? lang === 'en'
                            ? 'Unlocked'
                            : 'Desbloqueado'
                          : inspectedProfile.underworldUnlocked === false
                            ? lang === 'en'
                              ? 'Locked'
                              : 'Bloqueado'
                            : '—'}
                      </div>
                    </div>
                  </div>

                  {collectionPct !== null && (
                    <div className="mt-1 flex flex-col gap-1">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-[#64748b] tabular-nums">
                        <span>
                          {lang === 'en' ? 'Total index progress' : 'Progreso total del índice'}
                        </span>
                        <span>{collectionPct}%</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-[#e2e8f0] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#10b981] to-[#0284c7] transition-all duration-300"
                          style={{ width: `${collectionPct}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Pie de modal: Añadir amigo / Cerrar */}
              <div className="px-5 py-3.5 bg-white border-t border-[#e2e8f0] flex items-center justify-between gap-2">
                {canAddFriend ? (
                  alreadyFriend ? (
                    <span className="text-xs font-bold text-[#059669]">
                      {lang === 'en'
                        ? '✓ Already on your friends list'
                        : '✓ Ya está en tu lista de amigos'}
                    </span>
                  ) : !firebaseUser || !googleSignedIn ? (
                    <button
                      type="button"
                      data-testid="profile-add-friend-btn"
                      onClick={handleGoogleSignIn}
                      className="px-3.5 py-2 rounded-xl bg-[#0284c7] hover:bg-[#0369a1] text-white text-xs font-extrabold cursor-pointer transition-colors flex items-center gap-1.5"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>
                        {lang === 'en'
                          ? 'Sign in with Google to add'
                          : 'Inicia sesión con Google para añadir'}
                      </span>
                    </button>
                  ) : alreadyPendingRequest ? (
                    <span className="text-xs font-bold text-[#0284c7]">
                      {lang === 'en'
                        ? '✓ Friend request pending'
                        : '✓ Solicitud de amistad pendiente'}
                    </span>
                  ) : (
                    <button
                      type="button"
                      data-testid="profile-add-friend-btn"
                      disabled={isSubmittingFriendRequest}
                      onClick={() => handleSendFriendRequest(inspectedProfile.username)}
                      className="px-3.5 py-2 rounded-xl bg-[#0284c7] hover:bg-[#0369a1] disabled:opacity-60 text-white text-xs font-extrabold cursor-pointer transition-colors flex items-center gap-1.5"
                    >
                      <Users className="w-3.5 h-3.5" />
                      <span>
                        {lang === 'en'
                          ? 'Send Friend Request'
                          : 'Enviar solicitud'}
                      </span>
                    </button>
                  )
                ) : (
                  <span />
                )}
                <div className="flex items-center gap-2">
                  {(() => {
                    const targetUid =
                      inspectedProfile.ownerUid || inspectedProfile.username;
                    const friendUids = friends.map(
                      (f) => f.ownerUid || f.username
                    );
                    const clanMemberUids = myClanMembers.map((m) => m.ownerUid);
                    const allowedToVisit = canVisitPlayerCabin({
                      visitorUid: firebaseUser?.uid ?? 'local_me',
                      targetUid,
                      friendUids,
                      clanMemberUids,
                    });
                    if (!allowedToVisit) return null;
                    return (
                      <button
                        type="button"
                        data-testid="inspected-profile-visit-cabin-btn"
                        onClick={() => {
                          sound.playClick();
                          const eq = sanitizeEquippedCosmetics(
                            inspectedProfile.equippedCosmetics ?? []
                          );
                          const shirt =
                            eq.find(
                              (id) =>
                                isPlatinumFishShirtId(id) ||
                                getCosmeticEquipGroup(id) === 'shirt' ||
                                getCosmeticEquipGroup(id) === 'suit'
                            ) ?? null;
                          const hat =
                            eq.find((id) => getCosmeticEquipGroup(id) === 'hat') ??
                            null;
                          const glasses =
                            eq.find(
                              (id) => getCosmeticEquipGroup(id) === 'glasses'
                            ) ?? null;
                          const goldM = inspectedProfile.masteredCount ?? 1;
                          setCabinVisitTarget({
                            uid: targetUid,
                            username: inspectedProfile.username,
                            relation:
                              inspectedProfile.source === 'clan'
                                ? 'clan'
                                : 'friend',
                            appearance: {
                              gender: 'boy',
                              hatId: hat,
                              glassesId: glasses,
                              shirtId: shirt,
                            },
                            stats: {
                              goldMasteries: goldM,
                              platinumMasteries: Math.floor(goldM / 2),
                              hoursPlayed:
                                Math.round(
                                  ((inspectedProfile.timeSeconds || 3600) /
                                    3600) *
                                    10
                                ) / 10,
                              coins: inspectedProfile.money || 0,
                              leaderboardRank: inspectedProfile.rank ?? null,
                              totalCatches: inspectedProfile.catches || 0,
                            },
                            furniturePlacements: [
                              {
                                instanceId: 'visit_fp',
                                furnitureId: 'fireplace_stone',
                                gridX: -2,
                                gridZ: -2,
                                rotationDeg: 0,
                              },
                              {
                                instanceId: 'visit_rug',
                                furnitureId: 'rug_nordic',
                                gridX: 0,
                                gridZ: 0,
                                rotationDeg: 0,
                              },
                            ],
                            wallPlaques: [
                              {
                                slotId: 'back_left',
                                plaqueId: 'plaque_total_catches',
                              },
                              {
                                slotId: 'back_right',
                                plaqueId: 'plaque_gold_mastery',
                              },
                            ],
                          });
                          setInspectedProfile(null);
                          setActivePanel('none');
                          setIsInsideCabin3D(true);
                        }}
                        className="px-3.5 py-2 rounded-xl bg-amber-800 hover:bg-amber-700 text-amber-100 border border-amber-500/60 text-xs font-extrabold cursor-pointer transition-colors flex items-center gap-1.5"
                      >
                        <Home className="w-3.5 h-3.5 text-amber-300" />
                        <span>
                          {lang === 'en' ? 'Visit 3D Cabin' : 'Visitar Cabaña 3D'}
                        </span>
                      </button>
                    );
                  })()}
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setInspectedProfile(null);
                    }}
                    className="px-4 py-2 rounded-xl bg-[#e2e8f0] hover:bg-[#cbd5e1] text-[#0f2942] text-xs font-bold cursor-pointer transition-colors"
                  >
                    {lang === 'en' ? 'Close' : 'Cerrar'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* OFFICIAL GIRL'S SHOP MODAL (Strictly Sell Catch + Clothing & Characters — NO Rods or Furniture mixed in) */}
      {mode === 'playing' && activePanel === 'market' && (() => {
        const unlockedPlatinumShirts = ALL_COSMETICS_CATALOG.filter(
          (item) => isPlatinumFishShirtId(item.id) && ownedCosmetics.includes(item.id)
        );

        return (
        <div className="fixed inset-0 bg-[#0f2942]/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 z-20 animate-ui-backdrop">
          <div className="w-full max-w-3xl rounded-2xl bg-[#f8fafc] border-2 border-[#cbd5e1] shadow-2xl flex flex-col max-h-[92dvh] overflow-hidden animate-ui-modal-in">
            <div className="shrink-0 flex items-center justify-between px-5 pt-4 pb-3 border-b border-[#e2e8f0] bg-white">
              <div className="flex items-center gap-3 min-w-0 flex-wrap">
                <div className="flex items-center gap-2">
                  <Store className="w-5 h-5 text-[#0284c7] shrink-0" />
                  <h2 className="font-display font-extrabold text-lg sm:text-xl text-[#0f2942]">
                    {world === 'underworld'
                      ? lang === 'en'
                        ? 'Underworld Stall · Sell & Clothes'
                        : 'Tienda del Inframundo · Pesca y Ropa'
                      : world === 'sky'
                        ? lang === 'en'
                          ? 'Sky Sanctuary · Sell & Clothes'
                          : 'Mercado del Cielo · Pesca y Ropa'
                        : lang === 'en'
                          ? 'Official Shop · Sell Catch & Clothing'
                          : 'Tienda Oficial · Vender Pesca y Ropa'}
                  </h2>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-[#fef3c7] border border-[#fcd34d] text-[#92400e] text-xs font-extrabold tabular-nums inline-flex items-center gap-1">
                  <CoinIcon size={13} />
                  <span>{formatNumber(coins, lang)}</span>
                </span>
              </div>
              <div className="relative flex items-center gap-2">
                <button
                  type="button"
                  data-testid="close-market-btn"
                  title={lang === 'en' ? 'Close shop' : 'Cerrar tienda'}
                  onClick={closeActivePanel}
                  aria-label={lang === 'en' ? 'Close shop' : 'Cerrar tienda'}
                  className="p-1.5 rounded-lg hover:bg-[#e2e8f0] text-[#475569] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* 2 Clear Dedicated Sections in Girl's Shop: Sell Fish + Clothing & Characters ONLY */}
            <div
              data-testid="market-sections-nav"
              className="shrink-0 px-4 sm:px-5 py-2.5 bg-[#0f172a] border-b border-[#1e293b] grid grid-cols-2 gap-2"
            >
              {(
                [
                  {
                    id: 'sell',
                    label:
                      lang === 'en'
                        ? `💰 Sell Catch (${inventory.length})`
                        : `💰 Vender Pesca (${inventory.length})`,
                  },
                  {
                    id: 'clothing',
                    label: lang === 'en' ? '👕 Clothing & Characters' : '👕 Ropa y Personajes',
                  },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  data-testid={`market-section-tab-${tab.id}`}
                  onClick={() => {
                    sound.playClick();
                    setMarketSectionTab(tab.id);
                  }}
                  className={`px-3 py-2 rounded-xl font-display font-extrabold text-xs sm:text-sm whitespace-nowrap transition-all cursor-pointer text-center ${
                    marketSectionTab === tab.id
                      ? 'bg-gradient-to-b from-[#fde047] to-[#f59e0b] text-[#0f172a] shadow-md border border-[#fef08a]'
                      : 'bg-[#1e293b] text-slate-200 hover:bg-[#334155] border border-white/10'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-5 flex flex-col gap-4">
              {/* ================================================================= */}
              {/* TAB: ROPA Y PERSONAJES (CLOTHING, CHARACTERS & PLATINUM SHIRTS)   */}
              {/* ================================================================= */}
              {marketSectionTab === 'clothing' && (
                <div data-testid="shop-section-clothing" className="flex flex-col gap-4">
                  {/* 1. Free Boy/Girl Character Switcher */}
                  <div
                    data-testid="market-free-unchosen-character-card"
                    className="p-3 rounded-xl border-2 border-[#38bdf8] bg-gradient-to-r from-[#e0f2fe] via-[#f0f9ff] to-white flex items-center justify-between gap-2.5 shadow-xs"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-13 h-13 rounded-xl bg-gradient-to-b from-[#0f2942] to-[#1e3a5f] border border-[#38bdf8] flex items-center justify-center shrink-0 overflow-hidden">
                        <AnglerSkinPreview
                          cosmetics={[]}
                          world={world}
                          size="sm"
                          characterBase={characterBase === 'chico' ? 'chica' : 'chico'}
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-bold text-sm text-[#0f2942] truncate">
                            {characterBase === 'chico'
                              ? lang === 'en'
                                ? 'Switch to Girl Character (Chica)'
                                : 'Cambiar a Personaje Chica'
                              : lang === 'en'
                                ? 'Switch to Boy Character (Chico)'
                                : 'Cambiar a Personaje Chico'}
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-[#dcfce7] border border-[#86efac] text-[#166534] text-[10px] font-black uppercase tracking-wider shrink-0">
                            {lang === 'en' ? 'FREE' : 'GRATIS'}
                          </span>
                        </div>
                        <div className="text-xs text-[#475569]">
                          {characterBase === 'chico'
                            ? lang === 'en'
                              ? 'Currently playing as Boy. Equip Girl for free with her custom hairstyle.'
                              : 'Actualmente juegas con Chico. Equipa gratis a Chica con su peinado propio.'
                            : lang === 'en'
                              ? 'Currently playing as Girl. Equip Boy for free with his custom hairstyle.'
                              : 'Actualmente juegas con Chica. Equipa gratis a Chico con su peinado propio.'}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      data-testid="market-equip-other-character-btn"
                      onClick={() => {
                        sound.playClick();
                        selectAndSaveCharacterBase(
                          characterBase === 'chico' ? 'chica' : 'chico'
                        );
                      }}
                      className="px-3.5 py-2 rounded-xl bg-[#0284c7] hover:bg-[#0369a1] text-white text-xs font-extrabold whitespace-nowrap cursor-pointer shrink-0 shadow-xs"
                    >
                      {lang === 'en'
                        ? `Equip ${characterBase === 'chico' ? 'Girl' : 'Boy'} (Free)`
                        : `Equipar ${characterBase === 'chico' ? 'Chica' : 'Chico'} (Gratis)`}
                    </button>
                  </div>

                  {/* 2. Platinum Mastery T-Shirts ("I LOVE [Fish]") */}
                  <div className="p-3.5 rounded-xl bg-gradient-to-r from-[#0c4a6e] via-[#075985] to-[#0369a1] border border-[#38bdf8] text-white flex flex-col gap-2.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div>
                        <span className="font-display font-extrabold text-xs uppercase tracking-wider text-[#bae6fd]">
                          {lang === 'en'
                            ? 'Platinum Mastery T-Shirts ("I LOVE [Fish]")'
                            : 'Camisetas de Maestría de Platino ("I LOVE [Pez]")'}
                        </span>
                        <p className="text-[11px] text-sky-100/90">
                          {lang === 'en'
                            ? 'Unlocked by reaching 150 catches of any fish species in the Fishing Index.'
                            : 'Desbloqueadas al alcanzar 150 capturas de cualquier especie en el Índice de Pesca.'}
                        </p>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-black/30 border border-sky-300/40 text-xs font-black text-sky-200">
                        {unlockedPlatinumShirts.length} {lang === 'en' ? 'Unlocked' : 'Desbloqueadas'}
                      </span>
                    </div>

                    {unlockedPlatinumShirts.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                        {unlockedPlatinumShirts.map((item) => {
                          const equipped = equippedCosmetics.includes(item.id);
                          return (
                            <div
                              key={item.id}
                              className={`flex items-center justify-between gap-2.5 p-2.5 rounded-xl border ${
                                equipped
                                  ? 'border-[#fde047] bg-white/15'
                                  : 'border-white/20 bg-black/25'
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <CosmeticItemDrawing itemId={item.id} size={44} />
                                <div className="min-w-0">
                                  <div className="text-xs font-bold text-white truncate">
                                    {getCosmeticName(item.id, lang, item.name)}
                                  </div>
                                  <div className="text-[10px] text-sky-200">
                                    {lang === 'en' ? 'Platinum Mastery Reward' : 'Recompensa Maestría Platino'}
                                  </div>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleBuyOrToggleCosmetic(item.id, 0)}
                                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold cursor-pointer shrink-0 ${
                                  equipped
                                    ? 'bg-[#fde047] text-[#0f172a]'
                                    : 'bg-sky-400 hover:bg-sky-300 text-[#0f172a]'
                                }`}
                              >
                                {equipped
                                  ? lang === 'en'
                                    ? 'Equipped'
                                    : 'Puesta'
                                  : lang === 'en'
                                    ? 'Equip'
                                    : 'Equipar'}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* 3. Exclusive Full Suits */}
                  <div
                    data-testid="market-suits-section"
                    className="shrink-0 flex flex-col gap-2.5 p-3.5 rounded-xl bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#0f172a] border border-[#334155] text-white"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="font-display font-extrabold text-xs uppercase tracking-wider text-[#fde047]">
                          {lang === 'en'
                            ? 'Exclusive Full Suits'
                            : 'Trajes Completos Exclusivos'}
                        </span>
                        <p className="text-[11px] text-slate-300">
                          {lang === 'en'
                            ? 'Complete custom outfits with unique dock animations'
                            : 'Conjuntos ya montados con diseño propio y efectos en el muelle'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSkinStudioTab('shop');
                          setActivePanel('locker');
                        }}
                        className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-bold text-[#bae6fd] cursor-pointer shrink-0"
                      >
                        {lang === 'en' ? 'Open Locker' : 'Abrir Taquilla'}
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-2">
                      {COSMETICS_CATALOG.filter((item) =>
                        (SUIT_IDS as readonly string[]).includes(item.id)
                      ).map((item) => {
                        const owned = ownedCosmetics.includes(item.id);
                        const equipped = equippedCosmetics.includes(item.id);
                        const canAfford = coins >= item.price;
                        return (
                          <div
                            key={item.id}
                            data-testid={`market-suit-${item.id}`}
                            className={`flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 sm:gap-3 p-2.5 rounded-xl border ${
                              equipped
                                ? 'border-[#38bdf8] bg-white/12'
                                : 'border-white/15 bg-white/5'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <CosmeticItemDrawing itemId={item.id} size={52} />
                              <div className="min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-display font-extrabold text-sm text-white">
                                    {getCosmeticName(item.id, lang, item.name)}
                                  </span>
                                  {item.id === 'suit_wizard' && (
                                    <span className="text-[10px] font-bold text-[#c4b5fd]">
                                      {lang === 'en'
                                        ? '· Fish with magic wand'
                                        : '· Pesca con varita mágica'}
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] text-slate-300 line-clamp-2 mt-0.5">
                                  {getCosmeticDescription(item.id, lang, item.description)}
                                </p>
                              </div>
                            </div>

                            <div className="flex flex-col items-end gap-1.5 shrink-0">
                              {!owned && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setPreviewCosmeticId(item.id);
                                    setSkinStudioTab('shop');
                                    setActivePanel('locker');
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-bold text-slate-200 cursor-pointer"
                                >
                                  {lang === 'en' ? 'Preview' : 'Probar'}
                                </button>
                              )}
                              <button
                                type="button"
                                disabled={!owned && !canAfford}
                                onClick={() => handleBuyOrToggleCosmetic(item.id, item.price)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold whitespace-nowrap cursor-pointer tabular-nums ${
                                  equipped
                                    ? 'bg-[#0284c7] hover:bg-[#0369a1] text-white'
                                    : owned
                                      ? 'bg-[#7e22ce] hover:bg-[#6b21a8] text-white'
                                      : canAfford
                                        ? 'bg-[#f59e0b] hover:bg-[#d97706] text-[#1e1b4b]'
                                        : 'bg-white/10 text-slate-400 cursor-not-allowed'
                                }`}
                              >
                                {equipped ? (
                                  lang === 'en' ? (
                                    'Equipped (Unequip)'
                                  ) : (
                                    'Puesto (Quitar)'
                                  )
                                ) : owned ? (
                                  lang === 'en' ? (
                                    'Equip'
                                  ) : (
                                    'Equipar'
                                  )
                                ) : (
                                  <span className="inline-flex items-center gap-1">
                                    <CoinIcon size={12} />
                                    <span>{formatNumber(item.price, lang)}</span>
                                  </span>
                                )}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* 4. Clothing & Accessories Catalog */}
                  <div className="shrink-0 flex flex-col gap-2.5 p-3.5 rounded-xl bg-white border border-[#e2e8f0]">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-1.5">
                        <Shirt className="w-4 h-4 text-[#0284c7]" />
                        <span className="font-display font-extrabold text-xs uppercase tracking-wider text-[#0f2942]">
                          {lang === 'en' ? 'Clothing & Accessories' : 'Ropa y Accesorios'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 flex-wrap">
                        {(
                          [
                            { id: 'all', label: lang === 'en' ? 'All' : 'Todo' },
                            { id: 'suits', label: lang === 'en' ? 'Suits' : 'Trajes' },
                            { id: 'shirts', label: lang === 'en' ? 'Shirts' : 'Camisetas' },
                            { id: 'pants', label: lang === 'en' ? 'Pants' : 'Pantalones' },
                            { id: 'head', label: lang === 'en' ? 'Head' : 'Cabeza' },
                          ] as const
                        ).map((f) => (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => setMarketClothingFilter(f.id)}
                            className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer transition-colors ${
                              marketClothingFilter === f.id
                                ? 'bg-[#0f2942] text-white'
                                : 'bg-[#f1f5f9] text-[#475569] hover:bg-[#e2e8f0]'
                            }`}
                          >
                            {f.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {COSMETICS_CATALOG.filter((item) => {
                        if (getCosmeticCategory(item.id) === 'rods' || item.id.startsWith('rod_')) return false;
                        if (isPlatinumFishShirtId(item.id)) return false;
                        if (!isItemVisibleInWorldMarket(item.worldOrigin, world) && !ownedCosmetics.includes(item.id)) return false;
                        const cat = getCosmeticCategory(item.id);
                        const isSuit = cat === 'suits';
                        const isTop =
                          item.id in SHIRT_COLORS ||
                          item.id === 'coat_polar' ||
                          item.id === 'coat_hoodie' ||
                          item.id === 'coat_jacket_crimson';
                        const isPants = item.id in PANTS_COLORS;
                        const isHead = cat === 'head';
                        const isBoots =
                          item.id === 'boots_tall' || item.id === 'height_tall';

                        if (marketClothingFilter === 'suits') return isSuit;
                        if (marketClothingFilter === 'shirts') return isTop;
                        if (marketClothingFilter === 'pants') return isPants;
                        if (marketClothingFilter === 'head') return isHead;
                        return isSuit || isTop || isPants || isHead || isBoots;
                      }).map((item) => {
                        const owned = ownedCosmetics.includes(item.id);
                        const equipped = equippedCosmetics.includes(item.id);
                        const canAfford = coins >= item.price;
                        return (
                          <div
                            key={item.id}
                            className={`flex items-center justify-between gap-2.5 p-2.5 rounded-xl border ${
                              equipped
                                ? 'border-[#0284c7] bg-[#f0f9ff]'
                                : 'border-[#e2e8f0] bg-[#f8fafc]'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0 flex-1">
                              <CosmeticItemDrawing itemId={item.id} size={44} />
                              <div className="min-w-0 flex-1">
                                <div className="text-xs font-bold text-[#0f2942] truncate">
                                  {getCosmeticName(item.id, lang, item.name)}
                                </div>
                                <div className="text-[10px] text-[#64748b] truncate flex items-center gap-1 tabular-nums">
                                  {equipped ? (
                                    lang === 'en' ? (
                                      'Equipped'
                                    ) : (
                                      'Puesto'
                                    )
                                  ) : owned ? (
                                    lang === 'en' ? (
                                      'In your locker'
                                    ) : (
                                      'En tu taquilla'
                                    )
                                  ) : (
                                    <>
                                      <CoinIcon size={11} />
                                      <span>{formatNumber(item.price, lang)}</span>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>
                            <button
                              type="button"
                              disabled={!owned && !canAfford}
                              onClick={() => handleBuyOrToggleCosmetic(item.id, item.price)}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                                equipped
                                  ? 'bg-[#0284c7] hover:bg-[#0369a1] text-white'
                                  : owned
                                    ? 'bg-[#7e22ce] hover:bg-[#6b21a8] text-white'
                                    : canAfford
                                      ? 'bg-[#1e3a5f] hover:bg-[#162d4a] text-white'
                                      : 'bg-[#e2e8f0] text-[#94a3b8] cursor-not-allowed'
                              }`}
                            >
                              {equipped ? (
                                lang === 'en' ? (
                                  'Unequip'
                                ) : (
                                  'Quitar'
                                )
                              ) : owned ? (
                                lang === 'en' ? (
                                  'Equip'
                                ) : (
                                  'Equipar'
                                )
                              ) : (
                                <span className="inline-flex items-center gap-1">
                                  <CoinIcon size={12} />
                                  <span>{formatNumber(item.price, lang)}</span>
                                </span>
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* ================================================================= */}
              {/* TAB: VENDER (SELL CATCHES & UPGRADE BACKPACK)                     */}
              {/* ================================================================= */}
              {marketSectionTab === 'sell' && (
                <div data-testid="shop-section-sell" className="flex flex-col gap-4">
                  {/* Zone Coin Multiplier Banner (1.0x River / 1.2x Underworld / 1.4x Sky + Gear/Skin Bonus) */}
                  {(() => {
                    const zoneMult = getZoneCoinMultiplier(world);
                    const skyCatchesCount = inventory.filter((p) => isSkySpecies(p.species.id)).length;
                    const zoneLabel =
                      world === 'sky'
                        ? lang === 'en'
                          ? 'Sky Sanctuary Zone Bonus'
                          : 'Bono de Zona: Santuario del Cielo'
                        : world === 'underworld'
                          ? lang === 'en'
                            ? 'Underworld Zone Bonus'
                            : 'Bono de Zona: Inframundo'
                          : lang === 'en'
                            ? 'Normal River Zone Rate'
                            : 'Tarifa de Zona: Río Normal';
                    return (
                      <div
                        data-testid="zone-coin-multiplier-banner"
                        className={`rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs font-bold ${
                          world === 'sky'
                            ? 'bg-[#e0f2fe] border-[#38bdf8] text-[#0369a1]'
                            : world === 'underworld'
                              ? 'bg-[#fff7ed] border-[#fb923c] text-[#9a3412]'
                              : 'bg-[#f1f5f9] border-[#cbd5e1] text-[#334155]'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-sm">{world === 'sky' ? '☁️' : world === 'underworld' ? '🔥' : '🌊'}</span>
                          <span className="truncate">{zoneLabel}</span>
                          {skyCatchesCount > 0 && world === 'sky' && (
                            <span className="px-1.5 py-0.5 rounded bg-white/80 text-[10px] font-black text-[#0284c7]">
                              {skyCatchesCount} {lang === 'en' ? 'Sky' : 'Cielo'}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 shrink-0 tabular-nums">
                          <span className="px-2 py-0.5 rounded-lg bg-white border border-current/25 font-black">
                            {zoneMult.toFixed(1).replace('.', lang === 'es' ? ',' : '.')}x {lang === 'en' ? 'Zone' : 'Zona'}
                          </span>
                          <span className="px-2 py-0.5 rounded-lg bg-[#fef3c7] border border-[#f59e0b] text-[#92400e] font-black">
                            {activeCoinMultiplier.toFixed(2).replace('.', lang === 'es' ? ',' : '.')}x Total
                          </span>
                        </div>
                      </div>
                    );
                  })()}
                  {world === 'underworld' && (() => {
                    const underworldCatches = inventory.filter((p) => isUnderworldSpecies(p.species.id));
                    const underworldValue = Math.round(
                      underworldCatches.reduce((s, p) => s + p.sellValue, 0) * activeCoinMultiplier
                    );
                    return (
                      <div
                        data-testid="underworld-vendor-banner"
                        className="shrink-0 rounded-xl bg-gradient-to-r from-[#280806] via-[#450a0a] to-[#280806] border-2 border-[#f97316] p-3.5 text-white shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-12 h-12 rounded-xl bg-[#1c0605] border border-[#fb923c] flex items-center justify-center shrink-0 overflow-hidden shadow-inner">
                            <svg viewBox="0 0 64 64" className="w-11 h-11">
                              <ellipse cx="32" cy="27" rx="14" ry="15" fill="#431910" />
                              <path d="M40 22 Q52 27 49 44 Q43 44 41 33 Z" fill="#431910" />
                              <ellipse cx="42" cy="23.5" rx="3" ry="2" fill="#ef4444" />
                              <circle cx="42" cy="23.5" r="1" fill="#fde047" />
                              <rect x="19" y="40" width="26" height="22" rx="6" fill="#d4b499" />
                              <path d="M21 42 L27 42 L32 49 L37 42 L43 42 L45 62 L19 62 Z" fill="#7f1d1d" stroke="#f59e0b" strokeWidth="1.3" />
                              <circle cx="32" cy="52" r="1.3" fill="#fbbf24" />
                              <rect x="28.5" y="35" width="7" height="6.5" rx="2" fill="#cfa070" />
                              <circle cx="21" cy="28" r="1.4" fill="#facc15" />
                              <circle cx="43" cy="28" r="1.4" fill="#facc15" />
                              <circle cx="32" cy="26" r="11" fill="#ecc090" stroke="#782a12" strokeWidth="1" />
                              <path d="M21 24 A11 11 0 0 1 43 24 Q39 18 35 20 Q32 16 29 19 Q24 20 21 24 Z" fill="#542114" />
                              <ellipse cx="28" cy="25.5" rx="1.4" ry="2" fill="#1c120c" />
                              <ellipse cx="36" cy="25.5" rx="1.4" ry="2" fill="#1c120c" />
                              <circle cx="27.6" cy="24.8" r="0.55" fill="#fffbeb" />
                              <circle cx="35.6" cy="24.8" r="0.55" fill="#fffbeb" />
                              <path d="M28.8 29.2 Q32 32.2 35.2 29.2" fill="none" stroke="#3b1d12" strokeWidth="1.4" strokeLinecap="round" />
                            </svg>
                          </div>
                          <div className="min-w-0">
                            <span className="px-2 py-0.5 rounded-md bg-[#f97316]/25 border border-[#fb923c] text-[#fde047] font-display font-black text-[10px] uppercase tracking-wider">
                              {lang === 'en' ? 'Underworld Stall · Sell Catch' : 'Puesto Vender Pesca · Inframundo'}
                            </span>
                            <p className="text-xs text-amber-100/95 mt-1 leading-snug">
                              {lang === 'en'
                                ? 'Sell your exclusive Underworld magma catches directly at the volcanic counter.'
                                : 'Vende tus capturas exclusivas del Inframundo directamente en el mostrador volcánico.'}
                            </p>
                          </div>
                        </div>
                        {underworldCatches.length > 0 && (
                          <button
                            type="button"
                            data-testid="sell-underworld-catches-btn"
                            onClick={() => {
                              sound.playClick();
                              setCoins((c) => c + underworldValue);
                              setTotalCoinsEarned((t) => t + underworldValue);
                              recordDailyQuestCoins(underworldValue);
                              applyInventory((prev) => prev.filter((p) => !isUnderworldSpecies(p.species.id)));
                            }}
                            className="px-3.5 py-2 rounded-xl bg-gradient-to-b from-[#fde047] to-[#f59e0b] hover:brightness-105 text-[#1e1b4b] font-display font-extrabold text-xs whitespace-nowrap shrink-0 cursor-pointer shadow-md"
                          >
                            {lang === 'en'
                              ? `Sell Underworld (${underworldCatches.length}) · +${formatNumber(underworldValue, lang)}`
                              : `Vender Inframundo (${underworldCatches.length}) · +${formatNumber(underworldValue, lang)}`}
                          </button>
                        )}
                      </div>
                    );
                  })()}

                  <div
                    className={`shrink-0 flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-xl border ${
                      backpackFull
                        ? 'bg-[#fef2f2] border-[#fca5a5]'
                        : 'bg-[#e2e8f0]/60 border-transparent'
                    }`}
                  >
                    <span className="text-sm text-[#475569] flex items-center gap-2 flex-wrap">
                      <span>
                        {lang === 'en' ? 'In backpack:' : 'En mochila:'}{' '}
                        <strong
                          data-testid="market-backpack-count"
                          className={`tabular-nums ${
                            backpackFull ? 'text-[#dc2626]' : 'text-[#0f2942]'
                          }`}
                        >
                          {inventory.length}/{backpackCapacity}
                        </strong>
                      </span>
                      {activeCoinMultiplier > 1 && (
                        <span className="px-2 py-0.5 rounded-md bg-amber-100 border border-amber-300 text-amber-800 text-[10px] font-extrabold">
                          🪙 {activeCoinMultiplier}x {lang === 'en' ? 'Coins Bonus' : 'Bono Monedas'}
                        </span>
                      )}
                      {backpackFull && (
                        <span className="px-2 py-0.5 rounded-md bg-[#dc2626] text-white text-[10px] font-extrabold uppercase tracking-wider">
                          {t('backpackFullShort', lang)}
                        </span>
                      )}
                    </span>
                    <div className="relative">
                      <button
                        type="button"
                        data-testid="quick-sell-btn"
                        disabled={inventory.length === 0}
                        onClick={handleQuickSellAll}
                        className="px-3.5 py-1.5 rounded-lg bg-[#d97706] hover:bg-[#b45309] disabled:opacity-40 text-white text-sm font-bold transition-colors cursor-pointer"
                      >
                        {lang === 'en' ? 'Quick Sell (+' : 'Venta Rápida (+'}
                        {formatNumber(
                          Math.round(
                            inventory.reduce((s, p) => s + p.sellValue, 0) *
                              activeCoinMultiplier
                          ),
                          lang
                        )}{' '}
                        {lang === 'en' ? 'coins)' : 'monedas)'}
                      </button>
                    </div>
                  </div>

                  {(() => {
                    const upg = getBackpackUpgradeInfo(backpackCapacity);
                    return (
                      <div className="shrink-0 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 sm:gap-3 bg-[#e0f2fe]/70 border border-[#7dd3fc] px-3 sm:px-3.5 py-2.5 rounded-xl">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-11 h-11 rounded-lg bg-white border border-[#bae6fd] p-1 flex items-center justify-center shrink-0">
                            <svg viewBox="0 0 48 48" className="w-full h-full">
                              <path d="M17 13 Q24 6 31 13" stroke="#0369a1" strokeWidth="3.5" fill="none" strokeLinecap="round" />
                              <rect x="11" y="13" width="26" height="28" rx="7" fill="#0284c7" stroke="#0c4a6e" strokeWidth="2.2" />
                              <path d="M11 21 L37 21" stroke="#38bdf8" strokeWidth="2.5" />
                              <rect x="16" y="26" width="16" height="10" rx="3" fill="#0369a1" stroke="#0c4a6e" strokeWidth="1.5" />
                              <circle cx="24" cy="21" r="2.2" fill="#facc15" />
                            </svg>
                          </div>
                          <div className="flex flex-col min-w-0">
                            <span className="text-xs font-extrabold uppercase tracking-wider text-[#0369a1]">
                              {lang === 'en' ? 'Upgrade Backpack' : 'Mejorar Mochila'}
                            </span>
                            <span className="text-xs text-[#475569]">
                              {upg.maxed
                                ? lang === 'en'
                                  ? 'Max capacity reached (100/100)'
                                  : 'Capacidad máxima alcanzada (100/100)'
                                : lang === 'en'
                                  ? `Expand +${upg.step} slot${upg.step > 1 ? 's' : ''} (${backpackCapacity} → ${backpackCapacity + upg.step})`
                                  : `Ampliar +${upg.step} espacio${upg.step > 1 ? 's' : ''} (${backpackCapacity} → ${backpackCapacity + upg.step})`}
                            </span>
                          </div>
                        </div>
                        {!upg.maxed && (
                          <button
                            type="button"
                            data-testid="upgrade-backpack-btn"
                            disabled={coins < upg.cost}
                            onClick={() => {
                              if (coins >= upg.cost) {
                                sound.playClick();
                                setCoins((c) => c - upg.cost);
                                applyBackpackCapacity(
                                  Math.min(
                                    MAX_BACKPACK_CAPACITY,
                                    backpackCapacityRef.current + upg.step
                                  )
                                );
                              }
                            }}
                            className="px-3 py-1.5 rounded-lg bg-[#0284c7] hover:bg-[#0369a1] disabled:opacity-40 text-white text-xs font-bold transition-colors cursor-pointer shrink-0 tabular-nums"
                          >
                            {formatNumber(upg.cost, lang)} {lang === 'en' ? 'coins' : 'monedas'}
                          </button>
                        )}
                      </div>
                    );
                  })()}

                  <div className="flex flex-col gap-2">
                    {inventory.length === 0 ? (
                      <p className="text-center text-sm text-[#64748b] py-5">
                        {lang === 'en'
                          ? 'Your backpack is empty. Cast your line!'
                          : 'No tienes peces en tu mochila. ¡Lanza el anzuelo!'}
                      </p>
                    ) : (
                      inventory.map((item) => {
                        const r = RARITIES[item.species.rarity];
                        return (
                          <div
                            key={item.uid}
                            className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-3 p-2.5 sm:p-3 rounded-xl bg-white border border-[#e2e8f0]"
                          >
                            <div className="flex items-center gap-3 min-w-0 flex-1">
                              <div
                                className={`w-14 h-9 rounded-lg p-1 flex items-center justify-center shrink-0 border ${
                                  isUnderworldSpecies(item.species.id)
                                    ? 'bg-gradient-to-br from-[#2b0909] via-[#450a0a] to-[#170404] border-[#ef4444]/40'
                                    : 'bg-gradient-to-br from-[#132f4c] via-[#1b4965] to-[#0b1f33] border-[#38bdf8]/35'
                                }`}
                              >
                                <RealisticFishThumb
                                  fishId={item.species.id}
                                  alt={getFishName(item.species.id, lang)}
                                  variantIndex={item.variantIndex}
                                  className="w-full h-full object-contain drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]"
                                />
                              </div>
                              <div className="min-w-0">
                                <div className="font-bold text-sm text-[#0f2942] truncate">
                                  {getFishName(item.species.id, lang)}
                                </div>
                                <div className="text-xs font-medium flex items-center gap-1.5 flex-wrap" style={{ color: r.color }}>
                                  <span>{getRarityName(item.species.rarity, lang)}</span>
                                  {typeof item.weightKg === 'number' && item.weightKg > 0 && (
                                    <span className="text-[#475569] font-semibold tabular-nums">
                                      · {formatFishWeight(item.weightKg, lang)}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleSellOne(item.uid)}
                              className="px-3 py-1.5 rounded-lg bg-[#f1f5f9] hover:bg-[#e2e8f0] text-[#0f2942] text-xs font-bold tabular-nums cursor-pointer shrink-0 whitespace-nowrap"
                            >
                              {lang === 'en' ? 'Sell' : 'Vender'} +{formatNumber(Math.round(item.sellValue * activeCoinMultiplier), lang)}
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
        );
      })()}

      {/* LOCKER / TAQUILLA & TIENDA DE SKINS MODAL */}
      {mode === 'playing' && activePanel === 'locker' && (
        <SkinStudioModal
          coins={coins}
          username={username}
          world={world}
          lang={lang}
          catalog={ALL_COSMETICS_CATALOG.filter(
            (item) =>
              isItemVisibleInWorldMarket(item.worldOrigin, world) ||
              ownedCosmetics.includes(item.id)
          )}
          ownedCosmetics={ownedCosmetics}
          equippedCosmetics={equippedCosmetics}
          initialTab={skinStudioTab}
          previewCosmeticId={previewCosmeticId}
          characterBase={characterBase}
          onToggleCharacterBase={() =>
            selectAndSaveCharacterBase(characterBase === 'chico' ? 'chica' : 'chico')
          }
          onSetPreviewCosmeticId={setPreviewCosmeticId}
          onBuyOrToggle={handleBuyOrToggleCosmetic}
          onResetAll={() => setEquippedCosmetics([])}
          onClose={closeActivePanel}
        />
      )}

      {/* PAUSED MODAL */}
      {mode === 'paused' && deleteStep === 'none' && (
        <div className="fixed inset-0 bg-[#0f2942]/45 flex items-center justify-center p-3 sm:p-6 z-20 animate-ui-backdrop">
          <div className="w-full max-w-sm max-h-[92dvh] overflow-y-auto overscroll-contain rounded-2xl bg-[#f8fafc] border border-[#cbd5e1] p-4 sm:p-6 shadow-xl flex flex-col items-center text-center gap-4 sm:gap-5 animate-ui-modal-in">
            <h2 className="font-display font-bold text-2xl text-[#0f2942]">
              {t('pausedTitle', lang)}
            </h2>

            <div className="w-full py-3 px-4 rounded-xl bg-[#e2e8f0]/60 flex items-center justify-between">
              <span className="text-sm font-medium text-[#475569]">
                {lang === 'en' ? 'Fish caught' : 'Peces atrapados'}
              </span>
              <span className="font-display font-bold text-xl text-[#0f2942] tabular-nums">
                {formatNumber(fishCount, lang)}
              </span>
            </div>

            <div className="w-full flex flex-col gap-2.5 rounded-xl bg-[#f8fafc] border border-[#cbd5e1] p-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748b] text-left">
                {lang === 'en' ? 'Independent Audio Controls' : 'Control independiente de audio'}
              </div>

              {/* Music Independent Toggle + Volume Slider */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    data-testid="pause-music-btn"
                    aria-pressed={!musicMuted}
                    onClick={toggleMusicMute}
                    className={`py-1.5 px-3 rounded-lg font-display font-bold text-xs border flex items-center gap-1.5 transition-colors cursor-pointer ${
                      musicMuted
                        ? 'bg-[#f1f5f9] border-[#cbd5e1] text-[#64748b] hover:bg-[#e2e8f0]'
                        : 'bg-[#e0f2fe] border-[#38bdf8] text-[#0369a1] hover:brightness-98'
                    }`}
                  >
                    <Music className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {musicMuted
                        ? lang === 'en'
                          ? 'Music: Off'
                          : 'Música: Off'
                        : lang === 'en'
                          ? 'Music: On'
                          : 'Música: On'}
                    </span>
                  </button>
                  <span className="text-xs font-extrabold tabular-nums text-[#0369a1]">
                    {musicMuted ? '0%' : `${Math.round(musicVolume * 100)}%`}
                  </span>
                </div>
                <input
                  type="range"
                  data-testid="pause-music-slider"
                  aria-label={lang === 'en' ? 'Music volume' : 'Volumen de música'}
                  min={0}
                  max={100}
                  value={musicMuted ? 0 : Math.round(musicVolume * 100)}
                  onChange={(e) => handleMusicVolumeChange(Number(e.target.value) / 100)}
                  className="w-full accent-[#0284c7] cursor-pointer h-1.5"
                />
              </div>

              {/* SFX Independent Toggle + Volume Slider */}
              <div className="flex flex-col gap-1.5 pt-1 border-t border-[#e2e8f0]">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    data-testid="pause-sound-btn"
                    aria-pressed={!muted}
                    onClick={toggleMute}
                    className={`py-1.5 px-3 rounded-lg font-display font-bold text-xs border flex items-center gap-1.5 transition-colors cursor-pointer ${
                      muted
                        ? 'bg-[#f1f5f9] border-[#cbd5e1] text-[#64748b] hover:bg-[#e2e8f0]'
                        : 'bg-[#dcfce7] border-[#4ade80] text-[#166534] hover:brightness-98'
                    }`}
                  >
                    {muted ? (
                      <VolumeX className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>
                      {muted
                        ? lang === 'en'
                          ? 'Effects (SFX): Off'
                          : 'Efectos (SFX): Off'
                        : lang === 'en'
                          ? 'Effects (SFX): On'
                          : 'Efectos (SFX): On'}
                    </span>
                  </button>
                  <span className="text-xs font-extrabold tabular-nums text-[#166534]">
                    {muted ? '0%' : `${Math.round(sfxVolume * 100)}%`}
                  </span>
                </div>
                <input
                  type="range"
                  data-testid="pause-sfx-slider"
                  aria-label={lang === 'en' ? 'Effects volume' : 'Volumen de efectos'}
                  min={0}
                  max={100}
                  value={muted ? 0 : Math.round(sfxVolume * 100)}
                  onChange={(e) => handleSfxVolumeChange(Number(e.target.value) / 100)}
                  className="w-full accent-[#16a34a] cursor-pointer h-1.5"
                />
              </div>
            </div>

            {/* Quick In-Game Info Access: How to Play, Privacy Policy, Help & Support */}
            <div className="w-full grid grid-cols-3 gap-1.5">
              <button
                type="button"
                data-testid="pause-how-to-play-btn"
                onClick={() => openInfoModal('guide')}
                className="py-2 px-2 rounded-xl bg-[#f1f5f9] hover:bg-[#e2e8f0] border border-[#cbd5e1] text-[#0f2942] font-bold text-[11px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#0284c7]" aria-hidden="true" />
                <span className="leading-tight text-center">
                  {lang === 'en' ? 'How to Play' : 'Cómo jugar'}
                </span>
              </button>
              <button
                type="button"
                data-testid="pause-privacy-btn"
                onClick={() => openInfoModal('legal')}
                className="py-2 px-2 rounded-xl bg-[#f1f5f9] hover:bg-[#e2e8f0] border border-[#cbd5e1] text-[#0f2942] font-bold text-[11px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer"
              >
                <Shield className="w-3.5 h-3.5 text-[#0284c7]" aria-hidden="true" />
                <span className="leading-tight text-center">
                  {lang === 'en' ? 'Privacy' : 'Privacidad'}
                </span>
              </button>
              <button
                type="button"
                data-testid="pause-support-btn"
                onClick={() => openInfoModal('support')}
                className="py-2 px-2 rounded-xl bg-[#f1f5f9] hover:bg-[#e2e8f0] border border-[#cbd5e1] text-[#0f2942] font-bold text-[11px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer"
              >
                <Info className="w-3.5 h-3.5 text-[#0284c7]" aria-hidden="true" />
                <span className="leading-tight text-center">
                  {lang === 'en' ? 'Help' : 'Ayuda'}
                </span>
              </button>
            </div>

            <div className="w-full flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => setMode('playing')}
                className="w-full py-3 rounded-xl bg-[#1e3a5f] hover:bg-[#162d4a] text-white font-display font-bold transition-colors cursor-pointer"
              >
                {t('continue', lang)}
              </button>
              <button
                type="button"
                data-testid="pause-home-guide-btn"
                onClick={() => {
                  flushLocalSaveRef.current(false);
                  sound.stopBackgroundMusic();
                  setMode('title');
                  if (!isAppMode) {
                    window.setTimeout(() => {
                      document
                        .getElementById('editorial-guide')
                        ?.scrollIntoView({ behavior: 'smooth' });
                    }, 60);
                  }
                }}
                className="w-full py-2.5 rounded-xl bg-[#f1f5f9] hover:bg-[#e2e8f0] border border-[#cbd5e1] text-[#0f2942] font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {isAppMode ? (
                  <Home className="w-4 h-4" />
                ) : (
                  <BookOpen className="w-4 h-4" />
                )}
                <span>
                  {isAppMode
                    ? lang === 'en'
                      ? 'Back to Title Screen'
                      : 'Volver al Inicio'
                    : lang === 'en'
                      ? 'Home & Player Guide'
                      : 'Inicio y Guía del Jugador'}
                </span>
              </button>
              <button
                type="button"
                data-testid="delete-progress-btn"
                onClick={() => setDeleteStep('warn1')}
                className="w-full py-2.5 rounded-xl bg-[#fee2e2] hover:bg-[#fecaca] border border-[#fca5a5] text-[#b91c1c] font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                {t('deleteProgress', lang)}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ELIMINAR PROGRESO — PASO 1: PRIMERA ADVERTENCIA */}
      {deleteStep === 'warn1' && (
        <div className="fixed inset-0 bg-[#0f2942]/65 backdrop-blur-sm flex items-center justify-center p-6 z-40 animate-ui-backdrop">
          <div className="w-full max-w-sm rounded-2xl bg-[#f8fafc] border-2 border-[#f59e0b] p-6 shadow-2xl flex flex-col items-center text-center gap-4 animate-ui-modal-in">
            <div className="w-12 h-12 rounded-full bg-[#fef3c7] border border-[#f59e0b] flex items-center justify-center text-[#b45309]">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h2 className="font-display font-extrabold text-xl text-[#0f2942]">
              {t('warning', lang)}
            </h2>
            <p className="text-sm text-[#475569]">
              {t('deleteConfirmWarning', lang)}
            </p>
            <div className="w-full flex flex-col gap-2 mt-1">
              <button
                type="button"
                data-testid="delete-warn1-confirm"
                onClick={() => setDeleteStep('warn2')}
                className="w-full py-2.5 rounded-xl bg-[#f59e0b] hover:bg-[#d97706] text-white font-display font-bold text-sm cursor-pointer"
              >
                {t('yesContinue', lang)}
              </button>
              <button
                type="button"
                onClick={() => setDeleteStep('none')}
                className="w-full py-2.5 rounded-xl bg-[#e2e8f0] hover:bg-[#cbd5e1] text-[#1e3a5f] font-bold text-sm cursor-pointer"
              >
                {t('cancel', lang)}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ELIMINAR PROGRESO — PASO 2: ADVERTENCIA DE LA ADVERTENCIA */}
      {deleteStep === 'warn2' && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-6 z-40 animate-ui-backdrop">
          <div className="w-full max-w-sm rounded-2xl bg-[#1a0b0b] border-2 border-[#ef4444] p-6 shadow-2xl flex flex-col items-center text-center gap-4 text-white animate-ui-modal-in">
            <div className="w-12 h-12 rounded-full bg-[#7f1d1d] border border-[#ef4444] flex items-center justify-center text-[#fecaca]">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h2 className="font-display font-extrabold text-xl text-[#fca5a5]">
              {t('warningOfWarning', lang)}
            </h2>
            <p className="text-sm text-[#fecaca]">
              {t('deleteWarningText', lang)}
            </p>
            <div className="w-full flex flex-col gap-2 mt-1">
              <button
                type="button"
                data-testid="delete-warn2-confirm"
                onClick={() => {
                  setDeleteMinigameFailed(false);
                  setDeleteMinigameKey((k) => k + 1);
                  setDeleteStep('minigame');
                }}
                className="w-full py-2.5 rounded-xl bg-gradient-to-b from-[#ef4444] to-[#991b1b] hover:brightness-110 text-white font-display font-extrabold text-sm cursor-pointer"
              >
                {t('startLegendaryMinigame', lang)}
              </button>
              <button
                type="button"
                onClick={() => setDeleteStep('none')}
                className="w-full py-2.5 rounded-xl bg-[#2d1a1a] hover:bg-[#3f2323] text-[#fecaca] font-bold text-sm cursor-pointer"
              >
                {t('cancelAndKeep', lang)}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ELIMINAR PROGRESO — PASO 3: MINIJUEGO LEGENDARIO (REPETIBLE INFINITO) */}
      {deleteStep === 'minigame' && !deleteMinigameFailed && (
        <>
          <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-[#991b1b] border-2 border-[#fca5a5] text-white font-display font-extrabold text-xs sm:text-sm shadow-lg text-center">
            {lang === 'en'
              ? '⚠️ Final test: beat the Legendary minigame to delete your progress'
              : '⚠️ Prueba final: supera la pesca Legendaria para eliminar tu progreso'}
          </div>
          <FishingMinigame
            key={`delete-legendary-${deleteMinigameKey}`}
            caught={DELETE_LEGENDARY_CHALLENGE}
            lang={lang}
            onSuccess={() => {
              sound.playMiss();
              executeDeleteProgress();
            }}
            onFail={() => {
              sound.playMiss();
              setDeleteMinigameFailed(true);
            }}
          />
        </>
      )}

      {/* ELIMINAR PROGRESO — REINTENTO INFINITO SI FALLA */}
      {deleteStep === 'minigame' && deleteMinigameFailed && (
        <div className="fixed inset-0 bg-[#0f2942]/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 z-50">
          <div className="w-full max-w-sm max-h-[92dvh] overflow-y-auto overscroll-contain rounded-2xl bg-[#f8fafc] border-2 border-[#ef4444] p-4 sm:p-5 shadow-2xl flex flex-col gap-3 sm:gap-4 text-center">
            <h2 className="font-display font-extrabold text-xl text-[#dc2626]">
              {t('legendaryEscaped', lang)}
            </h2>
            <p className="text-sm text-[#475569]">
              {t('legendaryRetryText', lang)}
            </p>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                data-testid="delete-retry-minigame"
                onClick={() => {
                  setDeleteMinigameFailed(false);
                  setDeleteMinigameKey((k) => k + 1);
                }}
                className="w-full py-3 rounded-xl bg-gradient-to-b from-[#ef4444] to-[#991b1b] hover:brightness-110 text-white font-display font-extrabold text-sm shadow-md cursor-pointer"
              >
                {t('repeatLegendaryMinigame', lang)}
              </button>
              <button
                type="button"
                onClick={() => {
                  setDeleteMinigameFailed(false);
                  setDeleteStep('none');
                }}
                className="w-full py-2.5 rounded-xl bg-[#e2e8f0] hover:bg-[#cbd5e1] text-[#334155] font-bold text-sm cursor-pointer"
              >
                {t('cancelDeletion', lang)}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* DEVIL NPC ON DOCK (Appears at Level 10+ until Level 10 reward is claimed) */}
      {mode === 'playing' &&
        world === 'river' &&
        scene === 'dock' &&
        levelProgress.level >= 10 &&
        !underworldUnlocked && (
        <button
          type="button"
          onClick={() => setShowDevilModal(true)}
          className="fixed left-[3%] sm:left-[12%] lg:left-[15%] bottom-[17%] sm:bottom-[11%] [@media(max-height:460px)]:bottom-[16%] z-20 flex flex-col items-center group cursor-pointer focus:outline-none scale-[0.76] sm:scale-95 lg:scale-100 [@media(max-height:460px)]:scale-[0.72] origin-bottom-left"
          aria-label={lang === 'en' ? 'Speak with the Devil' : 'Hablar con el Diablo'}
        >
          <div className="mb-1.5 px-3 py-1 rounded-xl bg-gradient-to-b from-[#fefce8] to-[#fde68a] border-2 border-[#7f1d1d] shadow-[0_6px_14px_rgba(0,0,0,0.45)] text-[11px] sm:text-xs font-extrabold text-[#7f1d1d] whitespace-nowrap animate-bounce">
            {lang === 'en' ? 'Claim Lv. 10!' : '¡Reclama Nv. 10!'}
          </div>
          <svg
            width="64"
            height="92"
            viewBox="0 0 64 92"
            className="drop-shadow-[0_8px_12px_rgba(15,10,8,0.55)] group-hover:scale-105 transition-transform"
          >
            <defs>
              <linearGradient id="devilCapeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#b91c1c" />
                <stop offset="65%" stopColor="#dc2626" />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.88" />
              </linearGradient>
              <linearGradient id="devilFaceGrad" x1="0%" y1="0%" x2="100%" y2="20%">
                <stop offset="0%" stopColor="#dc2626" />
                <stop offset="70%" stopColor="#ef4444" />
                <stop offset="100%" stopColor="#fb923c" />
              </linearGradient>
            </defs>
            <ellipse cx="32" cy="88" rx="20" ry="4.5" fill="rgba(10,8,12,0.52)" />
            <path d="M44 68 Q58 62 56 48" stroke="#991b1b" strokeWidth="4" fill="none" strokeLinecap="round" />
            <polygon points="56,43 51,51 61,51" fill="#dc2626" />
            <rect x="21" y="64" width="8" height="22" rx="3" fill="#450a0a" />
            <rect x="35" y="64" width="8" height="22" rx="3" fill="#450a0a" />
            <rect x="16" y="36" width="32" height="32" rx="8" fill="url(#devilCapeGrad)" stroke="#450a0a" strokeWidth="2" />
            <path d="M18 16 Q12 4 22 10" fill="#fde047" stroke="#854d0e" strokeWidth="1.5" />
            <path d="M46 16 Q52 4 42 10" fill="#fde047" stroke="#854d0e" strokeWidth="1.5" />
            <circle cx="32" cy="24" r="14" fill="url(#devilFaceGrad)" stroke="#450a0a" strokeWidth="2" />
            <ellipse cx="27" cy="22" rx="3" ry="3.5" fill="#fef08a" />
            <ellipse cx="37" cy="22" rx="3" ry="3.5" fill="#fef08a" />
            <circle cx="27" cy="22" r="1.4" fill="#0f172a" />
            <circle cx="37" cy="22" r="1.4" fill="#0f172a" />
            <path d="M22 17 L30 19" stroke="#450a0a" strokeWidth="2" strokeLinecap="round" />
            <path d="M42 17 L34 19" stroke="#450a0a" strokeWidth="2" strokeLinecap="round" />
            <path d="M25 29 Q32 34 39 29" stroke="#450a0a" strokeWidth="2" fill="none" strokeLinecap="round" />
            <polygon points="32,38 29,34 35,34" fill="#450a0a" />
          </svg>
        </button>
      )}

      {/* DEVIL DIALOGUE MODAL (Strictly directs to Level 10 Reward Road unlock) */}
      {showDevilModal && (
        <div
          data-testid="devil-unlock-modal"
          className="fixed inset-0 bg-black/65 flex items-center justify-center p-2 sm:p-4 z-40"
        >
          <div className="w-full max-w-md max-h-[92dvh] overflow-y-auto overscroll-contain rounded-2xl bg-[#1a0b0b] border-2 border-[#dc2626] p-4 sm:p-6 shadow-2xl flex flex-col items-center text-center gap-3 sm:gap-4 text-white">
            <svg width="88" height="88" viewBox="0 0 64 64" className="drop-shadow-lg">
              <path d="M18 18 Q10 4 23 11" fill="#fde047" stroke="#854d0e" strokeWidth="1.5" />
              <path d="M46 18 Q54 4 41 11" fill="#fde047" stroke="#854d0e" strokeWidth="1.5" />
              <circle cx="32" cy="32" r="20" fill="#ef4444" stroke="#7f1d1d" strokeWidth="2.5" />
              <ellipse cx="24" cy="28" rx="4" ry="4.5" fill="#fef08a" />
              <ellipse cx="40" cy="28" rx="4" ry="4.5" fill="#fef08a" />
              <circle cx="24" cy="28" r="1.8" fill="#0f172a" />
              <circle cx="40" cy="28" r="1.8" fill="#0f172a" />
              <path d="M18 21 L28 24" stroke="#450a0a" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M46 21 L36 24" stroke="#450a0a" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M22 39 Q32 46 42 39" stroke="#450a0a" strokeWidth="2.5" fill="none" strokeLinecap="round" />
              <polygon points="32,52 28,46 36,46" fill="#450a0a" />
            </svg>

            <h3 className="font-display font-extrabold text-xl text-[#fca5a5]">
              {lang === 'en' ? 'The Pier Devil' : 'El Diablo del Muelle'}
            </h3>
            <p className="text-sm text-[#fecaca]">
              {underworldUnlocked
                ? lang === 'en'
                  ? 'The Hell portal is open! Do you want to travel to the Underworld now?'
                  : '¡El portal del Infierno está abierto! ¿Quieres viajar al Inframundo ahora?'
                : levelProgress.level >= 10
                  ? lang === 'en'
                    ? 'You reached Level 10! Claim your Level 10 milestone in the Reward Road to unlock Hell.'
                    : '¡Has alcanzado el Nivel 10! Reclama la recompensa del Nivel 10 en el Camino de Recompensas para desbloquear el Infierno.'
                  : lang === 'en'
                    ? 'Hell can ONLY be unlocked by reaching Level 10 and claiming its Reward Road milestone.'
                    : 'El Infierno SOLO se desbloquea al alcanzar el Nivel 10 y reclamar su recompensa en el Camino de Recompensas.'}
            </p>

            <div className="w-full flex gap-3 mt-2">
              {underworldUnlocked ? (
                <button
                  type="button"
                  onClick={() => {
                    travelToWorld('underworld');
                    setShowDevilModal(false);
                  }}
                  className="flex-1 py-2.5 rounded-xl font-display font-extrabold text-sm bg-gradient-to-b from-[#ef4444] to-[#991b1b] hover:brightness-110 text-white transition-all cursor-pointer"
                >
                  {lang === 'en' ? 'Enter Hell' : 'Entrar al Infierno'}
                </button>
              ) : (
                <button
                  type="button"
                  data-testid="devil-open-reward-road-btn"
                  onClick={() => {
                    setShowDevilModal(false);
                    setActivePanel('rewards');
                  }}
                  className="flex-1 py-2.5 rounded-xl font-display font-extrabold text-sm bg-gradient-to-b from-[#ef4444] to-[#991b1b] hover:brightness-110 text-white border border-[#fb923c]/60 transition-all cursor-pointer"
                >
                  {levelProgress.level >= 10
                    ? lang === 'en'
                      ? 'Claim Level 10'
                      : 'Reclamar Nivel 10'
                    : lang === 'en'
                      ? 'View Level 10'
                      : 'Ver Nivel 10'}
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowDevilModal(false)}
                className="flex-1 py-2.5 rounded-xl bg-[#2d1a1a] hover:bg-[#3f2323] text-[#fecaca] font-display font-bold text-sm transition-colors cursor-pointer"
              >
                {lang === 'en' ? 'Close' : 'Cerrar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* HELL / UNDERWORLD UNLOCKED CELEBRATION ANIMATION (Triggered upon claiming Level 10) */}
      {showHellUnlockAnim && (
        <div
          data-testid="hell-unlock-animation-modal"
          onClick={() => setShowHellUnlockAnim(false)}
          className="fixed inset-0 z-[70] bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 animate-ui-backdrop"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-3xl bg-gradient-to-b from-[#450a0a] via-[#7f1d1d] to-[#1a0505] border-2 border-[#fb923c] p-5 sm:p-7 text-center text-white overflow-hidden animate-hell-unlock-burst animate-hell-ember-glow"
          >
            {/* Radial hellfire glow & shimmer */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_28%,rgba(251,146,60,0.42),transparent_65%)]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-transparent via-amber-300/20 to-transparent animate-mastery-shimmer"
            />

            <div className="relative z-10 flex flex-col items-center gap-3.5">
              {/* Animated Infernal Portal Crest */}
              <div className="relative w-28 h-28 flex items-center justify-center">
                <div className="absolute inset-0 rounded-full border-4 border-dashed border-[#fb923c]/85 animate-portal-spin" />
                <div className="absolute inset-2.5 rounded-full border-[3px] border-dotted border-[#fde047]/80 animate-portal-spin-reverse" />
                <div className="relative w-20 h-20 rounded-full bg-gradient-to-br from-[#dc2626] via-[#991b1b] to-[#450a0a] border-2 border-[#fef08a] shadow-[0_0_26px_rgba(249,115,22,0.85)] flex items-center justify-center">
                  <svg width="56" height="56" viewBox="0 0 64 64" aria-hidden="true">
                    <path d="M18 18 Q10 4 23 11" fill="#fde047" stroke="#854d0e" strokeWidth="1.5" />
                    <path d="M46 18 Q54 4 41 11" fill="#fde047" stroke="#854d0e" strokeWidth="1.5" />
                    <circle cx="32" cy="33" r="19" fill="#ef4444" stroke="#450a0a" strokeWidth="2.5" />
                    <ellipse cx="25" cy="29" rx="3.8" ry="4.2" fill="#fef08a" />
                    <ellipse cx="39" cy="29" rx="3.8" ry="4.2" fill="#fef08a" />
                    <circle cx="25" cy="29" r="1.6" fill="#0f172a" />
                    <circle cx="39" cy="29" r="1.6" fill="#0f172a" />
                    <path d="M19 22 L29 25" stroke="#450a0a" strokeWidth="2.5" strokeLinecap="round" />
                    <path d="M45 22 L35 25" stroke="#450a0a" strokeWidth="2.5" strokeLinecap="round" />
                    <path d="M23 40 Q32 46 41 40" stroke="#450a0a" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                  </svg>
                </div>
              </div>

              <span className="px-3 py-1 rounded-full bg-[#450a0a]/90 border border-[#fb923c] text-[#fde047] font-display font-extrabold text-[11px] uppercase tracking-widest shadow">
                🔥 {lang === 'en' ? 'LEVEL 10 MILESTONE' : 'HITO NIVEL 10'}
              </span>

              <h2 className="font-display font-black text-2xl sm:text-3xl tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-[#fef08a] via-[#fb923c] to-[#ef4444] drop-shadow">
                {lang === 'en' ? 'HELL UNLOCKED!' : '¡INFIERNO DESBLOQUEADO!'}
              </h2>

              <p className="text-xs sm:text-sm text-[#fecaca] font-medium leading-relaxed max-w-xs">
                {lang === 'en'
                  ? 'The abyssal portal is now open. Exclusive lava fish and the Underworld Market await you on the World Map!'
                  : 'El portal abisal se ha abierto. ¡Peces exclusivos de lava y el Mercado del Inframundo te esperan en el Mapa!'}
              </p>

              <div className="w-full flex flex-col sm:flex-row gap-2.5 mt-2">
                <button
                  type="button"
                  data-testid="hell-unlock-travel-btn"
                  onClick={() => {
                    sound.playClick();
                    setShowHellUnlockAnim(false);
                    setActivePanel('none');
                    travelToWorld('underworld');
                  }}
                  className="btn-arcade flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-b from-[#fbbf24] via-[#f97316] to-[#dc2626] border-2 border-[#fef08a] text-[#450a0a] font-display font-black text-sm shadow-[0_6px_20px_rgba(249,115,22,0.5)] cursor-pointer"
                >
                  🔥 {lang === 'en' ? 'Enter Hell Now' : 'Ir al Infierno'}
                </button>
                <button
                  type="button"
                  data-testid="hell-unlock-close-btn"
                  onClick={() => {
                    sound.playClick();
                    setShowHellUnlockAnim(false);
                  }}
                  className="py-2.5 px-4 rounded-xl bg-[#2d0a0a]/90 hover:bg-[#450a0a] border border-[#f87171]/60 text-[#fecaca] font-display font-bold text-sm transition-colors cursor-pointer"
                >
                  {lang === 'en' ? 'Continue' : 'Continuar'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FIRST-TIME UNDERWORLD & UNDERWORLD MARKET BRIEF GUIDES */}
      {activeUnderworldGuide && (() => {
        const guide = getUnderworldGuideContent(activeUnderworldGuide, lang);
        const isMarketGuide = guide.kind === 'underworld_market';
        return (
          <div
            data-testid={`underworld-guide-modal-${guide.kind}`}
            onClick={() => dismissUnderworldGuide(guide.kind)}
            className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 animate-ui-backdrop pointer-events-auto"
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="underworld-guide-title"
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md max-h-[92dvh] overflow-y-auto overscroll-contain rounded-2xl bg-gradient-to-b from-[#230907] via-[#170606] to-[#0d0404] border-2 border-[#f97316] shadow-[0_18px_55px_rgba(220,38,38,0.48)] text-white flex flex-col animate-ui-modal-in"
            >
              {/* Header */}
              <div className="px-4 sm:px-5 py-3.5 bg-gradient-to-r from-[#7f1d1d]/95 via-[#9a3412]/90 to-[#450a0a]/95 border-b border-[#fb923c]/35 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#f97316]/25 border border-[#fdba74]/50 text-[#fde047] font-display font-black text-[10px] uppercase tracking-wider">
                    <Flame className="w-3 h-3 shrink-0" />
                    <span>{guide.badge}</span>
                  </span>
                  <h3
                    id="underworld-guide-title"
                    className="font-display font-extrabold text-base sm:text-lg text-white mt-1 leading-tight"
                  >
                    {guide.headline}
                  </h3>
                </div>
                <button
                  type="button"
                  data-testid="close-underworld-guide-btn"
                  aria-label={lang === 'en' ? 'Close guide' : 'Cerrar guía'}
                  onClick={() => dismissUnderworldGuide(guide.kind)}
                  className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 border border-white/20 flex items-center justify-center text-white shrink-0 cursor-pointer touch-manipulation"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Body */}
              <div className="p-4 sm:p-5 flex flex-col gap-3">
                <p className="text-xs sm:text-sm text-amber-100/90 leading-snug">
                  {guide.summary}
                </p>

                <div className="flex flex-col gap-2">
                  {guide.points.map((pt, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl bg-[#2a0c09]/85 border border-[#f97316]/35 px-3 py-2.5 flex items-start gap-2.5"
                    >
                      <span
                        className="w-8 h-8 rounded-lg bg-[#450a0a] border border-[#fb923c]/45 flex items-center justify-center text-base shrink-0"
                        aria-hidden="true"
                      >
                        {pt.icon}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="font-display font-bold text-xs sm:text-[13px] text-[#fde047] leading-snug">
                          {pt.title}
                        </div>
                        <p className="text-[11px] sm:text-xs text-amber-100/80 leading-snug mt-0.5">
                          {pt.detail}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {!isMarketGuide && (
                  <p className="text-[11px] text-amber-200/75 text-center">
                    {lang === 'en'
                      ? 'Use the Market button above anytime to visit the Underworld stalls.'
                      : 'Usa el botón Mercado de arriba cuando quieras para ir a sus puestos.'}
                  </p>
                )}

                <button
                  type="button"
                  data-testid="dismiss-underworld-guide-btn"
                  onClick={() => dismissUnderworldGuide(guide.kind)}
                  className="btn-arcade btn-shine w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-gradient-to-b from-[#fb923c] via-[#ea580c] to-[#c2410c] hover:brightness-110 active:scale-[0.98] border border-[#fef08a] text-white font-display font-extrabold text-sm shadow-[0_6px_20px_rgba(234,88,12,0.4)] cursor-pointer touch-manipulation"
                >
                  {guide.buttonLabel}
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* WORLD TRAVEL TRANSITION ANIMATION OVERLAY */}
      {isTransitioningWorld && (
        <WorldTravelOverlay targetWorld={transitioningWorldName} lang={lang} />
      )}
      {/* ADMIN COMMAND CONSOLE MODAL */}
      {showAdminCommandModal && (
        <div
          data-testid="admin-command-modal"
          onClick={() => setShowAdminCommandModal(false)}
          className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 z-50 animate-ui-backdrop pointer-events-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[92dvh] overflow-y-auto overscroll-contain rounded-2xl bg-[#0f0404] border-2 border-[#dc2626] shadow-[0_0_50px_rgba(220,38,38,0.35)] flex flex-col text-white animate-ui-modal-in"
          >
            {/* Header */}
            <div className="px-4 py-3 bg-gradient-to-r from-[#2a0606] via-[#1a0505] to-[#2a0606] border-b border-[#dc2626]/40 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#991b1b] border border-[#f87171] flex items-center justify-center shadow-inner">
                  <Terminal className="w-4 h-4 text-[#fde047]" />
                </div>
                <div>
                  <h3 className="font-display font-extrabold text-sm sm:text-base text-white flex items-center gap-1.5">
                    <span>{t('adminConsole', lang)}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#ca8a04] text-[#1e1b4b] font-black uppercase">
                      Admin
                    </span>
                  </h3>
                  <p className="text-[10px] text-[#fca5a5] font-mono">
                    {lang === 'en' ? 'Luck Command · salva2012mc' : 'Comando de Suerte · salva2012mc'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                data-testid="close-admin-command-modal"
                onClick={() => setShowAdminCommandModal(false)}
                className="p-1.5 rounded-lg hover:bg-[#3b0a0a] text-[#fca5a5] hover:text-white transition-colors cursor-pointer"
                title={lang === 'en' ? 'Close (Esc)' : 'Cerrar (Esc)'}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-4 sm:p-5 flex flex-col gap-4 font-sans">
              {/* Current Luck Status Badge */}
              <div className="p-3 rounded-xl bg-[#1a0808] border border-[#ef4444]/30 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-2xl shrink-0">🍀</span>
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#fca5a5]">
                      {lang === 'en' ? 'Current fishing status' : 'Estado actual de pesca'}
                    </div>
                    <div className="text-sm font-display font-extrabold text-[#fde047] truncate">
                      {luckSecondsLeft > 0
                        ? lang === 'en'
                          ? `Luck x${activeLuckMultiplier} ACTIVE`
                          : `Suerte x${activeLuckMultiplier} ACTIVA`
                        : lang === 'en'
                          ? 'Normal Luck (x1)'
                          : 'Suerte Normal (x1)'}
                    </div>
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  {luckSecondsLeft > 0 ? (
                    <span className="px-2.5 py-1 rounded-lg bg-[#15803d] border border-[#22c55e] text-white text-xs font-mono font-bold shadow-sm">
                      ⏱ {formatLuckTimeRemaining(luckSecondsLeft)}
                    </span>
                  ) : (
                    <span className="text-xs font-semibold text-[#94a3b8]">
                      {lang === 'en' ? 'No multiplier' : 'Sin multiplicador'}
                    </span>
                  )}
                </div>
              </div>

              {/* Terminal Command Input Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!adminCommandInput.trim()) return;
                  const res = executeAdminLuckCommand(adminCommandInput);
                  if (res.success) {
                    setAdminCommandFeedback({
                      type: 'success',
                      text: res.message,
                    });
                  } else {
                    setAdminCommandFeedback({
                      type: 'error',
                      text: res.message,
                    });
                  }
                }}
                className="flex flex-col gap-2"
              >
                <label className="text-xs font-bold text-[#fecaca] flex items-center justify-between">
                  <span>{lang === 'en' ? 'Enter your command:' : 'Introduce tu comando:'}</span>
                  <span className="text-[10px] font-mono text-[#fde047]">
                    {lang === 'en'
                      ? 'Syntax: /luck <mult> <time>'
                      : 'Sintaxis: /suerte <mult> <tiempo>'}
                  </span>
                </label>

                <div className="flex items-center gap-2">
                  <div className="flex-1 flex items-center bg-[#070202] border-2 border-[#ef4444]/60 focus-within:border-[#fde047] rounded-xl px-3 py-2 shadow-inner transition-colors">
                    <span className="text-[#fde047] font-mono font-bold text-sm mr-2 select-none">
                      &gt;
                    </span>
                    <input
                      type="text"
                      data-testid="admin-command-input"
                      autoFocus
                      value={adminCommandInput}
                      onChange={(e) => {
                        setAdminCommandInput(e.target.value);
                        if (adminCommandFeedback) setAdminCommandFeedback(null);
                      }}
                      placeholder={lang === 'en' ? '/luck 50 1h' : '/suerte 50 1h'}
                      className="w-full bg-transparent text-white font-mono text-sm outline-none placeholder:text-[#52525b]"
                    />
                  </div>

                  <button
                    type="submit"
                    data-testid="admin-command-submit"
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#dc2626] to-[#991b1b] hover:from-[#ef4444] hover:to-[#b91c1c] text-white font-display font-extrabold text-xs shadow-md border border-[#f87171] transition-all cursor-pointer hover:-translate-y-0.5 active:translate-y-0.5 shrink-0"
                  >
                    {lang === 'en' ? 'Execute' : 'Ejecutar'}
                  </button>
                </div>
              </form>

              {/* Feedback Alert */}
              {adminCommandFeedback && (
                <div
                  data-testid="admin-command-feedback"
                  className={`p-3 rounded-xl text-xs font-mono border whitespace-pre-line leading-relaxed ${
                    adminCommandFeedback.type === 'success'
                      ? 'bg-[#052e16] border-[#22c55e] text-[#86efac]'
                      : 'bg-[#450a0a] border-[#ef4444] text-[#fca5a5]'
                  }`}
                >
                  {adminCommandFeedback.text}
                </div>
              )}

              {/* Quick Preset Buttons */}
              <div className="flex flex-col gap-1.5 pt-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#fca5a5]">
                  {lang === 'en'
                    ? 'Quick Commands (Click to run):'
                    : 'Comandos Rápidos (Haz clic para ejecutar):'}
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {(lang === 'en'
                    ? [
                        { cmd: '/luck 10 30m', desc: 'x10 for 30 mins' },
                        { cmd: '/luck 50 1h', desc: 'x50 for 1 hour' },
                        { cmd: '/luck 100 24h', desc: 'x100 for 24h' },
                        { cmd: '/luck 500 7d', desc: 'x500 for 7 days' },
                        { cmd: '/luck 1000 max', desc: 'x1000 Permanent' },
                        { cmd: '/luck reset', desc: 'Disable boost (x1)' },
                      ]
                    : [
                        { cmd: '/suerte 10 30m', desc: 'x10 durante 30 mins' },
                        { cmd: '/suerte 50 1h', desc: 'x50 durante 1 hora' },
                        { cmd: '/suerte 100 24h', desc: 'x100 durante 24h' },
                        { cmd: '/suerte 500 7d', desc: 'x500 durante 7 días' },
                        { cmd: '/suerte 1000 max', desc: 'x1000 Permanente' },
                        { cmd: '/suerte reset', desc: 'Desactivar boost (x1)' },
                      ]
                  ).map((item) => (
                    <button
                      key={item.cmd}
                      type="button"
                      onClick={() => {
                        setAdminCommandInput(item.cmd);
                        const res = executeAdminLuckCommand(item.cmd);
                        if (res.success) {
                          setAdminCommandFeedback({
                            type: 'success',
                            text: res.message,
                          });
                        } else {
                          setAdminCommandFeedback({
                            type: 'error',
                            text: res.message,
                          });
                        }
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-[#1a0808] hover:bg-[#2a0e0e] border border-[#ef4444]/40 hover:border-[#fde047] text-left transition-all cursor-pointer group"
                    >
                      <div className="font-mono text-xs font-bold text-[#fde047] group-hover:text-yellow-300">
                        {item.cmd}
                      </div>
                      <div className="text-[10px] text-[#fca5a5] font-sans truncate">
                        {item.desc}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Help & Guide */}
              <div className="p-3 rounded-xl bg-[#090303] border border-white/10 text-[11px] text-[#cbd5e1] flex flex-col gap-1.5 font-sans">
                <div className="font-bold text-[#fde047] flex items-center gap-1">
                  <span>ℹ️</span>
                  <span>
                    {lang === 'en' ? '/luck Command Guide' : 'Guía del comando /suerte'}
                  </span>
                </div>
                <ul className="list-disc list-inside space-y-0.5 text-[#94a3b8]">
                  <li>
                    <strong className="text-white">
                      {lang === 'en' ? 'Multiplier:' : 'Multiplicador:'}
                    </strong>{' '}
                    {lang === 'en'
                      ? 'Any number ≥ 1 (e.g. 5, 20, 100, 5000).'
                      : 'Cualquier número ≥ 1 (ej: 5, 20, 100, 5000).'}
                  </li>
                  <li>
                    <strong className="text-white">
                      {lang === 'en' ? 'Duration:' : 'Duración:'}
                    </strong>{' '}
                    {lang === 'en' ? (
                      <>
                        Seconds (<code className="text-[#fde047]">30s</code>), minutes (
                        <code className="text-[#fde047]">45m</code>), hours (
                        <code className="text-[#fde047]">2h</code>), days (
                        <code className="text-[#fde047]">7d</code>), or{' '}
                        <code className="text-[#fde047]">max</code> (infinite).
                      </>
                    ) : (
                      <>
                        Segundos (<code className="text-[#fde047]">30s</code>), minutos (
                        <code className="text-[#fde047]">45m</code>), horas (
                        <code className="text-[#fde047]">2h</code>), días (
                        <code className="text-[#fde047]">7d</code>) o{' '}
                        <code className="text-[#fde047]">max</code> (infinito).
                      </>
                    )}
                  </li>
                  <li>
                    <strong className="text-white">
                      {lang === 'en' ? 'Keyboard shortcut:' : 'Atajo de teclado:'}
                    </strong>{' '}
                    {lang === 'en' ? (
                      <>
                        Press{' '}
                        <kbd className="px-1 py-0.5 rounded bg-black/70 border border-white/20 font-mono text-white">
                          /
                        </kbd>{' '}
                        or{' '}
                        <kbd className="px-1 py-0.5 rounded bg-black/70 border border-white/20 font-mono text-white">
                          F2
                        </kbd>{' '}
                        to open this console anytime in-game.
                      </>
                    ) : (
                      <>
                        Presiona la tecla{' '}
                        <kbd className="px-1 py-0.5 rounded bg-black/70 border border-white/20 font-mono text-white">
                          /
                        </kbd>{' '}
                        o{' '}
                        <kbd className="px-1 py-0.5 rounded bg-black/70 border border-white/20 font-mono text-white">
                          F2
                        </kbd>{' '}
                        para abrir esta consola desde el juego.
                      </>
                    )}
                  </li>
                </ul>
              </div>
            </div>

            {/* Footer */}
            <div className="px-4 py-2.5 bg-[#140404] border-t border-[#dc2626]/30 flex items-center justify-between text-[11px] text-[#fca5a5]">
              <span className="font-mono text-[10px]">
                {lang === 'en' ? 'ESC to close' : 'ESC para cerrar'}
              </span>
              <button
                type="button"
                onClick={() => setShowAdminCommandModal(false)}
                className="px-3 py-1 rounded-lg bg-[#3b0a0a] hover:bg-[#5c0d0d] text-white text-xs font-bold cursor-pointer transition-colors"
              >
                {lang === 'en' ? 'Close' : 'Cerrar'}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* MARKET STALL MODAL: RODS & BAITS ("COMPRAR CAÑAS Y CEBOS") — 3 CAÑAS & 3 GUSANOS FUNCIONALES */}
      {marketStallModal === 'rods' && (() => {
        const currentRodStats = getEquippedRodStats(equippedCosmetics);
        const activeWormObj = equippedBaitId ? getWormBaitById(equippedBaitId) : null;
        const activeWormRemainingCasts = equippedBaitId
          ? getTotalBaitCastsAvailable(
              equippedBaitId,
              baitInventory,
              equippedBaitId,
              activeBaitCharges
            )
          : 0;

        const isUnderworldRodsShop = world === 'underworld';

        return (
          <div
            onClick={() => setMarketStallModal('none')}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 z-50 animate-ui-backdrop pointer-events-auto"
          >
            <div
              data-testid="market-stall-rods-modal"
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-xl max-h-[92dvh] rounded-2xl bg-[#0f172a] border-2 ${
                isUnderworldRodsShop
                  ? 'border-[#f97316] shadow-[0_0_40px_rgba(249,115,22,0.35)]'
                  : 'border-[#38bdf8] shadow-[0_0_40px_rgba(56,189,248,0.3)]'
              } flex flex-col overflow-hidden text-white animate-ui-modal-in`}
            >
              {/* Header */}
              <div
                className={`px-5 py-3.5 ${
                  isUnderworldRodsShop
                    ? 'bg-gradient-to-r from-[#7f1d1d] via-[#b91c1c] to-[#7c2d12]'
                    : 'bg-gradient-to-r from-[#0369a1] via-[#0284c7] to-[#0369a1]'
                } flex items-center justify-between gap-3 border-b border-white/20`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <h3 className="font-display font-extrabold text-base sm:text-lg text-white truncate">
                    {isUnderworldRodsShop
                      ? lang === 'en'
                        ? 'Buy Rods & Baits · Underworld'
                        : 'Comprar Cañas y Cebos · Inframundo'
                      : lang === 'en'
                        ? 'Buy Rods & Baits'
                        : 'Comprar Cañas y Cebos'}
                  </h3>
                  <span className="px-2.5 py-1 rounded-lg bg-[#fef3c7] border border-[#fcd34d] text-[#92400e] text-xs font-extrabold tabular-nums inline-flex items-center gap-1 shrink-0">
                    <CoinIcon size={13} />
                    <span>{formatNumber(coins, lang)}</span>
                  </span>
                </div>
                <button
                  type="button"
                  data-testid="close-rods-stall-btn"
                  onClick={() => setMarketStallModal('none')}
                  className="p-1.5 rounded-lg hover:bg-white/20 text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Active Loadout Summary Bar */}
              <div className="px-5 py-2 bg-[#0b1329] border-b border-white/10 flex items-center justify-between gap-2 flex-wrap text-[11px]">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2 py-0.5 rounded-md bg-[#1e293b] border border-[#38bdf8]/40 text-[#bae6fd] font-bold">
                    🎣{' '}
                    {currentRodStats.rodId === 'rod_og'
                      ? lang === 'en'
                        ? 'OG Rod (2s)'
                        : 'Caña OG (2s)'
                      : currentRodStats.rodId === 'rod_sapphire'
                        ? lang === 'en'
                          ? 'Sapphire Rod (4s · 3x Luck · 2x Coins)'
                          : 'Caña de Zafiro (4s · 3x Suerte · 2x Monedas)'
                        : currentRodStats.rodId === 'rod_magma'
                          ? lang === 'en'
                            ? 'Magma Rod (3s · 2.5x Luck · 1.8x Coins)'
                            : 'Caña de Magma (3s · 2,5x Suerte · 1,8x Monedas)'
                          : currentRodStats.rodId === 'rod_platinum'
                            ? lang === 'en'
                              ? 'Platinum Rod (3s · 3x Coins)'
                              : 'Caña de Platino (3s · 3x Monedas)'
                            : currentRodStats.rodId === 'rod_aluminum'
                              ? lang === 'en'
                                ? 'Aluminum Rod (3.5s · 2.2x Luck · 1.4x Coins)'
                                : 'Caña de Aluminio (3,5s · 2,2x Suerte · 1,4x Monedas)'
                              : currentRodStats.rodId === 'rod_pro'
                                ? lang === 'en'
                                  ? 'Professional Rod (3s · 2x Luck · 1.3x Coins)'
                                  : 'Caña Profesional (3s · 2x Suerte · 1,3x Monedas)'
                                : currentRodStats.rodId === 'rod_gold'
                                  ? lang === 'en'
                                    ? 'Gold Rod (3s · 1.5x Luck · Tension+)'
                                    : 'Caña de Oro (3s · 1,5x Suerte · Control+)'
                                  : currentRodStats.rodId === 'rod_carbon'
                                    ? lang === 'en'
                                      ? 'Carbon Rod (4s)'
                                      : 'Caña de Carbono (4s)'
                                    : lang === 'en'
                                      ? 'Base Rod (5s)'
                                      : 'Caña Base (5s)'}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-[#1e293b] border border-[#f59e0b]/40 text-[#fde68a] font-bold">
                    🪱{' '}
                    {activeWormObj && activeWormRemainingCasts > 0
                      ? `${lang === 'en' ? activeWormObj.nameEn : activeWormObj.nameEs} (${activeWormRemainingCasts} ${lang === 'en' ? 'casts' : 'tiradas'})`
                      : lang === 'en'
                        ? 'No worm equipped'
                        : 'Sin gusano equipado'}
                  </span>
                </div>
              </div>

              {/* Two Organized Tabs: Cañas & Cebos */}
              {(() => {
                const visiblePurchasableRodIds = (
                  [
                    'rod_carbon',
                    'rod_gold',
                    'rod_pro',
                    'rod_aluminum',
                    'rod_platinum',
                    'rod_magma',
                    'rod_sapphire',
                  ] as const
                ).filter((rId) => {
                  const rodItem = COSMETICS_CATALOG.find((c) => c.id === rId);
                  return rodItem ? isItemVisibleInWorldMarket(rodItem.worldOrigin, world) : false;
                });
                const visibleBaits = getBaitsForWorldMarket(world);

                return (
                  <>
                    <div className="px-5 pt-3 pb-2.5 bg-[#0b1329] border-b border-white/10 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        data-testid="stall-tab-rods"
                        onClick={() => {
                          sound.playClick();
                          setRodsShopNotice('');
                          setRodsStallTab('rods');
                        }}
                        className={`py-2 px-3 rounded-xl font-display font-extrabold text-xs uppercase tracking-wider transition-all cursor-pointer ${
                          rodsStallTab === 'rods'
                            ? isUnderworldRodsShop
                              ? 'bg-[#c2410c] text-white border border-[#fdba74] shadow-md'
                              : 'bg-[#0284c7] text-white border border-[#7dd3fc] shadow-md'
                            : 'bg-[#1e293b] text-slate-300 hover:bg-[#334155] border border-white/10'
                        }`}
                      >
                        {lang === 'en'
                          ? `Rods (${visiblePurchasableRodIds.length + 1})`
                          : `Cañas (${visiblePurchasableRodIds.length + 1})`}
                      </button>
                      <button
                        type="button"
                        data-testid="stall-tab-baits"
                        onClick={() => {
                          sound.playClick();
                          setRodsShopNotice('');
                          setRodsStallTab('baits');
                        }}
                        className={`py-2 px-3 rounded-xl font-display font-extrabold text-xs uppercase tracking-wider transition-all cursor-pointer ${
                          rodsStallTab === 'baits'
                            ? isUnderworldRodsShop
                              ? 'bg-[#c2410c] text-white border border-[#fdba74] shadow-md'
                              : 'bg-[#0284c7] text-white border border-[#7dd3fc] shadow-md'
                            : 'bg-[#1e293b] text-slate-300 hover:bg-[#334155] border border-white/10'
                        }`}
                      >
                        {lang === 'en'
                          ? `Baits / Worms (${visibleBaits.length})`
                          : `Cebos / Gusanos (${visibleBaits.length})`}
                      </button>
                    </div>

                    {rodsShopNotice && (
                      <div
                        data-testid="rods-shop-notice"
                        className="mx-5 mt-2.5 px-3 py-1.5 rounded-xl bg-[#064e3b] border border-[#34d399] text-[#d1fae5] text-xs font-extrabold flex items-center justify-between"
                      >
                        <span>{rodsShopNotice}</span>
                        <button
                          type="button"
                          onClick={() => setRodsShopNotice('')}
                          className="text-[11px] underline cursor-pointer"
                        >
                          OK
                        </button>
                      </div>
                    )}

                    {/* Content Body */}
                    <div className="p-4 sm:p-5 overflow-y-auto flex-1 flex flex-col gap-3">
                      {rodsStallTab === 'rods' ? (
                        <>
                          {visiblePurchasableRodIds.map((rodId) => {
                            const item = COSMETICS_CATALOG.find((c) => c.id === rodId);
                            if (!item) return null;
                            const owned = ownedCosmetics.includes(rodId);
                            const equipped = equippedCosmetics.includes(rodId);
                            const canAfford = coins >= item.price;
                            const isGold = rodId === 'rod_gold';
                            const isPro = rodId === 'rod_pro';
                            const isPlatinum = rodId === 'rod_platinum';
                            const isAluminum = rodId === 'rod_aluminum';
                            const isMagma = rodId === 'rod_magma';
                            const isSapphire = rodId === 'rod_sapphire';
                            const isUnderworldExclusive = item.worldOrigin === 'underworld';
                            const waitSecs = item.waitSeconds ?? (rodId === 'rod_carbon' ? 4 : 3);
                            const luckMult = item.luckMultiplier ?? 1;
                            const coinMult = item.coinMultiplier ?? 1;

                            return (
                              <div
                                key={rodId}
                                data-testid={`stall-rod-card-${rodId}`}
                                className={`p-3 sm:p-3.5 rounded-xl border-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 transition-all ${
                                  equipped
                                    ? 'bg-gradient-to-r from-[#0c4a6e]/75 via-[#0f172a] to-[#0c4a6e]/65 border-[#38bdf8] shadow-[0_0_20px_rgba(56,189,248,0.3)]'
                                    : isSapphire
                                      ? 'bg-gradient-to-r from-[#091534] via-[#172554]/90 to-[#0c4a6e]/80 border-[#38bdf8] shadow-[0_0_18px_rgba(56,189,248,0.28)]'
                                      : isMagma
                                        ? 'bg-gradient-to-r from-[#2b0909] via-[#450a0a]/90 to-[#1c1917] border-[#f97316]/85 shadow-[0_0_16px_rgba(249,115,22,0.24)]'
                                        : isPlatinum
                                          ? 'bg-gradient-to-r from-[#1e293b] via-[#0f172a] to-[#1e3a5f] border-[#e2e8f0]/80 shadow-[0_0_16px_rgba(226,232,240,0.2)]'
                                          : isPro
                                            ? 'bg-gradient-to-r from-[#06281e] via-[#0f172a] to-[#064e3b]/70 border-[#34d399]/75'
                                            : isGold
                                              ? 'bg-gradient-to-r from-[#271704] via-[#451a03]/85 to-[#1c1917] border-[#facc15]/80 shadow-[0_0_16px_rgba(250,204,21,0.18)]'
                                              : 'bg-gradient-to-r from-[#091526] via-[#0f172a] to-[#1e293b] border-[#38bdf8]/45'
                                }`}
                              >
                                <div className="flex items-center gap-3.5 min-w-0">
                                  <CosmeticItemDrawing itemId={rodId} size={62} />
                                  <div className="min-w-0 flex flex-col gap-1">
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <span
                                        className={`font-display font-extrabold text-sm sm:text-base ${
                                          isGold
                                            ? 'text-[#fde047]'
                                            : isSapphire
                                              ? 'text-[#7dd3fc]'
                                              : isMagma
                                                ? 'text-[#fb923c]'
                                                : isPlatinum
                                                  ? 'text-[#f8fafc]'
                                                  : isPro
                                                    ? 'text-[#6ee7b7]'
                                                    : 'text-[#e0f2fe]'
                                        }`}
                                      >
                                        {getCosmeticName(rodId, lang, item.name)}
                                      </span>
                                      {isUnderworldExclusive && (
                                        <span className="px-1.5 py-0.5 rounded bg-[#7c2d12]/70 border border-[#fb923c]/70 text-[#fed7aa] text-[9px] font-black uppercase">
                                          {lang === 'en' ? 'Underworld' : 'Inframundo'}
                                        </span>
                                      )}
                                      {isAluminum && !isUnderworldExclusive && (
                                        <span className="px-1.5 py-0.5 rounded bg-slate-700/60 border border-slate-400/60 text-slate-200 text-[9px] font-black uppercase">
                                          {lang === 'en' ? 'Alloy' : 'Aleación'}
                                        </span>
                                      )}
                                      {equipped && (
                                        <span className="px-1.5 py-0.5 rounded bg-[#0284c7] text-white text-[9px] font-black uppercase">
                                          {lang === 'en' ? 'Equipped' : 'Equipada'}
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-[11px] text-slate-300 leading-snug">
                                      {getCosmeticDescription(rodId, lang, item.description)}
                                    </p>
                                    <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                                      <span className="px-2 py-0.5 rounded-md bg-[#0f172a] border border-[#38bdf8]/50 text-[#7dd3fc] text-[10px] font-extrabold">
                                        ⏱️ {lang === 'en' ? `Wait: ${waitSecs}s` : `Espera: ${waitSecs}s`}
                                      </span>
                                      {luckMult > 1 && (
                                        <span className="px-2 py-0.5 rounded-md bg-[#052e16] border border-[#4ade80]/60 text-[#86efac] text-[10px] font-extrabold">
                                          🍀 {luckMult}x {lang === 'en' ? 'Luck' : 'Suerte'}
                                        </span>
                                      )}
                                      {coinMult > 1 && (
                                        <span className="px-2 py-0.5 rounded-md bg-[#451a03] border border-[#fbbf24]/60 text-[#fde047] text-[10px] font-extrabold">
                                          🪙 {coinMult}x {lang === 'en' ? 'Coins' : 'Monedas'}
                                        </span>
                                      )}
                                      {rodId !== 'rod_carbon' && (
                                        <span className="px-2 py-0.5 rounded-md bg-[#1e1b4b] border border-[#818cf8]/60 text-[#c7d2fe] text-[10px] font-extrabold">
                                          🛡️ {lang === 'en' ? 'Tension Control+' : 'Control Tensión+'}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  data-testid={`stall-rod-btn-${rodId}`}
                                  disabled={!owned && !canAfford}
                                  onClick={() => handleBuyOrToggleCosmetic(rodId, item.price)}
                                  className={`px-3.5 py-2 rounded-xl font-display font-extrabold text-xs whitespace-nowrap shrink-0 cursor-pointer tabular-nums transition-transform active:scale-95 ${
                                    equipped
                                      ? 'bg-[#0284c7] hover:bg-[#0369a1] text-white border border-[#7dd3fc]'
                                      : owned
                                        ? 'bg-[#7e22ce] hover:bg-[#6b21a8] text-white'
                                        : canAfford
                                          ? 'bg-gradient-to-b from-[#fde047] to-[#f59e0b] hover:brightness-105 text-[#1e1b4b]'
                                          : 'bg-white/10 text-slate-400 cursor-not-allowed'
                                  }`}
                                >
                                  {equipped ? (
                                    lang === 'en' ? 'Equipped' : 'Puesta'
                                  ) : owned ? (
                                    lang === 'en' ? 'Equip' : 'Equipar'
                                  ) : (
                                    <span className="inline-flex items-center gap-1">
                                      <CoinIcon size={12} />
                                      <span>{formatNumber(item.price, lang)}</span>
                                    </span>
                                  )}
                                </button>
                              </div>
                            );
                          })}

                          {/* CAÑA OG (Ventana extendida de 20 días para reclamar y equipar) */}
                          {(() => {
                            const ogOwned = ownedCosmetics.includes('rod_og') || hasOgTitle;
                            const ogEquipped = equippedCosmetics.includes('rod_og');
                            return (
                              <div
                                data-testid="stall-rod-card-rod_og"
                                className={`p-3 sm:p-3.5 rounded-xl border-2 flex flex-col gap-2 transition-all ${
                                  ogEquipped
                                    ? 'bg-[#431407]/80 border-[#fb923c] shadow-[0_0_20px_rgba(249,115,22,0.35)]'
                                    : !ogOfferActive && !ogOwned
                                      ? 'bg-gradient-to-r from-[#1c1917] via-[#27272a] to-[#0f172a] border-[#78350f]/60 opacity-90'
                                      : 'bg-gradient-to-r from-[#271004] via-[#431407] to-[#1e293b] border-[#f97316]'
                                }`}
                              >
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
                                  <div className="flex items-center gap-3 sm:gap-3.5 min-w-0">
                                    <CosmeticItemDrawing itemId="rod_og" size={62} />
                                    <div className="min-w-0 flex flex-col gap-1">
                                      <div className="flex items-center gap-1.5 flex-wrap">
                                        <span className="font-display font-extrabold text-sm sm:text-base text-[#fed7aa]">
                                          {lang === 'en' ? 'OG Rod' : 'Caña OG'}
                                        </span>
                                        <span className="px-1.5 py-0.5 rounded bg-gradient-to-r from-[#f97316] to-[#ea580c] text-white text-[9px] font-black uppercase">
                                          {lang === 'en' ? '20-Day Event' : 'Evento 20 Días'}
                                        </span>
                                        {ogEquipped && (
                                          <span className="px-1.5 py-0.5 rounded bg-[#0284c7] text-white text-[9px] font-black uppercase">
                                            {lang === 'en' ? 'Equipped' : 'Equipada'}
                                          </span>
                                        )}
                                      </div>
                                      <p className="text-[11px] text-[#ffedd5]/90 leading-snug">
                                        {lang === 'en'
                                          ? 'Commemorative founder rod available to claim during the 20-day window. Ultra-fast 2s bite wait.'
                                          : 'Caña conmemorativa disponible para reclamar durante el periodo de 20 días. Tiempo de pesca de 2s.'}
                                      </p>
                                      <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                                        <span className="px-2 py-0.5 rounded-md bg-[#0f172a] border border-[#fb923c]/60 text-[#fdba74] text-[10px] font-extrabold">
                                          ⏱️ {lang === 'en' ? 'Wait: 2s' : 'Espera: 2s'}
                                        </span>
                                        {ogOfferActive ? (
                                          <span
                                            data-testid="og-offer-countdown"
                                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#7c2d12] border border-[#fb923c] text-[10px] font-extrabold text-[#ffedd5]"
                                          >
                                            <Clock className="w-3 h-3 shrink-0" />
                                            <span>
                                              {lang === 'en'
                                                ? `20-day window · ${formatOgOfferRemaining(ogOfferNowMs, lang)} left`
                                                : `Ventana 20 días · Quedan ${formatOgOfferRemaining(ogOfferNowMs, lang)}`}
                                            </span>
                                          </span>
                                        ) : (
                                          <span
                                            data-testid="og-offer-expired-badge"
                                            className="px-2 py-0.5 rounded-md bg-red-950/75 border border-red-400/50 text-[10px] font-extrabold text-red-200"
                                          >
                                            {lang === 'en'
                                              ? 'Offer expired · Unavailable'
                                              : 'Oferta expirada · No disponible'}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  </div>

                                  {ogOwned ? (
                                    <button
                                      type="button"
                                      data-testid="stall-rod-btn-rod_og"
                                      onClick={() => handleBuyOrToggleCosmetic('rod_og', 0)}
                                      className={`px-3.5 py-2 rounded-xl font-display font-extrabold text-xs whitespace-nowrap shrink-0 cursor-pointer transition-transform active:scale-95 w-full sm:w-auto ${
                                        ogEquipped
                                          ? 'bg-[#0284c7] hover:bg-[#0369a1] text-white border border-[#7dd3fc]'
                                          : 'bg-[#ea580c] hover:bg-[#c2410c] text-white'
                                      }`}
                                    >
                                      {ogEquipped
                                        ? lang === 'en'
                                          ? 'Equipped'
                                          : 'Puesta'
                                        : lang === 'en'
                                          ? 'Equip'
                                          : 'Equipar'}
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      data-testid="stall-rod-btn-rod_og"
                                      disabled={!ogOfferActive || ogClaimLoading}
                                      aria-disabled={!ogOfferActive || ogClaimLoading}
                                      onClick={handleClaimOgRod}
                                      className={`px-3.5 py-2 rounded-xl font-display font-extrabold text-xs whitespace-nowrap shrink-0 w-full sm:w-auto ${
                                        !ogOfferActive
                                          ? 'bg-slate-800 border border-slate-600 text-slate-400 cursor-not-allowed opacity-70'
                                          : 'bg-gradient-to-b from-[#f97316] to-[#ea580c] hover:brightness-110 disabled:opacity-45 text-white cursor-pointer'
                                      }`}
                                    >
                                      {ogClaimLoading
                                        ? lang === 'en'
                                          ? 'Claiming...'
                                          : 'Reclamando...'
                                        : ogOfferActive
                                          ? lang === 'en'
                                            ? 'Claim Free'
                                            : 'Reclamar Gratis'
                                          : lang === 'en'
                                            ? 'Expired · Unavailable'
                                            : 'Expirada · No disponible'}
                                    </button>
                                  )}
                                </div>
                                {ogClaimError && (
                                  <p className="text-[11px] font-bold text-[#fca5a5]">{ogClaimError}</p>
                                )}
                              </div>
                            );
                          })()}
                        </>
                      ) : (
                        /* TAB CEBOS / GUSANOS: FILTRADOS POR MUNDO (TIERRA VS INFRAMUNDO) */
                        <div className="flex flex-col gap-3">
                          {(() => {
                            const totalBaits = Object.values(baitInventory).reduce((acc, v) => acc + (typeof v === 'number' ? v : 0), 0) + activeBaitCharges;
                            if (totalBaits === 0) {
                              return (
                                <div className="p-3 rounded-xl bg-gradient-to-r from-amber-950/80 via-orange-950/80 to-amber-950/80 border-2 border-amber-400/70 flex items-center justify-between gap-3 shadow-lg">
                                  <div className="flex items-center gap-2.5">
                                    <span className="text-2xl">🪱</span>
                                    <div className="text-left">
                                      <p className="font-display font-extrabold text-xs text-amber-200">
                                        {lang === 'en' ? 'Out of baits! Need free bait?' : '¡Sin cebos! ¿Quieres cebo gratis?'}
                                      </p>
                                      <p className="text-[11px] text-amber-100/80">
                                        {lang === 'en' ? 'Watch an ad to get +1 Free Bait instantly.' : 'Mira un anuncio para obtener +1 Cebo gratis al instante.'}
                                      </p>
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      await adManager.showRewarded('free_bait', () => {
                                        setBaitInventory((prev) => ({
                                          ...prev,
                                          worm_harbor: (prev.worm_harbor ?? 0) + 1,
                                        }));
                                        baitInventoryRef.current = {
                                          ...baitInventoryRef.current,
                                          worm_harbor: (baitInventoryRef.current.worm_harbor ?? 0) + 1,
                                        };
                                        sound.playCelebration();
                                      });
                                    }}
                                    className="btn-arcade btn-shine px-3.5 py-2 rounded-xl bg-gradient-to-b from-[#3b82f6] to-[#1d4ed8] text-white font-display font-extrabold text-xs shadow-md border border-[#93c5fd] shrink-0 cursor-pointer"
                                  >
                                    📺 {lang === 'en' ? 'Free Bait (+1)' : 'Cebo Gratis (+1)'}
                                  </button>
                                </div>
                              );
                            }
                            return null;
                          })()}
                          {visibleBaits.map((worm) => {
                            const ownedCount = baitInventory[worm.id] ?? 0;
                            const isEquipped = equippedBaitId === worm.id;
                            const totalCastsAvailable = getTotalBaitCastsAvailable(
                              worm.id,
                              baitInventory,
                              equippedBaitId,
                              activeBaitCharges
                            );
                            const isOutOfStock = totalCastsAvailable <= 0;
                            const isKorean = worm.id === 'worm_korean';
                            const isLuck5 = worm.id === 'worm_luck5';
                            const isUnderworldBait = worm.worldOrigin === 'underworld';
                            const quantities =
                              worm.id === 'worm_harbor' || worm.id === 'worm_coal' ? [1, 5, 10] : [1, 5];

                            return (
                              <div
                                key={worm.id}
                                data-testid={`stall-worm-card-${worm.id}`}
                                data-out-of-stock={isOutOfStock ? 'true' : 'false'}
                                className={`p-3.5 rounded-xl border-2 flex flex-col gap-2.5 transition-all ${
                                  isEquipped && !isOutOfStock
                                    ? 'bg-[#0c4a6e]/55 border-[#38bdf8] shadow-[0_0_18px_rgba(56,189,248,0.22)]'
                                    : isOutOfStock
                                      ? 'bg-[#1e293b]/55 border-slate-600/60'
                                      : worm.id === 'worm_obsidian'
                                        ? 'bg-gradient-to-r from-[#1e1b4b] via-[#2e1065]/80 to-[#0f172a] border-[#c084fc]/65'
                                        : isUnderworldBait
                                          ? 'bg-gradient-to-r from-[#2b0909] via-[#431407]/85 to-[#1c1917] border-[#fb923c]/65'
                                          : isKorean
                                            ? 'bg-gradient-to-r from-[#1c1917] via-[#292524] to-[#451a03]/55 border-[#f59e0b]/60'
                                            : isLuck5
                                              ? 'bg-gradient-to-r from-[#042f2e]/85 via-[#0f172a] to-[#1e1b4b]/85 border-[#2dd4bf]/60'
                                              : 'bg-[#1e293b]/85 border-white/15'
                                }`}
                              >
                                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5 sm:gap-3">
                                  <div className="flex items-center gap-3 min-w-0">
                                    <WormBaitIllustrationSvg baitId={worm.id} size={54} />
                                    <div className="min-w-0 flex flex-col gap-1">
                                      <div className="flex items-center gap-2 flex-wrap">
                                        <span
                                          className={`font-display font-extrabold text-sm ${
                                            isKorean
                                              ? 'text-[#fde047]'
                                              : isLuck5
                                                ? 'text-[#5eead4]'
                                                : worm.id === 'worm_obsidian'
                                                  ? 'text-[#e9d5ff]'
                                                  : isUnderworldBait
                                                    ? 'text-[#fdba74]'
                                                    : 'text-white'
                                          }`}
                                        >
                                          {lang === 'en' ? worm.nameEn : worm.nameEs}
                                        </span>
                                        {isUnderworldBait && (
                                          <span className="px-1.5 py-0.5 rounded bg-[#7c2d12]/70 border border-[#fb923c]/70 text-[#fed7aa] text-[9px] font-black uppercase">
                                            {lang === 'en' ? 'Underworld' : 'Inframundo'}
                                          </span>
                                        )}
                                  <span
                                    data-testid={`worm-owned-count-${worm.id}`}
                                    className={`px-2 py-0.5 rounded-md border text-[10px] font-extrabold tabular-nums ${
                                      isOutOfStock
                                        ? 'bg-red-950/70 border-red-400/50 text-red-200'
                                        : 'bg-black/35 border-white/15 text-[#fef08a]'
                                    }`}
                                  >
                                    {lang === 'en'
                                      ? `Owned: ${ownedCount}`
                                      : `Tienes: ${ownedCount}`}
                                  </span>
                                  {isOutOfStock ? (
                                    <span
                                      data-testid={`worm-empty-badge-${worm.id}`}
                                      className="px-2 py-0.5 rounded-md bg-slate-800 border border-slate-500/70 text-slate-300 text-[10px] font-extrabold uppercase tracking-wide"
                                    >
                                      {lang === 'en' ? 'Out of stock · 0' : 'Sin stock · 0'}
                                    </span>
                                  ) : ownedCount === 0 && isEquipped && activeBaitCharges > 0 ? (
                                    <span className="px-2 py-0.5 rounded-md bg-amber-950/75 border border-amber-400/55 text-amber-200 text-[10px] font-extrabold tabular-nums">
                                      {lang === 'en'
                                        ? `Active · ${activeBaitCharges} casts`
                                        : `En uso · ${activeBaitCharges} tir.`}
                                    </span>
                                  ) : null}
                                </div>
                                <p className="text-[11px] text-slate-300 leading-snug">
                                  {lang === 'en' ? worm.descriptionEn : worm.descriptionEs}
                                </p>
                                <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                                  <span className="px-2 py-0.5 rounded-md bg-[#052e16] border border-[#4ade80]/60 text-[#86efac] text-[10px] font-extrabold">
                                    🍀 {worm.luckMultiplier}x {lang === 'en' ? 'Luck' : 'Suerte'}
                                  </span>
                                  {worm.speedMultiplier > 1 && (
                                    <span className="px-2 py-0.5 rounded-md bg-[#451a03] border border-[#fbbf24]/60 text-[#fde047] text-[10px] font-extrabold">
                                      ⚡ {worm.speedMultiplier}x {lang === 'en' ? 'Speed' : 'Velocidad'}
                                    </span>
                                  )}
                                  <span className="px-2 py-0.5 rounded-md bg-[#0f172a] border border-[#38bdf8]/50 text-[#bae6fd] text-[10px] font-extrabold">
                                    🎯 {worm.castsPerUnit}{' '}
                                    {worm.castsPerUnit === 1
                                      ? lang === 'en'
                                        ? 'cast / unit'
                                        : 'tirada / ud.'
                                      : lang === 'en'
                                        ? 'casts / unit'
                                        : 'tiradas / ud.'}
                                  </span>
                                  <span className="px-2 py-0.5 rounded-md bg-[#1e1b4b] border border-[#a5b4fc]/40 text-[#e0e7ff] text-[10px] font-extrabold">
                                    🪱 {lang === 'en' ? 'Replaces bobber on line' : 'Visible en el sedal'}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <button
                              type="button"
                              data-testid={`equip-worm-btn-${worm.id}`}
                              disabled={!isEquipped && isOutOfStock}
                              aria-disabled={!isEquipped && isOutOfStock}
                              onClick={() => handleToggleEquipWormBait(worm.id)}
                              className={`px-3 py-1.5 rounded-xl font-display font-extrabold text-xs whitespace-nowrap shrink-0 transition-transform ${
                                isEquipped && !isOutOfStock
                                  ? 'bg-[#0284c7] hover:bg-[#0369a1] text-white border border-[#7dd3fc] cursor-pointer active:scale-95'
                                  : !isOutOfStock
                                    ? 'bg-[#16a34a] hover:bg-[#15803d] text-white cursor-pointer active:scale-95'
                                    : 'bg-slate-800 border border-slate-600 text-slate-400 cursor-not-allowed opacity-75'
                              }`}
                            >
                              {isEquipped && !isOutOfStock
                                ? lang === 'en'
                                  ? 'Equipped'
                                  : 'Equipado'
                                : isOutOfStock
                                  ? lang === 'en'
                                    ? 'Out of stock'
                                    : 'Sin stock'
                                  : lang === 'en'
                                    ? 'Equip'
                                    : 'Equipar'}
                            </button>
                          </div>

                          {/* Buy Quantity Row */}
                          <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2 flex-wrap">
                            <span className="text-[11px] font-bold text-slate-300 tabular-nums">
                              {lang === 'en'
                                ? `Unit price: ${worm.price} coins · Available casts: ${totalCastsAvailable}`
                                : `Precio: ${worm.price} monedas c/u · Tiradas disponibles: ${totalCastsAvailable}`}
                            </span>
                            <div className="flex items-center gap-1.5">
                              {quantities.map((qty) => {
                                const cost = worm.price * qty;
                                const canBuy = coins >= cost;
                                return (
                                  <button
                                    key={qty}
                                    type="button"
                                    data-testid={`buy-worm-${worm.id}-x${qty}`}
                                    disabled={!canBuy}
                                    onClick={() => handleBuyWormBait(worm.id, qty)}
                                    className={`px-2.5 py-1.5 rounded-lg font-display font-extrabold text-xs inline-flex items-center gap-1 tabular-nums cursor-pointer transition-transform active:scale-95 ${
                                      canBuy
                                        ? 'bg-gradient-to-b from-[#fde047] to-[#f59e0b] hover:brightness-105 text-[#1e1b4b]'
                                        : 'bg-white/10 text-slate-400 cursor-not-allowed'
                                    }`}
                                  >
                                    <span>+{qty}</span>
                                    <span className="opacity-75">·</span>
                                    <CoinIcon size={11} />
                                    <span>{formatNumber(cost, lang)}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
                  </>
                );
              })()}

              <div className="px-5 py-3 bg-[#0b1329] border-t border-white/10 flex items-center justify-between text-[11px] text-slate-300">
                <span>
                  {lang === 'en'
                    ? 'Effects apply automatically on your next cast'
                    : 'Los efectos se aplican automáticamente en tu siguiente tirada'}
                </span>
                <button
                  type="button"
                  onClick={() => setMarketStallModal('none')}
                  className="px-4 py-1.5 rounded-xl bg-white/10 hover:bg-white/25 text-white font-bold text-xs cursor-pointer"
                >
                  {lang === 'en' ? 'Close' : 'Cerrar'}
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* MARKET STALL MODAL: 1V1 ARENA ("ZONA 1V1") - COMING SOON */}
      {marketStallModal === 'pvp' && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 z-50 animate-ui-backdrop pointer-events-auto">
          <div
            data-testid="market-stall-pvp-modal"
            className="w-full max-w-md max-h-[92dvh] overflow-y-auto overscroll-contain rounded-2xl bg-[#0f172a] border-2 border-[#f97316] shadow-[0_0_40px_rgba(249,115,22,0.3)] flex flex-col text-white animate-ui-modal-in"
          >
            <div className="px-5 py-4 bg-gradient-to-r from-[#9a3412] to-[#ea580c] flex items-center justify-between border-b border-white/20">
              <div className="flex items-center gap-2">
                <h3 className="font-display font-extrabold text-lg text-white">
                  {lang === 'en' ? '1v1 Fishing Zone' : 'Zona de Duelo 1v1'}
                </h3>
                <span className="px-2 py-0.5 rounded-md bg-[#fde047] text-[#0f172a] font-display font-black text-[10px] uppercase tracking-wider">
                  {lang === 'en' ? 'Coming Soon' : 'Próximamente'}
                </span>
              </div>
              <button
                type="button"
                data-testid="close-pvp-stall-btn"
                onClick={() => setMarketStallModal('none')}
                className="p-1.5 rounded-lg hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 flex flex-col gap-4 text-center">
              <div className="py-3 px-4 rounded-xl bg-[#1e293b] border border-[#f97316]/40 flex flex-col items-center gap-1.5">
                <span className="px-3 py-1 rounded-lg bg-[#f97316]/20 border border-[#f97316] text-[#fde047] font-display font-extrabold text-xs uppercase tracking-wider">
                  {lang === 'en' ? 'Mode in Preparation · Coming Soon' : 'Modo en Preparación · Próximamente'}
                </span>
                <h4 className="font-display font-bold text-base text-white mt-1">
                  {lang === 'en' ? 'Competitive 1v1 Fishing Duels' : 'Duelos Competitivos de Pesca 1v1'}
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {lang === 'en'
                    ? 'Soon you will be able to challenge other anglers in real-time catch weight & speed duels inside the 1v1 Tent.'
                    : 'Muy pronto podrás desafiar a otros pescadores en duelos de velocidad y peso total de captura dentro de la carpa 1v1.'}
                </p>
              </div>
            </div>
            <div className="px-5 py-3 bg-[#0b1329] border-t border-white/10 flex justify-end">
              <button
                type="button"
                onClick={() => setMarketStallModal('none')}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/25 text-white font-bold text-xs cursor-pointer"
              >
                {lang === 'en' ? 'Close' : 'Cerrar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SEPARATE DEDICATED FURNITURE & DECOR SHOP MODAL ("TIENDA DE MUEBLES") */}
      {marketStallModal === 'furniture' && (
        <div
          onClick={() => setMarketStallModal('none')}
          className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 z-50 animate-ui-backdrop pointer-events-auto"
        >
          <div
            data-testid="furniture-shop-modal"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl max-h-[92dvh] rounded-2xl bg-[#f8fafc] border-2 border-[#b45309] shadow-[0_0_50px_rgba(180,83,9,0.45)] flex flex-col overflow-hidden animate-ui-modal-in"
          >
            {/* Header */}
            <div className="shrink-0 px-5 py-3.5 bg-gradient-to-r from-[#2c190e] via-[#4a2b17] to-[#2c190e] border-b-2 border-amber-500/60 flex items-center justify-between gap-3 text-white">
              <div className="flex items-center gap-3 min-w-0 flex-wrap">
                <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/60 flex items-center justify-center shrink-0">
                  <Home className="w-5 h-5 text-amber-300" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display font-extrabold text-base sm:text-lg text-amber-200 truncate">
                    {lang === 'en'
                      ? 'Furniture & Cabin Decor Shop'
                      : 'Tienda de Muebles y Decoración'}
                  </h3>
                  <p className="text-[11px] text-amber-100/80 truncate">
                    {lang === 'en'
                      ? 'Beds, tables, rugs, paintings, RGB Gamer PCs & Polystation 5'
                      : 'Camas, mesas, alfombras, cuadros, PC Gamer RGB y Polystation 5'}
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-[#fef3c7] border border-[#fcd34d] text-[#92400e] text-xs font-extrabold tabular-nums inline-flex items-center gap-1 shrink-0">
                  <CoinIcon size={13} />
                  <span>{formatNumber(coins, lang)}</span>
                </span>
              </div>
              <button
                type="button"
                data-testid="close-furniture-shop-btn"
                onClick={() => setMarketStallModal('none')}
                className="p-1.5 rounded-lg hover:bg-white/20 text-amber-100 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-5 flex flex-col gap-4">
              {/* Go Decorate / Return to Cabin Banner */}
              <div className="p-3 rounded-xl bg-gradient-to-r from-[#3e2414] via-[#54311b] to-[#3e2414] border border-amber-500/50 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <p className="text-xs text-amber-100/90 leading-snug">
                  {lang === 'en'
                    ? 'Buy any furniture here and freely drag, place, or rotate it anywhere inside your Forest Cabin.'
                    : 'Compra muebles aquí y colócalos, arrástralos o rótalos libremente dentro de tu Cabaña del Bosque.'}
                </p>
                {cabinUnlocked ? (
                  <button
                    type="button"
                    data-testid="shop-go-decorate-cabin-btn"
                    onClick={() => {
                      sound.playClick();
                      setMarketStallModal('none');
                      setActivePanel('none');
                      setCabinVisitTarget(null);
                      setIsInsideCabin3D(true);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-gradient-to-b from-amber-400 to-amber-600 hover:from-amber-300 hover:to-amber-500 text-amber-950 font-display font-black text-xs whitespace-nowrap shrink-0 cursor-pointer shadow-md"
                  >
                    🏡{' '}
                    {isInsideCabin3D
                      ? lang === 'en'
                        ? 'Back to Decorating'
                        : 'Volver a Decorar'
                      : lang === 'en'
                        ? 'Go to Forest Cabin'
                        : 'Ir a Decorar Cabaña'}
                  </button>
                ) : (
                  <span className="px-2.5 py-1.5 rounded-lg bg-black/35 border border-amber-400/35 text-[11px] font-bold text-amber-200/90 shrink-0">
                    🔒{' '}
                    {lang === 'en'
                      ? 'Cabin unlocks after visiting Underworld'
                      : 'La cabaña se desbloquea tras viajar al Inframundo'}
                  </span>
                )}
              </div>

              {/* Category Filter Buttons */}
              <div className="flex items-center gap-1.5 flex-wrap">
                {(
                  [
                    { id: 'all', label: lang === 'en' ? 'All Items (14)' : 'Todos (14)' },
                    { id: 'furniture', label: lang === 'en' ? 'Beds & Furniture' : 'Camas y Muebles' },
                    { id: 'gaming', label: lang === 'en' ? 'Gaming & Console' : 'PC Gamer y Consola' },
                    { id: 'decor', label: lang === 'en' ? 'Paintings & Decor' : 'Cuadros y Decoración' },
                    { id: 'rugs', label: lang === 'en' ? 'Rugs' : 'Alfombras' },
                  ] as const
                ).map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    data-testid={`shop-furniture-filter-${cat.id}`}
                    onClick={() => {
                      sound.playClick();
                      setMarketFurnitureFilter(cat.id);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer transition-all ${
                      marketFurnitureFilter === cat.id
                        ? 'bg-[#0f2942] text-[#fde047] shadow-xs'
                        : 'bg-white text-[#475569] hover:bg-[#e2e8f0] border border-[#cbd5e1]'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {/* Furniture Cards Grid */}
              <div
                data-testid="shop-section-furniture"
                className="grid grid-cols-1 sm:grid-cols-2 gap-3"
              >
                {CABIN_FURNITURE_CATALOG.filter((item) => {
                  if (marketFurnitureFilter === 'all') return true;
                  if (marketFurnitureFilter === 'furniture') return item.category === 'furniture';
                  if (marketFurnitureFilter === 'gaming') return item.category === 'gaming';
                  if (marketFurnitureFilter === 'rugs') return item.category === 'rugs';
                  if (marketFurnitureFilter === 'decor') {
                    return item.category === 'decor' || item.category === 'lighting';
                  }
                  return true;
                }).map((item) => {
                  const ownedCount = ownedFurniture.filter((id) => id === item.id).length;
                  const canAfford = coins >= item.price;
                  const isGaming = item.category === 'gaming';
                  return (
                    <div
                      key={item.id}
                      data-testid={`shop-furniture-card-${item.id}`}
                      className={`p-3 rounded-xl border-2 flex flex-col justify-between gap-3 transition-all ${
                        isGaming
                          ? 'bg-gradient-to-br from-[#0f172a] via-[#1e1b4b] to-[#0f172a] border-[#818cf8]/60 text-white'
                          : 'bg-white border-[#e2e8f0] text-[#0f2942]'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`w-16 h-16 rounded-xl flex items-center justify-center shrink-0 border p-1 ${
                            isGaming
                              ? 'bg-black/40 border-indigo-400/40'
                              : 'bg-amber-50/70 border-amber-200'
                          }`}
                        >
                          <CabinFurnitureIllustrationSvg
                            furnitureId={item.id}
                            className="w-14 h-14"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span
                              className={`font-display font-extrabold text-sm ${
                                isGaming ? 'text-white' : 'text-[#0f2942]'
                              }`}
                            >
                              {lang === 'en' ? item.nameEn : item.nameEs}
                            </span>
                            {isGaming && (
                              <span className="px-1.5 py-0.5 rounded bg-fuchsia-500/25 border border-fuchsia-400/50 text-fuchsia-200 text-[9px] font-black uppercase">
                                GAMING
                              </span>
                            )}
                          </div>
                          <p
                            className={`text-[11px] mt-0.5 leading-snug ${
                              isGaming ? 'text-indigo-200/90' : 'text-[#475569]'
                            }`}
                          >
                            {lang === 'en' ? item.descEn : item.descEs}
                          </p>
                          {ownedCount > 0 && (
                            <div className="mt-1.5">
                              <span className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/40 text-emerald-700 text-[10px] font-extrabold">
                                ✓ {lang === 'en' ? `Owned: ${ownedCount}` : `Comprados: ${ownedCount}`}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-current/10">
                        <span
                          className={`text-xs font-extrabold tabular-nums inline-flex items-center gap-1 ${
                            isGaming ? 'text-amber-300' : 'text-[#b45309]'
                          }`}
                        >
                          <CoinIcon size={13} />
                          <span>{formatNumber(item.price, lang)}</span>
                        </span>
                        <button
                          type="button"
                          data-testid={`shop-buy-furniture-${item.id}`}
                          disabled={!canAfford}
                          onClick={() => {
                            if (coins < item.price) return;
                            sound.playCelebration();
                            setCoins((c) => c - item.price);
                            setOwnedFurniture((prev) => [...prev, item.id]);
                          }}
                          className={`px-3.5 py-1.5 rounded-xl font-display font-extrabold text-xs cursor-pointer transition-transform active:scale-95 ${
                            canAfford
                              ? 'bg-gradient-to-b from-[#fde047] to-[#f59e0b] hover:brightness-105 text-[#0f172a] shadow-xs'
                              : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                          }`}
                        >
                          {lang === 'en' ? 'Buy Furniture' : 'Comprar Mueble'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* IN-GAME GUIDE, FAQ, PRIVACY & SUPPORT MODAL (Works in both Web and App Mode) */}
      {showGuidePrivacyModal && (
        <div
          data-testid="guide-privacy-modal"
          onClick={() => setShowGuidePrivacyModal(false)}
          className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 z-50 animate-ui-backdrop pointer-events-auto"
        >
          <div
            data-scrollable="true"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[88dvh] overflow-y-auto overscroll-contain rounded-2xl bg-[#0f172a] border-2 border-[#38bdf8] shadow-[0_0_50px_rgba(56,189,248,0.35)] flex flex-col text-white animate-ui-modal-in select-text"
          >
            <div className="sticky top-0 z-10 px-5 py-4 bg-gradient-to-r from-[#0369a1] via-[#0284c7] to-[#0369a1] border-b border-white/25 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <BookOpen className="w-5 h-5 text-sky-100 shrink-0" aria-hidden="true" />
                <h3 className="font-display font-extrabold text-lg sm:text-xl text-white">
                  {lang === 'en'
                    ? 'How to Play, Privacy & Support'
                    : 'Cómo jugar, Privacidad y Ayuda'}
                </h3>
              </div>
              <button
                type="button"
                data-testid="close-guide-privacy-btn"
                onClick={() => setShowGuidePrivacyModal(false)}
                className="p-1.5 rounded-lg hover:bg-white/25 text-white cursor-pointer transition-colors"
                aria-label={lang === 'en' ? 'Close' : 'Cerrar'}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Tabs */}
            <div className="px-4 sm:px-5 pt-3 pb-2.5 bg-[#090d16] border-b border-white/10 flex items-center gap-1.5 sm:gap-2 flex-wrap">
              <button
                type="button"
                data-testid="modal-tab-guide"
                onClick={() => setGuideModalTab('guide')}
                className={`px-3 py-2 rounded-xl font-display font-extrabold text-xs cursor-pointer transition-all ${
                  guideModalTab === 'guide'
                    ? 'bg-[#38bdf8] text-[#0f172a] shadow-md'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                {lang === 'en' ? 'How to Play' : 'Cómo jugar'}
              </button>
              <button
                type="button"
                data-testid="modal-tab-faq"
                onClick={() => setGuideModalTab('faq')}
                className={`px-3 py-2 rounded-xl font-display font-extrabold text-xs cursor-pointer transition-all ${
                  guideModalTab === 'faq'
                    ? 'bg-[#38bdf8] text-[#0f172a] shadow-md'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                {lang === 'en' ? 'FAQ' : 'Preguntas (FAQ)'}
              </button>
              <button
                type="button"
                data-testid="modal-tab-legal"
                onClick={() => setGuideModalTab('legal')}
                className={`px-3 py-2 rounded-xl font-display font-extrabold text-xs cursor-pointer transition-all ${
                  guideModalTab === 'legal'
                    ? 'bg-[#38bdf8] text-[#0f172a] shadow-md'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                {lang === 'en' ? 'Privacy Policy' : 'Privacidad'}
              </button>
              <button
                type="button"
                data-testid="modal-tab-support"
                onClick={() => setGuideModalTab('support')}
                className={`px-3 py-2 rounded-xl font-display font-extrabold text-xs cursor-pointer transition-all ${
                  guideModalTab === 'support'
                    ? 'bg-[#38bdf8] text-[#0f172a] shadow-md'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                {lang === 'en' ? 'Help & Support' : 'Ayuda y Soporte'}
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-4 sm:p-5 flex flex-col gap-4 text-sm text-slate-300 leading-relaxed">
              {guideModalTab === 'guide' && (
                <div className="flex flex-col gap-3.5">
                  <h4 className="font-display font-bold text-base text-[#38bdf8]">
                    {lang === 'en' ? 'Controls & Core Gameplay' : 'Controles y Mecánicas Principales'}
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-200">
                    {lang === 'en'
                      ? 'Cast your line from the dock, react as soon as «!» flashes, and master the tension minigame to catch 130 species across the Normal River and Volcanic Underworld (unlocked at Level 10).'
                      : 'Lanza tu caña desde el muelle, reacciona en cuanto aparezca «¡!» y domina el minijuego de tensión para capturar 130 especies entre el Río Normal y el Inframundo Volcánico (desbloqueable al Nivel 10).'}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                      <strong className="text-white block mb-1 text-xs sm:text-sm">
                        {lang === 'en' ? '1. Cast & Hook' : '1. Lanzamiento y Picada'}
                      </strong>
                      <p className="text-xs text-slate-300">
                        {lang === 'en'
                          ? 'Tap the main hook button (or Space / Enter on PC) to cast. When «!» appears, tap again immediately to hook the fish.'
                          : 'Pulsa el botón principal del anzuelo (o Espacio / Enter en PC) para lanzar. Cuando salga «¡!», pulsa rápido para clavar.'}
                      </p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                      <strong className="text-white block mb-1 text-xs sm:text-sm">
                        {lang === 'en' ? '2. Tension Minigame' : '2. Minijuego de Tensión'}
                      </strong>
                      <p className="text-xs text-slate-300">
                        {lang === 'en'
                          ? 'Rare+ species start a multi-stage duel: tap rapidly for Stage 1, then press and hold (or Space / W / Up) to keep the marker inside the green bar.'
                          : 'De Rara en adelante se activa el duelo: pulsa rápido en la Fase 1 y después mantén pulsado (o Espacio / W / Arriba) para mantener el marcador en la zona verde.'}
                      </p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                      <strong className="text-white block mb-1 text-xs sm:text-sm">
                        {lang === 'en' ? '3. Market, Rods & Baits' : '3. Mercado, Cañas y Cebos'}
                      </strong>
                      <p className="text-xs text-slate-300">
                        {lang === 'en'
                          ? `Walk to the Market to sell weighted catches, expand your backpack up to 100 slots, and buy ${ROD_GUIDE_ROWS.length} rods and ${BAIT_GUIDE_ROWS.length} finite worm baits.`
                          : `Ve al Mercado para vender tus capturas con peso real, ampliar tu mochila hasta 100 huecos y comprar ${ROD_GUIDE_ROWS.length} cañas y ${BAIT_GUIDE_ROWS.length} cebos finitos.`}
                      </p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                      <strong className="text-white block mb-1 text-xs sm:text-sm">
                        {lang === 'en' ? '4. Worlds, Cabin & Clans' : '4. Mundos, Cabaña y Clanes'}
                      </strong>
                      <p className="text-xs text-slate-300">
                        {lang === 'en'
                          ? 'Reach Level 10 to unlock the Volcanic Underworld (1.2x coins) and your customizable 3D Forest Cabin. Join clans of up to 30 anglers and climb global rankings.'
                          : 'Alcanza el Nivel 10 para desbloquear el Inframundo Volcánico (1,2x monedas) y tu Cabaña 3D personalizable. Únete a clanes de hasta 30 pescadores y sube en el ranking.'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {guideModalTab === 'faq' && (
                <div className="flex flex-col gap-3">
                  <h4 className="font-display font-bold text-base text-[#38bdf8]">
                    {lang === 'en' ? 'Frequently Asked Questions' : 'Preguntas Frecuentes (FAQ)'}
                  </h4>
                  <div className="flex flex-col gap-2.5">
                    {EXPANDED_FAQS.map((item) => (
                      <div
                        key={item.id}
                        className="p-3.5 rounded-xl bg-white/5 border border-white/10"
                      >
                        <strong className="text-white block mb-1 text-xs sm:text-sm">
                          {lang === 'en' ? item.qEn : item.qEs}
                        </strong>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          {lang === 'en' ? item.aEn : item.aEs}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {guideModalTab === 'legal' && (
                <div className="flex flex-col gap-3">
                  <h4 className="font-display font-bold text-base text-[#38bdf8]">
                    {lang === 'en' ? 'Privacy Policy & Data Storage' : 'Política de Privacidad y Datos'}
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                    {lang === 'en'
                      ? 'Infinite Catch stores your game progress, inventory, unlocks, audio volume, and language settings locally on your device (localStorage) so your progress persists automatically without requiring an account.'
                      : 'Infinite Catch guarda tu progreso, inventario, desbloqueos, volumen de audio e idioma de forma local en tu dispositivo (localStorage) para que tu partida se conserve automáticamente sin necesidad de cuenta.'}
                  </p>
                  <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-2">
                    <strong className="text-white block text-xs sm:text-sm">
                      {lang === 'en' ? 'Optional Google Sign-In & Cloud Sync' : 'Inicio de Sesión con Google y Nube (Opcional)'}
                    </strong>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {lang === 'en'
                        ? 'If you choose to sign in with Google, Firebase Authentication verifies your session and Firebase Firestore stores your private player save plus public leaderboard/clan stats (display nickname, avatar, catches, and clan membership—never your private email).'
                        : 'Si eliges iniciar sesión con Google, Firebase Authentication verifica tu sesión y Firebase Firestore guarda tu partida privada junto con tus estadísticas públicas de ranking/clan (apodo visible, avatar, capturas y clan; nunca se muestra tu correo privado).'}
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-2">
                    <strong className="text-white block text-xs sm:text-sm">
                      {lang === 'en' ? 'Advertising & User Controls' : 'Publicidad y Control del Usuario'}
                    </strong>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {lang === 'en'
                        ? 'The web version uses Google AdSense and packaged mobile versions may use Google AdMob to keep Infinite Catch free to play. You can reset your game progress anytime from the Pause menu or clear site/app storage from your device settings.'
                        : 'La versión web utiliza Google AdSense y las versiones empaquetadas en móvil pueden usar Google AdMob para mantener Infinite Catch gratuito. Puedes borrar tu progreso cuando quieras desde el menú de Pausa o limpiar el almacenamiento desde los ajustes de tu dispositivo.'}
                    </p>
                  </div>
                </div>
              )}

              {guideModalTab === 'support' && (
                <div className="flex flex-col gap-3">
                  <h4 className="font-display font-bold text-base text-[#38bdf8]">
                    {lang === 'en' ? 'Help, Troubleshooting & Support' : 'Ayuda, Solución de Problemas y Soporte'}
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                      <strong className="text-white block mb-1 text-xs sm:text-sm">
                        {lang === 'en' ? 'Smooth Performance' : 'Rendimiento y Fluidez'}
                      </strong>
                      <p className="text-xs text-slate-300">
                        {lang === 'en'
                          ? 'If frame rate drops on older phones, switch Graphics Quality in the Pause menu to Optimized (Low) to reduce extra water and particle effects.'
                          : 'Si notas caídas de FPS en dispositivos antiguos, cambia la Calidad Gráfica en el menú de Pausa a modo Optimizado (Bajo) para reducir partículas y reflejos.'}
                      </p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                      <strong className="text-white block mb-1 text-xs sm:text-sm">
                        {lang === 'en' ? 'Saves & Audio Controls' : 'Guardado y Controles de Audio'}
                      </strong>
                      <p className="text-xs text-slate-300">
                        {lang === 'en'
                          ? 'Progress saves immediately after every catch, purchase, or unlock. Music and SFX sliders in Pause persist automatically and pause cleanly when you switch apps.'
                          : 'El progreso se guarda al instante tras cada captura, compra o desbloqueo. Los controles de Música y Efectos en Pausa se recuerdan solos y se pausan al minimizar la app.'}
                      </p>
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-white/5 border border-white/15 flex flex-col gap-1.5">
                    <strong className="text-white text-sm">
                      {lang === 'en' ? 'Contact & Bug Reports' : 'Contacto y Reporte de Errores'}
                    </strong>
                    <p className="text-xs text-slate-300">
                      {lang === 'en'
                        ? 'Need help with your account, found a bug, or want to share feedback? Write to our support inbox:'
                        : '¿Necesitas ayuda con tu cuenta, encontraste un error o quieres enviar sugerencias? Escríbenos a nuestro correo de soporte:'}
                    </p>
                    <a
                      href="mailto:contacto.InfiniteCatch@gmail.com"
                      data-testid="guide-contact-email-link"
                      className="text-sky-400 font-bold hover:underline inline-flex items-center gap-1.5 mt-1"
                    >
                      <span>contacto.InfiniteCatch@gmail.com</span>
                    </a>
                  </div>
                </div>
              )}
            </div>

            <div className="sticky bottom-0 px-5 py-3 bg-[#090d16] border-t border-white/10 flex justify-end">
              <button
                type="button"
                onClick={() => setShowGuidePrivacyModal(false)}
                className="px-5 py-2 rounded-xl bg-[#38bdf8] hover:bg-[#0284c7] text-[#0f172a] font-display font-extrabold text-xs cursor-pointer transition-colors shadow-md"
              >
                {lang === 'en' ? 'Close' : 'Cerrar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STARTUP CHARACTER SELECTOR MODAL (WHEN PRESSING JUGAR WITH NO PROGRESS) */}
      {showCharacterSelectorModal && (
        <div
          data-testid="character-selector-modal"
          className="fixed inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-ui-backdrop"
        >
          <div className="w-full max-w-md rounded-2xl bg-[#0f172a] border-2 border-[#38bdf8] shadow-[0_0_60px_rgba(56,189,248,0.4)] flex flex-col text-white p-6 animate-ui-modal-in text-center gap-5">
            <h2 className="font-display font-black text-2xl text-transparent bg-clip-text bg-gradient-to-r from-[#38bdf8] to-[#fde047]">
              {lang === 'en' ? 'Choose Your Angler' : 'Elige a tu Pescador/a'}
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              {lang === 'en'
                ? 'Choose between Boy or Girl (both start hatless with their own custom hairstyle). The other character will always be available for FREE in the Shop!'
                : 'Elige entre Chico o Chica (ambos empiezan sin gorro y con su peinado propio). ¡La otra opción estará siempre GRATIS en la Tienda para equiparla cuando quieras!'}
            </p>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                data-testid="select-character-boy"
                onClick={() => setCharacterBase('chico')}
                className={`p-4 rounded-xl border-2 flex flex-col items-center gap-2.5 cursor-pointer transition-all ${
                  characterBase === 'chico'
                    ? 'bg-[#38bdf8]/20 border-[#38bdf8] shadow-lg scale-105'
                    : 'bg-white/5 border-white/10 hover:bg-white/10'
                }`}
              >
                <div className="w-24 h-28 rounded-xl bg-gradient-to-b from-[#0f2942] via-[#1e3a5f] to-[#0c1e35] border border-[#38bdf8]/50 flex items-center justify-center shadow-inner overflow-hidden">
                  <AnglerSkinPreview
                    cosmetics={[]}
                    world="river"
                    size="md"
                    characterBase="chico"
                  />
                </div>
                <span className="font-display font-extrabold text-sm text-white">
                  {lang === 'en' ? 'Boy (Chico)' : 'Chico'}
                </span>
                <span className="text-[10px] text-sky-300 font-semibold">
                  {lang === 'en' ? 'Hatless · Spiky Hair' : 'Sin gorro · Pelo propio'}
                </span>
              </button>
              <button
                type="button"
                data-testid="select-character-girl"
                onClick={() => setCharacterBase('chica')}
                className={`p-4 rounded-xl border-2 flex flex-col items-center gap-2.5 cursor-pointer transition-all ${
                  characterBase === 'chica'
                    ? 'bg-[#38bdf8]/20 border-[#38bdf8] shadow-lg scale-105'
                    : 'bg-white/5 border-white/10 hover:bg-white/10'
                }`}
              >
                <div className="w-24 h-28 rounded-xl bg-gradient-to-b from-[#0f2942] via-[#1e3a5f] to-[#0c1e35] border border-[#f472b6]/50 flex items-center justify-center shadow-inner overflow-hidden">
                  <AnglerSkinPreview
                    cosmetics={[]}
                    world="river"
                    size="md"
                    characterBase="chica"
                  />
                </div>
                <span className="font-display font-extrabold text-sm text-white">
                  {lang === 'en' ? 'Girl (Chica)' : 'Chica'}
                </span>
                <span className="text-[10px] text-pink-300 font-semibold">
                  {lang === 'en' ? 'Hatless · Long Hair' : 'Sin gorro · Pelo propio'}
                </span>
              </button>
            </div>
            <button
              type="button"
              data-testid="confirm-character-btn"
              onClick={() => {
                selectAndSaveCharacterBase(characterBase);
                setShowCharacterSelectorModal(false);
                setMode('playing');
                sound.playCelebration();
              }}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#fde047] to-[#f59e0b] hover:brightness-105 text-[#1e1b4b] font-display font-black text-sm uppercase tracking-wider cursor-pointer shadow-md"
            >
              {lang === 'en' ? 'Start Fishing 🎣' : '¡Comenzar a Pescar! 🎣'}
            </button>
          </div>
        </div>
      )}

      {/* 2D FOREST CABIN WITH 3D PERSPECTIVE DEPTH & ARRIVAL TRAIL ANIMATION */}
      {mode === 'playing' && isInsideCabin3D && (() => {
        const myGoldMasteries = ALL_FISH.filter(
          (f) => (discoveredFish[f.id] ?? 0) >= GOLD_MASTERY_THRESHOLD
        ).length;
        const myPlatinumMasteries = ALL_FISH.filter(
          (f) => (discoveredFish[f.id] ?? 0) >= PLATINUM_MASTERY_THRESHOLD
        ).length;
        const myRankIdx = firebaseUser
          ? leaderboardEntries.findIndex((e) => e.ownerUid === firebaseUser.uid)
          : -1;
        const myAppearance: CabinCharacterAppearance = {
          gender: characterBase === 'chica' ? 'girl' : 'boy',
          hatId:
            equippedCosmetics.find((id) => getCosmeticEquipGroup(id) === 'hat') ??
            null,
          glassesId:
            equippedCosmetics.find(
              (id) => getCosmeticEquipGroup(id) === 'glasses'
            ) ?? null,
          shirtId:
            equippedCosmetics.find(
              (id) =>
                isPlatinumFishShirtId(id) ||
                getCosmeticEquipGroup(id) === 'shirt' ||
                getCosmeticEquipGroup(id) === 'suit'
            ) ?? null,
          equippedCosmetics,
        };

        return (
          <div className="fixed inset-0 z-40">
            <Cabin3DScene
              lang={lang}
              coins={coins}
              ownedFurnitureIds={ownedFurniture}
              furniturePlacements={cabinFurniturePlacements}
              wallPlaques={cabinWallPlaques}
              ownerStats={{
                goldMasteries: myGoldMasteries,
                platinumMasteries: myPlatinumMasteries,
                hoursPlayed:
                  Math.round((playTimeSeconds / 3600) * 10) / 10,
                coins,
                leaderboardRank: myRankIdx >= 0 ? myRankIdx + 1 : null,
                totalCatches: fishCount,
              }}
              characterAppearance={myAppearance}
              visitTarget={cabinVisitTarget}
              onBuyFurniture={(furniture: CabinFurnitureDef) => {
                if (coins < furniture.price) return;
                sound.playCelebration();
                setCoins((c) => c - furniture.price);
                setOwnedFurniture((prev) => [...prev, furniture.id]);
              }}
              onUpdateFurniturePlacements={(next) => {
                sound.playClick();
                setCabinFurniturePlacements(next);
              }}
              onUpdateWallPlaques={(next) => {
                sound.playClick();
                setCabinWallPlaques(next);
              }}
              onReturnToFishing={() => {
                sound.playClick();
                setCabinVisitTarget(null);
                setIsInsideCabin3D(false);
              }}
              onOpenFurnitureShop={() => {
                sound.playClick();
                setMarketStallModal('furniture');
              }}
              onExitVisitMode={() => {
                sound.playClick();
                setCabinVisitTarget(null);
              }}
              onOpenFriendsCabinModal={() => {
                sound.playClick();
                setCabinVisitTarget(null);
                setIsInsideCabin3D(false);
                setActivePanel('friends');
              }}
            />
          </div>
        );
      })()}

      {/* OFFICIAL PARCHMENT MAP MODAL (3 VERTICAL REALMS: EL CIELO, LA TIERRA, EL INFRAMUNDO + FOREST CABIN) */}
      <ParchmentMapModal
        isOpen={isParchmentMapOpen}
        onClose={() => setIsParchmentMapOpen(false)}
        lang={lang}
        unlockedIslandIds={unlockedIslands}
        activeIslandId={activeIslandId}
        playerProgress={{
          level: levelProgress.level,
          totalCatches: fishCount,
          coins,
          goldMasteries: ALL_FISH.filter(
            (f) => (discoveredFish[f.id] ?? 0) >= GOLD_MASTERY_THRESHOLD
          ).length,
          platinumMasteries: ALL_FISH.filter(
            (f) => (discoveredFish[f.id] ?? 0) >= PLATINUM_MASTERY_THRESHOLD
          ).length,
          underworldUnlocked,
          skyUnlocked,
        }}
        cabinUnlocked={cabinUnlocked}
        isCurrentlyInCabin={isInsideCabin3D}
        onSelectOrUnlockIsland={(island, isNewUnlock) => {
          const isSkyLockedComingSoon = Boolean(true);
          if (island.comingSoonLocked || (isSkyLockedComingSoon && island.worldType === 'sky')) return;
          if (island.id === 'sky_sanctuary' && isNewUnlock) {
            const cost = island.requirements.coinCost ?? 10000;
            if (levelProgress.level < 20 || fishCount < 800 || coins < cost) {
              sound.playMiss();
              return;
            }
            setCoins((c) => Math.max(0, c - cost));
            setSkyUnlocked(true);
            skyUnlockedRef.current = true;
          }
          sound.playCelebration();
          if (isNewUnlock) {
            setUnlockedIslands((prev) =>
              prev.includes(island.id) ? prev : [...prev, island.id]
            );
          }
          setActiveIslandId(island.id);
          setIsInsideCabin3D(false);
          setCabinVisitTarget(null);
          const targetWorld: 'river' | 'underworld' | 'sky' =
            island.worldType === 'underworld'
              ? 'underworld'
              : island.worldType === 'sky'
                ? 'sky'
                : 'river';
          if (targetWorld !== world) {
            travelToWorld(targetWorld);
          } else {
            setScene('dock');
          }
        }}
        onEnterCabinFromMap={() => {
          if (!cabinUnlocked) return;
          sound.playClick();
          setCabinVisitTarget(null);
          setIsInsideCabin3D(true);
        }}
        onReturnToFishingZone={() => {
          sound.playClick();
          setCabinVisitTarget(null);
          setIsInsideCabin3D(false);
          setScene('dock');
        }}
        onOpenUnderworldUnlockModal={() => {
          sound.playClick();
          setIsParchmentMapOpen(false);
          setShowDevilModal(true);
        }}
      />

      {/* UPDATES / CHANGELOG MODAL (Auto-shown once per update, reopenable anytime) */}
      {showUpdatesModal && (
        <div
          data-testid="updates-changelog-modal"
          className="fixed inset-0 z-50 bg-[#040e21]/78 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 animate-ui-backdrop"
        >
          <div className="w-full max-w-xl max-h-[88dvh] rounded-2xl bg-[#f8fafc] border-2 border-[#f59e0b] shadow-2xl flex flex-col overflow-hidden animate-ui-modal-in">
            <div className="shrink-0 px-5 py-4 bg-gradient-to-r from-[#0f172a] via-[#1e293b] to-[#0f172a] text-white flex items-center justify-between gap-3 border-b border-amber-400/30">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-amber-400/20 border border-amber-300/50 flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5 text-amber-300" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-display font-extrabold text-base sm:text-lg leading-tight truncate">
                    {lang === 'en' ? "What's New in Infinite Catch" : 'Novedades de Infinite Catch'}
                  </h2>
                  <p className="text-[11px] font-semibold text-amber-200/90">
                    {lang === 'en'
                      ? `Version ${CURRENT_APP_VERSION} · Update Notes`
                      : `Versión ${CURRENT_APP_VERSION} · Notas de actualización`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                data-testid="close-updates-modal-btn"
                onClick={() => {
                  sound.playClick();
                  markUpdatesModalSeen();
                  setShowUpdatesModal(false);
                }}
                aria-label={lang === 'en' ? 'Close updates' : 'Cerrar novedades'}
                className="p-1.5 rounded-lg hover:bg-white/10 text-slate-200 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-5 flex flex-col gap-4">
              {UPDATE_CHANGELOG.map((entry, idx) => (
                <section
                  key={entry.version}
                  className={`rounded-xl border p-4 flex flex-col gap-2.5 ${
                    idx === 0
                      ? 'bg-white border-amber-300 shadow-sm'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h3 className="font-display font-extrabold text-sm sm:text-base text-[#0f2942]">
                      {lang === 'en' ? entry.titleEn : entry.titleEs}
                    </h3>
                    <span className="px-2 py-0.5 rounded-md bg-amber-100 border border-amber-300 text-[#92400e] text-[10px] font-black uppercase tracking-wider shrink-0">
                      v{entry.version}
                    </span>
                  </div>
                  <ul className="flex flex-col gap-1.5 text-xs sm:text-[13px] text-[#334155] leading-relaxed list-disc pl-4">
                    {(lang === 'en' ? entry.highlightsEn : entry.highlightsEs).map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>

            <div className="shrink-0 px-5 py-3 bg-white border-t border-[#e2e8f0] flex justify-end">
              <button
                type="button"
                data-testid="confirm-updates-modal-btn"
                onClick={() => {
                  sound.playClick();
                  markUpdatesModalSeen();
                  setShowUpdatesModal(false);
                }}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-b from-[#0284c7] to-[#0369a1] hover:brightness-105 text-white font-display font-extrabold text-xs sm:text-sm shadow-md cursor-pointer"
              >
                {lang === 'en' ? 'Got it, let’s fish!' : '¡Entendido, a pescar!'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
