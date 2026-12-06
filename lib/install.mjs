import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { extractBlock, stripBlock, upsertBlock } from './block.mjs';
import {
  readTextIfExists,
  removeEmptyParents,
  removeFile,
  resolveInside,
  writeFileAtomic,
} from './fs-safe.mjs';
import { MANIFEST_REL, readManifest, sha256, writeManifest } from './manifest.mjs';
import {
  BLOCK_END,
  BLOCK_START,
  blockContent,
  blockTarget,
  coreEntries,
  normalizeRuntime,
  PACKAGE_NAME,
} from './paths.mjs';
import { assertManifest } from './validate.mjs';

export const SOURCE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TEMPLATES_DIR = path.join(SOURCE_ROOT, 'templates');

async function loadEntries() {
  const loaded = [];
  for (const entry of coreEntries()) {
    const abs = path.join(SOURCE_ROOT, entry.template);
    let content;
    try {
      content = await readFile(abs, 'utf8');
    } catch {
      throw new Error(`template missing: ${entry.template}`);
    }
    loaded.push({ ...entry, content });
  }
  return loaded;
}

function recordFor(entry, content) {
  return {
    path: entry.target,
    sha256: sha256(content),
    template: entry.template,
    templateSha256: sha256(content),
    mode: entry.mode,
  };
}

function action(type, item, extra = {}) {
  return { type, path: item.target ?? item.path, ...extra };
}

async function inspectExisting(root, manifest) {
  const actions = [];
  const conflicts = [];
  for (const file of manifest.files ?? []) {
    const current = await readTextIfExists(resolveInside(root, file.path));
    if (current === null) {
      actions.push({ type: 'missing', path: file.path });
      conflicts.push(file.path);
      continue;
    }
    if (sha256(current) === file.sha256) {
      actions.push({ type: 'unchanged', path: file.path });
    } else if (file.mode === 'preserve') {
      actions.push({ type: 'preserved', path: file.path });
    } else {
      actions.push({ type: 'conflict', path: file.path, reason: 'modified since install' });
      conflicts.push(file.path);
    }
  }
  for (const block of manifest.blocks ?? []) {
    const current = await readTextIfExists(resolveInside(root, block.path));
    const found = current === null ? null : extractBlock(current, block.start, block.end);
    if (found === null) {
      actions.push({ type: 'block-missing', path: block.path });
      conflicts.push(block.path);
    } else if (sha256(found) === block.sha256) {
      actions.push({ type: 'block-unchanged', path: block.path });
    } else {
      actions.push({ type: 'block-modified', path: block.path });
      conflicts.push(block.path);
    }
  }
  return { actions, conflicts };
}

async function planBlock(root, runtime, version, { dryRun, previous = null }) {
  const target = blockTarget(runtime);
  if (!target) return null;
  const abs = resolveInside(root, target);
  const current = await readTextIfExists(abs);
  const source = current ?? '';
  const content = blockContent(version);
  const next = upsertBlock(source, content, BLOCK_START, BLOCK_END);
  const existed = source.trim().length > 0;
  const created = previous?.created ?? !existed;

  let result;
  if (current !== null && next === current) {
    result = { type: 'block-unchanged', path: target };
  } else {
    result = { type: existed ? 'block-update' : 'block-create', path: target };
    if (!dryRun) await writeFileAtomic(root, target, next);
  }

  return {
    action: result,
    record: {
      path: target,
      start: BLOCK_START,
      end: BLOCK_END,
      sha256: sha256(content),
      created,
    },
  };
}

async function removeBlock(root, block, { dryRun }, actions) {
  const abs = resolveInside(root, block.path);
  const current = await readTextIfExists(abs);
  if (current === null) {
    actions.push({ type: 'block-missing', path: block.path });
    return;
  }
  const next = stripBlock(current, block.start, block.end);
  if (next === current) {
    actions.push({ type: 'block-absent', path: block.path });
    return;
  }
  if (next.trim() === '' && block.created) {
    if (!dryRun) {
      await removeFile(abs);
      await removeEmptyParents(root, abs);
    }
    actions.push({ type: 'block-remove', path: block.path });
  } else {
    if (!dryRun) await writeFileAtomic(root, block.path, next);
    actions.push({ type: 'block-strip', path: block.path });
  }
}

export async function init(root, options = {}) {
  const runtime = normalizeRuntime(options.runtime ?? 'opencode');
  const version = options.version ?? '0.0.0';
  const dryRun = Boolean(options.dryRun);
  const force = Boolean(options.force);

  const existing = await readManifest(root);
  if (existing) assertManifest(existing);
  if (existing && force) {
    return update(root, { ...options, runtime, version, force: true });
  }
  if (existing) {
    const inspected = await inspectExisting(root, existing);
    return {
      status: 'already-installed',
      runtime: existing.runtime,
      dryRun,
      actions: inspected.actions,
      conflicts: inspected.conflicts,
      manifest: existing,
    };
  }

  if (!dryRun) await mkdir(root, { recursive: true });
  const entries = await loadEntries();
  const actions = [];
  const files = [];

  for (const entry of entries) {
    const abs = resolveInside(root, entry.target);
    const current = await readTextIfExists(abs);

    if (current === null) {
      actions.push(action('create', entry, { mode: entry.mode }));
      if (!dryRun) await writeFileAtomic(root, entry.target, entry.content);
      files.push(recordFor(entry, entry.content));
      continue;
    }

    if (current === entry.content) {
      actions.push(action('adopt', entry, { mode: entry.mode }));
      files.push(recordFor(entry, entry.content));
      continue;
    }

    if (entry.mode === 'preserve') {
      actions.push(action('skip-existing', entry, { reason: 'project file kept' }));
      continue;
    }

    if (force) {
      actions.push(action('update', entry, { mode: entry.mode, reason: 'forced' }));
      if (!dryRun) await writeFileAtomic(root, entry.target, entry.content);
      files.push(recordFor(entry, entry.content));
    } else {
      actions.push(action('conflict', entry, { reason: 'existing managed file differs' }));
    }
  }

  const blocks = [];
  const block = await planBlock(root, runtime, version, { dryRun });
  if (block) {
    actions.push(block.action);
    blocks.push(block.record);
  }

  const now = new Date().toISOString();
  const manifest = {
    schema: 1,
    package: PACKAGE_NAME,
    version,
    runtime,
    createdAt: now,
    updatedAt: now,
    files: files.sort((a, b) => a.path.localeCompare(b.path)),
    blocks,
  };
  if (!dryRun) await writeManifest(root, manifest);

  return {
    status: 'installed',
    runtime,
    dryRun,
    actions,
    conflicts: actions.filter((item) => item.type === 'conflict').map((item) => item.path),
    manifest,
  };
}

export async function update(root, options = {}) {
  const manifest = await readManifest(root);
  if (!manifest) throw new Error('no kitskill manifest; run init first');
  assertManifest(manifest);

  const runtime = normalizeRuntime(options.runtime ?? manifest.runtime);
  const version = options.version ?? manifest.version;
  const dryRun = Boolean(options.dryRun);
  const force = Boolean(options.force);
  const entries = await loadEntries();
  const previousByPath = new Map((manifest.files ?? []).map((file) => [file.path, file]));
  const currentPaths = new Set(entries.map((entry) => entry.target));
  const actions = [];
  const files = [];

  for (const entry of entries) {
    const previous = previousByPath.get(entry.target);
    const abs = resolveInside(root, entry.target);
    const current = await readTextIfExists(abs);

    if (!previous) {
      if (current === null) {
        actions.push(action('create', entry, { mode: entry.mode }));
        if (!dryRun) await writeFileAtomic(root, entry.target, entry.content);
        files.push(recordFor(entry, entry.content));
      } else if (current === entry.content) {
        actions.push(action('adopt', entry, { mode: entry.mode }));
        files.push(recordFor(entry, entry.content));
      } else if (entry.mode === 'preserve') {
        actions.push(action('skip-existing', entry, { reason: 'project file kept' }));
      } else if (force) {
        actions.push(action('update', entry, { mode: entry.mode, reason: 'forced' }));
        if (!dryRun) await writeFileAtomic(root, entry.target, entry.content);
        files.push(recordFor(entry, entry.content));
      } else {
        actions.push(action('conflict', entry, { reason: 'existing managed file differs' }));
      }
      continue;
    }

    if (entry.mode === 'preserve') {
      if (current === null) {
        actions.push(action('missing', entry, { reason: 'preserved file missing' }));
        files.push(previous);
      } else {
        actions.push(action('preserved', entry));
        files.push(previous);
      }
      continue;
    }

    if (current === null) {
      actions.push(action('restore', entry));
      if (!dryRun) await writeFileAtomic(root, entry.target, entry.content);
      files.push(recordFor(entry, entry.content));
      continue;
    }

    const currentHash = sha256(current);
    if (currentHash !== previous.sha256) {
      if (force) {
        actions.push(action('update', entry, { reason: 'forced over modified file' }));
        if (!dryRun) await writeFileAtomic(root, entry.target, entry.content);
        files.push(recordFor(entry, entry.content));
      } else {
        actions.push(action('conflict', entry, { reason: 'modified since install' }));
        files.push(previous);
      }
      continue;
    }

    const templateHash = sha256(entry.content);
    if (templateHash === previous.templateSha256) {
      actions.push(action('unchanged', entry));
      files.push(recordFor(entry, entry.content));
    } else {
      actions.push(action('update', entry));
      if (!dryRun) await writeFileAtomic(root, entry.target, entry.content);
      files.push(recordFor(entry, entry.content));
    }
  }

  for (const previous of manifest.files ?? []) {
    if (currentPaths.has(previous.path)) continue;
    const abs = resolveInside(root, previous.path);
    const current = await readTextIfExists(abs);
    if (current === null) {
      actions.push({ type: 'stale-missing', path: previous.path });
      continue;
    }
    if (previous.mode === 'preserve') {
      actions.push({ type: 'stale-preserved', path: previous.path });
      continue;
    }
    if (sha256(current) === previous.sha256 || force) {
      if (!dryRun) {
        await removeFile(abs);
        await removeEmptyParents(root, abs);
      }
      actions.push({ type: 'stale-removed', path: previous.path });
    } else {
      actions.push({ type: 'conflict', path: previous.path, reason: 'stale modified file kept' });
      files.push(previous);
    }
  }

  const previousBlock = manifest.blocks?.[0] ?? null;
  const nextBlockTarget = blockTarget(runtime);
  if (previousBlock && (!nextBlockTarget || previousBlock.path !== nextBlockTarget)) {
    await removeBlock(root, previousBlock, { dryRun }, actions);
  }

  const blocks = [];
  const block = await planBlock(root, runtime, version, {
    dryRun,
    previous:
      previousBlock && nextBlockTarget && previousBlock.path === nextBlockTarget
        ? previousBlock
        : null,
  });
  if (block) {
    actions.push(block.action);
    blocks.push(block.record);
  }

  const next = {
    ...manifest,
    version,
    runtime,
    files: files.sort((a, b) => a.path.localeCompare(b.path)),
    blocks,
  };
  if (!dryRun) await writeManifest(root, next);

  return {
    status: 'updated',
    runtime,
    dryRun,
    actions,
    conflicts: actions.filter((item) => item.type === 'conflict').map((item) => item.path),
    manifest: next,
  };
}

export async function uninstall(root, options = {}) {
  const manifest = await readManifest(root);
  if (!manifest) throw new Error('no kitskill manifest');
  assertManifest(manifest);

  const dryRun = Boolean(options.dryRun);
  const force = Boolean(options.force);
  const actions = [];
  const kept = [];

  for (const file of manifest.files ?? []) {
    const abs = resolveInside(root, file.path);
    const current = await readTextIfExists(abs);
    if (current === null) {
      actions.push({ type: 'missing', path: file.path });
      continue;
    }
    if (force || sha256(current) === file.sha256) {
      if (!dryRun) {
        await removeFile(abs);
        await removeEmptyParents(root, abs);
      }
      actions.push({ type: 'remove', path: file.path });
    } else {
      actions.push({ type: 'keep', path: file.path, reason: 'modified' });
      kept.push(file.path);
    }
  }

  for (const block of manifest.blocks ?? []) {
    await removeBlock(root, block, { dryRun }, actions);
  }

  const manifestAbs = resolveInside(root, MANIFEST_REL);
  if (!dryRun) {
    await removeFile(manifestAbs);
    await removeEmptyParents(root, manifestAbs);
  }
  actions.push({ type: 'manifest-remove', path: MANIFEST_REL });

  return { status: 'uninstalled', runtime: manifest.runtime, dryRun, actions, kept };
}
