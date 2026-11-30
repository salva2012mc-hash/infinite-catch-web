import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectRuntimeContext,
  isAndroidWebViewUserAgent,
} from './runtimeEnvironment.ts';

test('standard desktop and mobile browsers resolve to Web Mode with editorial portal enabled', () => {
  const desktop = detectRuntimeContext({
    protocol: 'https:',
    search: '',
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36',
  });
  assert.equal(desktop.mode, 'web');
  assert.equal(desktop.isWebMode, true);
  assert.equal(desktop.isAppMode, false);
  assert.equal(desktop.shouldShowEditorialPortal, true);
  assert.equal(desktop.shouldLockViewportScroll, false);
  assert.equal(desktop.source, 'browser');

  const mobileChrome = detectRuntimeContext({
    protocol: 'https:',
    search: '',
    userAgent:
      'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Mobile Safari/537.36',
  });
  assert.equal(mobileChrome.mode, 'web');
  assert.equal(mobileChrome.shouldShowEditorialPortal, true);
});

test('explicit ?app=1, ?mode=app, and ?platform=android activate App Mode with scroll lock', () => {
  for (const search of ['?app=1', '?app=true', '?mode=app', '?platform=android', '?wrapper=capacitor']) {
    const ctx = detectRuntimeContext({ protocol: 'https:', search });
    assert.equal(ctx.mode, 'app', `expected app mode for ${search}`);
    assert.equal(ctx.isAppMode, true);
    assert.equal(ctx.shouldShowEditorialPortal, false);
    assert.equal(ctx.shouldLockViewportScroll, true);
    assert.equal(ctx.source, 'query_app');
  }
});

test('explicit ?app=0 or ?mode=web forces Web Mode even inside WebView-like signals', () => {
  const ctx = detectRuntimeContext({
    search: '?app=0',
    hasAndroidBridge: true,
    isDisplayModeStandalone: true,
    userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 7; wv) AppleWebKit/537.36 Chrome/128.0 Mobile Safari/537.36',
  });
  assert.equal(ctx.mode, 'web');
  assert.equal(ctx.isWebMode, true);
  assert.equal(ctx.shouldShowEditorialPortal, true);
  assert.equal(ctx.source, 'query_web');
});

test('Capacitor, Cordova, AndroidBridge, TWA referrer, and native protocols activate App Mode', () => {
  assert.equal(
    detectRuntimeContext({ isCapacitorNative: true, capacitorPlatform: 'android' }).source,
    'capacitor'
  );
  assert.equal(
    detectRuntimeContext({ capacitorPlatform: 'android' }).mode,
    'app'
  );
  assert.equal(
    detectRuntimeContext({ hasCordova: true }).source,
    'cordova'
  );
  assert.equal(
    detectRuntimeContext({ hasAndroidBridge: true }).source,
    'android_bridge'
  );
  assert.equal(
    detectRuntimeContext({ isPlayStoreAppFlag: true }).source,
    'android_bridge'
  );
  assert.equal(
    detectRuntimeContext({ protocol: 'capacitor:' }).source,
    'native_protocol'
  );
  assert.equal(
    detectRuntimeContext({ referrer: 'android-app://com.infinitecatch.game/' }).source,
    'android_twa_referrer'
  );
});

test('Android WebView user agents and standalone display modes activate App Mode', () => {
  const wvUa =
    'Mozilla/5.0 (Linux; Android 13; SM-G991B Build/TP1A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0.6099.230 Mobile Safari/537.36';
  assert.equal(isAndroidWebViewUserAgent(wvUa), true);
  const wvCtx = detectRuntimeContext({ protocol: 'https:', userAgent: wvUa });
  assert.equal(wvCtx.mode, 'app');
  assert.equal(wvCtx.source, 'android_webview_ua');

  const standaloneCtx = detectRuntimeContext({
    protocol: 'https:',
    isDisplayModeStandalone: true,
  });
  assert.equal(standaloneCtx.mode, 'app');
  assert.equal(standaloneCtx.source, 'standalone_display');

  const iosStandaloneCtx = detectRuntimeContext({
    protocol: 'https:',
    isIosStandalone: true,
  });
  assert.equal(iosStandaloneCtx.mode, 'app');
  assert.equal(iosStandaloneCtx.source, 'standalone_display');
});

test('session override preserves App Mode across in-session redirects', () => {
  const ctx = detectRuntimeContext({
    protocol: 'https:',
    search: '',
    sessionOverride: 'app',
  });
  assert.equal(ctx.mode, 'app');
  assert.equal(ctx.source, 'session_override');
});
