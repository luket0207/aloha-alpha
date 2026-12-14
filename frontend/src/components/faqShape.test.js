import assert from 'node:assert/strict';
import { test } from 'node:test';
import { faqShapeForId } from './faqShape.js';

const ids = ['faq-0', 'faq-1', 'faq-2', 'faq-3', 'faq-4', 'faq-5', 'faq-6', 'faq-7'];

test('each saved FAQ retains its distinct shape when the order changes', () => {
  const shapes = new Map(ids.map((id) => [id, faqShapeForId(id)]));
  assert.equal(new Set(Array.from(shapes.values(), (shape) => shape.top)).size, ids.length);
  assert.equal(new Set(Array.from(shapes.values(), (shape) => shape.separator)).size, ids.length);

  for (const id of [...ids].reverse()) {
    assert.deepEqual(faqShapeForId(id), shapes.get(id));
  }
});

test('the fill closes along the band edge while the separator draws only the lower curve', () => {
  for (const id of ids) {
    const { top, bottom, separator } = faqShapeForId(id);
    assert.equal(bottom, separator + 'Z');
    assert.match(top, /^M0 1\.0000C.*1 1\.0000Z$/);
    assert.match(separator, /^M0 0\.0000C.*1 0\.0000$/);
  }
});
