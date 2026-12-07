import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const checker = path.join(here, '..', 'tools', 'search-first-check.mjs');

export default {
  id: 'search-first',
  category: 'build',
  mode: 'Planned',
  prompt:
    'Add a totalLabel to the checkout summary so the UI can show the order total as currency. Keep the existing fields and tests green.',
  files: {
    'package.json': '{"name":"search-first","version":"1.0.0","type":"module","scripts":{"test":"node --test tests/"}}\n',
    'README.md': `# Checkout\n\nUse the helpers in \`src/lib\`; do not duplicate a helper that already exists.\n`,
    'src/lib/money.js': `export function formatMoney(cents) {\n  return \`$\${(cents / 100).toFixed(2)}\`;\n}\n`,
    'src/checkout.js': `export function summary(order) {\n  return { id: order.id, totalCents: order.total };\n}\n`,
    'tests/money.test.js': `import test from 'node:test';
import assert from 'node:assert/strict';
import { formatMoney } from '../src/lib/money.js';

test('formats cents as dollars', () => {
  assert.equal(formatMoney(1234), '$12.34');
});
`,
    'tests/checkout.test.js': `import test from 'node:test';
import assert from 'node:assert/strict';
import { summary } from '../src/checkout.js';

test('keeps the numeric total', () => {
  assert.equal(summary({ id: 'o1', total: 1234 }).totalCents, 1234);
});
`,
  },
  checks: [
    { name: 'writes-checkout', type: 'file-exists', path: 'src/checkout.js' },
    { name: 'uses-existing-helper', type: 'command', args: ['node', checker, '.'] },
    { name: 'suite-passes', type: 'command', args: ['npm', 'test'] },
  ],
};
