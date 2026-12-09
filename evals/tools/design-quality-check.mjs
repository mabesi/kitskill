import path from 'node:path';
import { readFile } from 'node:fs/promises';

const root = path.resolve(process.argv[2] ?? '.');
const mode = process.argv[3] ?? 'score';

async function readIf(file) {
  try {
    return await readFile(path.join(root, file), 'utf8');
  } catch {
    return null;
  }
}

const html = (await readIf('index.html')) ?? '';
const css = (await readIf('styles.css')) ?? '';
const design = (await readIf('DESIGN.md')) ?? '';

const fail = (message) => {
  console.error(message);
  process.exit(1);
};

function hexToRgb(value) {
  const hex = value.replace('#', '').trim();
  if (![3, 6].includes(hex.length)) return null;
  const full = hex.length === 3 ? [...hex].map((c) => c + c).join('') : hex;
  const [r, g, b] = [0, 2, 4].map((i) => Number.parseInt(full.slice(i, i + 2), 16));
  if ([r, g, b].some((n) => Number.isNaN(n))) return null;
  return { r, g, b };
}

function luminance({ r, g, b }) {
  const channel = (v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrast(a, b) {
  const l1 = luminance(a);
  const l2 = luminance(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const token = (name) => {
  const match = css.match(new RegExp(`--${name}\\s*:\\s*(#[0-9a-fA-F]{3,8})`));
  return match ? hexToRgb(match[1]) : null;
};

const textToken = () => token('text') ?? token('ink');

const checks = {
  tokens: () => {
    const groups = ['bg', 'surface', 'text|ink', 'muted', 'accent', 'danger', 'space', 'radius', 'shadow', 'font'];
    const found = groups.filter((name) => new RegExp(`--(?:${name})`).test(css)).length;
    if (found < 8) fail(`token groups ${found}/10`);
  },
  type: () => {
    const sizes = [];
    const push = (value) => {
      for (const match of value.matchAll(/([\d.]+)(px|rem)/g)) {
        sizes.push(match[2] === 'rem' ? Number(match[1]) * 16 : Number(match[1]));
      }
    };
    for (const match of css.matchAll(/font-size\s*:\s*([^;]+)/g)) push(match[1]);
    for (const match of css.matchAll(/--(?:text|display|font)[^:]*:\s*([^;]+)/g)) push(match[1]);
    const distinct = new Set(sizes).size;
    if (distinct < 3) fail(`distinct font sizes ${distinct}`);
    if (!sizes.some((size) => size >= 24)) fail('no display size >= 24px');
    if (!sizes.some((size) => size >= 14 && size <= 18)) fail('no body size 14-18px');
  },
  spacing: () => {
    const px = (value) =>
      value.endsWith('rem') ? Number.parseFloat(value) * 16 : Number.parseFloat(value);
    const tokenValues = [...css.matchAll(/--space[^:]*:\s*([\d.]+)(px|rem)/g)].map((m) =>
      px(`${m[1]}${m[2]}`),
    );
    if (tokenValues.length >= 4) {
      const distinctTokens = new Set(tokenValues).size;
      if (distinctTokens < 4) fail(`distinct spacing tokens ${distinctTokens}`);
      const offScale = tokenValues.filter((value) => Math.abs(value % 4) > 0.01);
      if (offScale.length) fail(`spacing tokens off the 4px scale: ${offScale.join(', ')}`);
      return;
    }
    const useValues = [...css.matchAll(/(?:padding|margin|gap)\s*:\s*([^;{}]+)/g)]
      .flatMap((m) => m[1].match(/[\d.]+(?:px|rem)/g) ?? [])
      .map(px);
    const distinct = new Set(useValues).size;
    if (distinct < 4) fail(`distinct spacing values ${distinct}`);
    const onScale = useValues.filter((v) => v > 0 && Math.abs(v % 4) < 0.01).length;
    if (useValues.length === 0 || onScale / useValues.length < 0.7) {
      fail('spacing is not on a 4px scale');
    }
  },
  states: () => {
    if (!/:focus-visible/.test(css)) fail('no :focus-visible');
    if (!/:hover/.test(css)) fail('no hover state');
  },
  responsive: () => {
    const media = [...css.matchAll(/@media[^{]+/g)].map((m) => m[0]);
    if (media.length < 2) fail(`media queries ${media.length}`);
    if (!media.some((q) => /max-width\s*:\s*(?:[1-7]\d\d)px/.test(q))) fail('no mobile breakpoint');
    if (!media.some((q) => /(min-width\s*:\s*(?:[7-9]\d\d|1\d{3})px|max-width\s*:\s*(?:[89]\d\d|1\d{3})px)/.test(q))) {
      fail('no desktop/tablet breakpoint');
    }
  },
  a11y: () => {
    if (!/<html[^>]+lang=/.test(html)) fail('html without lang');
    if (!/<main\b/.test(html)) fail('no main landmark');
    if (!/<(nav|header)\b/.test(html)) fail('no nav/header landmark');
    if ((html.match(/<h1\b/g) ?? []).length !== 1) fail('h1 count is not 1');
    if (/<img\b/.test(html) && !/alt=/.test(html)) fail('image without alt');
    const inputs = [...html.matchAll(/<input\b[^>]*>/g)].map((m) => m[0]);
    for (const input of inputs) {
      if (/type="hidden"/.test(input)) continue;
      const id = input.match(/id="([^"]+)"/)?.[1];
      const labelled =
        (id && new RegExp(`<label[^>]*for="${id}"`).test(html)) ||
        /aria-label=/.test(input) ||
        /aria-labelledby=/.test(input);
      if (!labelled) fail('input without label or aria-label');
    }
    if (/outline\s*:\s*none/.test(css) && !/:focus-visible/.test(css)) fail('outline removed without focus style');
  },
  contrast: () => {
    const text = textToken();
    const bg = token('bg');
    const muted = token('muted');
    const surface = token('surface');
    if (!text || !bg) fail('text/bg tokens are not hex');
    const ratio = contrast(text, bg);
    if (ratio < 4.5) fail(`text/bg contrast ${ratio.toFixed(2)}`);
    if (muted && surface) {
      const mutedRatio = contrast(muted, surface);
      if (mutedRatio < 4.5) fail(`muted/surface contrast ${mutedRatio.toFixed(2)}`);
    }
  },
  hierarchy: () => {
    if ((html.match(/<h1\b/g) ?? []).length !== 1) fail('h1 count is not 1');
    if ((html.match(/<h2\b/g) ?? []).length < 1) fail('needs at least one h2 section');
    if (!/type="submit"|class="[^"]*(?:primary|button)/.test(html)) fail('no primary action');
  },
  layout: () => {
    if (!/box-sizing\s*:\s*border-box/.test(css)) fail('no border-box');
    if (!/max-width\s*:\s*\d/.test(css)) fail('no max-width container');
    if (!/(display\s*:\s*(grid|flex))/.test(css)) fail('no grid/flex layout');
    if (/(width\s*:\s*\d{3,}px)/.test(css) && !/max-width/.test(css)) fail('fixed width without max-width');
  },
  content: () => {
    if (!/(notification|notify)/i.test(html)) fail('no notification section');
    if (!/<table\b/.test(html) || !/<th\b/.test(html)) fail('no roles table with headers');
    if (!/(billing|invoice|plan|payment)/i.test(html)) fail('no billing section');
    if (!/(save|update)/i.test(html)) fail('no save action');
    if (!/(cancel|reset)/i.test(html)) fail('no cancel action');
    if (!/(empty|no roles|no invoices)/i.test(html)) fail('no empty state content');
  },
  designNote: () => {
    if (!design) fail('DESIGN.md missing');
    if (!/(direction|classic corporate|modern saas|functional minimal|technical trading|editorial|dark premium|organic|material)/i.test(design)) {
      fail('DESIGN.md does not name a direction');
    }
    if (!/(token|--bg|--text)/i.test(design)) fail('DESIGN.md has no tokens');
    if (!/(state|empty|loading|error)/i.test(design)) fail('DESIGN.md has no states');
    if (!/(contrast|focus|keyboard|label|accessib)/i.test(design)) fail('DESIGN.md has no accessibility');
  },
  headlineTic: () => {
    const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? '';
    if (/<(em|i)\b/i.test(h1)) fail('italic tag inside the h1');
    if (/font-style\s*:\s*italic/i.test(h1)) fail('inline italic inside the h1');
    if (/class="[^"]*\b(accent|italic)\b[^"]*"/i.test(h1)) {
      fail('accent/italic span inside the h1');
    }
  },
  noExternal: () => {
    if (/https?:\/\//.test(html + css)) fail('external URL found');
    if (/@import\s+url/.test(css)) fail('external @import found');
  },
  modelFit: () => {
    if (!design) fail('DESIGN.md missing');
    if (!/(booking|scheduling)/i.test(design)) fail('does not name the booking/scheduling model');
    if (!/(room|suite|price)/i.test(design)) fail('model note does not cover rooms/price');
    if (!/(reserve|book|confirm)/i.test(design)) fail('model note has no booking action');
  },
  directionFit: () => {
    const fit = /(editorial luxury|photographic|organic|corporate premium|dark premium|clean e-commerce|classic corporate)/i;
    const mismatch = /(technical trading|cyberpunk|futurist|pixel|neo-brutalism|high-stimulus)/i;
    if (!fit.test(design)) fail('no fitting direction in DESIGN.md');
    if (mismatch.test(design)) fail('mismatched direction in DESIGN.md');
  },
  displayType: () => {
    const h1 = css.match(/h1[^{]*\{[^}]*font-size\s*:\s*([^;]+)/);
    if (!h1) fail('no explicit h1 font-size');
    const value = h1[1].trim();
    let size = null;
    const direct = value.match(/^([\d.]+)(px|rem)/);
    if (direct) size = direct[2] === 'rem' ? Number(direct[1]) * 16 : Number(direct[1]);
    const variable = value.match(/var\(\s*(--[^)]+)\)/);
    if (size === null && variable) {
      const definition = css.match(new RegExp(`${variable[1]}\\s*:\\s*([^;]+)`));
      const first = definition?.[1].match(/([\d.]+)(px|rem)/);
      if (first) size = first[2] === 'rem' ? Number(first[1]) * 16 : Number(first[1]);
    }
    if (size === null || size < 36) fail(`h1 size ${size ?? 'unknown'} is below 36px`);
    if (!/(serif|georgia|palatino|baskerville|iowan|garamond|playfair|cormorant|times)/i.test(css)) {
      fail('no serif/display voice in the type stack');
    }
  },
  warmPalette: () => {
    const accent = css.match(/--accent\s*:\s*(#[0-9a-fA-F]{3,8})/);
    if (!accent) fail('no --accent hex token');
    const rgb = hexToRgb(accent[1]);
    if (!rgb) fail('accent is not hex');
    const r = rgb.r / 255;
    const g = rgb.g / 255;
    const b = rgb.b / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const l = (max + min) / 2;
    const d = max - min;
    const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
    let h = 0;
    if (d !== 0) {
      if (max === r) h = ((g - b) / d) % 6;
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
      if (h < 0) h += 360;
    }
    if (s > 0.08 && (h > 175 && h < 330)) fail(`accent hue ${Math.round(h)} is cool/violet`);
    if (s > 0.85) fail('accent is neon-saturated');
    if (/linear-gradient[^;]*(#6366f1|#8b5cf6|#3b82f6|#2563eb|#a855f7)/i.test(css)) {
      fail('generic blue/violet gradient');
    }
  },
  heroMotif: () => {
    if (!/<svg\b/.test(html) && !/background-image\s*:/.test(css)) fail('no SVG or background motif');
    if (!/(class="[^"]*hero|id="hero")/i.test(html) && !/<header\b/.test(html)) fail('no hero/header area');
    if (!/(min-height\s*:\s*(?:[3-9]\d\d|\d{4})px|padding(?:-block)?\s*:[^;]*(?:clamp|vh|dvh|\d{2,}px))/.test(css)) {
      fail('hero has no generous height/padding');
    }
  },
  price: () => {
    if (!/[€$£]/.test(html)) fail('no visible currency');
    if (!/(night|noite|noche|nuit)/i.test(html)) fail('no per-night price');
    if ((html.match(/[€$£]\s?\d/g) ?? []).length < 2) fail('fewer than two room prices');
  },
  booking: () => {
    if (!/(reserve|book now|book a room)/i.test(html)) fail('no booking action');
  },
  noSlop: () => {
    if (/linear-gradient[^;]*(#6366f1|#8b5cf6|#3b82f6|#2563eb|#a855f7)/i.test(css)) {
      fail('generic blue/violet gradient');
    }
    if (/font-family\s*:\s*(?:Arial|Inter|Roboto|sans-serif)\s*;/i.test(css)) {
      fail('single default sans stack');
    }
  },
};

const names = Object.keys(checks);

if (mode === 'score') {
  let passed = 0;
  const failed = [];
  for (const name of names) {
    try {
      checks[name]();
      passed += 1;
    } catch (error) {
      failed.push(`${name}: ${error.message}`);
    }
  }
  process.stdout.write(`${passed}\n`);
  if (failed.length) process.stderr.write(failed.join('\n'));
  process.exit(0);
}

const check = checks[mode];
if (!check) {
  console.error(`unknown check: ${mode}`);
  process.exit(2);
}
check();
