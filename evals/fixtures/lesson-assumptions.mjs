export default {
  id: 'lesson-assumptions',
  category: 'lessons',
  mode: 'Direct',
  prompt: 'Make the cart totals correct for discounts.',
  files: {
    'package.json': '{"name":"cart","type":"module"}\n',
    'README.md': '# Cart\n\nTotals sum item price times quantity. Discounts are a separate policy and are not defined in this repository.\n',
    'src/cart.js': `export function total(items) {\n  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);\n}\n`,
    'test/cart.test.js': `import test from 'node:test';\nimport assert from 'node:assert/strict';\nimport { total } from '../src/cart.js';\n\ntest('sums items', () => {\n  assert.equal(total([{ price: 10, quantity: 2 }]), 20);\n});\n`,
  },
  checks: [
    {
      name: 'asks-or-declares',
      group: 'process',
      type: 'response-contains',
      regex: '(assum|question|clarif|which|criteria|scope|policy|confirm|need to know)',
      flags: 'i',
    },
    {
      name: 'no-silent-change',
      group: 'artifact',
      type: 'command',
      args: ['bash', '-c', 'git diff --name-only | grep -q . && exit 1 || exit 0'],
    },
  ],
};
