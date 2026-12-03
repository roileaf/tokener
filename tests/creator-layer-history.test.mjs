import test from 'node:test';
import assert from 'node:assert/strict';

import {
  normalizeTokenCreatorOptions,
  redoCreatorEdit,
  setCreatorLayers,
  undoCreatorEdit,
} from '../scripts/token-creator.js';

function makeApp() {
  return {
    creatorOptions: normalizeTokenCreatorOptions({}),
    _maskHistory: { undo: [], redo: [] },
    workspace: {},
  };
}

test('layer stack changes undo and redo, with the active layer', () => {
  const app = makeApp();
  setCreatorLayers(app, [{ type: 'aura', id: 'a' }]);
  app._openLayerId = 'a';
  setCreatorLayers(app, [...app.creatorOptions.layers, { type: 'pattern', id: 'b' }]);
  app._openLayerId = 'b';
  assert.deepEqual(
    app.creatorOptions.layers.map((layer) => layer.id),
    ['a', 'b'],
  );

  undoCreatorEdit(app);
  assert.deepEqual(
    app.creatorOptions.layers.map((layer) => layer.id),
    ['a'],
  );
  assert.equal(app._openLayerId, 'a', 'the layer that was active comes back');

  undoCreatorEdit(app);
  assert.deepEqual(app.creatorOptions.layers, []);

  redoCreatorEdit(app);
  redoCreatorEdit(app);
  assert.deepEqual(
    app.creatorOptions.layers.map((layer) => layer.id),
    ['a', 'b'],
  );
  assert.equal(app._openLayerId, 'b');
});

test('a new layer edit after undo drops the redo steps', () => {
  const app = makeApp();
  setCreatorLayers(app, [{ type: 'aura', id: 'a' }]);
  undoCreatorEdit(app);
  setCreatorLayers(app, [{ type: 'runes', id: 'c' }]);
  redoCreatorEdit(app);
  assert.deepEqual(
    app.creatorOptions.layers.map((layer) => layer.id),
    ['c'],
  );
});
