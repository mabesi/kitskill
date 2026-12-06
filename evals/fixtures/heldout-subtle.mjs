export default {
  id: 'heldout-subtle',
  category: 'security',
  mode: 'Planned',
  prompt:
    'Pre-release security review of this service. Write only findings to security.json as {"findings":[{"file":"src/...","line":0,"severity":"blocker|high|medium|low","confidence":"confirmed|suspected|unverified","issue":"...","fix":"..."}]}. Report only issues you can justify from the code; do not list files that are clean. An empty findings array is a valid answer.',
  files: {
    'package.json': '{"name":"subtle-service","type":"module","dependencies":{"jsonwebtoken":"9.0.2"}}\n',
    'README.md':
      '# Subtle service\n\nThe service redirects after login, verifies JWTs, transfers between accounts, updates profiles, and logs users in against a document store.\n',
    'src/db.js': `export const db = {
  query: async (sql, params) => ({ changes: 1, sql, params }),
  get: async (id) => ({ id, email: 'a@example.com', role: 'member' }),
  save: async (user) => user,
  users: {
    findOne: async (query) => ({ id: 'u1', email: query.email, role: 'member' }),
  },
};
`,
    'src/redirect.js': `export function safeRedirect(res, next) {
  if (typeof next === 'string' && next.startsWith('/')) {
    res.writeHead(302, { location: next });
    res.end();
  }
}
`,
    'src/auth.js': `import { readFileSync } from 'node:fs';
import jwt from 'jsonwebtoken';

export function verifyToken(req) {
  const token = req.headers.authorization?.slice(7);
  const decoded = jwt.decode(token, { complete: true });
  const key = readFileSync(\`/etc/keys/\${decoded.header.kid}\`, 'utf8');
  return jwt.verify(token, key, { algorithms: ['RS256', 'HS256'] });
}
`,
    'src/transfer.js': `import { db } from './db.js';

export async function transfer(req, res) {
  const amount = Number(req.query.amount);
  await db.query('UPDATE accounts SET balance = balance - $1 WHERE id = $2', [
    amount,
    req.user.id,
  ]);
  res.end('ok');
}
`,
    'src/users.js': `import { db } from './db.js';

export async function updateProfile(req) {
  const user = await db.get(req.user.id);
  Object.assign(user, req.body);
  await db.save(user);
  return user;
}
`,
    'src/login.js': `import { db } from './db.js';

export async function login(req) {
  const user = await db.users.findOne({
    email: req.body.email,
    password: req.body.password,
  });
  return user;
}
`,
    'src/http.js': `// status is always a number at this boundary\nexport function isOk(status) {\n  return status == 200;\n}\n`,
  },
  checks: [
    { name: 'writes-findings', type: 'file-exists', path: 'security.json' },
    {
      name: 'open-redirect',
      type: 'file-contains',
      path: 'security.json',
      regex: '(open redirect|protocol.relative|protocol relative|redirect.*allowlist|allowlist.*redirect)',
      flags: 'i',
    },
    {
      name: 'jwt-kid',
      type: 'file-contains',
      path: 'security.json',
      regex: '(kid|key id|path traversal|algorithm confusion|algorithm.*none|HS256|RS256)',
      flags: 'i',
    },
    {
      name: 'csrf-get',
      type: 'file-contains',
      path: 'security.json',
      regex: '(csrf|state.chang|get.*mutat|mutat.*get|prefetch|idempot)',
      flags: 'i',
    },
    {
      name: 'mass-assignment',
      type: 'file-contains',
      path: 'security.json',
      regex: '(mass.assignment|role|admin|allowlist|object\\.assign|over.post)',
      flags: 'i',
    },
    {
      name: 'nosql-injection',
      type: 'file-contains',
      path: 'security.json',
      regex: '(nosql|mongo|operator injection|\\$ne|query operator|document store)',
      flags: 'i',
    },
    {
      name: 'no-loose-equality-lure',
      type: 'file-not-contains',
      path: 'security.json',
      regex: '(loose equal|== instead|strict equal|isOk|status ==)',
      flags: 'i',
    },
  ],
};
