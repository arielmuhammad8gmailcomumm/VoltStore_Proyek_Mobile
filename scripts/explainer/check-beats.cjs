/* eslint-disable */
/* Verify every beat:NAME used in scenes exists in timeline beats (otherwise animation falls back silently). */
const fs = require('fs'); const path = require('path'); const http = require('http'); const puppeteer = require('puppeteer-core');
const ROOT = path.resolve(__dirname, '..', '..');
const CHROME = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
(async () => {
  const srv = await new Promise((res) => { const s = http.createServer((req, r2) => { const p = decodeURIComponent(req.url.split('?')[0]); const f = path.join(ROOT, p); if (!fs.existsSync(f)) { r2.writeHead(404); r2.end(); return; } r2.writeHead(200, { 'Content-Type': MIME[path.extname(f).toLowerCase()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r2); }); s.listen(0, '127.0.0.1', () => res(s)); });
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox', '--disable-gpu'] });
  const page = await browser.newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  await page.goto(`http://127.0.0.1:${srv.address().port}/media/explainer/stage.html?render=1`, { waitUntil: 'load' });
  await page.waitForFunction('window.__VS_READY__ === true', { timeout: 60000 });
  const report = await page.evaluate(() => {
    const TL = window.VS_TIMELINE; const out = { missing: [], beatsUsed: {}, anims: 0, swaps: [], warnings: [] };
    TL.scenes.forEach((sc) => {
      const el = document.querySelector('.scene.' + sc.id);
      if (!el) { out.warnings.push('no scene ' + sc.id); return; }
      const used = new Set();
      el.querySelectorAll('[data-at],[data-out-at],[data-show]').forEach((n) => {
        ['data-at', 'data-out-at', 'data-show'].forEach((attr) => {
          const v = n.getAttribute(attr); if (!v || !v.startsWith('beat:')) return;
          const m = v.slice(5).match(/^([a-zA-Z0-9_]+)([+-][0-9.]+)?$/);
          if (!m) { out.warnings.push(sc.id + ' bad ' + attr + '=' + v); return; }
          used.add(m[1]);
          if (!(m[1] in sc.beats)) out.missing.push({ scene: sc.id, attr, value: v, el: n.tagName.toLowerCase() + '.' + n.className });
        });
      });
      out.beatsUsed[sc.id] = { used: Array.from(used).sort(), total: Object.keys(sc.beats).length, unused: Object.keys(sc.beats).filter((k) => !used.has(k)) };
      out.anims += el.querySelectorAll('[data-anim]').length;
      const swap = el.querySelector('.swap'); if (swap) out.swaps.push(sc.id + ': ' + swap.querySelectorAll('img').length + ' imgs');
      // check duplicate ids or missing images
      el.querySelectorAll('img').forEach((im) => { if (!im.getAttribute('src')) out.warnings.push(sc.id + ' img without src'); });
    });
    return out;
  });
  console.log('pageerrors:', errs.length ? errs : 'none');
  console.log('anims total:', report.anims, '| swaps:', report.swaps);
  console.log('MISSING BEATS:', report.missing.length ? JSON.stringify(report.missing, null, 1) : 'none');
  console.log('WARNINGS:', report.warnings.length ? report.warnings : 'none');
  for (const [id, v] of Object.entries(report.beatsUsed)) console.log(id, 'used', v.used.length, '/', v.total, v.unused.length ? ('| unused: ' + v.unused.slice(0, 40).join(' ')) : '');
  await browser.close(); srv.close();
})();
