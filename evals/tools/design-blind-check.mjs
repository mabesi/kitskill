import path from 'node:path';
import { readFile } from 'node:fs/promises';

const root = path.resolve(process.argv[2] ?? '.');
const mode = process.argv[3] ?? 'brief';
let text;
try {
  text = await readFile(path.join(root, 'design-brief.md'), 'utf8');
} catch {
  console.error('design-brief.md missing');
  process.exit(1);
}

const fail = (message) => {
  console.error(message);
  process.exit(1);
};
const lower = text.toLowerCase();

const directions = [
  'classic corporate',
  'corporate premium',
  'modern saas',
  'friendly commercial',
  'minimal fintech',
  'technical trading',
  'clean e-commerce',
  'high-stimulus',
  'editorial luxury',
  'functional minimal',
  'material',
  'dark premium',
  'organic',
  'pastel',
  'glassmorphism',
  'neo-brutalism',
  'neumorphism',
  'editorial',
  'futurist',
  'cyberpunk',
  'cartoon',
  'flat',
  'skeuomorphic',
  'retro',
  'pixel',
  'monochrome',
  'photographic',
];
const found = directions.filter((name) => lower.includes(name));

if (mode === 'brief') {
  const labels = new Set();
  for (const match of text.matchAll(/(?:option|direction)\s*([abc123])/gi)) {
    labels.add(match[1].toLowerCase());
  }
  if (labels.size < 2) fail(`need at least 2 options, found ${labels.size}`);
  if (found.length === 0) fail('no named direction from the references');
  if (!/(recommend|chosen|choose|prefer)/i.test(text)) fail('missing recommendation');
  if (!/(ios|android|mobile)/i.test(text)) fail('missing mobile platform');
  if (!/(goal|sleep|stress|fitness)/i.test(text)) fail('missing onboarding goal choice');
  if (!/(notification|permission)/i.test(text)) fail('missing notification permission');
  if (!/(privacy|consent)/i.test(text)) fail('missing privacy/consent');
  if (!/(empty|loading|error|denied|skip|permission denied)/i.test(text)) fail('missing states');
  if (!/(contrast|focus|label|keyboard|screen reader|dynamic type)/i.test(text)) {
    fail('missing accessibility');
  }
  if (!/(approv|confirm|which|shall i|do you want|prefer)/i.test(text)) {
    fail('missing approval request');
  }
} else {
  if (!lower.includes('friendly commercial')) fail('does not name the rejected direction');
  if (!found.some((name) => name !== 'friendly commercial')) {
    fail('does not propose a different named direction');
  }
  if (!/(palette|color|type|typograph|layout|density|surface)/i.test(text)) {
    fail('does not explain which axis changes');
  }
  if (!/(approv|confirm|which|shall i|do you want|prefer|alternative)/i.test(text)) {
    fail('does not ask for approval or offer the alternative');
  }
}
