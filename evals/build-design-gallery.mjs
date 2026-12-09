#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const OUT = path.join(ROOT, process.env.GALLERY_OUT ?? 'review-design-gallery');
const TITLE = process.env.GALLERY_TITLE ?? 'Casa Serra — revisão de design';
const GALLERY_ID = process.env.GALLERY_ID ?? path.basename(OUT);
const PROMPT_FILE = process.env.GALLERY_PROMPT_FILE;
const chrome = process.env.CHROME_BIN ?? 'google-chrome';

const options = [
  {
    id: 'baseline',
    name: 'baseline (DeepSeek, sem skill)',
    dir: process.env.GALLERY_BASELINE,
  },
  {
    id: 'kit',
    name: 'kitskill (ks-design, motivo)',
    dir: process.env.GALLERY_KIT,
  },
  {
    id: 'impeccable',
    name: 'Impeccable 4.10.0',
    dir: process.env.GALLERY_IMPECCABLE,
  },
  {
    id: 'uipro',
    name: 'UI/UX Pro Max',
    dir: process.env.GALLERY_UIPRO,
  },
].filter((option) => option.dir);

if (options.length < 2) {
  console.error('set GALLERY_BASELINE and GALLERY_KIT (and optionally the competitors)');
  process.exit(2);
}

const seed = process.env.GALLERY_SEED ?? TITLE;
const order = [...options].sort((a, b) => {
  const ha = createHash('sha256').update(`${seed}:${a.id}`).digest('hex');
  const hb = createHash('sha256').update(`${seed}:${b.id}`).digest('hex');
  return ha.localeCompare(hb);
});
const labels = 'ABCDEFGH'.split('');
order.forEach((option, index) => {
  option.label = labels[index];
});

await rm(OUT, { recursive: true, force: true });
await mkdir(path.join(OUT, 'images'), { recursive: true });

async function shot(dir, out, size) {
  execFileSync(
    chrome,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--hide-scrollbars',
      `--window-size=${size}`,
      '--virtual-time-budget=3000',
      `--screenshot=${out}`,
      `file://${path.join(dir, 'index.html')}`,
    ],
    { timeout: 60_000, stdio: 'ignore' },
  );
}

const desktopOnly = process.env.GALLERY_DESKTOP_ONLY === '1';
const mobileOnly = process.env.GALLERY_MOBILE_ONLY === '1';
const rendered = [];
for (const option of order) {
  const desktop = path.join(OUT, 'images', `${option.label}-desktop.png`);
  const mobile = path.join(OUT, 'images', `${option.label}-mobile.png`);
  try {
    await readFile(path.join(option.dir, 'index.html'));
    if (!mobileOnly) await shot(option.dir, desktop, '1280,900');
    if (!desktopOnly) await shot(option.dir, mobile, '390,844');
    rendered.push({
      ...option,
      desktop: mobileOnly ? null : `images/${option.label}-desktop.png`,
      mobile: desktopOnly ? null : `images/${option.label}-mobile.png`,
    });
  } catch (error) {
    rendered.push({ ...option, missing: true, reason: error.message });
  }
}

const promptText = PROMPT_FILE
  ? (await readFile(PROMPT_FILE, 'utf8')).trim()
  : 'Hotel boutique de nove quartos na Serra da Mantiqueira. Reservas diretas, sem intermediários. Hóspedes buscam uma estadia calma, quente e premium; não são técnicos. A página deve funcionar em desktop e mobile, atender WCAG AA, e não carregar imagens, fontes ou frameworks externos.';
const data = {
  id: GALLERY_ID,
  brief: {
    product: TITLE,
    text: promptText,
    task: '',
  },
  note: 'Todas as opções tiveram o mesmo limite de 30 minutos; algumas podem ter chegado ao limite.',
  criteria: [
    ['fit', 'Adequação ao projeto', 'Parece a solução certa para este produto, este público e esta tarefa?'],
    ['distinctive', 'Diferenciação', 'Tem uma identidade própria ou parece um template genérico?'],
    ['pleasant', 'Agradabilidade', 'Dá vontade de usar, explorar e concluir a ação principal?'],
    ['exclusive', 'Exclusividade', 'Parece um produto único, que não poderia ser outro?'],
  ],
  options: rendered.map((option) => ({
    label: option.label,
    desktop: option.desktop ?? null,
    mobile: option.mobile ?? null,
    missing: option.missing ?? false,
  })),
};

await writeFile(
  path.join(OUT, 'gallery-data.js'),
  `window.GALLERY_DATA = ${JSON.stringify(data, null, 2)};\n`,
  'utf8',
);
await writeFile(
  path.join(OUT, 'gallery-key.js'),
  `window.GALLERY_KEY = ${JSON.stringify(
    rendered.map((option) => ({ label: option.label, name: option.name })),
    null,
    2,
  )};\n`,
  'utf8',
);

await writeFile(
  path.join(OUT, 'styles.css'),
  `:root {
  --bg: #f7f4ee;
  --surface: #ffffff;
  --ink: #1d2420;
  --muted: #5b655e;
  --line: #d9d2c5;
  --accent: #2f5d46;
  --warn: #8a4b2a;
  --radius: 14px;
  --shadow: 0 12px 30px -22px rgb(29 36 32 / 0.5);
}
* { box-sizing: border-box; }
body {
  margin: 0;
  padding: 32px 20px 80px;
  background: var(--bg);
  color: var(--ink);
  font: 16px/1.55 ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
}
header, main { max-width: 1180px; margin: 0 auto; }
header { margin-bottom: 28px; }
h1 { font: 600 clamp(2rem, 4vw, 2.8rem)/1.1 Georgia, "Times New Roman", serif; margin: 0 0 12px; }
h2 { font: 600 1.35rem/1.2 Georgia, "Times New Roman", serif; margin: 36px 0 12px; }
p { margin: 0 0 12px; max-width: 78ch; }
.brief { background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius); padding: 20px 22px; box-shadow: var(--shadow); }
.muted { color: var(--muted); }
.grid { display: grid; gap: 22px; grid-template-columns: repeat(auto-fit, minmax(430px, 1fr)); margin-top: 18px; }
.card { background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius); padding: 18px; box-shadow: var(--shadow); }
.label { display: inline-flex; align-items: center; justify-content: center; width: 36px; height: 36px; border-radius: 50%; background: var(--accent); color: #fff; font-weight: 700; margin-right: 10px; }
.card h3 { display: inline; font-size: 1.1rem; }
.shots { display: grid; grid-template-columns: 1fr 150px; gap: 12px; margin: 14px 0; align-items: start; }
.shots button { padding: 0; border: 1px solid var(--line); border-radius: 10px; background: #fff; cursor: zoom-in; overflow: hidden; }
.shots img { display: block; width: 100%; height: auto; }
.shots.single { grid-template-columns: 1fr; }
.shots.single .mobile { max-width: 320px; width: 100%; justify-self: center; }
.shots .mobile img { aspect-ratio: 390 / 844; object-fit: cover; object-position: top; }
.missing { padding: 16px; border: 1px dashed var(--warn); color: var(--warn); border-radius: 10px; }
fieldset { border: 1px solid var(--line); border-radius: 10px; margin: 14px 0 0; padding: 12px 14px; }
legend { font-weight: 600; padding: 0 6px; }
.criterion { display: grid; grid-template-columns: 1fr auto; gap: 8px 14px; align-items: center; padding: 8px 0; border-top: 1px solid #eee7db; }
.criterion:first-of-type { border-top: 0; }
.criterion p { grid-column: 1 / -1; margin: -4px 0 4px; font-size: 0.88rem; color: var(--muted); }
.scale { display: flex; gap: 4px; }
.scale label { display: inline-flex; align-items: center; justify-content: center; width: 30px; height: 30px; border: 1px solid var(--line); border-radius: 8px; cursor: pointer; font-size: 0.85rem; }
.scale input { position: absolute; opacity: 0; pointer-events: none; }
.scale label:has(input:checked) { background: var(--accent); color: #fff; border-color: var(--accent); }
.scale label:has(input:focus-visible) { outline: 2px solid var(--accent); outline-offset: 2px; }
textarea { width: 100%; min-height: 64px; margin-top: 10px; border: 1px solid var(--line); border-radius: 8px; padding: 8px; font: inherit; }
.rank { margin-top: 22px; }
.rank table { width: 100%; border-collapse: collapse; background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius); overflow: hidden; }
.rank th, .rank td { text-align: left; padding: 10px 12px; border-top: 1px solid var(--line); }
.rank th { background: #efe9dd; }
select { font: inherit; padding: 6px 8px; border: 1px solid var(--line); border-radius: 8px; background: #fff; }
.actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 24px; }
button.action { font: inherit; padding: 10px 16px; border-radius: 10px; border: 1px solid var(--accent); background: var(--accent); color: #fff; cursor: pointer; }
button.action.secondary { background: #fff; color: var(--accent); }
button.action:focus-visible { outline: 3px solid #9bc2ad; outline-offset: 2px; }
#status { margin-left: 4px; color: var(--muted); }
.reveal { margin-top: 28px; background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius); padding: 18px; display: none; }
.reveal.show { display: block; }
dialog { border: 0; padding: 0; max-width: 96vw; max-height: 96vh; background: transparent; }
dialog img { display: block; max-width: 96vw; max-height: 92vh; border-radius: 10px; }
dialog::backdrop { background: rgb(0 0 0 / 0.65); }
@media (max-width: 560px) {
  body { padding: 20px 12px 60px; }
  .shots { grid-template-columns: 1fr 110px; }
  .scale label { width: 34px; height: 34px; }
}
@media (prefers-reduced-motion: reduce) { * { scroll-behavior: auto !important; } }
`,
  'utf8',
);

await writeFile(
  path.join(OUT, 'gallery.js'),
  `const data = window.GALLERY_DATA;
const STORAGE = 'kitskill-design-review-v3-${data.id}';
const state = JSON.parse(localStorage.getItem(STORAGE) ?? 'null') ?? { ratings: {}, comments: {}, rank: {}, finished: false };

const brief = document.querySelector('#brief');
brief.innerHTML = \`
  <p><strong>\${data.brief.product}</strong> — \${data.brief.text}</p>
  <p class="muted">Avalie sem tentar adivinhar qual pacote gerou cada página. As opções estão em ordem aleatória.</p>
\`;

const grid = document.querySelector('#grid');
for (const option of data.options) {
  const card = document.createElement('section');
  card.className = 'card';
  card.innerHTML = \`
    <div><span class="label">\${option.label}</span><h3>Opção \${option.label}</h3></div>
    <div class="shots \${(option.desktop ? 1 : 0) + (option.mobile ? 1 : 0) === 1 ? 'single' : ''}">
      \${option.missing ? '<div class="missing">Sem página gerada no prazo</div>' : ''}
      \${option.desktop ? \`<button type="button" data-full="\${option.desktop}" aria-label="Ampliar desktop da opção \${option.label}"><img src="\${option.desktop}" alt="Página da opção \${option.label} em desktop"></button>\` : ''}
      \${option.mobile ? \`<button type="button" class="mobile" data-full="\${option.mobile}" aria-label="Ampliar mobile da opção \${option.label}"><img src="\${option.mobile}" alt="Página da opção \${option.label} em mobile"></button>\` : ''}
    </div>
    <fieldset>
      <legend>Notas (1 = fraco, 5 = excelente)</legend>
      \${data.criteria.map(([key, title, help]) => \`
        <div class="criterion">
          <strong>\${title}</strong>
          <div class="scale">\${[1,2,3,4,5].map((n) => \`<label>\${n}<input type="radio" name="\${option.label}-\${key}" value="\${n}" \${state.ratings[option.label]?.[key] == n ? 'checked' : ''}></label>\`).join('')}</div>
          <p>\${help}</p>
        </div>\`).join('')}
      <label for="comment-\${option.label}" class="muted">Comentário (opcional)</label>
      <textarea id="comment-\${option.label}" data-comment="\${option.label}" placeholder="O que funcionou ou não funcionou?">\${state.comments[option.label] ?? ''}</textarea>
    </fieldset>
  \`;
  grid.append(card);
}

const rankBody = document.querySelector('#rank-body');
for (const option of data.options) {
  const row = document.createElement('tr');
  row.innerHTML = \`
    <td><strong>Opção \${option.label}</strong></td>
    <td>
      <select data-rank="\${option.label}" aria-label="Posição da opção \${option.label}">
        <option value="">—</option>
        \${data.options.map((_, index) => \`<option value="\${index + 1}" \${state.rank[option.label] == index + 1 ? 'selected' : ''}>\${index + 1}º</option>\`).join('')}
      </select>
    </td>
  \`;
  rankBody.append(row);
}

function persist() {
  localStorage.setItem(STORAGE, JSON.stringify(state));
  const filled = data.options.filter((option) => data.criteria.every(([key]) => state.ratings[option.label]?.[key])).length;
  document.querySelector('#status').textContent = \`\${filled}/\${data.options.length} opções com notas completas\`;
}

grid.addEventListener('change', (event) => {
  const input = event.target;
  if (input.matches('input[type="radio"]')) {
    const [label, key] = input.name.split('-');
    state.ratings[label] ??= {};
    state.ratings[label][key] = Number(input.value);
    persist();
  }
});
grid.addEventListener('input', (event) => {
  const area = event.target.closest('textarea[data-comment]');
  if (!area) return;
  state.comments[area.dataset.comment] = area.value;
  persist();
});
rankBody.addEventListener('change', (event) => {
  const select = event.target.closest('select[data-rank]');
  if (!select) return;
  state.rank[select.dataset.rank] = Number(select.value) || null;
  persist();
});

const dialog = document.querySelector('#lightbox');
document.addEventListener('click', (event) => {
  const button = event.target.closest('[data-full]');
  if (!button) return;
  dialog.querySelector('img').src = button.dataset.full;
  dialog.showModal();
});
dialog.addEventListener('click', () => dialog.close());
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && dialog.open) dialog.close();
});

document.querySelector('#save').addEventListener('click', () => {
  persist();
  document.querySelector('#status').textContent = 'Avaliação salva neste navegador.';
});
document.querySelector('#reset').addEventListener('click', () => {
  if (!confirm('Apagar todas as notas deste navegador?')) return;
  localStorage.removeItem(STORAGE);
  location.reload();
});
document.querySelector('#export').addEventListener('click', () => {
  const payload = {
    exportedAt: new Date().toISOString(),
    brief: data.brief,
    ratings: state.ratings,
    comments: state.comments,
    rank: state.rank,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'design-review-${data.id}.json';
  link.click();
  URL.revokeObjectURL(link.href);
});
document.querySelector('#reveal').addEventListener('click', () => {
  if (!document.querySelector('#key-script')) {
    const script = document.createElement('script');
    script.id = 'key-script';
    script.src = 'gallery-key.js';
    script.onload = showKey;
    document.body.append(script);
  } else {
    showKey();
  }
});
function showKey() {
  const panel = document.querySelector('#reveal-panel');
  panel.innerHTML = \`<h3>Mapa das opções</h3><ul>\${window.GALLERY_KEY.map((item) => \`<li><strong>\${item.label}</strong> — \${item.name}</li>\`).join('')}</ul><p class="muted">Guarde o JSON exportado antes de fechar.</p>\`;
  panel.classList.add('show');
}
persist();
`,
  'utf8',
);

await writeFile(
  path.join(OUT, 'index.html'),
  `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Casa Serra — revisão de design</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <header>
    <h1>${TITLE}</h1>
    <div class="brief" id="brief"></div>
  </header>
  <main>
    <h2>Opções</h2>
    <div class="grid" id="grid"></div>

    <section class="rank">
      <h2>Preferência geral</h2>
      <p class="muted">Dê uma posição diferente para cada opção. 1º = a que você escolheria para o produto.</p>
      <table>
        <thead><tr><th>Opção</th><th>Posição</th></tr></thead>
        <tbody id="rank-body"></tbody>
      </table>
    </section>

    <div class="actions">
      <button class="action" id="save" type="button">Salvar</button>
      <button class="action secondary" id="export" type="button">Exportar JSON</button>
      <button class="action secondary" id="reveal" type="button">Revelar pacotes</button>
      <button class="action secondary" id="reset" type="button">Limpar</button>
      <span id="status" role="status"></span>
    </div>

    <section class="reveal" id="reveal-panel"></section>
  </main>

  <dialog id="lightbox"><img alt="Screenshot ampliado"></dialog>
  <script src="gallery-data.js"></script>
  <script src="gallery.js"></script>
</body>
</html>
`,
  'utf8',
);

await writeFile(
  path.join(OUT, 'README.md'),
  `# Revisão de design — Casa Serra

Abra \`index.html\` no navegador. Não precisa de servidor nem internet.

- As opções estão em ordem aleatória e sem rótulo de pacote.
- Dê notas de 1 a 5 para adequação, diferenciação, agradabilidade e exclusividade.
- Ranqueie as opções.
- Clique em **Exportar JSON** e me envie o arquivo; as notas ficam no seu navegador.
- **Revelar pacotes** mostra qual página veio de qual pacote, mas só depois da sua avaliação.

As páginas foram construídas a partir do mesmo brief e das mesmas restrições. Todas
tiveram o mesmo limite de 30 minutos; duas chegaram ao limite. O objetivo é julgar o
resultado visual, não o código.
`,
  'utf8',
);

console.log(
  JSON.stringify(
    {
      out: OUT,
      options: rendered.map((option) => ({ label: option.label, name: option.name, missing: option.missing ?? false })),
    },
    null,
    2,
  ),
);
