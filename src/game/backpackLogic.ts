import type { FishingPhase } from './fishingLogic';

export const MIN_BACKPACK_CAPACITY = 10;
export const MAX_BACKPACK_CAPACITY = 100;

export function sanitizeBackpackCapacity(raw: unknown): number {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) {
    return MIN_BACKPACK_CAPACITY;
  }
  return Math.min(
    MAX_BACKPACK_CAPACITY,
    Math.max(MIN_BACKPACK_CAPACITY, Math.floor(raw))
  );
}

export function isBackpackFull(inventoryLength: number, capacity: number): boolean {
  const safeCap = sanitizeBackpackCapacity(capacity);
  const safeLen =
    typeof inventoryLength === 'number' && Number.isFinite(inventoryLength)
      ? Math.max(0, Math.floor(inventoryLength))
      : 0;
  return safeLen >= safeCap;
}

export function getRemainingBackpackSlots(
  inventoryLength: number,
  capacity: number
): number {
  const safeCap = sanitizeBackpackCapacity(capacity);
  const safeLen =
    typeof inventoryLength === 'number' && Number.isFinite(inventoryLength)
      ? Math.max(0, Math.floor(inventoryLength))
      : 0;
  return Math.max(0, safeCap - safeLen);
}

export function canStoreCatchInBackpack(
  inventoryLength: number,
  capacity: number
): boolean {
  return !isBackpackFull(inventoryLength, capacity);
}

export function canStartOrContinueFishingAction(params: {
  phase: FishingPhase;
  inventoryLength: number;
  capacity: number;
}): { allowed: boolean; reason: 'ok' | 'backpack_full' | 'busy_casting' } {
  if (params.phase === 'CASTING') {
    return { allowed: false, reason: 'busy_casting' };
  }
  // Pulling early while waiting only cancels back to IDLE and never stores a catch.
  if (params.phase === 'WAITING') {
    return { allowed: true, reason: 'ok' };
  }
  if (isBackpackFull(params.inventoryLength, params.capacity)) {
    return { allowed: false, reason: 'backpack_full' };
  }
  return { allowed: true, reason: 'ok' };
}

export function clampInventoryToCapacity<T>(
  inventory: readonly T[],
  capacity: number
): T[] {
  const safeCap = sanitizeBackpackCapacity(capacity);
  if (inventory.length > safeCap) {
    return inventory.slice(0, safeCap);
  }
  return [...inventory];
}

export function tryAddCatchToBackpack<T>(
  inventory: readonly T[],
  caught: T,
  capacity: number
): {
  added: boolean;
  nextInventory: T[];
  isFullAfter: boolean;
  reason: 'added' | 'backpack_full';
} {
  const safeCap = sanitizeBackpackCapacity(capacity);
  if (inventory.length >= safeCap) {
    return {
      added: false,
      nextInventory: clampInventoryToCapacity(inventory, safeCap),
      isFullAfter: true,
      reason: 'backpack_full',
    };
  }
  const nextInventory = [caught, ...inventory];
  return {
    added: true,
    nextInventory,
    isFullAfter: nextInventory.length >= safeCap,
    reason: 'added',
  };
}

export function getBackpackUpgradeInfo(capacity: number): {
  maxed: boolean;
  step: number;
  cost: number;
} {
  const safeCap = sanitizeBackpackCapacity(capacity);
  if (safeCap >= MAX_BACKPACK_CAPACITY) {
    return { maxed: true, step: 0, cost: 0 };
  }
  if (safeCap < 50) {
    return {
      maxed: false,
      step: 1,
      cost: 100 + (safeCap - MIN_BACKPACK_CAPACITY) * 10,
    };
  }
  return {
    maxed: false,
    step: 2,
    cost: 500 + Math.floor((safeCap - 50) / 2) * 20,
  };
}
