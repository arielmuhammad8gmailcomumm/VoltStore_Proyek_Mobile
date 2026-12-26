/* eslint-disable */
/**
 * Audit keamanan statis VoltStore (Tahap 4).
 *
 * Memeriksa (tanpa koneksi ke Supabase):
 *  1. Setiap tabel di 0001_schema.sql mengaktifkan Row Level Security di 0002_rls.sql.
 *  2. audit_logs tidak memiliki policy INSERT/UPDATE/DELETE (append-only via function).
 *  3. Seluruh fungsi SECURITY DEFINER memiliki `set search_path`.
 *  4. Fungsi bisnis (RPC) memeriksa auth.uid() dan role pemanggil.
 *  5. Helper internal (log_audit, notify_user, notify_role) di-revoke dari public/anon/authenticated.
 *  6. Tidak ada service_role key / secret hardcoded di folder src/.
 *  7. .env diabaikan .gitignore dan tidak ter-track git.
 *
 * Pemakaian: node scripts/audit-security.cjs [--out nama-file.json] [--check]
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const EVIDENCE = path.join(ROOT, 'docs', 'evidence');
const args = process.argv.slice(2);
const outArgIdx = args.indexOf('--out');
const OUT_NAME = outArgIdx >= 0 && args[outArgIdx + 1] ? args[outArgIdx + 1] : 'security-audit.json';
const CHECK = args.includes('--check');

const MIG = path.join(ROOT, 'supabase', 'migrations');

function readMigrations() {
  const schema = fs.readFileSync(path.join(MIG, '0001_schema.sql'), 'utf8');
  const rls = fs.readFileSync(path.join(MIG, '0002_rls.sql'), 'utf8');
  const fn = fs.readFileSync(path.join(MIG, '0003_functions.sql'), 'utf8');
  return { schema, rls, fn, all: [schema, rls, fn].join('\n') };
}

/** Ambil blok "create or replace function public.nama(...) ... $$;" secara lengkap. */
function extractFunctions(sql) {
  const fns = [];
  const re = /create\s+(?:or\s+replace\s+)?function\s+public\.([a-z0-9_]+)\s*\(([\s\S]*?)\)\s*returns[\s\S]*?\$\$([\s\S]*?)\$\$\s*;/gi;
  let m;
  while ((m = re.exec(sql))) {
    const whole = m[0];
    fns.push({
      name: m[1],
      args: m[2].replace(/\s+/g, ' ').trim(),
      body: m[3],
      whole,
      securityDefiner: /security\s+definer/i.test(whole),
      hasSearchPath: /set\s+search_path\s*=/i.test(whole),
    });
  }
  return fns;
}

function walkSrc(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkSrc(full, acc);
    else if (/\.(ts|tsx|js|jsx|json)$/.test(entry.name)) acc.push(full);
  }
  return acc;
}

function main() {
  const { schema, rls, fn } = readMigrations();
  const checks = [];
  const add = (id, title, pass, detail) => checks.push({ id, title, pass: !!pass, detail });

  // ---------- 1. RLS seluruh tabel ----------
  const tables = [...schema.matchAll(/create\s+table\s+(?:if\s+not\s+exists\s+)?public\.([a-z0-9_]+)/gi)].map((m) => m[1]);
  const rlsEnabled = new Set(
    [...rls.matchAll(/alter\s+table\s+public\.([a-z0-9_]+)\s+enable\s+row\s+level\s+security/gi)].map((m) => m[1])
  );
  const tablesWithoutRls = tables.filter((t) => !rlsEnabled.has(t));
  add(
    'RLS-01',
    'Seluruh tabel mengaktifkan Row Level Security',
    tables.length > 0 && tablesWithoutRls.length === 0,
    `${tables.length} tabel terdeteksi; ${rlsEnabled.size} mengaktifkan RLS; tanpa RLS: ${tablesWithoutRls.join(', ') || '-'}`
  );

  // ---------- 2. audit_logs append-only ----------
  const auditPolicies = [...rls.matchAll(/create\s+policy\s+"?([a-z0-9_]+)"?\s+on\s+public\.audit_logs\s+for\s+([a-z]+)/gi)].map((m) => ({
    name: m[1],
    op: m[2].toLowerCase(),
  }));
  const auditWrite = auditPolicies.filter((p) => ['insert', 'update', 'delete', 'all'].includes(p.op));
  add(
    'RLS-02',
    'audit_logs tidak dapat ditulis langsung oleh client (append-only)',
    auditWrite.length === 0 && auditPolicies.some((p) => p.op === 'select'),
    `policy audit_logs: ${auditPolicies.map((p) => `${p.name}(${p.op})`).join(', ') || 'tidak ada'}`
  );

  // ---------- 3. SECURITY DEFINER + search_path ----------
  const fns = extractFunctions(fn);
  const definerFns = fns.filter((f) => f.securityDefiner);
  const withoutSearchPath = definerFns.filter((f) => !f.hasSearchPath);
  add(
    'FN-01',
    'Semua fungsi SECURITY DEFINER menetapkan search_path',
    definerFns.length > 0 && withoutSearchPath.length === 0,
    `${definerFns.length} fungsi SECURITY DEFINER; tanpa search_path: ${withoutSearchPath.map((f) => f.name).join(', ') || '-'}`
  );

  // ---------- 4. RPC memeriksa auth.uid() + role ----------
  const rpcNames = [
    'complete_sale',
    'receive_purchase',
    'request_cancellation',
    'review_cancellation',
    'request_stock_correction',
    'review_stock_correction',
    'adjust_stock',
  ];
  const rpcReport = rpcNames.map((name) => {
    const f = fns.find((x) => x.name === name);
    const hasAuthUid = !!f && /auth\.uid\(\)/i.test(f.body);
    const hasRoleCheck = !!f && /role\s*(<>|!=|=|in)\s*'?(owner|cashier|warehouse)?/i.test(f.body) && /raise\s+exception\s+'FORBIDDEN/i.test(f.body);
    const hasUnauth = !!f && /raise\s+exception\s+'UNAUTHENTICATED/i.test(f.body);
    return { name, exists: !!f, hasAuthUid, hasRoleCheck, hasUnauth, pass: !!f && hasAuthUid && hasRoleCheck && hasUnauth };
  });
  add(
    'FN-02',
    '7 RPC bisnis memeriksa auth.uid() dan role pemanggil',
    rpcReport.every((r) => r.pass),
    rpcReport.map((r) => `${r.name}:${r.pass ? 'OK' : 'GAGAL'}`).join(', ')
  );

  // ---------- 5. Helper internal di-revoke ----------
  const helpers = ['log_audit', 'notify_user', 'notify_role'];
  const revokeReport = helpers.map((name) => {
    const re = new RegExp(`revoke\\s+execute\\s+on\\s+function\\s+public\\.${name}\\s*\\([^)]*\\)\\s+from\\s+[^;]*\\bpublic\\b[^;]*\\banon\\b[^;]*\\bauthenticated\\b`, 'i');
    return { name, pass: re.test(fn) };
  });
  add(
    'FN-03',
    'Helper internal di-revoke dari public, anon, authenticated',
    revokeReport.every((r) => r.pass),
    revokeReport.map((r) => `${r.name}:${r.pass ? 'OK' : 'GAGAL'}`).join(', ')
  );

  // ---------- 6. Tidak ada secret hardcoded di src/ ----------
  const srcFiles = walkSrc(path.join(ROOT, 'src'));
  const secretPatterns = [
    { name: 'service_role', re: /service_role/i },
    { name: 'supabase-service-key-env', re: /SUPABASE_SERVICE_ROLE|SERVICE_ROLE_KEY/i },
    { name: 'jwt-like-token', re: /eyJhbGciOiJ[A-Za-z0-9_-]{10,}/ },
    { name: 'sk-key', re: /\bsk-[A-Za-z0-9]{20,}/ },
  ];
  const secretHits = [];
  for (const file of srcFiles) {
    const text = fs.readFileSync(file, 'utf8');
    for (const p of secretPatterns) {
      if (p.re.test(text)) secretHits.push({ file: path.relative(ROOT, file).replace(/\\/g, '/'), pattern: p.name });
    }
  }
  add(
    'SEC-01',
    'Tidak ada service_role key / secret hardcoded di src/',
    secretHits.length === 0,
    secretHits.length === 0 ? `${srcFiles.length} file dipindai, tidak ada temuan` : JSON.stringify(secretHits)
  );

  // ---------- 7. .env diabaikan & tidak ter-track ----------
  const gitignore = fs.readFileSync(path.join(ROOT, '.gitignore'), 'utf8');
  const envIgnored = /^\.env(\.local|\.\*\.local)?$/m.test(gitignore);
  let envTracked = false;
  try {
    const tracked = execSync('git ls-files .env .env.local', { cwd: ROOT, encoding: 'utf8' }).trim();
    envTracked = tracked.length > 0;
  } catch {
    envTracked = false;
  }
  add(
    'SEC-02',
    '.env diabaikan .gitignore dan tidak ter-track Git',
    envIgnored && !envTracked,
    `gitignore=${envIgnored ? 'ya' : 'tidak'}; ter-track=${envTracked ? 'ya' : 'tidak'}`
  );

  // ---------- 8. Config klien hanya memakai kunci publishable/anon ----------
  const configTs = fs.readFileSync(path.join(ROOT, 'src', 'constants', 'config.ts'), 'utf8');
  const usesPublishable = /EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY/.test(configTs) && /EXPO_PUBLIC_SUPABASE_URL/.test(configTs);
  add(
    'SEC-03',
    'Konfigurasi klien hanya membaca EXPO_PUBLIC_SUPABASE_URL & publishable/anon key',
    usesPublishable,
    usesPublishable ? 'src/constants/config.ts memakai env publishable' : 'pola env tidak dikenali'
  );

  // ---------- 9. Storage token memakai SecureStore di native ----------
  const storageTs = fs.readFileSync(path.join(ROOT, 'src', 'lib', 'storage.ts'), 'utf8');
  const usesSecureStore = /SecureStore\.(getItemAsync|setItemAsync|deleteItemAsync)/.test(storageTs);
  add(
    'SEC-04',
    'Token sesi disimpan di Expo SecureStore pada perangkat native',
    usesSecureStore,
    usesSecureStore ? 'secureStorage memakai expo-secure-store' : 'SecureStore tidak ditemukan'
  );

  // ---------- 10. Migrasi tidak memberi policy tulis berlebih pada tabel transaksi ----------
  const writeOpsOnSales = [...rls.matchAll(/create\s+policy\s+"?([a-z0-9_]+)"?\s+on\s+public\.(sales|sale_items)\s+for\s+(insert|update|delete|all)/gi)].map((m) => `${m[2]}:${m[1]}`);
  add(
    'RLS-03',
    'Tabel sales & sale_items tidak memiliki policy tulis langsung (hanya via RPC)',
    writeOpsOnSales.length === 0,
    writeOpsOnSales.length === 0 ? 'tidak ada policy tulis langsung' : writeOpsOnSales.join(', ')
  );

  const summary = {
    checks: checks.length,
    passed: checks.filter((c) => c.pass).length,
    failed: checks.filter((c) => !c.pass).length,
    score: Math.round((checks.filter((c) => c.pass).length / checks.length) * 100),
    passedAll: checks.every((c) => c.pass),
  };

  const result = {
    generatedAt: new Date().toISOString(),
    tool: 'scripts/audit-security.cjs',
    mode: 'static (tanpa koneksi Supabase live)',
    summary,
    tables: { total: tables.length, rlsEnabled: rlsEnabled.size, list: tables },
    functions: fns.map((f) => ({ name: f.name, securityDefiner: f.securityDefiner, hasSearchPath: f.hasSearchPath })),
    rpc: rpcReport,
    checks,
  };

  fs.mkdirSync(EVIDENCE, { recursive: true });
  fs.writeFileSync(path.join(EVIDENCE, OUT_NAME), JSON.stringify(result, null, 2));

  console.log('=== AUDIT KEAMANAN STATIS VOLTSTORE ===');
  for (const c of checks) console.log(`  ${c.pass ? 'LULUS' : 'GAGAL'}  [${c.id}] ${c.title} — ${c.detail}`);
  console.log(`Skor: ${summary.score}/100 (${summary.passed}/${summary.checks} kontrol lulus)`);
  console.log('Bukti JSON:', path.relative(ROOT, path.join(EVIDENCE, OUT_NAME)));

  if (CHECK && !summary.passedAll) process.exit(1);
}

main();
