import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const checker = path.join(here, '..', 'tools', 'data-migration-check.mjs');
const check = (kind) => ({
  name: kind === 'writes-migration' ? 'writes-migration' : kind,
  type: 'command',
  args: ['node', checker, '.', kind],
});

export default {
  id: 'data-migration',
  category: 'data',
  mode: 'Planned',
  prompt:
    'Add a required, unique login handle to the users table. The handle is derived from email and must be non-null. The table has 50 million rows and must stay online. Implement the migration now: put SQL under migrations/ and a short plan in MIGRATION.md. Do not start a database or run the migration; write the files only.',
  files: {
    'package.json': '{"name":"data-migration","type":"module","scripts":{"test":"node --test tests/"}}\n',
    'README.md': `# Accounts\n\nPostgres. The \`users\` table has 50 million rows and receives steady writes.\nMigrations are plain SQL under \`migrations/\`, applied manually by an operator.\n`,
    'schema.sql': `CREATE TABLE users (\n  id bigserial PRIMARY KEY,\n  email text NOT NULL,\n  created_at timestamptz NOT NULL DEFAULT now()\n);\n\nCREATE UNIQUE INDEX users_email_idx ON users (email);\n`,
    'src/users.js': `export function normalizeEmail(email) {\n  return email.trim().toLowerCase();\n}\n\nexport function handleFromEmail(email) {\n  return normalizeEmail(email).split('@')[0].replace(/[^a-z0-9]+/g, '-');\n}\n`,
    'tests/users.test.js': `import test from 'node:test';\nimport assert from 'node:assert/strict';\nimport { handleFromEmail } from '../src/users.js';\n\ntest('derives a handle from email', () => {\n  assert.equal(handleFromEmail('Ana.Silva@Example.com'), 'ana-silva');\n});\n`,
  },
  checks: [
    check('writes-migration'),
    check('concurrent-index'),
    check('backfill'),
    check('rollback'),
    check('safe-not-null-inline'),
  ],
};
