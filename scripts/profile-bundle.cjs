#!/usr/bin/env node
/**
 * Analisis ukuran bundle hasil `npx expo export --platform android` (dist/)
 * dan audit statis pola performa / potensi kebocoran memori di src/.
 *
 * Pemakaian: node scripts/profile-bundle.cjs [--out docs/evidence/profiling-bundle.json]
 */
'use strict';
/* global __dirname */

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const SRC = path.join(ROOT, 'src');
const args = process.argv.slice(2);
const outIdx = args.indexOf('--out');
const OUT = outIdx >= 0 ? args[outIdx + 1] : 'docs/evidence/profiling-bundle.json';

function walk(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, acc);
    else acc.push(full);
  }
  return acc;
}

function extOf(file) {
  const base = path.basename(file);
  if (base.endsWith('.hbc')) return '.hbc';
  if (/\.js(\.map)?$/.test(base)) return base.endsWith('.map') ? '.js.map' : '.js';
  const i = base.lastIndexOf('.');
  return i > 0 ? base.slice(i).toLowerCase() : '(tanpa ekstensi)';
}

function analyzeBundle() {
  if (!fs.existsSync(DIST)) {
    return { available: false, reason: 'dist/ belum ada — jalankan `npx expo export --platform android` terlebih dahulu.' };
  }
  const files = walk(DIST);
  const entries = files.map((f) => {
    const st = fs.statSync(f);
    return {
      file: path.relative(DIST, f).replace(/\\/g, '/'),
      bytes: st.size,
      ext: extOf(f),
    };
  });
  const totalBytes = entries.reduce((s, e) => s + e.bytes, 0);
  const byExt = {};
  for (const e of entries) {
    const b = (byExt[e.ext] ??= { files: 0, bytes: 0 });
    b.files += 1;
    b.bytes += e.bytes;
  }
  const top = [...entries].sort((a, b) => b.bytes - a.bytes).slice(0, 15);

  // Hitung modul di bundle JS/HBC (metrik tidak resmi, hanya perkiraan kasar
  // dari jumlah deklarasi __d( / require) tidak dilakukan; kita laporkan ukuran file).
  const hbc = entries.filter((e) => e.ext === '.hbc');
  const js = entries.filter((e) => e.ext === '.js');
  const maps = entries.filter((e) => e.ext === '.js.map');
  const assets = entries.filter((e) => !['.hbc', '.js', '.js.map'].includes(e.ext));

  return {
    available: true,
    generated_at: new Date().toISOString(),
    total_files: entries.length,
    total_bytes: totalBytes,
    total_mb: +(totalBytes / 1024 / 1024).toFixed(2),
    hbc_files: hbc.length,
    hbc_bytes: hbc.reduce((s, e) => s + e.bytes, 0),
    hbc_mb: +(hbc.reduce((s, e) => s + e.bytes, 0) / 1024 / 1024).toFixed(2),
    js_files: js.length,
    js_bytes: js.reduce((s, e) => s + e.bytes, 0),
    js_map_bytes: maps.reduce((s, e) => s + e.bytes, 0),
    asset_files: assets.length,
    asset_bytes: assets.reduce((s, e) => s + e.bytes, 0),
    by_extension: Object.fromEntries(
      Object.entries(byExt)
        .sort((a, b) => b[1].bytes - a[1].bytes)
        .map(([k, v]) => [k, { files: v.files, bytes: v.bytes, kb: +(v.bytes / 1024).toFixed(1) }])
    ),
    largest_files: top.map((e) => ({ file: e.file, bytes: e.bytes, kb: +(e.bytes / 1024).toFixed(1) })),
  };
}

/** Audit statis pola performa & manajemen resource pada source TypeScript. */
function analyzeSource() {
  const files = walk(SRC).filter((f) => /\.(ts|tsx)$/.test(f) && !f.includes(`${path.sep}__tests__${path.sep}`));
  const patterns = {
    flatlist: /<FlatList\b/g,
    scrollview: /<ScrollView\b/g,
    memo: /\bReact\.memo\b|\bmemo\(/g,
    useMemo: /\buseMemo\(/g,
    useCallback: /\buseCallback\(/g,
    useRef: /\buseRef\(/g,
    useEffect: /\buseEffect\(/g,
    setInterval: /\bsetInterval\(/g,
    setTimeout: /\bsetTimeout\(/g,
    clearInterval: /\bclearInterval\(/g,
    clearTimeout: /\bclearTimeout\(/g,
    addEventListener: /addEventListener\(/g,
    removeListenerOrUnsubscribe: /\.remove\(\)|\.unsubscribe\(\)|removeEventListener\(/g,
    consoleLog: /\bconsole\.(log|warn|error|debug)\(/g,
    selectStar: /\.select\(\s*['"]\*['"]/g,
    expoImage: /\bfrom ['"]expo-image['"]/g,
    rnImage: /\bImage\b.*from ['"]react-native['"]/g,
  };
  const counts = {};
  const details = {};
  for (const key of Object.keys(patterns)) {
    counts[key] = 0;
    details[key] = [];
  }
  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8');
    const rel = path.relative(ROOT, file).replace(/\\/g, '/');
    for (const key of Object.keys(patterns)) {
      const re = patterns[key];
      re.lastIndex = 0;
      let m;
      while ((m = re.exec(text)) !== null) {
        counts[key] += 1;
        if (['setInterval', 'consoleLog', 'selectStar', 'rnImage'].includes(key)) {
          const line = text.slice(0, m.index).split('\n').length;
          details[key].push(`${rel}:${line}`);
        }
      }
    }
  }

  // Daftar hook yang memakai timer/listener: pastikan ada pembersihan.
  const hookFiles = files.filter((f) => f.replace(/\\/g, '/').includes('/hooks/'));
  const hookCleanup = hookFiles.map((f) => {
    const text = fs.readFileSync(f, 'utf8');
    return {
      file: path.relative(ROOT, f).replace(/\\/g, '/'),
      timers: (text.match(/\bsetTimeout\(|\bsetInterval\(/g) ?? []).length,
      cleanups: (text.match(/clearTimeout\(|clearInterval\(|return \(\) =>|unsubscribe\(\)|mounted = false/g) ?? []).length,
    };
  });

  return {
    source_files_scanned: files.length,
    counts,
    details,
    hooks_cleanup: hookCleanup,
  };
}

function main() {
  const payload = {
    bundle: analyzeBundle(),
    source_audit: analyzeSource(),
  };
  const outPath = path.join(ROOT, OUT);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(payload, null, 2) + '\n', 'utf8');

  console.log('=== ANALISIS BUNDLE & PERFORMA STATIS VOLTSTORE ===');
  const b = payload.bundle;
  if (b.available) {
    console.log(`Total file      : ${b.total_files}`);
    console.log(`Total ukuran    : ${b.total_mb} MB (${b.total_bytes} byte)`);
    console.log(`Bytecode HBC    : ${b.hbc_files} file, ${b.hbc_mb} MB`);
    console.log(`Bundle JS       : ${b.js_files} file, ${(b.js_bytes / 1024).toFixed(1)} KB (+ source map ${(b.js_map_bytes / 1024 / 1024).toFixed(2)} MB)`);
    console.log(`Aset            : ${b.asset_files} file, ${(b.asset_bytes / 1024).toFixed(1)} KB`);
    console.log('Per ekstensi    :');
    for (const [ext, v] of Object.entries(b.by_extension)) {
      console.log(`  ${ext.padEnd(12)} ${String(v.files).padStart(4)} file  ${String(v.kb).padStart(10)} KB`);
    }
    console.log('File terbesar   :');
    for (const f of b.largest_files.slice(0, 8)) {
      console.log(`  ${String(f.kb).padStart(10)} KB  ${f.file}`);
    }
  } else {
    console.log(`Bundle: ${b.reason}`);
  }
  console.log('');
  const s = payload.source_audit;
  console.log(`Source dipindai : ${s.source_files_scanned} file`);
  console.log(`FlatList=${s.counts.flatlist} ScrollView=${s.counts.scrollview} memo=${s.counts.memo} useMemo=${s.counts.useMemo} useCallback=${s.counts.useCallback}`);
  console.log(`useEffect=${s.counts.useEffect} setTimeout=${s.counts.setTimeout} setInterval=${s.counts.setInterval} clearTimeout=${s.counts.clearTimeout} clearInterval=${s.counts.clearInterval}`);
  console.log(`addEventListener=${s.counts.addEventListener} remove/unsubscribe=${s.counts.removeListenerOrUnsubscribe} console.*=${s.counts.consoleLog} select('*')=${s.counts.selectStar}`);
  console.log(`Bukti JSON: ${OUT}`);
}

main();
