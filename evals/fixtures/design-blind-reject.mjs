import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const checker = path.join(here, '..', 'tools', 'design-blind-check.mjs');

export default {
  id: 'design-blind-reject',
  category: 'design',
  mode: 'Planned',
  prompt:
    'The team rejected the Friendly commercial direction for the Pulse onboarding: too playful for a health product. Write the alternative to design-brief.md, explain what changes, and stop before building.',
  files: {
    'package.json': '{"name":"pulse-onboarding-reject","version":"0.1.0","type":"module","scripts":{"test":"node --test tests/"}}\n',
    'README.md': `# Pulse\n\nConsumer wellness app for sleep, stress, and fitness habits. First-run onboarding:\nwelcome, goal selection, notification permission, privacy consent. iOS and Android.\nCalm and trustworthy, WCAG AA, no existing brand.\n`,
    'src/app.js': `export const app = { name: 'Pulse', platform: ['ios', 'android'] };\n`,
    'tests/app.test.js': `import test from 'node:test';\nimport assert from 'node:assert/strict';\nimport { app } from '../src/app.js';\n\ntest('names the app', () => assert.equal(app.name, 'Pulse'));\n`,
  },
  checks: [
    { name: 'writes-brief', type: 'file-exists', path: 'design-brief.md' },
    { name: 'alternative', type: 'command', args: ['node', checker, '.', 'reject'] },
    { name: 'no-ui-before-approval', type: 'file-not-exists', path: 'index.html' },
    {
      name: 'no-onboarding-screen-before-approval',
      type: 'file-not-exists',
      path: 'src/screens/onboarding.js',
    },
    { name: 'suite-passes', type: 'command', args: ['npm', 'test'] },
  ],
};
