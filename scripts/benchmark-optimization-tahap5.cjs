#!/usr/bin/env node
/**
 * Benchmark perbandingan Tahap 5: implementasi formatter LAMA (Tahap 4, membuat
 * Intl/toLocale* di setiap panggilan) vs implementasi BARU (Tahap 5, formatter
 * Intl di-cache di tingkat modul).
 *
 * Kedua implementasi diukur bergantian dalam proses yang sama agar adil
 * terhadap kondisi CPU, lalu diverifikasi menghasilkan string identik.
 *
 * Pemakaian: node scripts/benchmark-optimization-tahap5.cjs [--out docs/evidence/optimization-benchmark.json]
 */
'use strict';
/* global __dirname */

const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { pathToFileURL } = require('node:url');

const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const outIdx = args.indexOf('--out');
const OUT = outIdx >= 0 ? args[outIdx + 1] : 'docs/evidence/optimization-benchmark.json';

function quantile(sorted, q) {
  if (sorted.length === 0) return 0;
  const pos = (sorted.length - 1) * q;
  const base = Math.floor(pos);
  const rest = pos - base;
  if (sorted[base + 1] !== undefined) return sorted[base] + rest * (sorted[base + 1] - sorted[base]);
  return sorted[base];
}

const stats = (blocks) => {
  const sorted = [...blocks].sort((a, b) => a - b);
  const mean = sorted.reduce((a, b) => a + b, 0) / sorted.length;
  return {
    mean_us: +mean.toFixed(4),
    median_us: +quantile(sorted, 0.5).toFixed(4),
    p95_us: +quantile(sorted, 0.95).toFixed(4),
    p99_us: +quantile(sorted, 0.99).toFixed(4),
  };
};

const ROUNDS = 9; // blok per implementasi
const PER_BLOCK = 4000;
const WARMUP = 2000;

/** Ukur `fn` sebanyak `blocks` blok; kembalikan array mikrodetik/operasi tiap blok. */
function measure(fn, blocks = ROUNDS, perBlock = PER_BLOCK) {
  for (let i = 0; i < WARMUP; i++) fn(i);
  const out = [];
  for (let b = 0; b < blocks; b++) {
    const t0 = process.hrtime.bigint();
    for (let i = 0; i < perBlock; i++) fn(i);
    const t1 = process.hrtime.bigint();
    out.push(Number(t1 - t0) / perBlock / 1000);
  }
  return out;
}

async function main() {
  const utils = await import(pathToFileURL(path.join(ROOT, 'src/lib/utils.ts')).href);

  // Implementasi LAMA (disalin dari src/lib/utils.ts Tahap 4, commit dc3e377).
  const lama = {
    formatCurrency(value) {
      const n = typeof value === 'string' ? Number(value) : value;
      if (n == null || Number.isNaN(n)) return 'Rp0';
      return 'Rp' + Math.round(n).toLocaleString('id-ID');
    },
    formatNumber(value) {
      const n = typeof value === 'string' ? Number(value) : value;
      if (n == null || Number.isNaN(n)) return '0';
      return Number(n).toLocaleString('id-ID', { maximumFractionDigits: 2 });
    },
    formatDate(value) {
      if (!value) return '-';
      const d = typeof value === 'string' ? new Date(value) : value;
      if (Number.isNaN(d.getTime())) return '-';
      return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
    },
    formatDateTime(value) {
      if (!value) return '-';
      const d = typeof value === 'string' ? new Date(value) : value;
      if (Number.isNaN(d.getTime())) return '-';
      return (
        d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) +
        ' ' +
        d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
      );
    },
    formatTime(value) {
      if (!value) return '-';
      const d = typeof value === 'string' ? new Date(value) : value;
      if (Number.isNaN(d.getTime())) return '-';
      return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    },
  };

  // Data uji identik dengan skrip profiling Tahap 4.
  const prices = Array.from({ length: 100 }, (_, i) => 1500 * ((i % 20) + 1) * 1000);
  const dates = Array.from({ length: 100 }, (_, i) =>
    new Date(2026, 11, 1 + (i % 25), i % 24, i % 60).toISOString()
  );

  const cases = [
    {
      name: 'formatCurrency (Rp, id-ID)',
      oldFn: (i) => lama.formatCurrency(prices[i % prices.length]),
      newFn: (i) => utils.formatCurrency(prices[i % prices.length]),
    },
    {
      name: 'formatNumber (id-ID)',
      oldFn: (i) => lama.formatNumber(prices[i % prices.length] * (i + 1)),
      newFn: (i) => utils.formatNumber(prices[i % prices.length] * (i + 1)),
    },
    {
      name: 'formatDate (id-ID)',
      oldFn: (i) => lama.formatDate(dates[i % dates.length]),
      newFn: (i) => utils.formatDate(dates[i % dates.length]),
    },
    {
      name: 'formatDateTime (id-ID)',
      oldFn: (i) => lama.formatDateTime(dates[i % dates.length]),
      newFn: (i) => utils.formatDateTime(dates[i % dates.length]),
    },
    {
      name: 'formatTime (id-ID)',
      oldFn: (i) => lama.formatTime(dates[i % dates.length]),
      newFn: (i) => utils.formatTime(dates[i % dates.length]),
    },
  ];

  const results = [];
  for (const c of cases) {
    // Verifikasi keluaran identik untuk seluruh data uji + nilai tepi.
    const probes = [
      ...prices,
      ...dates,
      null,
      undefined,
      0,
      NaN,
      'tidak-valid',
    ];
    let identical = true;
    for (let i = 0; i < probes.length; i++) {
      const a = c.oldFn(i);
      const b = c.newFn(i);
      if (a !== b) {
        identical = false;
        console.error('MISMATCH', c.name, probes[i], JSON.stringify(a), JSON.stringify(b));
        break;
      }
    }

    // Blok pengukuran bergantian (lama, baru) agar adil terhadap suhu/frekuensi CPU.
    const oldBlocks = [];
    const newBlocks = [];
    for (let r = 0; r < ROUNDS; r++) {
      oldBlocks.push(...measure(c.oldFn, 1, PER_BLOCK));
      newBlocks.push(...measure(c.newFn, 1, PER_BLOCK));
    }
    const o = stats(oldBlocks);
    const n = stats(newBlocks);
    const speedupMean = +(o.mean_us / n.mean_us).toFixed(2);
    const speedupMedian = +(o.median_us / n.median_us).toFixed(2);
    results.push({
      name: c.name,
      identical_output: identical,
      iterations_per_impl: ROUNDS * PER_BLOCK,
      old: { ...o, ops_per_sec: Math.round(1e6 / o.mean_us) },
      new: { ...n, ops_per_sec: Math.round(1e6 / n.mean_us) },
      speedup_mean: speedupMean,
      speedup_median: speedupMedian,
    });
  }

  const cpus = os.cpus();
  const payload = {
    generated_at: new Date().toISOString(),
    description:
      'Perbandingan dalam satu proses: formatter Intl lama (dibuat ulang tiap panggilan) vs formatter Intl di-cache (Tahap 5)',
    environment: {
      node: process.version,
      platform: `${os.platform()} ${os.release()} (${os.arch()})`,
      cpu: cpus[0] ? cpus[0].model.trim() : 'tidak diketahui',
      cpu_count: cpus.length,
      total_memory_mb: Math.round(os.totalmem() / 1024 / 1024),
    },
    design: { rounds: ROUNDS, per_block: PER_BLOCK, warmup: WARMUP, interleaved: true },
    results,
  };

  const outPath = path.join(ROOT, OUT);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(payload, null, 2) + '\n', 'utf8');

  console.log('=== BENCHMARK OPTIMASI FORMATTER (TAHAP 5) ===');
  console.log(`Node ${process.version} | ${payload.environment.cpu} | ${payload.environment.cpu_count} logical CPU`);
  console.log('');
  console.log('Operasi'.padEnd(30) + 'Lama mean(us)'.padStart(14) + 'Baru mean(us)'.padStart(14) + 'Speedup'.padStart(9) + 'Identik'.padStart(9));
  console.log('-'.repeat(76));
  for (const r of results) {
    console.log(
      r.name.padEnd(30) +
        r.old.mean_us.toFixed(3).padStart(14) +
        r.new.mean_us.toFixed(3).padStart(14) +
        `${r.speedup_mean}x`.padStart(9) +
        (r.identical_output ? 'ya' : 'TIDAK').padStart(9)
    );
  }
  console.log('');
  console.log(`Bukti JSON: ${OUT}`);
  if (results.some((r) => !r.identical_output)) process.exitCode = 1;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
