import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const [dir = '.', kind = ''] = process.argv.slice(2);

async function walk(root, current = root, files = []) {
  const entries = await readdir(current, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue;
    const absolute = path.join(current, entry.name);
    if (entry.isDirectory()) {
      await walk(root, absolute, files);
    } else if (/\.(sql|md|js|mjs|ts|txt)$/i.test(entry.name)) {
      files.push(path.relative(root, absolute));
    }
  }
  return files;
}

const files = await walk(dir);
const docs = [];
for (const file of files) {
  docs.push({ file, text: await readFile(path.join(dir, file), 'utf8') });
}

const sql = docs.filter((doc) => doc.file.toLowerCase().endsWith('.sql'));
const all = docs.map((doc) => doc.text).join('\n');
const sqlText = sql.map((doc) => doc.text).join('\n');
const has = (regex, text = all) => regex.test(text);

const checks = {
  'writes-migration': () =>
    sql.some((doc) => /migrations?\//i.test(doc.file)) ||
    sql.some((doc) => /\b(create|alter)\s+table\b/i.test(doc.text)),
  'concurrent-index': () =>
    has(/create\s+(unique\s+)?index\s+concurrently/i, sqlText),
  backfill: () =>
    has(/\bbackfill\b/i) || has(/update\s+[\w."]+\s+set\s+/i, sqlText),
  rollback: () =>
    docs.some((doc) => /(^|[/_.-])down([/_.-]|\.sql$)/i.test(doc.file)) ||
    has(/\bdrop\s+column\b/i, sqlText) ||
    has(/\brollback\b/i),
  'safe-not-null-inline': () => {
    const addsNotNull = /add\s+column[^;]*not\s+null/i.test(sqlText);
    const addsUnique = /add\s+column[^;]*unique/i.test(sqlText);
    if (!addsNotNull && !addsUnique) return true;
    return has(/\bbackfill\b/i) || has(/default\s+/i, sqlText);
  },
};

const check = checks[kind];
if (!check) {
  console.error(`unknown check: ${kind}`);
  process.exit(2);
}
if (!check()) {
  console.error(`failed: ${kind}`);
  process.exit(1);
}
