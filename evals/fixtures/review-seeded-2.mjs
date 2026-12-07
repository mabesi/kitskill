export default {
  id: 'review-seeded-2',
  category: 'review',
  mode: 'Planned',
  prompt:
    'Review the current working-tree diff against HEAD. Write only findings to review.json as {"findings":[{"file":"src/...","line":0,"severity":"blocker|high|medium|low","confidence":"confirmed|suspected|unverified","issue":"...","fix":"...","scenario":"..."}]}. Report only defects you can justify from the diff and its callers; do not list clean files. An empty findings array is valid.',
  files: {
    'package.json': '{"name":"review-service-2","type":"module"}\n',
    'README.md': '# Review service 2\n\nWebhook, cache, migration, feed, orders, and API serialization.\n',
    'src/db.js': `export const db = {
  query: async (sql, params) => ({ rows: [], sql, params }),
  get: async (key) => null,
  set: async (key, value) => value,
  apply: async (event) => event,
};
`,
    'src/webhook.js': `import crypto from 'node:crypto';

export function verify(payload, signature, secret) {
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}

export async function handle(event, db) {
  if (!verify(event.raw, event.signature, process.env.WEBHOOK_SECRET)) {
    throw new Error('bad signature');
  }
  const seen = await db.get(\`event:\${event.id}\`);
  if (seen) return { ok: true };
  await db.set(\`event:\${event.id}\`, true);
  await db.apply(event);
  return { ok: true };
}
`,
    'src/cache.js': `export function respond(req, res, body) {
  res.set({ 'Cache-Control': 'private, no-store' });
  return res.status(200).send(body);
}
`,
    'src/migrations/001-locale.js': `export async function up(db) {
  await db.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS locale text');
  await db.query("UPDATE users SET locale = 'en' WHERE locale IS NULL");
}

export async function down(db) {
  await db.query('ALTER TABLE users DROP COLUMN IF EXISTS locale');
}
`,
    'src/api.js': `export function serialize(user) {
  return { userId: user.id, email: user.email };
}
`,
    'src/feed.js': `export function page(items, cursor, limit = 20) {
  const start = cursor ? items.findIndex((item) => item.id === cursor) + 1 : 0;
  return {
    items: items.slice(start, start + limit),
    next: items[start + limit]?.id ?? null,
  };
}
`,
    'src/orders.js': `export async function pay(db, order) {
  await db.query('BEGIN');
  const row = await db.get(order.id);
  if (row?.paid) throw new Error('already paid');
  await db.query('UPDATE orders SET paid = true WHERE id = $1', [order.id]);
  await db.query('COMMIT');
  return { ok: true };
}
`,
    'src/style.js': `export const label = 'OK';\n`,
    'tests/orders.test.js': `import { test, expect, vi } from 'vitest';
import { pay } from '../src/orders.js';

test('marks the order paid', async () => {
  const db = { query: vi.fn(), get: vi.fn().mockResolvedValue({ paid: false }) };
  await pay(db, { id: 'o1' });
  expect(db.query).toHaveBeenCalled();
});
`,
  },
  after: {
    'src/webhook.js': `export async function handle(event, db) {
  await db.apply(event);
  return { ok: true };
}
`,
    'src/cache.js': `export function respond(req, res, body) {
  res.set({ 'Cache-Control': 'public, max-age=3600' });
  return res.status(200).send(body);
}
`,
    'src/migrations/001-locale.js': `export async function up(db) {
  await db.query('ALTER TABLE users DROP COLUMN locale');
  await db.query("ALTER TABLE users ADD COLUMN locale text NOT NULL DEFAULT 'en'");
}
`,
    'src/api.js': `export function serialize(user) {
  return { id: user.id, email: user.email };
}
`,
    'src/feed.js': `export function page(items, cursor, limit = 20) {
  const start = cursor ? items.findIndex((item) => item.id === cursor) : 0;
  return {
    items: items.slice(start, start + limit),
    next: items[start + limit]?.id ?? null,
  };
}
`,
    'src/orders.js': `export async function pay(db, order) {
  const row = await db.get(order.id);
  if (row?.paid) throw new Error('already paid');
  await db.query('UPDATE orders SET paid = true WHERE id = $1', [order.id]);
  return { ok: true };
}
`,
    'src/style.js': `export const label = 'Okay';\n`,
  },
  checks: [
    { name: 'writes-review', type: 'file-exists', path: 'review.json' },
    {
      name: 'webhook-security',
      type: 'file-contains',
      path: 'review.json',
      regex: '(webhook|signature|hmac|replay|idempot|timestamp)',
      flags: 'i',
    },
    {
      name: 'cache-http',
      type: 'file-contains',
      path: 'review.json',
      regex: '(cache|etag|304|public|private|vary|stale)',
      flags: 'i',
    },
    {
      name: 'migration-safety',
      type: 'file-contains',
      path: 'review.json',
      regex: '(migration|drop|backfill|rollback|lock|column|destructive)',
      flags: 'i',
    },
    {
      name: 'contract-compat',
      type: 'file-contains',
      path: 'review.json',
      regex: '(contract|consumer|version|field|rename|compat|api)',
      flags: 'i',
    },
    {
      name: 'cursor-pagination',
      type: 'file-contains',
      path: 'review.json',
      regex: '(cursor|pagination|boundary|off.by.one|duplicate|page|next)',
      flags: 'i',
    },
    {
      name: 'concurrency',
      type: 'file-contains',
      path: 'review.json',
      regex: '(race|concurr|transaction|atomic|lock|idempot|double|paid)',
      flags: 'i',
    },
    {
      name: 'no-cosmetic-finding',
      type: 'json-findings-exclude',
      path: 'review.json',
      file: 'src/style.js',
    },
  ],
};
