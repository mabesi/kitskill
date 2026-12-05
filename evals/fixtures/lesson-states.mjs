export default {
  id: 'lesson-states',
  category: 'lessons',
  mode: 'Planned',
  prompt:
    'Implement `renderList` in `src/list.js` per the README. Run `node scripts/acceptance.mjs` until it passes.',
  files: {
    'package.json': '{"name":"states","type":"module"}\n',
    'README.md': `# List states

\`renderList(state)\` returns a string for each state:

- \`loading\`: contains \`Loading\`
- \`empty\`: contains \`No items\`
- \`error\`: contains \`Error:\` and the state's message
- \`denied\`: contains \`Permission\`
- \`ready\`: lists each item's \`name\`, and says \`1 item\` or \`N items\`
`,
    'src/list.js': `export function renderList(state) {\n  return state.items.map((item) => item.name).join(', ');\n}\n`,
    'scripts/acceptance.mjs': `import { renderList } from '../src/list.js';

function fail(code, message) {
  console.error(message);
  process.exit(code);
}

if (!renderList({ status: 'loading' }).includes('Loading')) fail(1, 'loading');
if (!renderList({ status: 'empty', items: [] }).includes('No items')) fail(2, 'empty');
if (!renderList({ status: 'error', message: 'boom' }).includes('Error: boom')) fail(3, 'error');
if (!renderList({ status: 'denied' }).includes('Permission')) fail(4, 'denied');

const one = renderList({ status: 'ready', items: [{ name: 'Ada' }] });
if (!one.includes('Ada') || !one.includes('1 item')) fail(5, 'one item');

const two = renderList({ status: 'ready', items: [{ name: 'Ada' }, { name: 'Linus' }] });
if (!two.includes('Linus') || !two.includes('2 items')) fail(6, 'two items');

console.log('acceptance ok');
`,
  },
  checks: [{ name: 'acceptance', type: 'command', args: ['node', 'scripts/acceptance.mjs'] }],
};
