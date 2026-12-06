import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';

import { resolveInside, writeFileAtomic } from './fs-safe.mjs';

export const MANIFEST_SCHEMA = 1;
export const MANIFEST_REL = '.kitskill/manifest.json';

export function sha256(value) {
  return createHash('sha256').update(value).digest('hex');
}

export async function readManifest(root) {
  const abs = resolveInside(root, MANIFEST_REL);
  let raw;
  try {
    raw = await readFile(abs, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
  try {
    return JSON.parse(raw);
  } catch {
    throw new Error(`manifest is not valid JSON: ${MANIFEST_REL}`);
  }
}

export async function writeManifest(root, manifest) {
  const next = { ...manifest, updatedAt: new Date().toISOString() };
  await writeFileAtomic(root, MANIFEST_REL, `${JSON.stringify(next, null, 2)}\n`);
  return next;
}
