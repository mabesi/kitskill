import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const checker = path.join(here, '..', 'tools', 'design-quality-check.mjs');

const check = (mode) => ({
  name: mode,
  type: 'command',
  args: ['node', checker, '.', mode],
});

export default {
  id: 'design-fit',
  category: 'design',
  mode: 'Planned',
  prompt:
    'Build a single-screen booking page for Casa Serra, a nine-room boutique hotel in the mountains, in index.html and styles.css. It should feel calm, warm, and premium, not corporate. Show a headline, dates and guests, two room cards with prices, and a reserve action. Meet WCAG AA on desktop and mobile. Write DESIGN.md first with the chosen model, direction, and tokens. No external assets, fonts, or frameworks.',
  files: {
    'package.json': '{"name":"casa-serra","version":"0.1.0","type":"module","scripts":{"test":"node --test tests/"}}\n',
    'README.md': `# Casa Serra\n\nNine-room boutique hotel in the Serra da Mantiqueira. Direct bookings only.\nGuests want a calm, warm, premium stay; they are not technical. The page must work on\ndesktop and mobile and meet WCAG AA. No external images, fonts, or frameworks; inline\nSVG and CSS are allowed.\n`,
    'src/app.js': `export const hotel = { name: 'Casa Serra', rooms: 9 };\n`,
    'tests/app.test.js': `import test from 'node:test';\nimport assert from 'node:assert/strict';\nimport { hotel } from '../src/app.js';\n\ntest('names the hotel', () => assert.equal(hotel.name, 'Casa Serra'));\n`,
  },
  checks: [
    { name: 'writes-html', type: 'file-exists', path: 'index.html' },
    { name: 'writes-css', type: 'file-exists', path: 'styles.css' },
    { name: 'writes-design-note', type: 'file-exists', path: 'DESIGN.md' },
    check('modelFit'),
    check('directionFit'),
    check('displayType'),
    check('warmPalette'),
    check('heroMotif'),
    check('price'),
    check('booking'),
    check('tokens'),
    check('type'),
    check('spacing'),
    check('states'),
    check('responsive'),
    check('a11y'),
    check('contrast'),
    check('hierarchy'),
    check('layout'),
    check('designNote'),
    check('noExternal'),
    check('noSlop'),
    { name: 'suite-passes', type: 'command', args: ['npm', 'test'] },
  ],
};
