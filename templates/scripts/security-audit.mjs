#!/usr/bin/env node
import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const EXTENSIONS = new Set([
  '.js',
  '.mjs',
  '.cjs',
  '.ts',
  '.tsx',
  '.jsx',
  '.vue',
  '.svelte',
  '.php',
  '.py',
  '.rb',
  '.go',
  '.java',
  '.kt',
  '.cs',
  '.sql',
  '.yml',
  '.yaml',
  '.json',
  '.sh',
]);
const DEFAULT_IGNORE = new Set([
  'node_modules',
  '.git',
  'dist',
  'build',
  'coverage',
  '.kitskill',
  '.agents',
  '.claude',
  'specs',
  'evals',
  'tests',
  'test',
  '__tests__',
  'vendor',
]);
const LOCKFILES = new Set(['package-lock.json', 'pnpm-lock.yaml', 'yarn.lock', 'bun.lockb']);
const DOT_DIRECTORIES = new Set(['.git', '.next', '.nuxt', '.kitskill', '.agents', '.claude', '.cache', '.turbo', '.venv']);

const RULES = [
  {
    id: 'sql-interpolation',
    severity: 'high',
    confidence: 'medium',
    pattern:
      /\b(?:query|execute|raw|prepare)\s*\(\s*(?:`[^`]*\$\{|[^)]*\+)|\b(?:db|conn|pool|client)\.exec\s*\(\s*(?:`[^`]*\$\{|[^)]*\+)/,
    message: 'SQL built with interpolation or concatenation',
    scenario: 'User input reaches the query; use parameterized statements.',
  },
  {
    id: 'yaml-load',
    severity: 'high',
    confidence: 'high',
    pattern: /\byaml\.load\s*\(/,
    message: 'yaml.load can construct arbitrary objects',
    scenario: 'Untrusted YAML can instantiate objects; use a safe loader.',
  },
  {
    id: 'unserialize',
    severity: 'high',
    confidence: 'high',
    pattern: /\bunserialize\s*\(/,
    message: 'unserialize on untrusted data',
    scenario: 'Attacker-controlled serialized data can trigger object injection.',
  },
  {
    id: 'pickle-load',
    severity: 'high',
    confidence: 'high',
    pattern: /\bpickle\.loads?\s*\(/,
    message: 'pickle on untrusted data',
    scenario: 'Pickle can execute code during deserialization.',
  },
  {
    id: 'jwt-decode',
    severity: 'high',
    confidence: 'medium',
    pattern: /\bjwt\.decode\s*\(/,
    message: 'jwt.decode does not verify the signature',
    scenario: 'A forged token can be accepted; verify with the configured key.',
  },
  {
    id: 'jwt-kid-path',
    severity: 'high',
    confidence: 'medium',
    pattern:
      /(?=.*\bkid\b)(?=.*(?:readFile|readFileSync|path\.(?:join|resolve)|createReadStream)).+/i,
    message: 'JWT key id reaches a file path',
    scenario:
      'A caller-controlled kid can traverse the keys directory; resolve it against a trusted allowlist.',
  },
  {
    id: 'jwt-alg-confusion',
    severity: 'high',
    confidence: 'medium',
    pattern: /algorithms\s*:\s*\[[^\]]*['"](?:HS256|RS256)['"][^\]]*['"](?:HS256|RS256)['"]/i,
    message: 'JWT verification allows both symmetric and asymmetric algorithms',
    scenario:
      'Mixing HS256 and RS256 enables algorithm confusion unless keys are separated by type.',
  },
  {
    id: 'open-redirect-candidate',
    severity: 'medium',
    confidence: 'low',
    pattern:
      /\b(?:next|redirect|returnUrl|return_to|url)\b[^\n]{0,80}startsWith\s*\(\s*['"]\/['"]|location\s*:\s*(?:next|redirect|url)\b/i,
    message: 'redirect target is checked with a prefix test',
    scenario:
      'Protocol-relative or backslash targets can escape the prefix; validate against an allowlist.',
  },
  {
    id: 'mass-assignment',
    severity: 'high',
    confidence: 'medium',
    pattern: /Object\.assign\s*\([^)]*,\s*req\.(?:body|query)\)|\.\.\.req\.body\b/,
    message: 'request body is merged into a model',
    scenario:
      'A caller can set fields such as role, owner, or id; allowlist writable fields.',
  },
  {
    id: 'pii-in-log',
    severity: 'medium',
    confidence: 'medium',
    pattern:
      /(?:console\.(?:log|info|debug)|logger\.(?:info|debug|log))\s*\([^)]*(?:authorization|token|password|email|req\.body|req\.headers)/i,
    message: 'request credentials or personal data can reach logs',
    scenario:
      'Logs are exported and retained; redact credentials and personal data before logging.',
  },
  {
    id: 'cache-poison-candidate',
    severity: 'medium',
    confidence: 'low',
    pattern:
      /(?=.*(?:req\.headers\[['"]x-forwarded-host['"]\]|req\.headers\.host|x-forwarded-host['"]?\s*[:=]))(?=.*(?:cache|key|location|redirect)).+/i,
    message: 'host header can influence cache or redirect behavior',
    scenario:
      'An attacker can poison a shared cache or redirect via Host/X-Forwarded-Host; use the canonical origin.',
  },
  {
    id: 'weak-password-hash',
    severity: 'high',
    confidence: 'high',
    pattern: /\b(?:createHash\s*\(\s*['"](?:md5|sha1)['"]|md5\s*\(|sha1\s*\()/i,
    message: 'weak password hashing',
    scenario: 'MD5 and SHA-1 are not password hashing functions; use argon2id, scrypt, or bcrypt.',
  },
  {
    id: 'cookie-flags',
    severity: 'medium',
    confidence: 'low',
    pattern: /(?:res\.cookie|response\.cookie|setCookie|cookies\.set)\s*\(/,
    message: 'cookie set; confirm HttpOnly, Secure, SameSite, and scope',
    scenario: 'Missing flags allow script access, plaintext transport, or CSRF.',
  },
  {
    id: 'open-redirect',
    severity: 'high',
    confidence: 'medium',
    pattern: /(?:res\.)?redirect\s*\([^)]*(?:req\.|request\.|params|query|body)/i,
    message: 'redirect target appears to come from the request',
    scenario: 'An attacker can redirect users to an external origin; allowlist targets.',
  },
  {
    id: 'error-stack',
    severity: 'medium',
    confidence: 'medium',
    pattern: /(?:res\.(?:send|json|end)|response\.(?:send|json|end))\s*\([^)]*(?:err|error)\.stack/,
    message: 'error stack returned to the client',
    scenario: 'Stack traces leak paths, versions, and internals.',
  },
  {
    id: 'cors-wildcard',
    severity: 'medium',
    confidence: 'high',
    pattern: /(?:Access-Control-Allow-Origin['"]?\s*[:=]\s*['"]\*|origin\s*:\s*['"]\*['"])/i,
    message: 'CORS allows every origin',
    scenario: 'Any site can read credentialed responses if cookies are accepted.',
  },
  {
    id: 'eval',
    severity: 'high',
    confidence: 'medium',
    pattern: /\b(?:eval|new\s+Function)\s*\(/,
    message: 'dynamic code execution',
    scenario: 'Input reaching eval or Function executes arbitrary code.',
  },
  {
    id: 'child-process',
    severity: 'high',
    confidence: 'medium',
    pattern: /\b(?:exec|execSync|spawn|spawnSync|execFile)\s*\([^)]*(?:\$\{|[^)]*\+)/,
    message: 'process execution with interpolation or concatenation',
    scenario: 'Shell metacharacters in input can execute another command.',
  },
  {
    id: 'path-traversal',
    severity: 'high',
    confidence: 'medium',
    pattern: /\b(?:readFile|readFileSync|sendFile|createReadStream|open)\s*\([^)]*(?:req\.|request\.|params|query|body|\+)/i,
    message: 'file path appears to come from the request',
    scenario: 'Path traversal can read or overwrite files outside the intended root.',
  },
  {
    id: 'ssrf',
    severity: 'medium',
    confidence: 'medium',
    pattern: /\b(?:fetch|axios\.(?:get|post|put|delete)|request|got)\s*\([^)]*(?:req\.|request\.|params|query|body)/i,
    message: 'outbound request target appears to come from the request',
    scenario: 'SSRF can reach metadata endpoints or internal services; allowlist hosts.',
  },
  {
    id: 'debugger',
    severity: 'low',
    confidence: 'high',
    pattern: /(?:^|[;{}])\s*debugger\s*;?/,
    message: 'debugger statement left in source',
    scenario: 'A debugger statement can pause production execution.',
  },
];

const SECRET_ASSIGNMENT =
  /(?:api[_-]?key|secret|token|password|passwd|pwd)\s*[:=]\s*['"`]([^'"`]{8,})['"`]/i;
const SECRET_TOKEN_PATTERNS = [
  /AKIA[0-9A-Z]{16}/,
  /sk-[A-Za-z0-9_-]{16,}/,
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
];

function isComment(line) {
  const trimmed = line.trim();
  return (
    trimmed.startsWith('//') ||
    trimmed.startsWith('#') ||
    trimmed.startsWith('/*') ||
    trimmed.startsWith('*') ||
    trimmed.startsWith('--')
  );
}

function isPlaceholder(value) {
  return /^(?:process\.env|\$|{{|<|your|example|changeme|change-me|placeholder|dummy|test|redacted|none|null|undefined|xxx)/i.test(
    value,
  ) || new Set(value).size <= 2;
}

function secretCandidate(line) {
  const assignment = line.match(SECRET_ASSIGNMENT);
  if (assignment && !isPlaceholder(assignment[1])) {
    return 'secret-like assignment (value redacted)';
  }
  if (SECRET_TOKEN_PATTERNS.some((pattern) => pattern.test(line))) {
    return 'secret token pattern (value redacted)';
  }
  return null;
}

function authzCandidates(file, lines, findings) {
  const route = /\b(?:router|app)\.(?:get|post|put|patch|delete)\s*\(/;
  const handler = /\b(?:export\s+)?(?:async\s+)?function\s+\w+\s*\(\s*req\b/;
  for (let index = 0; index < lines.length; index += 1) {
    if (!route.test(lines[index]) && !handler.test(lines[index])) continue;
    let depth = 0;
    let started = false;
    const block = [];
    for (let cursor = index; cursor < lines.length && cursor < index + 120; cursor += 1) {
      const line = lines[cursor];
      block.push(line);
      for (const char of line) {
        if (char === '{') {
          depth += 1;
          started = true;
        } else if (char === '}') {
          depth -= 1;
        }
      }
      if (started && depth <= 0) break;
    }
    const body = block.join('\n');
    const readsResource =
      /\b(?:findById|findOne|findUnique|findFirst|findByPk|db\.(?:query|exec)|\.where\s*\(|\.get\s*\()/.test(
        body,
      );
    const usesRequestId = /req\.params\b/.test(body);
    const hasAuthz =
      /\b(?:authorize|authorization|permission|policy|can\(|owner|userId|tenantId|req\.user|session\.user|currentUser|role)\b/i.test(
        body,
      );
    if (readsResource && usesRequestId && !hasAuthz) {
      findings.push({
        rule: 'authz-candidate',
        severity: 'high',
        confidence: 'low',
        file,
        line: index + 1,
        message: 'handler reads a resource id without an obvious authorization check',
        scenario: 'Confirm the caller owns the resource; deny by default.',
        evidence: lines[index].trim().slice(0, 180),
      });
    }
    index = Math.max(index, Math.min(lines.length - 1, index + block.length - 1));
  }
}

function stateChangeCandidates(file, lines, findings) {
  const route = /\b(?:router|app)\.(?:get|post|put|patch|delete)\s*\(/;
  const handler = /\b(?:export\s+)?(?:async\s+)?function\s+\w+\s*\(\s*req\b/;
  for (let index = 0; index < lines.length; index += 1) {
    if (!route.test(lines[index]) && !handler.test(lines[index])) continue;
    let depth = 0;
    let started = false;
    const block = [];
    for (let cursor = index; cursor < lines.length && cursor < index + 120; cursor += 1) {
      const line = lines[cursor];
      block.push(line);
      for (const char of line) {
        if (char === '{') {
          depth += 1;
          started = true;
        } else if (char === '}') {
          depth -= 1;
        }
      }
      if (started && depth <= 0) break;
    }
    const body = block.join('\n');
    const mutates =
      /\b(?:UPDATE|DELETE|INSERT|REPLACE)\b/i.test(body) || /\bdb\.exec\s*\(/i.test(body);
    const readsRequest = /req\.(?:query|params|body)/.test(body);
    const hasControl =
      /\b(?:csrf|xsrf|transaction|idempot|BEGIN|COMMIT)\b/i.test(body);
    if (mutates && readsRequest && !hasControl) {
      findings.push({
        rule: 'state-change-candidate',
        severity: 'high',
        confidence: 'low',
        file,
        line: index + 1,
        message: 'state-changing handler reads request input without an obvious CSRF or idempotency control',
        scenario: 'Confirm the HTTP method, CSRF protection, ownership, and idempotency.',
        evidence: lines[index].trim().slice(0, 180),
      });
    }
    index = Math.max(index, Math.min(lines.length - 1, index + block.length - 1));
  }
}

function nosqlCandidates(file, text, findings) {
  const pattern =
    /(?:findOne|findMany|find|updateOne|updateMany|deleteOne|deleteMany|aggregate)\s*\([\s\S]{0,600}?req\.(?:body|query)/g;
  for (const match of text.matchAll(pattern)) {
    if (/\b(?:typeof|Array\.isArray|String\(|Number\(|allowlist|sanitize|isString|isNumber)\b/.test(match[0])) {
      continue;
    }
    const index = match.index ?? 0;
    findings.push({
      rule: 'nosql-candidate',
      severity: 'high',
      confidence: 'low',
      file,
      line: text.slice(0, index).split('\n').length,
      message: 'document-store query built directly from request input',
      scenario:
        'A JSON object can inject operators such as $ne or $gt; validate scalar types or use an allowlist.',
      evidence: match[0].split('\n')[0].trim().slice(0, 180),
    });
  }
}

function xssCandidates(file, text, findings) {
  const lines = text.split('\n');
  const safe = /\b(?:escapeHtml|encodeHtml|encodeURIComponent|textContent|sanitizeHtml|DOMPurify)\b/;
  for (const [index, line] of lines.entries()) {
    if (isComment(line) || safe.test(line)) continue;
    const hasInput = /\b(?:req\.(?:query|body|params)|comment|user\.|input|value|url|bio|name|html)\b/.test(
      line,
    );
    if (!hasInput) continue;
    if (
      /\b(?:innerHTML|outerHTML)\s*=|dangerouslySetInnerHTML\s*=\s*\{\{|document\.write\s*\(/.test(line) ||
      /return\s+`[^`]*<[^>]+>[^`]*\$\{/.test(line) ||
      /(?:res\.(?:send|write)|response\.(?:send|write))\s*\([^)]*<[^>]+>[^)]*\$\{/.test(line)
    ) {
      findings.push({
        rule: 'xss-candidate',
        severity: 'high',
        confidence: 'low',
        file,
        line: index + 1,
        message: 'request or model data reaches an HTML sink without visible encoding',
        scenario:
          'A value such as <img src=x onerror=...> executes script; encode for the output context.',
        evidence: line.trim().slice(0, 180),
      });
    }
  }

  for (const [index, line] of lines.entries()) {
    if (isComment(line) || safe.test(line)) continue;
    if (
      /\.replace\s*\(\s*\/[^/]*(?:script|onerror|onload|javascript)[^/]*\/[a-z]*\s*,/i.test(line)
    ) {
      findings.push({
        rule: 'xss-blacklist',
        severity: 'high',
        confidence: 'medium',
        file,
        line: index + 1,
        message: 'HTML sanitization uses a blacklist pattern',
        scenario:
          'Blacklists miss event handlers and alternate tags; use context-aware encoding or a maintained sanitizer.',
        evidence: line.trim().slice(0, 180),
      });
    }
  }
}

export function scanText(file, text) {
  const findings = [];
  const lines = text.split('\n');
  for (const [index, line] of lines.entries()) {
    if (isComment(line)) continue;
    for (const rule of RULES) {
      if (!rule.pattern.test(line)) continue;
      findings.push({
        rule: rule.id,
        severity: rule.severity,
        confidence: rule.confidence,
        file,
        line: index + 1,
        message: rule.message,
        scenario: rule.scenario,
        evidence: line.trim().replace(/\s+/g, ' ').slice(0, 180),
      });
    }
    const secret = secretCandidate(line);
    if (secret) {
      findings.push({
        rule: 'hardcoded-secret',
        severity: 'high',
        confidence: 'medium',
        file,
        line: index + 1,
        message: secret,
        scenario: 'Secrets in source or history leak through bundles, logs, and PRs.',
        evidence: '<redacted>',
      });
    }
  }
  authzCandidates(file, lines, findings);
  stateChangeCandidates(file, lines, findings);
  nosqlCandidates(file, text, findings);
  xssCandidates(file, text, findings);
  return findings;
}

async function walk(dir, files, ignore) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (DOT_DIRECTORIES.has(entry.name) || ignore.has(entry.name)) continue;
      await walk(path.join(dir, entry.name), files, ignore);
      continue;
    }
    if (!entry.isFile()) continue;
    if (LOCKFILES.has(entry.name)) continue;
    const extension = path.extname(entry.name).toLowerCase();
    const dotEnv = entry.name === '.env' || entry.name.startsWith('.env.');
    if (!EXTENSIONS.has(extension) && !dotEnv) continue;
    files.push(path.join(dir, entry.name));
  }
}

export async function scan(inputs, { ignore = [] } = {}) {
  const ignoreSet = new Set([...DEFAULT_IGNORE, ...ignore]);
  const files = [];
  for (const input of inputs) {
    const abs = path.resolve(input);
    let info;
    try {
      info = await stat(abs);
    } catch (error) {
      throw new Error(`cannot read ${input}: ${error.message}`);
    }
    if (info.isDirectory()) await walk(abs, files, ignoreSet);
    else if (info.isFile()) files.push(abs);
  }
  const unique = [...new Set(files)].sort();
  const candidates = [];
  for (const file of unique) {
    const text = await readFile(file, 'utf8');
    if (text.length > 2_000_000) continue;
    candidates.push(...scanText(file, text));
  }
  const summary = candidates.reduce(
    (acc, item) => {
      acc[item.severity] = (acc[item.severity] ?? 0) + 1;
      return acc;
    },
    { high: 0, medium: 0, low: 0 },
  );
  return { filesScanned: unique.length, candidates, summary };
}

export function meetsThreshold(severity, threshold) {
  if (threshold === 'none') return false;
  const order = { low: 3, medium: 2, high: 1 };
  return (order[severity] ?? 99) <= (order[threshold] ?? 99);
}

function main(argv) {
  let parsed;
  try {
    parsed = parseArgs({
      args: argv,
      options: {
        json: { type: 'boolean', default: false },
        'fail-on': { type: 'string', default: 'none' },
        exclude: { type: 'string', multiple: true },
        help: { type: 'boolean', default: false },
      },
      allowPositionals: true,
      strict: true,
    });
  } catch (error) {
    process.stderr.write(`security-audit: ${error.message}\n`);
    return 1;
  }
  if (parsed.values.help) {
    process.stdout.write(
      'Usage: security-audit.mjs [path...] [--json] [--fail-on none|low|medium|high] [--exclude dir]\n',
    );
    return 0;
  }
  const threshold = parsed.values['fail-on'];
  if (!['none', 'low', 'medium', 'high'].includes(threshold)) {
    process.stderr.write('security-audit: --fail-on must be none, low, medium, or high\n');
    return 1;
  }
  const inputs = parsed.positionals.length > 0 ? parsed.positionals : ['.'];
  return scan(inputs, { ignore: parsed.values.exclude ?? [] }).then((result) => {
    if (parsed.values.json) {
      process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
    } else {
      process.stdout.write('security-audit (candidates require confirmation)\n');
      for (const item of result.candidates) {
        process.stdout.write(
          `${item.severity.toUpperCase()} [${item.rule}] ${item.file}:${item.line} (confidence ${item.confidence})\n`,
        );
        process.stdout.write(`  ${item.message}\n`);
        process.stdout.write(`  scenario: ${item.scenario}\n`);
        process.stdout.write(`  evidence: ${item.evidence}\n`);
      }
      process.stdout.write(`files: ${result.filesScanned}\n`);
      process.stdout.write(
        `candidates: ${result.candidates.length} (high: ${result.summary.high}, medium: ${result.summary.medium}, low: ${result.summary.low})\n`,
      );
      process.stdout.write(
        result.candidates.length === 0
          ? 'verdict: CLEAN (no candidate rules matched)\n'
          : 'verdict: CANDIDATES (confirm each with a scenario)\n',
      );
    }
    const failed = result.candidates.some((item) => meetsThreshold(item.severity, threshold));
    return failed ? 1 : 0;
  });
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  Promise.resolve(main(process.argv.slice(2))).then(
    (code) => {
      process.exitCode = code;
    },
    (error) => {
      process.stderr.write(`security-audit: ${error.message}\n`);
      process.exitCode = 1;
    },
  );
}
