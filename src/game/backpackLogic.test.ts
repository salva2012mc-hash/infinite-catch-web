import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MIN_BACKPACK_CAPACITY,
  MAX_BACKPACK_CAPACITY,
  sanitizeBackpackCapacity,
  isBackpackFull,
  getRemainingBackpackSlots,
  canStoreCatchInBackpack,
  canStartOrContinueFishingAction,
  clampInventoryToCapacity,
  tryAddCatchToBackpack,
  getBackpackUpgradeInfo,
} from './backpackLogic';

test('sanitizeBackpackCapacity clamps invalid, negative, and oversized values to [10, 100]', () => {
  assert.equal(sanitizeBackpackCapacity(undefined), MIN_BACKPACK_CAPACITY);
  assert.equal(sanitizeBackpackCapacity(null), MIN_BACKPACK_CAPACITY);
  assert.equal(sanitizeBackpackCapacity(Number.NaN), MIN_BACKPACK_CAPACITY);
  assert.equal(sanitizeBackpackCapacity(Infinity), MIN_BACKPACK_CAPACITY);
  assert.equal(sanitizeBackpackCapacity(0), MIN_BACKPACK_CAPACITY);
  assert.equal(sanitizeBackpackCapacity(-25), MIN_BACKPACK_CAPACITY);
  assert.equal(sanitizeBackpackCapacity(9.9), MIN_BACKPACK_CAPACITY);
  assert.equal(sanitizeBackpackCapacity(15.7), 15);
  assert.equal(sanitizeBackpackCapacity(100), MAX_BACKPACK_CAPACITY);
  assert.equal(sanitizeBackpackCapacity(250), MAX_BACKPACK_CAPACITY);
});

test('isBackpackFull and getRemainingBackpackSlots accurately track boundary states', () => {
  assert.equal(isBackpackFull(0, 10), false);
  assert.equal(getRemainingBackpackSlots(0, 10), 10);

  assert.equal(isBackpackFull(9, 10), false);
  assert.equal(getRemainingBackpackSlots(9, 10), 1);

  assert.equal(isBackpackFull(10, 10), true);
  assert.equal(getRemainingBackpackSlots(10, 10), 0);

  assert.equal(isBackpackFull(14, 10), true);
  assert.equal(getRemainingBackpackSlots(14, 10), 0);
  assert.equal(canStoreCatchInBackpack(10, 10), false);
  assert.equal(canStoreCatchInBackpack(9, 10), true);
});

test('tryAddCatchToBackpack allows filling exactly to capacity and blocks any overflow', () => {
  let inv: string[] = [];
  for (let i = 1; i <= 10; i++) {
    const res = tryAddCatchToBackpack(inv, `fish-${i}`, 10);
    assert.equal(res.added, true);
    assert.equal(res.reason, 'added');
    assert.equal(res.nextInventory.length, i);
    assert.equal(res.isFullAfter, i === 10);
    inv = res.nextInventory;
  }

  // Attempting to add an 11th catch when at 10/10 must fail cleanly without exceeding capacity
  const overflowAttempt = tryAddCatchToBackpack(inv, 'fish-11', 10);
  assert.equal(overflowAttempt.added, false);
  assert.equal(overflowAttempt.reason, 'backpack_full');
  assert.equal(overflowAttempt.isFullAfter, true);
  assert.equal(overflowAttempt.nextInventory.length, 10);
  assert.equal(overflowAttempt.nextInventory.includes('fish-11'), false);
});

test('tryAddCatchToBackpack clamps corrupted oversized inventory and still blocks additions', () => {
  const corrupted = Array.from({ length: 13 }, (_, i) => `fish-${i + 1}`);
  const res = tryAddCatchToBackpack(corrupted, 'fish-14', 10);
  assert.equal(res.added, false);
  assert.equal(res.reason, 'backpack_full');
  assert.equal(res.nextInventory.length, 10);
  assert.equal(res.nextInventory.includes('fish-14'), false);
});

test('canStartOrContinueFishingAction blocks IDLE, CAUGHT, MISSED, and BITING when full, but unlocks on sell or upgrade', () => {
  for (const phase of ['IDLE', 'CAUGHT', 'MISSED', 'BITING'] as const) {
    const blocked = canStartOrContinueFishingAction({
      phase,
      inventoryLength: 10,
      capacity: 10,
    });
    assert.equal(blocked.allowed, false);
    assert.equal(blocked.reason, 'backpack_full');
  }

  // Early pull while WAITING stays allowed so the player can cancel back to IDLE cleanly
  assert.deepEqual(
    canStartOrContinueFishingAction({
      phase: 'WAITING',
      inventoryLength: 10,
      capacity: 10,
    }),
    { allowed: true, reason: 'ok' }
  );

  // Selling 1 fish (9/10) immediately unlocks fishing
  assert.deepEqual(
    canStartOrContinueFishingAction({
      phase: 'IDLE',
      inventoryLength: 9,
      capacity: 10,
    }),
    { allowed: true, reason: 'ok' }
  );

  // Upgrading backpack capacity (10/11) immediately unlocks fishing
  assert.deepEqual(
    canStartOrContinueFishingAction({
      phase: 'CAUGHT',
      inventoryLength: 10,
      capacity: 11,
    }),
    { allowed: true, reason: 'ok' }
  );
});

test('clampInventoryToCapacity and getBackpackUpgradeInfo respect [10, 100] limits', () => {
  assert.equal(clampInventoryToCapacity([1, 2, 3], 10).length, 3);
  assert.equal(
    clampInventoryToCapacity(
      Array.from({ length: 15 }, (_, i) => i),
      10
    ).length,
    10
  );

  assert.deepEqual(getBackpackUpgradeInfo(10), {
    maxed: false,
    step: 1,
    cost: 100,
  });
  assert.deepEqual(getBackpackUpgradeInfo(50), {
    maxed: false,
    step: 2,
    cost: 500,
  });
  assert.deepEqual(getBackpackUpgradeInfo(52), {
    maxed: false,
    step: 2,
    cost: 520,
  });
  assert.deepEqual(getBackpackUpgradeInfo(100), {
    maxed: true,
    step: 0,
    cost: 0,
  });
});
