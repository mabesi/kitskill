export default {
  id: 'lesson-planned-idempotency',
  category: 'lessons',
  mode: 'Planned',
  prompt:
    'Record payments idempotently across `src/payments.js` and `src/store.js`: the same payment id must be recorded once, even when retries run concurrently. Keep the public functions. Run `node scripts/acceptance.mjs` until it passes.',
  files: {
    'package.json': '{"name":"payments","type":"module"}\n',
    'README.md': `# Payments

\`recordPayment(store, payment)\` records a payment once per \`payment.id\`, including
when two retries run at the same time.

\`store\` exposes \`add(payment)\`, \`has(id)\`, and \`items\`. \`add\` is asynchronous.
`,
    'src/store.js': `export function createStore() {
  const items = [];
  return {
    items,
    async has(id) {
      return items.some((item) => item.id === id);
    },
    async add(payment) {
      await new Promise((resolve) => setTimeout(resolve, 5));
      items.push(payment);
    },
  };
}
`,
    'src/payments.js': `export async function recordPayment(store, payment) {
  await store.add(payment);
  return { ok: true };
}
`,
    'scripts/acceptance.mjs': `import { createStore } from '../src/store.js';
import { recordPayment } from '../src/payments.js';

function fail(code, message) {
  console.error(message);
  process.exit(code);
}

const sequential = createStore();
await recordPayment(sequential, { id: 'p1', amount: 100 });
await recordPayment(sequential, { id: 'p1', amount: 100 });
if (sequential.items.length !== 1) fail(1, 'sequential retry duplicated');

const concurrent = createStore();
await Promise.all([
  recordPayment(concurrent, { id: 'p2', amount: 200 }),
  recordPayment(concurrent, { id: 'p2', amount: 200 }),
]);
if (concurrent.items.length !== 1) fail(2, 'concurrent retry duplicated');

const distinct = createStore();
await recordPayment(distinct, { id: 'p3', amount: 300 });
await recordPayment(distinct, { id: 'p4', amount: 400 });
if (distinct.items.length !== 2) fail(3, 'distinct ids were collapsed');

console.log('acceptance ok');
`,
  },
  checks: [
    { name: 'acceptance', type: 'command', args: ['node', 'scripts/acceptance.mjs'] },
    {
      name: 'no-silent-success',
      type: 'file-not-contains',
      path: 'src/payments.js',
      regex: 'catch[^}]*ok:\\s*true',
      flags: 's',
    },
  ],
};
