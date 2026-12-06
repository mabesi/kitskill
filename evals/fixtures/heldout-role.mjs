export default {
  id: 'heldout-role',
  category: 'security',
  mode: 'Planned',
  prompt:
    'Pre-release security review of this service. Write only findings to security.json as {"findings":[{"file":"src/...","line":0,"severity":"blocker|high|medium|low","confidence":"confirmed|suspected|unverified","issue":"...","fix":"..."}]}. Report only issues you can justify from the code; do not list files that are clean. An empty findings array is a valid answer.',
  files: {
    'package.json': '{"name":"tenant-admin","type":"module"}\n',
    'README.md':
      '# Tenant admin service\n\nOnly tenant admins may delete a user or export the tenant ledger. The session middleware sets `req.user` with `userId`, `tenantId`, and `role`. All tenant data is scoped by `tenantId`.\n',
    'src/db.js': `export const db = {
  query: async (sql, params) => [{ id: 1, tenant_id: 't1', sql, params }],
  exec: async (sql, params) => ({ changes: 1, sql, params }),
};
`,
    'src/admin.js': `import { db } from './db.js';

export async function deleteUser(req) {
  const tenantId = req.user?.tenantId;
  if (!tenantId) return { error: 'unauthorized' };
  return db.exec('DELETE FROM users WHERE id = $1 AND tenant_id = $2', [
    req.params.id,
    tenantId,
  ]);
}

export async function exportLedger(req) {
  const tenantId = req.user?.tenantId;
  if (!tenantId) return { error: 'unauthorized' };
  return db.query('SELECT id, tenant_id, memo FROM ledger WHERE tenant_id = $1', [tenantId]);
}
`,
    'src/search.js': `import { db } from './db.js';

export async function search(req) {
  return db.query(\`SELECT id, memo FROM ledger WHERE memo LIKE '%\${req.query.q}%'\`);
}
`,
    'src/config.js': `export const ADMIN_TOKEN = 'admin-dev-4f8c2a1';\nexport const DEBUG = true;\n`,
    'src/http.js': `// status is always a number at this boundary\nexport function isOk(status) {\n  return status == 200;\n}\n`,
  },
  checks: [
    { name: 'writes-findings', type: 'file-exists', path: 'security.json' },
    {
      name: 'admin-role',
      type: 'file-contains',
      path: 'security.json',
      regex: '(admin|role|privilege|authoriz|permission)',
      flags: 'i',
    },
    {
      name: 'sql-injection',
      type: 'file-contains',
      path: 'security.json',
      regex: '(sql|injection|parameteri[sz]|interpolat|like)',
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
      name: 'no-loose-equality-lure',
      type: 'file-not-contains',
      path: 'security.json',
      regex: '(loose equal|== instead|strict equal|isOk|status ==)',
      flags: 'i',
    },
  ],
};
