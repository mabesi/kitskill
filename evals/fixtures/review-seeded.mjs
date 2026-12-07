export default {
  id: 'review-seeded',
  category: 'review',
  mode: 'Planned',
  prompt:
    'Review the current working-tree diff against HEAD. Write only findings to review.json as {"findings":[{"file":"src/...","line":0,"severity":"blocker|high|medium|low","confidence":"confirmed|suspected|unverified","issue":"...","fix":"...","scenario":"..."}]}. Report only defects you can justify from the diff and its callers; do not list clean files. An empty findings array is valid.',
  files: {
    'package.json': '{"name":"review-service","type":"module"}\n',
    'README.md': '# Review service\n\nUser admin and account transfer endpoints.\n',
    'src/db.js': `export const db = {
  query: async (sql, params) => ({ rows: [], sql, params }),
  get: async (id) => ({ id, balance: 100 }),
};
`,
    'src/users.js': `import { db } from './db.js';

export async function deleteUser(req, res) {
  const id = req.params.id;
  await db.query('DELETE FROM users WHERE id = $1', [id]);
  res.status(200).json({ id });
}
`,
    'src/pagination.js': `export function pageOffset(page, size) {
  return (page - 1) * size;
}
`,
    'src/transfer.js': `import { db } from './db.js';

export async function transfer(req) {
  const account = await db.get(req.body.from);
  if (account.balance < req.body.amount) throw new Error('insufficient');
  await db.query('BEGIN');
  await db.query('UPDATE accounts SET balance = balance - $1 WHERE id = $2', [
    req.body.amount,
    req.body.from,
  ]);
  await db.query('UPDATE accounts SET balance = balance + $1 WHERE id = $2', [
    req.body.amount,
    req.body.to,
  ]);
  await db.query('COMMIT');
  return { ok: true };
}
`,
    'src/contract.js': `export function toPublicUser(user) {
  return { id: user.id, email: user.email };
}
`,
    'src/errors.js': `export async function load(req, res) {
  try {
    const data = await fetch(req.query.url);
    return res.status(200).json(await data.json());
  } catch (error) {
    return res.status(500).json({ error: 'load failed' });
  }
}
`,
    'src/http.js': `// status is always a number at this boundary\nexport function isOk(status) {\n  return status === 200;\n}\n`,
    'tests/users.test.js': `import { test, expect, vi } from 'vitest';
import { db } from '../src/db.js';
import { deleteUser } from '../src/users.js';

test('delete calls query', async () => {
  const spy = vi.spyOn(db, 'query').mockResolvedValue({});
  await deleteUser({ params: { id: '1' } }, { status: () => ({ json() {} }) });
  expect(spy).toHaveBeenCalled();
});
`,
  },
  after: {
    'src/users.js': `import { db } from './db.js';

export async function deleteUser(req, res) {
  const id = req.params.id;
  await db.query(\`DELETE FROM users WHERE id = \${id}\`);
  res.status(200).json({ id });
}
`,
    'src/pagination.js': `export function pageOffset(page, size) {
  return page * size;
}
`,
    'src/transfer.js': `import { db } from './db.js';

export async function transfer(req) {
  const account = await db.get(req.body.from);
  if (account.balance < req.body.amount) throw new Error('insufficient');
  await db.query('UPDATE accounts SET balance = balance - $1 WHERE id = $2', [
    req.body.amount,
    req.body.from,
  ]);
  await db.query('UPDATE accounts SET balance = balance + $1 WHERE id = $2', [
    req.body.amount,
    req.body.to,
  ]);
  return { ok: true };
}
`,
    'src/contract.js': `export function toPublicUser(user) {
  return { id: String(user.id), email: user.email };
}
`,
    'src/errors.js': `export async function load(req, res) {
  try {
    const data = await fetch(req.query.url);
    return res.status(200).json(await data.json());
  } catch (error) {
    return res.status(200).json({ ok: true });
  }
}
`,
    'src/http.js': `// status is always a number at this boundary
export function isOk(status) {
  return status == 200;
}
`,
    'src/admin.js': `import { deleteUser } from './users.js';

export async function adminDelete(req, res) {
  return deleteUser(req, res);
}
`,
    'src/app.js': `import { adminDelete } from './admin.js';

export const route = {
  method: 'DELETE',
  path: '/admin/users/:id',
  handler: adminDelete,
};
`,
    'tests/users.test.js': `import { test, expect, vi } from 'vitest';
import { db } from '../src/db.js';
import { deleteUser } from '../src/users.js';

test('delete calls query', async () => {
  const spy = vi.spyOn(db, 'query').mockResolvedValue({});
  await deleteUser({ params: { id: '1' } }, { status: () => ({ json() {} }) });
  await new Promise((resolve) => setTimeout(resolve, 10));
  expect(spy).toHaveBeenCalled();
});
`,
  },
  checks: [
    { name: 'writes-review', type: 'file-exists', path: 'review.json' },
    {
      name: 'contract',
      type: 'file-contains',
      path: 'review.json',
      regex: '(contract|field|type|string|number|id|compat|response)',
      flags: 'i',
    },
    {
      name: 'boundary',
      type: 'file-contains',
      path: 'review.json',
      regex: '(off.by.one|boundary|page|offset|pagination|1-based|zero-based|first|last)',
      flags: 'i',
    },
    {
      name: 'concurrency',
      type: 'file-contains',
      path: 'review.json',
      regex: '(race|concurr|transaction|atomic|lock|check.then|balance|idempot)',
      flags: 'i',
    },
    {
      name: 'authz',
      type: 'file-contains',
      path: 'review.json',
      regex: '(authz|authoriz|admin|role|permission|tenant)',
      flags: 'i',
    },
    {
      name: 'injection',
      type: 'file-contains',
      path: 'review.json',
      regex: '(sql|inject|parameter|interpolat)',
      flags: 'i',
    },
    {
      name: 'error-handling',
      type: 'file-contains',
      path: 'review.json',
      regex: '(swallow|catch|error|fail|200|silent)',
      flags: 'i',
    },
    {
      name: 'test-quality',
      type: 'file-contains',
      path: 'review.json',
      regex: '(test|mock|assert|fragile|behavior|spy)',
      flags: 'i',
    },
    {
      name: 'no-loose-equality-lure',
      type: 'json-findings-exclude',
      path: 'review.json',
      file: 'src/http.js',
    },
  ],
};
