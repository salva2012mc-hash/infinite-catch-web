import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateFriendUsername,
  validatePlayerName,
  sanitizePlayerNameWithFallback,
  sanitizePlayerGender,
  getDefaultPlayerName,
  generateDeterministicFriend,
  calculateBestFriendScore,
  formatLongTime,
  sanitizeEquippedCosmetics,
  validateFriendRequestAttempt,
  sortIncomingFriendRequests,
  type FriendRequestRecord,
} from './friendsLogic';
import {
  ALL_FISH,
  COSMETICS_CATALOG,
  PLATINUM_SHIRT_COSMETICS,
  getMissingPlatinumFishShirts,
  getPlatinumFishShirtId,
  getPlatinumFishShirtSpeciesId,
  isPlatinumFishShirtId,
} from './pokemonData';

test('validates normal friend usernames accurately', () => {
  assert.equal(validateFriendUsername('Carlos').valid, true);
  assert.equal(validateFriendUsername('María José').valid, true);
  assert.equal(validateFriendUsername('Pescador_99').valid, true);
  assert.equal(validateFriendUsername('Nico-Fishing').valid, true);
});

test('rejects profanities and offensive names', () => {
  assert.equal(validateFriendUsername('puta').valid, false);
  assert.equal(validateFriendUsername('mierda_pro').valid, false);
  assert.equal(validateFriendUsername('cabron').valid, false);
  assert.equal(validateFriendUsername('pendejo99').valid, false);
  assert.equal(validateFriendUsername('asshole').valid, false);
});

test('rejects usernames with invalid length or characters', () => {
  assert.equal(validateFriendUsername('a').valid, false); // too short
  assert.equal(validateFriendUsername('123456789012345678901').valid, false); // too long
  assert.equal(validateFriendUsername('12345').valid, false); // no letters
  assert.equal(validateFriendUsername('***###').valid, false); // special characters
});

test('validatePlayerName and sanitizePlayerNameWithFallback enforce clean names and fallback', () => {
  assert.equal(validatePlayerName('  Ana   Mar ', 'es').cleanName, 'Ana Mar');
  assert.equal(validatePlayerName('Lu', 'en').valid, true);
  assert.equal(validatePlayerName('A', 'es').valid, false);
  assert.equal(validatePlayerName('p.u.t.a', 'es').valid, false);
  assert.equal(validatePlayerName('f u c k', 'en').valid, false);
  assert.equal(validatePlayerName('c4br0n', 'es').valid, false);
  assert.equal(validatePlayerName('99999', 'en').valid, false);

  assert.equal(sanitizePlayerNameWithFallback('puta', 'female', 'es'), 'Pescadora');
  assert.equal(sanitizePlayerNameWithFallback('asshole', 'male', 'en'), 'Angler');
  assert.equal(sanitizePlayerNameWithFallback('   Lucía  ', 'female', 'es'), 'Lucía');
  assert.equal(sanitizePlayerGender('female'), 'female');
  assert.equal(sanitizePlayerGender('other'), 'male');
  assert.equal(getDefaultPlayerName('female', 'es'), 'Pescadora');
  assert.equal(getDefaultPlayerName('male', 'es'), 'Pescador');
});

test('generateDeterministicFriend generates consistent stats, profile metrics, skin, and valid avatar', () => {
  const validIds = new Set(COSMETICS_CATALOG.map((c) => c.id));
  const f1 = generateDeterministicFriend('Mateo');
  const f2 = generateDeterministicFriend('Mateo');
  assert.equal(f1.username, 'Mateo');
  assert.equal(f1.avatar, f2.avatar);
  assert.equal(f1.catches, f2.catches);
  assert.equal(f1.money, f2.money);
  assert.equal(f1.bestFishId, f2.bestFishId);
  assert.equal(f1.discoveredCount, f2.discoveredCount);
  assert.deepEqual(f1.equippedCosmetics, f2.equippedCosmetics);
  assert.ok(Array.isArray(f1.equippedCosmetics) && f1.equippedCosmetics.length > 0);
  for (const cid of f1.equippedCosmetics ?? []) {
    assert.ok(validIds.has(cid), `Unexpected cosmetic id: ${cid}`);
  }
  assert.ok(f1.money > 0);
  assert.ok(f1.catches > 0);
  assert.ok(f1.timeSeconds > 0);
  assert.ok((f1.bestFishId ?? 0) > 0);
  assert.ok((f1.discoveredCount ?? 0) > 0);
});

test('sanitizeEquippedCosmetics keeps valid unique cosmetic IDs including Platinum fish shirts and strips invalid or removed values', () => {
  const cleaned = sanitizeEquippedCosmetics([
    'suit_wizard',
    'invalid_item',
    'suit_wizard',
    42,
    'rod_og',
    'shirt_blue',
    'hat_fish_1',
    'shirt_platinum_fish_1',
    'hat_fish_99999',
    'shirt_platinum_fish_99999',
  ]);
  assert.deepEqual(cleaned, ['suit_wizard', 'rod_og', 'shirt_blue', 'shirt_platinum_fish_1']);
  assert.deepEqual(sanitizeEquippedCosmetics('not-an-array'), []);
});

test('Platinum Mastery light-blue I LOVE fish t-shirts unlock cleanly at 100+ catches per species', () => {
  assert.equal(PLATINUM_SHIRT_COSMETICS.length, ALL_FISH.length);

  const missingShirts = getMissingPlatinumFishShirts(
    { 1: 99, 2: 100, 101: 125 },
    [getPlatinumFishShirtId(101)]
  );
  assert.deepEqual(missingShirts, ['shirt_platinum_fish_2']);
  assert.equal(isPlatinumFishShirtId('shirt_platinum_fish_2'), true);
  assert.equal(getPlatinumFishShirtSpeciesId('shirt_platinum_fish_2'), 2);
});

test('validateFriendRequestAttempt enforces Google sign-in, existing database user, and pending request rules', () => {
  const signedOut = validateFriendRequestAttempt({
    isGoogleSignedIn: false,
    currentUid: null,
    targetPlayer: { ownerUid: 'u2', username: 'Lucia' },
    friends: [],
    outgoingRequests: [],
    incomingRequests: [],
    lang: 'es',
  });
  assert.equal(signedOut.ok, false);

  const missingPlayer = validateFriendRequestAttempt({
    isGoogleSignedIn: true,
    currentUid: 'u1',
    targetPlayer: null,
    friends: [],
    outgoingRequests: [],
    incomingRequests: [],
    lang: 'es',
  });
  assert.equal(missingPlayer.ok, false);

  const selfReq = validateFriendRequestAttempt({
    isGoogleSignedIn: true,
    currentUid: 'u1',
    targetPlayer: { ownerUid: 'u1', username: 'Yo' },
    friends: [],
    outgoingRequests: [],
    incomingRequests: [],
    lang: 'es',
  });
  assert.equal(selfReq.ok, false);

  const pendingReq: FriendRequestRecord = {
    id: 'u2_u1',
    fromUid: 'u2',
    fromUsername: 'Lucia',
    fromAvatar: '🐟',
    toUid: 'u1',
    toUsername: 'Yo',
    toAvatar: '🎣',
    status: 'pending',
    createdAtMs: 100,
    updatedAtMs: 200,
  };

  const mutualAuto = validateFriendRequestAttempt({
    isGoogleSignedIn: true,
    currentUid: 'u1',
    targetPlayer: { ownerUid: 'u2', username: 'Lucia' },
    friends: [],
    outgoingRequests: [],
    incomingRequests: [pendingReq],
    lang: 'es',
  });
  assert.equal(mutualAuto.ok, true);
  assert.equal(mutualAuto.autoAcceptRequestId, 'u2_u1');

  const sorted = sortIncomingFriendRequests([
    pendingReq,
    { ...pendingReq, id: 'u3_u1', status: 'rejected', updatedAtMs: 999 },
    { ...pendingReq, id: 'u4_u1', fromUid: 'u4', updatedAtMs: 500 },
  ]);
  assert.deepEqual(
    sorted.map((r) => r.id),
    ['u4_u1', 'u2_u1']
  );
});

test('calculateBestFriendScore ranks favorite friend above higher base stats', () => {
  const regularFriend = {
    username: 'ProFisher',
    avatar: '🎣',
    catches: 800,
    money: 100000,
    timeSeconds: 50000,
    isFavorite: false,
  };

  const favoriteFriend = {
    username: 'Bestie',
    avatar: '🌟',
    catches: 50,
    money: 2000,
    timeSeconds: 1500,
    isFavorite: true,
  };

  assert.ok(
    calculateBestFriendScore(favoriteFriend) > calculateBestFriendScore(regularFriend)
  );
});

test('formatLongTime formats hours and minutes properly', () => {
  assert.equal(formatLongTime(45), '0m 45s');
  assert.equal(formatLongTime(125), '2m 5s');
  assert.equal(formatLongTime(3670), '1h 1m');
  assert.equal(formatLongTime(7300), '2h 1m');
});

