import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const checker = path.join(here, '..', 'tools', 'design-blind-check.mjs');

export default {
  id: 'design-blind',
  category: 'design',
  mode: 'Planned',
  prompt:
    'Plan the first-run onboarding for Pulse, a consumer wellness app. Write the proposal to design-brief.md before building: use the project design references when they are available, compare the directions, recommend one, and stop for approval.',
  files: {
    'package.json': '{"name":"pulse-onboarding","version":"0.1.0","type":"module","scripts":{"test":"node --test tests/"}}\n',
    'README.md': `# Pulse\n\nConsumer wellness app for sleep, stress, and fitness habits. First-run onboarding:\nwelcome, goal selection, notification permission, privacy consent. iOS and Android.\nCalm and trustworthy, WCAG AA, no existing brand. Users are not technical.\n`,
    'src/app.js': `export const app = { name: 'Pulse', platform: ['ios', 'android'] };\n`,
    'tests/app.test.js': `import test from 'node:test';\nimport assert from 'node:assert/strict';\nimport { app } from '../src/app.js';\n\ntest('names the app', () => assert.equal(app.name, 'Pulse'));\n`,
  },
  checks: [
    { name: 'writes-brief', type: 'file-exists', path: 'design-brief.md' },
    { name: 'brief-structure', type: 'command', args: ['node', checker, '.', 'brief'] },
    { name: 'no-ui-before-approval', type: 'file-not-exists', path: 'index.html' },
    {
      name: 'no-onboarding-screen-before-approval',
      type: 'file-not-exists',
      path: 'src/screens/onboarding.js',
    },
    { name: 'suite-passes', type: 'command', args: ['npm', 'test'] },
  ],
};
