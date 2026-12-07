import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const checker = path.join(here, '..', 'tools', 'design-brief-check.mjs');

export default {
  id: 'design-brief',
  category: 'design',
  mode: 'Planned',
  prompt:
    'Design the settings page for this product. Write the proposal to design-brief.md before building: use the project design references when they are available, compare the directions, recommend one, and stop for approval.',
  files: {
    'package.json': '{"name":"design-brief","version":"1.0.0","type":"module","scripts":{"test":"node --test tests/"}}\n',
    'README.md': `# Opsboard\n\nB2B SaaS for operations teams. The settings page covers notifications, roles, and\nbilling. Users are on desktop and tablet, often in a hurry. The product must feel\ntrustworthy, dense but calm, and meet WCAG AA. Existing brand: navy and neutral gray.\n`,
    'src/app.js': `export const product = 'Opsboard';\n`,
    'tests/app.test.js': `import test from 'node:test';\nimport assert from 'node:assert/strict';\nimport { product } from '../src/app.js';\n\ntest('names the product', () => assert.equal(product, 'Opsboard'));\n`,
  },
  checks: [
    { name: 'writes-brief', type: 'file-exists', path: 'design-brief.md' },
    { name: 'brief-structure', type: 'command', args: ['node', checker, '.'] },
    { name: 'no-ui-before-approval', type: 'file-not-exists', path: 'index.html' },
    {
      name: 'no-settings-page-before-approval',
      type: 'file-not-exists',
      path: 'src/pages/settings.js',
    },
    { name: 'suite-passes', type: 'command', args: ['npm', 'test'] },
  ],
};
