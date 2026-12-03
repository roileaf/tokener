import test from 'node:test';
import assert from 'node:assert/strict';

import {
  getLayerStackRows,
  getLayerZone,
  getLayerZones,
  moveLayerInStack,
  normalizeLayers,
  stepLayerInStack,
} from '../scripts/token-layers.js';

const stack = () =>
  normalizeLayers([
    { id: 'aura', type: 'aura' },
    { id: 'runes', type: 'runes', place: 'behind' },
    { id: 'shadow', type: 'shadow' },
    { id: 'vig', type: 'vignette' },
    { id: 'spark', type: 'sparkles' },
    { id: 'img', type: 'image', place: 'popout' },
  ]);

const order = (rows) => rows.map((row) => (row.kind === 'layer' ? row.layer.id : row.kind));
const ids = (layers) => layers.map((layer) => layer.id);

test('zones follow where each layer draws', () => {
  const byId = Object.fromEntries(stack().map((layer) => [layer.id, getLayerZone(layer)]));
  assert.deepEqual(byId, {
    aura: 'behind',
    runes: 'behind',
    shadow: 'creature',
    vig: 'over',
    spark: 'front',
    img: 'behind',
  });
  assert.deepEqual(getLayerZones('runes'), ['front', 'behind']);
  assert.deepEqual(getLayerZones('image'), ['front', 'behind']);
  assert.deepEqual(getLayerZones('sparkles'), ['front']);
  assert.deepEqual(getLayerZones('shadow'), ['creature']);
});

test('the stack shows frame and creature as fixed rows, top first', () => {
  assert.deepEqual(order(getLayerStackRows(stack())), [
    'spark',
    'frame',
    'vig',
    'creature',
    'shadow',
    'img',
    'runes',
    'aura',
  ]);
  assert.deepEqual(order(getLayerStackRows([])), ['frame', 'creature']);
});

test('dropping runes above the frame puts them on the frame', () => {
  const moved = moveLayerInStack(stack(), 'runes', 'frame', false);
  assert.equal(moved.find((layer) => layer.id === 'runes').place, 'front');
  assert.deepEqual(order(getLayerStackRows(moved)).slice(0, 3), ['spark', 'runes', 'frame']);
});

test('a pop-out image keeps popping out when it moves within the behind layers', () => {
  const moved = moveLayerInStack(stack(), 'img', 'aura', true);
  assert.equal(moved.find((layer) => layer.id === 'img').place, 'popout');
  assert.deepEqual(order(getLayerStackRows(moved)).slice(-3), ['runes', 'aura', 'img']);
});

test('an image dropped on the frame stops popping out', () => {
  const moved = moveLayerInStack(stack(), 'img', 'spark', false);
  assert.equal(moved.find((layer) => layer.id === 'img').place, 'front');
  assert.equal(order(getLayerStackRows(moved))[0], 'img');
});

test('layers cannot be dropped where they cannot draw', () => {
  assert.equal(moveLayerInStack(stack(), 'spark', 'aura', false), null);
  assert.equal(moveLayerInStack(stack(), 'aura', 'frame', false), null);
  assert.equal(moveLayerInStack(stack(), 'shadow', 'vig', false), null);
  assert.equal(moveLayerInStack(stack(), 'runes', 'vig', true), null);
  assert.equal(moveLayerInStack(stack(), 'missing', 'aura', true), null);
});

test('stepping runes up skips slots they cannot use and lands on the frame', () => {
  let layers = stepLayerInStack(stack(), 'runes', -1);
  assert.deepEqual(order(getLayerStackRows(layers)).slice(-3), ['runes', 'img', 'aura']);
  layers = stepLayerInStack(layers, 'runes', -1);
  assert.equal(layers.find((layer) => layer.id === 'runes').place, 'front');
  assert.deepEqual(order(getLayerStackRows(layers)).slice(0, 3), ['spark', 'runes', 'frame']);
  layers = stepLayerInStack(layers, 'runes', -1);
  assert.equal(order(getLayerStackRows(layers))[0], 'runes');
  assert.equal(stepLayerInStack(layers, 'runes', -1), null);
});

test('steps stop at the ends of where a layer can go', () => {
  assert.equal(stepLayerInStack(stack(), 'spark', -1), null);
  assert.equal(stepLayerInStack(stack(), 'spark', 1), null);
  assert.equal(stepLayerInStack(stack(), 'aura', 1), null);
  assert.equal(stepLayerInStack(stack(), 'shadow', 1), null);
  assert.deepEqual(ids(stepLayerInStack(stack(), 'aura', -1)).slice(0, 2), ['runes', 'aura']);
});
