export const MIN_BRUSH_SIZE = 4;
export const MAX_BRUSH_SIZE = 160;
export const MIN_VIEW_SCALE = 0.4;
export const MAX_VIEW_SCALE = 4;
const VIEW_SCALE_STEP = 1.25;

const KEY_COMMANDS = {
  b: 'tool-paint',
  e: 'tool-erase',
  w: 'tool-select',
  q: 'tool-cut',
  r: 'tool-restore',
  g: 'tool-wand',
  p: 'tool-pin',
  f: 'tool-region',
  m: 'mask-show',
  v: 'tool-move',
  escape: 'tool-move',
  x: 'swap',
  a: 'auto',
  '[': 'brush-smaller',
  ']': 'brush-larger',
  '-': 'view-out',
  _: 'view-out',
  '=': 'view-in',
  '+': 'view-in',
  0: 'view-reset',
};

/** Maps a keydown event to a Token Creator mask command, or null when the key is not a shortcut. */
export function getMaskShortcut({ key, ctrlKey, metaKey, shiftKey, altKey } = {}) {
  const lower = String(key ?? '').toLowerCase();
  if (ctrlKey || metaKey) {
    if (lower === 'z') return shiftKey ? 'redo' : 'undo';
    if (lower === 'y') return 'redo';
    return null;
  }
  if (altKey) return null;
  return KEY_COMMANDS[lower] ?? null;
}

/**
 * Decides what a drag on the preview does: Shift paints and Alt erases from any tool, the right
 * button uses the opposite of the active brush, and a plain drag uses the active brush or pans.
 */
const CLEANUP_TOOLS = ['cut', 'restore', 'wand'];

// Tools that are the second mode of another tool's button: the pop-out brush (paint/erase) and
// the touch-up brush (cut/restore). E, R or X start a brush in its second mode.
const SECOND_MODES = { erase: 'paint', restore: 'cut' };

/** The toolbar button that shows a tool as active; a brush button lights up in either mode. */
export function getToolButton(tool) {
  if (!tool) return 'move';
  return SECOND_MODES[tool] ?? tool;
}

/**
 * The panels whose toolbar shows a tool, its home panel first. The toolbar only offers the open
 * panel's tools; Move (no tool) and undo belong to every panel.
 */
const TOOL_PANELS = Object.freeze({
  cut: ['cutout', 'topdown'],
  restore: ['cutout', 'topdown'],
  wand: ['cutout', 'topdown'],
  repaint: ['topdown'],
  paint: ['frame', 'layers'],
  erase: ['frame', 'layers'],
  select: ['frame', 'layers'],
  pin: ['animate'],
  region: ['animate'],
});

export function getToolPanels(tool) {
  return tool ? (TOOL_PANELS[tool] ?? null) : null;
}

export function isToolInPanel(tool, panel) {
  const panels = getToolPanels(tool);
  return !panels || panels.includes(panel);
}

/** The tools that paint the creature's pop-out mask: the brush (either mode) and click-to-select. */
export function isPopOutBrushTool(tool) {
  return tool === 'paint' || tool === 'erase' || tool === 'select';
}

/** The tools that paint with a round brush, so the brush size matters only while one is active. */
const BRUSH_SIZE_TOOLS = ['paint', 'erase', 'cut', 'restore', 'region', 'repaint'];

export function usesBrushSize(tool) {
  return BRUSH_SIZE_TOOLS.includes(tool);
}

/** The pop-out mask brushes have a hardness: a soft brush fades the mask's edge. */
export function usesBrushHardness(tool) {
  return tool === 'paint' || tool === 'erase';
}

/**
 * How to draw a brush of `width` at `hardness` (0 soft to 1 hard): a thinner solid core blurred
 * outwards, so the soft edge still ends near the brush circle.
 */
export function getSoftBrush(width, hardness = 1) {
  const hard = Math.min(1, Math.max(0, Number.isFinite(hardness) ? hardness : 1));
  const soft = 1 - hard;
  return { lineWidth: width * (1 - soft / 2), blur: (width * soft) / 8 };
}

/** Background cleanup tools edit the cut-out itself; the others edit the pop-out mask. */
export function isCleanupTool(tool) {
  return CLEANUP_TOOLS.includes(tool);
}

export function getStrokeMode({ tool = null, button = 0, shiftKey = false, altKey = false } = {}) {
  if (tool === 'cut' || tool === 'restore') {
    if (altKey || button === 2) return tool === 'cut' ? 'restore' : 'cut';
    return tool;
  }
  if (tool === 'wand') return null;
  // The effect region brush adds on a plain drag and removes on a right or Alt drag.
  if (tool === 'region') return altKey || button === 2 ? 'erase' : 'paint';
  if (altKey) return 'erase';
  if (shiftKey) return 'paint';
  if (button === 2) return tool === 'erase' ? 'paint' : 'erase';
  return tool === 'paint' || tool === 'erase' ? tool : null;
}

export function stepViewScale(scale, direction) {
  const current = Number(scale) || 1;
  const sign = Math.sign(Number(direction) || 0);
  const next =
    sign > 0 ? current * VIEW_SCALE_STEP : sign < 0 ? current / VIEW_SCALE_STEP : current;
  const rounded = Math.round(next * 100) / 100;
  return Math.min(MAX_VIEW_SCALE, Math.max(MIN_VIEW_SCALE, rounded));
}

export function stepBrushSize(size, direction) {
  const current = Number(size) || MIN_BRUSH_SIZE;
  const step = current < 20 ? 2 : current < 60 ? 4 : 8;
  const next = current + Math.sign(Number(direction) || 0) * step;
  return Math.min(MAX_BRUSH_SIZE, Math.max(MIN_BRUSH_SIZE, next));
}
