import assert from 'node:assert/strict';
import { test } from 'node:test';
import { faqShapeForId } from './faqShape.js';
import { organicPanelPaths } from './organicPanel.js';

const ids = ['faq-0', 'faq-1', 'faq-2', 'faq-3', 'faq-4', 'faq-5', 'faq-6', 'faq-7'];

test('each saved FAQ retains its distinct shape when the order changes', () => {
  const shapes = new Map(ids.map((id) => [id, faqShapeForId(id)]));
  for (const edge of ['top', 'bottom', 'leftSide', 'rightSide']) {
    assert.equal(new Set(Array.from(shapes.values(), (shape) => JSON.stringify(shape[edge]))).size, ids.length);
  }

  for (const id of [...ids].reverse()) {
    assert.deepEqual(faqShapeForId(id), shapes.get(id));
  }
});

test('the outline follows the same six bottom curves as the separator', () => {
  for (const id of ids) {
    const { outline, separator } = organicPanelPaths(faqShapeForId(id), { width: 320, height: 80, depth: 8 });
    assert.match(outline, /^M0 8C.*0 8Z$/);
    assert.match(separator, /^M320 72C.*0 72$/);
    assert.equal(separator.split('C').length, 7);
    assert.ok(outline.includes(separator.slice(separator.indexOf('C'))));
  }
});
