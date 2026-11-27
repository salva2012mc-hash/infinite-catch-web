import test from 'node:test';
import assert from 'node:assert/strict';
import {
  OG_OFFER_BASE_DAYS,
  OG_OFFER_EXTRA_DAYS,
  OG_OFFER_DURATION_DAYS,
  OG_OFFER_START_MS,
  OG_OFFER_END_MS,
  OG_OFFER_DURATION_MS,
  OG_OFFER_MIN_RELEASE_MS,
  isOgOfferActive,
  getOgOfferRemainingMs,
  formatOgOfferRemaining,
  resolveEffectiveOgNowMs,
  canClaimOgRod,
} from './ogOffer';

test('OG rod offer lasts 20 days total (5 base days + 15 extra days)', () => {
  assert.equal(OG_OFFER_BASE_DAYS, 5);
  assert.equal(OG_OFFER_EXTRA_DAYS, 15);
  assert.equal(OG_OFFER_DURATION_DAYS, 20);
  assert.equal(OG_OFFER_END_MS - OG_OFFER_START_MS, OG_OFFER_DURATION_MS);
  assert.equal(OG_OFFER_DURATION_MS, 20 * 24 * 60 * 60 * 1000);
  assert.equal(OG_OFFER_END_MS, 1796941800000);
});

test('isOgOfferActive returns true before deadline and false at or after deadline', () => {
  assert.equal(isOgOfferActive(OG_OFFER_START_MS), true);
  assert.equal(isOgOfferActive(OG_OFFER_END_MS - 1), true);
  assert.equal(isOgOfferActive(OG_OFFER_END_MS), false);
  assert.equal(isOgOfferActive(OG_OFFER_END_MS + 60_000), false);
});

test('formatOgOfferRemaining formats remaining days, hours, minutes, seconds, and expired state', () => {
  assert.equal(formatOgOfferRemaining(OG_OFFER_START_MS), '20d 0h 00m');
  assert.equal(formatOgOfferRemaining(OG_OFFER_END_MS - (2 * 3600 + 5 * 60 + 9) * 1000), '2h 05m 09s');
  assert.equal(formatOgOfferRemaining(OG_OFFER_END_MS - 95_000), '1m 35s');
  assert.equal(formatOgOfferRemaining(OG_OFFER_END_MS - 12_000), '12s');
  assert.equal(getOgOfferRemainingMs(OG_OFFER_END_MS), 0);
  assert.equal(formatOgOfferRemaining(OG_OFFER_END_MS), 'Oferta expirada');
});

test('resolveEffectiveOgNowMs resists backward local clock tampering and respects monotonic/server floor', () => {
  // Rolling local clock backward before release floor stays clamped at release floor
  const rolledBack = resolveEffectiveOgNowMs({
    clientNowMs: OG_OFFER_START_MS,
    storedMaxMs: 0,
  });
  assert.equal(rolledBack, OG_OFFER_MIN_RELEASE_MS);

  // Rolling local clock backward after a higher observed timestamp keeps stored monotonic max
  const storedHigh = OG_OFFER_END_MS - 10_000;
  const tamperedClient = resolveEffectiveOgNowMs({
    clientNowMs: OG_OFFER_START_MS,
    storedMaxMs: storedHigh,
  });
  assert.equal(tamperedClient, storedHigh);

  // Server timestamp past expiry overrides tampered early client & stored timestamps
  const serverExpired = resolveEffectiveOgNowMs({
    clientNowMs: OG_OFFER_START_MS,
    storedMaxMs: OG_OFFER_MIN_RELEASE_MS,
    serverNowMs: OG_OFFER_END_MS + 5_000,
  });
  assert.equal(serverExpired, OG_OFFER_END_MS + 5_000);
  assert.equal(isOgOfferActive(serverExpired), false);
});

test('expiredLocked permanently blocks claiming even if client clock is rolled back', () => {
  const effectiveAfterLatch = resolveEffectiveOgNowMs({
    clientNowMs: OG_OFFER_START_MS,
    storedMaxMs: OG_OFFER_MIN_RELEASE_MS,
    expiredLocked: true,
  });
  assert.equal(effectiveAfterLatch >= OG_OFFER_END_MS, true);
  assert.equal(isOgOfferActive(effectiveAfterLatch), false);
  assert.equal(
    canClaimOgRod({
      effectiveNowMs: OG_OFFER_START_MS,
      hasClaimed: false,
      expiredLocked: true,
    }),
    false
  );
  assert.equal(
    canClaimOgRod({
      effectiveNowMs: OG_OFFER_END_MS - 60_000,
      hasClaimed: false,
      expiredLocked: false,
    }),
    true
  );
  assert.equal(
    canClaimOgRod({
      effectiveNowMs: OG_OFFER_END_MS - 60_000,
      hasClaimed: true,
      expiredLocked: false,
    }),
    false
  );
});

