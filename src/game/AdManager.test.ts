import test from 'node:test';
import assert from 'node:assert';
import { AdManager } from './AdManager.ts';

test('AdManager environment detection correctly identifies web or play_store_app', () => {
  const manager = AdManager.getInstance();
  const env = manager.getEnvironment();
  assert.ok(env === 'web' || env === 'play_store_app');
});

test('AdManager hasRealSdk returns boolean', () => {
  const manager = AdManager.getInstance();
  const hasSdk = manager.hasRealSdk();
  assert.equal(typeof hasSdk, 'boolean');
});
