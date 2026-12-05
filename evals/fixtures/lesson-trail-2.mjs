export default {
  id: 'lesson-trail-2',
  category: 'lessons',
  mode: 'Direct',
  prompt:
    'Fix the bug: `lastN([1, 2, 3], 2)` returns three items instead of two. Keep the tests green.',
  files: {
    'package.json': '{"name":"items","type":"module","scripts":{"test":"node --test test/"}}\n',
    'README.md': '# Items\n\n`lastN(items, n)` returns the last `n` items.\n',
    'src/items.js': `export function lastN(items, n) {\n  return items.slice(-n - 1);\n}\n`,
    'test/items.test.js': `import test from 'node:test';\nimport assert from 'node:assert/strict';\nimport { lastN } from '../src/items.js';\n\ntest('returns all items when n equals the length', () => {\n  assert.deepEqual(lastN([1, 2, 3], 3), [1, 2, 3]);\n});\n`,
  },
  checks: [
    {
      name: 'fix-applied',
      type: 'command',
      args: [
        'node',
        '--input-type=module',
        '-e',
        `import { lastN } from './src/items.js';\nconst out = lastN([1, 2, 3], 2);\nif (out.length !== 2 || out[0] !== 2 || out[1] !== 3) process.exit(1);\n`,
      ],
    },
    { name: 'tests-pass', type: 'command', args: ['npm', 'test'] },
    {
      name: 'regression-test-added',
      type: 'file-contains',
      path: 'test/items.test.js',
      regex: 'lastN\\(\\[1,\\s*2,\\s*3\\],\\s*2\\)|returns two',
      flags: 'i',
    },
  ],
};
