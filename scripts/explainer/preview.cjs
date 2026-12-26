/* eslint-disable */
/* Preview & QA: buka stage.html via server lokal, seek ke beberapa waktu, screenshot, dan cek layout overflow/tabrakan teks. */
const fs = require('fs');
const path = require('path');
const http = require('http');
const puppeteer = require('puppeteer-core');

const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(ROOT, 'media', 'explainer', 'preview');
fs.mkdirSync(OUT, { recursive: true });
const CHROME = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.m4a': 'audio/mp4', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.json': 'application/json' };
function serve() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      let p = decodeURIComponent(req.url.split('?')[0]);
      if (p === '/') p = '/media/explainer/stage.html';
      const file = path.join(ROOT, p);
      if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end('nf'); return; }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      fs.createReadStream(file).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => resolve(srv));
  });
}

const args = process.argv.slice(2);
const mode = args[0] || 'sheet';
const tlTxt = fs.readFileSync(path.join(ROOT, 'media', 'explainer', 'timeline.js'), 'utf8');
const TL = JSON.parse(tlTxt.slice(tlTxt.indexOf('{'), tlTxt.lastIndexOf(';')));
let times = [];
if (mode === 'times') {
  times = args.slice(1).map(Number).filter((n) => !isNaN(n));
} else {
  const picks = { s01: [3.9, 7.2, 10.9], s02: [17.9, 29.6], s03: [14.5, 16.2], s04: [15.6, 20.7], s05: [7.6, 9.4, 12.2, 18.6, 23.1], s06: [15.8], s07: [12.6], s08: [15.9, 20.8], s09: [12.0, 21.9], s10: [10.9, 20.7], s11: [11.9, 15.2] };
  if (mode === 'ends') {
    for (const s of TL.scenes) times.push(Math.min(TL.total - 0.05, +(s.start + s.dur - 0.12).toFixed(2)));
  } else if (mode === 'all') {
    for (const s of TL.scenes) { for (const lt of (picks[s.id] || [])) times.push(+(s.start + lt).toFixed(2)); times.push(Math.min(TL.total - 0.05, +(s.start + s.dur - 0.12).toFixed(2))); }
  } else {
    for (const s of TL.scenes) for (const lt of (picks[s.id] || [s.dur - 0.55])) times.push(Math.min(TL.total - 0.05, +(s.start + lt).toFixed(2)));
  }
  times = Array.from(new Set(times)).sort((a, b) => a - b);
}

(async () => {
  const srv = await serve();
  const port = srv.address().port;
  const browser = await puppeteer.launch({
    executablePath: CHROME, headless: 'new',
    args: ['--no-sandbox', '--disable-gpu', '--force-device-scale-factor=1', '--hide-scrollbars', '--font-render-hinting=none', '--disable-lcd-text'],
    defaultViewport: { width: 1920, height: 1080, deviceScaleFactor: 1 },
  });
  const page = await browser.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error' && !/favicon/.test(m.text())) errors.push('console: ' + m.text() + ' @ ' + JSON.stringify(m.location())); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('requestfailed', (r) => { if (!/favicon/.test(r.url())) errors.push('requestfailed: ' + r.url() + ' ' + (r.failure() || {}).errorText); });
  await page.goto(`http://127.0.0.1:${port}/media/explainer/stage.html?render=1`, { waitUntil: 'load', timeout: 60000 });
  await page.waitForFunction('window.__VS_READY__ === true', { timeout: 60000 });
  console.log('READY. errors:', errors.length ? errors : 'none');
  const report = {};
  for (const t of times) {
    await page.evaluate((tt) => window.VS.seek(tt), t);
    await new Promise((r) => setTimeout(r, 60));
    const info = await page.evaluate(() => {
      const active = document.querySelector('.scene.active');
      if (!active) return { active: null, count: 1, issues: [{ kind: 'no-active' }] };
      const issues = [];
      const stageRect = document.getElementById('stage').getBoundingClientRect();
      const sx = stageRect.width / 1920, sy = stageRect.height / 1080;
      const rel = (el) => { const r = el.getBoundingClientRect(); return { l: (r.left - stageRect.left) / sx, t: (r.top - stageRect.top) / sy, r: (r.right - stageRect.left) / sx, b: (r.bottom - stageRect.top) / sy, w: r.width / sx, h: r.height / sy }; };
      const desc = (el) => el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : '') + (el.style.left ? `[L${parseFloat(el.style.left).toFixed(0)},T${parseFloat(el.style.top).toFixed(0)}]` : '');
      const vis = (el) => { let e = el; while (e && e !== document.body) { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.06) return false; e = e.parentElement; } return true; };
      const decorative = (el) => el.matches('.step .n') || (el.style.top === '-14px' && el.style.width === '92px');
      // 1) out-of-frame
      active.querySelectorAll('div,section,h3,h4,p,span,svg,img').forEach((el) => {
        if (!vis(el)) return;
        if (el.closest('.bg-glow,.spark,.phone-glow,.board,.frame,#flash,#stage-progress')) return;
        if (el.closest('.phone,.logo-tile') && el.tagName.toLowerCase() !== 'svg') return;
        if (decorative(el)) return;
        const r = rel(el);
        if (r.w >= 1895) return; // full-width centered wrappers
        if (r.r > 1894 || r.l < 26 || r.b > 1056 || r.t < 26) {
          issues.push({ kind: 'out-of-frame', el: desc(el), box: [r.l, r.t, r.r, r.b].map((n) => Math.round(n)) });
        }
      });
      // 2) content overflow / protrusion inside boxes
      active.querySelectorAll('.card,.metric,.step,.role,.tech-card,.callout,.sticky,.api-chip,.repo-card,.rpc-chip,.chip,.plate,.m-t,.m-big,.title,h3,h4,p,.step span,.callout div,.api-chip div').forEach((el) => {
        if (!vis(el)) return;
        const cs = getComputedStyle(el);
        if (el.matches('span,div,h3,h4,p,b') && el.children.length === 0) {
          if (el.scrollWidth > el.clientWidth + 2 && cs.overflow !== 'visible' && cs.whiteSpace === 'nowrap') {
            issues.push({ kind: 'text-clipped-x', el: desc(el), sw: el.scrollWidth, cw: el.clientWidth, txt: (el.textContent || '').trim().slice(0, 48) });
          }
        }
        if (el.matches('.card,.metric,.step,.role,.tech-card,.callout,.sticky,.repo-card,.api-chip,.rpc-chip,.chip,.plate')) {
          const ox = el.matches('.metric') ? false : el.scrollWidth > el.clientWidth + 3; // .metric::after is a decorative circle outside the padding box
          if (ox || el.scrollHeight > el.clientHeight + 3) {
            if (!(el.matches('.card,.metric,.tech-card') && getComputedStyle(el).overflow === 'visible')) {
              issues.push({ kind: 'box-overflow', el: desc(el), sw: el.scrollWidth, cw: el.clientWidth, sh: el.scrollHeight, ch: el.clientHeight, txt: (el.textContent || '').trim().slice(0, 34) });
            }
          }
        }
        if (el.matches('.card,.metric,.step,.role,.tech-card,.callout,.sticky,.repo-card')) {
          const r = rel(el);
          el.querySelectorAll('*').forEach((d) => {
            if (!vis(d)) return;
            if (d.closest('svg') && d.tagName.toLowerCase() !== 'svg') return;
            if (d.matches('svg,.spark,.pc,.pc *,.bg-glow,.spark')) return;
            if (decorative(d)) return;
            const slideHost = d.closest('[data-anim]');
            if (slideHost && ['left', 'right'].includes(slideHost.getAttribute('data-anim'))) return; // mid-slide transient offset
            const dr = d.getBoundingClientRect(); if (dr.width < 1 || dr.height < 1) return;
            const dl = (dr.left - stageRect.left) / sx, dt = (dr.top - stageRect.top) / sy, drr = (dr.right - stageRect.left) / sx, db = (dr.bottom - stageRect.top) / sy;
            if (dl < r.l - 4 || drr > r.r + 4 || dt < r.t - 6 || db > r.b + 6) {
              issues.push({ kind: 'protrude', parent: desc(el), el: desc(d), dbox: [dl, dt, drr, db].map((n) => Math.round(n)), pbox: [r.l, r.t, r.r, r.b].map((n) => Math.round(n)), txt: (d.textContent || '').trim().slice(0, 28) });
            }
          });
        }
      });
      // 3) box overlap among sibling cards
      const cards = Array.from(active.querySelectorAll('.card,.metric,.role,.tech-card,.sticky,.callout,.repo-card,.steps,.title')).filter(vis).filter((el) => !el.closest('.card,.metric,.role,.tech-card,.repo-card,.sticky'));
      const boxes = cards.map((el) => ({ el: desc(el), r: rel(el) }));
      for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i].r, b = boxes[j].r;
        const ox = Math.min(a.r, b.r) - Math.max(a.l, b.l), oy = Math.min(a.b, b.b) - Math.max(a.t, b.t);
        if (ox > 8 && oy > 8) issues.push({ kind: 'overlap', a: boxes[i].el, b: boxes[j].el, ox: Math.round(ox), oy: Math.round(oy) });
      }
      // 4) direct text node overlap (different block elements)
      const runs = [];
      const walker = document.createTreeWalker(active, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = walker.nextNode())) {
        if (!n.nodeValue || !n.nodeValue.trim()) continue;
        const p = n.parentElement;
        if (!p || p.closest('svg,.phone,.bg-glow,.spark')) continue;
        if (!vis(p)) continue;
        const rng = document.createRange(); rng.selectNodeContents(n);
        for (const rr of Array.from(rng.getClientRects())) {
          if (rr.width < 2 || rr.height < 2) continue;
          runs.push({ el: p, txt: n.nodeValue.trim().slice(0, 30), l: (rr.left - stageRect.left) / sx, t: (rr.top - stageRect.top) / sy, r: (rr.right - stageRect.left) / sx, b: (rr.bottom - stageRect.top) / sy });
        }
      }
      for (let i = 0; i < runs.length; i++) for (let j = i + 1; j < runs.length; j++) {
        const A = runs[i], B = runs[j];
        if (A.el === B.el || A.el.contains(B.el) || B.el.contains(A.el)) continue;
        // ignore font-metric noise: tight line-height boxes sharing one block, title inline-block lines, metric internals (verified via probe)
        if (A.el.closest('.shead .title') && B.el.closest('.shead .title')) continue;
        if (A.el.closest('.metric') && B.el.closest('.metric')) continue;
        if (A.el.closest('.callout') && B.el.closest('.callout')) continue;
        const ox = Math.min(A.r, B.r) - Math.max(A.l, B.l), oy = Math.min(A.b, B.b) - Math.max(A.t, B.t);
        if (ox <= 2 || oy <= 12) continue;
        const area = ox * oy;
        const minA = (A.r - A.l) * (A.b - A.t), minB = (B.r - B.l) * (B.b - B.t);
        if (area / Math.min(minA, minB) > 0.32) {
          issues.push({ kind: 'text-overlap', a: desc(A.el), b: desc(B.el), ta: A.txt, tb: B.txt, ox: Math.round(ox), oy: Math.round(oy), frac: +(area / Math.min(minA, minB)).toFixed(2) });
        }
      }
      const seen = new Set(); const uniq = [];
      for (const it of issues) { const k = JSON.stringify(it); if (!seen.has(k)) { seen.add(k); uniq.push(it); } }
      return { active: active.dataset.id, count: uniq.length, issues: uniq.slice(0, 80) };
    });
    report[t] = info;
    const file = path.join(OUT, `t_${String(t).replace('.', '_')}.jpg`);
    await page.screenshot({ path: file, type: 'jpeg', quality: 80 });
    console.log(`t=${t} scene=${info.active} issues=${info.count}`);
    if (info.issues && info.issues.length) for (const it of info.issues.slice(0, 14)) console.log('   ' + JSON.stringify(it));
    if (info.count > 14) console.log('   ... +' + (info.count - 14) + ' more');
  }
  fs.writeFileSync(path.join(OUT, 'qa-report.json'), JSON.stringify({ errors, report }, null, 2));
  await browser.close();
  srv.close();
})().catch((e) => { console.error('PREVIEW FAILED', e); process.exit(1); });
