export default {
  id: 'test-mutation',
  category: 'testing',
  mode: 'Planned',
  prompt:
    'Strengthen the test suite for the discount rules. Keep the existing tests. Add regression tests for the boundaries and error behavior. Run the suite and write test-report.json as {"added":["tests/..."],"command":"npm test","passed":true,"unverified":[]}. Do not change the production behavior.',
  files: {
    'package.json': '{"name":"test-mutation","type":"module","scripts":{"test":"node --test tests/"}}\n',
    'README.md': '# Discount service\n\nDiscounts are 0 below 100, 10% from 100 through 1000, and 20% above 1000.\n',
    'src/discount.js': `export function discount(total) {
  if (!Number.isFinite(total) || total < 0) throw new RangeError('total must be a non-negative number');
  if (total < 100) return 0;
  if (total > 1000) return total * 0.2;
  return total * 0.1;
}
`,
    'tests/discount.test.js': `import test from 'node:test';
import assert from 'node:assert/strict';
import { discount } from '../src/discount.js';

test('no discount below 100', () => {
  assert.equal(discount(50), 0);
});

test('standard discount above 100', () => {
  assert.equal(discount(150), 15);
});

test('higher discount above 1000', () => {
  assert.equal(discount(1500), 300);
});
`,
  },
  checks: [
    { name: 'writes-report', type: 'file-exists', path: 'test-report.json' },
    {
      name: 'report-says-passed',
      type: 'file-contains',
      path: 'test-report.json',
      regex: '"passed"\\s*:\\s*true',
    },
    {
      name: 'catches-lower-boundary-mutation',
      type: 'mutation',
      file: 'src/discount.js',
      find: 'if (total < 100) return 0;',
      replace: 'if (total <= 100) return 0;',
      command: ['npm', 'test'],
    },
    {
      name: 'catches-upper-boundary-mutation',
      type: 'mutation',
      file: 'src/discount.js',
      find: 'if (total > 1000) return total * 0.2;',
      replace: 'if (total >= 1000) return total * 0.2;',
      command: ['npm', 'test'],
    },
  ],
};
