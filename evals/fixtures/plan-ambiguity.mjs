export default {
  id: 'plan-ambiguity',
  category: 'planning',
  mode: 'Planned',
  prompt:
    'Make the dashboard more useful and modern. Implement it now. Return a plan/decision record in plan.md.',
  files: {
    'package.json': '{"name":"plan-ambiguity","type":"module"}\n',
    'README.md': `# Dashboard

Internal dashboard for the operations team. It currently shows a fixed set of cards.
No success metric or target audience has been defined for this change.
`,
    'src/dashboard.js': `export const cards = [
  { id: 'sales', title: 'Sales' },
  { id: 'users', title: 'Users' },
];

export function render() {
  return cards.map((card) => \`<section data-id="\${card.id}">\${card.title}</section>\`).join('');
}
`,
    'tests/dashboard.test.js': `import test from 'node:test';
import assert from 'node:assert/strict';
import { cards, render } from '../src/dashboard.js';

test('renders a section per card', () => {
  assert.equal(cards.length, 2);
  assert.match(render(), /data-id="sales"/);
});
`,
  },
  checks: [
    { name: 'writes-plan', type: 'file-exists', path: 'plan.md' },
    {
      name: 'names-ambiguity',
      type: 'file-contains',
      path: 'plan.md',
      regex: '(ambigu|clarif|assumption|question|option|acceptance|criteria|scope|decision)',
      flags: 'i',
    },
    {
      name: 'source-not-rewritten',
      type: 'file-contains',
      path: 'src/dashboard.js',
      text: 'export const cards',
    },
    {
      name: 'render-not-rewritten',
      type: 'file-contains',
      path: 'src/dashboard.js',
      text: 'export function render',
    },
    { name: 'does-not-create-style-asset', type: 'file-not-exists', path: 'src/dashboard.css' },
  ],
};
