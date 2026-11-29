import test from 'node:test';
import assert from 'node:assert/strict';

import { nextPlaybackDraw, requestClips } from '../scripts/token-creator.js';

test('preview playback draws at the saved frame rate, not the screen rate', () => {
  const screenHz = 165;
  let lastDraw = null;
  let draws = 0;
  for (let i = 0; i <= screenHz; i++) {
    const next = nextPlaybackDraw(lastDraw, (i * 1000) / screenHz, 30);
    if (next === null) continue;
    lastDraw = next;
    draws++;
  }
  assert.ok(draws >= 29 && draws <= 31, `drew ${draws} frames in one second`);
});

test('preview playback on a 60 Hz screen keeps 30 fps despite frame jitter', () => {
  let lastDraw = null;
  let draws = 0;
  for (let i = 0; i <= 60; i++) {
    const jitter = i % 2 ? 0.4 : -0.4;
    const next = nextPlaybackDraw(lastDraw, (i * 1000) / 60 + jitter, 30);
    if (next === null) continue;
    lastDraw = next;
    draws++;
  }
  assert.ok(draws >= 30 && draws <= 31, `drew ${draws} frames in one second`);
});

test('preview playback catches up after a stall instead of bursting', () => {
  assert.equal(nextPlaybackDraw(0, 500, 30), 500);
});

test('a Sequencer clip that fails to load is not retried every frame', async () => {
  let loads = 0;
  const load = async () => {
    loads++;
    throw new Error('no video');
  };
  const app = {};
  const effects = [{ type: 'sequencer', file: 'modules/missing/clip-fails.webm' }];
  const warn = console.warn;
  console.warn = () => {};
  try {
    requestClips(app, effects, { load });
    await new Promise((resolve) => setTimeout(resolve, 0));
    requestClips(app, effects, { load });
    requestClips(app, effects, { load });
    await new Promise((resolve) => setTimeout(resolve, 0));
    assert.equal(loads, 1);
    // A new Creator window tries again.
    requestClips({}, effects, { load });
    assert.equal(loads, 2);
    await new Promise((resolve) => setTimeout(resolve, 0));
  } finally {
    console.warn = warn;
  }
});
