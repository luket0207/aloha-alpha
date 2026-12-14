import assert from 'node:assert/strict';
import test from 'node:test';
import { EMPTY_SITE_ASSETS, normalizeSiteAssets } from './siteAssets.js';

test('normalizes the shared WordPress turtle asset', () => {
  assert.deepEqual(normalizeSiteAssets({
    turtle: {
      id: 145,
      url: 'https://example.test/uploads/turtle.png',
      width: 1254,
      height: 1254,
    },
  }), {
    ...EMPTY_SITE_ASSETS,
    turtle: {
      id: 145,
      url: 'https://example.test/uploads/turtle.png',
      width: 1254,
      height: 1254,
    },
  });
});

test('fails safely when the shared turtle image is missing or invalid', () => {
  assert.deepEqual(normalizeSiteAssets(null), EMPTY_SITE_ASSETS);
  assert.deepEqual(normalizeSiteAssets({ turtle: null }), EMPTY_SITE_ASSETS);
  assert.deepEqual(normalizeSiteAssets({ turtle: { id: 145, url: '' } }), EMPTY_SITE_ASSETS);
});

test('keeps the decorative turtle separate from the existing swimming turtle', () => {
  const greenTurtle = { id: 160, url: '/media/turtle-g.png', width: 1254, height: 1254 };
  const assets = normalizeSiteAssets({ classDecorations: { greenTurtle } });
  assert.equal(assets.turtle, null);
  assert.deepEqual(assets.classDecorations, { ...EMPTY_SITE_ASSETS.classDecorations, greenTurtle });
});

test('keeps the Kids Leaf and Third Class Flower separate from the existing decorations', () => {
  const leaf = { id: 183, url: '/media/leaf.png', width: 1324, height: 1188 };
  const flower = { id: 182, url: '/media/flower.png', width: 1314, height: 1197 };
  const surfboard = { id: 105, url: '/media/surfboard.png', width: 500, height: 1250 };
  const assets = normalizeSiteAssets({ classDecorations: { surfboard, leaf, flower } });
  assert.deepEqual(assets.classDecorations, { ...EMPTY_SITE_ASSETS.classDecorations, surfboard, leaf, flower });
});
