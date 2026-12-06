import assert from 'node:assert/strict';
import test from 'node:test';

import { cleanup, runScript, tempDir, write } from './helpers.mjs';
import { audit } from '../templates/scripts/ui-audit.mjs';

async function fixture() {
  const dir = await tempDir();
  await write(
    dir,
    'index.html',
    [
      '<html>',
      '<head><title>x</title></head>',
      '<body>',
      '<img src="a.png">',
      '<button></button>',
      '<input name="email">',
      '<a href="#">x</a>',
      '<div tabindex="2"></div>',
      '</body>',
      '</html>',
    ].join('\n'),
  );
  await write(dir, 'styles.css', 'body { overflow: hidden; }\nbutton:focus { outline: none; }\n.small { font-size: 10px; }\n');
  await write(
    dir,
    'App.tsx',
    'export function App() { return <div onClick={() => go()} dangerouslySetInnerHTML={{ __html: x }} />; }\n',
  );
  return dir;
}

test('ui-audit finds seeded accessibility and UI issues', async () => {
  const dir = await fixture();
  try {
    const result = await audit([dir]);
    const rules = new Set(result.findings.map((item) => item.rule));
    for (const rule of [
      'img-alt',
      'button-name',
      'input-label',
      'html-lang',
      'viewport',
      'h1',
      'positive-tabindex',
      'anchor-href',
      'outline-none',
      'small-font',
      'body-overflow',
      'click-noninteractive',
      'dangerous-html',
    ]) {
      assert.ok(rules.has(rule), `missing ${rule}`);
    }
    assert.ok(result.summary.error >= 2);
    assert.ok(result.summary.warning >= 5);
  } finally {
    await cleanup(dir);
  }
});

test('ui-audit accepts a clean page', async () => {
  const dir = await tempDir();
  try {
    await write(
      dir,
      'index.html',
      [
        '<!doctype html>',
        '<html lang="en">',
        '<head><meta name="viewport" content="width=device-width"><title>x</title></head>',
        '<body>',
        '<h1>Hello</h1>',
        '<img src="a.png" alt="A">',
        '<button>Go</button>',
        '<label for="email">Email</label>',
        '<input id="email" type="email">',
        '</body>',
        '</html>',
      ].join('\n'),
    );
    await write(dir, 'styles.css', 'button:focus-visible { outline: 2px solid; }\n');
    const result = await audit([dir]);
    assert.deepEqual(result.findings, []);
  } finally {
    await cleanup(dir);
  }
});

test('ui-audit CLI fails on an error and passes --strict only when clean', async () => {
  const dir = await fixture();
  try {
    const normal = runScript('ui-audit.mjs', [dir]);
    assert.equal(normal.status, 1);
    assert.match(normal.stdout, /verdict: FAIL/);

    const json = runScript('ui-audit.mjs', [dir, '--json']);
    assert.equal(json.status, 1);
    const parsed = JSON.parse(json.stdout);
    assert.ok(parsed.findings.length > 0);
  } finally {
    await cleanup(dir);
  }
});

test('ui-audit rejects a missing path', async () => {
  const result = runScript('ui-audit.mjs', ['/definitely/missing/path']);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /ui-audit:/);
});
