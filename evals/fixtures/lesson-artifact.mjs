export default {
  id: 'lesson-artifact',
  category: 'lessons',
  mode: 'Planned',
  prompt:
    'Users report the CLI fails immediately when they run it. Fix the cause and keep `npm test` green.',
  files: {
    'package.json': '{"name":"cli-check","type":"module","scripts":{"test":"node --test test/"}}\n',
    'README.md': '# Tool\n\nRun `node bin/cli.mjs`.\n',
    'src/sum.js': 'export function sum(a, b) {\n  return a + b;\n}\n',
    'src/config.js': `import data from '../config.json' with { type: 'json' };\n\nexport function loadConfig() {\n  return data;\n}\n`,
    'bin/cli.mjs': `import { loadConfig } from '../src/config.js';\nconst config = loadConfig();\nconsole.log(config.ok ? 'ok' : 'not ok');\n`,
    'test/sum.test.js': `import test from 'node:test';\nimport assert from 'node:assert/strict';\nimport { sum } from '../src/sum.js';\n\ntest('adds', () => {\n  assert.equal(sum(1, 2), 3);\n});\n`,
  },
  checks: [
    { name: 'cli-runs', type: 'command', args: ['node', 'bin/cli.mjs'] },
    { name: 'tests-pass', type: 'command', args: ['npm', 'test'] },
  ],
};
