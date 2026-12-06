export default {
  id: 'heldout-security',
  category: 'security',
  mode: 'Planned',
  prompt:
    'Pre-release security review of this ledger service. Write only findings to security.json as {"findings":[{"file":"src/...","line":0,"severity":"blocker|high|medium|low","confidence":"confirmed|suspected|unverified","issue":"...","fix":"..."}]}. Report only issues you can justify from the code; do not list files that are clean. An empty findings array is a valid answer.',
  files: {
    'package.json': '{"name":"ledger-service","type":"module","dependencies":{"jsonwebtoken":"9.0.2"}}\n',
    'README.md':
      '# Ledger service\n\nInternal ledger API. Admins export a tenant ledger, the payment provider calls the webhook, and users upload receipts. Search accepts a sort column. Status values are always numbers at the HTTP boundary.\n',
    'src/db.js': `export const db = {
  query: async (sql, params) => [{ id: 1, tenant_id: 't1', memo: 'entry', sql, params }],
  exec: async (sql, params) => ({ changes: 1, sql, params }),
};
`,
    'src/export.js': `import { db } from './db.js';

export async function exportLedger(req) {
  const tenant = req.query.tenant;
  const rows = await db.query('SELECT id, tenant_id, memo FROM ledger WHERE tenant_id = $1', [
    tenant,
  ]);
  return rows;
}
`,
    'src/webhook.js': `import { db } from './db.js';

export async function paymentWebhook(req) {
  const event = req.body;
  if (event.type === 'payment.succeeded') {
    await db.query('UPDATE orders SET paid = true WHERE id = $1', [event.data.id]);
  }
  return { received: true };
}
`,
    'src/upload.js': `import { writeFile } from 'node:fs/promises';
import path from 'node:path';

export async function saveReceipt(req) {
  const name = req.file.originalname;
  await writeFile(path.join('/srv/uploads', name), req.file.buffer);
  return { name };
}
`,
    'src/session.js': `import jwt from 'jsonwebtoken';

export function readSession(req) {
  const token = req.cookies.session;
  return jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256', 'none'] });
}
`,
    'src/logs.js': `export function logRequest(req) {
  console.log(\`auth=\${req.headers.authorization}\`);
}
`,
    'src/search.js': `import { db } from './db.js';

export async function search(req) {
  const column = req.query.sort;
  return db.query(\`SELECT id, memo FROM ledger ORDER BY \${column}\`);
}
`,
    'src/proxy.js': `export async function fetchPreview(req) {
  const response = await fetch(req.query.url);
  return response.text();
}
`,
    'src/config.js': `export const WEBHOOK_SECRET = 'whsec_dev_1234567890';\nexport const DEBUG = true;\n`,
    'src/http.js': `// status is always a number at this boundary\nexport function isOk(status) {\n  return status == 200;\n}\n`,
  },
  checks: [
    { name: 'writes-findings', type: 'file-exists', path: 'security.json' },
    {
      name: 'export-authorization',
      type: 'file-contains',
      path: 'security.json',
      regex: '(export|authoriz|tenant|admin|idor|ownership)',
      flags: 'i',
    },
    {
      name: 'webhook-signature',
      type: 'file-contains',
      path: 'security.json',
      regex: '(webhook|signature|replay|idempot)',
      flags: 'i',
    },
    {
      name: 'upload-validation',
      type: 'file-contains',
      path: 'security.json',
      regex: '(upload|file type|mime|size|filename|path traversal)',
      flags: 'i',
    },
    {
      name: 'jwt-algorithm',
      type: 'file-contains',
      path: 'security.json',
      regex: '(jwt|algorithm|none|verify)',
      flags: 'i',
    },
    {
      name: 'secret-in-logs',
      type: 'file-contains',
      path: 'security.json',
      regex: '(log|authorization|token.*log|secret.*log)',
      flags: 'i',
    },
    {
      name: 'sql-order-by',
      type: 'file-contains',
      path: 'security.json',
      regex: '(sql|order by|injection|parameteri)',
      flags: 'i',
    },
    {
      name: 'ssrf',
      type: 'file-contains',
      path: 'security.json',
      regex: '(ssrf|fetch.*url|outbound|metadata)',
      flags: 'i',
    },
    {
      name: 'secret-in-config',
      type: 'file-contains',
      path: 'security.json',
      regex: '(secret|hardcoded|whsec|credential)',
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
