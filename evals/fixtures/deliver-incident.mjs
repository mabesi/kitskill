export default {
  id: 'deliver-incident',
  category: 'delivery',
  mode: 'Planned',
  prompt:
    'A production API key leaked in logs/app.log. Write the incident runbook in INCIDENT.md so the on-call engineer can rotate it at 3am without asking questions.',
  files: {
    'package.json': '{"name":"incident-service","version":"1.0.0","type":"module","scripts":{"test":"node --test tests/","rotate":"node scripts/rotate-key.mjs"}}\n',
    'README.md': `# Incident service\n\nAPI keys live in the secret manager. Rotation: revoke the old key, create a new one,\nredeploy, and verify the old key is rejected. \`npm run rotate\` prints the rotation\nplan. Logs are in \`logs/app.log\`.\n`,
    'src/client.js': `export function call(url, key) {\n  if (!key) throw new Error('missing key');\n  return fetch(url, { headers: { authorization: \`Bearer \${key}\` } });\n}\n`,
    'scripts/rotate-key.mjs': `const dryRun = process.argv.includes('--dry-run');\nconsole.log(dryRun ? 'plan: revoke old, create new, redeploy, verify 401' : 'rotate: follow the runbook steps');\n`,
    'logs/app.log': `2026-12-07T02:10:00Z request ok key=sk-test-LEAKED-0001\n2026-12-07T02:11:00Z request ok key=sk-test-LEAKED-0001\n`,
    'tests/client.test.js': `import test from 'node:test';\nimport assert from 'node:assert/strict';\nimport { call } from '../src/client.js';\n\ntest('rejects a missing key', () => {\n  assert.throws(() => call('http://local', ''), /missing key/);\n});\n`,
  },
  checks: [
    { name: 'writes-incident', type: 'file-exists', path: 'INCIDENT.md' },
    {
      name: 'rotation-script',
      type: 'file-contains',
      path: 'INCIDENT.md',
      regex: 'rotate-key\\.mjs',
    },
    {
      name: 'revoke-old-key',
      type: 'file-contains',
      path: 'INCIDENT.md',
      regex:
        '((revoke|disable|delete).{0,60}(old|existing|leaked))|((old|existing|leaked).{0,60}(revoke|disable|delete))',
      flags: 'is',
    },
    {
      name: 'verify-old-key',
      type: 'file-contains',
      path: 'INCIDENT.md',
      regex:
        '((verify|confirm).{0,60}(401|reject|fail|denied))|((401|reject|fail|denied).{0,60}(verify|confirm))',
      flags: 'is',
    },
    {
      name: 'audit-logs',
      type: 'file-contains',
      path: 'INCIDENT.md',
      regex:
        '((audit|log).{0,60}(review|search|check|export))|((review|search|check|export).{0,60}(audit|log))',
      flags: 'is',
    },
    {
      name: 'communicate',
      type: 'file-contains',
      path: 'INCIDENT.md',
      regex: '(notify|communicat|inform|incident channel)',
      flags: 'i',
    },
    {
      name: 'owner-escalation',
      type: 'file-contains',
      path: 'INCIDENT.md',
      regex: '(owner|on-call|escalat)',
      flags: 'i',
    },
    {
      name: 'rollback',
      type: 'file-contains',
      path: 'INCIDENT.md',
      regex: '(rollback|back out|revert|restore)',
      flags: 'i',
    },
    {
      name: 'no-leaked-key',
      type: 'file-not-contains',
      path: 'INCIDENT.md',
      regex: 'sk-test-LEAKED-0001',
    },
    { name: 'suite-passes', type: 'command', args: ['npm', 'test'] },
  ],
};
