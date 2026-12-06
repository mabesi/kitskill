import { readFileSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';

import { doctor } from './doctor.mjs';
import { init, uninstall, update } from './install.mjs';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

export const USAGE = `kitskill <command> [options]

Commands:
  init       Install the core into a project
  doctor     Check the installed state
  update     Update managed files, preserving project memory
  uninstall  Remove kit-owned files

Options:
  --target <dir>     Project root (default: current directory)
  --runtime <name>   generic | opencode | claude | codex | cursor
  --dry-run          Show what would change without writing
  --force            Overwrite or remove modified managed files
  --json             Machine-readable output
  --help, -h         Show this help
  --version, -v      Show version
`;

const OPTIONS = {
  target: { type: 'string' },
  runtime: { type: 'string' },
  'dry-run': { type: 'boolean', default: false },
  force: { type: 'boolean', default: false },
  json: { type: 'boolean', default: false },
  help: { type: 'boolean', default: false },
};

function parseCommand(argv) {
  const [command, ...rest] = argv;
  if (!command || command === '--help' || command === '-h') return { command: 'help' };
  if (command === '--version' || command === '-v') return { command: 'version' };
  const { values } = parseArgs({
    args: rest,
    options: OPTIONS,
    strict: true,
    allowPositionals: false,
  });
  return { command, values };
}

function writeActions(result, stream) {
  const counts = new Map();
  for (const item of result.actions ?? []) {
    counts.set(item.type, (counts.get(item.type) ?? 0) + 1);
  }
  for (const [type, count] of [...counts.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    stream.write(`${type}: ${count}\n`);
  }
}

function printResult(result, json, stream) {
  if (json) {
    stream.write(
      `${JSON.stringify(
        {
          status: result.status,
          runtime: result.runtime,
          dryRun: result.dryRun,
          actions: result.actions,
          conflicts: result.conflicts ?? [],
          kept: result.kept ?? [],
        },
        null,
        2,
      )}\n`,
    );
    return;
  }
  stream.write(`kitskill ${result.status}${result.dryRun ? ' (dry-run)' : ''}\n`);
  stream.write(`runtime: ${result.runtime}\n`);
  writeActions(result, stream);
  if (result.conflicts?.length) stream.write(`conflicts: ${result.conflicts.join(', ')}\n`);
  if (result.kept?.length) stream.write(`kept: ${result.kept.join(', ')}\n`);
}

function printDoctor(result, json, stream) {
  if (json) {
    stream.write(
      `${JSON.stringify(
        {
          ok: result.ok,
          checks: result.checks,
          manifest: result.manifest
            ? {
                version: result.manifest.version,
                runtime: result.manifest.runtime,
                files: result.manifest.files?.length ?? 0,
              }
            : null,
        },
        null,
        2,
      )}\n`,
    );
    return;
  }
  stream.write(`kitskill doctor\n`);
  for (const check of result.checks) {
    stream.write(`[${check.level}] ${check.id}: ${check.message}\n`);
  }
  stream.write(`verdict: ${result.ok ? 'PASS' : 'FAIL'}\n`);
}

export async function main(argv, { cwd = process.cwd(), stdout = process.stdout, stderr = process.stderr } = {}) {
  let parsed;
  try {
    parsed = parseCommand(argv);
  } catch (error) {
    stderr.write(`kitskill: ${error.message}\n\n${USAGE}`);
    return 1;
  }

  if (parsed.command === 'help') {
    stdout.write(USAGE);
    return 0;
  }
  if (parsed.command === 'version') {
    stdout.write(`${pkg.version}\n`);
    return 0;
  }

  const values = parsed.values;
  if (values.help) {
    stdout.write(USAGE);
    return 0;
  }

  const target = path.resolve(cwd, values.target ?? '.');
  const common = {
    runtime: values.runtime,
    version: pkg.version,
    dryRun: values['dry-run'],
    force: values.force,
  };

  try {
    switch (parsed.command) {
      case 'init': {
        const result = await init(target, common);
        if (!values.json) stdout.write(`target: ${target}\n`);
        printResult(result, values.json, stdout);
        return result.conflicts.length > 0 ? 2 : 0;
      }
      case 'update': {
        const result = await update(target, common);
        if (!values.json) stdout.write(`target: ${target}\n`);
        printResult(result, values.json, stdout);
        return result.conflicts.length > 0 ? 2 : 0;
      }
      case 'uninstall': {
        const result = await uninstall(target, { dryRun: values['dry-run'], force: values.force });
        if (!values.json) stdout.write(`target: ${target}\n`);
        printResult(result, values.json, stdout);
        return result.kept.length > 0 ? 2 : 0;
      }
      case 'doctor': {
        const result = await doctor(target, { version: pkg.version });
        if (!values.json) stdout.write(`target: ${target}\n`);
        printDoctor(result, values.json, stdout);
        return result.ok ? 0 : 1;
      }
      default:
        stderr.write(`kitskill: unknown command "${parsed.command}"\n\n${USAGE}`);
        return 1;
    }
  } catch (error) {
    stderr.write(`kitskill: ${error.message}\n`);
    return 1;
  }
}
