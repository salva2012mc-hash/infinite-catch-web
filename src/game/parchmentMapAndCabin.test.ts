import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PARCHMENT_ISLANDS,
  CABIN_FURNITURE_CATALOG,
  getParchmentIslandsVisibility,
  shouldUnlockForestCabin,
  validateFurniturePlacement,
  clampCabinFloorPoint,
  resolveCabinFurnitureFloorPos,
  placeWallPlaqueOnSlot,
  removeWallPlaqueFromSlot,
  formatPlaqueStatValue,
  canVisitPlayerCabin,
  rotateFurniture90,
  type PlacedCabinFurniture,
} from './parchmentMapAndCabin';

test('Parchment map covers only the 3 real zones with exact names, subtitles, and 60 magma species', () => {
  const realms = new Set(PARCHMENT_ISLANDS.map((i) => i.realm));
  assert.equal(realms.has('earth'), true);
  assert.equal(realms.has('underworld'), true);
  assert.equal(realms.has('sky'), true);
  assert.equal(PARCHMENT_ISLANDS.length, 3);
  assert.deepEqual(
    PARCHMENT_ISLANDS.map((i) => i.id),
    ['earth_dock', 'underworld_volcanic', 'sky_sanctuary']
  );

  // Exact Spanish names & subtitles requested
  assert.equal(PARCHMENT_ISLANDS[0].nameEs, 'Río y Muelle junto al Río');
  assert.equal(PARCHMENT_ISLANDS[0].subtitleEs, 'Zona Uno — Río y Gran Mercado');
  assert.equal(PARCHMENT_ISLANDS[0].speciesLabelEs, '70 Especies de Río');
  assert.equal(PARCHMENT_ISLANDS[0].environmentVisual, 'river_dock');

  assert.equal(PARCHMENT_ISLANDS[1].nameEs, 'Inframundo Volcánico');
  assert.equal(PARCHMENT_ISLANDS[1].subtitleEs, 'Zona Dos — Volcán con Magma');
  assert.equal(PARCHMENT_ISLANDS[1].speciesLabelEs, '60 Especies de Magma');
  assert.equal(PARCHMENT_ISLANDS[1].environmentVisual, 'volcanic_underworld');

  // Sky Sanctuary: marked Coming Soon for the next update and cannot be entered yet
  assert.equal(PARCHMENT_ISLANDS[2].environmentVisual, 'celestial_sky');
  assert.equal(PARCHMENT_ISLANDS[2].comingSoonLocked, true);
  assert.match(PARCHMENT_ISLANDS[2].subtitleEs, /COMING SOON/i);
  assert.match(PARCHMENT_ISLANDS[2].subtitleEn, /COMING SOON/i);
  assert.equal(PARCHMENT_ISLANDS[2].requirements.minLevel, 20);
  assert.equal(PARCHMENT_ISLANDS[2].requirements.minCatches, 800);
  assert.equal(PARCHMENT_ISLANDS[2].requirements.coinCost, 10000);
});

test('Progressive zone visibility shows unlocked Earth Dock, next_question Underworld, and silhouetted Sky', () => {
  const evaluated = getParchmentIslandsVisibility(['earth_dock'], {
    level: 3,
    totalCatches: 10,
    goldMasteries: 0,
    platinumMasteries: 0,
    underworldUnlocked: false,
  });

  // First zone (Río y Muelle junto al Río) is unlocked
  assert.equal(evaluated[0].island.id, 'earth_dock');
  assert.equal(evaluated[0].visibility, 'unlocked');

  // Second real zone (Inframundo Volcánico) is next_question ('?') and shows missing requirements
  assert.equal(evaluated[1].island.id, 'underworld_volcanic');
  assert.equal(evaluated[1].visibility, 'next_question');
  assert.equal(evaluated[1].canUnlockNow, false);
  assert.ok(evaluated[1].missingRequirementsEs.length > 0);

  // Third zone (Santuario del Cielo) is silhouetted and cannot be entered
  assert.equal(evaluated[2].island.id, 'sky_sanctuary');
  assert.equal(evaluated[2].visibility, 'silhouetted');
  assert.equal(evaluated[2].canUnlockNow, false);
});

test('Sky Sanctuary stays Coming Soon locked and unenterable even if requirements or skyUnlocked are met', () => {
  // Even meeting Lv 20 + 800 catches + 10,000 coins keeps canUnlockNow=false while Coming Soon
  const readyProgress = getParchmentIslandsVisibility(['earth_dock', 'underworld_volcanic'], {
    level: 20,
    totalCatches: 800,
    goldMasteries: 0,
    platinumMasteries: 0,
    underworldUnlocked: true,
    skyUnlocked: false,
    coins: 10000,
  });
  assert.equal(readyProgress[2].island.id, 'sky_sanctuary');
  assert.equal(readyProgress[2].island.comingSoonLocked, true);
  assert.equal(readyProgress[2].visibility, 'next_question');
  assert.equal(readyProgress[2].canUnlockNow, false);

  // Even if skyUnlocked was previously saved, comingSoonLocked keeps it locked and unenterable
  const prevSaved = getParchmentIslandsVisibility(['earth_dock', 'underworld_volcanic', 'sky_sanctuary'], {
    level: 25,
    totalCatches: 1200,
    goldMasteries: 5,
    platinumMasteries: 2,
    underworldUnlocked: true,
    skyUnlocked: true,
    coins: 50000,
  });
  assert.notEqual(prevSaved[2].visibility, 'unlocked');
  assert.equal(prevSaved[2].canUnlockNow, false);
});

test('Free manual cabin floor clamping keeps arbitrary dragged furniture inside the floor trapezoid', () => {
  const exact = clampCabinFloorPoint(37.4, 66.2);
  assert.equal(exact.xPercent, 37.4);
  assert.equal(exact.yPercent, 66.2);

  // Out-of-bounds wall/ceiling drag clamps cleanly onto the back edge of the floor
  const clampedTop = clampCabinFloorPoint(2, 10);
  assert.equal(clampedTop.yPercent, 52);
  assert.equal(clampedTop.xPercent, 20);

  const resolved = resolveCabinFurnitureFloorPos({
    instanceId: 'free_1',
    furnitureId: 'pc_gamer_rgb',
    gridX: 0,
    gridZ: 0,
    rotationDeg: 0,
    freeXPercent: 63.5,
    freeYPercent: 74.25,
  });
  assert.equal(resolved.xPercent, 63.5);
  assert.equal(resolved.yPercent, 74.25);
});

test('Furniture catalog includes beds, tables, chairs, rugs, RGB Gamer PC, and Polystation 5 parody console', () => {
  const ids = new Set(CABIN_FURNITURE_CATALOG.map((item) => item.id));
  assert.equal(ids.has('bed_rustic'), true);
  assert.equal(ids.has('pc_gamer_rgb'), true);
  assert.equal(ids.has('console_polystation5'), true);
  assert.equal(ids.has('table_oak'), true);
  assert.equal(ids.has('chair_cozy'), true);
  assert.equal(ids.has('rug_nordic'), true);
  assert.equal(ids.has('bookshelf_pine'), true);
  assert.equal(ids.has('painting_sunset'), true);
});

test('Forest cabin unlocks automatically whenever Underworld is unlocked or visited', () => {
  assert.equal(
    shouldUnlockForestCabin({
      alreadyUnlocked: false,
      hasVisitedUnderworld: false,
      underworldUnlocked: false,
      currentWorld: 'river',
    }),
    false
  );

  assert.equal(
    shouldUnlockForestCabin({
      alreadyUnlocked: false,
      hasVisitedUnderworld: false,
      underworldUnlocked: true,
      currentWorld: 'river',
    }),
    true
  );

  assert.equal(
    shouldUnlockForestCabin({
      alreadyUnlocked: false,
      hasVisitedUnderworld: true,
      underworldUnlocked: true,
      currentWorld: 'underworld',
    }),
    true
  );

  assert.equal(
    shouldUnlockForestCabin({
      alreadyUnlocked: true,
      hasVisitedUnderworld: false,
      underworldUnlocked: false,
      currentWorld: 'river',
    }),
    true
  );
});

test('Cabin floor grid placement validates bounds, prevents collisions, and allows items over rugs', () => {
  const placed: PlacedCabinFurniture[] = [
    {
      instanceId: 'inst_1',
      furnitureId: 'table_oak',
      gridX: 0,
      gridZ: 0,
      rotationDeg: 0,
    },
  ];

  const colliding = validateFurniturePlacement(
    {
      instanceId: 'inst_2',
      furnitureId: 'chair_cozy',
      gridX: 1,
      gridZ: 0,
      rotationDeg: 0,
    },
    placed
  );
  assert.equal(colliding.valid, false);
  assert.equal(colliding.reason, 'collision');

  const rugUnderTable = validateFurniturePlacement(
    {
      instanceId: 'inst_rug',
      furnitureId: 'rug_nordic',
      gridX: 0,
      gridZ: 0,
      rotationDeg: 0,
    },
    placed
  );
  assert.equal(rugUnderTable.valid, true);

  const outOfBounds = validateFurniturePlacement(
    {
      instanceId: 'inst_3',
      furnitureId: 'table_oak',
      gridX: 3,
      gridZ: 0,
      rotationDeg: 0,
    },
    placed
  );
  assert.equal(outOfBounds.valid, false);
  assert.equal(outOfBounds.reason, 'out_of_bounds');

  const rotatedFits = validateFurniturePlacement(
    {
      instanceId: 'inst_3',
      furnitureId: 'table_oak',
      gridX: 3,
      gridZ: 0,
      rotationDeg: rotateFurniture90(0),
    },
    placed
  );
  assert.equal(rotatedFits.valid, true);
});

test('Wall stat plaques are placed manually, moved between slots, and formatted accurately', () => {
  let plaques = placeWallPlaqueOnSlot([], 'plaque_gold_mastery', 'back_left');
  assert.equal(plaques.length, 1);
  assert.deepEqual(plaques[0], {
    slotId: 'back_left',
    plaqueId: 'plaque_gold_mastery',
  });

  plaques = placeWallPlaqueOnSlot(plaques, 'plaque_gold_mastery', 'back_right');
  assert.equal(plaques.length, 1);
  assert.equal(plaques[0].slotId, 'back_right');

  plaques = placeWallPlaqueOnSlot(plaques, 'plaque_platinum_mastery', 'back_right');
  assert.equal(plaques.length, 1);
  assert.equal(plaques[0].plaqueId, 'plaque_platinum_mastery');

  plaques = removeWallPlaqueFromSlot(plaques, 'back_right');
  assert.equal(plaques.length, 0);

  const formatted = formatPlaqueStatValue(
    'plaque_leaderboard_rank',
    {
      goldMasteries: 4,
      platinumMasteries: 2,
      hoursPlayed: 12.5,
      coins: 9500,
      leaderboardRank: 3,
      totalCatches: 420,
    },
    'es'
  );
  assert.equal(formatted.valueText, '#3');
});

test('Visiting cabins is strictly restricted to friends and clan members', () => {
  const friendUids = ['friend_1', 'friend_2'];
  const clanMemberUids = ['clan_1', 'clan_2'];

  assert.equal(
    canVisitPlayerCabin({
      visitorUid: 'me',
      targetUid: 'friend_1',
      friendUids,
      clanMemberUids,
    }),
    true
  );

  assert.equal(
    canVisitPlayerCabin({
      visitorUid: 'me',
      targetUid: 'clan_2',
      friendUids,
      clanMemberUids,
    }),
    true
  );

  assert.equal(
    canVisitPlayerCabin({
      visitorUid: 'me',
      targetUid: 'random_stranger_99',
      friendUids,
      clanMemberUids,
    }),
    false
  );
});
