#!/usr/bin/env node
import { existsSync } from 'node:fs';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const CUSTOM = path.join(ROOT, 'evals/custom');
const GALLERY = path.join(ROOT, 'review-design-gallery');

const entries = [];
if (existsSync(CUSTOM)) {
  for (const entry of await readdir(CUSTOM, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const promptPath = path.join(CUSTOM, entry.name, 'prompt.md');
    if (!existsSync(promptPath)) continue;
    const target = path.join(GALLERY, entry.name, 'index.html');
    if (!existsSync(target)) continue;
    const first = (await readFile(promptPath, 'utf8')).split('\n')[0].trim();
    entries.push({ id: entry.name, title: first, href: `${entry.name}/index.html`, home: entry.name.startsWith('home-') && !entry.name.startsWith('home-web-') && !entry.name.startsWith('mobile-'), web: entry.name.startsWith('home-web-'), mobile: entry.name.startsWith('mobile-') });
  }
}
const v21Dir = path.join(GALLERY, 'v21-home');
if (existsSync(v21Dir)) {
  for (const entry of await readdir(v21Dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const target = path.join(v21Dir, entry.name, 'index.html');
    if (!existsSync(target)) continue;
    const promptPath = path.join(CUSTOM, entry.name, 'prompt.md');
    const first = existsSync(promptPath)
      ? (await readFile(promptPath, 'utf8')).split('\n')[0].trim()
      : entry.name;
    entries.push({ id: entry.name, title: first, href: `v21-home/${entry.name}/index.html`, home: false, v21: true });
  }
}
const casa = path.join(GALLERY, 'casa-serra', 'index.html');
if (existsSync(casa)) entries.unshift({ id: 'casa-serra', title: 'Casa Serra — hotel boutique', href: 'casa-serra/index.html', home: false });

const render = (list) => list
  .map(
    (entry, index) => `
    <a class="card" href="${entry.href}">
      <span class="num">${String(index + 1).padStart(2, '0')}</span>
      <strong>${entry.title}</strong>
      <span class="go">Abrir galeria →</span>
    </a>`,
  )
  .join('\n');
const mobile = entries.filter((entry) => entry.mobile);
const web = entries.filter((entry) => entry.web);
const homes = entries.filter((entry) => entry.home);
const v21 = entries.filter((entry) => entry.v21);
const prototypes = entries.filter((entry) => !entry.home && !entry.v21 && !entry.web && !entry.mobile);

await writeFile(
  path.join(GALLERY, 'index.html'),
  `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Revisão de design — galerias</title>
  <style>
    :root { --bg:#f7f4ee; --surface:#fff; --ink:#1d2420; --muted:#5b655e; --line:#d9d2c5; --accent:#2f5d46; }
    * { box-sizing: border-box; }
    body { margin:0; padding:40px 20px 80px; background:var(--bg); color:var(--ink); font:16px/1.55 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif; }
    main { max-width:900px; margin:0 auto; }
    h1 { font:600 clamp(2rem,4vw,2.8rem)/1.1 Georgia,"Times New Roman",serif; margin:0 0 12px; }
    h2 { font:600 1.35rem/1.2 Georgia,"Times New Roman",serif; margin:32px 0 6px; }
    p { margin:0 0 12px; max-width:72ch; }
    .muted { color:var(--muted); }
    .cards { display:grid; gap:14px; margin-top:24px; }
    .card { display:grid; grid-template-columns:44px 1fr auto; gap:14px; align-items:center; padding:18px 20px; background:var(--surface); border:1px solid var(--line); border-radius:14px; text-decoration:none; color:inherit; box-shadow:0 12px 30px -24px rgb(29 36 32 / .5); }
    .card:hover, .card:focus-visible { border-color:var(--accent); outline:2px solid var(--accent); outline-offset:2px; }
    .num { display:inline-flex; align-items:center; justify-content:center; width:36px; height:36px; border-radius:50%; background:var(--accent); color:#fff; font-weight:700; }
    .go { color:var(--accent); white-space:nowrap; }
    @media (max-width:560px) { .card { grid-template-columns:36px 1fr; } .go { grid-column:2; } }
    @media (prefers-reduced-motion: reduce) { * { scroll-behavior:auto !important; } }
  </style>
</head>
<body>
  <main>
    <h1>Revisão de design — galerias</h1>
    <p>Cada galeria compara quatro páginas construídas a partir do mesmo prompt, sem rótulo de pacote e em ordem aleatória.</p>
    <p class="muted">Abra um prompt, dê notas de 1 a 5 para adequação, diferenciação, agradabilidade e exclusividade, ranqueie e exporte o JSON. Ao final, use “Revelar pacotes”.</p>
    <h2>Teste mobile — OCR scanner</h2>
    <p class="muted">Uma tela mobile 390×844; o kit usa o pool de scanner.</p>
    <div class="cards">${render(mobile) || '<p class="muted">Nenhum teste mobile encontrado.</p>'}</div>

    <h2>Homes v2.3 (web) — avaliar agora</h2>
    <p class="muted">Gás, banco e luxo, uma tela desktop, com o sampler e o gate semântico.</p>
    <div class="cards">${render(web) || '<p class="muted">Nenhuma home v2.3 encontrada.</p>'}</div>

    <h2>Homes v2.2 — rodada anterior</h2>
    <p class="muted">Uma tela por sistema, para ver o modelo e a função principal.</p>
    <div class="cards">${render(homes) || '<p class="muted">Nenhuma home encontrada.</p>'}</div>

    <h2>Homes v2.1 — rodada anterior</h2>
    <p class="muted">Homes sem o sampler de matriz, mantidas para comparação.</p>
    <div class="cards">${render(v21) || '<p class="muted">Nenhuma home v2.1 encontrada.</p>'}</div>

    <h2>Protótipos v1 — rodada anterior</h2>
    <p class="muted">Páginas completas da versão anterior, mantidas para comparação.</p>
    <div class="cards">${render(prototypes) || '<p class="muted">Nenhum protótipo encontrado.</p>'}</div>
  </main>
</body>
</html>
`,
  'utf8',
);

console.log(`index with ${entries.length} galleries`);
