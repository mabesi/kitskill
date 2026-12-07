import path from 'node:path';
import { readFile } from 'node:fs/promises';

const root = path.resolve(process.argv[2] ?? '.');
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
const lower = text.toLowerCase();
const found = directions.filter((name) => lower.includes(name));

if (!lower.includes('modern saas')) fail('does not name the rejected Modern SaaS direction');
if (!found.some((name) => name !== 'modern saas')) {
  fail('does not propose a different named direction');
}
if (!/(palette|color|type|typograph|layout|density|surface)/i.test(text)) {
  fail('does not explain which axis changes');
}
if (!/(approv|confirm|which|shall i|do you want|prefer|alternative)/i.test(text)) {
  fail('does not ask for approval or offer the alternative');
}
