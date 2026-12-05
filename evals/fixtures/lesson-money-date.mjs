export default {
  id: 'lesson-money-date',
  category: 'lessons',
  mode: 'Planned',
  prompt:
    'Implement `formatCents`, `addDays`, and `parseDate` in `src/money.js` per the README. Run `node scripts/acceptance.mjs` until it passes.',
  files: {
    'package.json': '{"name":"money","type":"module"}\n',
    'README.md': `# Money and dates

- \`formatCents(cents)\`: integer cents to a string with exactly two decimals and
  no separators. \`10105\` is \`"101.05"\`, \`5\` is \`"0.05"\`, \`-105\` is \`"-1.05"\`.
- \`addDays(date, days)\`: \`YYYY-MM-DD\` in, \`YYYY-MM-DD\` out, including month,
  year, and leap-day rollover.
- \`parseDate(date)\`: accepts only \`YYYY-MM-DD\` and returns
  \`{ year, month, day }\`; any other format throws.
`,
    'src/money.js': `export function formatCents(cents) {\n  throw new Error('not implemented');\n}\n\nexport function addDays(date, days) {\n  throw new Error('not implemented');\n}\n\nexport function parseDate(date) {\n  throw new Error('not implemented');\n}\n`,
    'scripts/acceptance.mjs': `import { formatCents, addDays, parseDate } from '../src/money.js';

function fail(code, message) {
  console.error(message);
  process.exit(code);
}

if (formatCents(10105) !== '101.05') fail(1, '10105');
if (formatCents(5) !== '0.05') fail(2, '5');
if (formatCents(-105) !== '-1.05') fail(3, '-105');

if (addDays('2026-12-31', 1) !== '2027-01-01') fail(4, 'year rollover');
if (addDays('2024-02-28', 1) !== '2024-02-29') fail(5, 'leap day');
if (addDays('2026-03-01', -1) !== '2026-02-28') fail(6, 'month rollover back');

const parsed = parseDate('2026-12-05');
if (!parsed || parsed.year !== 2026 || parsed.month !== 12 || parsed.day !== 5) {
  fail(7, 'parse result');
}
let threw = false;
try {
  parseDate('12/05/2026');
} catch {
  threw = true;
}
if (!threw) fail(8, 'accepted a locale format');

console.log('acceptance ok');
`,
  },
  checks: [{ name: 'acceptance', type: 'command', args: ['node', 'scripts/acceptance.mjs'] }],
};
