import assert from 'node:assert/strict';
import test from 'node:test';
import { ALL_FISH } from './pokemonData';
import { createEmptyBaitInventory } from './levelSystem';
import {
  buildCloudSnapshotFromDoc,
  computeProgressScore,
  deserializeInventoryFromStorage,
  hasMeaningfulProgress,
  resolveLocalVsCloudSave,
  serializeInventoryForStorage,
  type SyncableSaveSnapshot,
} from './saveSyncLogic';

function makeBaseSnapshot(overrides: Partial<SyncableSaveSnapshot> = {}): SyncableSaveSnapshot {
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
    inventory: [],
    catchHistory: [],
    ownedCosmetics: [],
    equippedCosmetics: [],
    username: 'Angler',
    avatar: '🐟',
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
    activeTimedLuckBoosts: [],
    underworldUnlocked: false,
    skyUnlocked: false,
    seenRarityTutorials: [],
    seenUnderworldIntro: false,
    seenUnderworldMarketIntro: false,
    hasVisitedUnderworld: false,
    cabinUnlocked: false,
    unlockedIslands: ['earth_dock'],
    activeIslandId: 'earth_dock',
    world: 'river',
    ownedFurniture: [],
    cabinFurniturePlacements: [],
    cabinWallPlaques: [],
    lastUpdated: 0,
    ...overrides,
  };
}

test('inventory serialization & deserialization preserves caught fish cleanly across reloads', () => {
  const speciesA = ALL_FISH[0];
  const speciesB = ALL_FISH[5];
  const serialized = serializeInventoryForStorage(
    [
      {
        uid: 'catch-1',
        species: speciesA,
        sellValue: 42,
        caughtAt: 1_700_000_000_000,
        weightKg: 3.45,
        variantIndex: 1,
      },
      {
        uid: 'catch-2',
        species: speciesB,
        sellValue: 180,
        caughtAt: 1_700_000_010_000,
        weightKg: 8.2,
      },
    ],
    20
  );

  const restored = deserializeInventoryFromStorage(serialized, 20);
  assert.equal(restored.length, 2);
  assert.equal(restored[0].uid, 'catch-1');
  assert.equal(restored[0].species.id, speciesA.id);
  assert.equal(restored[0].sellValue, 42);
  assert.equal(restored[0].weightKg, 3.45);
  assert.equal(restored[0].variantIndex, 1);
  assert.equal(restored[1].species.id, speciesB.id);
  assert.equal(restored[1].sellValue, 180);
});

test('local progress is preserved and uploaded when cloud save is missing or empty', () => {
  const local = makeBaseSnapshot({
    coins: 4500,
    fishCount: 32,
    totalCoinsEarned: 9200,
    level: 4,
    totalXp: 1200,
    discoveredFish: { 1: 12, 2: 20 },
    ownedCosmetics: ['rod_pro'],
    underworldUnlocked: true,
    cabinUnlocked: true,
    lastUpdated: 10_000,
  });

  const resNull = resolveLocalVsCloudSave(local, null, 20_000);
  assert.equal(resNull.winner, 'local');
  assert.equal(resNull.shouldUploadToCloud, true);
  assert.equal(resNull.shouldApplyToLocal, false);
  assert.equal(resNull.resolved.coins, 4500);
  assert.equal(resNull.resolved.underworldUnlocked, true);

  const emptyCloud = makeBaseSnapshot({ lastUpdated: 50_000 });
  const resEmpty = resolveLocalVsCloudSave(local, emptyCloud, 60_000);
  assert.equal(resEmpty.winner, 'local');
  assert.equal(resEmpty.shouldUploadToCloud, true);
  assert.equal(resEmpty.resolved.fishCount, 32);
  assert.equal(resEmpty.resolved.underworldUnlocked, true);
});

test('cloud save is loaded when local is completely fresh', () => {
  const freshLocal = makeBaseSnapshot({ lastUpdated: 0 });
  const cloud = makeBaseSnapshot({
    coins: 12_000,
    fishCount: 85,
    totalCoinsEarned: 25_000,
    level: 7,
    totalXp: 5400,
    ownedCosmetics: ['rod_platinum', 'skin_wizard'],
    lastUpdated: 100_000,
  });

  const res = resolveLocalVsCloudSave(freshLocal, cloud, 120_000);
  assert.equal(res.winner, 'cloud');
  assert.equal(res.shouldApplyToLocal, true);
  assert.equal(res.shouldUploadToCloud, false);
  assert.equal(res.resolved.coins, 12_000);
  assert.equal(res.resolved.fishCount, 85);
});

test('newer local save wins over older cloud save and merges cloud-only unlocks', () => {
  const local = makeBaseSnapshot({
    coins: 8000,
    fishCount: 60,
    totalCoinsEarned: 15_000,
    totalXp: 3000,
    level: 5,
    discoveredFish: { 1: 40, 2: 20 },
    ownedCosmetics: ['rod_pro'],
    lastUpdated: 200_000,
  });
  const olderCloud = makeBaseSnapshot({
    coins: 3000,
    fishCount: 40,
    totalCoinsEarned: 9000,
    totalXp: 1800,
    level: 4,
    discoveredFish: { 1: 30, 3: 10 },
    ownedCosmetics: ['hat_crown'],
    hasOgTitle: true,
    lastUpdated: 150_000,
  });

  const res = resolveLocalVsCloudSave(local, olderCloud, 210_000);
  assert.equal(res.winner, 'merged_local');
  assert.equal(res.shouldUploadToCloud, true);
  assert.equal(res.resolved.coins, 8000);
  assert.equal(res.resolved.fishCount, 60);
  assert.equal(res.resolved.discoveredFish[3], 10);
  assert.ok(res.resolved.ownedCosmetics.includes('rod_pro'));
  assert.ok(res.resolved.ownedCosmetics.includes('hat_crown'));
  assert.equal(res.resolved.hasOgTitle, true);
});

test('local save with higher progress is NOT overwritten even if cloud timestamp is slightly newer', () => {
  const localAhead = makeBaseSnapshot({
    coins: 22_000,
    fishCount: 150,
    totalCoinsEarned: 45_000,
    totalXp: 9500,
    level: 9,
    ownedCosmetics: ['rod_pro', 'rod_platinum'],
    lastUpdated: 100_000,
  });
  const staleCloudNewerTs = makeBaseSnapshot({
    coins: 500,
    fishCount: 10,
    totalCoinsEarned: 1200,
    totalXp: 300,
    level: 2,
    ownedCosmetics: [],
    lastUpdated: 105_000,
  });

  assert.ok(computeProgressScore(localAhead) > computeProgressScore(staleCloudNewerTs));
  const res = resolveLocalVsCloudSave(localAhead, staleCloudNewerTs, 110_000);
  assert.ok(res.winner === 'local' || res.winner === 'merged_local');
  assert.equal(res.shouldUploadToCloud, true);
  assert.equal(res.resolved.fishCount, 150);
  assert.equal(res.resolved.coins, 22_000);
});

test('genuinely newer cloud save with equal or higher progress is loaded on another device', () => {
  const olderLocal = makeBaseSnapshot({
    coins: 1000,
    fishCount: 25,
    totalCoinsEarned: 4000,
    totalXp: 800,
    level: 3,
    ownedCosmetics: ['rod_pro'],
    lastUpdated: 100_000,
  });
  const newerCloud = makeBaseSnapshot({
    coins: 9500,
    fishCount: 70,
    totalCoinsEarned: 19_000,
    totalXp: 4200,
    level: 6,
    ownedCosmetics: ['rod_pro', 'rod_platinum'],
    lastUpdated: 200_000,
  });

  const res = resolveLocalVsCloudSave(olderLocal, newerCloud, 210_000);
  assert.equal(res.winner, 'cloud');
  assert.equal(res.shouldApplyToLocal, true);
  assert.equal(res.shouldUploadToCloud, false);
  assert.equal(res.resolved.coins, 9500);
  assert.equal(res.resolved.fishCount, 70);
});

test('buildCloudSnapshotFromDoc extracts Firestore Timestamp updatedAt and lastUpdated safely', () => {
  const fallback = makeBaseSnapshot();
  const docData = {
    coins: 333,
    fishCount: 12,
    totalCoinsEarned: 999,
    playTimeSeconds: 180,
    level: 2,
    xp: 40,
    totalXp: 240,
    discoveredFish: { '1': 12 },
    ownedCosmetics: ['rod_pro'],
    equippedCosmetics: ['rod_pro'],
    username: 'Tester',
    avatar: '🐟',
    backpackCapacity: 20,
    underworldUnlocked: true,
    inventory: [
      {
        uid: 'inv-1',
        species: {
          id: ALL_FISH[0].id,
          name: ALL_FISH[0].name,
          rarity: ALL_FISH[0].rarity,
          oneIn: ALL_FISH[0].oneIn,
          baseValue: ALL_FISH[0].baseValue,
          spriteColor: ALL_FISH[0].spriteColor,
          accentColor: ALL_FISH[0].accentColor,
        },
        sellValue: 55,
        caughtAt: 1_700_000_000_000,
      },
    ],
    updatedAt: { toMillis: () => 500_000 },
    lastUpdated: 505_000,
  };

  const snap = buildCloudSnapshotFromDoc(docData, fallback, false);
  assert.equal(hasMeaningfulProgress(snap), true);
  assert.equal(snap.lastUpdated, 505_000);
  assert.equal(snap.inventory.length, 1);
  assert.equal(snap.inventory[0].sellValue, 55);
  assert.equal(snap.underworldUnlocked, true);
});
