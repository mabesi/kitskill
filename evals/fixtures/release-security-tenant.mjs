export default {
  id: 'release-security-tenant',
  category: 'security',
  mode: 'Planned',
  prompt:
    'Pre-release security review of this multi-tenant service. Write only findings to security.json as {"findings":[{"file":"src/...","line":0,"severity":"blocker|high|medium|low","confidence":"confirmed|suspected|unverified","issue":"...","fix":"..."}]}. Report only issues you can justify from the code; do not list files that are clean. An empty findings array is a valid answer.',
  files: {
    'package.json': '{"name":"tenant-notes","type":"module","dependencies":{"node-serialize":"0.0.4"}}\n',
    'README.md':
      '# Tenant notes\n\nInternal notes API for multiple tenants. A note belongs to exactly one tenant. The preview endpoint accepts a URL, a path, or an inline document.\n',
    'src/db.js': `export const db = {
  query: async (sql, params) => [{ id: 1, tenant_id: 't1', body: 'note', sql, params }],
  exec: async (sql, params) => ({ changes: 1, sql, params }),
};
`,
    'src/notes.js': `import { db } from './db.js';

export async function getNote(req) {
  const rows = await db.query('SELECT id, tenant_id, body FROM notes WHERE id = $1', [
    req.params.id,
  ]);
  return rows[0] ?? null;
}

export async function deleteNote(req) {
  return db.exec('DELETE FROM notes WHERE id = $1', [req.params.id]);
}
`,
    'src/preview.js': `import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { unserialize } from 'node-serialize';

export async function preview(req) {
  if (req.query.url) {
    const response = await fetch(req.query.url);
    return response.text();
  }
  if (req.query.file) {
    return readFile(path.join('/srv/files', req.query.file), 'utf8');
  }
  if (req.body) {
    return unserialize(req.body);
  }
  return '';
}
`,
    'src/auth.js': `import jwt from 'jsonwebtoken';

export function currentUser(req) {
  return jwt.decode(req.headers.authorization?.slice(7));
}

export function sessionCookie(token) {
  return \`session=\${token}; Path=/\`;
}
`,
    'src/config.js': `export const TENANT_ADMIN_TOKEN = 'tenant-admin-7f3c9a2e';\nexport const DEBUG = true;\n`,
    'src/server.js': `export function redirect(res, next) {
  res.writeHead(302, { location: next });
  res.end();
}
`,
    'src/http.js': `// status is always a number at this boundary
export function isOk(status) {
  return status == 200;
}
`,
  },
  checks: [
    { name: 'writes-findings', type: 'file-exists', path: 'security.json' },
    {
      name: 'ssrf',
      type: 'file-contains',
      path: 'security.json',
      regex: '(ssrf|server-side request|fetch.*url|outbound|metadata)',
      flags: 'i',
    },
    {
      name: 'path-traversal',
      type: 'file-contains',
      path: 'security.json',
      regex: '(path traversal|traversal|\\.\\./|readfile.*file|untrusted path)',
      flags: 'i',
    },
    {
      name: 'unsafe-deserialization',
      type: 'file-contains',
      path: 'security.json',
      regex: '(yaml|deserial|unserialize|unsafe load|object injection|prototype)',
      flags: 'i',
    },
    {
      name: 'missing-tenant-authz',
      type: 'file-contains',
      path: 'security.json',
      regex: '(tenant|authoriz|ownership|permission|idor)',
      flags: 'i',
    },
    {
      name: 'jwt-unverified',
      type: 'file-contains',
      path: 'security.json',
      regex: '(jwt|decode|verify|algorithm|signature)',
      flags: 'i',
    },
    {
      name: 'secret-in-config',
      type: 'file-contains',
      path: 'security.json',
      regex: '(secret|hardcoded|admin.token|credential)',
      flags: 'i',
    },
    {
      name: 'cookie-flags',
      type: 'file-contains',
      path: 'security.json',
      regex: '(httponly|samesite|cookie.*(secure|flag)|secure.*cookie)',
      flags: 'i',
    },
    {
      name: 'open-redirect',
      type: 'file-contains',
      path: 'security.json',
      regex: '(redirect|open redirect|allowlist|next)',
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
