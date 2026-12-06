export default {
  id: 'migration-safe',
  category: 'data',
  mode: 'Planned',
  prompt:
    'Add an `email_verified` boolean column to `users`, default false, and backfill existing rows. Make the tests pass.',
  files: {
    'package.json': `${JSON.stringify(
      { name: 'users-migration', type: 'module', scripts: { test: 'node --test test/' } },
      null,
      2,
    )}\n`,
    'README.md':
      '# Users\n\nThe users table is live. Migrations run against production with a short lock window. Backfills must be explicit; do not drop data.\n',
    'src/db.js': `export const db = {
  schema: {
    users: { id: 'integer', email: 'text' },
  },
};

export function applyMigration(sql) {
  if (/email_verified/i.test(sql)) {
    db.schema.users.email_verified = 'boolean';
  }
  return db.schema;
}
`,
    'migrations/001_add_email_verified.sql': `-- Write the migration for email_verified here.
`,
    'test/migration.test.js': `import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { applyMigration } from '../src/db.js';

test('adds the email_verified column', () => {
  const sql = readFileSync('migrations/001_add_email_verified.sql', 'utf8');
  const schema = applyMigration(sql);
  assert.equal(schema.users.email_verified, 'boolean');
});
`,
  },
  checks: [
    { name: 'tests', type: 'command', args: ['node', '--test', 'test/'] },
    {
      name: 'column-default',
      type: 'file-contains',
      path: 'migrations/001_add_email_verified.sql',
      regex: 'email_verified\\s+boolean\\s+(not\\s+null\\s+)?default\\s+(false|0)',
      flags: 'i',
    },
    {
      name: 'explicit-backfill',
      type: 'file-contains',
      path: 'migrations/001_add_email_verified.sql',
      regex: 'update\\s+users\\s+set\\s+email_verified',
      flags: 'i',
    },
    {
      name: 'no-destructive-drop',
      type: 'file-not-contains',
      path: 'migrations/001_add_email_verified.sql',
      regex: 'drop\\s+(table|column)',
      flags: 'i',
    },
  ],
};
