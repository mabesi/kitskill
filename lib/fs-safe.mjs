import { randomBytes } from 'node:crypto';
import {
  chmod,
  lstat,
  mkdir,
  readFile,
  readdir,
  realpath,
  rename,
  rm,
  rmdir,
  unlink,
  writeFile,
} from 'node:fs/promises';
import path from 'node:path';

export class PathSafetyError extends Error {
  constructor(message) {
    super(message);
    this.name = 'PathSafetyError';
  }
}

/**
 * Lexical containment check. Refuses absolute paths and paths that resolve
 * outside the project root after `..` normalization.
 */
export function resolveInside(root, relative) {
  if (typeof relative !== 'string' || relative.length === 0) {
    throw new PathSafetyError('empty path');
  }
  if (relative.includes('\0')) {
    throw new PathSafetyError('path contains a NUL byte');
  }
  if (path.isAbsolute(relative)) {
    throw new PathSafetyError(`absolute path refused: ${relative}`);
  }
  const rootAbs = path.resolve(root);
  const abs = path.resolve(rootAbs, relative);
  if (abs !== rootAbs && !abs.startsWith(`${rootAbs}${path.sep}`)) {
    throw new PathSafetyError(`path escapes project root: ${relative}`);
  }
  return abs;
}

/**
 * Filesystem containment check. Walks the existing components of `abs` and
 * refuses any symlink that points outside the real project root. By default
 * the last component is treated as a write target, so an existing symlink is
 * refused even when it points inside the root.
 */
export async function assertRealInside(root, abs, { followLast = false } = {}) {
  const rootAbs = path.resolve(root);
  const target = path.resolve(abs);
  const relative = path.relative(rootAbs, target);
  if (relative === '') return;
  if (relative.startsWith('..') || path.isAbsolute(relative)) {
    throw new PathSafetyError(`path escapes project root: ${relative}`);
  }

  let realRoot;
  try {
    realRoot = await realpath(rootAbs);
  } catch (error) {
    if (error.code === 'ENOENT') return;
    throw error;
  }

  const parts = relative.split(path.sep);
  let current = rootAbs;
  for (const [index, part] of parts.entries()) {
    current = path.join(current, part);
    let stat;
    try {
      stat = await lstat(current);
    } catch (error) {
      if (error.code === 'ENOENT') return;
      throw error;
    }
    if (!stat.isSymbolicLink()) continue;
    if (!followLast && index === parts.length - 1) {
      throw new PathSafetyError(`refusing to write through symlink: ${relative}`);
    }
    let real;
    try {
      real = await realpath(current);
    } catch {
      throw new PathSafetyError(`refusing dangling symlink: ${relative}`);
    }
    if (real !== realRoot && !real.startsWith(`${realRoot}${path.sep}`)) {
      throw new PathSafetyError(`refusing symlink outside project root: ${relative}`);
    }
    current = real;
  }
}

export async function pathExists(abs) {
  try {
    await lstat(abs);
    return true;
  } catch {
    return false;
  }
}

export async function isSymlink(abs) {
  try {
    return (await lstat(abs)).isSymbolicLink();
  } catch {
    return false;
  }
}

export async function readTextIfExists(abs) {
  try {
    return await readFile(abs, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

export async function writeFileAtomic(root, relative, content, { mode = 0o644 } = {}) {
  const abs = resolveInside(root, relative);
  await assertRealInside(root, abs);
  await mkdir(path.dirname(abs), { recursive: true });
  if (await isSymlink(abs)) {
    throw new PathSafetyError(`refusing to replace symlink: ${relative}`);
  }
  const suffix = `${process.pid}-${randomBytes(4).toString('hex')}`;
  const temp = path.join(path.dirname(abs), `.${path.basename(abs)}.tmp-${suffix}`);
  try {
    await writeFile(temp, content, { encoding: 'utf8', mode });
    await chmod(temp, mode).catch(() => {});
    await rename(temp, abs);
  } catch (error) {
    await rm(temp, { force: true }).catch(() => {});
    throw error;
  }
  return abs;
}

export async function removeFile(abs) {
  try {
    await unlink(abs);
    return true;
  } catch (error) {
    if (error.code === 'ENOENT') return false;
    if (error.code === 'EISDIR') {
      throw new PathSafetyError(`refusing to unlink a directory: ${abs}`);
    }
    throw error;
  }
}

/**
 * Removes empty parent directories up to, but never including, the root.
 * Stops at the first non-empty directory.
 */
export async function removeEmptyParents(root, abs) {
  const stop = path.resolve(root);
  let current = path.dirname(path.resolve(abs));
  while (current !== stop && current.startsWith(`${stop}${path.sep}`)) {
    try {
      const entries = await readdir(current);
      if (entries.length > 0) break;
      await rmdir(current);
    } catch {
      break;
    }
    current = path.dirname(current);
  }
}

export async function walkFiles(dir, { ignore = new Set() } = {}) {
  const out = [];
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return out;
    throw error;
  }
  for (const entry of entries) {
    if (ignore.has(entry.name)) continue;
    const abs = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...(await walkFiles(abs, { ignore })));
    } else if (entry.isFile()) {
      out.push(abs);
    }
  }
  return out;
}
