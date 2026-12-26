/* eslint-disable */
/* Render the VoltStore explainer stage frame-by-frame and encode with ffmpeg.
   Usage:
     node scripts/explainer/render.cjs                       (full 6157 frames; parallel segments -> D:\VoltStore_Explainer_1080p.mp4 + docs copy)
     node scripts/explainer/render.cjs --workers 4           (number of parallel render workers, default 4)
     node scripts/explainer/render.cjs --from 0 --to 149 --out media/explainer/preview/test.mp4 --no-copy
   Options: --from N --to N (inclusive frame indices, 30fps), --out PATH, --crf N (default 17), --preset NAME (default slow),
            --jpeg Q (default 94), --workers N, --no-copy, --no-audio (internal / silent video), --worker (internal segment mode)
*/
const fs = require('fs');
const path = require('path');
const http = require('http');
const os = require('os');
const { spawn } = require('child_process');
const { once } = require('events');
const puppeteer = require('puppeteer-core');

const ROOT = path.resolve(__dirname, '..', '..');
const CHROME = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const AUDIO = path.join(ROOT, 'media', 'explainer', 'audio', 'mix.m4a');
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.m4a': 'audio/mp4', '.mp4': 'video/mp4',
};

function parseArgs(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--no-copy') { o.noCopy = true; continue; }
    if (a === '--no-audio') { o.noAudio = true; continue; }
    if (a === '--worker') { o.worker = true; continue; }
    if (a.startsWith('--')) { o[a.slice(2)] = argv[++i]; }
  }
  return o;
}

function serve() {
  return new Promise((res) => {
    const s = http.createServer((req, r2) => {
      const p = decodeURIComponent(req.url.split('?')[0]);
      const f = path.join(ROOT, p);
      if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r2.writeHead(404); r2.end(); return; }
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
}

function ensureDir(d) { if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true }); }

function fmtDur(sec) {
  sec = Math.max(0, Math.round(sec));
  const m = Math.floor(sec / 60), s = sec % 60;
  return (m ? m + 'm ' : '') + s + 's';
}

function run(cmd, argv, opts) {
  return new Promise((res) => {
    const p = spawn(cmd, argv, opts || { stdio: ['ignore', 'inherit', 'inherit'] });
    p.on('close', (code) => res(code));
    p.on('error', () => res(-1));
  });
}

const VIDEO_FILTER = 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p';
const COLOR_FLAGS = ['-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709'];

/* Render frames [from..to] to a silent or muxed MP4. */
async function renderSegment(args) {
  const srv = await serve();
  const base = `http://127.0.0.1:${srv.address().port}`;
  const browser = await puppeteer.launch({
    executablePath: CHROME, headless: 'new',
    args: ['--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--force-color-profile=srgb', '--font-render-hinting=none',
      '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
  const pageErrors = [];
  page.on('pageerror', (e) => pageErrors.push(e.message));
  await page.goto(`${base}/media/explainer/stage.html?render=1`, { waitUntil: 'load' });
  await page.waitForFunction('window.__VS_READY__ === true', { timeout: 120000 });
  if (pageErrors.length) { console.error('page errors:', pageErrors); await browser.close(); srv.close(); process.exit(1); }

  const meta = await page.evaluate(() => ({ total: window.VS_TIMELINE.total, fps: window.VS_TIMELINE.fps, w: window.VS_TIMELINE.width, h: window.VS_TIMELINE.height }));
  const fps = meta.fps || 30;
  const allFrames = Math.ceil(meta.total * fps - 1e-6);
  const from = args.from !== undefined ? Math.max(0, parseInt(args.from, 10)) : 0;
  const to = args.to !== undefined ? Math.min(allFrames - 1, parseInt(args.to, 10)) : allFrames - 1;
  const count = to - from + 1;
  if (!(count > 0)) { console.error('empty frame range'); await browser.close(); srv.close(); process.exit(1); }
  const out = path.resolve(args.out || path.join(ROOT, 'media', 'explainer', 'preview', 'render-test.mp4'));
  ensureDir(path.dirname(out));
  const crf = args.crf || '17';
  const preset = args.preset || 'slow';
  const jq = parseInt(args.jpeg || '94', 10);
  const withAudio = !args.noAudio;

  const ffArgs = ['-y', '-hide_banner', '-loglevel', 'error',
    '-f', 'image2pipe', '-vcodec', 'mjpeg', '-framerate', String(fps), '-i', 'pipe:0'];
  if (withAudio) {
    if (from > 0) ffArgs.push('-ss', (from / fps).toFixed(4));
    ffArgs.push('-i', AUDIO, '-map', '0:v:0', '-map', '1:a:0');
  }
  ffArgs.push('-vf', VIDEO_FILTER,
    '-c:v', 'libx264', '-preset', preset, '-crf', String(crf), '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-level', '4.1',
    '-r', String(fps), '-g', String(fps * 2), '-bf', '2', ...COLOR_FLAGS);
  if (withAudio) ffArgs.push('-c:a', 'aac', '-b:a', '192k', '-ar', '48000');
  else ffArgs.push('-an');
  ffArgs.push('-movflags', '+faststart', '-shortest', out);
  const ff = spawn('ffmpeg', ffArgs, { stdio: ['pipe', 'inherit', 'pipe'] });
  let ffErr = '';
  ff.stderr.on('data', (d) => { ffErr += d.toString(); });
  ff.stdin.on('error', () => {});

  const client = await page.createCDPSession();
  let optimize = true;
  async function grab() {
    if (optimize) {
      try {
        const r = await client.send('Page.captureScreenshot', { format: 'jpeg', quality: jq, fromSurface: true, optimizeForSpeed: true });
        return Buffer.from(r.data, 'base64');
      } catch (e) { optimize = false; }
    }
    const r = await client.send('Page.captureScreenshot', { format: 'jpeg', quality: jq, fromSurface: true });
    return Buffer.from(r.data, 'base64');
  }

  const tag = args.worker ? `[seg ${from}-${to}]` : '[render]';
  console.log(`${tag} ${count} frames (${from}..${to}) @ ${fps}fps ${meta.w}x${meta.h} -> ${out} crf=${crf} preset=${preset}`);
  const t0 = Date.now();
  try {
    for (let f = from; f <= to; f++) {
      const t = f / fps;
      await page.evaluate((tt) => { window.VS.seek(tt); }, t);
      const buf = await grab();
      if (!ff.stdin.write(buf)) await once(ff.stdin, 'drain');
      const done = f - from + 1;
      if (done % 150 === 0 || done === count) {
        const el = (Date.now() - t0) / 1000;
        const rate = done / el;
        const eta = (count - done) / rate;
        console.log(`${tag} ${done}/${count} frame ${f} (t=${t.toFixed(2)}s) ${rate.toFixed(1)} fps elapsed ${fmtDur(el)} eta ${fmtDur(eta)}`);
      }
    }
  } catch (e) {
    console.error(tag, 'failed:', e);
    try { ff.kill(); } catch (_) {}
    await browser.close(); srv.close();
    process.exit(1);
  }
  ff.stdin.end();
  const [code] = await once(ff, 'close');
  await browser.close(); srv.close();
  if (code !== 0) { console.error('ffmpeg failed (' + code + '):\n' + ffErr); process.exit(1); }
  console.log(`${tag} done ${out} ${(fs.statSync(out).size / 1048576).toFixed(1)} MB in ${fmtDur((Date.now() - t0) / 1000)}`);
}

/* Parallel render of frames [from..to]: N worker processes -> concat video -> mux audio -> optional docs copy. */
async function renderParallel(args, from, to, fps, total) {
  const workers = Math.max(1, parseInt(args.workers || '4', 10));
  const full = from === 0 && to === Math.ceil(total * fps - 1e-6) - 1;
  const out = path.resolve(args.out || (full ? 'D:\\VoltStore_Explainer_1080p.mp4' : path.join(ROOT, 'media', 'explainer', 'preview', 'render-test.mp4')));
  ensureDir(path.dirname(out));
  const tmp = path.join(os.tmpdir(), 'vs-render-' + Date.now());
  fs.mkdirSync(tmp, { recursive: true });
  const segFiles = [];
  const jobs = [];
  const count = to - from + 1;
  const base = Math.floor(count / workers), rem = count % workers;
  let f = from;
  console.log(`[render] parallel ${count} frames (${from}..${to}) @ ${fps}fps of ${total}s with ${workers} workers -> ${out}`);
  for (let w = 0; w < workers; w++) {
    const n = base + (w < rem ? 1 : 0);
    if (n <= 0) break;
    const a = f, b = f + n - 1; f += n;
    const segFile = path.join(tmp, `seg${String(w).padStart(2, '0')}.mp4`);
    segFiles.push(segFile);
    const childArgs = [__filename, '--worker', '--from', String(a), '--to', String(b), '--out', segFile, '--no-audio', '--no-copy'];
    ['crf', 'preset', 'jpeg'].forEach((k) => { if (args[k] !== undefined) childArgs.push('--' + k, String(args[k])); });
    jobs.push(run(process.execPath, childArgs));
  }
  const t0 = Date.now();
  const codes = await Promise.all(jobs);
  if (codes.some((c) => c !== 0)) { console.error('[render] worker failed', codes); process.exit(1); }
  console.log(`[render] all workers done in ${fmtDur((Date.now() - t0) / 1000)}; concat + mux…`);
  const list = path.join(tmp, 'list.txt');
  fs.writeFileSync(list, segFiles.map((s) => `file '${s.replace(/\\/g, '/')}'`).join('\n') + '\n');
  let code;
  if (args.noAudio) {
    code = await run('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', '-movflags', '+faststart', out]);
  } else {
    const aArgs = from > 0 ? ['-ss', (from / fps).toFixed(4)] : [];
    code = await run('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list,
      ...aArgs, '-i', AUDIO, '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
      '-movflags', '+faststart', '-shortest', out]);
  }
  if (code !== 0) { console.error('[render] concat/mux failed'); process.exit(1); }
  const st = fs.statSync(out);
  console.log(`[render] done: ${out} ${(st.size / 1048576).toFixed(1)} MB total ${fmtDur((Date.now() - t0) / 1000)}`);
  if (full && !args.noCopy) {
    const docs = path.join(ROOT, 'docs', 'VoltStore_Explainer_1080p.mp4');
    fs.mkdirSync(path.dirname(docs), { recursive: true });
    fs.copyFileSync(out, docs);
    console.log(`[render] copied to ${docs} (${(fs.statSync(docs).size / 1048576).toFixed(1)} MB)`);
  }
  try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) {}
}

(async () => {
  const args = parseArgs(process.argv.slice(2));
  if (args.worker) { await renderSegment(args); return; }
  const hasRange = args.from !== undefined || args.to !== undefined;
  const workers = parseInt(args.workers || '4', 10);
  if (args.parallel || (!hasRange && args.out === undefined)) {
    // probe the timeline in a tiny page, then fan out (or single-render if workers=1)
    const srv = await serve();
    const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox', '--disable-gpu'] });
    const page = await browser.newPage();
    await page.goto(`http://127.0.0.1:${srv.address().port}/media/explainer/stage.html?render=1`, { waitUntil: 'load' });
    await page.waitForFunction('window.__VS_READY__ === true', { timeout: 120000 });
    const meta = await page.evaluate(() => ({ total: window.VS_TIMELINE.total, fps: window.VS_TIMELINE.fps }));
    await browser.close(); srv.close();
    const fps = meta.fps || 30;
    const allFrames = Math.ceil(meta.total * fps - 1e-6);
    const from = args.from !== undefined ? Math.max(0, parseInt(args.from, 10)) : 0;
    const to = args.to !== undefined ? Math.min(allFrames - 1, parseInt(args.to, 10)) : allFrames - 1;
    const full = from === 0 && to === allFrames - 1;
    if (workers <= 1 || (args.parallel && parseInt(args.workers || '0', 10) === 1)) {
      const out = args.out || (full ? 'D:\\VoltStore_Explainer_1080p.mp4' : path.join(ROOT, 'media', 'explainer', 'preview', 'render-test.mp4'));
      await renderSegment({ ...args, from, to, out });
      if (full && !args.noCopy) {
        const docs = path.join(ROOT, 'docs', 'VoltStore_Explainer_1080p.mp4');
        fs.mkdirSync(path.dirname(docs), { recursive: true });
        fs.copyFileSync(out, docs);
        console.log(`[render] copied to ${docs}`);
      }
    } else {
      await renderParallel(args, from, to, fps, meta.total);
    }
    return;
  }
  await renderSegment(args);
})();
