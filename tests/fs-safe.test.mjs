import assert from 'node:assert/strict';
import { mkdir, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';

import { cleanup, tempDir, write } from './helpers.mjs';
import {
  PathSafetyError,
  isSymlink,
  pathExists,
  readTextIfExists,
  removeEmptyParents,
  removeFile,
  resolveInside,
  walkFiles,
  writeFileAtomic,
} from '../lib/fs-safe.mjs';

test('resolveInside accepts contained paths', () => {
  const root = '/tmp/root';
  assert.equal(resolveInside(root, 'a/b.txt'), path.join(root, 'a/b.txt'));
  assert.equal(resolveInside(root, './a.txt'), path.join(root, 'a.txt'));
});

test('resolveInside refuses absolute, empty, and escaping paths', () => {
  const root = '/tmp/root';
  assert.throws(() => resolveInside(root, '/etc/passwd'), PathSafetyError);
  assert.throws(() => resolveInside(root, ''), PathSafetyError);
  assert.throws(() => resolveInside(root, '../x'), PathSafetyError);
  assert.throws(() => resolveInside(root, 'a\0b'), PathSafetyError);
});

test('writeFileAtomic creates parents and writes content', async () => {
  const root = await tempDir();
  try {
    await writeFileAtomic(root, 'a/b/c.txt', 'hello');
    assert.equal(await readFile(path.join(root, 'a/b/c.txt'), 'utf8'), 'hello');
  } finally {
    await cleanup(root);
  }
});

test('writeFileAtomic refuses a symlink target', async () => {
  const root = await tempDir();
  const outside = await tempDir();
  try {
    await writeFile(path.join(outside, 'secret.txt'), 'outside');
    await symlink(path.join(outside, 'secret.txt'), path.join(root, 'link.txt'));
    await assert.rejects(
      writeFileAtomic(root, 'link.txt', 'overwrite'),
      /symlink/,
    );
    assert.equal(await readFile(path.join(outside, 'secret.txt'), 'utf8'), 'outside');
  } finally {
    await cleanup(root);
    await cleanup(outside);
  }
});

test('writeFileAtomic refuses a parent symlink that leaves the root', async () => {
  const root = await tempDir();
  const outside = await tempDir();
  try {
    await symlink(outside, path.join(root, 'link'));
    await assert.rejects(writeFileAtomic(root, 'link/file.txt', 'x'), /symlink/);
  } finally {
    await cleanup(root);
    await cleanup(outside);
  }
});

test('readTextIfExists returns null for a missing file', async () => {
  const root = await tempDir();
  try {
    assert.equal(await readTextIfExists(path.join(root, 'missing')), null);
  } finally {
    await cleanup(root);
  }
});

test('removeEmptyParents removes empty parents but stops at non-empty ones', async () => {
  const root = await tempDir();
  try {
    await write(root, 'a/b/c.txt', 'x');
    await write(root, 'a/keep.txt', 'y');
    const file = path.join(root, 'a/b/c.txt');
    await rm(file);
    await removeEmptyParents(root, file);
    assert.equal(await readTextIfExists(path.join(root, 'a/b')), null);
    assert.equal(await readTextIfExists(path.join(root, 'a/keep.txt')), 'y');
  } finally {
    await cleanup(root);
  }
});

test('removeEmptyParents never removes the root', async () => {
  const root = await tempDir();
  try {
    await write(root, 'x.txt', 'x');
    await rm(path.join(root, 'x.txt'));
    await removeEmptyParents(root, path.join(root, 'x.txt'));
    assert.equal(await pathExists(root), true);
  } finally {
    await cleanup(root);
  }
});

test('pathExists and isSymlink distinguish files, directories, and links', async () => {
  const root = await tempDir();
  try {
    await write(root, 'file.txt', 'x');
    await mkdir(path.join(root, 'dir'));
    await symlink(path.join(root, 'file.txt'), path.join(root, 'link'));
    assert.equal(await pathExists(path.join(root, 'file.txt')), true);
    assert.equal(await pathExists(path.join(root, 'missing')), false);
    assert.equal(await isSymlink(path.join(root, 'link')), true);
    assert.equal(await isSymlink(path.join(root, 'file.txt')), false);
  } finally {
    await cleanup(root);
  }
});

test('writeFileAtomic refuses a dangling symlink', async () => {
  const root = await tempDir();
  try {
    await symlink(path.join(root, 'missing'), path.join(root, 'dangling'));
    await assert.rejects(writeFileAtomic(root, 'dangling/x.txt', 'x'), /symlink/);
  } finally {
    await cleanup(root);
  }
});

test('removeFile removes files, ignores missing files, and refuses directories', async () => {
  const root = await tempDir();
  try {
    await write(root, 'file.txt', 'x');
    assert.equal(await removeFile(path.join(root, 'file.txt')), true);
    assert.equal(await removeFile(path.join(root, 'file.txt')), false);
    await mkdir(path.join(root, 'dir'));
    await assert.rejects(removeFile(path.join(root, 'dir')), PathSafetyError);
  } finally {
    await cleanup(root);
  }
});

test('walkFiles returns nested files and honors the ignore set', async () => {
  const root = await tempDir();
  try {
    await write(root, 'a.txt', 'a');
    await write(root, 'nested/b.txt', 'b');
    await write(root, 'node_modules/c.txt', 'c');
    const files = await walkFiles(root, { ignore: new Set(['node_modules']) });
    assert.deepEqual(
      files.map((file) => path.relative(root, file)).sort(),
      ['a.txt', 'nested/b.txt'],
    );
  } finally {
    await cleanup(root);
  }
});
