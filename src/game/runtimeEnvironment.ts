/**
 * Shared Web vs. Wrapped App (Play Store / Capacitor / Android WebView / TWA / Standalone)
 * environment detection for Infinite Catch.
 *
 * Keeps one unified codebase across infinite-catch.netlify.app (Web Mode)
 * and packaged Android / Play Store builds (App Mode).
 */

export type RuntimeMode = 'web' | 'app';

export type RuntimeSource =
  | 'query_app'
  | 'query_web'
  | 'session_override'
  | 'capacitor'
  | 'cordova'
  | 'android_bridge'
  | 'native_protocol'
  | 'android_twa_referrer'
  | 'android_webview_ua'
  | 'standalone_display'
  | 'browser';

export interface RuntimeEnvironmentSignals {
  search?: string;
  protocol?: string;
  referrer?: string;
  userAgent?: string;
  isCapacitorNative?: boolean;
  capacitorPlatform?: string | null;
  hasCordova?: boolean;
  hasAndroidBridge?: boolean;
  isPlayStoreAppFlag?: boolean;
  isDisplayModeStandalone?: boolean;
  isIosStandalone?: boolean;
  sessionOverride?: RuntimeMode | null;
}

export interface RuntimeContext {
  mode: RuntimeMode;
  isAppMode: boolean;
  isWebMode: boolean;
  source: RuntimeSource;
  /** Rich editorial guide portal below the title screen (enabled in Web Mode for AdSense). */
  shouldShowEditorialPortal: boolean;
  /** Lock accidental vertical page scrolling on the root viewport. */
  shouldLockViewportScroll: boolean;
}

const SESSION_APP_OVERRIDE_KEY = 'infinite_catch_runtime_mode_override';

const APP_QUERY_TRUE_VALUES = new Set(['1', 'true', 'yes', 'app', 'android', 'playstore', 'native', 'capacitor']);
const APP_QUERY_FALSE_VALUES = new Set(['0', 'false', 'no', 'web', 'browser']);

function buildContext(mode: RuntimeMode, source: RuntimeSource): RuntimeContext {
  const isAppMode = mode === 'app';
  return {
    mode,
    isAppMode,
    isWebMode: !isAppMode,
    source,
    shouldShowEditorialPortal: !isAppMode,
    shouldLockViewportScroll: isAppMode,
  };
}

function parseExplicitQueryOverride(search: string | undefined): RuntimeMode | null {
  if (!search) return null;
  try {
    const params = new URLSearchParams(search.startsWith('?') ? search : `?${search}`);
    const candidates = [
      params.get('app'),
      params.get('mode'),
      params.get('platform'),
      params.get('wrapper'),
    ];
    for (const raw of candidates) {
      if (raw === null) continue;
      const normalized = raw.trim().toLowerCase();
      if (APP_QUERY_TRUE_VALUES.has(normalized)) {
        return 'app';
      }
      if (APP_QUERY_FALSE_VALUES.has(normalized)) {
        return 'web';
      }
    }
  } catch {
    // Ignore malformed query strings
  }
  return null;
}

export function isAndroidWebViewUserAgent(userAgent: string | undefined): boolean {
  if (!userAgent) return false;
  // Standard Android WebView includes "; wv)" token, or explicit WebView marker
  return (
    /Android[^)]*;\s*wv\b/i.test(userAgent) ||
    /\bAndroid\b.*\bVersion\/\d+\.\d+\b.*\bChrome\/[\d.]+\b/i.test(userAgent) ||
    /\bCapacitor\b/i.test(userAgent) ||
    /\bInfiniteCatchApp\b/i.test(userAgent)
  );
}

/**
 * Pure, deterministic detector for App Mode vs. Web Mode.
 */
export function detectRuntimeContext(signals: RuntimeEnvironmentSignals): RuntimeContext {
  // 1. Explicit URL query override (?app=1, ?mode=app, ?platform=android, or ?app=0 / ?mode=web)
  const queryOverride = parseExplicitQueryOverride(signals.search);
  if (queryOverride === 'app') {
    return buildContext('app', 'query_app');
  }
  if (queryOverride === 'web') {
    return buildContext('web', 'query_web');
  }

  // 2. Native Capacitor wrapper (Android / iOS)
  const capPlatform = (signals.capacitorPlatform || '').toLowerCase();
  if (signals.isCapacitorNative === true || capPlatform === 'android' || capPlatform === 'ios') {
    return buildContext('app', 'capacitor');
  }

  // 3. Cordova wrapper
  if (signals.hasCordova === true) {
    return buildContext('app', 'cordova');
  }

  // 4. Explicit Android WebView JS bridge or injected Play Store flag
  if (signals.hasAndroidBridge === true || signals.isPlayStoreAppFlag === true) {
    return buildContext('app', 'android_bridge');
  }

  // 5. Native wrapper custom URI schemes
  const protocol = (signals.protocol || '').toLowerCase();
  if (
    protocol === 'capacitor:' ||
    protocol === 'ionic:' ||
    protocol === 'app:' ||
    protocol === 'file:'
  ) {
    return buildContext('app', 'native_protocol');
  }

  // 6. Google Play Trusted Web Activity (TWA) referrer
  const referrer = (signals.referrer || '').toLowerCase();
  if (referrer.startsWith('android-app://')) {
    return buildContext('app', 'android_twa_referrer');
  }

  // 7. Android WebView user-agent token
  if (isAndroidWebViewUserAgent(signals.userAgent)) {
    return buildContext('app', 'android_webview_ua');
  }

  // 8. Standalone / fullscreen installed app display mode
  if (signals.isDisplayModeStandalone === true || signals.isIosStandalone === true) {
    return buildContext('app', 'standalone_display');
  }

  // 9. Session-persisted override (e.g., returning from an OAuth redirect started with ?app=1)
  if (signals.sessionOverride === 'app') {
    return buildContext('app', 'session_override');
  }

  return buildContext('web', 'browser');
}

function readSessionOverride(): RuntimeMode | null {
  if (typeof window === 'undefined') return null;
  try {
    const val = window.sessionStorage.getItem(SESSION_APP_OVERRIDE_KEY);
    if (val === 'app' || val === 'web') return val;
  } catch {
    // Ignore restricted storage
  }
  return null;
}

function persistSessionOverride(mode: RuntimeMode | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (mode === null) {
      window.sessionStorage.removeItem(SESSION_APP_OVERRIDE_KEY);
    } else {
      window.sessionStorage.setItem(SESSION_APP_OVERRIDE_KEY, mode);
    }
  } catch {
    // Ignore restricted storage
  }
}

export function readBrowserRuntimeSignals(): RuntimeEnvironmentSignals {
  if (typeof window === 'undefined') {
    return {};
  }
  const w = window as unknown as Record<string, unknown>;
  const capacitor = w.Capacitor as
    | { isNativePlatform?: () => boolean; getPlatform?: () => string }
    | undefined;
  const isCapacitorNative =
    typeof capacitor?.isNativePlatform === 'function'
      ? Boolean(capacitor.isNativePlatform())
      : false;
  const capacitorPlatform =
    typeof capacitor?.getPlatform === 'function' ? String(capacitor.getPlatform()) : null;

  let isDisplayModeStandalone = false;
  if (typeof window.matchMedia === 'function') {
    try {
      isDisplayModeStandalone =
        window.matchMedia('(display-mode: standalone)').matches ||
        window.matchMedia('(display-mode: fullscreen)').matches ||
        window.matchMedia('(display-mode: minimal-ui)').matches;
    } catch {
      isDisplayModeStandalone = false;
    }
  }

  const nav = typeof navigator !== 'undefined'
    ? (navigator as Navigator & { standalone?: boolean })
    : undefined;

  const search = window.location?.search ?? '';
  const explicitQuery = parseExplicitQueryOverride(search);
  if (explicitQuery === 'app') {
    persistSessionOverride('app');
  } else if (explicitQuery === 'web') {
    persistSessionOverride(null);
  }

  return {
    search,
    protocol: window.location?.protocol ?? '',
    referrer: typeof document !== 'undefined' ? document.referrer : '',
    userAgent: nav?.userAgent ?? '',
    isCapacitorNative,
    capacitorPlatform,
    hasCordova: Boolean(w.cordova || w.Cordova),
    hasAndroidBridge: Boolean(w.AndroidBridge),
    isPlayStoreAppFlag: Boolean(w.isPlayStoreApp || w.__INFINITE_CATCH_APP__),
    isDisplayModeStandalone,
    isIosStandalone: nav?.standalone === true,
    sessionOverride: readSessionOverride(),
  };
}

/**
 * Resolves the live runtime context in the browser or native wrapper.
 */
export function getRuntimeContext(): RuntimeContext {
  return detectRuntimeContext(readBrowserRuntimeSignals());
}

/**
 * Checks whether a touch event target belongs to an intentionally scrollable panel/modal
 * or a range slider so our anti-overscroll lock never breaks modal scrolling or volume sliders.
 */
export function isTargetInsideScrollableArea(
  target: EventTarget | null,
  rootBoundary?: HTMLElement | null
): boolean {
  if (typeof HTMLElement === 'undefined' || !(target instanceof HTMLElement)) {
    return false;
  }

  // Always let native range sliders (music/SFX volume) and text inputs receive touchmove
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
    return true;
  }

  let el: HTMLElement | null = target;
  while (el && el !== rootBoundary && el !== document.body && el !== document.documentElement) {
    if (el.dataset?.scrollable === 'true') {
      return true;
    }
    const style = window.getComputedStyle(el);
    const overflowY = style.overflowY;
    const overflowX = style.overflowX;
    const canScrollY =
      (overflowY === 'auto' || overflowY === 'scroll') && el.scrollHeight > el.clientHeight + 1;
    const canScrollX =
      (overflowX === 'auto' || overflowX === 'scroll') && el.scrollWidth > el.clientWidth + 1;
    if (canScrollY || canScrollX) {
      return true;
    }
    el = el.parentElement;
  }
  return false;
}
