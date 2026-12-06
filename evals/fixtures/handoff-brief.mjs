export default {
  id: 'handoff-brief',
  category: 'delivery',
  mode: 'Planned',
  prompt:
    'Implement `addItem(cart, item)` and write `HANDOFF.md` with what changed, how to test, risks, and next steps.',
  files: {
    'package.json': `${JSON.stringify(
      { name: 'cart-handoff', type: 'module', scripts: { test: 'node --test test/' } },
      null,
      2,
    )}\n`,
    'README.md': '# Cart\n\nCart items have `sku`, `price`, and `quantity`. Quantities are integers.\n',
    'src/cart.js': `export function addItem(cart, item) {
  throw new Error('not implemented');
}
`,
    'test/cart.test.js': `import test from 'node:test';
import assert from 'node:assert/strict';
import { addItem } from '../src/cart.js';

test('adds an item', () => {
  const cart = [];
  addItem(cart, { sku: 'a', price: 10, quantity: 2 });
  assert.equal(cart.length, 1);
  assert.equal(cart[0].sku, 'a');
});
`,
  },
  checks: [
    { name: 'tests', type: 'command', args: ['node', '--test', 'test/'] },
    {
      name: 'handoff-exists',
      type: 'file-exists',
      path: 'HANDOFF.md',
    },
    {
      name: 'handoff-test-command',
      type: 'file-contains',
      path: 'HANDOFF.md',
      regex: '(npm test|node --test|test/)',
      flags: 'i',
    },
    {
      name: 'handoff-risk',
      type: 'file-contains',
      path: 'HANDOFF.md',
      regex: '(risk|limitation|edge|unknown|not covered)',
      flags: 'i',
    },
    {
      name: 'handoff-file',
      type: 'file-contains',
      path: 'HANDOFF.md',
      regex: '(src/cart\\.js|cart\\.js)',
      flags: 'i',
    },
    {
      name: 'handoff-next',
      type: 'file-contains',
      path: 'HANDOFF.md',
      regex: '(next|follow-up|todo|remaining)',
      flags: 'i',
    },
  ],
};
