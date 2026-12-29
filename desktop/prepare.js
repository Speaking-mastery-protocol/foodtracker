// Copies the web page into the app, so the app opens its own copy and never loads the hosted site.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const out = path.join(__dirname, 'app');

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, 'fonts'), { recursive: true });

// Fonts come from the installed packages instead of Google, so the app also works offline.
const faces = [
  ['Cormorant Garamond', 'cormorant-garamond', 400, 'normal'],
  ['Cormorant Garamond', 'cormorant-garamond', 600, 'normal'],
  ['Cormorant Garamond', 'cormorant-garamond', 700, 'normal'],
  ['Cormorant Garamond', 'cormorant-garamond', 400, 'italic'],
  ['Montserrat', 'montserrat', 500, 'normal'],
  ['Montserrat', 'montserrat', 600, 'normal'],
  ['Montserrat', 'montserrat', 700, 'normal']
];
const css = faces.map(([family, pkg, weight, style]) => {
  const file = `${pkg}-latin-${weight}-${style}.woff2`;
  fs.copyFileSync(path.join(__dirname, 'node_modules/@fontsource', pkg, 'files', file), path.join(out, 'fonts', file));
  return `@font-face{font-family:'${family}';src:url('fonts/${file}') format('woff2');font-weight:${weight};font-style:${style};font-display:swap}`;
}).join('\n');

let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
html = html.replace(/<link[^>]+https:\/\/fonts\.(googleapis|gstatic)\.com[^>]*>\s*/g, '');
html = html.replace('<style>', `<style>\n${css}\n</style>\n<script>window.confirm = m => window.desktop.confirm(String(m));</script>\n<style>`);
if (/https?:\/\/[^"' ]*(github\.io|googleapis|gstatic)/.test(html)) throw new Error('The page still points at a web address');
fs.writeFileSync(path.join(out, 'index.html'), html);

for (const f of ['logo.png', 'background.jpg']) fs.copyFileSync(path.join(root, f), path.join(out, f));
fs.copyFileSync(path.join(__dirname, 'icon.png'), path.join(out, 'icon.png'));
if (fs.existsSync(path.join(root, 'fonts'))) fs.cpSync(path.join(root, 'fonts'), path.join(out, 'fonts'), { recursive: true });
