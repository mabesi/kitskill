import assert from 'node:assert/strict';
import { readFile, rm } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';

import { cleanup, read, ROOT, tempDir, write } from './helpers.mjs';
import { doctor } from '../lib/doctor.mjs';
import { pathExists } from '../lib/fs-safe.mjs';
import { init, uninstall, update } from '../lib/install.mjs';
import { readManifest, sha256, writeManifest } from '../lib/manifest.mjs';

const pkg = JSON.parse(await readFile(path.join(ROOT, 'package.json'), 'utf8'));
const VERSION = pkg.version;

async function install(root, options = {}) {
  return init(root, { runtime: 'opencode', version: VERSION, ...options });
}

test('init installs the core, the router, and the runtime block', async () => {
  const root = await tempDir();
  try {
    const result = await install(root);
    assert.equal(result.status, 'installed');
    assert.ok(result.actions.some((item) => item.type === 'create'));
    assert.equal(await pathExists(path.join(root, '.kitskill/router.md')), true);
    assert.equal(await pathExists(path.join(root, '.kitskill/scripts/verify.mjs')), true);
    assert.equal(await pathExists(path.join(root, '.agents/skills/ks-secure/SKILL.md')), true);
    assert.equal(await pathExists(path.join(root, 'state/STATE.md')), true);

    const manifest = JSON.parse(await read(root, '.kitskill/manifest.json'));
    assert.equal(manifest.runtime, 'opencode');
    assert.equal(manifest.version, VERSION);
    assert.ok(manifest.files.length >= 11);
    assert.equal(manifest.blocks.length, 1);

    const agents = await read(root, 'AGENTS.md');
    assert.match(agents, /kitskill:start/);
    assert.match(agents, /\.kitskill\/router\.md/);

    const report = await doctor(root, { version: VERSION });
    assert.equal(report.ok, true, JSON.stringify(report.checks.filter((item) => item.level === 'error')));
  } finally {
    await cleanup(root);
  }
});

test('a second init is read-only and reports unchanged', async () => {
  const root = await tempDir();
  try {
    await install(root);
    const before = await read(root, '.kitskill/router.md');
    const second = await install(root);
    assert.equal(second.status, 'already-installed');
    assert.deepEqual(second.conflicts, []);
    assert.ok(second.actions.some((item) => item.type === 'unchanged'));
    assert.equal(await read(root, '.kitskill/router.md'), before);
  } finally {
    await cleanup(root);
  }
});

test('init --dry-run writes nothing', async () => {
  const root = await tempDir();
  try {
    const result = await install(root, { dryRun: true });
    assert.equal(result.dryRun, true);
    assert.ok(result.actions.some((item) => item.type === 'create'));
    assert.equal(await pathExists(path.join(root, '.kitskill')), false);
    assert.equal(await pathExists(path.join(root, 'state/STATE.md')), false);
  } finally {
    await cleanup(root);
  }
});

test('update preserves edited project memory and uninstall keeps it', async () => {
  const root = await tempDir();
  try {
    await install(root);
    await write(root, 'state/STATE.md', `${await read(root, 'state/STATE.md')}\nuser note\n`);
    const updated = await update(root, { version: VERSION });
    assert.ok(updated.actions.some((item) => item.type === 'preserved'));
    assert.match(await read(root, 'state/STATE.md'), /user note/);

    const removed = await uninstall(root);
    assert.ok(removed.kept.includes('state/STATE.md'));
    assert.equal(await pathExists(path.join(root, '.kitskill/scripts/verify.mjs')), false);
    assert.equal(await pathExists(path.join(root, 'state/STATE.md')), true);
    assert.equal(await pathExists(path.join(root, 'AGENTS.md')), false);
  } finally {
    await cleanup(root);
  }
});

test('update refuses to overwrite a modified managed file without force', async () => {
  const root = await tempDir();
  try {
    await install(root);
    await write(root, '.kitskill/router.md', 'custom router\n');
    const updated = await update(root, { version: VERSION });
    assert.ok(updated.conflicts.includes('.kitskill/router.md'));
    assert.equal(await read(root, '.kitskill/router.md'), 'custom router\n');

    const forced = await update(root, { version: VERSION, force: true });
    assert.deepEqual(forced.conflicts, []);
    assert.match(await read(root, '.kitskill/router.md'), /kitskill router/);
  } finally {
    await cleanup(root);
  }
});

test('update restores a deleted managed file', async () => {
  const root = await tempDir();
  try {
    await install(root);
    await rm(path.join(root, '.kitskill/router.md'));
    const updated = await update(root, { version: VERSION });
    assert.ok(updated.actions.some((item) => item.type === 'restore'));
    assert.equal(await pathExists(path.join(root, '.kitskill/router.md')), true);
  } finally {
    await cleanup(root);
  }
});

test('init preserves an existing runtime file and uninstall strips only the block', async () => {
  const root = await tempDir();
  try {
    await write(root, 'AGENTS.md', '# User rules\n\nKeep this.\n');
    await install(root);
    const withBlock = await read(root, 'AGENTS.md');
    assert.match(withBlock, /# User rules/);
    assert.match(withBlock, /kitskill:start/);

    await uninstall(root);
    const after = await read(root, 'AGENTS.md');
    assert.match(after, /# User rules/);
    assert.match(after, /Keep this\./);
    assert.doesNotMatch(after, /kitskill:start/);
  } finally {
    await cleanup(root);
  }
});

test('uninstall --dry-run removes nothing', async () => {
  const root = await tempDir();
  try {
    await install(root);
    const dry = await uninstall(root, { dryRun: true });
    assert.equal(dry.dryRun, true);
    assert.equal(await pathExists(path.join(root, '.kitskill/router.md')), true);
    assert.equal(await pathExists(path.join(root, '.kitskill/manifest.json')), true);
  } finally {
    await cleanup(root);
  }
});

test('doctor reports missing and oversized files', async () => {
  const root = await tempDir();
  try {
    await install(root);
    await rm(path.join(root, '.kitskill/scripts/verify.mjs'));
    const missing = await doctor(root, { version: VERSION });
    assert.equal(missing.ok, false);
    assert.ok(missing.checks.some((item) => item.level === 'error' && item.id.includes('verify.mjs')));

    await update(root, { version: VERSION });
    await write(root, '.kitskill/router.md', 'x'.repeat(4000));
    const oversized = await doctor(root, { version: VERSION });
    assert.equal(oversized.ok, false);
    assert.ok(oversized.checks.some((item) => item.id === 'router-budget' && item.level === 'error'));
  } finally {
    await cleanup(root);
  }
});

test('a corrupt manifest is rejected', async () => {
  const root = await tempDir();
  try {
    await write(root, '.kitskill/manifest.json', 'not json');
    await assert.rejects(install(root), /valid JSON/);
  } finally {
    await cleanup(root);
  }
});

test('init rejects an unsupported runtime', async () => {
  const root = await tempDir();
  try {
    await assert.rejects(
      install(root, { runtime: 'unknown-runtime' }),
      /unsupported runtime/,
    );
  } finally {
    await cleanup(root);
  }
});

test('generic installs the core without a runtime block', async () => {
  const root = await tempDir();
  try {
    const result = await init(root, { runtime: 'generic', version: VERSION });
    assert.equal(result.runtime, 'generic');
    assert.equal(await pathExists(path.join(root, 'AGENTS.md')), false);
    assert.equal((await readManifest(root)).blocks.length, 0);
    assert.equal((await doctor(root, { version: VERSION })).ok, true);
  } finally {
    await cleanup(root);
  }
});

test('claude writes the block to CLAUDE.md', async () => {
  const root = await tempDir();
  try {
    await init(root, { runtime: 'claude', version: VERSION });
    assert.match(await read(root, 'CLAUDE.md'), /kitskill:start/);
    assert.equal(await pathExists(path.join(root, 'AGENTS.md')), false);
  } finally {
    await cleanup(root);
  }
});

test('init --force on an existing install behaves as a forced update', async () => {
  const root = await tempDir();
  try {
    await install(root);
    await write(root, '.kitskill/router.md', 'custom\n');
    const result = await install(root, { force: true });
    assert.equal(result.status, 'updated');
    assert.match(await read(root, '.kitskill/router.md'), /kitskill router/);
  } finally {
    await cleanup(root);
  }
});

test('init reports a conflict instead of overwriting an existing managed file', async () => {
  const root = await tempDir();
  try {
    await write(root, '.kitskill/router.md', 'custom\n');
    const result = await install(root);
    assert.ok(result.conflicts.includes('.kitskill/router.md'));
    assert.equal(await read(root, '.kitskill/router.md'), 'custom\n');
  } finally {
    await cleanup(root);
  }
});

test('update removes stale managed files and keeps stale preserve files', async () => {
  const root = await tempDir();
  try {
    await install(root);
    await write(root, 'old.txt', 'old\n');
    await write(root, 'old-preserve.txt', 'mine\n');
    const manifest = await readManifest(root);
    manifest.files.push(
      {
        path: 'old.txt',
        sha256: sha256('old\n'),
        template: 'old',
        templateSha256: sha256('old\n'),
        mode: 'managed',
      },
      {
        path: 'old-preserve.txt',
        sha256: sha256('mine\n'),
        template: 'old-preserve',
        templateSha256: sha256('mine\n'),
        mode: 'preserve',
      },
    );
    await writeManifest(root, manifest);

    const result = await update(root, { version: VERSION });
    assert.ok(result.actions.some((item) => item.type === 'stale-removed'));
    assert.ok(result.actions.some((item) => item.type === 'stale-preserved'));
    assert.equal(await pathExists(path.join(root, 'old.txt')), false);
    assert.equal(await pathExists(path.join(root, 'old-preserve.txt')), true);
  } finally {
    await cleanup(root);
  }
});

test('update reports a preserved file that the user deleted', async () => {
  const root = await tempDir();
  try {
    await install(root);
    await rm(path.join(root, 'state/STATE.md'));
    const result = await update(root, { version: VERSION });
    assert.ok(result.actions.some((item) => item.type === 'missing'));
    assert.equal(await pathExists(path.join(root, 'state/STATE.md')), false);
  } finally {
    await cleanup(root);
  }
});

test('uninstall --force removes modified project memory', async () => {
  const root = await tempDir();
  try {
    await install(root);
    await write(root, 'state/STATE.md', 'mine\n');
    const result = await uninstall(root, { force: true });
    assert.deepEqual(result.kept, []);
    assert.equal(await pathExists(path.join(root, 'state/STATE.md')), false);
  } finally {
    await cleanup(root);
  }
});

test('uninstall tolerates a missing managed file', async () => {
  const root = await tempDir();
  try {
    await install(root);
    await rm(path.join(root, '.kitskill/router.md'));
    const result = await uninstall(root);
    assert.ok(result.actions.some((item) => item.type === 'missing'));
  } finally {
    await cleanup(root);
  }
});

test('changing the runtime moves the managed block', async () => {
  const root = await tempDir();
  try {
    await install(root);
    const generic = await update(root, { runtime: 'generic', version: VERSION });
    assert.equal(generic.runtime, 'generic');
    assert.equal(await pathExists(path.join(root, 'AGENTS.md')), false);
    assert.equal(generic.manifest.blocks.length, 0);

    const claude = await update(root, { runtime: 'claude', version: VERSION });
    assert.equal(claude.runtime, 'claude');
    assert.match(await read(root, 'CLAUDE.md'), /kitskill:start/);
    assert.equal(claude.manifest.blocks.length, 1);
  } finally {
    await cleanup(root);
  }
});

test('doctor detects a network import, a syntax error, and a modified block', async () => {
  const root = await tempDir();
  try {
    await install(root);
    await write(root, '.kitskill/scripts/verify.mjs', "import 'node:http';\n");
    const network = await doctor(root, { version: VERSION });
    assert.equal(network.ok, false);
    assert.ok(network.checks.some((item) => item.id.startsWith('network:')));

    await write(root, '.kitskill/scripts/verify.mjs', 'const = ;\n');
    const syntax = await doctor(root, { version: VERSION });
    assert.equal(syntax.ok, false);
    assert.ok(syntax.checks.some((item) => item.id.startsWith('syntax:')));

    await write(root, 'AGENTS.md', '<!-- kitskill:start -->edited<!-- kitskill:end -->\n');
    const block = await doctor(root, { version: VERSION });
    assert.ok(block.checks.some((item) => item.id === 'block:AGENTS.md' && item.level === 'warn'));
  } finally {
    await cleanup(root);
  }
});
