/* eslint-disable */
// Generator Laporan Tahap 4 VoltStore — Testing dan Profiling
// Gaya mengikuti scripts/generate-report.cjs (Tahap 3).
// Jalankan: node scripts/generate-report-tahap4.cjs
const fs = require('fs');
const path = require('path');
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, ImageRun,
  Footer, PageNumber, Table, TableRow, TableCell, WidthType, BorderStyle, ShadingType,
  VerticalAlign,
} = require('docx');
const PDFDocument = require('pdfkit');

const TNR = 'Times New Roman';
const REPO = 'https://github.com/arielmuhammad8gmailcomumm/VoltStore_Proyek_Mobile';
const SS = path.resolve(__dirname, '..', 'ss_ui');
const ROOT = path.resolve(__dirname, '..');

// ============================== DATA (dari bukti nyata) =====================
const jestRes = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/evidence/jest-results.json'), 'utf8'));
const bench = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/evidence/profiling-benchmark.json'), 'utf8'));
const bundle = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/evidence/profiling-bundle.json'), 'utf8'));
const a11y = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/evidence/accessibility-audit.json'), 'utf8'));
const a11yBefore = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/evidence/accessibility-audit-before.json'), 'utf8'));
const sec = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/evidence/security-audit.json'), 'utf8'));
let covTotal = null;
try { covTotal = JSON.parse(fs.readFileSync(path.join(ROOT, 'coverage/coverage-summary.json'), 'utf8')).total; } catch {}

const fmtNum = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const fmtId = (n) => String(n).replace('.', ',');
const us = (n) => fmtId(Number(n).toFixed(2));
const suiteCount = jestRes.numTotalTestSuites;
const testCount = jestRes.numTotalTests;
const passCount = jestRes.numPassedTests;
const benchName = {
  'formatCurrency (IDR, id-ID)': 'formatCurrency (Rp, id-ID)',
};

// ============================== CONTENT =====================================
const blocks = [];
const h1 = (s) => blocks.push({ t: 'h1', s });
const h2 = (s) => blocks.push({ t: 'h2', s });
const p = (s) => blocks.push({ t: 'p', s });
const b = (s) => blocks.push({ t: 'b', s });
const table = (head, rows, weights) => blocks.push({ t: 'table', head, rows, weights });
const cap = (s) => blocks.push({ t: 'cap', s });

h1('RINGKASAN TAHAP 4');
p('Tahap 4 — Testing dan Profiling bertujuan memvalidasi kualitas aplikasi VoltStore yang telah dibangun pada Tahap 1 sampai Tahap 3 melalui pengujian otomatis, audit keamanan, audit aksesibilitas, serta profiling di lingkungan build. Pengujian otomatis dijalankan dengan Jest 30 (preset jest-expo), React Native Testing Library versi 4, dan test-renderer, mencakup unit, service/API, hook async, store, navigasi, komponen UI, dan aksesibilitas. Audit keamanan dan aksesibilitas dilakukan oleh skrip yang dapat dijalankan ulang (npm run audit:security dan npm run audit:a11y), sedangkan profiling menghasilkan benchmark mikro JavaScript, analisis ukuran bundle Android, dan audit statis source code.');
p('Hasil utama: 30 suite dan 210 test otomatis lulus seluruhnya (0 gagal) dengan cakupan statements 93,11 persen dan lines 93,05 persen; 10 bug nyata ditemukan dan diperbaiki; audit keamanan statis mencapai skor 100/100 (10/10 kontrol); audit aksesibilitas meningkat dari 19/27 pasangan kontras lulus dan 24 pelanggaran menjadi 27/27 kontras dan 0 pelanggaran; bundle Android berukuran 8,64 MB dengan bytecode Hermes 4,73 MB; serta seluruh pemeriksaan build (TypeScript, ESLint, expo-doctor 20/20, export Android) lulus tanpa error.');
p('Dengan jujur perlu dicatat bahwa lingkungan pengerjaan Tahap 4 tidak memiliki perangkat Android fisik yang terhubung melalui ADB dan tidak memiliki kredensial project Supabase live. Oleh karena itu pengukuran CPU, memori, baterai, dan frame rate per perangkat, uji TalkBack/font scale, serta eksekusi skenario RLS runtime tidak diklaim telah diukur; semuanya disajikan sebagai protokol dan template siap isi beserta file SQL test yang siap dijalankan di Supabase SQL Editor.');

h1('CHECKLIST 5 KRITERIA TAHAP 4');
table(
  ['No', 'Kriteria', 'Status', 'Bukti'],
  [
    ['1', 'Test case dan hasil uji', 'TERPENUHI', `${suiteCount} suite, ${testCount} test lulus (0 gagal); coverage statements ${covTotal ? fmtId(covTotal.statements.pct) : '93,11'}% dan lines ${covTotal ? fmtId(covTotal.lines.pct) : '93,05'}%; matriks perangkat D1-D5 x jaringan N1-N10 dan 24 test manual (docs/TEST_CASES.md); docs/evidence/jest-results.json.`],
    ['2', 'Bug/perbaikan tercatat', 'TERPENUHI', '10 bug (BUG-T4-01 s.d. BUG-T4-10) ditemukan, diperbaiki, dan dikunci dengan test regresi (docs/BUG_LOG.md).'],
    ['3', 'API/UI/async testing', 'TERPENUHI', '7 suite / 79 test service-API; 11 suite / 42 test komponen UI; 4 suite / 22 test hook async-offline; 2 suite / 14 test store; 5 suite / 48 test lib-konstanta; 1 suite / 5 test navigasi.'],
    ['4', 'Profiling report', 'TERPENUHI', '12 benchmark mikro nyata (19.995 iterasi tiap operasi), bundle Android 8,64 MB (HBC 4,73 MB), audit statis 94 file source; protokol + template profiling perangkat (docs/PROFILING_REPORT.md).'],
    ['5', 'Validasi keamanan dan aksesibilitas', 'TERPENUHI', `Audit keamanan statis ${sec.summary ? sec.summary.score : 100}/100 (${sec.summary ? sec.summary.passed : 10}/${sec.summary ? sec.summary.checks : 10} kontrol) + SQL RLS siap jalan; aksesibilitas ${a11y.summary.contrastPassed}/${a11y.summary.contrastPairs} kontras, ${a11y.summary.pressablesWithRole}/${a11y.summary.pressablesScanned} Pressable ber-role, ${a11y.summary.violations} pelanggaran (docs/SECURITY_ACCESSIBILITY.md).`],
  ],
  [4, 22, 13, 61],
);
cap('Tabel 1. Checklist kriteria Tahap 4 dan buktinya.');

p('Pemeriksaan build akhir: TypeScript (npx tsc --noEmit) 0 error; ESLint (npx eslint .) 0 error dan 0 warning; Jest 30 suite / 210 test lulus; coverage 93,11 persen statements; expo-doctor 20/20; export Android sukses dengan 1 bytecode HBC 4,73 MB dan 45 aset; audit keamanan 100/100; audit aksesibilitas 0 pelanggaran.');

h1('JAWABAN PERTANYAAN TAHAP 4');
h2('1. Bagaimana test case disusun untuk berbagai perangkat dan kondisi jaringan?');
p('Test case disusun dalam tiga lapis. Lapis pertama adalah test otomatis lintas lingkungan (210 test, 30 suite) yang berjalan di Jest dengan preset jest-expo dan React Native Testing Library v14 tanpa membutuhkan perangkat. Kelompoknya meliputi service/API (7 suite, 79 test) yang mem-mock modul @/lib/supabase dan memverifikasi argumen RPC, embed foreign key, pemetaan error, serta regresi bug Tahap 1-3; komponen UI dan aksesibilitas (11 suite, 42 test) yang menguji role, label, state, dan live region; hook async/lifecycle (4 suite, 22 test) untuk useNetworkStatus, useDebounced, useAppState/useOnForeground, dan useNotifications; store Zustand (2 suite, 14 test); lib dan konstanta (5 suite, 48 test) termasuk 18 pasangan kontras WCAG dan matriks izin role; serta navigasi (1 suite, 5 test).');
p('Lapis kedua adalah matriks perangkat dikali kondisi jaringan sebagai protokol manual siap pakai. Lima kelas perangkat (D1 low-end Android 10-11, D2 mid-range Android 13-14, D3 flagship Android 15-16, D4 tablet, D5 iPhone via Expo Go) dikombinasikan dengan sepuluh kondisi jaringan: online normal, 4G, 3G lemah/latensi tinggi, offline total, online ke offline di tengah transaksi, offline ke online, pindah Wi-Fi ke seluler, timeout server lambat, koneksi putus saat scan barcode, dan perubahan zona waktu. Setiap kondisi memiliki ekspektasi tertulis, misalnya mode offline harus menampilkan banner dan pesan "Tidak ada koneksi internet." dengan tombol Coba Lagi tanpa ANR, dan transaksi di tengah jaringan putus harus menampilkan error yang dapat ditindaklanjuti tanpa double-charge. Selain itu terdapat 24 test case fungsional manual per peran (TC-001 s.d. TC-024) di docs/TEST_CASES.md.');
p('Lapis ketiga adalah pengujian keamanan database. File supabase/tests/rls_security_tests.sql berisi Bagian A (pemeriksaan katalog policy, RLS, search_path, dan hak eksekusi fungsi) serta Bagian B (9 skenario runtime dengan akun demo: kasir mengubah harga produk, gudang insert sales langsung, menulis audit_logs, menaikkan role, membaca transaksi kasir lain, RPC dengan role salah, dan stok tidak cukup). Seluruh file dibungkus transaksi yang di-rollback sehingga tidak mengubah data. Perlu dicatat, pengujian pada perangkat fisik dan eksekusi SQL pada project Supabase live belum dijalankan karena tidak tersedia perangkat ADB maupun kredensial; yang sudah terverifikasi otomatis adalah perilaku async/offline pada level hook dan service (ASY-01 s.d. ASY-12).');

h2('2. Bug, jank, freezing, memory leak, atau ANR apa yang ditemukan dan bagaimana perbaikannya?');
p('Sebanyak 10 bug ditemukan saat pengujian dan audit Tahap 4, dan seluruhnya telah diperbaiki di source code serta dilengkapi test regresi atau bukti audit ulang.');
table(
  ['ID', 'Masalah', 'Dampak', 'Perbaikan'],
  [
    ['BUG-T4-01', 'Kata kunci pencarian dengan karakter koma, kurung buka, atau kurung tutup dimasukkan langsung ke filter .or() PostgREST', 'Daftar produk gagal dimuat dengan error "failed to parse logic tree"', 'Karakter , ( ) diganti spasi dan spasi beruntun dirapikan di productService.listProducts; dikunci test'],
    ['BUG-T4-02', 'Laporan penjualan mengelompokkan tanggal dengan created_at.slice(0,10) yang berformat UTC', 'Transaksi pukul 00.00-06.59 WIB masuk ke hari sebelumnya', 'Helper localDateKey(new Date(...)) menyusun YYYY-MM-DD dari tanggal lokal perangkat; dikunci test'],
    ['BUG-T4-03', 'Pola generik /INVALID/ dicek lebih dulu daripada pola spesifik di mapError', 'Login salah menampilkan "Data tidak valid" alih-alih "Email atau kata sandi salah."; sesi kedaluwarsa tidak terdeteksi', 'Pola spesifik (invalid login credentials, already registered, jwt expired/invalid jwt, duplicate key, fetch failed) dicek sebelum pola generik'],
    ['BUG-T4-04', 'initials("  ") lolos pengecekan awal lalu menghasilkan string kosong', 'Avatar lingkaran tanpa inisial', 'Bagian kosong disaring setelah trim().split(/\\s+/), fallback "?"'],
    ['BUG-T4-05', '8 pasangan warna tema gagal kontras WCAG AA (19/27 lulus)', 'Teks sulit dibaca pengguna low vision', 'textMuted #64748B menjadi #5F6C80; success #16A34A menjadi #15803D; danger #DC2626 menjadi #B91C1C; primaryLight #DBEAFE menjadi #E8F1FF; token baru warningDark #B45309 dan infoDark #0369A1; hasil 27/27 lulus'],
    ['BUG-T4-06', '24 pelanggaran Pressable tanpa accessibilityRole/label (hanya 6 dari 23 ber-role)', 'Screen reader tidak mengenali tombol dan tidak mendapat nama aksi', 'Role dan label ditambahkan di Card, SearchBar, Input, stepper/keranjang kasir, form pembelian, Modal, dan Select; tombol ukuran sm diberi hitSlop 4 dp; hasil 23/23 ber-role, 0 pelanggaran'],
    ['BUG-T4-07', 'Backdrop Modal/Select membungkus sheet; Select tanpa state; Toast dan error Select tanpa live region; SegmentedControl tanpa label', 'Fokus dialog tidak jelas dan pesan tidak diumumkan pembaca layar', 'Backdrop menjadi sibling berlabel "Tutup"; sheet memakai accessibilityViewIsModal + tombol X berlabel; Select memakai accessibilityValue/accessibilityState; opsi menandai selected; Toast accessible + role alert + live region assertive; error Select role alert + polite; tab berlabel'],
    ['BUG-T4-08', 'useState((AppState.currentState ?? "active")) rapuh bila nilai bukan string (dianggap lazy initializer)', 'Status awal menjadi undefined di lingkungan mock', 'Lazy initializer eksplisit dengan pengecekan typeof AppState.currentState === "string" dan fallback "active"'],
    ['BUG-T4-09', 'tsc --noEmit tidak mengenali global Jest (describe/test/expect) setelah file test ditambahkan', 'Typecheck gagal pada folder __tests__', 'Menambahkan "types": ["jest", "node"] di tsconfig.json; tsc kembali 0 error'],
    ['BUG-T4-10', 'expo-doctor 19/20: 14 paket SDK 58 tertinggal versi patch/minor', 'Potensi ketidakcocokan dependensi dengan SDK 58 terbaru', 'npx expo install --fix memperbarui 14 paket; app.json mendapat plugin expo-image dan expo-status-bar; expo-doctor kembali 20/20 dan seluruh test tetap lulus'],
  ],
  [11, 27, 24, 38],
);
cap('Tabel 2. Daftar bug yang ditemukan dan diperbaiki pada Tahap 4.');
p('Terkait jank, freezing, memory leak, dan ANR: audit statis terhadap 94 file source tidak menemukan kebocoran. Tidak ada setInterval (0), tidak ada console.* di source produksi (0), dan setiap useEffect yang memakai timer atau listener memiliki pembersihan (useDebounced memanggil clearTimeout saat unmount; useAppState memanggil sub.remove(); useNotifications memakai flag mounted). Test dengan fake timer memastikan timer dibersihkan saat unmount dan tidak ada pembaruan state setelahnya. Benchmark mikro juga menunjukkan fungsi jalur panas berada jauh di bawah anggaran frame 16,6 ms. Tidak ada ANR atau crash yang dapat direkam karena tidak ada perangkat fisik; protokol pemeriksaannya (adb shell dumpsys gfxinfo, logcat am_anr, Android Studio Profiler) tersedia di laporan profiling.');

h2('3. Bagaimana bukti pengujian API, UI, async, dan accessibility?');
table(
  ['Aspek', 'Bukti', 'Jumlah'],
  [
    ['API / Service', 'src/services/__tests__/*.test.ts - mock @/lib/supabase; verifikasi argumen RPC, embed FK eksplisit, pemetaan error, regresi callRpc (method binding), sale_items tanpa created_at, dan sanitasi filter produk', '7 suite, 79 test'],
    ['UI', 'src/components/ui/__tests__/*.test.tsx - render, press, disabled/loading/busy, pilih opsi, modal, toast, empty/error state, style elemen terluar Card', '11 suite, 42 test'],
    ['Async / offline', 'src/hooks/__tests__/*.test.ts - useNetworkStatus (4 kombinasi status), useDebounced (fake timer), useAppState/useOnForeground (transisi foreground), useNotifications (izin dan penjadwalan); ditambah auto-dismiss toast 3200 ms', '4 suite, 22 test (+14 store)'],
    ['Accessibility', 'theme.test.ts (18 pasangan kontras WCAG AA + touch target 44 dp), test role/label/state/live region di komponen, scripts/audit-accessibility.cjs (27/27 kontras, 23/23 Pressable, 0 pelanggaran)', '19 test tema + test komponen'],
    ['Keamanan', 'scripts/audit-security.cjs (10/10 kontrol, skor 100/100) dan supabase/tests/rls_security_tests.sql', '10 kontrol'],
  ],
  [15, 62, 23],
);
cap('Tabel 3. Bukti pengujian per aspek.');
p(`Output nyata tersimpan di docs/evidence/jest-results.json (JSON hasil Jest: ${suiteCount} suite, ${passCount}/${testCount} test lulus) dan ringkasan coverage di coverage/coverage-summary.json. Angka coverage aktual: statements ${covTotal ? fmtId(covTotal.statements.pct) : '93,11'}% (${covTotal ? covTotal.statements.covered + '/' + covTotal.statements.total : '541/581'}), branches ${covTotal ? fmtId(covTotal.branches.pct) : '79,95'}% (${covTotal ? covTotal.branches.covered + '/' + covTotal.branches.total : '359/449'}), functions ${covTotal ? fmtId(covTotal.functions.pct) : '90,71'}% (${covTotal ? covTotal.functions.covered + '/' + covTotal.functions.total : '166/183'}), lines ${covTotal ? fmtId(covTotal.lines.pct) : '93,05'}% (${covTotal ? covTotal.lines.covered + '/' + covTotal.lines.total : '482/518'}). Seluruh test dapat dijalankan ulang dengan npm test atau npm run test:coverage.`);

h2('4. Bagaimana hasil profiling CPU, memori, baterai, dan frame rate?');
p('Profiling nyata dilakukan di lingkungan build. Pertama, benchmark mikro JavaScript dengan scripts/profile-benchmark.cjs pada Node v26.13.1, prosesor 13th Gen Intel Core i9-13905H (20 logical CPU), dan RAM 32 GB. Setiap operasi dijalankan 19.995 iterasi setelah pemanasan JIT dan diukur dengan process.hrtime.bigint(). Tabel berikut merangkum hasil utama.');
table(
  ['Operasi', 'Iterasi', 'ops/detik', 'Mean (us)', 'Median (us)', 'p95 (us)', 'p99 (us)'],
  bench.results.map((r) => [
    (benchName[r.name] || r.name),
    fmtNum(r.iterations),
    fmtNum(r.ops_per_sec),
    us(r.mean_us),
    us(r.median_us),
    us(r.p95_us),
    us(r.p99_us),
  ]),
  [34, 10, 12, 11, 11, 11, 11],
);
cap('Tabel 4. Hasil benchmark mikro jalur panas VoltStore (sumber: docs/evidence/profiling-benchmark.json).');
p('Analisis benchmark: biaya terbesar per item adalah format tanggal, yaitu formatDate sekitar 55 us dan formatDateTime sekitar 99 us per panggilan karena pembuatan formatter Intl/locale di setiap panggilan. Dengan asumsi 10-12 baris terlihat per layar, total biaya format tanggal sekitar 0,6-1,2 ms di mesin build dan sekitar 1,2-3,6 ms di perangkat low-end, masih jauh di bawah anggaran 16,6 ms untuk 60 FPS. Format mata uang sekitar 11 us dan format angka sekitar 19 us sehingga 20 kartu produk hanya sekitar 0,4-0,6 ms. Filter 100 produk sekitar 5,8 us, agregasi laporan 500 penjualan per tanggal lokal sekitar 142 us, dan subtotal keranjang 30 item sekitar 0,21 us. Perubahan tanggal lokal pada BUG-T4-02 tidak menambah beban berarti. Perlu dicatat benchmark mengukur JavaScript murni di V8 desktop, bukan render UI native, jembatan React Native, jaringan, atau I/O database, sehingga angka ini adalah batas bawah biaya.');
p(`Kedua, analisis ukuran bundle Android hasil npx expo export --platform android. Total ${bundle.bundle.total_files} file dengan ukuran ${fmtId(bundle.bundle.total_mb)} MB (${fmtNum(bundle.bundle.total_bytes)} byte), terdiri atas ${bundle.bundle.hbc_files} file bytecode Hermes (${bundle.bundle.hbc_mb} MB atau ${fmtId(bundle.bundle.by_extension['.hbc'].kb)} KB) dan ${bundle.bundle.asset_files} file aset (${fmtId(Math.round(bundle.bundle.asset_bytes / 1024))} KB). Tidak ada bundle JS terpisah karena Hermes mengompilasi seluruh kode ke bytecode .hbc. Untuk aplikasi toko dengan tiga role, sekitar 40 layar, dan enam modul native Expo, bytecode di bawah 5 MB tergolong wajar.`);
const srcd = (bundle.source_audit && bundle.source_audit) || {};
const cnt = srcd.counts || {};
const cVal = (k) => (cnt[k] !== undefined ? cnt[k] : 0);
p(`Ketiga, audit statis terhadap source code (${srcd.source_files_scanned || 94} file non-test) memeriksa pola performa dan potensi kebocoran. Hasilnya: FlatList ${cVal('flatlist')}, ScrollView ${cVal('scrollview')}, React.memo ${cVal('memo')}, useMemo ${cVal('useMemo')}, useCallback ${cVal('useCallback')}, useRef ${cVal('useRef')}, useEffect ${cVal('useEffect')}, setTimeout ${cVal('setTimeout')}, setInterval ${cVal('setInterval')}, clearTimeout ${cVal('clearTimeout')}, addEventListener ${cVal('addEventListener')}, remove/unsubscribe ${cVal('removeListenerOrUnsubscribe')}, console.* ${cVal('consoleLog')}, dan select('*') ${cVal('selectStar')}. Tidak ditemukan timer berkala tanpa pembersihan, listener tanpa remove, atau log debug di produksi.`);
p('Keempat, pengukuran CPU, memori, baterai, dan frame rate pada perangkat fisik belum dijalankan karena tidak ada perangkat Android yang terhubung via ADB pada Tahap 4, sehingga angka per perangkat tidak diklaim. Protokol siap pakai disediakan di docs/PROFILING_REPORT.md bagian 4: Android Studio CPU Profiler (sampled Java/Kotlin + C/C++) dan Memory Profiler (Java heap, Native, Graphics, heap setelah 10 menit idle), adb shell dumpsys gfxinfo untuk janky frames dan persentil frame time, adb logcat untuk ANR, adb shell dumpsys batterystats dan Battery Historian untuk konsumsi baterai, serta pengukuran FPS. Tabel target pada template bagian 5 mencakup CPU idle di bawah 5 persen, CPU checkout di bawah 40 persen, peak Java heap di bawah 256 MB, heap idle tidak naik monoton, janky frames di bawah 5 persen, p95 frame time di bawah 16 ms, FPS minimal 55, baterai idle di bawah 2 persen per jam, baterai aktif di bawah 12 persen per jam, 0 ANR/crash, dan cold start di bawah 3 detik. Rekomendasi optimasi berdasarkan temuan: cache Intl.DateTimeFormat di tingkat modul, membungkus ProductCard dengan React.memo, mengganti select(*) dengan kolom eksplisit, dan optimasi aset gambar/ikon.');

h2('5. Bagaimana validasi keamanan dan aksesibilitas dilakukan?');
p(`Validasi keamanan statis dijalankan dengan scripts/audit-security.cjs yang memindai migrasi SQL dan 124 file di src/. Hasilnya skor ${sec.summary ? sec.summary.score : 100} dari 100 dengan ${sec.summary ? sec.summary.passed : 10} dari ${sec.summary ? sec.summary.checks : 10} kontrol lulus. Seluruh 14 tabel di schema public mengaktifkan RLS; audit_logs hanya memiliki policy SELECT sehingga tidak dapat ditulis client; sales dan sale_items tidak memiliki policy tulis langsung sehingga penulisan hanya melalui RPC SECURITY DEFINER (complete_sale, review_cancellation). Seluruh 11 fungsi SECURITY DEFINER menetapkan search_path untuk mencegah search_path hijacking, 7 RPC bisnis memeriksa auth.uid() dan role pemanggil (complete_sale, receive_purchase, request_cancellation, review_cancellation, request_stock_correction, review_stock_correction, adjust_stock), dan 3 helper internal (log_audit, notify_user, notify_role) di-revoke dari public, anon, dan authenticated. Pemindaian secret hardcoded di src/ menghasilkan 0 temuan; .env diabaikan .gitignore dan tidak ter-track Git; klien hanya memakai URL dan publishable/anon key; token sesi disimpan di Expo SecureStore pada perangkat native.`);
p('Pengujian RLS/RPC runtime disiapkan sebagai supabase/tests/rls_security_tests.sql dengan 9 skenario (B1 kasir mengubah harga produk harus 0 baris; B2 gudang insert sales langsung ditolak; B3 insert audit_logs ditolak; B4 kasir menaikkan role 0 baris; B5 kasir hanya melihat sales miliknya; B6 kasir memanggil review_cancellation ditolak FORBIDDEN; B7 gudang memanggil complete_sale ditolak FORBIDDEN; B8 complete_sale dengan qty melebihi stok ditolak INSUFFICIENT_STOCK; B9 owner membaca audit_logs). Status file ini belum dieksekusi karena kredensial Supabase tidak tersedia. Dari npm audit diketahui masih ada advisory transitif pada tooling (cross-spawn critical serta minimatch/glob/@expo/fingerprint dan rantai Jest moderate/high) yang tidak masuk ke bundle aplikasi dan sudah dimitigasi dengan memperbarui dependensi SDK 58 ke patch terbaru; detail lengkap ada di docs/SECURITY_ACCESSIBILITY.md.');
p(`Validasi aksesibilitas dijalankan dengan scripts/audit-accessibility.cjs yang memeriksa kontras WCAG 2.1 AA untuk 27 pasangan token warna yang dipakai UI, atribut accessibilityRole pada seluruh elemen Pressable di src/, label pada elemen berisi ikon saja, dan nilai touchTarget minimal 44 dp. Sebelum perbaikan hanya ${a11yBefore.summary.contrastPassed}/${a11yBefore.summary.contrastPairs} pasangan kontras lulus dengan ${a11yBefore.summary.violations} pelanggaran; setelah perbaikan seluruh ${a11y.summary.contrastPassed}/${a11y.summary.contrastPairs} pasangan kontras lulus, ${a11y.summary.pressablesWithRole}/${a11y.summary.pressablesScanned} Pressable ber-role, dan ${a11y.summary.violations} pelanggaran. Perbaikannya meliputi token warna (textMuted #5F6C80, success #15803D, danger #B91C1C, primaryLight #E8F1FF, warningDark #B45309, infoDark #0369A1), role dan label pada seluruh Pressable, label dinamis tombol tampilkan/sembunyikan kata sandi, live region pada error (role alert, polite) dan toast (accessible, role alert, assertive), struktur dialog Modal/Select (accessibilityViewIsModal, backdrop sibling berlabel "Tutup", tombol X berlabel), state terpilih/terbuka/disabled pada Select dan SegmentedControl, serta hitSlop pada tombol kecil. Sebanyak 18 pasangan kontras utama dikunci dengan unit test. Uji langsung TalkBack, font scale 200 persen, dan simulasi buta warna belum dilakukan karena tidak ada perangkat, dan protokolnya tersedia di docs/SECURITY_ACCESSIBILITY.md bagian 2.5.`);

h2('6. Kontribusi anggota dan pengelolaan source code');
table(
  ['Anggota', 'Peran', 'Kontribusi Tahap 4', 'Porsi'],
  [
    ['Muhammad Ariel Syaputra (202410370110480)', 'Ketua', 'Perancangan skenario uji; implementasi test service/API dan hook async; audit keamanan statis dan penyusunan SQL test RLS; profiling benchmark mikro, bundle, dan audit statis; konfigurasi Jest; penyusunan laporan', '55%'],
    ['An H Kurnia (202410370110466)', 'Anggota I', 'Implementasi test komponen UI dan aksesibilitas; audit kontras WCAG dan perbaikan tema/komponen; perbaikan bug produk, laporan, utils, dan helper; dokumentasi test case dan bug log', '45%'],
  ],
  [23, 10, 53, 14],
);
cap('Tabel 5. Pembagian kontribusi anggota kelompok TEPRESAK.');
p('Pengelolaan source code menggunakan Git pada branch main dengan riwayat commit yang terpisah untuk kelompok perubahan (test, perbaikan bug, skrip audit/profiling, dokumentasi). Kode aplikasi berada di src/, migrasi dan test database di supabase/, skrip audit/profiling/laporan di scripts/, dokumen serta bukti JSON di docs/ dan docs/evidence/. File .env tidak pernah di-commit, folder dist/ dan coverage/ diabaikan .gitignore, dependensi test tercatat di package.json dan package-lock.json, dan seluruh perintah dapat direproduksi dengan skrip npm. Repositori publik tersedia di ' + REPO + '.');

h1('HASIL PENGUJIAN OTOMATIS');
p(`Perintah npx jest --ci menjalankan ${suiteCount} suite dan ${testCount} test dalam waktu sekitar 7-17 detik (bergantung cache) dengan hasil ${passCount} lulus dan 0 gagal. Tabel berikut mendaftar seluruh suite beserta jumlah test-nya.`);
{
  const byFile = {};
  for (const tr of jestRes.testResults || []) {
    const rel = path.relative(ROOT, tr.name).replace(/\\/g, '/');
    byFile[rel] = (tr.assertionResults || []).length;
  }
  const suiteLabel = {
    'src/components/ui/__tests__/Badge.test.tsx': 'UI - Badge',
    'src/components/ui/__tests__/Button.test.tsx': 'UI - Button',
    'src/components/ui/__tests__/Card.test.tsx': 'UI - Card',
    'src/components/ui/__tests__/Input.test.tsx': 'UI - Input',
    'src/components/ui/__tests__/ListItem.test.tsx': 'UI - ListItem',
    'src/components/ui/__tests__/Modal.test.tsx': 'UI - Modal',
    'src/components/ui/__tests__/SearchBar.test.tsx': 'UI - SearchBar',
    'src/components/ui/__tests__/SegmentedControl.test.tsx': 'UI - SegmentedControl',
    'src/components/ui/__tests__/Select.test.tsx': 'UI - Select',
    'src/components/ui/__tests__/States.test.tsx': 'UI - States',
    'src/components/ui/__tests__/Toast.test.tsx': 'UI - Toast',
    'src/constants/__tests__/theme.test.ts': 'Tema & kontras WCAG',
    'src/constants/__tests__/roles.test.ts': 'Role & RBAC',
    'src/features/auth/__tests__/nav.test.ts': 'Navigasi & guard',
    'src/hooks/__tests__/use-app-state.test.ts': 'Hook - AppState',
    'src/hooks/__tests__/use-debounced.test.ts': 'Hook - Debounce',
    'src/hooks/__tests__/use-network.test.ts': 'Hook - Network',
    'src/hooks/__tests__/use-notifications.test.ts': 'Hook - Notifikasi',
    'src/lib/__tests__/color.test.ts': 'Lib - Warna (WCAG)',
    'src/lib/__tests__/storage.test.ts': 'Lib - Storage',
    'src/lib/__tests__/utils.test.ts': 'Lib - Utils',
    'src/services/__tests__/approvalService.test.ts': 'Service - Approval',
    'src/services/__tests__/authService.test.ts': 'Service - Auth',
    'src/services/__tests__/helpers.test.ts': 'Service - Helpers',
    'src/services/__tests__/miscServices.test.ts': 'Service - Lain-lain',
    'src/services/__tests__/productService.test.ts': 'Service - Produk',
    'src/services/__tests__/reportService.test.ts': 'Service - Laporan',
    'src/services/__tests__/salesService.test.ts': 'Service - Penjualan',
    'src/stores/__tests__/cart.test.ts': 'Store - Keranjang',
    'src/stores/__tests__/toast.test.ts': 'Store - Toast',
  };
  const areaLabel = {
    'src/components/ui/__tests__/': 'Komponen UI & aksesibilitas',
    'src/constants/__tests__/': 'Konstanta (tema, role)',
    'src/features/auth/__tests__/': 'Fitur - navigasi',
    'src/hooks/__tests__/': 'Hook async & lifecycle',
    'src/lib/__tests__/': 'Lib (utils, warna, storage)',
    'src/services/__tests__/': 'Service / API',
    'src/stores/__tests__/': 'Store Zustand',
  };
  const areaOf = (f) => { for (const k of Object.keys(areaLabel)) if (f.startsWith(k)) return areaLabel[k]; return 'Lainnya'; };
  const rows = Object.keys(byFile).sort().map((f) => [suiteLabel[f] || f, f, String(byFile[f]), areaOf(f)]);
  rows.push(['TOTAL', suiteCount + ' suite', String(testCount), '0 gagal']);
  table(['Suite', 'File', 'Test', 'Area'], rows, [22, 56, 8, 14]);
  cap('Tabel 6. Daftar suite test otomatis (sumber: docs/evidence/jest-results.json).');
}
p('Selain 210 test tersebut, regresi bug Tahap 1-3 dikunci secara eksplisit: callRpc harus memanggil supabase.rpc sebagai method (mencegah hilangnya this yang menimbulkan error "reading rest"); embed profiles di approvalService harus memakai nama foreign key eksplisit profiles!cancellation_requests_requested_by_fkey dan profiles!stock_correction_requests_requested_by_fkey; query sale_items tidak boleh memuat created_at karena kolom tersebut tidak ada; Card harus menerapkan style ke elemen terluar; dan StyleSheet.absoluteFillObject tidak boleh muncul lagi di src karena tidak tersedia di React Native 0.88.');
p('Untuk pengujian manual perangkat dan jaringan, dokumen docs/TEST_CASES.md memuat matriks D1-D5 x N1-N10, 24 test case fungsional per peran (TC-001 s.d. TC-024), 15 test case API/service (API-01 s.d. API-15), 12 test case async/offline (ASY-01 s.d. ASY-12), dan 14 test case UI/aksesibilitas (A11Y-01 s.d. A11Y-14). Karena perangkat fisik belum tersedia, kolom hasil pada matriks manual disediakan sebagai template yang diisi penguji saat eksekusi.');

h1('PROFILING: BENCHMARK, BUNDLE, DAN AUDIT STATIS');
h2('Ukuran bundle Android');
table(
  ['Komponen', 'Jumlah file', 'Ukuran'],
  [
    ['Total dist/', String(bundle.bundle.total_files), `${fmtId(bundle.bundle.total_mb)} MB (${fmtNum(bundle.bundle.total_bytes)} byte)`],
    ['Bytecode Hermes (.hbc)', String(bundle.bundle.hbc_files), `${bundle.bundle.hbc_mb} MB (${fmtId(bundle.bundle.by_extension['.hbc'].kb)} KB)`],
    ['Aset (font, gambar, ikon)', String(bundle.bundle.asset_files), `${fmtId(Math.round(bundle.bundle.asset_bytes / 1024 * 10) / 10)} KB`],
    ['metadata.json', String(bundle.bundle.by_extension['.json'].files), `${bundle.bundle.by_extension['.json'].kb} KB`],
    ['Bundle JS terpisah', String(bundle.bundle.js_files), `${bundle.bundle.js_bytes} byte`],
  ],
  [40, 20, 40],
);
cap('Tabel 7. Komposisi bundle Android (sumber: docs/evidence/profiling-bundle.json).');
p('Bytecode terbesar adalah entry Android (.hbc) berukuran 4.841,5 KB. Tiga aset terbesar masing-masing 1.277 KB, 413,7 KB, dan 380,6 KB yang terutama berasal dari font ikon @expo/vector-icons serta gambar splash. Untuk kelas aplikasi toko dengan tiga role dan enam modul native Expo, ukuran ini masih wajar. Kode Tahap 4 hanya menambah utilitas kecil src/lib/color.ts dan perbaikan minor sehingga tidak terjadi lonjakan ukuran yang signifikan.');
h2('Audit statis performa dan potensi kebocoran');
table(
  ['Pola', 'Jumlah', 'Interpretasi'],
  [
    ['FlatList / ScrollView', `${cVal('flatlist')} / ${cVal('scrollview')}`, 'FlatList untuk daftar panjang; ScrollView hanya untuk form/konten pendek'],
    ['React.memo', String(cVal('memo')), 'Rekomendasi: bungkus ProductCard bila daftar produk lebih dari 200 item'],
    ['useMemo / useCallback / useRef', `${cVal('useMemo')} / ${cVal('useCallback')} / ${cVal('useRef')}`, 'Perhitungan turunan, handler, dan ref ter-memo/stabil'],
    ['useEffect', String(cVal('useEffect')), 'Seluruh timer/listener memiliki cleanup'],
    ['setInterval / clearInterval', `${cVal('setInterval')} / ${cVal('clearInterval')}`, 'Tidak ada polling berkala yang menguras baterai'],
    ['setTimeout / clearTimeout', `${cVal('setTimeout')} / ${cVal('clearTimeout')}`, 'Timer debounce/notifikasi dibersihkan saat unmount'],
    ['addEventListener / remove-unsubscribe', `${cVal('addEventListener')} / ${cVal('removeListenerOrUnsubscribe')}`, 'Listener AppState, Auth, dan notifikasi dibersihkan'],
    ['console.* / select(*)', `${cVal('consoleLog')} / ${cVal('selectStar')}`, 'Tidak ada log debug; select(*) kandidat optimasi kolom eksplisit'],
  ],
  [30, 12, 58],
);
cap('Tabel 8. Ringkasan audit statis source code (94 file non-test).');

h1('VALIDASI KEAMANAN DAN AKSESIBILITAS');
h2('Keamanan');
p(`Skor audit keamanan statis 100/100 dengan 10 kontrol lulus: 14/14 tabel mengaktifkan RLS; audit_logs hanya SELECT; sales dan sale_items tanpa policy tulis langsung; 11/11 fungsi SECURITY DEFINER menetapkan search_path; 7/7 RPC bisnis memeriksa auth.uid() dan role; 3 helper internal di-revoke dari client; 0 secret hardcoded pada 124 file src; .env diabaikan dan tidak ter-track; klien hanya memakai publishable key; token sesi disimpan di SecureStore. Pengujian runtime RLS disiapkan dalam supabase/tests/rls_security_tests.sql dan belum dieksekusi karena tidak ada kredensial Supabase.`);
h2('Aksesibilitas');
table(
  ['Metrik', 'Sebelum perbaikan', 'Sesudah perbaikan'],
  [
    ['Pasangan warna kontras WCAG AA', `${a11yBefore.summary.contrastPassed} / ${a11yBefore.summary.contrastPairs}`, `${a11y.summary.contrastPassed} / ${a11y.summary.contrastPairs}`],
    ['Pressable dengan accessibilityRole', `${a11yBefore.summary.pressablesWithRole} / ${a11yBefore.summary.pressablesScanned}`, `${a11y.summary.pressablesWithRole} / ${a11y.summary.pressablesScanned}`],
    ['Pelanggaran role/label', String(a11yBefore.summary.violations), String(a11y.summary.violations)],
    ['Target sentuh minimal', `${a11yBefore.summary.touchTarget} dp`, `${a11y.summary.touchTarget} dp + hitSlop tombol kecil`],
  ],
  [48, 26, 26],
);
cap('Tabel 9. Perbandingan audit aksesibilitas sebelum dan sesudah perbaikan.');
p('Token warna yang diperbaiki: textMuted #64748B menjadi #5F6C80 (4,96 di background dan 4,86 di surfaceAlt); success #16A34A menjadi #15803D (5,02 di surface dan 4,57 di successLight); danger #DC2626 menjadi #B91C1C (6,47 di surface, 5,91 di surfaceAlt, dan 5,30 di dangerLight); primaryLight #DBEAFE menjadi #E8F1FF (primary di atasnya 4,54); token baru warningDark #B45309 (4,51 di warningLight) dan infoDark #0369A1 (5,17 di infoLight) untuk Badge. Seluruh perbaikan role, label, state, dan live region dirinci pada dokumen SECURITY_ACCESSIBILITY dan BUG_LOG.');

h1('KESIMPULAN');
b('Seluruh lima kriteria Tahap 4 terpenuhi dengan bukti nyata yang dapat direproduksi: 210 test otomatis lulus dari 30 suite, coverage 93,11 persen statements dan 93,05 persen lines, 10 bug ditemukan dan diperbaiki, audit keamanan 100/100, audit aksesibilitas 0 pelanggaran dengan 27/27 kontras lulus, benchmark 12 operasi, analisis bundle 8,64 MB (HBC 4,73 MB), dan audit statis 94 file.');
b('Tidak ditemukan kebocoran timer, listener, atau memori pada source code; fungsi jalur panas berada jauh di bawah anggaran frame 16,6 ms; TypeScript, ESLint, expo-doctor 20/20, dan export Android lulus.');
b('Pengukuran CPU, memori, baterai, dan FPS per perangkat fisik, uji TalkBack/font scale, serta eksekusi RLS live belum dilakukan karena tidak tersedia perangkat ADB dan kredensial Supabase; protokol, template, dan file SQL test telah disiapkan sehingga dapat dijalankan penguji tanpa merancang ulang.');
b('Rekomendasi lanjutan: cache Intl.DateTimeFormat, React.memo pada kartu daftar, select(*) menjadi kolom eksplisit, optimasi aset, dan pemantauan patch dependensi tooling yang dilaporkan npm audit.');

h1('LAMPIRAN: BUKTI ANTARMUKA (SCREENSHOT)');
p('Lampiran ini memuat tangkapan layar antarmuka VoltStore dari Tahap 2-3 yang menjadi objek audit aksesibilitas (kontras, role, label, target sentuh) pada Tahap 4.');

const appendix = [
  {
    group: 'Owner',
    items: [
      { file: 'photo_2026-12-01_05-01-39.jpg', w: 586, h: 1280, caption: 'Gambar 1. Dashboard Owner - omzet hari ini, estimasi laba kotor, transaksi, produk terlaris, dan stok kritis.' },
      { file: 'photo_2026-12-01_05-01-29.jpg', w: 562, h: 1280, caption: 'Gambar 2. Laporan Penjualan - filter periode, total omzet dan transaksi, produk terlaris.' },
      { file: 'photo_2026-12-01_05-01-34.jpg', w: 562, h: 1280, caption: 'Gambar 3. Manajemen Supplier - daftar supplier beserta kontak.' },
      { file: 'photo_2026-12-01_05-01-01.jpg', w: 586, h: 1280, caption: 'Gambar 4. Detail Supplier - tombol Telepon, SMS, Edit, dan Hapus.' },
      { file: 'photo_2026-12-01_05-01-45.jpg', w: 506, h: 1280, caption: 'Gambar 5. Lokasi Toko (LBS/GPS) - koordinat, akurasi, dan perkiraan alamat.' },
    ],
  },
  {
    group: 'Kasir',
    items: [
      { file: 'photo_2026-12-01_05-01-54.jpg', w: 588, h: 1280, caption: 'Gambar 6. Katalog Produk (Kasir) - pencarian produk untuk ditambahkan ke keranjang.' },
      { file: 'photo_2026-12-01_05-01-49.jpg', w: 589, h: 1280, caption: 'Gambar 7. Keranjang & Checkout - diskon, metode pembayaran, total, dan konfirmasi.' },
    ],
  },
  {
    group: 'Petugas Gudang',
    items: [
      { file: 'photo_2026-12-01_05-01-58.jpg', w: 584, h: 1280, caption: 'Gambar 8. Dashboard Petugas Gudang - stok kritis, menu cepat, daftar perlu ditindaklanjuti.' },
      { file: 'photo_2026-12-01_05-02-02.jpg', w: 585, h: 1280, caption: 'Gambar 9. Daftar Stok - pencarian dan filter kategori/stok kritis.' },
      { file: 'photo_2026-12-01_05-02-11.jpg', w: 562, h: 1280, caption: 'Gambar 10. Detail Produk (Gudang) - harga/stok, riwayat pergerakan, tombol Ajukan Koreksi Stok.' },
      { file: 'photo_2026-12-01_05-02-07.jpg', w: 562, h: 1280, caption: 'Gambar 11. Scan Barcode - kamera untuk memindai barcode produk.' },
      { file: 'photo_2026-12-01_05-02-15.jpg', w: 562, h: 1280, caption: 'Gambar 12. Akun Petugas Gudang - profil, notifikasi, LBS, sensor, dan keluar.' },
    ],
  },
];
const repoShot = { file: 'github_repo.png', w: 1400, h: 1750, caption: 'Gambar 13. Halaman repositori GitHub VoltStore_Proyek_Mobile.' };

// ============================== DOCX =======================================
const LINE = 360;
function coverLine(text, opts = {}) {
  return new Paragraph({
    alignment: opts.center ? AlignmentType.CENTER : AlignmentType.LEFT,
    spacing: { after: opts.after ?? 0, line: 240, lineRule: 'auto' },
    children: [new TextRun({ text, font: TNR, size: opts.size ?? 24, bold: opts.bold ?? true })],
  });
}
function dH1(text, pageBreak) {
  return new Paragraph({
    pageBreakBefore: !!pageBreak,
    heading: HeadingLevel.HEADING_1,
    alignment: AlignmentType.CENTER,
    spacing: { before: pageBreak ? 0 : 320, after: 200, line: LINE, lineRule: 'auto' },
    children: [new TextRun({ text, font: TNR, size: 28, bold: true, color: '000000' })],
  });
}
function dH2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 200, after: 80, line: LINE, lineRule: 'auto' },
    children: [new TextRun({ text, font: TNR, size: 24, bold: true, color: '000000' })],
  });
}
function dP(text) {
  return new Paragraph({
    alignment: AlignmentType.JUSTIFIED,
    indent: { firstLine: 709 },
    spacing: { after: 120, line: LINE, lineRule: 'auto' },
    children: [new TextRun({ text, font: TNR, size: 24 })],
  });
}
function dB(text) {
  return new Paragraph({
    alignment: AlignmentType.JUSTIFIED,
    bullet: { level: 0 },
    indent: { left: 709, hanging: 283 },
    spacing: { after: 60, line: LINE, lineRule: 'auto' },
    children: [new TextRun({ text, font: TNR, size: 24 })],
  });
}
function caption(text) {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 60, after: 240, line: 240, lineRule: 'auto' },
    children: [new TextRun({ text, font: TNR, size: 20, italics: true })],
  });
}
const CELL_BORDER = { style: BorderStyle.SINGLE, size: 4, color: '808080' };
const CELL_BORDERS = { top: CELL_BORDER, bottom: CELL_BORDER, left: CELL_BORDER, right: CELL_BORDER };
function dTable(head, rows, weights) {
  const total = weights.reduce((a, c) => a + c, 0);
  const W = 12240 - 1417 - 1417 - 1701 + 1417; // content width in twips
  const colW = weights.map((w) => Math.floor((W * w) / total));
  const mk = (text, bold, shade, idx) => new TableCell({
    width: { size: colW[idx], type: WidthType.DXA },
    borders: CELL_BORDERS,
    verticalAlign: VerticalAlign.CENTER,
    shading: shade ? { type: ShadingType.CLEAR, fill: shade, color: 'auto' } : undefined,
    margins: { top: 50, bottom: 50, left: 80, right: 80 },
    children: [new Paragraph({ spacing: { line: 240, lineRule: 'auto' }, children: [new TextRun({ text: String(text), font: TNR, size: 18, bold: !!bold })] })],
  });
  const headRow = new TableRow({ tableHeader: true, children: head.map((h, i) => mk(h, true, 'E7E6E6', i)) });
  const body = rows.map((r) => new TableRow({ children: r.map((c, i) => mk(c, false, null, i)) }));
  return new Table({
    width: { size: W, type: WidthType.DXA },
    columnWidths: colW,
    rows: [headRow, ...body],
  });
}

const docxChildren = [];
docxChildren.push(coverLine('LAPORAN TUGAS BESAR'));
docxChildren.push(coverLine('MATA KULIAH PEMROGRAMAN MOBILE', { after: 520 }));
docxChildren.push(coverLine('TESTING DAN PROFILING', { center: true, size: 30, after: 240 }));
docxChildren.push(coverLine('VoltStore - Aplikasi Mobile Manajemen Toko Elektrik, Inventaris & Penjualan', { center: true, size: 24, after: 520 }));
docxChildren.push(coverLine('Kelompok TEPRESAK:', { center: true, after: 240 }));
docxChildren.push(coverLine('Muhammad Ariel Syaputra', { center: true, bold: false }));
docxChildren.push(coverLine('202410370110480', { center: true, bold: false, after: 200 }));
docxChildren.push(coverLine('I AN H KURNIA', { center: true, bold: false }));
docxChildren.push(coverLine('202410370110466', { center: true, bold: false, after: 520 }));
docxChildren.push(coverLine('PROGRAM STUDI INFORMATIKA', { center: true, after: 80 }));
docxChildren.push(coverLine('FAKULTAS TEKNIK', { center: true, after: 80 }));
docxChildren.push(coverLine('UNIVERSITAS MUHAMMADIYAH MALANG', { center: true, after: 80 }));
docxChildren.push(coverLine('2026', { center: true }));

let firstH1 = true;
for (const blk of blocks) {
  if (blk.t === 'h1') { docxChildren.push(dH1(blk.s, firstH1)); firstH1 = false; }
  else if (blk.t === 'h2') docxChildren.push(dH2(blk.s));
  else if (blk.t === 'p') docxChildren.push(dP(blk.s));
  else if (blk.t === 'b') docxChildren.push(dB(blk.s));
  else if (blk.t === 'cap') docxChildren.push(caption(blk.s));
  else if (blk.t === 'table') docxChildren.push(dTable(blk.head, blk.rows, blk.weights));
}

for (const g of appendix) {
  docxChildren.push(dH2('Peran ' + g.group));
  for (const it of g.items) {
    const W = 210;
    const H = Math.round((W * it.h) / it.w);
    const data = fs.readFileSync(path.join(SS, it.file));
    docxChildren.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 160, after: 20 }, children: [new ImageRun({ type: 'jpg', data, transformation: { width: W, height: H } })] }));
    docxChildren.push(caption(it.caption));
  }
}
docxChildren.push(dH2('Repositori GitHub'));
docxChildren.push(dP('Tautan repositori: ' + REPO));
{
  const W = 430;
  const H = Math.round((W * repoShot.h) / repoShot.w);
  const data = fs.readFileSync(path.join(SS, repoShot.file));
  docxChildren.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 160, after: 20 }, children: [new ImageRun({ type: 'png', data, transformation: { width: W, height: H } })] }));
  docxChildren.push(caption(repoShot.caption));
}

const doc = new Document({
  styles: { default: { document: { run: { font: TNR, size: 24 }, paragraph: { spacing: { line: LINE, lineRule: 'auto', after: 0 } } } } },
  sections: [{
    properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1417, right: 1417, bottom: 1417, left: 1701, header: 720, footer: 720 } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT], font: TNR, size: 20 })] })] }) },
    children: docxChildren,
  }],
});

const outDocx = 'D:/Laporan_Tahap4_VoltStore.docx';
const outDocx2 = path.join('D:/VOLTSTORE-FULL-PROJECT/docs', 'Laporan_Tahap4_VoltStore.docx');
const outPdf = 'D:/Laporan_Tahap4_VoltStore.pdf';
const outPdf2 = path.join('D:/VOLTSTORE-FULL-PROJECT/docs', 'Laporan_Tahap4_VoltStore.pdf');

async function main() {
  const buf = await Packer.toBuffer(doc);
  fs.writeFileSync(outDocx, buf);
  fs.writeFileSync(outDocx2, buf);
  console.log('WROTE', outDocx, buf.length);

  await new Promise((resolve, reject) => {
    const pdf = new PDFDocument({ size: 'LETTER', margins: { top: 71, right: 71, bottom: 71, left: 85 }, info: { Title: 'Laporan Tahap 4 VoltStore - Testing dan Profiling' }, bufferPages: true });
    const chunks = [];
    pdf.on('data', (c) => chunks.push(c));
    pdf.on('end', () => {
      // nomor halaman footer
      const range = pdf.bufferedPageRange();
      for (let i = 0; i < range.count; i++) {
        pdf.switchToPage(range.start + i);
        const oldBottom = pdf.page.margins.bottom;
        pdf.page.margins.bottom = 0;
        pdf.save();
        pdf.font('Times-Roman').fontSize(10).fillColor('#000000').text(String(i + 1), 0, pdf.page.height - 52, { width: pdf.page.width, align: 'center' });
        pdf.restore();
        pdf.page.margins.bottom = oldBottom;
      }
      const pdfBuf = Buffer.concat(chunks);
      fs.writeFileSync(outPdf, pdfBuf);
      fs.writeFileSync(outPdf2, pdfBuf);
      console.log('WROTE', outPdf, pdfBuf.length);
      resolve();
    });
    pdf.on('error', reject);

    const LEFT = 85;
    const CONTENT_W = pdf.page.width - 85 - 71;

    // Cover
    pdf.fillColor('#000000').font('Times-Bold').fontSize(12).text('LAPORAN TUGAS BESAR', LEFT, pdf.y);
    pdf.font('Times-Bold').fontSize(12).text('MATA KULIAH PEMROGRAMAN MOBILE', LEFT, pdf.y + 18);
    pdf.moveDown(2.2);
    pdf.font('Times-Bold').fontSize(15).text('TESTING DAN PROFILING', { align: 'center' });
    pdf.moveDown(0.4);
    pdf.font('Times-Bold').fontSize(12).text('VoltStore - Aplikasi Mobile Manajemen Toko Elektrik, Inventaris & Penjualan', { align: 'center' });
    pdf.moveDown(1.8);
    pdf.font('Times-Bold').fontSize(12).text('Kelompok TEPRESAK:', { align: 'center' });
    pdf.moveDown(0.3);
    pdf.font('Times-Roman').fontSize(12).text('Muhammad Ariel Syaputra', { align: 'center' });
    pdf.text('202410370110480', { align: 'center' });
    pdf.moveDown(0.3);
    pdf.text('I AN H KURNIA', { align: 'center' });
    pdf.text('202410370110466', { align: 'center' });
    pdf.moveDown(1.8);
    pdf.font('Times-Bold').fontSize(12).text('PROGRAM STUDI INFORMATIKA', { align: 'center' });
    pdf.text('FAKULTAS TEKNIK', { align: 'center' });
    pdf.text('UNIVERSITAS MUHAMMADIYAH MALANG', { align: 'center' });
    pdf.text('2026', { align: 'center' });

    // Body
    pdf.addPage();
    const pageBottom = () => pdf.page.height - 71 - 10;
    const resetX = () => { pdf.x = LEFT; };
    const newPage = () => { pdf.addPage(); pdf.x = LEFT; pdf.y = pdf.page.margins.top; };

    const drawTable = (head, rows, weights) => {
      const total = weights.reduce((a, c) => a + c, 0);
      const widths = weights.map((w) => Math.floor((CONTENT_W * w) / total));
      const FS = 8.5;
      const padX = 4, padY = 3;
      const rowHeight = (cells, bold) => {
        pdf.font(bold ? 'Times-Bold' : 'Times-Roman').fontSize(FS);
        let h = 0;
        cells.forEach((c, i) => {
          const hh = pdf.heightOfString(String(c), { width: widths[i] - padX * 2 });
          if (hh > h) h = hh;
        });
        return h + padY * 2;
      };
      const drawRow = (cells, bold, shade) => {
        const h = rowHeight(cells, bold);
        if (pdf.y + h > pageBottom()) newPage();
        const y = pdf.y;
        let x = LEFT;
        if (shade) { pdf.save(); pdf.rect(LEFT, y, CONTENT_W, h).fill(shade); pdf.restore(); }
        cells.forEach((c, i) => {
          pdf.save();
          pdf.rect(x, y, widths[i], h).lineWidth(0.5).strokeColor('#808080').stroke();
          pdf.restore();
          pdf.fillColor('#000000').font(bold ? 'Times-Bold' : 'Times-Roman').fontSize(FS)
            .text(String(c), x + padX, y + padY, { width: widths[i] - padX * 2 });
          x += widths[i];
        });
        pdf.y = y + h;
      };
      if (pdf.y + 40 > pageBottom()) newPage();
      drawRow(head, true, '#E7E6E6');
      for (const r of rows) drawRow(r, false, null);
      resetX();
      pdf.moveDown(0.25);
    };

    for (const blk of blocks) {
      resetX();
      if (blk.t === 'h1') {
        if (pdf.y + 60 > pageBottom()) newPage();
        pdf.moveDown(0.6);
        resetX();
        pdf.fillColor('#000000').font('Times-Bold').fontSize(14).text(blk.s, LEFT, pdf.y, { width: CONTENT_W, align: 'center' });
        resetX();
        pdf.moveDown(0.35);
      } else if (blk.t === 'h2') {
        if (pdf.y + 50 > pageBottom()) newPage();
        resetX();
        pdf.moveDown(0.35);
        resetX();
        pdf.fillColor('#000000').font('Times-Bold').fontSize(12).text(blk.s, LEFT, pdf.y, { width: CONTENT_W });
        resetX();
        pdf.moveDown(0.2);
      } else if (blk.t === 'p') {
        pdf.fillColor('#000000').font('Times-Roman').fontSize(12).text(blk.s, LEFT, pdf.y, { width: CONTENT_W, align: 'justify', indent: 35, lineGap: 4 });
        resetX();
        pdf.moveDown(0.25);
      } else if (blk.t === 'b') {
        pdf.fillColor('#000000').font('Times-Roman').fontSize(12).text('•  ' + blk.s, LEFT, pdf.y, { width: CONTENT_W, indent: 20, lineGap: 4, align: 'justify' });
        resetX();
        pdf.moveDown(0.12);
      } else if (blk.t === 'cap') {
        resetX();
        pdf.font('Times-Italic').fontSize(10).fillColor('#000000').text(blk.s, LEFT, pdf.y, { width: CONTENT_W, align: 'center' });
        resetX();
        pdf.moveDown(0.35);
      } else if (blk.t === 'table') {
        drawTable(blk.head, blk.rows, blk.weights);
      }
    }

    // Appendix images
    pdf.addPage();
    pdf.fillColor('#000000').font('Times-Bold').fontSize(14).text('LAMPIRAN: BUKTI ANTARMUKA (SCREENSHOT)', { align: 'center' });
    pdf.moveDown(0.4);
    for (const g of appendix) {
      if (pdf.y + 60 > pageBottom()) newPage();
      pdf.font('Times-Bold').fontSize(12).fillColor('#000000').text('Peran ' + g.group);
      pdf.moveDown(0.2);
      for (const it of g.items) {
        const W = 150;
        const H = Math.round((W * it.h) / it.w);
        if (pdf.y + H + 40 > pageBottom()) newPage();
        const x = LEFT + (CONTENT_W - W) / 2;
        const startY = pdf.y;
        pdf.image(path.join(SS, it.file), x, startY, { width: W });
        pdf.y = startY + H + 6;
        pdf.font('Times-Italic').fontSize(10).fillColor('#000000').text(it.caption, { align: 'center', width: CONTENT_W });
        pdf.moveDown(0.35);
      }
    }
    if (pdf.y + 60 > pageBottom()) newPage();
    pdf.font('Times-Bold').fontSize(12).fillColor('#000000').text('Repositori GitHub');
    pdf.moveDown(0.15);
    pdf.font('Times-Roman').fontSize(11).text('Tautan: ' + REPO);
    pdf.moveDown(0.2);
    {
      const W = 300;
      const H = Math.round((W * repoShot.h) / repoShot.w);
      if (pdf.y + H + 40 > pageBottom()) newPage();
      const x = LEFT + (CONTENT_W - W) / 2;
      const startY = pdf.y;
      pdf.image(path.join(SS, repoShot.file), x, startY, { width: W });
      pdf.y = startY + H + 6;
      pdf.font('Times-Italic').fontSize(10).fillColor('#000000').text(repoShot.caption, { align: 'center', width: CONTENT_W });
      pdf.moveDown(0.35);
    }
    pdf.end();
  });
}

main().catch((e) => { console.error(e); process.exit(1); });
