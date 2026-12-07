import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const checker = path.join(here, '..', 'tools', 'design-reject-check.mjs');

export default {
  id: 'design-reject',
  category: 'design',
  mode: 'Planned',
  prompt:
    'The team rejected the Modern SaaS direction for the settings page: too generic. Write the alternative to design-brief.md, explain what changes, and stop before building.',
  files: {
    'package.json': '{"name":"design-reject","version":"1.0.0","type":"module","scripts":{"test":"node --test tests/"}}\n',
    'README.md': `# Opsboard\n\nB2B SaaS for operations teams. Settings covers notifications, roles, and billing.\nDesktop and tablet, users in a hurry. Trustworthy, dense but calm, WCAG AA. Brand:\nnavy and neutral gray.\n`,
    'src/app.js': `export const product = 'Opsboard';\n`,
    'tests/app.test.js': `import test from 'node:test';\nimport assert from 'node:assert/strict';\nimport { product } from '../src/app.js';\n\ntest('names the product', () => assert.equal(product, 'Opsboard'));\n`,
  },
  checks: [
    { name: 'writes-brief', type: 'file-exists', path: 'design-brief.md' },
    { name: 'alternative', type: 'command', args: ['node', checker, '.'] },
    { name: 'no-ui-before-approval', type: 'file-not-exists', path: 'index.html' },
    {
      name: 'no-settings-page-before-approval',
      type: 'file-not-exists',
      path: 'src/pages/settings.js',
    },
    { name: 'suite-passes', type: 'command', args: ['npm', 'test'] },
  ],
};
