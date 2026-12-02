import test from 'node:test';
import assert from 'node:assert/strict';
import { createCanvas } from 'canvas';

import { drawTokenFrame, drawRingSubject } from '../scripts/token-composer.js';
import {
  LAYER_TYPES,
  MAX_LAYERS,
  applyCreatureLayers,
  createLayer,
  drawLayerStage,
  generateLayerStack,
  getLayerStage,
  normalizeLayers,
  rollVariant,
  rollVariants,
} from '../scripts/token-layers.js';

const make = (width, height) => createCanvas(width, height);

function pixel(canvas, x, y) {
  return [...canvas.getContext('2d').getImageData(x, y, 1, 1).data];
}

function renderStage(layers, stage, size = 96) {
  const canvas = make(size, size);
  drawLayerStage(
    canvas.getContext('2d'),
    layers,
    stage,
    {
      size,
      center: size / 2,
      radius: size * 0.4,
      outerRadius: size * 0.48,
    },
    { createCanvas: make },
  );
  return canvas.toDataURL();
}

function creature(size = 40) {
  const canvas = make(size, size);
  const context = canvas.getContext('2d');
  context.fillStyle = '#808080';
  context.fillRect(size * 0.25, size * 0.25, size * 0.5, size * 0.5);
  return canvas;
}

test('layers are cleaned up: unknown types dropped, values clamped, at most MAX_LAYERS', () => {
  const layers = normalizeLayers([
    { type: 'aura', opacity: 7, scale: -1, color: 'red', seed: 'x' },
    { type: 'nope' },
    null,
    ...Array.from({ length: 20 }, () => ({ type: 'sparkles' })),
  ]);
  assert.equal(layers.length, MAX_LAYERS);
  assert.equal(layers[0].opacity, 1);
  assert.equal(layers[0].scale, 0.25);
  assert.equal(layers[0].color, '#7fd4ff');
  assert.equal(new Set(layers.map((layer) => layer.id)).size, layers.length);
  assert.deepEqual(normalizeLayers('junk'), []);
});

test('each layer type has a stage, and runes move in front when placed there', () => {
  for (const type of LAYER_TYPES) assert.ok(getLayerStage({ type }));
  assert.equal(getLayerStage({ type: 'runes', place: 'front' }), 'front');
  assert.equal(getLayerStage({ type: 'runes' }), 'behind');
  assert.equal(getLayerStage({ type: 'tint' }), 'creature');
});

test('every scene layer is drawn the same from the same seed, and differently from another', () => {
  for (const type of ['aura', 'pattern', 'runes', 'sparkles']) {
    const one = createLayer(type, { seed: 11 });
    const stage = getLayerStage(one);
    const again = renderStage([{ ...one, id: 'other' }], stage);
    assert.equal(renderStage([one], stage), again, `${type} repeats`);
    assert.notEqual(renderStage([{ ...one, seed: 12 }], stage), again, `${type} changes with seed`);
  }
});

test('every pattern style draws something', () => {
  for (const style of ['hex', 'scales', 'stars', 'stripes', 'stone', 'dots']) {
    const blank = make(64, 64).toDataURL();
    assert.notEqual(
      renderStage(
        [createLayer('pattern', { seed: 3 })].map((l) => ({ ...l, style })),
        'behind',
        64,
      ),
      blank,
      style,
    );
  }
});

test('hidden layers and other stages draw nothing', () => {
  const blank = make(96, 96).toDataURL();
  const aura = createLayer('aura', { seed: 1 });
  assert.equal(renderStage([{ ...aura, enabled: false }], 'behind'), blank);
  assert.equal(renderStage([aura], 'front'), blank);
});

test('a variant keeps the stack but rolls seeds and turns colours together', () => {
  const layers = normalizeLayers([
    { type: 'aura', color: '#ff0000', color2: '#00ff00', seed: 1 },
    { type: 'shadow', seed: 2 },
  ]);
  const variant = rollVariant(layers, 99);
  assert.deepEqual(
    variant.map((layer) => layer.type),
    ['aura', 'shadow'],
  );
  assert.deepEqual(rollVariant(layers, 99), variant, 'same seed, same variant');
  assert.notEqual(variant[0].seed, layers[0].seed);
  assert.notEqual(variant[0].color, '#ff0000');
  assert.equal(variant[1].color, '#000000', 'black stays black');
  const many = rollVariants(layers, 5, 6);
  assert.equal(many.length, 6);
  assert.equal(new Set(many.map((stack) => stack[0].color)).size, 6);
});

test('a generated stack is repeatable and always has a backdrop', () => {
  for (let seed = 1; seed < 40; seed += 1) {
    const stack = generateLayerStack(seed);
    assert.deepEqual(
      stack.map(({ id: _id, ...rest }) => rest),
      generateLayerStack(seed).map(({ id: _id, ...rest }) => rest),
    );
    assert.ok(stack.some((layer) => layer.type === 'aura' || layer.type === 'pattern'));
  }
});

test('tint recolours the creature without filling around it', () => {
  const art = creature();
  const tinted = applyCreatureLayers(
    art,
    normalizeLayers([{ type: 'tint', color: '#ff0000', opacity: 1 }]),
    { createCanvas: make },
  );
  const [red, green, blue, alpha] = pixel(tinted, 20, 20);
  assert.ok(red > green + 30 && red > blue + 30, `tinted ${red},${green},${blue}`);
  assert.equal(alpha, 255);
  assert.equal(pixel(tinted, 2, 2)[3], 0);
});

test('outline and shadow reach past the creature, and the art is unchanged without them', () => {
  const art = creature();
  assert.equal(applyCreatureLayers(art, [], { createCanvas: make }), art);
  const outlined = applyCreatureLayers(art, normalizeLayers([{ type: 'outline', scale: 3 }]), {
    createCanvas: make,
  });
  assert.ok(pixel(outlined, 9, 20)[3] > 0, 'outline left of the square');
  assert.deepEqual(pixel(outlined, 20, 20).slice(0, 3), [128, 128, 128]);
  const shadowed = applyCreatureLayers(
    art,
    normalizeLayers([{ type: 'shadow', scale: 3, seed: 4 }]),
    { createCanvas: make },
  );
  assert.ok(pixel(shadowed, 20, 33)[3] > 0, 'shadow below the square');
});

test('creature layers are cached per art until they change', () => {
  const art = creature();
  const layers = normalizeLayers([{ type: 'tint', color: '#0000ff' }]);
  const first = applyCreatureLayers(art, layers, { createCanvas: make });
  assert.equal(applyCreatureLayers(art, layers, { createCanvas: make }), first);
  assert.notEqual(
    applyCreatureLayers(art, [{ ...layers[0], color: '#00ff00' }], { createCanvas: make }),
    first,
  );
  assert.notEqual(applyCreatureLayers(art, layers, { createCanvas: make, cache: false }), first);
});

test('a token draws behind layers under the creature and front layers over the frame', () => {
  const size = 100;
  const art = creature(100);
  const layers = normalizeLayers([
    { type: 'pattern', style: 'stripes', color: '#00ff00', color2: '#00ff00', opacity: 1 },
  ]);
  const canvas = make(size, size);
  drawTokenFrame(canvas.getContext('2d'), art, {
    size,
    borderWidth: 6,
    borderColor: '#000000',
    tokenLayers: layers,
    createCanvas: make,
  });
  assert.deepEqual(pixel(canvas, 50, 50).slice(0, 3), [128, 128, 128], 'creature on top');
  assert.deepEqual(pixel(canvas, 50, 15).slice(0, 3), [0, 255, 0], 'pattern behind it');
  assert.deepEqual(pixel(canvas, 50, 2).slice(0, 3), [0, 0, 0], 'frame not covered');

  const front = make(size, size);
  drawTokenFrame(front.getContext('2d'), art, {
    size,
    borderWidth: 6,
    tokenLayers: normalizeLayers([{ type: 'vignette', color: '#ff0000', opacity: 1, scale: 3 }]),
    createCanvas: make,
  });
  const [red] = pixel(front, 50, 30);
  assert.ok(red > 128, 'vignette over the creature');

  const ring = make(size, size);
  drawRingSubject(ring.getContext('2d'), art, { size, tokenLayers: layers, createCanvas: make });
  assert.deepEqual(pixel(ring, 50, 20).slice(0, 3), [0, 255, 0], 'dynamic ring subject too');
});

test('an image layer draws the chosen picture behind the creature or on top, fitted and moved', () => {
  const size = 100;
  const picture = make(20, 10);
  const pictureContext = picture.getContext('2d');
  pictureContext.fillStyle = '#ff00ff';
  pictureContext.fillRect(0, 0, 20, 10);
  const [layer] = normalizeLayers([
    { type: 'image', path: 'art/emblem.webp', opacity: 1, offsetY: -0.5 },
  ]);
  assert.equal(getLayerStage(layer), 'behind');
  assert.equal(getLayerStage({ ...layer, place: 'front' }), 'front');
  const draw = (layers) => {
    const canvas = make(size, size);
    drawLayerStage(
      canvas.getContext('2d'),
      layers,
      getLayerStage(layers[0]),
      { size, center: 50, radius: 40, outerRadius: 48 },
      { createCanvas: make, getImage: (path) => (path === 'art/emblem.webp' ? picture : null) },
    );
    return canvas;
  };
  const drawn = draw([layer]);
  // 80 px wide (the opening's diameter), 40 px tall, centred 20 px above the middle.
  assert.deepEqual(pixel(drawn, 50, 30).slice(0, 3), [255, 0, 255]);
  assert.equal(pixel(drawn, 50, 55)[3], 0);
  assert.equal(pixel(drawn, 50, 8)[3], 0);
  assert.equal(
    draw([{ ...layer, path: 'missing.webp' }]).toDataURL(),
    make(size, size).toDataURL(),
  );
  assert.deepEqual(rollVariant([layer], 3)[0], layer, 'variants keep the picture as placed');
  assert.equal(normalizeLayers([{ type: 'image', offsetX: 9 }])[0].offsetX, 2);
});

test('a pop-out image layer breaks out over the top of the frame but not the bottom', () => {
  const size = 100;
  const picture = make(20, 10);
  const pictureContext = picture.getContext('2d');
  pictureContext.fillStyle = '#ff00ff';
  pictureContext.fillRect(0, 0, 20, 10);
  const getLayerImage = () => picture;
  // Wide enough to cover the whole token.
  const [layer] = normalizeLayers([{ type: 'image', path: 'p.webp', opacity: 1, scale: 3 }]);
  const render = (place, draw = drawTokenFrame) => {
    const canvas = make(size, size);
    draw(canvas.getContext('2d'), creature(30), {
      size,
      borderWidth: 6,
      borderColor: '#000000',
      tokenLayers: [{ ...layer, place }],
      createCanvas: make,
      getLayerImage,
    });
    return canvas;
  };
  const behind = render('behind');
  assert.deepEqual(pixel(behind, 50, 2).slice(0, 3), [0, 0, 0], 'behind stays inside the frame');
  const popped = render('popout');
  assert.deepEqual(pixel(popped, 50, 2).slice(0, 3), [255, 0, 255], 'top breaks out over it');
  assert.deepEqual(pixel(popped, 50, 97).slice(0, 3), [0, 0, 0], 'bottom stays behind the frame');
  assert.deepEqual(pixel(popped, 50, 20).slice(0, 3), [255, 0, 255], 'inside, as behind');

  const ring = render('popout', drawRingSubject);
  assert.deepEqual(pixel(ring, 50, 5).slice(0, 3), [255, 0, 255], 'dynamic ring subject too');
  assert.equal(pixel(ring, 50, 97)[3], 0);

  assert.equal(normalizeLayers([{ type: 'runes', place: 'popout' }])[0].place, 'behind');
});

test('a painted mask picks which parts of a pop-out image layer break out, below the line too', () => {
  const size = 100;
  const picture = make(20, 10);
  const pictureContext = picture.getContext('2d');
  pictureContext.fillStyle = '#ff00ff';
  pictureContext.fillRect(0, 0, 20, 10);
  // Left half painted only.
  const mask = make(40, 20);
  mask.getContext('2d').fillStyle = '#ffffff';
  mask.getContext('2d').fillRect(0, 0, 20, 20);
  const [layer] = normalizeLayers([
    {
      type: 'image',
      path: 'p.webp',
      opacity: 1,
      scale: 3,
      place: 'popout',
      mask: 'data:image/png;base64,AA',
    },
  ]);
  assert.equal(layer.mask, 'data:image/png;base64,AA');
  assert.equal(normalizeLayers([{ type: 'image', mask: 'javascript:1' }])[0].mask, '');
  const rects = [];
  const canvas = make(size, size);
  drawTokenFrame(canvas.getContext('2d'), creature(30), {
    size,
    borderWidth: 6,
    borderColor: '#000000',
    tokenLayers: [layer],
    createCanvas: make,
    getLayerImage: () => picture,
    getLayerMask: (entry) => (entry.id === layer.id ? mask : null),
    onLayerImage: (entry, rect, stage, pop) => rects.push({ stage, rect, pop }),
  });
  // The picture is three openings wide, centred on the token, so its left half ends at x = 50.
  assert.deepEqual(pixel(canvas, 3, 50).slice(0, 3), [255, 0, 255], 'painted part breaks out');
  assert.deepEqual(pixel(canvas, 3, 90).slice(0, 3), [255, 0, 255], 'below the cutoff line too');
  assert.deepEqual(pixel(canvas, 97, 50).slice(0, 3), [0, 0, 0], 'unpainted part stays behind');
  assert.deepEqual(pixel(canvas, 65, 20).slice(0, 3), [255, 0, 255], 'inside, the whole picture');
  const pop = rects.find((entry) => entry.stage === 'pop');
  assert.ok(pop && pop.pop.size === size && pop.pop.cutoff > 0, 'the pop stage reports its rect');
  assert.ok(pop.rect.width > size * 2, 'three times the opening');
});

test('a layer blends with what is under it by its blend mode', () => {
  assert.equal(normalizeLayers([{ type: 'aura', blend: 'multiply' }])[0].blend, 'multiply');
  assert.equal(normalizeLayers([{ type: 'aura', blend: 'source-in' }])[0].blend, 'normal');
  const geometry = { size: 40, center: 20, radius: 18, outerRadius: 20 };
  const draw = (blend) => {
    const canvas = make(40, 40);
    const context = canvas.getContext('2d');
    context.fillStyle = '#808080';
    context.fillRect(0, 0, 40, 40);
    drawLayerStage(
      context,
      normalizeLayers([
        {
          type: 'pattern',
          style: 'stripes',
          color: '#ff0000',
          color2: '#ff0000',
          opacity: 1,
          blend,
        },
      ]),
      'behind',
      geometry,
      { createCanvas: make },
    );
    return pixel(canvas, 20, 20).slice(0, 3);
  };
  assert.deepEqual(draw('normal'), [255, 0, 0]);
  assert.deepEqual(draw('multiply'), [128, 0, 0], 'red multiplied over grey');
});
