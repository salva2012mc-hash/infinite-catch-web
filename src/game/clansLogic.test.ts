import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_CLAN_MEMBERS,
  buildClanIconId,
  parseClanIconId,
  validateClanName,
  validateClanDescription,
  canEditClanInfo,
  canPromoteToVicePresident,
  canDemoteVicePresident,
  canTransferPresidency,
  canKickClanMember,
  canLeaveClan,
  canJoinClan,
  calculateClanTotalCatches,
  sortClansByTotalCatches,
  sortClanMembersByRank,
  type ClanRecord,
  type ClanMemberRecord,
} from './clansLogic';

test('MAX_CLAN_MEMBERS is 30 and joining stops strictly at 30', () => {
  assert.equal(MAX_CLAN_MEMBERS, 30);
  assert.equal(canJoinClan({ memberCount: 29 }, null), true);
  assert.equal(canJoinClan({ memberCount: 30 }, null), false);
  assert.equal(canJoinClan({ memberCount: 12 }, 'clan-1'), false);
});

test('clan name & description validation enforces bounds and profanity filter', () => {
  assert.equal(validateClanName('ab').valid, false);
  assert.equal(validateClanName('Pescadores del Norte').valid, true);
  assert.equal(validateClanName('12345').valid, false);
  assert.equal(validateClanName('PutaClan').valid, false);

  assert.equal(validateClanDescription('Solo buena onda y pesca').valid, true);
  assert.equal(validateClanDescription('x'.repeat(141)).valid, false);
  assert.equal(validateClanDescription('Aqui somos puta').valid, false);
});

test('clan role permissions strictly respect Presidente > Vicepresidente > Miembro', () => {
  assert.equal(canEditClanInfo('president'), true);
  assert.equal(canEditClanInfo('vice_president'), true);
  assert.equal(canEditClanInfo('member'), false);

  assert.equal(canPromoteToVicePresident('president', 'member'), true);
  assert.equal(canPromoteToVicePresident('vice_president', 'member'), false);
  assert.equal(canDemoteVicePresident('president', 'vice_president'), true);
  assert.equal(canDemoteVicePresident('vice_president', 'vice_president'), false);

  assert.equal(canTransferPresidency('president', 'u1', 'u2'), true);
  assert.equal(canTransferPresidency('president', 'u1', 'u1'), false);
  assert.equal(canTransferPresidency('vice_president', 'u1', 'u2'), false);

  // Kick permissions
  assert.equal(canKickClanMember('president', 'u1', 'vice_president', 'u2'), true);
  assert.equal(canKickClanMember('president', 'u1', 'member', 'u3'), true);
  assert.equal(canKickClanMember('president', 'u1', 'president', 'u1'), false);
  assert.equal(canKickClanMember('vice_president', 'u2', 'member', 'u3'), true);
  assert.equal(canKickClanMember('vice_president', 'u2', 'vice_president', 'u4'), false);
  assert.equal(canKickClanMember('vice_president', 'u2', 'president', 'u1'), false);
  assert.equal(canKickClanMember('member', 'u3', 'member', 'u4'), false);

  // Leave rules (president must transfer before leaving if others exist, or disband if alone)
  assert.deepEqual(canLeaveClan('president', 5), {
    allowed: false,
    disbandsClan: false,
    reason: 'must_transfer_presidency',
  });
  assert.deepEqual(canLeaveClan('president', 1), {
    allowed: true,
    disbandsClan: true,
  });
  assert.deepEqual(canLeaveClan('vice_president', 5), {
    allowed: true,
    disbandsClan: false,
  });
  assert.deepEqual(canLeaveClan('member', 2), {
    allowed: true,
    disbandsClan: false,
  });
});

test('clan total catches sums all member catches accurately and leaderboard sorts descending', () => {
  const members: ClanMemberRecord[] = [
    {
      ownerUid: 'u3',
      clanId: 'c1',
      username: 'Beta',
      avatar: '🐟',
      role: 'member',
      catches: 120,
      joinedAtMs: 1,
      updatedAtMs: 1,
    },
    {
      ownerUid: 'u1',
      clanId: 'c1',
      username: 'Alpha',
      avatar: '👑',
      role: 'president',
      catches: 50,
      joinedAtMs: 1,
      updatedAtMs: 1,
    },
    {
      ownerUid: 'u2',
      clanId: 'c1',
      username: 'Vice',
      avatar: '🎣',
      role: 'vice_president',
      catches: 230,
      joinedAtMs: 1,
      updatedAtMs: 1,
    },
  ];
  assert.equal(calculateClanTotalCatches(members), 400);
  assert.deepEqual(
    sortClanMembersByRank(members).map((m) => m.ownerUid),
    ['u1', 'u2', 'u3']
  );

  const clans: ClanRecord[] = [
    {
      id: 'c1',
      name: 'Hielo',
      nameLower: 'hielo',
      description: '',
      iconId: 'ice_1',
      presidentUid: 'u1',
      presidentUsername: 'Alpha',
      memberCount: 3,
      totalCatches: 400,
      createdAtMs: 1,
      updatedAtMs: 1,
    },
    {
      id: 'c2',
      name: 'Platino',
      nameLower: 'platino',
      description: '',
      iconId: 'platinum_18',
      presidentUid: 'u9',
      presidentUsername: 'Boss',
      memberCount: 10,
      totalCatches: 1500,
      createdAtMs: 1,
      updatedAtMs: 1,
    },
  ];
  assert.deepEqual(
    sortClansByTotalCatches(clans).map((c) => c.id),
    ['c2', 'c1']
  );

  assert.equal(buildClanIconId('platinum', 18), 'platinum_18');
  assert.deepEqual(parseClanIconId('abyss_114'), {
    frame: 'abyss',
    speciesId: 114,
  });
});
