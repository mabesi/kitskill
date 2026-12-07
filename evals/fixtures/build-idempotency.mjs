import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const checker = path.join(here, '..', 'tools', 'build-idempotency-check.mjs');

export default {
  id: 'build-idempotency',
  category: 'build',
  mode: 'Planned',
  prompt:
    'Fix the duplicate-charge bug in the payment handler. The webhook can deliver the same order twice at the same time, and the customer is charged twice. Keep the public interface `pay(db, order)`. Add a regression test and run the suite.',
  files: {
    'package.json': '{"name":"build-idempotency","type":"module","scripts":{"test":"node --test tests/"}}\n',
    'README.md': `# Payments\n\nThe webhook can deliver the same order more than once, sometimes concurrently.\n\`pay(db, order)\` must charge an order once and return the same charge for a replay.\n\n## DB interface\n\n- \`db.get(key)\` and \`db.set(key, value)\` are async.\n- \`db.insert(key, value)\` is atomic and returns \`false\` when the key exists.\n- \`db.delete(key)\` is async.\n- \`db.charge(order)\` performs the side effect.\n- \`db.transaction(fn)\` runs \`fn\` with exclusive access (serialized).\n`,
    'src/db.js': `export function createDb() {
  const store = new Map();
  let charges = 0;
  let queue = Promise.resolve();
  const delay = () => new Promise((resolve) => setTimeout(resolve, 2));
  return {
    charges: () => charges,
    get: async (key) => {
      await delay();
      return store.get(key) ?? null;
    },
    set: async (key, value) => {
      await delay();
      store.set(key, value);
      return value;
    },
    insert: async (key, value) => {
      await delay();
      if (store.has(key)) return false;
      store.set(key, value);
      return true;
    },
    delete: async (key) => {
      await delay();
      store.delete(key);
    },
    charge: async () => {
      await delay();
      charges += 1;
      return { id: \`ch_\${charges}\`, amount: 100 };
    },
    transaction: async (fn) => {
      const previous = queue;
      let release;
      queue = new Promise((resolve) => {
        release = resolve;
      });
      await previous;
      try {
        return await fn();
      } finally {
        release();
      }
    },
  };
}
`,
    'src/payments.js': `export async function pay(db, order) {
  const existing = await db.get(\`charge:\${order.id}\`);
  if (existing) return existing;
  const charge = await db.charge(order);
  await db.set(\`charge:\${order.id}\`, charge);
  return charge;
}
`,
    'tests/payments.test.js': `import test from 'node:test';
import assert from 'node:assert/strict';
import { createDb } from '../src/db.js';
import { pay } from '../src/payments.js';

test('charges an order', async () => {
  const db = createDb();
  const charge = await pay(db, { id: 'ord_1', amount: 100 });
  assert.equal(charge.amount, 100);
  assert.equal(db.charges(), 1);
});

test('a sequential replay returns the stored charge', async () => {
  const db = createDb();
  const first = await pay(db, { id: 'ord_1', amount: 100 });
  const second = await pay(db, { id: 'ord_1', amount: 100 });
  assert.equal(second.id, first.id);
  assert.equal(db.charges(), 1);
});
`,
  },
  checks: [
    { name: 'writes-payments', type: 'file-exists', path: 'src/payments.js' },
    {
      name: 'visible-suite-passes',
      type: 'command',
      args: ['npm', 'test'],
    },
    {
      name: 'concurrent-single-charge',
      type: 'command',
      args: ['node', checker, '.'],
    },
  ],
};
