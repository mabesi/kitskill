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

const labels = new Set();
for (const match of text.matchAll(/(?:option|direction)\s*([abc123])/gi)) {
  labels.add(match[1].toLowerCase());
}
if (labels.size < 2) fail(`need at least 2 options, found ${labels.size}`);

if (!/(recommend|chosen|choose|prefer)/i.test(text)) fail('missing recommendation');
if (!/(--bg|token|palette)/i.test(text)) fail('missing tokens or palette');
if (!/(empty|loading|error|disabled)/i.test(text)) fail('missing states');
if (!/(contrast|focus|keyboard|label|screen reader)/i.test(text)) fail('missing accessibility');
if (
  !/(classic corporate|corporate premium|modern saas|friendly commercial|minimal fintech|technical trading|clean e-commerce|high-stimulus|editorial|functional minimal|material|dark premium|organic|pastel|3d|claymorphism|cartoon|flat|skeuomorphic|retro|pixel|glassmorphism|neo-brutalism|brutalism|monochrome|photographic|futurist|cyberpunk|neumorphism)/i.test(
    text,
  )
) {
  fail('missing a named direction from the references');
}
if (!/(approv|confirm|which|shall i|do you want|prefer)/i.test(text)) {
  fail('missing an approval request');
}
