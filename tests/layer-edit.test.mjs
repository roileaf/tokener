import test from 'node:test';
import assert from 'node:assert/strict';

import {
  createLayer,
  duplicateLayer,
  getImageLayerNudge,
  normalizeLayer,
  rollVariant,
} from '../scripts/token-layers.js';

test('a layer keeps a short trimmed name and a lock, and has neither by default', () => {
  const plain = createLayer('aura', { id: 'a', seed: 1 });
  assert.equal(plain.name, '');
  assert.equal(plain.locked, false);
  const named = normalizeLayer({ type: 'aura', id: 'a', name: `  ${'x'.repeat(60)}  `, locked: 1 });
  assert.equal(named.name, 'x'.repeat(40));
  assert.equal(named.locked, true);
  assert.equal(normalizeLayer({ type: 'aura', id: 'a', name: 42 }).name, '');
});

test('duplicating a layer puts a copy just above it with a new id and the given name', () => {
  const layers = [
    createLayer('aura', { id: 'a', seed: 1 }),
    createLayer('runes', { id: 'b', seed: 2 }),
  ];
  const next = duplicateLayer(layers, 'a', { id: 'c', name: 'Aura copy' });
  assert.deepEqual(
    next.map((layer) => layer.id),
    ['a', 'c', 'b'],
  );
  assert.equal(next[1].name, 'Aura copy');
  assert.equal(next[1].seed, 1);
  assert.equal(next[1].locked, false);
  assert.equal(duplicateLayer(layers, 'missing', { id: 'c' }), null);
});

test('a full stack cannot take a copy', () => {
  const layers = Array.from({ length: 12 }, (_, index) =>
    createLayer('aura', { id: `l${index}`, seed: index }),
  );
  assert.equal(duplicateLayer(layers, 'l0', { id: 'new' }), null);
});

test('variants leave locked layers exactly as they are', () => {
  const locked = { ...createLayer('aura', { id: 'a', seed: 1 }), locked: true };
  const open = createLayer('pattern', { id: 'b', seed: 2 });
  const [keptLocked, changed] = rollVariant([locked, open], 99);
  assert.deepEqual(keptLocked, normalizeLayer(locked));
  assert.notEqual(changed.seed, open.seed);
});

test('the arrow keys nudge an unlocked picture by a small step, more with Shift', () => {
  const picture = normalizeLayer({
    type: 'image',
    id: 'p',
    path: 'a.webp',
    offsetX: 0,
    offsetY: 0,
  });
  assert.deepEqual(getImageLayerNudge(picture, 'ArrowRight'), { offsetX: 0.01, offsetY: 0 });
  assert.deepEqual(getImageLayerNudge(picture, 'ArrowUp', { shiftKey: true }), {
    offsetX: 0,
    offsetY: -0.1,
  });
  assert.equal(getImageLayerNudge(picture, 'Enter'), null);
  assert.equal(getImageLayerNudge({ ...picture, locked: true }, 'ArrowLeft'), null);
  assert.equal(getImageLayerNudge({ ...picture, path: '' }, 'ArrowLeft'), null);
  assert.equal(getImageLayerNudge(createLayer('aura', { id: 'a' }), 'ArrowLeft'), null);
  // The offset stays within the allowed range.
  assert.deepEqual(getImageLayerNudge({ ...picture, offsetX: 2 }, 'ArrowRight'), {
    offsetX: 2,
    offsetY: 0,
  });
});

test('the Add layer menu groups every layer type exactly once', async () => {
  const { LAYER_MENU_GROUPS, LAYER_TYPES } = await import('../scripts/token-layers.js');
  assert.deepEqual(
    LAYER_MENU_GROUPS.map((group) => group.key),
    ['backdrop', 'magic', 'creature'],
  );
  const listed = LAYER_MENU_GROUPS.flatMap((group) => group.types);
  assert.deepEqual([...listed].sort(), [...LAYER_TYPES].sort());
  assert.equal(new Set(listed).size, listed.length);
});
