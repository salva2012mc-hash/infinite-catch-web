import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BAIT_GUIDE_ROWS,
  EDITORIAL_SECTION_LINKS,
  EXPANDED_FAQS,
  ROD_GUIDE_ROWS,
  SUIT_GUIDE_ROWS,
} from './editorialPortalContent';
import { COSMETICS_CATALOG } from './pokemonData';
import { WORM_BAIT_CATALOG } from './levelSystem';

test('editorial portal exposes all 10 section links and at least 10 bilingual FAQs', () => {
  assert.equal(EDITORIAL_SECTION_LINKS.length, 10);
  for (const link of EDITORIAL_SECTION_LINKS) {
    assert.ok(link.id.startsWith('sec-'));
    assert.ok(link.labelEs.trim().length > 0);
    assert.ok(link.labelEn.trim().length > 0);
  }

  assert.ok(EXPANDED_FAQS.length >= 10);
  for (const faq of EXPANDED_FAQS) {
    assert.ok(faq.qEs.trim().length > 10);
    assert.ok(faq.qEn.trim().length > 10);
    assert.ok(faq.aEs.trim().length > 40);
    assert.ok(faq.aEn.trim().length > 40);
  }
});

test('editorial rod, bait, and suit reference tables match real catalog items', () => {
  const catalogNames = new Set(COSMETICS_CATALOG.map((c) => c.name));
  for (const rod of ROD_GUIDE_ROWS) {
    assert.ok(catalogNames.has(rod.nameEs), `Missing rod in catalog: ${rod.nameEs}`);
  }
  for (const suit of SUIT_GUIDE_ROWS) {
    assert.ok(catalogNames.has(suit.nameEs), `Missing suit in catalog: ${suit.nameEs}`);
  }

  const baitNames = new Set(WORM_BAIT_CATALOG.map((b) => b.nameEs));
  for (const bait of BAIT_GUIDE_ROWS) {
    assert.ok(baitNames.has(bait.nameEs), `Missing bait in catalog: ${bait.nameEs}`);
  }
});
