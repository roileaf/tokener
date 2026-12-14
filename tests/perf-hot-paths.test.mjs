// Perf audit 2026-12-14: search typing and preview pointer moves are coalesced, token looks are written in one
// request per scene, and the model's blob URLs are released once its sessions are built.
import test from 'node:test';
import assert from 'node:assert/strict';

import { renderMainPartSoon, SEARCH_RENDER_DELAY } from '../scripts/picker-app.js';
import { renderCreatorPreviewSoon } from '../scripts/token-creator.js';
import { updateTokensTogether } from '../scripts/hud.js';
import { revokeBlobUrls } from '../scripts/top-down.js';

test('typing in the picker search renders once the typing settles', (context) => {
  context.mock.timers.enable({ apis: ['setTimeout'] });
  const renders = [];
  const app = { render: (options) => renders.push(options) };

  for (let key = 0; key < 5; key += 1) renderMainPartSoon(app);
  context.mock.timers.tick(SEARCH_RENDER_DELAY - 1);
  assert.equal(renders.length, 0);
  context.mock.timers.tick(1);

  assert.deepEqual(renders, [{ parts: ['main'] }]);
});

test('preview pointer moves draw at most once per frame', () => {
  const frames = [];
  globalThis.requestAnimationFrame = (callback) => frames.push(callback);
  const app = {};

  renderCreatorPreviewSoon(app);
  renderCreatorPreviewSoon(app);
  renderCreatorPreviewSoon(app);
  assert.equal(frames.length, 1);

  frames[0]();
  assert.equal(app._previewFrame, null);
  renderCreatorPreviewSoon(app);
  assert.equal(frames.length, 2);
  delete globalThis.requestAnimationFrame;
});

test('looks for several tokens go out as one update per scene', async () => {
  const calls = [];
  const scene = { updateEmbeddedDocuments: async (type, changes) => calls.push([type, changes]) };
  const token = (id) => ({ id, parent: scene, update: () => assert.fail('updated one by one') });

  await updateTokensTogether([
    [token('a'), { 'texture.src': 'a.webp' }],
    [token('b'), { 'texture.src': 'b.webp' }],
  ]);

  assert.deepEqual(calls, [
    [
      'Token',
      [
        { _id: 'a', 'texture.src': 'a.webp' },
        { _id: 'b', 'texture.src': 'b.webp' },
      ],
    ],
  ]);
});

test('only the blob URLs of kept model files are revoked', () => {
  const revoked = [];
  const original = URL.revokeObjectURL;
  URL.revokeObjectURL = (url) => revoked.push(url);
  try {
    revokeBlobUrls(
      new Map([
        ['model.onnx', 'blob:abc'],
        ['weights.data', 'https://example.test/weights.data'],
      ]),
    );
  } finally {
    URL.revokeObjectURL = original;
  }
  assert.deepEqual(revoked, ['blob:abc']);
});
