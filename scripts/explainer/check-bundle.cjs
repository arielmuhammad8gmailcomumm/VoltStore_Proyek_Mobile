/* eslint-disable */
/* Verify the standalone bundle (file://, no server, no network): ready, bundled mode, audio data URI, interactions. */
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-core');
const ROOT = path.resolve(__dirname, '..', '..');
const CHROME = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const OUT = path.join(ROOT, 'media', 'explainer', 'preview');
const target = process.argv[2] || 'D:\\VoltStore_Interactive_Explainer.html';

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox', '--disable-gpu', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  const errs = [], reqs = [];
  page.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/favicon\.ico|Failed to load resource/.test(m.text())) errs.push('console: ' + m.text()); });
  page.on('request', (r) => { const u = r.url(); if (!/^(data:|file:|blob:|about:)/.test(u)) reqs.push(u); });
  page.on('requestfailed', (r) => errs.push('requestfailed: ' + r.url().slice(0, 80) + ' ' + (r.failure() && r.failure().errorText)));
  const url = 'file:///' + target.replace(/\\/g, '/');
  const t0 = Date.now();
  await page.goto(url, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction('window.__VS_READY__ === true', { timeout: 120000 });
  const readyMs = Date.now() - t0;
  const res = { target, readyMs, steps: [], requestsOutsideFile: reqs, errors: errs };
  const snap = async (label) => {
    const s = await page.evaluate(() => ({
      t: +window.VS.getTime().toFixed(2), bundled: window.__VS_BUNDLED__ === true, bodyClass: document.body.className,
      hideBundledDisplay: getComputedStyle(document.getElementById('btnReload')).display,
      audioIsData: !!(window.VS.audio && /^data:audio\/mp4;base64,/.test(window.VS.audio.src)),
      audioLen: window.VS.audio ? window.VS.audio.src.length : 0,
      imgs: Array.from(document.querySelectorAll('#stage img')).map((i) => i.naturalWidth > 0 && /^data:image\/jpeg/.test(i.src)).filter(Boolean).length + '/' + document.querySelectorAll('#stage img').length,
      chapOn: Array.from(document.querySelectorAll('#pChaps button.on')).map((b) => b.textContent.trim().replace(/\s+/g, ' '))[0],
      tech: document.querySelectorAll('#pTech .tech').length,
      dbg: window.VS.debug(),
      fontsOk: document.fonts.check('700 40px "Baloo 2"') && document.fonts.check('400 30px "Kalam"') && document.fonts.check('400 30px "Patrick Hand"'),
    }));
    res.steps.push({ label, ...s });
    console.log(`${label.padEnd(22)} t=${String(s.t).padStart(6)} bundled=${s.bundled} class="${s.bodyClass}" hideSrc=${s.hideBundledDisplay} audioData=${s.audioIsData}(${s.audioLen}) imgs=${s.imgs} fonts=${s.fontsOk} chaps=${s.chapOn} tech=${s.tech} playing=${s.dbg.playing} fb=${s.dbg.useFallback} aPaused=${s.dbg.audioPaused} aT=${s.dbg.audioTime} aErr=${s.dbg.audioErr}`);
  };
  await snap('ready');
  await page.screenshot({ path: path.join(OUT, 'bundle_initial.jpg'), type: 'jpeg', quality: 80 });
  // chapter 5 (Kasir) via chapter list
  await page.evaluate(() => document.querySelectorAll('#pChaps button')[4].click());
  await new Promise((r) => setTimeout(r, 250));
  await page.evaluate(() => { window.VS.seek(88.5); });
  await new Promise((r) => setTimeout(r, 250));
  await snap('chapter 5 @88.5s');
  await page.screenshot({ path: path.join(OUT, 'bundle_s05.jpg'), type: 'jpeg', quality: 80 });
  // play/pause with embedded audio
  await page.click('#playBtn');
  await new Promise((r) => setTimeout(r, 1300));
  await snap('after play 1.3s');
  await page.click('#playBtn');
  await new Promise((r) => setTimeout(r, 200));
  await snap('after pause');
  // seek to s10 and check panel tech list
  await page.evaluate(() => { const b = document.querySelectorAll('#pChaps button')[9]; b.click(); });
  await new Promise((r) => setTimeout(r, 250));
  await snap('chapter 10');
  await page.screenshot({ path: path.join(OUT, 'bundle_s10.jpg'), type: 'jpeg', quality: 80 });
  res.errors = errs;
  fs.writeFileSync(path.join(OUT, 'bundle-report.json'), JSON.stringify(res, null, 2));
  console.log('requests outside file/data:', reqs.length ? reqs : 'none');
  console.log('errors:', errs.length ? errs : 'none');
  await browser.close();
})();
