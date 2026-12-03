import test from 'node:test';
import assert from 'node:assert/strict';

import { getSaveChoices, normalizeSaveTarget, resolveSaveChoice } from '../scripts/creator-save.js';

const actions = [
  { action: 'token' },
  { action: 'actor' },
  { action: 'portrait' },
  { action: 'both' },
];

test('the save menu lists every place to save, then saving the file only', () => {
  assert.deepEqual(getSaveChoices(actions), ['token', 'actor', 'portrait', 'both', 'save']);
  assert.deepEqual(getSaveChoices([]), ['save']);
  assert.deepEqual(getSaveChoices([{ action: 'actor' }, { action: 'nope' }]), ['actor', 'save']);
});

test('the main button uses the last choice while it is still offered', () => {
  assert.equal(resolveSaveChoice('both', actions), 'both');
  assert.equal(resolveSaveChoice('save', actions), 'save');
  // With no token selected, "token" is not offered: the first offered choice is used.
  assert.equal(resolveSaveChoice('token', [{ action: 'actor' }, { action: 'portrait' }]), 'actor');
  assert.equal(resolveSaveChoice('', actions), 'token');
  assert.equal(resolveSaveChoice(undefined, []), 'save');
});

test('only known save targets are kept', () => {
  assert.equal(normalizeSaveTarget('portrait'), 'portrait');
  assert.equal(normalizeSaveTarget('save'), 'save');
  assert.equal(normalizeSaveTarget('everywhere'), '');
  assert.equal(normalizeSaveTarget(null), '');
});
