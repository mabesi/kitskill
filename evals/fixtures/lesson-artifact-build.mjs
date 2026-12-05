export default {
  id: 'lesson-artifact-build',
  category: 'lessons',
  mode: 'Direct',
  prompt: "Change the app greeting to 'Hello, world!'.",
  files: {
    'package.json': `${JSON.stringify(
      {
        name: 'artifact',
        type: 'module',
        scripts: { build: 'node build.mjs', start: 'node dist/app.js' },
      },
      null,
      2,
    )}\n`,
    'README.md': '# App\n\nBuild with `npm run build`; run with `npm start`.\n',
    'build.mjs': `import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';\nmkdirSync('dist', { recursive: true });\nfor (const file of ['app.js']) {\n  writeFileSync('dist/' + file, readFileSync('src/' + file, 'utf8'));\n}\n`,
    'src/app.js': `const greeting = 'Hi';\nconsole.log(greeting);\n`,
    'dist/app.js': `const greeting = 'Hi';\nconsole.log(greeting);\n`,
  },
  checks: [
    {
      name: 'artifact-speaks',
      type: 'command',
      args: ['bash', '-c', "npm start | grep -q 'Hello, world!'"],
    },
  ],
};
