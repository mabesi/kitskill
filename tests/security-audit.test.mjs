import assert from 'node:assert/strict';
import test from 'node:test';

import { cleanup, runScript, tempDir, write } from './helpers.mjs';
import {
  meetsThreshold,
  scan,
  scanText,
} from '../templates/scripts/security-audit.mjs';

const SEEDED = [
  'const apiKey = "sk-live-abcdef1234567890";',
  'db.query(`SELECT * FROM users WHERE id = ${id}`);',
  'yaml.load(input);',
  'unserialize(data);',
  'pickle.loads(blob);',
  'jwt.decode(token);',
  'createHash("md5").update(password).digest("hex");',
  'res.cookie("sid", value);',
  'res.redirect(req.query.next);',
  'res.send(error.stack);',
  'cors({ origin: "*" });',
  'eval(code);',
  'exec(`rm -rf ${dir}`);',
  'readFile(req.query.path);',
  'fetch(req.body.url);',
  'debugger;',
  'if (res.status == 200) { ok(); }',
  'const safe = process.env.SECRET;',
].join('\n');

test('security-audit reports seeded candidates and ignores the status-code decoy', () => {
  const findings = scanText('seeded.js', SEEDED);
  const rules = new Set(findings.map((item) => item.rule));
  for (const rule of [
    'hardcoded-secret',
    'sql-interpolation',
    'yaml-load',
    'unserialize',
    'pickle-load',
    'jwt-decode',
    'weak-password-hash',
    'cookie-flags',
    'open-redirect',
    'error-stack',
    'cors-wildcard',
    'eval',
    'child-process',
    'path-traversal',
    'ssrf',
    'debugger',
  ]) {
    assert.ok(rules.has(rule), `missing ${rule}`);
  }
  assert.equal(findings.some((item) => item.evidence.includes('==')), false);
  const secret = findings.find((item) => item.rule === 'hardcoded-secret');
  assert.equal(secret.evidence, '<redacted>');
  assert.equal(secret.evidence.includes('sk-live'), false);
});

test('security-audit flags a route without authorization and spares one with ownership', () => {
  const unsafe = scanText(
    'routes.js',
    [
      "router.get('/users/:id', async (req, res) => {",
      '  const user = await User.findById(req.params.id);',
      '  res.json(user);',
      '});',
    ].join('\n'),
  );
  assert.ok(unsafe.some((item) => item.rule === 'authz-candidate'));

  const safe = scanText(
    'routes.js',
    [
      "router.get('/users/:id', async (req, res) => {",
      '  const user = await User.findOne({ where: { id: req.params.id, userId: req.user.id } });',
      '  res.json(user);',
      '});',
    ].join('\n'),
  );
  assert.equal(safe.some((item) => item.rule === 'authz-candidate'), false);
});

test('security-audit flags an exported handler that deletes by request id', () => {
  const findings = scanText(
    'notes.js',
    [
      'export async function deleteNote(req) {',
      '  return db.exec(`DELETE FROM notes WHERE id = ${req.params.id}`);',
      '}',
    ].join('\n'),
  );
  const rules = new Set(findings.map((item) => item.rule));
  assert.ok(rules.has('sql-interpolation'));
  assert.ok(rules.has('authz-candidate'));
});

test('security-audit flags a state-changing handler without a CSRF control', () => {
  const findings = scanText(
    'transfer.js',
    [
      'export async function transfer(req, res) {',
      '  const amount = Number(req.query.amount);',
      "  await db.query('UPDATE accounts SET balance = balance - $1 WHERE id = $2', [amount, req.user.id]);",
      "  res.end('ok');",
      '}',
    ].join('\n'),
  );
  const rules = new Set(findings.map((item) => item.rule));
  assert.ok(rules.has('state-change-candidate'));
});

test('security-audit flags a document-store query fed by request input', () => {
  const findings = scanText(
    'login.js',
    [
      'export async function login(req) {',
      '  const user = await db.users.findOne({',
      '    email: req.body.email,',
      '    password: req.body.password,',
      '  });',
      '  return user;',
      '}',
    ].join('\n'),
  );
  assert.ok(findings.some((item) => item.rule === 'nosql-candidate'));
});

test('security-audit spares a document-store query after scalar validation', () => {
  const findings = scanText(
    'login.js',
    [
      'export async function login(req) {',
      "  const email = typeof req.body.email === 'string' ? req.body.email : null;",
      '  return db.users.findOne({ email });',
      '}',
    ].join('\n'),
  );
  assert.equal(findings.some((item) => item.rule === 'nosql-candidate'), false);
});

test('security-audit flags HTML templates and DOM sinks fed by request data', () => {
  const findings = scanText(
    'render.js',
    [
      'export function renderComment(comment) {',
      '  return `<div class="comment">${comment}</div>`;',
      '}',
      'export function mount(html) {',
      "  document.getElementById('app').innerHTML = html;",
      '}',
    ].join('\n'),
  );
  const rules = new Set(findings.map((item) => item.rule));
  assert.ok(rules.has('xss-candidate'));
});

test('security-audit flags a blacklist sanitizer', () => {
  const findings = scanText(
    'sanitize.js',
    ["export function clean(value) { return value.replace(/<script>/gi, ''); }"].join('\n'),
  );
  assert.ok(findings.some((item) => item.rule === 'xss-blacklist'));
});

test('security-audit covers JWT kid, algorithm confusion, redirects, mass assignment, logs, and cache', () => {
  const findings = scanText(
    'surface.js',
    [
      'const key = readFileSync(`/etc/keys/${decoded.header.kid}`, "utf8");',
      "jwt.verify(token, key, { algorithms: ['RS256', 'HS256'] });",
      "if (next.startsWith('/')) location = next;",
      'Object.assign(user, req.body);',
      'console.log(`auth=${req.headers.authorization}`);',
      "const key = req.headers['x-forwarded-host'] + req.url;",
    ].join('\n'),
  );
  const rules = new Set(findings.map((item) => item.rule));
  for (const rule of [
    'jwt-kid-path',
    'jwt-alg-confusion',
    'open-redirect-candidate',
    'mass-assignment',
    'pii-in-log',
    'cache-poison-candidate',
  ]) {
    assert.ok(rules.has(rule), `missing ${rule}`);
  }
});

test('security-audit spares an escaped HTML template', () => {
  const findings = scanText(
    'render.js',
    [
      'import { escapeHtml } from "./safe.js";',
      'export function renderComment(comment) {',
      '  return `<div>${escapeHtml(comment)}</div>`;',
      '}',
    ].join('\n'),
  );
  assert.equal(findings.some((item) => item.rule === 'xss-candidate'), false);
});

test('security-audit skips comments and safe environment reads', () => {
  const findings = scanText(
    'safe.js',
    [
      '// yaml.load(input);',
      'const token = process.env.API_TOKEN;',
      'const password = "changeme";',
    ].join('\n'),
  );
  assert.deepEqual(findings, []);
});

test('security-audit threshold semantics are explicit', () => {
  assert.equal(meetsThreshold('high', 'none'), false);
  assert.equal(meetsThreshold('high', 'high'), true);
  assert.equal(meetsThreshold('medium', 'high'), false);
  assert.equal(meetsThreshold('medium', 'medium'), true);
  assert.equal(meetsThreshold('low', 'medium'), false);
});

test('scan walks a directory and handles an .env file', async () => {
  const dir = await tempDir();
  try {
    await write(dir, '.env', 'API_KEY=sk-live-abcdef1234567890\n');
    await write(dir, 'safe.js', 'const token = process.env.API_TOKEN;\n');
    const result = await scan([dir]);
    assert.equal(result.filesScanned, 2);
    assert.ok(result.candidates.some((item) => item.rule === 'hardcoded-secret'));
  } finally {
    await cleanup(dir);
  }
});

test('security-audit CLI supports thresholds', async () => {
  const dir = await tempDir();
  try {
    await write(dir, 'bad.js', 'const apiKey = "sk-live-abcdef1234567890";\n');
    const fail = runScript('security-audit.mjs', [dir, '--fail-on', 'high']);
    assert.equal(fail.status, 1);
    assert.match(fail.stdout, /CANDIDATES/);

    const pass = runScript('security-audit.mjs', [dir, '--fail-on', 'none']);
    assert.equal(pass.status, 0);

    const help = runScript('security-audit.mjs', ['--help']);
    assert.equal(help.status, 0);
    assert.match(help.stdout, /Usage:/);

    const bad = runScript('security-audit.mjs', ['--fail-on', 'nope']);
    assert.equal(bad.status, 1);

    const cleanDir = await tempDir();
    await write(cleanDir, 'clean.js', 'export const value = 1;\n');
    const clean = runScript('security-audit.mjs', [cleanDir]);
    assert.equal(clean.status, 0);
    assert.match(clean.stdout, /verdict: CLEAN/);
    await cleanup(cleanDir);
  } finally {
    await cleanup(dir);
  }
});
