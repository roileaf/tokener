/**
 * The Token Creator's save button: one main button that repeats the last choice, and a menu with
 * every other place to save. Pure; the labels and the saving itself live in the creator.
 */

/** Where a token can be saved: the apply actions, or `save` to only write the image file. */
export const SAVE_TARGETS = Object.freeze(['token', 'actor', 'portrait', 'both', 'save']);

export function normalizeSaveTarget(value) {
  return SAVE_TARGETS.includes(value) ? value : '';
}

/** The menu's choices, in order: the apply actions this token offers, then saving the file only. */
export function getSaveChoices(actions) {
  const offered = (Array.isArray(actions) ? actions : [])
    .map((option) => option?.action)
    .filter((action) => action !== 'save' && SAVE_TARGETS.includes(action));
  return [...offered, 'save'];
}

/** The main button's choice: the last one used while it is still offered, else the first. */
export function resolveSaveChoice(remembered, actions) {
  const choices = getSaveChoices(actions);
  return choices.includes(remembered) ? remembered : choices[0];
}
