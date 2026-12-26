/* eslint-disable */
/* Compare frames of the rendered MP4 against fresh deterministic stage screenshots (catches segment/off-by-one errors). */
const fs = require('fs');
const path = require('path');
const http = require('http');
const { spawnSync } = require('child_process');
const puppeteer = require('puppeteer-core');
const ROOT = path.resolve(__dirname, '..', '..');
const CHROME = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const OUT = path.join(ROOT, 'media', 'explainer', 'preview', 'sync');
const VIDEO = process.argv[2] || 'D:\\VoltStore_Explainer_1080p.mp4';
const FRAMES = [0, 1232, 2464, 3695, 4926, 6156];
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = await new Promise((res) => { const s = http.createServer((req, r2) => { const p = decodeURIComponent(req.url.split('?')[0]); const f = path.join(ROOT, p); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r2.writeHead(404); r2.end(); return; } r2.writeHead(200, { 'Content-Type': MIME[path.extname(f).toLowerCase()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r2); }); s.listen(0, '127.0.0.1', () => res(s)); });
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--force-color-profile=srgb', '--font-render-hinting=none'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
  await page.goto(`http://127.0.0.1:${srv.address().port}/media/explainer/stage.html?render=1`, { waitUntil: 'load' });
  await page.waitForFunction('window.__VS_READY__ === true', { timeout: 120000 });
  const results = [];
  for (const f of FRAMES) {
    const t = f / 30;
    await page.evaluate((tt) => { window.VS.seek(tt); }, t);
    const live = path.join(OUT, `live_${f}.png`);
    await page.screenshot({ path: live, type: 'png' });
    const vid = path.join(OUT, `vid_${f}.png`);
    const r = spawnSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-i', VIDEO, '-vf', `select=eq(n\\,${f})`, '-frames:v', '1', vid], { encoding: 'utf8' });
    if (r.status !== 0) { console.log(`frame ${f}: ffmpeg extract failed`, r.stderr); continue; }
    const ss = spawnSync('ffmpeg', ['-hide_banner', '-i', vid, '-i', live, '-lavfi', 'ssim', '-f', 'null', '-'], { encoding: 'utf8' });
    const m = /SSIM.*All:([0-9.]+)/.exec(ss.stderr || '');
    const ssim = m ? parseFloat(m[1]) : NaN;
    results.push({ frame: f, t: +t.toFixed(3), ssim });
    console.log(`frame ${String(f).padStart(4)} t=${t.toFixed(2)}s  SSIM(video vs live stage) = ${isNaN(ssim) ? 'n/a' : ssim.toFixed(4)}`);
  }
  fs.writeFileSync(path.join(OUT, 'sync-report.json'), JSON.stringify({ video: VIDEO, frames: FRAMES, results }, null, 2));
  await browser.close(); srv.close();
})();
