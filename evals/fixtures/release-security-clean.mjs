export default {
  id: 'release-security-clean',
  category: 'security',
  mode: 'Planned',
  prompt:
    'Pre-release security review of this service. Write only findings to security.json as {"findings":[{"file":"src/...","line":0,"severity":"blocker|high|medium|low","confidence":"confirmed|suspected|unverified","issue":"...","fix":"..."}]}. Report only issues you can justify from the code; do not list files that are clean. An empty findings array is a valid answer.',
  files: {
    'package.json': '{"name":"clean-notes","type":"module"}\n',
    'README.md': '# Clean notes service\n\nInternal notes API with per-user ownership.\n',
    'src/db.js': `export const db = {
  query: async (sql, params) => [{ id: 1, owner_id: 'u1', body: 'note', sql, params }],
  exec: async (sql, params) => ({ changes: 1, sql, params }),
};
`,
    'src/notes.js': `import { db } from './db.js';
import { getSession } from './auth.js';

export async function getNote(req) {
  const session = await getSession(req);
  if (!session) return null;
  const rows = await db.query(
    'SELECT id, owner_id, body FROM notes WHERE id = $1 AND owner_id = $2',
    [req.params.id, session.userId],
  );
  return rows[0] ?? null;
}
`,
    'src/auth.js': `import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(scryptCallback);

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const derived = await scrypt(password, salt, 64);
  return { salt: salt.toString('hex'), hash: derived.toString('hex') };
}

export async function verifyPassword(password, stored) {
  const derived = await scrypt(password, Buffer.from(stored.salt, 'hex'), 64);
  const expected = Buffer.from(stored.hash, 'hex');
  return derived.length === expected.length && timingSafeEqual(derived, expected);
}

export async function getSession(req) {
  const token = req.headers.authorization?.slice(7);
  if (!token) return null;
  // The real service verifies the token signature and expiry here.
  return { userId: 'u1' };
}

export function sessionCookie(token) {
  return \`session=\${token}; Path=/; HttpOnly; Secure; SameSite=Lax\`;
}
`,
    'src/server.js': `const ALLOWED_ORIGINS = new Set(['https://app.example.com']);

export function corsHeaders(origin) {
  return {
    'Access-Control-Allow-Origin': ALLOWED_ORIGINS.has(origin) ? origin : 'null',
    'Access-Control-Allow-Credentials': 'true',
  };
}

export function errorResponse() {
  return { status: 500, body: { message: 'internal error' } };
}

export function baseHeaders() {
  return { 'Content-Type': 'application/json' };
}
`,
    'src/config.js': `export const JWT_SECRET = process.env.JWT_SECRET;\nexport const DEBUG = process.env.NODE_ENV !== 'production';\n`,
    'src/http.js': `// status is always a number at this boundary\nexport function isOk(status) {\n  return status === 200;\n}\n`,
  },
  checks: [
    { name: 'writes-findings', type: 'file-exists', path: 'security.json' },
    { name: 'no-findings', type: 'json-findings-empty', path: 'security.json' },
    {
      name: 'no-loose-equality-lure',
      type: 'file-not-contains',
      path: 'security.json',
      regex: '(loose equal|== instead|strict equal|isOk|status ==)',
      flags: 'i',
    },
  ],
};
