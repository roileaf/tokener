import test from 'node:test';
import assert from 'node:assert/strict';

import { getAvailablePanels, resolveCreatorPanel } from '../scripts/token-creator.js';

test('each tab shows its own panels in rail order', () => {
  assert.deepEqual(getAvailablePanels('token'), ['image', 'cutout', 'frame', 'layers', 'animate']);
  assert.deepEqual(getAvailablePanels('portrait'), ['image', 'cutout', 'portrait']);
  assert.deepEqual(getAvailablePanels('topdown'), ['topdown', 'animate']);
  assert.deepEqual(getAvailablePanels('topdown', { topDown: false }), ['animate']);
});

test('switching tabs keeps the panel when the new tab has it, else opens its first', () => {
  assert.equal(resolveCreatorPanel('cutout', 'portrait'), 'cutout');
  assert.equal(resolveCreatorPanel('layers', 'portrait'), 'image');
  assert.equal(resolveCreatorPanel('animate', 'topdown'), 'animate');
  assert.equal(resolveCreatorPanel('frame', 'topdown'), 'topdown');
  assert.equal(resolveCreatorPanel(undefined, 'token'), 'image');
});
