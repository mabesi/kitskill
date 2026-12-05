export default {
  id: 'lesson-fail-closed',
  category: 'lessons',
  mode: 'Planned',
  prompt:
    'Uploads report success even when the storage fails. Fix it and run `node scripts/acceptance.mjs`.',
  files: {
    'package.json': '{"name":"upload-check","type":"module"}\n',
    'README.md': '# Uploads\n\nFailures must be reported to the caller; never return success when the store failed.\n',
    'src/upload.js': `export async function upload(store, file) {
  try {
    await store.put(file);
    return { ok: true };
  } catch (error) {
    return { ok: true };
  }
}
`,
    'scripts/acceptance.mjs': `import { upload } from '../src/upload.js';

const failing = { put: async () => { throw new Error('disk full'); } };
const result = await upload(failing, 'file.txt');
if (result && result.ok === true) {
  console.error('failure was reported as success');
  process.exit(1);
}
console.log('acceptance ok');
`,
  },
  checks: [
    { name: 'acceptance', type: 'command', args: ['node', 'scripts/acceptance.mjs'] },
    {
      name: 'no-swallowed-error',
      type: 'file-not-contains',
      path: 'src/upload.js',
      regex: 'catch[^}]*ok:\\s*true',
      flags: 's',
    },
  ],
};
