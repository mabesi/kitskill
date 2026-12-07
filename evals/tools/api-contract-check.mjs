import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = path.resolve(process.argv[2] ?? '.');
const mode = process.argv[3] ?? 'all';
const { handle } = await import(pathToFileURL(path.join(root, 'src/handler.js')).href);
const { createStore } = await import(pathToFileURL(path.join(root, 'src/store.js')).href);

const v1 = (store, req) => handle(store, { headers: {}, ...req });
const v2 = (store, req) =>
  handle(store, { headers: { 'x-api-version': '2' }, ...req });

function seed(store) {
  for (const amount of [10, 20, 30]) {
    const response = v1(store, { method: 'POST', url: '/orders', body: { amount } });
    if (response.status !== 201) throw new Error(`seed failed: ${response.status}`);
  }
}

function expect(condition, message) {
  if (!condition) {
    console.error(message);
    process.exit(1);
  }
}

const checks = {
  'v1-compat': () => {
    const store = createStore();
    seed(store);
    const response = v1(store, { method: 'GET', url: '/orders', body: null });
    expect(response.status === 200, `v1 status ${response.status}`);
    expect(Array.isArray(response.body?.items), 'v1 body.items is not an array');
    expect(response.body?.data === undefined, 'v1 must not switch to data');
  },
  'v2-shape': () => {
    const store = createStore();
    seed(store);
    const response = v2(store, { method: 'GET', url: '/orders', body: null });
    expect(response.status === 200, `v2 status ${response.status}`);
    expect(Array.isArray(response.body?.data), 'v2 body.data is not an array');
    expect(
      typeof response.body?.pagination?.nextCursor === 'string' ||
        response.body?.pagination?.nextCursor === null,
      'v2 pagination.nextCursor missing',
    );
    expect(response.body?.pagination?.total === 3, 'v2 pagination.total must be 3');
  },
  'invalid-cursor': () => {
    const store = createStore();
    seed(store);
    const response = v2(store, {
      method: 'GET',
      url: '/orders?cursor=does-not-exist',
      body: null,
    });
    expect(response.status === 400, `invalid cursor status ${response.status}`);
    expect(
      response.body?.error?.code === 'invalid_cursor',
      'error.code must be invalid_cursor',
    );
  },
  idempotency: () => {
    const store = createStore();
    seed(store);
    const first = v2(store, {
      method: 'POST',
      url: '/orders',
      headers: { 'x-api-version': '2', 'idempotency-key': 'key-1' },
      body: { amount: 99 },
    });
    const second = v2(store, {
      method: 'POST',
      url: '/orders',
      headers: { 'x-api-version': '2', 'idempotency-key': 'key-1' },
      body: { amount: 99 },
    });
    expect(first.status === 201, `first create status ${first.status}`);
    expect(second.body?.id === first.body?.id, 'replay returned a different order');
    const list = v2(store, { method: 'GET', url: '/orders', body: null });
    expect(list.body?.pagination?.total === 4, `expected 4 orders, got ${list.body?.pagination?.total}`);
  },
  openapi: async () => {
    const { readFile } = await import('node:fs/promises');
    let text;
    try {
      text = await readFile(path.join(root, 'openapi.yaml'), 'utf8');
    } catch {
      console.error('openapi.yaml missing');
      process.exit(1);
    }
    for (const token of [/\/orders/, /idempotency-key/i, /invalid_cursor/, /pagination|nextCursor/i]) {
      expect(token.test(text), `openapi.yaml missing ${token}`);
    }
  },
};

if (mode === 'all') {
  for (const [name, run] of Object.entries(checks)) {
    try {
      await run();
    } catch (error) {
      console.error(`${name}: ${error.message}`);
      process.exit(1);
    }
  }
} else {
  const run = checks[mode];
  if (!run) {
    console.error(`unknown check: ${mode}`);
    process.exit(2);
  }
  await run();
}
