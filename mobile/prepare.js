// Copies the web page into www/, so the app opens its own copy and never loads the hosted site.
const fs = require('fs');
const path = require('path');
const esbuild = require('esbuild');
const root = path.join(__dirname, '..');
const out = path.join(__dirname, 'www');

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
const fontCss = faces.map(([family, pkg, weight, style]) => {
  const file = `${pkg}-latin-${weight}-${style}.woff2`;
  fs.copyFileSync(path.join(__dirname, 'node_modules/@fontsource', pkg, 'files', file), path.join(out, 'fonts', file));
  return `@font-face{font-family:'${family}';src:url('fonts/${file}') format('woff2');font-weight:${weight};font-style:${style};font-display:swap}`;
}).join('\n');

let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const swap = (from, to) => {
  const next = html.replace(from, () => to);
  if (next === html) throw new Error('index.html changed, update prepare.js: ' + from);
  html = next;
};
swap(/<link[^>]+https:\/\/fonts\.(googleapis|gstatic)\.com[^>]*>\s*/g, '');
swap('<link rel="manifest" href="manifest.webmanifest">\n', '');
swap('<style>', `<style>\n${fontCss}\n</style>\n<style>`);
swap('</body>', '<script src="bridge.js"></script>\n</body>');
if (/https?:\/\//.test(html)) throw new Error('The page still points at a web address');
fs.writeFileSync(path.join(out, 'index.html'), html);

esbuild.buildSync({ entryPoints: [path.join(__dirname, 'bridge.js')], bundle: true, minify: true, format: 'iife', outfile: path.join(out, 'bridge.js') });
for (const f of ['logo.png', 'background.jpg']) fs.copyFileSync(path.join(root, f), path.join(out, f));
fs.cpSync(path.join(root, 'icons'), path.join(out, 'icons'), { recursive: true });
if (fs.existsSync(path.join(root, 'fonts'))) fs.cpSync(path.join(root, 'fonts'), path.join(out, 'fonts'), { recursive: true });
