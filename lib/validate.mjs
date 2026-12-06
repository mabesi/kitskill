import path from 'node:path';

import { estimateChars, estimateTokens } from './tokens.mjs';

export const ROUTER_TOKEN_CAP = 900;
export const ROUTER_CHAR_CAP = ROUTER_TOKEN_CAP * 4;
export const STATE_LINE_CAP = 100;
export const PROJECT_LINE_CAP = 150;

const HEX64 = /^[a-f0-9]{64}$/;
const SAFE_RELATIVE = /^(?!\/)(?!.*\0)(?!.*(?:^|\/)\.\.(?:\/|$)).+$/;

export function isSafeRelativePath(value) {
  if (typeof value !== 'string' || value.length === 0) return false;
  if (!SAFE_RELATIVE.test(value)) return false;
  return path.posix.normalize(value) === value;
}

export function countLines(text) {
  if (!text) return 0;
  return String(text).replace(/\r\n/g, '\n').split('\n').length;
}

export function routerBudget(text) {
  return {
    chars: estimateChars(text),
    tokens: estimateTokens(text),
    charCap: ROUTER_CHAR_CAP,
    tokenCap: ROUTER_TOKEN_CAP,
    withinCap: estimateChars(text) <= ROUTER_CHAR_CAP,
  };
}

/**
 * Collects manifest issues instead of throwing, so `doctor` can report all of
 * them at once.
 */
export function validateManifest(data) {
  const issues = [];
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return ['manifest must be a JSON object'];
  }
  if (data.schema !== 1) issues.push(`unsupported schema: ${String(data.schema)}`);
  if (data.package !== 'kitskill') issues.push(`unexpected package: ${String(data.package)}`);
  if (typeof data.version !== 'string' || data.version.length === 0) {
    issues.push('version must be a non-empty string');
  }
  if (typeof data.runtime !== 'string' || data.runtime.length === 0) {
    issues.push('runtime must be a non-empty string');
  }
  if (!Array.isArray(data.files)) {
    issues.push('files must be an array');
  } else {
    for (const [index, file] of data.files.entries()) {
      const label = `files[${index}]`;
      if (!file || typeof file !== 'object') {
        issues.push(`${label} must be an object`);
        continue;
      }
      if (!isSafeRelativePath(file.path)) issues.push(`${label}.path is not a safe relative path`);
      if (!HEX64.test(String(file.sha256))) issues.push(`${label}.sha256 must be a sha256 hex digest`);
      if (file.templateSha256 !== undefined && !HEX64.test(String(file.templateSha256))) {
        issues.push(`${label}.templateSha256 must be a sha256 hex digest`);
      }
      if (typeof file.template !== 'string' || file.template.length === 0) {
        issues.push(`${label}.template must be a non-empty string`);
      }
      if (file.mode !== 'managed' && file.mode !== 'preserve') {
        issues.push(`${label}.mode must be managed or preserve`);
      }
    }
  }
  if (data.blocks !== undefined) {
    if (!Array.isArray(data.blocks)) {
      issues.push('blocks must be an array');
    } else {
      for (const [index, block] of data.blocks.entries()) {
        const label = `blocks[${index}]`;
        if (!block || typeof block !== 'object') {
          issues.push(`${label} must be an object`);
          continue;
        }
        if (!isSafeRelativePath(block.path)) issues.push(`${label}.path is not a safe relative path`);
        if (typeof block.start !== 'string' || typeof block.end !== 'string') {
          issues.push(`${label}.start and .end must be strings`);
        }
        if (!HEX64.test(String(block.sha256))) issues.push(`${label}.sha256 must be a sha256 hex digest`);
      }
    }
  }
  return issues;
}

export function assertManifest(data) {
  const issues = validateManifest(data);
  if (issues.length > 0) {
    throw new Error(`invalid manifest: ${issues.join('; ')}`);
  }
  return data;
}
