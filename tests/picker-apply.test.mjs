import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import {
  getPickerApplyChoice,
  preparePickerApplyView,
  resolvePickerApplyChoice,
  setPickerApplyChoice,
} from '../scripts/picker-apply.js';

const ALL = [
  { action: 'token', tooltip: 'token tip' },
  { action: 'actor', tooltip: 'actor tip' },
  { action: 'portrait', tooltip: 'portrait tip' },
  { action: 'both', tooltip: 'both tip' },
];

test('apply choice repeats the remembered target while the art offers it', () => {
  assert.equal(resolvePickerApplyChoice('both', ALL), 'both');
  assert.equal(resolvePickerApplyChoice('both', [{ action: 'portrait' }]), 'portrait');
  assert.equal(resolvePickerApplyChoice('', ALL), 'token');
  assert.equal(resolvePickerApplyChoice('token', []), '');
});

test('apply view has one main button and a menu of every offered choice', () => {
  const view = preparePickerApplyView(ALL, 'actor');
  assert.equal(view.main.action, 'actor');
  assert.equal(view.main.label, 'Apply to actor');
  assert.equal(view.main.tooltip, 'actor tip');
  assert.deepEqual(
    view.choices.map((choice) => [choice.action, choice.selected]),
    [
      ['token', false],
      ['actor', true],
      ['portrait', false],
      ['both', false],
    ],
  );
  assert.equal(view.hasMenu, true);

  const single = preparePickerApplyView([{ action: 'token' }], 'both');
  assert.equal(single.main.action, 'token');
  assert.equal(single.hasMenu, false);
  assert.equal(preparePickerApplyView([], 'token').main, null);
});

test('apply choice is stored per client and ignores unknown targets', async () => {
  const store = new Map();
  const settings = {
    get: (module, key) => store.get(`${module}.${key}`),
    set: async (module, key, value) => store.set(`${module}.${key}`, value),
  };
  assert.equal(getPickerApplyChoice(settings), '');
  assert.equal(await setPickerApplyChoice('portrait', settings), 'portrait');
  assert.equal(getPickerApplyChoice(settings), 'portrait');
  assert.equal(await setPickerApplyChoice('nope', settings), '');
  assert.equal(getPickerApplyChoice(settings), 'portrait');
  assert.equal(
    getPickerApplyChoice({
      get: () => {
        throw new Error('not registered');
      },
    }),
    '',
  );
});

test('picker shows the chosen art in a detail bar with a split apply button', () => {
  const template = fs.readFileSync(new URL('../templates/picker.hbs', import.meta.url), 'utf8');
  const picker = fs.readFileSync(new URL('../scripts/picker-app.js', import.meta.url), 'utf8');

  assert.match(template, /class='pf2e-tokener-detail'[^>]*data-picker-detail/);
  assert.match(template, /data-apply-action='{{apply\.main\.action}}'/);
  assert.match(template, /data-apply-menu/);
  assert.match(template, /data-apply-remember/);
  assert.match(template, /data-detail-close/);
  assert.match(template, /class='pf2e-tokener-results-head'/);
  // Create token and Revert lead the sidebar, before the filters.
  assert.ok(
    template.indexOf("data-picker-action='create-token'") <
      template.indexOf('pf2e-tokener-filter-row'),
  );
  assert.ok(
    template.indexOf("data-revert-action='last'") < template.indexOf('pf2e-tokener-tag-filter'),
  );
  // Size and Rescan sit above the results, not among the filters.
  assert.ok(template.indexOf('pf2e-tokener-grid-size') > template.indexOf('pf2e-tokener-results'));
  assert.ok(template.indexOf('rescan-index') > template.indexOf('pf2e-tokener-results'));
  assert.match(picker, /function selectCard/);
  assert.match(picker, /addEventListener\?\.\('dblclick'/);
  assert.match(picker, /setPickerApplyChoice/);
});
