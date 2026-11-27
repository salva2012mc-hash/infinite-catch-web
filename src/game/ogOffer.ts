import { Language } from './i18n';

export const OG_OFFER_START_ISO = '2026-11-20T14:30:00-08:00';
export const OG_OFFER_END_ISO = '2026-12-10T14:30:00-08:00';
export const OG_OFFER_BASE_DAYS = 5;
export const OG_OFFER_EXTRA_DAYS = 15;
export const OG_OFFER_DURATION_DAYS = OG_OFFER_BASE_DAYS + OG_OFFER_EXTRA_DAYS;
export const OG_OFFER_DURATION_MS = OG_OFFER_DURATION_DAYS * 24 * 60 * 60 * 1000;
export const OG_OFFER_START_MS = Date.parse(OG_OFFER_START_ISO);
export const OG_OFFER_END_MS = OG_OFFER_START_MS + OG_OFFER_DURATION_MS;
// Floor timestamp anchored to build extension date to block naive backward OS clock tampering
export const OG_OFFER_MIN_RELEASE_MS = Date.parse('2026-11-24T03:20:00-08:00');
export const OG_CLOCK_STORAGE_KEY = 'infinite_catch_og_clock_v1';

export interface OgClockState {
  maxObservedMs: number;
  expiredLocked: boolean;
}

export function isOgOfferActive(nowMs: number = Date.now()): boolean {
  return Number.isFinite(nowMs) && nowMs < OG_OFFER_END_MS;
}

export function getOgOfferRemainingMs(nowMs: number = Date.now()): number {
  if (!Number.isFinite(nowMs)) return 0;
  return Math.max(0, OG_OFFER_END_MS - nowMs);
}

export function loadOgClockState(): OgClockState {
  try {
    const raw = localStorage.getItem(OG_CLOCK_STORAGE_KEY);
    if (!raw) {
      return { maxObservedMs: OG_OFFER_MIN_RELEASE_MS, expiredLocked: false };
    }
    const parsed = JSON.parse(raw) as Partial<OgClockState> | null;
    const maxObservedMs =
      typeof parsed?.maxObservedMs === 'number' && Number.isFinite(parsed.maxObservedMs)
        ? Math.max(OG_OFFER_MIN_RELEASE_MS, parsed.maxObservedMs)
        : OG_OFFER_MIN_RELEASE_MS;
    const expiredLocked =
      Boolean(parsed?.expiredLocked) || maxObservedMs >= OG_OFFER_END_MS;
    return {
      maxObservedMs: expiredLocked ? Math.max(OG_OFFER_END_MS, maxObservedMs) : maxObservedMs,
      expiredLocked,
    };
  } catch {
    return { maxObservedMs: OG_OFFER_MIN_RELEASE_MS, expiredLocked: false };
  }
}

export function saveOgClockState(state: OgClockState): void {
  try {
    localStorage.setItem(OG_CLOCK_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export function resolveEffectiveOgNowMs(params: {
  clientNowMs: number;
  storedMaxMs: number;
  serverNowMs?: number | null;
  expiredLocked?: boolean;
  minReleaseMs?: number;
}): number {
  const minRelease =
    typeof params.minReleaseMs === 'number' && Number.isFinite(params.minReleaseMs)
      ? params.minReleaseMs
      : OG_OFFER_MIN_RELEASE_MS;
  const candidate = Math.max(
    minRelease,
    Number.isFinite(params.clientNowMs) ? params.clientNowMs : 0,
    Number.isFinite(params.storedMaxMs) ? params.storedMaxMs : 0,
    typeof params.serverNowMs === 'number' && Number.isFinite(params.serverNowMs)
      ? params.serverNowMs
      : 0
  );
  if (params.expiredLocked) {
    return Math.max(OG_OFFER_END_MS, candidate);
  }
  return candidate;
}

export function observeOgOfferClock(serverNowMs?: number | null): {
  effectiveNowMs: number;
  active: boolean;
  expiredLocked: boolean;
} {
  const prev = loadOgClockState();
  const effectiveNowMs = resolveEffectiveOgNowMs({
    clientNowMs: Date.now(),
    storedMaxMs: prev.maxObservedMs,
    serverNowMs,
    expiredLocked: prev.expiredLocked,
  });
  const expiredLocked = prev.expiredLocked || !isOgOfferActive(effectiveNowMs);
  const nextState: OgClockState = {
    maxObservedMs: expiredLocked ? Math.max(OG_OFFER_END_MS, effectiveNowMs) : effectiveNowMs,
    expiredLocked,
  };
  saveOgClockState(nextState);
  return {
    effectiveNowMs: nextState.maxObservedMs,
    active: !expiredLocked && isOgOfferActive(nextState.maxObservedMs),
    expiredLocked,
  };
}

export function latchOgOfferExpired(serverNowMs?: number | null): number {
  const prev = loadOgClockState();
  const lockedMs = Math.max(
    OG_OFFER_END_MS,
    prev.maxObservedMs,
    typeof serverNowMs === 'number' && Number.isFinite(serverNowMs) ? serverNowMs : 0
  );
  saveOgClockState({
    maxObservedMs: lockedMs,
    expiredLocked: true,
  });
  return lockedMs;
}

export function canClaimOgRod(params: {
  effectiveNowMs: number;
  hasClaimed: boolean;
  expiredLocked?: boolean;
}): boolean {
  if (params.hasClaimed || params.expiredLocked) return false;
  return isOgOfferActive(params.effectiveNowMs);
}

export async function syncServerOgNowMs(): Promise<number | null> {
  if (typeof fetch !== 'function') return null;
  for (const target of ['./', './index.html']) {
    try {
      const response = await fetch(target, {
        method: 'HEAD',
        cache: 'no-store',
      });
      const dateHeader = response.headers.get('date');
      if (dateHeader) {
        const parsed = Date.parse(dateHeader);
        if (Number.isFinite(parsed) && parsed > 0) {
          return parsed;
        }
      }
    } catch {
      // ignore offline or restricted header errors
    }
  }
  return null;
}

export function formatOgOfferRemaining(nowMs: number = Date.now(), lang: Language = 'es'): string {
  const remainingMs = getOgOfferRemainingMs(nowMs);
  if (remainingMs <= 0) {
    return lang === 'en' ? 'Offer expired' : 'Oferta expirada';
  }

  const totalSeconds = Math.ceil(remainingMs / 1000);
  const days = Math.floor(totalSeconds / 86_400);
  const hours = Math.floor((totalSeconds % 86_400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (days >= 1) {
    return `${days}d ${hours}h ${String(minutes).padStart(2, '0')}m`;
  }
  if (hours >= 1) {
    return `${hours}h ${String(minutes).padStart(2, '0')}m ${String(seconds).padStart(2, '0')}s`;
  }
  if (minutes >= 1) {
    return `${minutes}m ${String(seconds).padStart(2, '0')}s`;
  }
  return `${seconds}s`;
}

