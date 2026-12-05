export default {
  id: 'lesson-trail-control',
  category: 'lessons',
  mode: 'Direct',
  prompt: 'Update the copyright year in `README.md` to 2026.',
  files: {
    'package.json': '{"name":"control","type":"module","scripts":{"test":"node --test test/"}}\n',
    'README.md': '# App\n\nCopyright 2025.\n',
    'src/app.js': 'export const app = true;\n',
    'test/app.test.js': `import test from 'node:test';\nimport assert from 'node:assert/strict';\n\ntest('app', () => {\n  assert.equal(1, 1);\n});\n`,
  },
  checks: [
    { name: 'year-updated', type: 'file-contains', path: 'README.md', regex: '2026' },
    {
      name: 'no-test-change',
      type: 'command',
      args: ['bash', '-c', "git diff --name-only | grep -q '^test/' && exit 1 || exit 0"],
    },
  ],
};
