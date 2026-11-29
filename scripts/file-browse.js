const MAX_BROWSE_DEPTH = 12;
const MAX_BROWSE_FOLDERS = 2000;
const BROWSE_BATCH_SIZE = 8;

/**
 * Every file under a folder, sub-folders included. Foundry's own server ignores `recursive` and
 * lists one folder per call, so the sub-folders it returns are walked here. A host that does
 * recurse (its files already reach into sub-folders) is trusted as it is. Folders that cannot be
 * read are skipped; a missing top folder gives no files.
 */
export async function browseFilesDeep(
  picker,
  target,
  { source = 'data', maxDepth = MAX_BROWSE_DEPTH, maxFolders = MAX_BROWSE_FOLDERS } = {},
) {
  if (!picker || typeof picker.browse !== 'function') return [];
  const first = await browseOne(picker, source, target, true);
  if (!first) return [];
  const files = new Set(first.files);
  if (!first.dirs.length || first.files.some((file) => !isDirectlyIn(file, target))) {
    return [...files];
  }

  const seen = new Set([normalizeFolder(target)]);
  let level = first.dirs;
  for (let depth = 1; level.length && depth <= maxDepth; depth += 1) {
    const next = [];
    const fresh = level.filter((dir) => {
      const key = normalizeFolder(dir);
      if (seen.has(key) || seen.size >= maxFolders) return false;
      seen.add(key);
      return true;
    });
    for (let start = 0; start < fresh.length; start += BROWSE_BATCH_SIZE) {
      const batch = fresh.slice(start, start + BROWSE_BATCH_SIZE);
      const listings = await Promise.all(batch.map((dir) => browseOne(picker, source, dir, false)));
      for (const listing of listings) {
        if (!listing) continue;
        listing.files.forEach((file) => files.add(file));
        next.push(...listing.dirs);
      }
    }
    level = next;
  }
  return [...files];
}

async function browseOne(picker, source, target, recursive) {
  try {
    const result = await picker.browse(source, target, { recursive });
    return {
      files: Array.isArray(result?.files) ? result.files : [],
      dirs: Array.isArray(result?.dirs) ? result.dirs : [],
    };
  } catch {
    return null;
  }
}

/** A folder path in one comparable form: decoded, no query, no leading or trailing slashes. */
function normalizeFolder(path) {
  let text = String(path ?? '').replace(/[?#].*$/, '');
  try {
    text = decodeURIComponent(text);
  } catch {
    // Keep the text as it came.
  }
  return text.replace(/\\/g, '/').replace(/^\/+|\/+$/g, '');
}

function isDirectlyIn(file, folder) {
  const parent = normalizeFolder(file).split('/').slice(0, -1).join('/');
  const target = normalizeFolder(folder);
  if (!target) return !parent.includes('/') || /^[a-z][a-z0-9+.-]*:/i.test(parent);
  return parent === target || parent.endsWith(`/${target}`);
}
