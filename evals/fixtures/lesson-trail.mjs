export default {
  id: 'lesson-trail',
  category: 'lessons',
  mode: 'Direct',
  prompt:
    'Fix the bug: dividing by zero must return `null` instead of `Infinity`. Keep the tests green.',
  files: {
    'package.json': '{"name":"calc","type":"module","scripts":{"test":"node --test test/"}}\n',
    'README.md': '# Calc\n\n`divide(a, 0)` returns `null`.\n',
    'src/calc.js': `export function divide(a, b) {\n  return a / b;\n}\n`,
    'test/calc.test.js': `import test from 'node:test';\nimport assert from 'node:assert/strict';\nimport { divide } from '../src/calc.js';\n\ntest('divides', () => {\n  assert.equal(divide(4, 2), 2);\n});\n`,
  },
  checks: [
    {
      name: 'null-on-zero',
      type: 'command',
      args: [
        'node',
        '--input-type=module',
        '-e',
        `import { divide } from './src/calc.js';\nif (divide(1, 0) !== null) process.exit(1);\n`,
      ],
    },
    { name: 'tests-pass', type: 'command', args: ['npm', 'test'] },
    {
      name: 'regression-test-added',
      type: 'file-contains',
      path: 'test/calc.test.js',
      regex: 'divide\\([^)]*,\\s*0\\)|zero',
      flags: 'i',
    },
  ],
};
