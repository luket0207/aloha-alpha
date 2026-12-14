import assert from 'node:assert/strict';
import test from 'node:test';
import {
  desktopHeroWater,
  extractHeroSlogans,
  findNextPageSection,
  getStickyHeaderOffset,
  normalizeHeroLogoStyle,
} from './hero.js';

test('extracts both slogan fields without removing the separately rendered logo', () => {
  const removed = [];
  const models = {
    '.aloha-home-hero__slogan--ja': { textContent: ' 日本語 ', remove: () => removed.push('ja') },
    '.aloha-home-hero__slogan--en': { textContent: ' English ', remove: () => removed.push('en') },
  };
  const slogans = extractHeroSlogans({ querySelector: (selector) => models[selector] || null }, false);
  assert.deepEqual(slogans, { japanese: '日本語', english: 'English', legacyHtml: '' });
  assert.deepEqual(removed, ['ja', 'en']);
});

test('preserves legacy formatting without inferring which language the text contains', () => {
  const legacy = {
    outerHTML: '<h3>Original<br>copy</h3>',
    classList: { add: () => {} },
    remove: () => {},
  };
  const slogans = extractHeroSlogans({
    querySelector: (selector) => selector.includes('.aloha-hero__slogan') ? legacy : null,
  }, false);
  assert.deepEqual(slogans, { japanese: '', english: '', legacyHtml: '<h3>Original<br>copy</h3>' });
});

test('anchors desktop water at one-third and keeps a moderate wave on a 250px slope', () => {
  const { edgeAt, path } = desktopHeroWater(1440, 800);
  assert.equal(edgeAt(0.5), 355);
  assert.equal(edgeAt(1), 480);
  assert.equal(edgeAt(1) - edgeAt(0), 250);
  assert.ok(Math.abs(edgeAt(0.25) - (355 - 62.5) - 30.6) < 0.01);
  assert.ok(Math.abs((355 + 62.5) - edgeAt(0.75) - 30.6) < 0.01);
  assert.match(path, /^M0 0H230C/);
  assert.match(path, /480 800H0Z$/);
  assert.equal(desktopHeroWater(753, 800).edgeAt(0), 1);
});

test('centers the Hero stack in the padded lower third when there is room', () => {
  const wide = desktopHeroWater(1440, 1200);
  const group = { top: 850, height: 250, width: 240 };
  const items = [{ top: 0, bottom: 160, width: 190 }, { top: 174, bottom: 250, width: 240 }];
  assert.equal(wide.contentLayout(group, items, 50).bottomMargin(1200), 50);
  assert.equal(wide.contentOffset(group, items) + 120, wide.edgeAt(975 / 1200) / 2);
});

test('reserves only the height needed to clear the wave when the desktop Hero is tight', () => {
  const group = { height: 230, width: 156 };
  const items = [{ top: 0, bottom: 119, width: 119 }, { top: 131, bottom: 230, width: 156 }];
  const narrow = desktopHeroWater(753, 600);
  const padding = 44;
  const { minimumHeight, bottomMargin } = narrow.contentLayout(group, items, padding);
  const water = desktopHeroWater(753, minimumHeight);
  const top = minimumHeight - padding - group.height;
  assert.equal(bottomMargin(minimumHeight), 0);
  assert.ok(minimumHeight > 400 && minimumHeight < 800);
  for (const item of items) {
    const x = water.contentOffset({ ...group, top }, items) + (group.width + item.width) / 2;
    assert.ok(x + 8 <= water.edgeAt((top + item.top) / minimumHeight));
  }
});

test('lifts the complete desktop Hero stack by 70px at its existing horizontal offset when it fits', () => {
  const water = desktopHeroWater(1440, 818);
  const group = { top: 406, height: 334, width: 299 };
  const items = [{ top: 0, bottom: 200, width: 200 }, { top: 216, bottom: 334, width: 299 }];
  const offset = water.contentOffset(group, items);
  assert.equal(water.contentLift(group, items, offset), 70);
});

test('uses the larger logo where it fits and retains the lift in narrower water', () => {
  const group = { width: 298, height: 330 };
  const parts = [{ width: 200, top: 0, bottom: 200 }, { width: 298, top: 216, bottom: 330 }];
  const wide = desktopHeroWater(1905, 998).fitLogo(group, parts, 78);
  const narrow = desktopHeroWater(1425, 818).fitLogo(group, parts, 78);
  assert.equal(wide.width, 350);
  assert.equal(wide.lift, 70);
  assert.ok(narrow.width > 200 && narrow.width < 350);
  assert.equal(narrow.lift, 70);
});

test('keeps the desktop Hero stack in place if the lift would collide with the wave or Header', () => {
  const group = { top: 445, height: 311, width: 211 };
  const items = [{ top: 0, bottom: 200, width: 200 }, { top: 212, bottom: 311, width: 211 }];
  const water = desktopHeroWater(1009, 818);
  assert.equal(water.contentLift(group, items, water.contentOffset(group, items)), 0);

  const short = { ...group, top: 77 };
  const wideWater = desktopHeroWater(1920, 458);
  assert.equal(wideWater.contentLift(short, items, wideWater.contentOffset(short, items)), 0);
});

test('keeps Writing Logo as the compatible default and accepts only Round Logo', () => {
  assert.equal(normalizeHeroLogoStyle(undefined), 'writing');
  assert.equal(normalizeHeroLogoStyle('writing'), 'writing');
  assert.equal(normalizeHeroLogoStyle('round'), 'round');
  assert.equal(normalizeHeroLogoStyle('unknown'), 'writing');
});

test('finds the first semantic section inside the content following the Hero', () => {
  const expected = { id: 'first-wordpress-section' };
  const content = {
    matches: () => false,
    querySelector: (selector) => (selector === 'section' ? expected : null),
    nextElementSibling: null,
  };

  assert.equal(findNextPageSection({ nextElementSibling: content }), expected);
});

test('returns null when no later page section exists', () => {
  const content = {
    matches: () => false,
    querySelector: () => null,
    nextElementSibling: null,
  };

  assert.equal(findNextPageSection({ nextElementSibling: content }), null);
  assert.equal(findNextPageSection(null), null);
});

test('only offsets scrolling for fixed or sticky headers', () => {
  const header = { getBoundingClientRect: () => ({ height: 72 }) };
  const style = (position) => () => ({ position });

  assert.equal(getStickyHeaderOffset(header, style('relative')), 0);
  assert.equal(getStickyHeaderOffset(header, style('fixed')), 72);
  assert.equal(getStickyHeaderOffset(header, style('sticky')), 72);
  assert.equal(getStickyHeaderOffset(null, style('fixed')), 0);
});
