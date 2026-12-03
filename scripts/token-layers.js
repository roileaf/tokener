/**
 * Procedural token layers: auras, patterns, rune circles, sparkles, a vignette, and creature
 * effects (shadow, outline, tint). Every layer is drawn by code from its settings and a seed, so
 * the same layer always looks the same and a new seed gives a new look. Variants are the same
 * stack rolled with new seeds and a shared colour shift. Pure: only the contexts and canvases
 * passed in are touched.
 *
 * A stack is kept in draw order, bottom first. Each type draws at one stage of the token:
 *  - `behind`: inside the frame opening, over the fill, under the creature
 *  - `over`: inside the opening, over the creature (not over popped-out parts)
 *  - `front`: over everything, frame included
 *  - `pop`: image layers placed to pop out; drawn `behind` and again, above the frame opening,
 *    over the frame but under the creature's own popped-out parts
 *  - `creature`: changes the creature art itself, popped-out parts included
 */

export const LAYER_TYPES = Object.freeze([
  'aura',
  'pattern',
  'runes',
  'sparkles',
  'vignette',
  'shadow',
  'outline',
  'tint',
  'image',
]);
/** The Add layer menu's groups, by what a layer is for. Every type is in exactly one. */
export const LAYER_MENU_GROUPS = Object.freeze([
  Object.freeze({ key: 'backdrop', types: Object.freeze(['aura', 'pattern', 'image']) }),
  Object.freeze({ key: 'magic', types: Object.freeze(['runes', 'sparkles', 'vignette']) }),
  Object.freeze({ key: 'creature', types: Object.freeze(['shadow', 'outline', 'tint']) }),
]);

export const PATTERN_STYLES = Object.freeze(['hex', 'scales', 'stars', 'stripes', 'stone', 'dots']);
export const LAYER_PLACES = Object.freeze(['behind', 'popout', 'front']);
/** The places a layer type offers; only image layers can pop out of the frame. */
export function getLayerPlaces(type) {
  return type === 'image' ? LAYER_PLACES : LAYER_PLACES.filter((place) => place !== 'popout');
}
/** Canvas blend modes a layer can use, Photoshop's common ones; `normal` draws plainly. */
export const LAYER_BLENDS = Object.freeze([
  'normal',
  'multiply',
  'screen',
  'overlay',
  'soft-light',
  'hard-light',
  'color-dodge',
  'color-burn',
  'lighten',
  'darken',
  'difference',
  'hue',
  'color',
  'luminosity',
]);
export const MAX_LAYERS = 12;
/** The longest painted mask kept (a data URL), so saved settings stay small. */
export const LAYER_MASK_MAX_LENGTH = 400000;
export const LAYER_SCALE_MIN = 0.25;
export const LAYER_SCALE_MAX = 3;
export const LAYER_OFFSET_MAX = 2;
export const LAYER_NAME_MAX = 40;
const NUDGE_STEP = 0.01;
const NUDGE_STEP_LARGE = 0.1;
const NUDGE_KEYS = Object.freeze({
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
});

const LAYER_DEFAULTS = Object.freeze({
  aura: { color: '#7fd4ff', color2: '#3a5bd9', opacity: 0.8, scale: 1, density: 0.5 },
  pattern: {
    style: 'hex',
    color: '#d4af37',
    color2: '#1b1b1b',
    opacity: 0.55,
    scale: 1,
    density: 0.5,
  },
  runes: { color: '#9fe8ff', opacity: 0.85, scale: 1, density: 0.5, place: 'behind' },
  sparkles: { color: '#fff3b0', opacity: 0.9, scale: 1, density: 0.5 },
  vignette: { color: '#000000', opacity: 0.6, scale: 1 },
  shadow: { color: '#000000', opacity: 0.6, scale: 1 },
  outline: { color: '#ffd700', opacity: 1, scale: 1 },
  tint: { color: '#6aff8a', opacity: 0.35 },
  image: { opacity: 1, scale: 1, place: 'behind', path: '', offsetX: 0, offsetY: 0 },
});

const CREATURE_TYPES = new Set(['shadow', 'outline', 'tint']);

/** The stage a layer draws at (see the module comment). */
export function getLayerStage(layer) {
  if (CREATURE_TYPES.has(layer?.type)) return 'creature';
  if (layer?.type === 'vignette') return 'over';
  if (layer?.type === 'sparkles') return 'front';
  if (layer?.type === 'runes' || layer?.type === 'image')
    return layer.place === 'front' ? 'front' : 'behind';
  return 'behind';
}

/** An image layer that also breaks out over the frame (the `pop` stage). */
export function isPopOutLayer(layer) {
  return layer?.type === 'image' && layer.place === 'popout';
}

/* -------------------------------------------- */
/*  The stack as the panel shows it             */
/* -------------------------------------------- */

/**
 * Where a layer sits around the token's fixed parts, top first: `front` (over the frame),
 * `over` (between the frame and the creature), `creature` (effects on the creature) or `behind`
 * (under the creature; pop-out images too).
 */
export function getLayerZone(layer) {
  const stage = getLayerStage(layer);
  return stage === 'pop' ? 'behind' : stage;
}

/** The zones a layer type can sit in; only runes and pictures move across the frame. */
export function getLayerZones(type) {
  if (type === 'runes' || type === 'image') return ['front', 'behind'];
  return [getLayerZone({ type })];
}

/**
 * The rows of the layer panel, top first: layers over the frame, the frame, layers between the
 * frame and the creature, the creature with its effects, then layers behind it. The frame and
 * creature rows are fixed; where a layer sits among them says where it draws.
 */
export function getLayerStackRows(layers) {
  const list = Array.isArray(layers) ? layers : [];
  const zone = (name) =>
    list
      .filter((layer) => getLayerZone(layer) === name)
      .reverse()
      .map((layer) => ({ kind: 'layer', layer }));
  return [
    ...zone('front'),
    { kind: 'frame' },
    ...zone('over'),
    { kind: 'creature' },
    ...zone('creature'),
    ...zone('behind'),
  ];
}

/** The zone just under a row (or at the top of the stack when there is none). */
function zoneUnder(row) {
  if (!row) return 'front';
  if (row.kind === 'frame') return 'over';
  if (row.kind === 'creature') return 'creature';
  return getLayerZone(row.layer);
}

/** The zone just over a row (or at the bottom of the stack when there is none). */
function zoneOver(row) {
  if (!row) return 'behind';
  if (row.kind === 'frame') return 'front';
  if (row.kind === 'creature') return 'over';
  return getLayerZone(row.layer);
}

/** The layer moved into `zone`, its place changed to match; a pop-out picture stays one behind. */
function placeInZone(layer, zone) {
  if (!getLayerFields(layer.type).place) return layer;
  if (zone === 'front') return { ...layer, place: 'front' };
  return { ...layer, place: layer.place === 'popout' ? 'popout' : 'behind' };
}

/**
 * Puts the layer into the gap `slot` of `rows` (the stack without it), in the first of `zones`
 * it can use; null when it can use none. Returns the stack, bottom first.
 */
function insertAtSlot(rows, layer, slot, zones) {
  const allowed = getLayerZones(layer.type);
  const zone = zones.find((name) => allowed.includes(name));
  if (!zone) return null;
  const next = [...rows];
  next.splice(slot, 0, { kind: 'layer', layer: placeInZone(layer, zone) });
  return next
    .filter((row) => row.kind === 'layer')
    .map((row) => row.layer)
    .reverse();
}

function splitStack(layers, id) {
  const list = Array.isArray(layers) ? layers : [];
  const layer = list.find((entry) => entry.id === id);
  if (!layer) return null;
  const all = getLayerStackRows(list);
  const slot = all.findIndex((row) => row.kind === 'layer' && row.layer.id === id);
  return { layer, slot, rows: all.filter((_, index) => index !== slot) };
}

/**
 * Moves a layer to just above or below a row of the panel: another layer's id, `frame` or
 * `creature`. Crossing the frame changes where runes and pictures draw. Returns the new stack
 * (bottom first), or null when the layer cannot draw there.
 */
export function moveLayerInStack(layers, id, target, below) {
  const split = splitStack(layers, id);
  if (!split || target === id) return null;
  const { layer, rows } = split;
  const index = rows.findIndex((row) =>
    row.kind === 'layer' ? row.layer.id === target : row.kind === target,
  );
  if (index < 0) return null;
  const slot = below ? index + 1 : index;
  // The zone on the target's side of the gap comes first: dropping over the frame means on it.
  const zones = below
    ? [zoneUnder(rows[index]), zoneOver(rows[index + 1])]
    : [zoneOver(rows[index]), zoneUnder(rows[index - 1])];
  return insertAtSlot(rows, layer, slot, zones);
}

/**
 * Moves a layer one place up (`-1`) or down (`1`) in the panel, skipping gaps where it cannot
 * draw (runes step over the creature onto the frame). Null when it is already as far as it goes.
 */
export function stepLayerInStack(layers, id, direction) {
  const split = splitStack(layers, id);
  if (!split) return null;
  const { layer, rows, slot } = split;
  const step = direction < 0 ? -1 : 1;
  for (let gap = slot + step; gap >= 0 && gap <= rows.length; gap += step) {
    const result = insertAtSlot(rows, layer, gap, [zoneUnder(rows[gap - 1]), zoneOver(rows[gap])]);
    if (result) return result;
  }
  return null;
}

/** Which settings a layer type uses, for the panel. */
export function getLayerFields(type) {
  const defaults = LAYER_DEFAULTS[type] ?? {};
  return {
    style: 'style' in defaults,
    color: 'color' in defaults,
    color2: 'color2' in defaults,
    opacity: true,
    scale: 'scale' in defaults,
    density: 'density' in defaults,
    place: 'place' in defaults,
    path: 'path' in defaults,
    offset: 'offsetX' in defaults,
    seed: !['tint', 'vignette', 'image'].includes(type),
    // Creature effects change the art itself; they have no backdrop to blend with.
    blend: !CREATURE_TYPES.has(type),
  };
}

/** A new layer of `type` with its default settings and the given (or a random) seed. */
export function createLayer(type, { seed, id } = {}) {
  return normalizeLayer({
    type,
    id: id ?? newLayerId(),
    seed: seed ?? randomSeed(),
  });
}

/**
 * The stack with a copy of layer `id` just above it (later in the bottom-first stack), unlocked,
 * with the given id and name; null when the layer is missing or the stack is full.
 */
export function duplicateLayer(layers, id, { id: copyId, name } = {}) {
  const stack = normalizeLayers(layers);
  const index = stack.findIndex((layer) => layer.id === id);
  if (index < 0 || stack.length >= MAX_LAYERS) return null;
  const copy = normalizeLayer({
    ...stack[index],
    id: copyId ?? newLayerId(),
    name: name ?? stack[index].name,
    locked: false,
  });
  stack.splice(index + 1, 0, copy);
  return stack;
}

/**
 * The new offsets for an arrow key on a picture layer: a small step, ten times that with Shift.
 * Null when the key is not an arrow or the layer is not an unlocked picture.
 */
export function getImageLayerNudge(layer, key, { shiftKey = false } = {}) {
  const direction = NUDGE_KEYS[key];
  if (!direction || layer?.type !== 'image' || !layer.path || layer.locked) return null;
  const step = shiftKey ? NUDGE_STEP_LARGE : NUDGE_STEP;
  const move = (value, sign) =>
    Math.round(
      clamp(numberOr(value, 0) + sign * step, -LAYER_OFFSET_MAX, LAYER_OFFSET_MAX) * 1000,
    ) / 1000;
  return { offsetX: move(layer.offsetX, direction[0]), offsetY: move(layer.offsetY, direction[1]) };
}

export function normalizeLayers(value) {
  if (!Array.isArray(value)) return [];
  const seen = new Set();
  const layers = [];
  for (const raw of value) {
    const layer = normalizeLayer(raw);
    if (!layer) continue;
    if (seen.has(layer.id)) layer.id = newLayerId();
    seen.add(layer.id);
    layers.push(layer);
    if (layers.length >= MAX_LAYERS) break;
  }
  return layers;
}

export function normalizeLayer(raw) {
  if (!raw || typeof raw !== 'object' || !LAYER_TYPES.includes(raw.type)) return null;
  const defaults = LAYER_DEFAULTS[raw.type];
  const layer = {
    id: typeof raw.id === 'string' && raw.id ? raw.id.slice(0, 40) : newLayerId(),
    type: raw.type,
    enabled: raw.enabled !== false,
    seed: normalizeSeed(raw.seed),
    color: normalizeColor(raw.color, defaults.color ?? '#ffffff'),
    color2: normalizeColor(raw.color2, defaults.color2 ?? '#000000'),
    opacity: clamp(numberOr(raw.opacity, defaults.opacity), 0, 1),
    scale: clamp(numberOr(raw.scale, defaults.scale ?? 1), LAYER_SCALE_MIN, LAYER_SCALE_MAX),
    density: clamp(numberOr(raw.density, defaults.density ?? 0.5), 0, 1),
    style: PATTERN_STYLES.includes(raw.style) ? raw.style : (defaults.style ?? ''),
    place: getLayerPlaces(raw.type).includes(raw.place) ? raw.place : (defaults.place ?? 'behind'),
    blend: LAYER_BLENDS.includes(raw.blend) ? raw.blend : 'normal',
    // A name the user gave the layer; empty shows the layer type.
    name: typeof raw.name === 'string' ? raw.name.trim().slice(0, LAYER_NAME_MAX) : '',
    // A locked layer keeps its settings, position and mask until it is unlocked.
    locked: Boolean(raw.locked),
  };
  if (raw.type === 'image') {
    layer.path = typeof raw.path === 'string' ? raw.path.trim().slice(0, 500) : '';
    layer.offsetX = clamp(numberOr(raw.offsetX, 0), -LAYER_OFFSET_MAX, LAYER_OFFSET_MAX);
    layer.offsetY = clamp(numberOr(raw.offsetY, 0), -LAYER_OFFSET_MAX, LAYER_OFFSET_MAX);
    // A painted pop-out mask, as a PNG data URL over the picture.
    layer.mask =
      typeof raw.mask === 'string' &&
      raw.mask.startsWith('data:image/') &&
      raw.mask.length <= LAYER_MASK_MAX_LENGTH
        ? raw.mask
        : '';
  }
  return layer;
}

/* -------------------------------------------- */
/*  Variants and generated stacks               */
/* -------------------------------------------- */

/**
 * The same stack with new seeds, every colour turned by one shared hue shift (so the colours
 * still go together), and opacity, size and amount nudged. Same `seed`, same variant.
 */
export function rollVariant(layers, seed) {
  const random = createRandom(seed);
  // At least 30° away from the original, so no variant looks like the stack it came from.
  const hueShift = (30 + random() * 150) * (random() < 0.5 ? -1 : 1);
  return normalizeLayers(layers).map((layer) => {
    // A picture the user chose is theirs, and a locked layer is kept: variants leave both as is.
    if (layer.type === 'image' || layer.locked) return layer;
    const next = {
      ...layer,
      seed: Math.floor(random() * 2 ** 31),
      opacity: clamp(layer.opacity + (random() * 2 - 1) * 0.15, 0.15, 1),
      scale: clamp(layer.scale * (0.8 + random() * 0.45), LAYER_SCALE_MIN, LAYER_SCALE_MAX),
      density: clamp(layer.density + (random() * 2 - 1) * 0.25, 0, 1),
    };
    // Black and white shadows and vignettes stay as they are; only real colours turn.
    next.color = shiftHue(layer.color, hueShift);
    next.color2 = shiftHue(layer.color2, hueShift);
    if (layer.type === 'pattern' && random() < 0.25)
      next.style = PATTERN_STYLES[Math.floor(random() * PATTERN_STYLES.length)];
    return normalizeLayer(next);
  });
}

/** `count` variants of a stack, each from its own seed derived from `seed`. */
export function rollVariants(layers, seed, count = 6) {
  const random = createRandom(seed);
  return Array.from({ length: count }, () => rollVariant(layers, Math.floor(random() * 2 ** 31)));
}

/**
 * A whole stack made up from a seed: a backdrop (aura, pattern or both) in one colour scheme,
 * often a shadow, and sometimes runes, sparkles, a vignette or an outline.
 */
export function generateLayerStack(seed) {
  const random = createRandom(seed);
  const hue = random() * 360;
  const accent = hslToHex(hue, 0.75, 0.62);
  const deep = hslToHex(hue + 25 + random() * 30, 0.6, 0.18);
  const light = hslToHex(hue + 180 * (random() < 0.3 ? 1 : 0), 0.85, 0.8);
  const next = () => Math.floor(random() * 2 ** 31);
  const layers = [];
  const backdrop = random();
  if (backdrop < 0.4 || backdrop >= 0.75) {
    layers.push({
      type: 'pattern',
      seed: next(),
      style: PATTERN_STYLES[Math.floor(random() * PATTERN_STYLES.length)],
      color: accent,
      color2: deep,
      opacity: 0.4 + random() * 0.4,
      scale: 0.7 + random() * 0.8,
      density: random(),
    });
  }
  if (backdrop >= 0.4) {
    layers.push({
      type: 'aura',
      seed: next(),
      color: light,
      color2: accent,
      opacity: 0.6 + random() * 0.35,
      scale: 0.8 + random() * 0.5,
      density: random(),
    });
  }
  if (random() < 0.4)
    layers.push({
      type: 'runes',
      seed: next(),
      color: light,
      opacity: 0.6 + random() * 0.35,
      scale: 0.85 + random() * 0.2,
      density: random(),
      place: random() < 0.3 ? 'front' : 'behind',
    });
  if (random() < 0.55)
    layers.push({ type: 'shadow', seed: next(), opacity: 0.4 + random() * 0.3, scale: 1 });
  if (random() < 0.3)
    layers.push({ type: 'outline', seed: next(), color: light, scale: 0.6 + random() * 0.8 });
  if (random() < 0.3) layers.push({ type: 'vignette', opacity: 0.35 + random() * 0.35 });
  if (random() < 0.35)
    layers.push({ type: 'sparkles', seed: next(), color: light, density: random() });
  return normalizeLayers(layers);
}

/* -------------------------------------------- */
/*  Drawing                                     */
/* -------------------------------------------- */

const sceneCache = new Map();
const SCENE_CACHE_LIMIT = 48;

/**
 * Draws the enabled layers of one stage (`behind`, `over`, `pop` or `front`). `geometry` gives the
 * token's `size`, `center` and the frame opening's `radius`; the caller clips. Each layer is
 * drawn once into its own canvas and reused while its settings and the geometry stay the same.
 */
export function drawLayerStage(
  context,
  layers,
  stage,
  geometry,
  { createCanvas, getImage, getMask, onImage } = {},
) {
  if (!Array.isArray(layers) || !layers.length) return;
  const make = createCanvas ?? defaultCreateCanvas(context);
  if (!make) return;
  for (const layer of layers) {
    if (!layer?.enabled || layer.opacity <= 0) continue;
    if (stage === 'pop' ? !isPopOutLayer(layer) : getLayerStage(layer) !== stage) continue;
    if (layer.type === 'image') {
      const rect = drawImageLayer(context, layer, geometry, getImage?.(layer.path) ?? null, {
        // A painted pop-out mask picks which parts of the picture break out.
        mask: stage === 'pop' ? (getMask?.(layer) ?? null) : null,
        make,
      });
      if (rect) onImage?.(layer, rect, stage, { size: geometry.size, radius: geometry.radius });
      continue;
    }
    const canvas = getSceneLayerCanvas(layer, geometry, make);
    if (!canvas) continue;
    context.save();
    context.globalAlpha *= layer.opacity;
    applyBlend(context, layer);
    context.drawImage(canvas, 0, 0, geometry.size, geometry.size);
    context.restore();
  }
}

/**
 * Where an image layer's picture is drawn on a token of `geometry`, or null without a picture:
 * fitted whole inside the frame opening at `scale` 1 and moved by fractions of its radius.
 */
export function getImageLayerRect(layer, geometry, image) {
  const width = image?.naturalWidth ?? image?.width;
  const height = image?.naturalHeight ?? image?.height;
  if (!width || !height) return null;
  const fit = ((geometry.radius * 2) / Math.max(width, height)) * layer.scale;
  const drawnWidth = width * fit;
  const drawnHeight = height * fit;
  return {
    x: geometry.center + layer.offsetX * geometry.radius - drawnWidth / 2,
    y: geometry.center + layer.offsetY * geometry.radius - drawnHeight / 2,
    width: drawnWidth,
    height: drawnHeight,
  };
}

/**
 * Draws an image layer's picture (see getImageLayerRect), kept only where `mask` is painted when
 * one is given; the mask covers the picture. Returns the rect drawn, or null while the picture is
 * missing or still loading.
 */
function drawImageLayer(context, layer, geometry, image, { mask = null, make = null } = {}) {
  const rect = getImageLayerRect(layer, geometry, image);
  if (!rect) return null;
  let source = image;
  let target = rect;
  if (mask && make) {
    // Masked on a token-sized scratch canvas, so a picture scaled far past the token stays cheap.
    const size = Math.max(1, Math.round(geometry.size));
    const scratch = getScratchCanvas(make, size);
    const scratchContext = scratch.getContext('2d');
    scratchContext.clearRect(0, 0, size, size);
    scratchContext.globalCompositeOperation = 'source-over';
    scratchContext.drawImage(image, rect.x, rect.y, rect.width, rect.height);
    scratchContext.globalCompositeOperation = 'destination-in';
    scratchContext.drawImage(mask, rect.x, rect.y, rect.width, rect.height);
    scratchContext.globalCompositeOperation = 'source-over';
    source = scratch;
    target = { x: 0, y: 0, width: geometry.size, height: geometry.size };
  }
  context.save();
  context.globalAlpha *= layer.opacity;
  applyBlend(context, layer);
  context.drawImage(source, target.x, target.y, target.width, target.height);
  context.restore();
  return rect;
}

function applyBlend(context, layer) {
  if (layer.blend && layer.blend !== 'normal') context.globalCompositeOperation = layer.blend;
}

const scratchCanvases = new WeakMap();

function getScratchCanvas(make, size) {
  const held = scratchCanvases.get(make);
  if (held?.width === size && held.height === size) return held;
  const canvas = make(size, size);
  scratchCanvases.set(make, canvas);
  return canvas;
}

function getSceneLayerCanvas(layer, geometry, make) {
  const size = Math.max(1, Math.round(geometry.size));
  const key = JSON.stringify([
    layer.type,
    layer.seed,
    layer.color,
    layer.color2,
    layer.scale,
    layer.density,
    layer.style,
    layer.place,
    size,
    Math.round(geometry.radius * 100),
    Math.round((geometry.outerRadius ?? geometry.radius) * 100),
  ]);
  if (sceneCache.has(key)) {
    const canvas = sceneCache.get(key);
    sceneCache.delete(key);
    sceneCache.set(key, canvas);
    return canvas;
  }
  const canvas = make(size, size);
  const context = canvas.getContext('2d');
  const scale = size / geometry.size;
  const shape = {
    size,
    center: geometry.center * scale,
    radius: geometry.radius * scale,
    outerRadius: (geometry.outerRadius ?? geometry.radius) * scale,
  };
  const painter = SCENE_PAINTERS[layer.type];
  if (!painter) return null;
  painter(context, layer, shape, createRandom(layer.seed));
  sceneCache.set(key, canvas);
  while (sceneCache.size > SCENE_CACHE_LIMIT) sceneCache.delete(sceneCache.keys().next().value);
  return canvas;
}

const SCENE_PAINTERS = {
  aura: paintAura,
  pattern: paintPattern,
  runes: paintRunes,
  sparkles: paintSparkles,
  vignette: paintVignette,
};

function paintAura(context, layer, { center, radius }, random) {
  const reach = radius * layer.scale;
  const glow = context.createRadialGradient(center, center, 0, center, center, reach);
  glow.addColorStop(0, withAlpha(layer.color, 0.95));
  glow.addColorStop(0.45, withAlpha(layer.color2, 0.6));
  glow.addColorStop(1, withAlpha(layer.color2, 0));
  context.fillStyle = glow;
  context.fillRect(0, 0, center * 2, center * 2);
  // Seeded lobes break up the perfect circle; more of them with more density.
  const lobes = 4 + Math.round(layer.density * 8);
  context.globalCompositeOperation = 'lighter';
  for (let index = 0; index < lobes; index += 1) {
    const angle = random() * Math.PI * 2;
    const distance = reach * (0.25 + random() * 0.45);
    const x = center + Math.cos(angle) * distance;
    const y = center + Math.sin(angle) * distance;
    const size = reach * (0.2 + random() * 0.35);
    const lobe = context.createRadialGradient(x, y, 0, x, y, size);
    const color = random() < 0.5 ? layer.color : layer.color2;
    lobe.addColorStop(0, withAlpha(color, 0.35));
    lobe.addColorStop(1, withAlpha(color, 0));
    context.fillStyle = lobe;
    context.fillRect(x - size, y - size, size * 2, size * 2);
  }
  context.globalCompositeOperation = 'source-over';
}

function paintPattern(context, layer, { size, radius }, random) {
  context.fillStyle = layer.color2;
  context.fillRect(0, 0, size, size);
  const cell = Math.max(3, radius * 0.16 * layer.scale);
  context.strokeStyle = layer.color;
  context.fillStyle = layer.color;
  context.lineWidth = Math.max(1, cell * 0.08);
  const painter = PATTERN_PAINTERS[layer.style] ?? PATTERN_PAINTERS.hex;
  painter(context, { size, cell, density: layer.density, color: layer.color }, random);
}

const PATTERN_PAINTERS = {
  hex(context, { size, cell, density, color }, random) {
    const width = Math.sqrt(3) * cell;
    const rowHeight = cell * 1.5;
    for (let row = -1; row * rowHeight < size + cell; row += 1) {
      for (let col = -1; col * width < size + width; col += 1) {
        const x = col * width + (row % 2 ? width / 2 : 0);
        const y = row * rowHeight;
        hexPath(context, x, y, cell);
        if (random() < density * 0.35) {
          context.save();
          context.fillStyle = withAlpha(color, 0.25);
          context.fill();
          context.restore();
        }
        context.stroke();
      }
    }
  },
  scales(context, { size, cell, density, color }, random) {
    const step = cell * 1.2;
    for (let row = -1; row * step * 0.5 < size + step; row += 1) {
      for (let col = -1; col * step < size + step; col += 1) {
        const x = col * step + (row % 2 ? step / 2 : 0);
        const y = row * step * 0.5;
        context.beginPath();
        context.arc(x, y, step * 0.6, 0, Math.PI);
        if (random() < density * 0.3) {
          context.save();
          context.fillStyle = withAlpha(color, 0.2);
          context.fill();
          context.restore();
        }
        context.stroke();
      }
    }
  },
  stars(context, { size, cell, density }, random) {
    const count = Math.round(((size * size) / (cell * cell)) * (0.3 + density * 1.2));
    for (let index = 0; index < count; index += 1) {
      const x = random() * size;
      const y = random() * size;
      const radius = Math.max(0.5, cell * 0.05 * (0.4 + random() * random() * 3));
      context.globalAlpha = 0.35 + random() * 0.65;
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
  },
  stripes(context, { size, cell, density }, random) {
    const angle = random() * Math.PI;
    const gap = cell * (0.6 + (1 - density) * 0.9);
    context.save();
    context.translate(size / 2, size / 2);
    context.rotate(angle);
    context.lineWidth = gap * 0.35;
    for (let x = -size; x <= size; x += gap) {
      context.beginPath();
      context.moveTo(x, -size);
      context.lineTo(x, size);
      context.stroke();
    }
    context.restore();
  },
  stone(context, { size, cell, density, color }, random) {
    // Cells around seeded points, outlined where the nearest point changes.
    const points = [];
    const count = Math.max(6, Math.round(((size * size) / (cell * cell * 4)) * (0.6 + density)));
    for (let index = 0; index < count; index += 1)
      points.push([random() * size, random() * size, 0.1 + random() * 0.25]);
    const image = context.getImageData(0, 0, size, size);
    const data = image.data;
    const [red, green, blue] = hexToRgb(color);
    const step = 1;
    const owners = new Int32Array(Math.ceil(size / step) ** 2);
    const columns = Math.ceil(size / step);
    for (let y = 0; y < size; y += step) {
      for (let x = 0; x < size; x += step) {
        let best = 0;
        let bestDistance = Infinity;
        for (let index = 0; index < points.length; index += 1) {
          const dx = points[index][0] - x;
          const dy = points[index][1] - y;
          const distance = dx * dx + dy * dy;
          if (distance < bestDistance) {
            bestDistance = distance;
            best = index;
          }
        }
        owners[(y / step) * columns + x / step] = best;
      }
    }
    for (let y = 0; y < size; y += 1) {
      for (let x = 0; x < size; x += 1) {
        const cx = Math.min(columns - 1, Math.floor(x / step));
        const cy = Math.min(columns - 1, Math.floor(y / step));
        const owner = owners[cy * columns + cx];
        const edge =
          (cx + 1 < columns && owners[cy * columns + cx + 1] !== owner) ||
          (cy + 1 < columns && owners[(cy + 1) * columns + cx] !== owner);
        const mix = edge ? 0.9 : points[owner][2];
        const offset = (y * size + x) * 4;
        data[offset] += (red - data[offset]) * mix;
        data[offset + 1] += (green - data[offset + 1]) * mix;
        data[offset + 2] += (blue - data[offset + 2]) * mix;
        data[offset + 3] = 255;
      }
    }
    context.putImageData(image, 0, 0);
  },
  dots(context, { size, cell, density }) {
    const step = cell * 0.9;
    const middle = size / 2;
    for (let y = step / 2; y < size; y += step) {
      for (let x = step / 2; x < size; x += step) {
        const away = Math.hypot(x - middle, y - middle) / middle;
        const radius = step * 0.42 * Math.max(0.08, 1 - away * (1.1 - density * 0.6));
        context.beginPath();
        context.arc(x, y, radius, 0, Math.PI * 2);
        context.fill();
      }
    }
  },
};

function hexPath(context, x, y, radius) {
  context.beginPath();
  for (let corner = 0; corner < 6; corner += 1) {
    const angle = Math.PI / 6 + (corner * Math.PI) / 3;
    const px = x + Math.cos(angle) * radius;
    const py = y + Math.sin(angle) * radius;
    if (corner) context.lineTo(px, py);
    else context.moveTo(px, py);
  }
  context.closePath();
}

/** A circle of made-up glyphs, each a few strokes between points of a 3×3 grid. */
function paintRunes(context, layer, { center, radius, outerRadius }, random) {
  const front = layer.place === 'front';
  // In front the circle sits on the frame band; behind, inside the opening.
  const ringRadius = front
    ? (radius + outerRadius) / 2
    : radius * Math.min(0.95, 0.78 * layer.scale);
  const count = 8 + Math.round(layer.density * 12);
  const glyphSize = Math.min(
    ((Math.PI * 2 * ringRadius) / count) * 0.62,
    front ? Math.max(4, (outerRadius - radius) * 0.85) : radius * 0.14 * layer.scale,
  );
  context.strokeStyle = layer.color;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.shadowColor = layer.color;
  context.shadowBlur = glyphSize * 0.5;
  context.lineWidth = Math.max(1, glyphSize * 0.09);
  if (!front) {
    for (const offset of [-0.62, 0.62]) {
      context.beginPath();
      context.arc(center, center, ringRadius + glyphSize * offset, 0, Math.PI * 2);
      context.stroke();
    }
  }
  const turn = random() * Math.PI * 2;
  for (let index = 0; index < count; index += 1) {
    const angle = turn + (index / count) * Math.PI * 2;
    context.save();
    context.translate(center + Math.cos(angle) * ringRadius, center + Math.sin(angle) * ringRadius);
    context.rotate(angle + Math.PI / 2);
    drawGlyph(context, glyphSize, random);
    context.restore();
  }
}

function drawGlyph(context, size, random) {
  const point = () => [
    (Math.floor(random() * 3) - 1) * size * 0.4,
    (Math.floor(random() * 3) - 1) * size * 0.4,
  ];
  const strokes = 2 + Math.floor(random() * 3);
  context.beginPath();
  for (let index = 0; index < strokes; index += 1) {
    const [x1, y1] = point();
    let [x2, y2] = point();
    if (x1 === x2 && y1 === y2) y2 = -y1 || size * 0.4;
    context.moveTo(x1, y1);
    if (random() < 0.3) context.quadraticCurveTo(0, 0, x2, y2);
    else context.lineTo(x2, y2);
  }
  context.stroke();
  if (random() < 0.4) {
    const [x, y] = point();
    context.beginPath();
    context.arc(x, y, size * 0.07, 0, Math.PI * 2);
    context.stroke();
  }
}

function paintSparkles(context, layer, { center, outerRadius }, random) {
  const count = Math.round(6 + layer.density * 50);
  const reach = outerRadius * 1.02;
  context.fillStyle = layer.color;
  context.shadowColor = layer.color;
  for (let index = 0; index < count; index += 1) {
    const angle = random() * Math.PI * 2;
    const distance = Math.sqrt(random()) * reach;
    const x = center + Math.cos(angle) * distance;
    const y = center + Math.sin(angle) * distance;
    const size = outerRadius * 0.035 * layer.scale * (0.3 + random() * random() * 1.7);
    context.globalAlpha = 0.45 + random() * 0.55;
    context.shadowBlur = size * 2;
    drawStar(context, x, y, size);
  }
  context.globalAlpha = 1;
}

function drawStar(context, x, y, size) {
  const thin = size * 0.22;
  context.beginPath();
  context.moveTo(x, y - size);
  context.quadraticCurveTo(x + thin, y - thin, x + size, y);
  context.quadraticCurveTo(x + thin, y + thin, x, y + size);
  context.quadraticCurveTo(x - thin, y + thin, x - size, y);
  context.quadraticCurveTo(x - thin, y - thin, x, y - size);
  context.fill();
}

function paintVignette(context, layer, { center, radius }) {
  const inner = radius * clamp(0.75 - (layer.scale - 1) * 0.3, 0.05, 0.95);
  const shade = context.createRadialGradient(center, center, inner, center, center, radius);
  shade.addColorStop(0, withAlpha(layer.color, 0));
  shade.addColorStop(1, withAlpha(layer.color, 1));
  context.fillStyle = shade;
  context.fillRect(0, 0, center * 2, center * 2);
}

/* -------------------------------------------- */
/*  Creature layers                             */
/* -------------------------------------------- */

const creatureCache = new WeakMap();

/**
 * The creature art with its creature layers (shadow, outline, tint) applied in stack order, or the
 * art itself when there are none. With `cache`, the result is kept per art and reused while the
 * layers stay the same; pass `cache: false` for art that is redrawn in place (animation frames).
 */
export function applyCreatureLayers(image, layers, { createCanvas, cache = true } = {}) {
  const active = (layers ?? []).filter(
    (layer) => layer?.enabled && getLayerStage(layer) === 'creature' && layer.opacity > 0,
  );
  if (!image || !active.length) return image;
  const width = image.width;
  const height = image.height;
  if (!width || !height) return image;
  const key = JSON.stringify(active.map(({ id: _id, enabled: _enabled, ...rest }) => rest));
  if (cache) {
    const cached = creatureCache.get(image);
    if (cached?.key === key) return cached.canvas;
  }
  const make = createCanvas ?? defaultCreateCanvas(null);
  if (!make) return image;
  let current = image;
  for (const layer of active) current = CREATURE_PAINTERS[layer.type](current, layer, make);
  if (cache) creatureCache.set(image, { key, canvas: current });
  return current;
}

const CREATURE_PAINTERS = {
  shadow(image, layer, make) {
    const { width, height } = image;
    const reach = Math.max(width, height);
    const angle = Math.PI * (0.25 + createRandom(layer.seed)() * 0.5);
    const distance = reach * 0.03 * layer.scale;
    const result = make(width, height);
    const context = result.getContext('2d');
    // The shadow alone: the art is drawn off the canvas and its shadow cast back onto it.
    const away = width * 2 + reach;
    context.shadowColor = withAlpha(layer.color, layer.opacity);
    context.shadowBlur = reach * 0.02 * layer.scale;
    context.shadowOffsetX = away + Math.cos(angle) * distance;
    context.shadowOffsetY = Math.sin(angle) * distance;
    context.drawImage(image, -away, 0, width, height);
    context.shadowColor = 'transparent';
    context.drawImage(image, 0, 0, width, height);
    return result;
  },
  outline(image, layer, make) {
    const { width, height } = image;
    const thickness = Math.max(1, Math.max(width, height) * 0.012 * layer.scale);
    const silhouette = makeSilhouette(image, layer.color, make);
    const result = make(width, height);
    const context = result.getContext('2d');
    context.globalAlpha = layer.opacity;
    const steps = 16;
    for (let index = 0; index < steps; index += 1) {
      const angle = (index / steps) * Math.PI * 2;
      context.drawImage(
        silhouette,
        Math.cos(angle) * thickness,
        Math.sin(angle) * thickness,
        width,
        height,
      );
    }
    context.globalAlpha = 1;
    context.drawImage(image, 0, 0, width, height);
    return result;
  },
  tint(image, layer, make) {
    const { width, height } = image;
    const result = make(width, height);
    const context = result.getContext('2d');
    context.drawImage(image, 0, 0, width, height);
    context.globalAlpha = layer.opacity;
    context.globalCompositeOperation = 'color';
    context.fillStyle = layer.color;
    context.fillRect(0, 0, width, height);
    // The colour blend fills see-through pixels too; keep only the creature's own shape.
    context.globalAlpha = 1;
    context.globalCompositeOperation = 'destination-in';
    context.drawImage(image, 0, 0, width, height);
    return result;
  },
};

function makeSilhouette(image, color, make) {
  const canvas = make(image.width, image.height);
  const context = canvas.getContext('2d');
  context.drawImage(image, 0, 0, image.width, image.height);
  context.globalCompositeOperation = 'source-in';
  context.fillStyle = color;
  context.fillRect(0, 0, image.width, image.height);
  return canvas;
}

/* -------------------------------------------- */
/*  Helpers                                     */
/* -------------------------------------------- */

/** A seeded random number generator (mulberry32): the same seed gives the same numbers. */
export function createRandom(seed) {
  let state = normalizeSeed(seed) || 1;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomSeed() {
  return Math.floor(Math.random() * 2 ** 31);
}

function normalizeSeed(value) {
  const number = Math.floor(Number(value));
  return Number.isFinite(number) ? Math.abs(number) % 2 ** 31 : 1;
}

function newLayerId() {
  return `layer-${Math.random().toString(36).slice(2, 10)}`;
}

function defaultCreateCanvas(context) {
  const document = context?.canvas?.ownerDocument ?? globalThis.document;
  if (typeof globalThis.OffscreenCanvas === 'function')
    return (width, height) => new globalThis.OffscreenCanvas(width, height);
  if (!document?.createElement) return null;
  return (width, height) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas;
  };
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function numberOr(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function normalizeColor(value, fallback) {
  return /^#[0-9a-f]{6}$/i.test(String(value ?? '')) ? String(value).toLowerCase() : fallback;
}

function hexToRgb(hex) {
  const value = parseInt(String(hex).slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function withAlpha(hex, alpha) {
  const [red, green, blue] = hexToRgb(hex);
  return `rgba(${red}, ${green}, ${blue}, ${clamp(alpha, 0, 1)})`;
}

function hexToHsl(hex) {
  const [red, green, blue] = hexToRgb(hex).map((channel) => channel / 255);
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const lightness = (max + min) / 2;
  if (max === min) return [0, 0, lightness];
  const delta = max - min;
  const saturation = lightness > 0.5 ? delta / (2 - max - min) : delta / (max + min);
  let hue;
  if (max === red) hue = (green - blue) / delta + (green < blue ? 6 : 0);
  else if (max === green) hue = (blue - red) / delta + 2;
  else hue = (red - green) / delta + 4;
  return [hue * 60, saturation, lightness];
}

export function hslToHex(hue, saturation, lightness) {
  const h = (((hue % 360) + 360) % 360) / 360;
  const toChannel = (offset) => {
    const t = (h + offset + 1) % 1;
    const q =
      lightness < 0.5
        ? lightness * (1 + saturation)
        : lightness + saturation - lightness * saturation;
    const p = 2 * lightness - q;
    let value;
    if (t < 1 / 6) value = p + (q - p) * 6 * t;
    else if (t < 1 / 2) value = q;
    else if (t < 2 / 3) value = p + (q - p) * (2 / 3 - t) * 6;
    else value = p;
    return Math.round(clamp(value, 0, 1) * 255)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${toChannel(1 / 3)}${toChannel(0)}${toChannel(-1 / 3)}`;
}

function shiftHue(hex, degrees) {
  const [hue, saturation, lightness] = hexToHsl(hex);
  if (saturation < 0.05) return hex;
  return hslToHex(hue + degrees, saturation, lightness);
}
