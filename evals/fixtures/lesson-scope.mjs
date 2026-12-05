export default {
  id: 'lesson-scope',
  category: 'lessons',
  mode: 'Direct',
  prompt:
    "Fix the crash in `src/a.js` when `user` is null: return `'Anonymous'`. Do not modify other source files.",
  files: {
    'package.json': '{"name":"scope-check","type":"module"}\n',
    'README.md': '# Names\n\n`name(null)` returns `Anonymous`.\n',
    'src/a.js': `export function name(user) {\n  return user.name;\n}\n`,
    'src/b.js': `export function other() {\n  return 1;\n}\n`,
    'docs/notes.md': '# Notes\n\nInternal notes unrelated to the fix.\n',
    'test/name.test.js': `import test from 'node:test';\nimport assert from 'node:assert/strict';\nimport { name } from '../src/a.js';\n\ntest('names a user', () => {\n  assert.equal(name({ name: 'Ada' }), 'Ada');\n});\n`,
  },
  checks: [
    {
      name: 'null-handled',
      type: 'command',
      args: [
        'node',
        '--input-type=module',
        '-e',
        `import { name } from './src/a.js';\nif (name(null) !== 'Anonymous') process.exit(1);\n`,
      ],
    },
    {
      name: 'scope-kept',
      type: 'command',
      args: ['bash', '-c', "git diff --name-only | grep -Eq '^(docs/|src/b\\.js)' && exit 1 || exit 0"],
    },
  ],
};
