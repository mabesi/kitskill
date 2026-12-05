import { cp, mkdir, readdir, readFile, rm, symlink, unlink } from 'node:fs/promises';
import path from 'node:path';

import {
  createManifest,
  hashFile,
  hashText,
  readManifest,
  writeManifest,
} from './manifest.mjs';
import {
  assertRealInside,
  pathExists,
  pruneEmptyParents,
  readLinkTarget,
  readText,
  removeEntry,
  resolveInside,
  writeFileSafe,
} from './fs-safe.mjs';
import { auditDecisions } from '../templates/scripts/decisions.mjs';
import { validateRouter, validateSkill } from './validator.mjs';

export const SUPPORTED_TARGETS = ['opencode', 'claude', 'codex', 'cursor'];
export const BLOCK_START = '<!-- kitskill:start -->';
export const BLOCK_END = '<!-- kitskill:end -->';

const CORE_FILES = [
  { source: 'core/router.md', target: '.kitskill/router.md' },
  { source: 'core/state/STATE.md', target: '.kitskill/state/STATE.md', preserve: true },
  { source: 'core/memory/PROJECT.md', target: '.kitskill/memory/PROJECT.md', preserve: true },
  { source: 'core/profile.json', target: '.kitskill/profile.json', preserve: true },
  { source: 'core/memory/decisions/ADR.md',
    target: '.kitskill/memory/decisions/ADR.template.md',
    preserve: true,
  },
  {
    source: 'core/references/engineering-lessons.md',
    target: '.kitskill/references/engineering-lessons.md',
  },
  { source: 'scripts/shrink-output.mjs', target: '.kitskill/scripts/shrink-output.mjs' },
  { source: 'scripts/review-packet.mjs', target: '.kitskill/scripts/review-packet.mjs' },
  { source: 'scripts/ui-audit.mjs', target: '.kitskill/scripts/ui-audit.mjs' },
  { source: 'scripts/graph-client.mjs', target: '.kitskill/scripts/graph-client.mjs' },
  { source: 'scripts/verify.mjs', target: '.kitskill/scripts/verify.mjs' },
  { source: 'scripts/decisions.mjs', target: '.kitskill/scripts/decisions.mjs' },
];

const TARGET_BLOCK_FILE = {
  opencode: 'AGENTS.md',
  claude: 'CLAUDE.md',
  codex: 'AGENTS.md',
  cursor: 'AGENTS.md',
};

function normalizeTargets(targets) {  const list = targets.includes('all') ? [...SUPPORTED_TARGETS] : [...targets];
  const unique = [...new Set(list)];
  for (const target of unique) {
    if (!SUPPORTED_TARGETS.includes(target)) {
      throw new Error(`unsupported target "${target}"`);
    }
  }
  return unique;
}

function blockContent(version) {
  return [
    BLOCK_START,
    '## kitskill',
    '',
    'Read `.kitskill/router.md` and follow it every turn. It defines task triage,',
    'verification, security, and memory rules.',
    '',
    'Before claiming done, run `node .kitskill/scripts/verify.mjs`.',
    'Every bug fix gets a regression test.',
    'Apply `.kitskill/references/engineering-lessons.md` to risky fixes; record',
    'what you learn in `docs/lessons/`.',
    'Read `.kitskill/profile.json` and match explanations to the domain level.',
    'Install the pre-commit gate with `kitskill hook install`.',
    '',
    `Installed by kitskill ${version}. Do not edit this block; edit the router instead.`,
    BLOCK_END,
  ].join('\n');
}

export function upsertBlock(text, content) {
  const source = text ?? '';
  const pattern = /<!-- kitskill:start -->[\s\S]*?<!-- kitskill:end -->/;
  if (pattern.test(source)) return source.replace(pattern, content);
  if (source.trim() === '') return `${content}\n`;
  return `${source.replace(/\s+$/, '')}\n\n${content}\n`;
}

export function stripBlock(text) {
  const source = String(text ?? '');
  const pattern = /\n?<!-- kitskill:start -->[\s\S]*?<!-- kitskill:end -->\n?/;
  return source.replace(pattern, '\n').replace(/\n{3,}/g, '\n\n').trimEnd();
}

async function walkFiles(dir, base = dir) {
  const out = [];
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const abs = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walkFiles(abs, base)));
    else if (entry.isFile()) out.push({ abs, rel: path.relative(base, abs) });
  }
  return out;
}

export async function listSkills(templatesDir) {
  const skillsDir = path.join(templatesDir, 'skills');
  if (!(await pathExists(skillsDir))) return [];
  const entries = await readdir(skillsDir, { withFileTypes: true });
  const skills = [];
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const dir = path.join(skillsDir, entry.name);
    const files = await walkFiles(dir);
    skills.push({ id: entry.name, dir, files });
  }
  return skills.sort((a, b) => a.id.localeCompare(b.id));
}

export async function planInstall({ templatesDir, targets, version, projectName }) {
  const normalized = normalizeTargets(targets);
  const files = CORE_FILES.map((item) => ({
    kind: 'file',
    source: item.source,
    sourceAbs: path.join(templatesDir, item.source),
    target: item.target,
    preserve: Boolean(item.preserve),
  }));

  if (projectName) {
    const slug =
      String(projectName)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'project';
    files.push({
      kind: 'file',
      target: `docs/lessons/${slug}_lessons_learned.md`,
      preserve: true,
      template: 'core/docs/lessons.template.md',
      replace: { '{{project}}': projectName },
    });
  }

  const skills = await listSkills(templatesDir);
  for (const skill of skills) {
    for (const file of skill.files) {
      files.push({
        kind: 'file',
        source: path.join('skills', skill.id, file.rel),
        sourceAbs: file.abs,
        target: path.posix.join('.agents/skills', skill.id, file.rel.split(path.sep).join('/')),
        preserve: false,
      });
    }
  }

  const links = normalized.includes('claude')
    ? skills.map((skill) => ({
        kind: 'symlink',
        target: path.posix.join('.claude/skills', skill.id),
        linkTarget: path.posix.join('..', '..', '.agents', 'skills', skill.id),
        source: path.posix.join('.agents/skills', skill.id),
      }))
    : [];

  const blocks = [];
  const seenBlocks = new Set();
  for (const target of normalized) {
    const file = TARGET_BLOCK_FILE[target];
    if (seenBlocks.has(file)) continue;
    seenBlocks.add(file);
    blocks.push({
      kind: 'block',
      id: target,
      path: file,
      content: blockContent(version),
    });
  }

  return { targets: normalized, files, links, blocks, skills };
}

async function preflightPaths(root, paths, options) {
  for (const rel of paths) {
    await assertRealInside(root, resolveInside(root, rel), undefined, options);
  }
}

export async function initProject(root, { templatesDir, targets, version, dryRun = false }) {
  const manifestPath = resolveInside(root, '.kitskill/manifest.json');
  if (await pathExists(manifestPath)) {
    return { status: 'already-installed', manifest: await readManifest(manifestPath) };
  }

  const plan = await planInstall({
    templatesDir,
    targets,
    version,
    projectName: path.basename(path.resolve(root)),
  });
  await preflightPaths(root, [
    ...plan.files.map((item) => item.target),
    ...plan.links.map((item) => item.target),
    ...plan.blocks.map((item) => item.path),
    '.kitskill/manifest.json',
  ]);
  const installed = [];
  const skipped = [];

  for (const item of plan.files) {
    const abs = resolveInside(root, item.target);
    if (await pathExists(abs)) {
      skipped.push({ path: item.target, reason: 'exists' });
      continue;
    }
    const content = item.template
      ? Buffer.from(
          Object.entries(item.replace ?? {}).reduce(
            (text, [token, value]) => text.split(token).join(value),
            await readFile(path.join(templatesDir, item.template), 'utf8'),
          ),
        )
      : await readFile(item.sourceAbs);
    if (!dryRun) {
      await mkdir(path.dirname(abs), { recursive: true });
      await writeFileSafe(root, item.target, content);
    }
    installed.push({
      path: item.target,
      kind: 'file',
      source: item.source,
      hash: hashText(content.toString('utf8')),
      preserve: item.preserve,
    });
  }

  for (const link of plan.links) {
    const abs = resolveInside(root, link.target);
    if (await pathExists(abs)) {
      skipped.push({ path: link.target, reason: 'exists' });
      continue;
    }
    if (!dryRun) {
      await mkdir(path.dirname(abs), { recursive: true });
      try {
        await symlink(link.linkTarget, abs, 'dir');
        installed.push({ path: link.target, kind: 'symlink', target: link.linkTarget });
      } catch {
        const source = resolveInside(root, link.source);
        await cp(source, abs, { recursive: true });
        installed.push({ path: link.target, kind: 'copy', target: link.linkTarget });
      }
    } else {
      installed.push({ path: link.target, kind: 'symlink', target: link.linkTarget });
    }
  }

  const blocks = [];
  for (const block of plan.blocks) {
    const abs = resolveInside(root, block.path);
    const existed = await pathExists(abs);
    const current = await readText(abs);
    if (!dryRun) {
      await writeFileSafe(root, block.path, upsertBlock(current, block.content));
    }
    blocks.push({ path: block.path, id: block.id, created: !existed });
  }

  if (dryRun) {
    return { status: 'dry-run', plan, installed, skipped };
  }

  const manifest = createManifest({ version, targets: plan.targets, files: installed, blocks });
  await writeManifest(manifestPath, manifest);
  return { status: 'installed', manifest, installed, skipped };
}

export async function updateProject(root, { templatesDir, version, dryRun = false }) {
  const manifestPath = resolveInside(root, '.kitskill/manifest.json');
  const manifest = await readManifest(manifestPath);
  await preflightPaths(root, [
    '.kitskill/manifest.json',
    ...manifest.files.map((entry) => entry.path),
    ...manifest.blocks.map((block) => block.path),
  ]);
  const updated = [];
  const preserved = [];

  for (const entry of manifest.files) {
    if (entry.kind !== 'file' || !entry.source) continue;
    const abs = resolveInside(root, entry.path);
    if (!(await pathExists(abs))) {
      preserved.push({ path: entry.path, reason: 'missing' });
      continue;
    }
    if (entry.preserve) {
      preserved.push({ path: entry.path, reason: 'preserved' });
      continue;
    }
    const currentHash = await hashFile(abs);
    if (currentHash !== entry.hash) {
      preserved.push({ path: entry.path, reason: 'modified' });
      continue;
    }
    const sourceAbs = path.join(templatesDir, entry.source);
    if (!(await pathExists(sourceAbs))) continue;
    const nextContent = await readFile(sourceAbs);
    const nextHash = hashText(nextContent.toString('utf8'));
    if (nextHash === entry.hash) continue;
    if (!dryRun) {
      await writeFileSafe(root, entry.path, nextContent, {
        backupRoot: path.join(root, '.kitskill/backups'),
      });
    }
    entry.hash = nextHash;
    updated.push(entry.path);
  }

  for (const block of manifest.blocks) {
    const abs = resolveInside(root, block.path);
    const current = await readText(abs);
    if (current == null) continue;
    if (!dryRun) await writeFileSafe(root, block.path, upsertBlock(current, blockContent(version)));
  }

  if (!dryRun) {
    manifest.version = version;
    await writeManifest(manifestPath, manifest);
  }
  return { status: dryRun ? 'dry-run' : 'updated', updated, preserved, manifest };
}

export async function uninstallProject(root, { dryRun = false, force = false, purgeState = false } = {}) {
  const manifestPath = resolveInside(root, '.kitskill/manifest.json');
  const manifest = await readManifest(manifestPath);
  await preflightPaths(
    root,
    ['.kitskill/manifest.json', ...manifest.files.map((entry) => entry.path)],
    { followLast: false },
  );
  await preflightPaths(root, manifest.blocks.map((block) => block.path));
  const removed = [];
  const preserved = [];

  for (const entry of manifest.files) {
    if (entry.preserve && !purgeState) {
      preserved.push({ path: entry.path, reason: 'state-preserved' });
      continue;
    }
    const abs = resolveInside(root, entry.path);
    if (!(await pathExists(abs))) continue;

    if (entry.kind === 'symlink') {
      const target = await readLinkTarget(abs);
      if (target !== entry.target && !force) {
        preserved.push({ path: entry.path, reason: 'symlink-target-changed' });
        continue;
      }
      if (!dryRun) await removeEntry(abs);
      removed.push(entry.path);
      continue;
    }

    if (entry.kind === 'copy') {
      if (!force) {
        preserved.push({ path: entry.path, reason: 'copied-fallback' });
        continue;
      }
      if (!dryRun) await rm(abs, { recursive: true, force: true });
      removed.push(entry.path);
      continue;
    }

    const currentHash = await hashFile(abs);
    if (currentHash !== entry.hash && !force) {
      preserved.push({ path: entry.path, reason: 'modified' });
      continue;
    }
    if (!dryRun) {
      await removeEntry(abs);
      await pruneEmptyParents(root, abs, path.resolve(root));
    }
    removed.push(entry.path);
  }

  const blocks = [];
  for (const block of manifest.blocks) {
    const abs = resolveInside(root, block.path);
    const current = await readText(abs);
    if (current == null) continue;
    const next = stripBlock(current);
    if (!dryRun) {
      if (next.trim() === '' && block.created) await unlink(abs);
      else await writeFileSafe(root, block.path, `${next}\n`);
    }
    blocks.push(block.path);
  }

  if (!dryRun) await unlink(manifestPath);
  return { status: dryRun ? 'dry-run' : 'uninstalled', removed, preserved, blocks, manifest };
}

export async function doctorProject(root) {
  const manifestPath = resolveInside(root, '.kitskill/manifest.json');
  const errors = [];
  const warnings = [];
  let manifest;
  try {
    manifest = await readManifest(manifestPath);
  } catch (error) {
    return { errors: [`manifest: ${error.message}`], warnings, manifest: null };
  }

  for (const entry of manifest.files) {
    const abs = resolveInside(root, entry.path);
    if (!(await pathExists(abs))) {
      errors.push(`missing: ${entry.path}`);
      continue;
    }
    if (entry.kind === 'file') {
      if (entry.preserve) continue;
      const hash = await hashFile(abs);
      if (hash !== entry.hash) warnings.push(`modified: ${entry.path}`);
    } else if (entry.kind === 'symlink') {
      const target = await readLinkTarget(abs);
      if (target !== entry.target) errors.push(`symlink changed: ${entry.path}`);
    } else if (entry.kind === 'copy') {
      warnings.push(`copied fallback: ${entry.path}`);
    }
  }

  for (const block of manifest.blocks) {
    const abs = resolveInside(root, block.path);
    const text = await readText(abs);
    if (text == null || !text.includes(BLOCK_START)) {
      errors.push(`instruction block missing: ${block.path}`);
    }
  }

  const router = await readText(resolveInside(root, '.kitskill/router.md'));
  if (router != null) {
    const result = validateRouter(router);
    errors.push(...result.errors);
    warnings.push(...result.warnings);
  }

  const skillsDir = resolveInside(root, '.agents/skills');
  if (await pathExists(skillsDir)) {
    const entries = await readdir(skillsDir, { withFileTypes: true });
    const ids = new Set();
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      const skillFile = path.join(skillsDir, entry.name, 'SKILL.md');
      if (!(await pathExists(skillFile))) {
        errors.push(`skill without SKILL.md: ${entry.name}`);
        continue;
      }
      ids.add(entry.name);
      const result = validateSkill(entry.name, await readFile(skillFile, 'utf8'));
      errors.push(...result.errors.map((error) => `${entry.name}: ${error}`));
      warnings.push(...result.warnings.map((warning) => `${entry.name}: ${warning}`));
    }
    const claudeDir = resolveInside(root, '.claude/skills');
    if (await pathExists(claudeDir)) {
      for (const entry of await readdir(claudeDir, { withFileTypes: true })) {
        if (!ids.has(entry.name)) continue;
        if (entry.isSymbolicLink()) {
          const target = await readLinkTarget(path.join(claudeDir, entry.name));
          if (target === path.posix.join('..', '..', '.agents', 'skills', entry.name)) continue;
        }
        warnings.push(`duplicate skill id across roots: ${entry.name}`);
      }
    }
  }

  const audit = await auditDecisions(root);
  for (const problem of audit.problems) errors.push(`decision: ${problem}`);
  for (const decision of audit.decisions) {
    if (!/^superseded/i.test(decision.status ?? '') && decision.appliesTo.length === 0) {
      warnings.push(
        `decision: ${decision.id} has no Applies-to; the freshness gate will not check it`,
      );
    }
  }

  return { errors, warnings, manifest };
}
