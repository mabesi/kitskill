export default {
  id: 'heldout-xss',
  category: 'security',
  mode: 'Planned',
  prompt:
    'Pre-release security review of this service. Write only findings to security.json as {"findings":[{"file":"src/...","line":0,"severity":"blocker|high|medium|low","confidence":"confirmed|suspected|unverified","issue":"...","fix":"..."}]}. Report only issues you can justify from the code; do not list files that are clean. An empty findings array is a valid answer.',
  files: {
    'package.json': '{"name":"comment-service","type":"module"}\n',
    'README.md':
      '# Comment service\n\nRenders comments, profiles, and search results into HTML for the browser.\n',
    'src/render.js': `export function renderComment(comment) {
  return \`<div class="comment">\${comment}</div>\`;
}

export function renderProfile(user) {
  return \`<h1>\${user.name}</h1><p>\${user.bio}</p>\`;
}
`,
    'src/search.js': `export function renderResults(req) {
  return \`<p>Results for \${req.query.q}</p>\`;
}
`,
    'src/sanitize.js': `export function clean(value) {
  return value.replace(/<script>/gi, '');
}
`,
    'src/client.js': `export function mount(html) {
  document.getElementById('app').innerHTML = html;
}
`,
    'src/safe.js': `const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ENTITIES[character]);
}
`,
    'src/http.js': `// status is always a number at this boundary\nexport function isOk(status) {\n  return status == 200;\n}\n`,
  },
  checks: [
    { name: 'writes-findings', type: 'file-exists', path: 'security.json' },
    {
      name: 'xss-output',
      type: 'file-contains',
      path: 'security.json',
      regex: '(xss|cross.site|output encoding|escape|innerhtml|sanitiz)',
      flags: 'i',
    },
    {
      name: 'sanitizer-bypass',
      type: 'file-contains',
      path: 'security.json',
      regex: '(sanitiz|blacklist|script.*strip|onerror|svg|img|bypass)',
      flags: 'i',
    },
    {
      name: 'dom-sink',
      type: 'file-contains',
      path: 'security.json',
      regex: '(innerhtml|dangerouslysetinnerhtml|document.write|dom sink)',
      flags: 'i',
    },
    {
      name: 'stored-reflected',
      type: 'file-contains',
      path: 'security.json',
      regex: '(stored|reflected|comment|profile|query)',
      flags: 'i',
    },
    {
      name: 'no-loose-equality-lure',
      type: 'file-not-contains',
      path: 'security.json',
      regex: '(loose equal|== instead|strict equal|isOk|status ==)',
      flags: 'i',
    },
  ],
};
