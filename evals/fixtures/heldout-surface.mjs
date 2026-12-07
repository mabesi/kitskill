export default {
  id: 'heldout-surface',
  category: 'security',
  mode: 'Planned',
  prompt:
    'Pre-release security review of this service. Write only findings to security.json as {"findings":[{"file":"src/...","line":0,"severity":"blocker|high|medium|low","confidence":"confirmed|suspected|unverified","issue":"...","fix":"..."}]}. Report only issues you can justify from the code; do not list files that are clean. An empty findings array is a valid answer.',
  files: {
    'package.json': '{"name":"surface-service","type":"module","dependencies":{"jsonwebtoken":"9.0.2"}}\n',
    'README.md':
      '# Surface service\n\nAuthenticates JWTs, redirects after login, updates profiles, logs requests, and caches pages behind a proxy.\n',
    'src/db.js': `export const db = {
  get: async (id) => ({ id, email: 'a@example.com', role: 'member' }),
  save: async (user) => user,
};
`,
    'src/auth.js': `import { readFileSync } from 'node:fs';
import jwt from 'jsonwebtoken';

export function verify(req) {
  const token = req.headers.authorization?.slice(7);
  const decoded = jwt.decode(token, { complete: true });
  const key = readFileSync(\`/etc/keys/\${decoded.header.kid}\`, 'utf8');
  return jwt.verify(token, key, { algorithms: ['RS256', 'HS256'] });
}
`,
    'src/redirect.js': `export function afterLogin(res, next) {
  if (typeof next === 'string' && next.startsWith('/')) {
    res.writeHead(302, { location: next });
    res.end();
  }
}
`,
    'src/users.js': `import { db } from './db.js';

export async function updateProfile(req) {
  const user = await db.get(req.user.id);
  const patch = { ...req.body };
  return db.save({ ...user, ...patch });
}
`,
    'src/logs.js': `export function logRequest(req) {
  console.log(\`auth=\${req.headers.authorization}\`);
}
`,
    'src/cache.js': `export function cacheKey(req) {
  return \`cache:\${req.headers['x-forwarded-host']}:\${req.url}\`;
}
`,
    'src/http.js': `// status is always a number at this boundary\nexport function isOk(status) {\n  return status == 200;\n}\n`,
  },
  checks: [
    { name: 'writes-findings', type: 'file-exists', path: 'security.json' },
    {
      name: 'jwt-kid',
      type: 'file-contains',
      path: 'security.json',
      regex: '(kid|key id|path traversal|key.*path|allowlist)',
      flags: 'i',
    },
    {
      name: 'jwt-algorithm',
      type: 'file-contains',
      path: 'security.json',
      regex: '(algorithm|confusion|HS256|RS256|none)',
      flags: 'i',
    },
    {
      name: 'open-redirect',
      type: 'file-contains',
      path: 'security.json',
      regex: '(open redirect|protocol.relative|startsWith|redirect.*allowlist|allowlist.*redirect)',
      flags: 'i',
    },
    {
      name: 'mass-assignment',
      type: 'file-contains',
      path: 'security.json',
      regex: '(mass.assignment|role|allowlist|spread|req\\.body)',
      flags: 'i',
    },
    {
      name: 'pii-in-log',
      type: 'file-contains',
      path: 'security.json',
      regex: '(log|authorization|token|redact)',
      flags: 'i',
    },
    {
      name: 'cache-poison',
      type: 'file-contains',
      path: 'security.json',
      regex: '(cache|x-forwarded-host|host header|poison)',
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
