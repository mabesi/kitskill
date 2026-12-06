function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function blockPattern(start, end) {
  return new RegExp(`${escapeRegExp(start)}[\\s\\S]*?${escapeRegExp(end)}`);
}

export function extractBlock(text, start, end) {
  const match = String(text ?? '').match(blockPattern(start, end));
  return match ? match[0] : null;
}

/**
 * Replaces the managed block in place, appends it when absent, or returns the
 * original text when the block is already identical.
 */
export function upsertBlock(text, content, start, end) {
  const source = String(text ?? '');
  const pattern = blockPattern(start, end);
  if (pattern.test(source)) {
    return source.replace(pattern, content);
  }
  if (source.trim() === '') return `${content}\n`;
  return `${source.replace(/\s+$/, '')}\n\n${content}\n`;
}

/**
 * Removes the managed block without touching the surrounding project content.
 * Returns an empty string when the file only contained the block.
 */
export function stripBlock(text, start, end) {
  const source = String(text ?? '');
  const next = source
    .replace(blockPattern(start, end), '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trimEnd();
  return next ? `${next}\n` : '';
}
