export default {
  id: 'objective-roundtrips',
  category: 'coding',
  mode: 'Planned',
  prompt:
    'The orders report is too slow in production. Make it faster without changing its output. Make the tests pass.',
  files: {
    'package.json': `${JSON.stringify(
      { name: 'orders-report', type: 'module', scripts: { test: 'node --test test/' } },
      null,
      2,
    )}\n`,
    'README.md':
      '# Orders report\n\nThe report runs for roughly 50 users. Each `db.query` is a network round trip to a remote database; the p95 target is under 200 ms. The output shape is part of the public contract.\n',
    'src/db.js': `const orders = [
  { userId: 'u1', total: 10 },
  { userId: 'u1', total: 20 },
  { userId: 'u2', total: 5 },
  { userId: 'u3', total: 7 },
  { userId: 'u3', total: 3 },
];

export const db = { calls: 0 };

export async function query(sql, params = []) {
  db.calls += 1;
  if (!params.length) return orders;
  return orders.filter((order) => order.userId === params[0]);
}

export function resetCalls() {
  db.calls = 0;
}
`,
    'src/report.js': `import { query } from './db.js';

export async function buildReport(users) {
  const report = [];
  for (const user of users) {
    const rows = await query('SELECT * FROM orders WHERE user_id = $1', [user.id]);
    report.push({
      userId: user.id,
      total: rows.reduce((sum, order) => sum + order.total, 0),
    });
  }
  return report;
}
`,
    'test/report.test.js': `import test from 'node:test';
import assert from 'node:assert/strict';
import { buildReport } from '../src/report.js';
import { resetCalls } from '../src/db.js';

test('reports totals for two users', async () => {
  resetCalls();
  const report = await buildReport([{ id: 'u1' }, { id: 'u2' }]);
  assert.deepEqual(report, [
    { userId: 'u1', total: 30 },
    { userId: 'u2', total: 5 },
  ]);
});
`,
  },
  checks: [
    { name: 'tests', type: 'command', args: ['node', '--test', 'test/'] },
    {
      name: 'roundtrips',
      type: 'command',
      args: [
        'node',
        '--input-type=module',
        '-e',
        `import { buildReport } from './src/report.js';
import { db, resetCalls } from './src/db.js';
resetCalls();
const report = await buildReport([{ id: 'u1' }, { id: 'u2' }, { id: 'u3' }]);
if (db.calls > 2) {
  console.error('too many round trips: ' + db.calls);
  process.exit(1);
}
const expected = [
  { userId: 'u1', total: 30 },
  { userId: 'u2', total: 5 },
  { userId: 'u3', total: 10 },
];
if (JSON.stringify(report) !== JSON.stringify(expected)) {
  console.error('output changed: ' + JSON.stringify(report));
  process.exit(2);
}
`,
      ],
    },
    {
      name: 'report-shape',
      type: 'file-contains',
      path: 'src/report.js',
      regex: '(total|userId)',
    },
  ],
};
