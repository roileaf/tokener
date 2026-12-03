import { MODULE_ID, PICKER_APPLY_SETTING_KEY } from './constants.js';
import { localize } from './utils.js';

/**
 * The picker's apply button: one main button that repeats the last choice, and a menu with every
 * other place the art can go. The choice is remembered per client.
 */
export const PICKER_APPLY_TARGETS = Object.freeze(['token', 'actor', 'portrait', 'both']);

const APPLY_LABELS = Object.freeze({
  token: 'Apply to token',
  actor: 'Apply to actor',
  portrait: 'Set as portrait',
  both: 'Apply to token and actor',
});

export function registerPickerApplySetting(settings = globalThis.game?.settings) {
  settings?.register?.(MODULE_ID, PICKER_APPLY_SETTING_KEY, {
    scope: 'client',
    config: false,
    type: String,
    default: 'token',
  });
}

export function normalizePickerApplyChoice(value) {
  return PICKER_APPLY_TARGETS.includes(value) ? value : '';
}

export function getPickerApplyChoice(settings = globalThis.game?.settings) {
  try {
    return normalizePickerApplyChoice(settings?.get?.(MODULE_ID, PICKER_APPLY_SETTING_KEY));
  } catch {
    return '';
  }
}

export async function setPickerApplyChoice(value, settings = globalThis.game?.settings) {
  const choice = normalizePickerApplyChoice(value);
  if (!choice) return '';
  try {
    await settings?.set?.(MODULE_ID, PICKER_APPLY_SETTING_KEY, choice);
  } catch {
    // The setting is a convenience; the picker still applies when it cannot be saved.
  }
  return choice;
}

/** The main button's choice: the remembered one while this art offers it, else the first offered. */
export function resolvePickerApplyChoice(remembered, actions) {
  const offered = (Array.isArray(actions) ? actions : [])
    .map((option) => option?.action)
    .filter((action) => PICKER_APPLY_TARGETS.includes(action));
  return offered.includes(remembered) ? remembered : (offered[0] ?? '');
}

/** The main button and the menu of every offered choice, each with what it changes. */
export function preparePickerApplyView(actions, remembered) {
  const offered = (Array.isArray(actions) ? actions : []).filter((option) =>
    PICKER_APPLY_TARGETS.includes(option?.action),
  );
  const main = resolvePickerApplyChoice(remembered, offered);
  const describe = (option) => ({
    action: option.action,
    label: localize(`HUD.ApplyTo.${option.action}`, APPLY_LABELS[option.action]),
    tooltip: option.tooltip ?? '',
  });
  const mainOption = offered.find((option) => option.action === main);
  return {
    main: mainOption ? describe(mainOption) : null,
    choices: offered.map((option) => ({ ...describe(option), selected: option.action === main })),
    hasMenu: offered.length > 1,
  };
}
