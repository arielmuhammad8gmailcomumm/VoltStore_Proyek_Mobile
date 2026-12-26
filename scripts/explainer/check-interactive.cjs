/* eslint-disable */
/* QA for the interactive (non-render) chrome: play/pause, scrub, chapter list, panel toggle, keyboard. */
const fs = require('fs');
const path = require('path');
const http = require('http');
const puppeteer = require('puppeteer-core');
const ROOT = path.resolve(__dirname, '..', '..');
const CHROME = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.m4a': 'audio/mp4' };
const OUT = path.join(ROOT, 'media', 'explainer', 'preview');

(async () => {
  const srv = await new Promise((res) => {
    const s = http.createServer((req, r2) => {
      const p = decodeURIComponent(req.url.split('?')[0]);
      const f = path.join(ROOT, p);
      if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r2.writeHead(404); r2.end(); return; }
      const type = MIME[path.extname(f).toLowerCase()] || 'application/octet-stream';
      const size = fs.statSync(f).size;
      const range = req.headers.range;
      if (range) {
        const m = /^bytes=(\d*)-(\d*)$/.exec(range);
        let start = m && m[1] !== '' ? parseInt(m[1], 10) : 0;
        let end = m && m[2] !== '' ? parseInt(m[2], 10) : size - 1;
        if (isNaN(start) || start < 0) start = 0;
        if (isNaN(end) || end >= size) end = size - 1;
        if (start > end) { r2.writeHead(416, { 'Content-Range': `bytes */${size}` }); r2.end(); return; }
        r2.writeHead(206, { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': end - start + 1 });
        fs.createReadStream(f, { start, end }).pipe(r2);
        return;
      }
      r2.writeHead(200, { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Content-Length': size });
      fs.createReadStream(f).pipe(r2);
    });
    s.listen(0, '127.0.0.1', () => res(s));
  });
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox', '--disable-gpu', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  const errs = [];
  page.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/favicon\.ico|Failed to load resource/.test(m.text())) errs.push('console: ' + m.text()); });
  page.on('requestfailed', (r) => { const why = r.failure() && r.failure().errorText; if (why === 'net::ERR_ABORTED' && /mix\.m4a/.test(r.url())) return; errs.push('requestfailed: ' + r.url() + ' ' + why); });
  page.on('response', (r) => { if (r.status() >= 400 && !/favicon\.ico/.test(r.url())) errs.push('http ' + r.status() + ': ' + r.url()); });
  await page.goto(`http://127.0.0.1:${srv.address().port}/media/explainer/stage.html`, { waitUntil: 'load' });
  await page.waitForFunction('window.__VS_READY__ === true', { timeout: 60000 });
  const res = { steps: [] };
  const snap = async (label, extra) => {
    const s = await page.evaluate(() => ({
      t: window.VS.getTime(),
      bodyClass: document.body.className,
      timeCode: document.getElementById('timeCode').textContent,
      activeScene: document.querySelector('.scene.active') && document.querySelector('.scene.active').dataset.id,
      panelTitle: document.getElementById('pTitle').textContent,
      panelNum: document.getElementById('pNum').textContent,
      techCount: document.querySelectorAll('#pTech .tech').length,
      chapCount: document.querySelectorAll('#pChaps button').length,
      chapOn: Array.from(document.querySelectorAll('#pChaps button.on')).map((b) => b.textContent.trim().replace(/\s+/g, ' ')),
      marks: document.querySelectorAll('#scrubMarks b').length,
      segs: document.querySelectorAll('#scrubSegs i').length,
      playPath: document.querySelector('#playIcon path') ? document.querySelector('#playIcon path').getAttribute('d') : '',
      topbar: !!document.getElementById('topbar'), bottombar: !!document.getElementById('bottombar'), panel: !!document.getElementById('panel'),
      panelVisible: (() => { const r = document.getElementById('panel').getBoundingClientRect(); return r.width > 10 && r.left < innerWidth; })(),
      stageScale: document.getElementById('stage').style.transform,
      audioPaused: (window.VS.audio ? VS.audio.paused : null),
      audioSrc: (window.VS.audio ? VS.audio.getAttribute('src') : null),
      audioTime: (window.VS.audio ? +VS.audio.currentTime.toFixed(2) : null),
      audioReady: (window.VS.audio ? VS.audio.readyState : null),
      dbg: window.VS.debug(),
    }));
    res.steps.push({ label, ...s, ...(extra || {}) });
    return s;
  };
  await snap('initial');
  await page.screenshot({ path: path.join(OUT, 'interactive_initial.jpg'), type: 'jpeg', quality: 80 });

  // click chapter 6 (Gudang) in the chapter list
  await page.evaluate(() => document.querySelectorAll('#pChaps button')[5].click());
  await new Promise((r) => setTimeout(r, 300));
  await snap('click chapter 6');
  await page.screenshot({ path: path.join(OUT, 'interactive_ch6.jpg'), type: 'jpeg', quality: 80 });

  // drag scrubber to ~70%
  const box = await page.evaluate(() => { const r = document.getElementById('scrubWrap').getBoundingClientRect(); return { x: r.left, y: r.top + r.height / 2, w: r.width, h: r.height }; });
  await page.mouse.move(box.x + box.w * 0.2, box.y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.w * 0.5, box.y, { steps: 5 });
  await page.mouse.move(box.x + box.w * 0.7, box.y, { steps: 5 });
  await page.mouse.up();
  await new Promise((r) => setTimeout(r, 200));
  await snap('drag scrubber to 70%');

  // keyboard: Home, ArrowRight, Shift+ArrowRight
  await page.keyboard.press('Home');
  await new Promise((r) => setTimeout(r, 120));
  await snap('Home');
  await page.keyboard.press('ArrowRight');
  await new Promise((r) => setTimeout(r, 120));
  await snap('ArrowRight');
  await page.keyboard.down('Shift'); await page.keyboard.press('ArrowRight'); await page.keyboard.up('Shift');
  await new Promise((r) => setTimeout(r, 120));
  await snap('Shift+ArrowRight');

  // play for 1.2s with audio (autoplay allowed in headless flags), then pause
  await page.click('#playBtn');
  await new Promise((r) => setTimeout(r, 1300));
  await snap('after play 1.3s');
  await page.click('#playBtn');
  await new Promise((r) => setTimeout(r, 200));
  await snap('after pause');

  // panel toggle with button and with "d" key
  await page.click('#btnPanel');
  await new Promise((r) => setTimeout(r, 300));
  await snap('panel hidden');
  await page.screenshot({ path: path.join(OUT, 'interactive_panelclosed.jpg'), type: 'jpeg', quality: 80 });
  await page.keyboard.press('d');
  await new Promise((r) => setTimeout(r, 300));
  await snap('panel shown via d');

  // viewport resize -> stage should scale to fit
  await page.setViewport({ width: 1024, height: 700, deviceScaleFactor: 1 });
  await new Promise((r) => setTimeout(r, 350));
  await snap('resized 1024x700');
  await page.screenshot({ path: path.join(OUT, 'interactive_1024.jpg'), type: 'jpeg', quality: 80 });

  res.errors = errs;
  fs.writeFileSync(path.join(OUT, 'interactive-report.json'), JSON.stringify(res, null, 2));
  for (const s of res.steps) {
    console.log(`${s.label.padEnd(24)} t=${String(s.t.toFixed(2)).padStart(6)} scene=${s.activeScene} chaps=${s.chapOn.join('|')} tech=${s.techCount} panel=${s.panelVisible} class="${s.bodyClass}" playing=${s.dbg.playing} fb=${s.dbg.useFallback} audioPaused=${s.audioPaused} audioT=${s.audioTime} ready=${s.audioReady} err=${s.dbg.audioErr} scale=${s.stageScale}`);
  }
  console.log('errors:', errs.length ? errs : 'none');
  await browser.close(); srv.close();
})();
