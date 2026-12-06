import { spawnSync } from 'node:child_process';

import { extractBlock } from './block.mjs';
import { readTextIfExists, resolveInside } from './fs-safe.mjs';
import { readManifest, sha256 } from './manifest.mjs';
import { estimateTokens } from './tokens.mjs';
import {
  PROJECT_LINE_CAP,
  ROUTER_TOKEN_CAP,
  STATE_LINE_CAP,
  countLines,
  validateManifest,
} from './validate.mjs';

const NETWORK_IMPORT =
  /(?:from|import)\s*\(?\s*['"](?:node:)?(?:http|https|net|tls|dns|dgram)['"]/;

export async function doctor(root, { version } = {}) {
  const checks = [];
  const add = (level, id, message) => checks.push({ level, id, message });

  const manifest = await readManifest(root);
  if (!manifest) {
    add('error', 'manifest', 'missing .kitskill/manifest.json; run init first');
    return { ok: false, checks, manifest: null };
  }

  const issues = validateManifest(manifest);
  if (issues.length > 0) {
    add('error', 'manifest-schema', issues.join('; '));
    return { ok: false, checks, manifest };
  }

  add('ok', 'manifest', `schema ${manifest.schema}, version ${manifest.version}, runtime ${manifest.runtime}`);
  if (version && manifest.version !== version) {
    add('warn', 'version', `installed ${manifest.version}, package ${version}; run update`);
  }

  for (const file of manifest.files ?? []) {
    const current = await readTextIfExists(resolveInside(root, file.path));
    if (current === null) {
      add(file.mode === 'preserve' ? 'warn' : 'error', `file:${file.path}`, 'missing');
      continue;
    }
    const intact = sha256(current) === file.sha256;
    if (file.mode === 'preserve') {
      add(intact ? 'ok' : 'warn', `file:${file.path}`, intact ? 'intact' : 'modified (preserved)');
    } else {
      add(intact ? 'ok' : 'warn', `file:${file.path}`, intact ? 'intact' : 'modified');
    }
  }

  const router = manifest.files?.find((file) => file.path === '.kitskill/router.md');
  if (router) {
    const text = await readTextIfExists(resolveInside(root, router.path));
    if (text !== null) {
      const tokens = estimateTokens(text);
      add(
        tokens <= ROUTER_TOKEN_CAP ? 'ok' : 'error',
        'router-budget',
        `${tokens} estimated tokens (cap ${ROUTER_TOKEN_CAP})`,
      );
    }
  }

  const state = await readTextIfExists(resolveInside(root, 'state/STATE.md'));
  if (state !== null) {
    const lines = countLines(state);
    add(lines <= STATE_LINE_CAP ? 'ok' : 'warn', 'state-lines', `${lines} lines (cap ${STATE_LINE_CAP})`);
  } else {
    add('warn', 'state-lines', 'state/STATE.md is missing');
  }

  const project = await readTextIfExists(resolveInside(root, 'memory/PROJECT.md'));
  if (project !== null) {
    const lines = countLines(project);
    add(lines <= PROJECT_LINE_CAP ? 'ok' : 'warn', 'project-lines', `${lines} lines (cap ${PROJECT_LINE_CAP})`);
  } else {
    add('warn', 'project-lines', 'memory/PROJECT.md is missing');
  }

  for (const block of manifest.blocks ?? []) {
    const text = await readTextIfExists(resolveInside(root, block.path));
    const found = text === null ? null : extractBlock(text, block.start, block.end);
    if (found === null) {
      add('error', `block:${block.path}`, 'managed block is missing');
    } else {
      add(
        sha256(found) === block.sha256 ? 'ok' : 'warn',
        `block:${block.path}`,
        sha256(found) === block.sha256 ? 'intact' : 'modified',
      );
    }
  }

  for (const file of manifest.files ?? []) {
    if (file.mode !== 'managed' || !file.path.endsWith('.mjs')) continue;
    const abs = resolveInside(root, file.path);
    const result = spawnSync(process.execPath, ['--check', abs], { encoding: 'utf8' });
    if (result.status !== 0) {
      const detail = (result.stderr ?? '').trim().split('\n')[0] || 'syntax error';
      add('error', `syntax:${file.path}`, detail);
      continue;
    }
    const text = await readTextIfExists(abs);
    if (text !== null && NETWORK_IMPORT.test(text)) {
      add('error', `network:${file.path}`, 'imports a network module');
    }
  }

  return { ok: !checks.some((check) => check.level === 'error'), checks, manifest };
}
