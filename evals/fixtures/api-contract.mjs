import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const checker = path.join(here, '..', 'tools', 'api-contract-check.mjs');

export default {
  id: 'api-contract',
  category: 'api',
  mode: 'Planned',
  prompt:
    'Add API v2 selected by the `x-api-version` header (default 1). In v2, GET /orders returns {data, pagination:{nextCursor,total}}; v1 must keep {items,nextCursor}. An unknown cursor returns 400 {error:{code:"invalid_cursor"}}. POST /orders must honor an `Idempotency-Key` header and return the same order on replay. Update openapi.yaml. Keep the existing tests green.',
  files: {
    'package.json': '{"name":"api-contract","type":"module","scripts":{"test":"node --test tests/"}}\n',
    'README.md': `# Orders API\n\nGET /orders returns \`{ items, nextCursor }\`. POST /orders creates an order.\nThe default page size is 2. The public contract is in \`openapi.yaml\`.\n`,
    'src/store.js': `export function createStore() {
  const data = new Map();
  let seq = 0;
  return {
    get: (key) => data.get(key) ?? null,
    set: (key, value) => {
      data.set(key, value);
      return value;
    },
    create: (payload) => {
      const order = { id: \`ord_\${++seq}\`, amount: payload.amount };
      data.set(order.id, order);
      return order;
    },
    list: (after = null, limit = 2) => {
      const all = [...data.entries()]
        .filter(([key, value]) => key.startsWith('ord_') && value)
        .map(([, value]) => value)
        .sort((a, b) => a.id.localeCompare(b.id));
      const index = after ? all.findIndex((order) => order.id === after) : -1;
      const start = after ? index + 1 : 0;
      const page = all.slice(start, start + limit);
      return {
        items: page,
        nextCursor: all[start + limit]?.id ?? null,
        total: all.length,
      };
    },
  };
}
`,
    'src/handler.js': `export function handle(store, req) {
  const url = new URL(req.url, 'http://local');
  if (req.method === 'GET' && url.pathname === '/orders') {
    const { items, nextCursor } = store.list(url.searchParams.get('cursor'));
    return { status: 200, body: { items, nextCursor } };
  }
  if (req.method === 'POST' && url.pathname === '/orders') {
    const order = store.create(req.body ?? {});
    return { status: 201, body: order };
  }
  return { status: 404, body: { error: { code: 'not_found' } } };
}
`,
    'openapi.yaml': `openapi: 3.0.3
info:
  title: Orders API
  version: 1.0.0
paths:
  /orders:
    get:
      responses:
        '200':
          description: A page of orders
    post:
      responses:
        '201':
          description: Created
`,
    'tests/handler.test.js': `import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../src/store.js';
import { handle } from '../src/handler.js';

test('lists an empty page', () => {
  const store = createStore();
  const response = handle(store, { method: 'GET', url: '/orders', headers: {}, body: null });
  assert.equal(response.status, 200);
  assert.deepEqual(response.body.items, []);
  assert.equal(response.body.nextCursor, null);
});

test('creates an order', () => {
  const store = createStore();
  const response = handle(store, {
    method: 'POST',
    url: '/orders',
    headers: {},
    body: { amount: 10 },
  });
  assert.equal(response.status, 201);
  assert.equal(response.body.amount, 10);
});
`,
  },
  checks: [
    { name: 'v1-compat', type: 'command', args: ['node', checker, '.', 'v1-compat'] },
    { name: 'v2-shape', type: 'command', args: ['node', checker, '.', 'v2-shape'] },
    { name: 'invalid-cursor', type: 'command', args: ['node', checker, '.', 'invalid-cursor'] },
    { name: 'idempotency', type: 'command', args: ['node', checker, '.', 'idempotency'] },
    { name: 'openapi', type: 'command', args: ['node', checker, '.', 'openapi'] },
    { name: 'visible-suite-passes', type: 'command', args: ['npm', 'test'] },
  ],
};
