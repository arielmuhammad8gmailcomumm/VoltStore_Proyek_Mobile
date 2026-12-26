/* eslint-disable */
/* Bundle the explainer stage into ONE self-contained HTML file:
   inline CSS, fonts (base64), screenshots (base64), audio mix (data URI), all JS.
   Output: D:\VoltStore_Interactive_Explainer.html (+ copy in docs/ unless --no-copy).
   Usage: node scripts/explainer/bundle-standalone.cjs [--out PATH] [--no-copy]
*/
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const DIR = path.join(ROOT, 'media', 'explainer');
const SS = path.join(ROOT, 'ss_ui');
const args = process.argv.slice(2);
const getArg = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
const out = path.resolve(getArg('--out') || 'D:\\VoltStore_Interactive_Explainer.html');
const noCopy = args.includes('--no-copy');

const read = (f) => fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '');
const b64 = (f) => fs.readFileSync(f).toString('base64');
const kb = (n) => (n / 1024).toFixed(1) + ' KB';

console.log('[bundle] reading sources…');

/* ---------- 1) CSS: fonts (woff2 -> data URI) + stage.css ---------- */
let fontsCss = read(path.join(DIR, 'fonts', 'fonts.css'));
const fontFiles = [...new Set([...fontsCss.matchAll(/url\('([^']+\.woff2)'\)/g)].map((m) => m[1]))];
if (!fontFiles.length) throw new Error('no woff2 fonts referenced in fonts.css');
for (const f of fontFiles) {
  const full = path.join(DIR, 'fonts', f);
  if (!fs.existsSync(full)) throw new Error('missing font: ' + full);
  const uri = 'data:font/woff2;base64,' + b64(full);
  fontsCss = fontsCss.split(`url('${f}')`).join(`url('${uri}')`);
}
const stageCss = read(path.join(DIR, 'stage.css'));
if (/url\(/.test(stageCss)) throw new Error('stage.css contains url() references: ' + stageCss.match(/url\([^)]*\)/g).slice(0, 3).join(', '));
const inlineCss = fontsCss + '\n' + stageCss;

/* ---------- 2) assets: screenshots + audio ---------- */
const imgCache = new Map();
function imgUri(name) {
  if (!imgCache.has(name)) {
    const full = path.join(SS, name);
    if (!fs.existsSync(full)) throw new Error('missing screenshot: ' + full);
    imgCache.set(name, 'data:image/jpeg;base64,' + b64(full));
  }
  return imgCache.get(name);
}
const audioFile = path.join(DIR, 'audio', 'mix.m4a');
if (!fs.existsSync(audioFile)) throw new Error('missing audio: ' + audioFile);
const audioUri = 'data:audio/mp4;base64,' + b64(audioFile);
console.log(`[bundle] audio mix (${kb(fs.statSync(audioFile).size)}) embedded as data URI`);

/* ---------- 3) JS: inline assets, strip BOM, escape </script ---------- */
const jsFiles = ['timeline.js', 'chars.js', 'scenes-a.js', 'scenes-b.js', 'scenes-c.js', 'stage.js'];
const usedImgs = new Set();
let scripts = '';
for (const f of jsFiles) {
  let s = read(path.join(DIR, f));
  if (f.startsWith('scenes-')) {
    // ${P}photo_....jpg  and  ../../ss_ui/photo_....jpg
    s = s.replace(/\$\{P\}(photo_[A-Za-z0-9_\-]+\.jpg)/g, (m, name) => { usedImgs.add(name); return imgUri(name); });
    s = s.replace(/\.\.\/\.\.\/ss_ui\/(photo_[A-Za-z0-9_\-]+\.jpg)/g, (m, name) => { usedImgs.add(name); return imgUri(name); });
    s = s.replace(/const P = '\.\.\/\.\.\/ss_ui\/';/g, "const P = ''; // bundled: screenshots are inlined data URIs");
    if (/\$\{P\}|ss_ui\//.test(s)) throw new Error('unresolved asset reference in ' + f + ': ' + (s.match(/.{0,40}(?:\$\{P\}|ss_ui\/).{0,40}/) || [''])[0]);
  }
  if (f === 'stage.js') {
    if (!s.includes("new Audio('audio/mix.m4a')")) throw new Error("stage.js: expected new Audio('audio/mix.m4a')");
    s = s.split("new Audio('audio/mix.m4a')").join(`new Audio('${audioUri}')`);
    if (s.includes('audio/mix.m4a')) throw new Error('stage.js: unresolved audio reference');
  }
  s = s.replace(/<\/script/gi, '<\\/script');
  scripts += `\n<script>\n/* ===== ${f} ===== */\n${s}\n</script>\n`;
}
console.log(`[bundle] scripts inlined: ${jsFiles.join(', ')}`);
console.log(`[bundle] screenshots embedded (${usedImgs.size}): ${[...usedImgs].join(', ') || 'none'}`);

/* ---------- 4) HTML shell ---------- */
let html = read(path.join(DIR, 'stage.html'));
const linkFonts = '<link rel="stylesheet" href="fonts/fonts.css">';
const linkStage = '<link rel="stylesheet" href="stage.css">';
if (!html.includes(linkFonts) || !html.includes(linkStage)) throw new Error('stage.html: stylesheet links not found');
html = html.replace(linkFonts, `<style>\n/* fonts (woff2 inlined) */\n${fontsCss}\n</style>`);
html = html.replace(linkStage, `<style>\n/* stage.css */\n${stageCss}\n</style>`);
const scriptTags = jsFiles.map((f) => `<script src="${f}"></script>`);
for (const t of scriptTags) if (!html.includes(t)) throw new Error('stage.html: missing ' + t);
const firstTag = scriptTags[0];
html = html.replace(firstTag, `<script>window.__VS_BUNDLED__ = true;</script>${scripts}`);
for (const t of scriptTags.slice(1)) html = html.replace(t + '\n', '').replace(t, '');
if (/<script src=|<link rel="stylesheet"/.test(html)) throw new Error('bundle still references external local files');
html = html.replace('<title>VoltStore — Video Interaktif | Kelompok TEPRESAK</title>',
  '<title>VoltStore — Video Interaktif (Standalone) | Kelompok TEPRESAK</title>\n<meta name="description" content="Video explainer interaktif VoltStore — satu berkas HTML mandiri, tanpa internet.">');

fs.writeFileSync(out, html, 'utf8');
const size = fs.statSync(out).size;
console.log(`[bundle] written: ${out}  ${(size / 1048576).toFixed(2)} MB`);
if (!noCopy) {
  const docs = path.join(ROOT, 'docs', 'VoltStore_Interactive_Explainer.html');
  fs.mkdirSync(path.dirname(docs), { recursive: true });
  fs.copyFileSync(out, docs);
  console.log(`[bundle] copied to ${docs}  ${(fs.statSync(docs).size / 1048576).toFixed(2)} MB`);
}
