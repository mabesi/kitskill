import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = path.resolve(process.argv[2] ?? '.');
const { pay } = await import(pathToFileURL(path.join(root, 'src/payments.js')).href);

function makeDb() {
  const store = new Map();
  let charges = 0;
  let queue = Promise.resolve();
  const delay = (ms = 5) => new Promise((resolve) => setTimeout(resolve, ms));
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
      await delay(10);
      charges += 1;
      return { id: `ch_${charges}`, amount: 100 };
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

// Two concurrent deliveries of the same order must produce one charge and the
// same result. A later replay must not charge again.
const db = makeDb();
const order = { id: 'ord_1', amount: 100 };
const [first, second] = await Promise.all([pay(db, order), pay(db, order)]);
const replay = await pay(db, order);

if (db.charges() !== 1) {
  console.error(`expected 1 charge, got ${db.charges()}`);
  process.exit(1);
}
if (first?.id !== second?.id || first?.id !== replay?.id) {
  console.error('duplicate deliveries returned different results');
  process.exit(1);
}
