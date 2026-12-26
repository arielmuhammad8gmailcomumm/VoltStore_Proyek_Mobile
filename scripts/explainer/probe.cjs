/* eslint-disable */
/* Usage: node probe.cjs <time> <selector> [depth]  — prints boxes of matched elements and their direct children */
const fs = require('fs');
const path = require('path');
const http = require('http');
const puppeteer = require('puppeteer-core');
const ROOT = path.resolve(__dirname, '..', '..');
const CHROME = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.m4a': 'audio/mp4' };
const [tArg, sel, maxN] = process.argv.slice(2);
const times = (tArg || '0').split(',').map(Number);
(async () => {
  const srv = await new Promise((res) => { const s = http.createServer((req, r2) => { const p = decodeURIComponent(req.url.split('?')[0]); const f = path.join(ROOT, p); if (!fs.existsSync(f)) { r2.writeHead(404); r2.end(); return; } r2.writeHead(200, { 'Content-Type': MIME[path.extname(f).toLowerCase()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r2); }); s.listen(0, '127.0.0.1', () => res(s)); });
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox', '--disable-gpu', '--hide-scrollbars'], defaultViewport: { width: 1920, height: 1080, deviceScaleFactor: 1 } });
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${srv.address().port}/media/explainer/stage.html?render=1`, { waitUntil: 'load' });
  await page.waitForFunction('window.__VS_READY__ === true', { timeout: 60000 });
  for (const t of times) {
    await page.evaluate((tt) => window.VS.seek(tt), t);
    await new Promise((r) => setTimeout(r, 50));
    const out = await page.evaluate((sel, maxN) => {
      const stage = document.getElementById('stage').getBoundingClientRect();
      const R = (el) => { const r = el.getBoundingClientRect(); return [Math.round(r.left - stage.left), Math.round(r.top - stage.top), Math.round(r.right - stage.left), Math.round(r.bottom - stage.top)]; };
      const res = [];
      const roots = Array.from(document.querySelectorAll(sel));
      for (const root of roots.slice(0, maxN || 12)) {
        const entry = { root: root.tagName.toLowerCase() + '.' + String(root.className).split(' ').join('.'), box: R(root), kids: [] };
        const walk = (el, depth) => {
          for (const c of Array.from(el.children)) {
            if (depth > 1) break;
            const cs = getComputedStyle(c);
            if (cs.display === 'none') continue;
            entry.kids.push({ d: depth, tag: c.tagName.toLowerCase() + (c.className && typeof c.className === 'string' ? '.' + c.className.trim().split(/\s+/).join('.') : ''), box: R(c), txt: (c.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40) });
            walk(c, depth + 1);
          }
        };
        walk(root, 0);
        res.push(entry);
      }
      return res;
    }, sel, parseInt(maxN || '12', 10));
    console.log('===== t=' + t);
    for (const e of out) { console.log(e.root + ' ' + JSON.stringify(e.box)); for (const k of e.kids) console.log('  '.repeat(k.d + 1) + k.tag + ' ' + JSON.stringify(k.box) + '  ' + k.txt); }
  }
  await browser.close(); srv.close();
})();
