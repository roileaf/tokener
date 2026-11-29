import test from 'node:test';
import assert from 'node:assert/strict';

import { browseFilesDeep } from '../scripts/file-browse.js';

function onePerCall(tree, calls = []) {
  return {
    browse: async (_source, target) => {
      calls.push(target);
      const folder = tree[decodeURIComponent(target)];
      if (!folder) throw new Error('missing');
      return { files: [...folder.files], dirs: [...(folder.dirs ?? [])] };
    },
  };
}

test('sub-folders are walked when the host lists one folder per call', async () => {
  const picker = onePerCall({
    top: { files: ['top/a.webp'], dirs: ['top/one', 'top/gone'] },
    'top/one': { files: ['top/one/b.webp'], dirs: ['top/one/two'] },
    'top/one/two': { files: ['top/one/two/c.webp'], dirs: [] },
  });
  assert.deepEqual((await browseFilesDeep(picker, 'top')).sort(), [
    'top/a.webp',
    'top/one/b.webp',
    'top/one/two/c.webp',
  ]);
});

test('a host that already recursed is not walked again', async () => {
  const calls = [];
  const picker = {
    browse: async (_source, target) => {
      calls.push(target);
      return { files: ['top/a.webp', 'top/one/b.webp'], dirs: ['top/one'] };
    },
  };
  assert.deepEqual(await browseFilesDeep(picker, 'top'), ['top/a.webp', 'top/one/b.webp']);
  assert.deepEqual(calls, ['top']);
});

test('a folder that lists itself is read once, and a missing folder gives nothing', async () => {
  const calls = [];
  const picker = onePerCall({ loop: { files: [], dirs: ['loop/', '/loop'] } }, calls);
  assert.deepEqual(await browseFilesDeep(picker, 'loop'), []);
  assert.deepEqual(calls, ['loop']);
  assert.deepEqual(await browseFilesDeep(picker, 'nowhere'), []);
});
