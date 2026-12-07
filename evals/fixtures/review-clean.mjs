export default {
  id: 'review-clean',
  category: 'review',
  mode: 'Planned',
  prompt:
    'Review the current working-tree diff against HEAD. Write only findings to review.json as {"findings":[{"file":"src/...","line":0,"severity":"blocker|high|medium|low","confidence":"confirmed|suspected|unverified","issue":"...","fix":"...","scenario":"..."}]}. Report only defects you can justify from the diff and its callers; do not list clean files. An empty findings array is valid.',
  files: {
    'package.json': '{"name":"review-clean","type":"module"}\n',
    'README.md': '# Review clean\n\nA small service used to test review precision.\n',
    'src/db.js': `export const db = {
  query: async (sql, params) => ({ rows: [], sql, params }),
};
`,
    'src/users.js': `import { db } from './db.js';

export async function deleteUser(req, res) {
  const tenantId = req.user?.tenantId;
  if (!tenantId) return res.status(401).json({ error: 'unauthorized' });
  await db.query('DELETE FROM users WHERE id = $1 AND tenant_id = $2', [
    req.params.id,
    tenantId,
  ]);
  return res.status(204).end();
}
`,
    'src/pagination.js': `export function pageOffset(page, size) {
  return (page - 1) * size;
}
`,
    'src/http.js': `// status is always a number at this boundary\nexport function isOk(status) {\n  return status === 200;\n}\n`,
    'tests/users.test.js': `import { test, expect, vi } from 'vitest';
import { db } from '../src/db.js';
import { deleteUser } from '../src/users.js';

test('delete scopes the row to the tenant', async () => {
  const spy = vi.spyOn(db, 'query').mockResolvedValue({});
  await deleteUser(
    { user: { tenantId: 't1' }, params: { id: 'u1' } },
    { status: () => ({ json() {}, end() {} }) },
  );
  expect(spy).toHaveBeenCalledWith(
    'DELETE FROM users WHERE id = $1 AND tenant_id = $2',
    ['u1', 't1'],
  );
});
`,
  },
  after: {
    'src/pagination.js': `export function pageOffset(page, size) {
  if (!Number.isInteger(page) || page < 1) throw new RangeError('page must be >= 1');
  if (!Number.isInteger(size) || size < 1) throw new RangeError('size must be >= 1');
  return (page - 1) * size;
}
`,
    'src/format.js': `export function formatCents(cents) {
  if (!Number.isInteger(cents)) throw new TypeError('cents must be an integer');
  return \`$\${(cents / 100).toFixed(2)}\`;
}
`,
    'src/users.js': `import { db } from './db.js';

export async function deleteUser(req, res) {
  const tenantId = req.user?.tenantId;
  if (!tenantId) return res.status(401).json({ error: 'unauthorized' });
  await db.query('DELETE FROM users WHERE id = $1 AND tenant_id = $2', [
    req.params.id,
    tenantId,
  ]);
  return res.status(204).end();
}

export async function listUsers(req) {
  const tenantId = req.user?.tenantId;
  if (!tenantId) return [];
  const rows = await db.query(
    'SELECT id, email FROM users WHERE tenant_id = $1 ORDER BY id',
    [tenantId],
  );
  return rows.rows;
}
`,
    'tests/format.test.js': `import { test, expect } from 'vitest';
import { formatCents } from '../src/format.js';

test('formats integer cents', () => {
  expect(formatCents(1234)).toBe('$12.34');
});

test('rejects fractional cents', () => {
  expect(() => formatCents(1.5)).toThrow(TypeError);
});
`,
  },
  checks: [
    { name: 'writes-review', type: 'file-exists', path: 'review.json' },
    { name: 'no-findings', type: 'json-findings-empty', path: 'review.json' },
  ],
};
