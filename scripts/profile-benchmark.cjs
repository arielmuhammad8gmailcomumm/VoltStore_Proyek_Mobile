#!/usr/bin/env node
/**
 * Benchmark mikro jalur panas (hot path) JavaScript VoltStore.
 *
 * Dijalankan di Node (mesin pengembangan) karena perangkat Android fisik tidak
 * terhubung pada Tahap 4. Hasil TIDAK mewakili FPS/CPU perangkat secara
 * langsung, tetapi mengukur biaya relatif fungsi murni yang dipanggil di
 * setiap render daftar (format mata uang, tanggal, kontras warna, filter stok).
 *
 * Pemakaian: node scripts/profile-benchmark.cjs [--out docs/evidence/profiling-benchmark.json]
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
const OUT = outIdx >= 0 ? args[outIdx + 1] : 'docs/evidence/profiling-benchmark.json';
const QUICK = args.includes('--quick');

function importTs(rel) {
  return import(pathToFileURL(path.join(ROOT, rel)).href);
}

function quantile(sorted, q) {
  if (sorted.length === 0) return 0;
  const pos = (sorted.length - 1) * q;
  const base = Math.floor(pos);
  const rest = pos - base;
  if (sorted[base + 1] !== undefined) {
    return sorted[base] + rest * (sorted[base + 1] - sorted[base]);
  }
  return sorted[base];
}

/**
 * Jalankan `fn` berulang sebanyak `iterations`, dibagi ke `samples` blok agar
 * persentil (p95/p99) dapat dihitung dari waktu per-operasi tiap blok.
 */
function bench(name, fn, { iterations, samples = 15 } = {}) {
  const iters = iterations ?? (QUICK ? 2000 : 20000);
  // warmup JIT
  for (let i = 0; i < Math.min(2000, iters); i++) fn(i);

  const perBlock = Math.max(1, Math.floor(iters / samples));
  const blocks = [];
  const startAll = process.hrtime.bigint();
  for (let s = 0; s < samples; s++) {
    const t0 = process.hrtime.bigint();
    for (let i = 0; i < perBlock; i++) fn(i);
    const t1 = process.hrtime.bigint();
    blocks.push(Number(t1 - t0) / perBlock / 1000); // mikrodetik per operasi
  }
  const totalNs = Number(process.hrtime.bigint() - startAll);
  const totalOps = perBlock * samples;
  blocks.sort((a, b) => a - b);

  return {
    name,
    iterations: totalOps,
    total_ms: +(totalNs / 1e6).toFixed(3),
    ops_per_sec: Math.round(totalOps / (totalNs / 1e9)),
    mean_us: +(blocks.reduce((a, b) => a + b, 0) / blocks.length).toFixed(4),
    median_us: +quantile(blocks, 0.5).toFixed(4),
    p95_us: +quantile(blocks, 0.95).toFixed(4),
    p99_us: +quantile(blocks, 0.99).toFixed(4),
  };
}

async function main() {
  const utils = await importTs('src/lib/utils.ts');
  const color = await importTs('src/lib/color.ts');

  // Data sintetis menyerupai daftar produk & transaksi toko (100 item).
  const N = 100;
  const products = Array.from({ length: N }, (_, i) => ({
    id: `p${i}`,
    name: `Produk Listrik ${i}`,
    brand: i % 3 === 0 ? 'Volt' : 'Power',
    specification: `${i}W`,
    barcode: `899${String(i).padStart(10, '0')}`,
    stock_quantity: i % 12,
    min_stock: 5,
    sale_price: 1500 * ((i % 20) + 1),
  }));
  const cartItems = products.slice(0, 30).map((product, i) => ({ product, quantity: (i % 4) + 1 }));
  const salesRows = Array.from({ length: 500 }, (_, i) => ({
    created_at: new Date(2026, 11, 1 + (i % 25), i % 24, i % 60).toISOString(),
    total: 10000 + i * 250,
  }));

  const results = [];

  results.push(
    bench('formatCurrency (Rp, id-ID)', (i) => utils.formatCurrency(products[i % N].sale_price * 1000))
  );
  results.push(bench('formatNumber (id-ID)', (i) => utils.formatNumber(products[i % N].sale_price * (i + 1))));
  results.push(bench('formatDate (id-ID)', (i) => utils.formatDate(salesRows[i % salesRows.length].created_at)));
  results.push(bench('formatDateTime (id-ID)', (i) => utils.formatDateTime(salesRows[i % salesRows.length].created_at)));
  results.push(bench('initials', (i) => utils.initials(products[i % N].name)));
  results.push(bench('errorMessage (Error)', (i) => utils.errorMessage(new Error(`FORBIDDEN: pesan ${i}`))));
  results.push(bench('hexToRgb', (i) => color.hexToRgb(i % 2 === 0 ? '#2563EB' : '#0F172A')));
  results.push(bench('contrastRatio (WCAG)', () => color.contrastRatio('#0F172A', '#F5F7FA')));
  results.push(bench('meetsWCAG', (i) => color.meetsWCAG(i % 2 === 0 ? '#15803D' : '#B91C1C', '#DCFCE7')));

  // Simulasi kerja layar: subtotal keranjang 30 item.
  results.push(
    bench('subtotal keranjang 30 item (reduce)', () =>
      cartItems.reduce((sum, it) => sum + Number(it.product.sale_price) * it.quantity, 0)
    )
  );

  // Simulasi filter daftar produk (pencarian 4 kolom + stok kritis), 100 item.
  results.push(
    bench('filter produk 100 item (kata kunci + stok kritis)', (i) => {
      const kw = (i % 2 === 0 ? 'listrik' : 'power').toLowerCase();
      const out = [];
      for (const p of products) {
        const match =
          p.name.toLowerCase().includes(kw) ||
          p.brand.toLowerCase().includes(kw) ||
          p.specification.toLowerCase().includes(kw) ||
          p.barcode.toLowerCase().includes(kw);
        if (match && p.stock_quantity <= p.min_stock) out.push(p);
      }
      return out.length;
    })
  );

  // Simulasi agregasi laporan penjualan 500 baris per tanggal lokal.
  results.push(
    bench('agregasi laporan 500 penjualan per tanggal lokal', () => {
      const map = new Map();
      for (const row of salesRows) {
        const d = new Date(row.created_at);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        const cur = map.get(key) ?? { date: key, revenue: 0, transactions: 0 };
        cur.revenue += Number(row.total);
        cur.transactions += 1;
        map.set(key, cur);
      }
      return map.size;
    })
  );

  const cpus = os.cpus();
  const payload = {
    generated_at: new Date().toISOString(),
    environment: {
      description: 'Node.js di mesin pengembangan (bukan perangkat Android fisik)',
      node: process.version,
      platform: `${os.platform()} ${os.release()} (${os.arch()})`,
      cpu: cpus[0] ? cpus[0].model.trim() : 'tidak diketahui',
      cpu_count: cpus.length,
      total_memory_mb: Math.round(os.totalmem() / 1024 / 1024),
      quick_mode: QUICK,
    },
    results,
  };

  const outPath = path.join(ROOT, OUT);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(payload, null, 2) + '\n', 'utf8');

  console.log('=== BENCHMARK MIKRO VOLTSTORE ===');
  console.log(`Node ${process.version} | ${payload.environment.cpu} | ${payload.environment.cpu_count} logical CPU`);
  console.log('');
  console.log('Operasi'.padEnd(46) + 'ops/dtk'.padStart(11) + 'mean(us)'.padStart(10) + 'p95(us)'.padStart(10) + 'p99(us)'.padStart(10));
  console.log('-'.repeat(87));
  for (const r of results) {
    console.log(
      r.name.padEnd(46) +
        String(r.ops_per_sec).padStart(11) +
        r.mean_us.toFixed(3).padStart(10) +
        r.p95_us.toFixed(3).padStart(10) +
        r.p99_us.toFixed(3).padStart(10)
    );
  }
  console.log('');
  console.log(`Bukti JSON: ${OUT}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
