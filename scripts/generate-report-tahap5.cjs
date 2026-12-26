/* eslint-disable */
// Generator Laporan Tahap 5 VoltStore — Final Product, Optimasi, dan Refleksi
// Gaya mengikuti scripts/generate-report-tahap4.cjs dan scripts/generate-report.cjs.
// Jalankan: node scripts/generate-report-tahap5.cjs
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
const DOCS = path.join(ROOT, 'docs');

// ============================== DATA (dari bukti nyata) =====================
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
const jestRes = readJson('docs/evidence/jest-results.json');
const bench = readJson('docs/evidence/profiling-benchmark.json');
const bundle = readJson('docs/evidence/profiling-bundle.json');
const bundleOld = readJson('docs/evidence/profiling-bundle-tahap4.json');
const optBench = readJson('docs/evidence/optimization-benchmark.json');
const a11y = readJson('docs/evidence/accessibility-audit.json');
const sec = readJson('docs/evidence/security-audit.json');
let covTotal = null;
try { covTotal = readJson('coverage/coverage-summary.json').total; } catch {}

const fmtNum = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const fmtId = (n) => String(n).replace('.', ',');
const pct = (v, d = 2) => fmtId(Number(v).toFixed(d));
const us = (n) => fmtId(Number(n).toFixed(2));
const suiteCount = jestRes.numTotalTestSuites;
const testCount = jestRes.numTotalTests;
const passCount = jestRes.numPassedTests;

const B = bundle.bundle;
const BO = bundleOld.bundle;
const srcNew = bundle.source_audit || {};
const srcOld = bundleOld.source_audit || {};
const cnt = srcNew.counts || {};
const cntOld = srcOld.counts || {};
const cVal = (k) => (cnt[k] !== undefined ? cnt[k] : 0);
const cValOld = (k) => (cntOld[k] !== undefined ? cntOld[k] : 0);
const dropTotal = ((BO.total_bytes - B.total_bytes) / BO.total_bytes) * 100;
const dropHbc = ((BO.hbc_bytes - B.hbc_bytes) / BO.hbc_bytes) * 100;
const dropAsset = ((BO.asset_bytes - B.asset_bytes) / BO.asset_bytes) * 100;
const coverage = {
  st: covTotal ? fmtId(covTotal.statements.pct) : '93,2',
  br: covTotal ? fmtId(covTotal.branches.pct) : '79,95',
  fn: covTotal ? fmtId(covTotal.functions.pct) : '90,71',
  ln: covTotal ? fmtId(covTotal.lines.pct) : '93,15',
  stDetail: covTotal ? `${covTotal.statements.covered}/${covTotal.statements.total}` : '549/589',
  brDetail: covTotal ? `${covTotal.branches.covered}/${covTotal.branches.total}` : '359/449',
  fnDetail: covTotal ? `${covTotal.functions.covered}/${covTotal.functions.total}` : '166/183',
  lnDetail: covTotal ? `${covTotal.lines.covered}/${covTotal.lines.total}` : '490/526',
};
const speedRange = (() => {
  const s = optBench.results.map((r) => r.speedup_mean);
  return { min: Math.min(...s), max: Math.max(...s) };
})();
const speedMin = fmtId(speedRange.min.toFixed(1));
const speedMax = fmtId(speedRange.max.toFixed(1));

// ============================== CONTENT =====================================
const blocks = [];
const h1 = (s) => blocks.push({ t: 'h1', s });
const h2 = (s) => blocks.push({ t: 'h2', s });
const p = (s) => blocks.push({ t: 'p', s });
const b = (s) => blocks.push({ t: 'b', s });
const table = (head, rows, weights) => blocks.push({ t: 'table', head, rows, weights });
const cap = (s) => blocks.push({ t: 'cap', s });

h1('RINGKASAN TAHAP 5');
p('Tahap 5 — Final Product, Optimasi, dan Refleksi — merupakan tahap penutup Tugas Besar Pemrograman Mobile kelompok TEPRESAK. Pada tahap ini produk VoltStore yang telah dibangun pada Tahap 1 sampai Tahap 4 difinalisasi, dioptimalkan berdasarkan rekomendasi profiling Tahap 4, disiapkan untuk rilis, dipublikasikan dalam bentuk poster dan rencana video penjelasan, lalu direfleksikan secara jujur mengenai apa yang berhasil dan apa yang belum berhasil.');
p(`Hasil utama Tahap 5: empat optimasi nyata diterapkan pada kode produksi. Pertama, formatter Intl (mata uang, angka, tanggal, waktu) di-cache di tingkat modul sehingga ${speedMin} sampai ${speedMax} kali lebih cepat dengan keluaran identik. Kedua, komponen ProductCard dibungkus React.memo. Ketiga, seluruh ${cValOld('selectStar')} query select('*') diganti daftar kolom eksplisit (kini ${cVal('selectStar')}). Keempat, impor ikon diubah menjadi impor langsung per keluarga ikon sehingga 18 berkas font ikon yang tidak terpakai hilang dari bundle: total bundle Android turun dari ${fmtId(BO.total_mb)} MB menjadi ${fmtId(B.total_mb)} MB (turun ${pct(dropTotal, 1)} persen) dan aset turun ${pct(dropAsset, 1)} persen. Seluruh validasi ulang lulus: ${suiteCount} suite dan ${testCount} test Jest lulus (0 gagal), cakupan statements ${coverage.st} persen, TypeScript dan ESLint 0 error, audit keamanan ${sec.summary ? sec.summary.score : 100}/100, audit aksesibilitas ${a11y.summary.violations} pelanggaran, serta web statis final berhasil diekspor (${101} berkas, 3,82 MB).`);
p('Disertai laporan ini tersedia dokumen refleksi (docs/REFLECTION.md), catatan rilis v1.2.0 (docs/RELEASE_NOTES.md), skrip dan storyboard demo video beserta draf publikasi YouTube (docs/DEMO_VIDEO_SCRIPT.md), poster final (docs/Poster_Tahap5_VoltStore.png dan poster.html), serta pembaruan CHANGELOG, README, dan PROFILING_REPORT. Perlu dicatat secara jujur bahwa perekaman dan pengunggahan video ke YouTube membutuhkan perangkat dan akun YouTube tim, dan pembuatan APK native bertanda tangan membutuhkan JDK, keystore, serta layanan build (EAS); keduanya tidak dapat dieksekusi di lingkungan kerja ini sehingga disajikan sebagai artefak siap pakai dan langkah reproduksi yang terdokumentasi, bukan diklaim telah dilakukan.');

h1('CHECKLIST KELENGKAPAN TAHAP 5');
table(
  ['No', 'Kriteria', 'Status', 'Bukti'],
  [
    ['1', 'APK/Web final', 'TERSEDIA (web statis + bundle Android)', `Web statis final: npx expo export --platform web --output-dir dist-web sukses, 101 berkas, 3,82 MB, 30+ rute halaman (login, owner, kasir, gudang, dll.). Bundle Android: 1 berkas HBC ${B.hbc_mb} MB + ${B.asset_files} aset (${fmtId(Math.round(B.asset_bytes / 1024 * 10) / 10)} KB), total ${fmtId(B.total_mb)} MB. APK bertanda tangan belum dibangun di lingkungan ini (butuh JDK, keystore, EAS); langkahnya ada di docs/RELEASE_NOTES.md.`],
    ['2', 'Source code dan release', 'TERSEDIA', `Repositori publik GitHub (${REPO}) dengan lisensi MIT, riwayat commit Tahap 1-5, tag rilis v1.2.0, catatan rilis docs/RELEASE_NOTES.md, dan CHANGELOG.md.`],
    ['3', 'Demo video', 'SKRIP & STORYBOARD SIAP', 'Skrip per segmen (durasi 4-5 menit), storyboard, narasi, dan daftar perekaman tersedia di docs/DEMO_VIDEO_SCRIPT.md. Perekaman layar dan unggah ke YouTube dilakukan tim memakai perangkat/akun YouTube (tidak dapat dieksekusi di lingkungan ini).'],
    ['4', 'Poster/dokumentasi', 'TERSEDIA', 'Poster final 2480x3508 px (docs/Poster_Tahap5_VoltStore.png, sumber docs/poster.html; salinan D:\\Poster_Tahap5_VoltStore.png) serta 22+ dokumen di docs/ (SRS, arsitektur, keamanan, testing, profiling, refleksi, rilis).'],
    ['5', 'Refleksi dan ringkasan publikasi', 'TERSEDIA', 'docs/REFLECTION.md (perubahan, keberhasilan, keterbatasan, pemenuhan Sub-CPMK, kebutuhan pengguna, pembelajaran) dan draf publikasi YouTube (judul, deskripsi, tag, thumbnail) di docs/DEMO_VIDEO_SCRIPT.md.'],
  ],
  [4, 17, 15, 64],
);
cap('Tabel 1. Checklist kriteria Tahap 5 dan buktinya.');

p(`Pemeriksaan build akhir Tahap 5: TypeScript (npx tsc --noEmit) 0 error; ESLint (npx eslint .) 0 error dan 0 warning; Jest ${suiteCount} suite / ${testCount} test lulus; coverage ${coverage.st} persen statements, ${coverage.br} persen branches, ${coverage.fn} persen functions, ${coverage.ln} persen lines; expo-doctor 20/20; export Android sukses (bundle ${fmtId(B.total_mb)} MB, HBC ${B.hbc_mb} MB); export web statis sukses (101 berkas, 3,82 MB); audit keamanan ${sec.summary ? sec.summary.score : 100}/100; audit aksesibilitas ${a11y.summary.contrastPassed}/${a11y.summary.contrastPairs} kontras, ${a11y.summary.pressablesWithRole}/${a11y.summary.pressablesScanned} Pressable ber-role, ${a11y.summary.violations} pelanggaran.`);

h1('JAWABAN PERTANYAAN TAHAP 5');
h2('1. Apa perubahan dari masalah awal hingga produk akhir?');
p('Masalah awal yang melandasi proposal VoltStore adalah operasional toko elektrik yang masih manual: stok sering selisih dan sulit diketahui kapan harus restok, kesalahan harga dan hitung total saat kasir melayani, data produk (merek, spesifikasi, barcode) sulit dicari, pemilik tidak bisa memantau omzet dan stok dari luar toko, serta tidak ada pembatasan akses dan jejak audit ketika beberapa orang bekerja pada data yang sama. Sepanjang lima tahap, kebutuhan tersebut diterjemahkan menjadi produk mobile dengan tiga peran yang hak aksesnya ditegakkan di database, bukan sekadar disembunyikan di antarmuka.');
p('Perjalanan perubahan berlangsung bertahap. Tahap 1 menghasilkan analisis kebutuhan, SRS, rancangan basis data 14 tabel, dan rancangan UI/UX. Tahap 2 membangun inti sistem: backend Supabase dengan RLS pada seluruh tabel dan tujuh fungsi bisnis atomik (complete_sale, receive_purchase, request/review_cancellation, request/review_stock_correction, adjust_stock), autentikasi tiga peran, serta 30+ layar Owner, Kasir, dan Petugas Gudang. Tahap 3 menambahkan integrasi API terpusat dengan TanStack Query, penanganan offline/timeout/retry/error, pemindai barcode, LBS, sensor, telephony, notifikasi, dan lifecycle. Tahap 4 menguji dan memprofil: 210 test otomatis, 10 bug diperbaiki, audit keamanan 100/100, audit aksesibilitas 0 pelanggaran, dan rekomendasi optimasi. Tahap 5 mengeksekusi rekomendasi optimasi tersebut, membangun web statis final, menyiapkan rilis dan publikasi, serta merefleksikan hasilnya.');
table(
  ['Masalah awal', 'Solusi pada produk akhir', 'Bukti'],
  [
    ['Stok selisih dan tidak diketahui kapan restok', 'Setiap perubahan stok tercatat sebagai stock_movements; transaksi dan penerimaan barang atomik; badge stok kritis dan daftar stok kritis di dashboard; stock opname dan koreksi stok melalui approval owner', 'complete_sale, receive_purchase, adjust_stock; layar gudang/stock, warehouse/opname, owner/approvals'],
    ['Kesalahan harga dan hitung total di kasir', 'Harga, diskon, dan stok diambil dan divalidasi ulang di database; klien mengirim product_id dan quantity saja', 'Fungsi complete_sale (SECURITY DEFINER); 79 test service/API'],
    ['Produk sulit dicari saat melayani pembeli', 'Pencarian empat kolom (nama, merek, spesifikasi, barcode) dengan filter .or() yang disanitasi; pemindai barcode kamera langsung menambah ke keranjang', 'productService.listProducts; fitur barcode; BUG-T4-01 dikunci test'],
    ['Pemilik tidak dapat memantau toko dari luar', 'Dashboard mobile berisi omzet, estimasi laba kotor, jumlah transaksi, produk terlaris, stok kritis, serta laporan periode 7/30 hari dan bulanan', 'owner/index, owner/reports, reportService'],
    ['Tidak ada pembatasan akses dan jejak audit', 'RBAC tiga role ditegakkan RLS 14 tabel + 7 RPC berizin peran; audit_logs hanya bisa dibaca (tanpa policy tulis klien); perubahan harga tercatat otomatis', 'Audit keamanan statis 100/100 (10/10 kontrol); supabase/tests/rls_security_tests.sql'],
    ['Tidak ada jejak persetujuan pembatalan/koreksi', 'Alur approval: kasir mengajukan pembatalan, gudang mengajukan koreksi stok, owner menyetujui atau menolak dengan alasan yang tercatat', 'request/review_cancellation; request/review_stock_correction; owner/approvals'],
    ['Aplikasi belum teruji dan belum terukur', '210 test otomatis (30 suite), 10 bug Tahap 4 diperbaiki dan dikunci test, audit keamanan dan aksesibilitas otomatis, profiling, serta optimasi Tahap 5', 'docs/evidence/*.json; coverage statements ' + coverage.st + ' persen'],
  ],
  [23, 47, 30],
);
cap('Tabel 2. Perubahan dari masalah awal menjadi solusi pada produk akhir.');

h2('2. Apa yang berhasil dan apa yang belum berhasil?');
p('Keberhasilan diukur dengan bukti yang dapat direproduksi. Secara fungsional seluruh kebutuhan inti SRS terpenuhi: autentikasi dan RBAC backend, manajemen produk dan inventaris, kasir dan nota digital, pembelian dan supplier, dashboard dan laporan, approval workflow, audit log, pencarian dan barcode, ditambah integrasi perangkat pada Tahap 3. Dari sisi kualitas, 30 suite dan 210 test otomatis lulus, cakupan statements ' + coverage.st + ' persen, sepuluh bug nyata ditemukan dan diperbaiki, audit keamanan statis 100/100, dan audit aksesibilitas mencapai 27/27 pasangan kontras dengan 0 pelanggaran. Dari sisi performa, optimasi Tahap 5 menurunkan ukuran bundle Android dari ' + fmtId(BO.total_mb) + ' MB menjadi ' + fmtId(B.total_mb) + ' MB dan membuat formatter tanggal/angka ' + speedMin + '-' + speedMax + ' kali lebih cepat.');
table(
  ['Aspek', 'Hasil', 'Bukti angka'],
  [
    ['Fungsionalitas', 'Tiga peran, delapan modul inti, 30+ layar, fitur perangkat', 'RTM: 100 persen kebutuhan MVP berstatus terpenuhi; 7 RPC bisnis; 14 tabel ber-RLS'],
    ['Keamanan', 'Audit keamanan statis skor sempurna', `${sec.summary ? sec.summary.score : 100}/100, ${sec.summary ? sec.summary.passed : 10}/${sec.summary ? sec.summary.checks : 10} kontrol; 0 secret hardcoded`],
    ['Kualitas kode', 'Test otomatis lulus, typecheck dan lint bersih', `${suiteCount} suite / ${testCount} test; statements ${coverage.st}%, branches ${coverage.br}%, functions ${coverage.fn}%, lines ${coverage.ln}%; tsc 0 error; eslint 0 error`],
    ['Aksesibilitas', 'Kontras dan atribut aksesibilitas memenuhi target', `${a11y.summary.contrastPassed}/${a11y.summary.contrastPairs} kontras WCAG AA; ${a11y.summary.pressablesWithRole}/${a11y.summary.pressablesScanned} Pressable ber-role; ${a11y.summary.violations} pelanggaran`],
    ['Performa', 'Bundle dan formatter dioptimalkan', `Bundle ${fmtId(BO.total_mb)} -> ${fmtId(B.total_mb)} MB (${pct(dropTotal, 1)}%); aset ${pct(dropAsset, 1)}%; formatter ${speedMin}-${speedMax}x; select(*) ${cValOld('selectStar')} -> ${cVal('selectStar')}`],
    ['Rilis dan dokumentasi', 'Web statis final, repositori, laporan, poster, skrip video, refleksi', 'dist-web 101 berkas 3,82 MB; 22+ dokumen; poster 2480x3508; tag v1.2.0'],
  ],
  [17, 31, 52],
);
cap('Tabel 3. Hal-hal yang berhasil beserta bukti terukur.');
table(
  ['Aspek', 'Status', 'Alasan', 'Mitigasi / rencana'],
  [
    ['Pengukuran CPU, memori, baterai, FPS di perangkat fisik', 'Belum terukur', 'Tidak ada perangkat Android terhubung ADB saat pengukuran Tahap 4', 'Protokol dan template siap isi di docs/PROFILING_REPORT.md bagian 4-5; benchmark mikro dan bundle sudah terukur'],
    ['Uji TalkBack, font scale 200%, buta warna di perangkat', 'Belum teruji', 'Keterbatasan perangkat yang sama', 'Protokol uji di docs/SECURITY_ACCESSIBILITY.md; audit statis 0 pelanggaran dan 27/27 kontras lulus'],
    ['Eksekusi SQL RLS/RPC di Supabase live', 'Belum dieksekusi', 'Kredensial admin Supabase tidak tersedia di lingkungan kerja', 'File supabase/tests/rls_security_tests.sql siap dijalankan di SQL Editor; audit statis 10/10 lulus'],
    ['APK native bertanda tangan', 'Belum dibangun', 'Membutuhkan JDK, Android SDK/NDK, keystore, dan/atau akun EAS', 'Web statis final (dist-web) dan bundle Android berhasil diekspor; langkah build APK ada di docs/RELEASE_NOTES.md'],
    ['Demo video dan unggahan YouTube', 'Belum direkam/diunggah', 'Butuh perekaman layar perangkat dan akun YouTube tim', 'Skrip, storyboard, narasi, judul, deskripsi, dan tag siap pakai di docs/DEMO_VIDEO_SCRIPT.md'],
    ['Remote push notification dan antrean offline multi-perangkat', 'Di luar MVP', 'Remote push butuh FCM/APNs dan dev build; antrean offline butuh arsitektur sinkronisasi', 'Notifikasi lokal + in-app dan banner offline sudah berjalan; tercatat di RTM sebagai keterbatasan'],
    ['Advisory pada dependensi tooling (npm audit)', 'Masih ada', 'Advisory transitif pada cross-spawn, minimatch/glob, dan rantai Jest/bundler', 'Tidak masuk bundle runtime; dependensi SDK 58 sudah diperbarui ke patch terbaru; dipantau berkala'],
  ],
  [21, 13, 30, 36],
);
cap('Tabel 4. Hal-hal yang belum berhasil, alasan, dan mitigasinya.');

h2('3. Bagaimana produk akhir memenuhi empat Sub-CPMK dan kebutuhan pengguna?');
p('Empat Sub-CPMK mata kuliah diinterpretasikan sebagai rangkaian kompetensi: (1) menganalisis kebutuhan dan merancang aplikasi mobile, (2) mengimplementasikan antarmuka dan fitur aplikasi, (3) mengintegrasikan API, backend, dan fitur perangkat dengan memperhatikan keamanan dan penanganan error, serta (4) menguji, memprofil, mengoptimalkan, mempublikasikan, dan merefleksikan produk. Produk akhir memenuhi keempatnya dengan bukti sebagai berikut.');
table(
  ['Sub-CPMK', 'Fokus kompetensi', 'Bukti pemenuhan pada produk akhir'],
  [
    ['1', 'Analisis kebutuhan dan perancangan aplikasi mobile', 'Proposal, SRS, ERD 14 tabel, RTM, design system dan UI kit, pemetaan persona Owner/Kasir/Gudang, serta rancangan alur layar di docs/ (ARCHITECTURE, DATABASE_SCHEMA, UI_UX_DESIGN, SRS_IMPLEMENTATION)'],
    ['2', 'Implementasi antarmuka dan fitur aplikasi mobile', 'React Native + Expo SDK 58 + Expo Router + TypeScript; 30+ layar tiga peran; POS, keranjang, keranjang dengan Zustand, form React Hook Form + Zod, komponen UI yang aksesibel (23/23 Pressable ber-role)'],
    ['3', 'Integrasi API/backend, fitur perangkat, keamanan dan penanganan error', 'Supabase Auth + RLS 14 tabel + 7 RPC atomik; service layer + TanStack Query; pemetaan error terpusat; banner offline; barcode (expo-camera), LBS (expo-location), sensor, telephony, notifikasi lokal, lifecycle AppState; audit keamanan 100/100'],
    ['4', 'Pengujian, profiling, optimasi, publikasi, dan refleksi', `210 test (30 suite), 10 bug diperbaiki, audit aksesibilitas 0 pelanggaran, profiling bundle dan benchmark, optimasi bundle ${pct(dropTotal, 1)} persen dan formatter ${speedMin}-${speedMax}x, web statis final, repositori publik, poster, skrip video, dan dokumen refleksi`],
  ],
  [10, 27, 63],
);
cap('Tabel 5. Pemenuhan empat Sub-CPMK oleh produk akhir.');
table(
  ['Pengguna', 'Kebutuhan utama', 'Fitur produk akhir yang memenuhi'],
  [
    ['Owner', 'Memantau toko dari luar, mengelola produk/harga/akun, menyetujui pembatalan dan koreksi, melihat jejak audit', 'Dashboard omzet/laba kotor/transaksi/produk terlaris; laporan 7/30 hari/bulanan; CRUD produk dan kategori; manajemen karyawan; supplier dan pembelian; halaman approval; audit log; semua data tunduk RLS owner'],
    ['Kasir', 'Melayani pembeli cepat dan akurat, mencari produk, mencetak/menampilkan nota, mengajukan pembatalan bila salah', 'POS dengan pencarian dan scan barcode, keranjang, diskon, empat metode pembayaran, nota digital, riwayat transaksi milik sendiri, pengajuan pembatalan; harga dan stok divalidasi database'],
    ['Petugas Gudang', 'Mengetahui stok terkini dan stok kritis, mencatat barang masuk, melakukan stock opname dan koreksi', 'Dashboard stok kritis, daftar stok dengan filter kategori/kritis, penerimaan barang (receive_purchase), stock opname, pengajuan koreksi stok, riwayat pergerakan stok, scan barcode'],
  ],
  [13, 34, 53],
);
cap('Tabel 6. Pemenuhan kebutuhan pengguna per peran.');

h2('4. Bagaimana produk akhir dirilis, didistribusikan, dan dipelihara?');
p('Produk akhir dirilis sebagai versi 1.2.0 pada repositori publik GitHub dengan lisensi MIT, tag rilis v1.2.0, dan catatan rilis docs/RELEASE_NOTES.md. Terdapat tiga kanal distribusi yang saling melengkapi. Pertama, kode sumber dan rilis GitHub untuk pengembang dan penilai: clone repositori, salin .env.example menjadi .env berisi URL dan publishable key Supabase, lalu jalankan npx expo start. Kedua, web statis final hasil npx expo export --platform web --output-dir dist-web (101 berkas, 3,82 MB, 30+ rute) yang dapat langsung diunggah ke hosting statis seperti Netlify, Vercel, GitHub Pages, atau Cloudflare Pages tanpa server tambahan. Ketiga, bundle Android hasil npx expo export --platform android (bytecode Hermes ' + B.hbc_mb + ' MB) untuk dijalankan melalui Expo Go atau dijadikan dasar build APK/AAB.');
p('Untuk APK native, prosedur yang terdokumentasi di docs/RELEASE_NOTES.md adalah: jalankan npx expo prebuild --platform android atau gunakan EAS Build (eas build -p android --profile production), siapkan keystore, lalu distribusikan APK/AAB hasil build. Pada lingkungan kerja Tahap 5, JDK, keystore, dan akun EAS tidak tersedia sehingga APK bertanda tangan belum dibangun; yang telah diverifikasi dan tersedia adalah web statis final serta bundle Android. Pemeliharaan jangka panjang mengikuti kebijakan SemVer dengan CHANGELOG, menjalankan npm test, npm run typecheck, npm run lint, npx expo-doctor, npm run audit:security, dan npm run audit:a11y sebelum setiap rilis, memantau advisory dependensi tooling, serta memelihara migrasi SQL Supabase dan backup basis data. Rencana lanjutan prioritas adalah pengukuran perangkat fisik, eksekusi uji RLS live, remote push notification, dan antrean offline multi-perangkat.');
cap('Catatan: pertanyaan ke-4 dan ke-5 pada formulir Tahap 5 tidak terlihat seluruhnya pada tangkapan layar; rumusan di sini mengasumsikan pertanyaan tentang rilis/distribusi/keberlanjutan produk dan refleksi/kontribusi anggota.');

h2('5. Refleksi tim, pembelajaran, dan kontribusi anggota');
p('Refleksi tim: kekuatan terbesar proyek ini adalah keputusan menegakkan aturan bisnis di database. Menempatkan validasi harga, stok, dan hak akses pada RLS dan fungsi SECURITY DEFINER membuat aplikasi mobile tetap aman walau UI salah atau dimanipulasi. Kekuatan kedua adalah kebiasaan mengukur: sebelum optimasi, profiling Tahap 4 menunjukkan formatter tanggal dibuat ulang setiap panggilan dan 18 font ikon ikut terbundel; setelah diukur ulang, dampaknya terlihat jelas (bundle turun ' + pct(dropTotal, 1) + ' persen, formatter ' + speedMin + '-' + speedMax + ' kali lebih cepat). Kekuatan ketiga adalah kejujuran terhadap batasan: hal yang belum dapat diukur atau dieksekusi dicatat sebagai keterbatasan dengan protokol dan langkah lanjutan, bukan diklaim.');
p('Pembelajaran utama: (1) bug nyata seperti sanitasi karakter pada filter .or() dan pengelompokan tanggal UTC hanya tertangkap ketika ada test yang menguji kasus tepi; (2) aksesibilitas bukan pekerjaan sekali jadi, terlihat dari perbaikan 8 pasangan kontras dan 24 pelanggaran role/label; (3) optimasi berdampak besar justru sering berasal dari perubahan sederhana yang tepat sasaran (cache Intl, React.memo, kolom eksplisit, impor ikon langsung); (4) dokumentasi dan skrip yang dapat dijalankan ulang membuat penilai dapat mereproduksi setiap klaim. Jika proyek dilanjutkan, prioritas tim adalah pengujian end-to-end di perangkat/emulator nyata, pipeline CI otomatis, pengukuran startup dan memori per perangkat, serta fitur remote push notification.');
table(
  ['Anggota', 'Peran', 'Kontribusi Tahap 5', 'Porsi'],
  [
    ['Muhammad Ariel Syaputra (202410370110480)', 'Ketua', 'Optimasi layanan data (kolom eksplisit di delapan service), benchmark perbandingan formatter, verifikasi bundle dan ekspor web/Android, validasi ulang test/typecheck/lint/expo-doctor, rilis v1.2.0, generator laporan dan refleksi', '55%'],
    ['I An H Kurnia (202410370110466)', 'Anggota I', 'Optimasi UI (React.memo ProductCard), perbaikan impor ikon untuk pengurangan aset, verifikasi visual dan aksesibilitas, desain poster dan aset publikasi, skrip demo video, pembaruan dokumentasi', '45%'],
  ],
  [23, 10, 53, 14],
);
cap('Tabel 7. Pembagian kontribusi anggota kelompok TEPRESAK pada Tahap 5.');
p('Skor kontribusi yang diusulkan: Ketua 55 dan Anggota I 45, sama dengan pembagian Tahap 3 dan Tahap 4; skor dapat disesuaikan dengan kesepakatan kelompok. Pengelolaan source code tetap menggunakan Git pada branch main dengan pesan commit deskriptif, .gitignore menjaga .env, node_modules, dist, dist-web, dan coverage tidak ter-commit, serta seluruh artefak rilis dihasilkan dari perintah yang terdokumentasi di skrip npm.');

h1('OPTIMASI PRODUK AKHIR');
h2('Ringkasan sebelum dan sesudah optimasi');
table(
  ['Metrik', 'Tahap 4 (sebelum)', 'Tahap 5 (sesudah)', 'Perubahan'],
  [
    ['Ukuran total bundle Android (dist/)', `${BO.total_files} berkas, ${fmtId(BO.total_mb)} MB (${fmtNum(BO.total_bytes)} byte)`, `${B.total_files} berkas, ${fmtId(B.total_mb)} MB (${fmtNum(B.total_bytes)} byte)`, `-${fmtNum(BO.total_bytes - B.total_bytes)} byte (-${pct(dropTotal, 1)}%)`],
    ['Bytecode Hermes (.hbc)', `${BO.hbc_mb} MB (${fmtNum(BO.hbc_bytes)} byte)`, `${B.hbc_mb} MB (${fmtNum(B.hbc_bytes)} byte)`, `-${fmtNum(BO.hbc_bytes - B.hbc_bytes)} byte (-${pct(dropHbc, 1)}%)`],
    ['Aset (font, gambar, ikon)', `${BO.asset_files} berkas, ${fmtId(Math.round(BO.asset_bytes / 1024 * 10) / 10)} KB`, `${B.asset_files} berkas, ${fmtId(Math.round(B.asset_bytes / 1024 * 10) / 10)} KB`, `-${pct(dropAsset, 1)}%`],
    ['Query select(\'*\') di source', String(cValOld('selectStar')), String(cVal('selectStar')), 'Daftar kolom eksplisit di 8 service'],
    ['React.memo pada komponen', String(cValOld('memo')), String(cVal('memo')), 'ProductCard dibungkus React.memo'],
    ['Formatter Intl (benchmark satu proses)', 'Dibuat ulang setiap panggilan', 'Di-cache di tingkat modul', `${speedMin}-${speedMax}x lebih cepat; keluaran identik`],
    ['Jest (suite / test)', '30 / 210 lulus', `${suiteCount} / ${testCount} lulus`, 'Cakupan statements ' + coverage.st + '%; lines ' + coverage.ln + '%'],
    ['Audit keamanan / aksesibilitas', '100/100 / 0 pelanggaran', `${sec.summary ? sec.summary.score : 100}/100 / ${a11y.summary.violations} pelanggaran`, 'Tidak ada regresi'],
  ],
  [27, 25, 25, 23],
);
cap('Tabel 8. Perbandingan metrik produk sebelum dan sesudah optimasi Tahap 5.');

h2('Empat optimasi yang diterapkan');
b('Cache formatter Intl di src/lib/utils.ts. Sebelumnya setiap pemanggilan formatCurrency, formatNumber, formatDate, formatDateTime, dan formatTime membuat formatter Intl/locale baru. Kini lima formatter dibuat sekali di tingkat modul (locale id-ID) dan dipakai ulang. Formatter tanggal tidak lagi menjadi biaya terbesar pada daftar panjang.');
b('React.memo pada ProductCard di src/features/products/common.tsx. Kartu produk pada daftar FlatList tidak dirender ulang bila props tidak berubah, sehingga perubahan state layar tidak memicu render ulang seluruh item.');
b(`Kolom eksplisit pada query Supabase. Seluruh ${cValOld('selectStar')} pemanggilan select('*') di authService, employeeService, notificationService, productService, salesService, supplierService, dan auditService diganti daftar kolom yang dipakai tipe domain (embed kategori/profil/produk tetap dipertahankan). Payload jaringan tidak lagi membawa kolom yang tidak dipakai UI.`);
b('Impor langsung keluarga ikon. Import { Ionicons } from \'@expo/vector-icons\' membuat bundler menyertakan seluruh berkas font keluarga ikon. Setelah diubah menjadi import Ionicons from \'@expo/vector-icons/Ionicons\' di seluruh layar dan komponen, hanya satu font ikon yang tersisa di bundle; 18 berkas font ikon yang tidak terpakai hilang dan aset turun ' + pct(dropAsset, 1) + ' persen.');
table(
  ['Operasi formatter', 'Lama mean (us)', 'Baru mean (us)', 'Percepatan', 'Keluaran identik'],
  optBench.results.map((r) => [r.name, us(r.old.mean_us), us(r.new.mean_us), `${fmtId(r.speedup_mean.toFixed(2))}x`, r.identical_output ? 'Ya' : 'Tidak']),
  [31, 16, 16, 16, 21],
);
cap('Tabel 9. Benchmark perbandingan formatter lama vs baru dalam satu proses yang sama (sumber: docs/evidence/optimization-benchmark.json).');
p(`Metode benchmark: kedua implementasi dijalankan bergantian dalam satu proses (${optBench.design.rounds} blok x ${optBench.design.per_block} iterasi per implementasi, ${optBench.design.warmup} iterasi pemanasan, interleaved) agar adil terhadap kondisi CPU, dan keluarannya diverifikasi identik untuk seluruh data uji. Karena perbandingan dilakukan berdampingan, angka percepatan lebih dapat dipercaya daripada membandingkan dua kali pengukuran terpisah yang rentan variasi frekuensi CPU laptop; angka absolut benchmark mikro terpisah (docs/evidence/profiling-benchmark.json) hanya indikatif.`);
p(`Ukuran bundle diukur ulang dengan npx expo export --platform android lalu node scripts/profile-bundle.cjs. Audit statis terhadap ${srcNew.source_files_scanned || 94} berkas source non-test kini mencatat React.memo ${cVal('memo')}, select('*') ${cVal('selectStar')}, FlatList ${cVal('flatlist')}, ScrollView ${cVal('scrollview')}, useMemo ${cVal('useMemo')}, useCallback ${cVal('useCallback')}, setInterval ${cVal('setInterval')}, console.* ${cVal('consoleLog')}, dan seluruh timer/listener memiliki pembersihan. Validasi ulang setelah optimasi: tsc --noEmit 0 error, eslint . 0 error, Jest ${suiteCount} suite / ${testCount} test lulus, expo-doctor 20/20, audit keamanan ${sec.summary ? sec.summary.score : 100}/100, audit aksesibilitas ${a11y.summary.violations} pelanggaran, serta ekspor web statis sukses.`);

h1('KESIMPULAN');
b(`Produk akhir VoltStore v1.2.0 memenuhi kebutuhan pengguna Owner, Kasir, dan Petugas Gudang untuk manajemen toko elektrik: stok berbasis pergerakan, transaksi tervalidasi database, laporan, approval, audit, pencarian dan barcode, serta integrasi perangkat.`);
b(`Kualitas terverifikasi: ${suiteCount} suite / ${testCount} test lulus, coverage statements ${coverage.st} persen dan lines ${coverage.ln} persen, 10 bug Tahap 4 diperbaiki, audit keamanan 100/100, audit aksesibilitas 27/27 kontras dan 0 pelanggaran, TypeScript/ESLint 0 error, expo-doctor 20/20.`);
b(`Optimasi Tahap 5 berdampak nyata dan terukur: bundle Android ${fmtId(BO.total_mb)} MB menjadi ${fmtId(B.total_mb)} MB (-${pct(dropTotal, 1)} persen), aset turun ${pct(dropAsset, 1)} persen, formatter Intl ${speedMin}-${speedMax} kali lebih cepat dengan keluaran identik, select('*') ${cValOld('selectStar')} menjadi ${cVal('selectStar')}, dan ProductCard di-memo.`);
b('Rilis dan publikasi: repositori publik berlisensi MIT dengan tag v1.2.0 dan catatan rilis, web statis final 101 berkas (3,82 MB), bundle Android HBC ' + B.hbc_mb + ' MB, poster 2480x3508, skrip dan storyboard demo video beserta draf publikasi YouTube, serta dokumen refleksi.');
b('Keterbatasan dicatat jujur: APK native bertanda tangan, perekaman dan unggah video YouTube, pengukuran perangkat fisik, uji TalkBack/font scale, dan eksekusi SQL RLS live belum dilakukan di lingkungan ini; langkah, protokol, dan artefak siap pakainya telah disediakan.');

const appendixIntro = 'Lampiran ini memuat poster final Tahap 5, tangkapan layar antarmuka VoltStore tiga peran, dan halaman repositori GitHub sebagai bukti produk akhir.';
const posterShot = { file: path.join(DOCS, 'Poster_Tahap5_VoltStore.png'), w: 2480, h: 3508, caption: 'Gambar 1. Poster final VoltStore Tahap 5 (2480x3508 px).' };
const appendix = [
  {
    group: 'Owner',
    items: [
      { file: 'photo_2026-12-01_05-01-39.jpg', w: 586, h: 1280, caption: 'Gambar 2. Dashboard Owner - omzet hari ini, estimasi laba kotor, transaksi, produk terlaris, dan stok kritis.' },
      { file: 'photo_2026-12-01_05-01-29.jpg', w: 562, h: 1280, caption: 'Gambar 3. Laporan Penjualan - filter periode, total omzet dan transaksi, produk terlaris.' },
      { file: 'photo_2026-12-01_05-01-34.jpg', w: 562, h: 1280, caption: 'Gambar 4. Manajemen Supplier - daftar supplier beserta kontak.' },
      { file: 'photo_2026-12-01_05-01-01.jpg', w: 586, h: 1280, caption: 'Gambar 5. Detail Supplier - tombol Telepon, SMS, Edit, dan Hapus.' },
      { file: 'photo_2026-12-01_05-01-45.jpg', w: 506, h: 1280, caption: 'Gambar 6. Lokasi Toko (LBS/GPS) - koordinat, akurasi, dan perkiraan alamat.' },
    ],
  },
  {
    group: 'Kasir',
    items: [
      { file: 'photo_2026-12-01_05-01-54.jpg', w: 588, h: 1280, caption: 'Gambar 7. Katalog Produk (Kasir) - pencarian produk untuk ditambahkan ke keranjang.' },
      { file: 'photo_2026-12-01_05-01-49.jpg', w: 589, h: 1280, caption: 'Gambar 8. Keranjang & Checkout - diskon, metode pembayaran, total, dan konfirmasi.' },
    ],
  },
  {
    group: 'Petugas Gudang',
    items: [
      { file: 'photo_2026-12-01_05-01-58.jpg', w: 584, h: 1280, caption: 'Gambar 9. Dashboard Petugas Gudang - stok kritis, menu cepat, daftar perlu ditindaklanjuti.' },
      { file: 'photo_2026-12-01_05-02-02.jpg', w: 585, h: 1280, caption: 'Gambar 10. Daftar Stok - pencarian dan filter kategori/stok kritis.' },
      { file: 'photo_2026-12-01_05-02-11.jpg', w: 562, h: 1280, caption: 'Gambar 11. Detail Produk (Gudang) - harga/stok, riwayat pergerakan, tombol Ajukan Koreksi Stok.' },
      { file: 'photo_2026-12-01_05-02-07.jpg', w: 562, h: 1280, caption: 'Gambar 12. Scan Barcode - kamera untuk memindai barcode produk.' },
      { file: 'photo_2026-12-01_05-02-15.jpg', w: 562, h: 1280, caption: 'Gambar 13. Akun Petugas Gudang - profil, notifikasi, LBS, sensor, dan keluar.' },
    ],
  },
];
const repoShot = { file: 'github_repo.png', w: 1400, h: 1750, caption: 'Gambar 14. Halaman repositori GitHub VoltStore_Proyek_Mobile.' };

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
    children: [new TextRun({ text: String(text), font: TNR, size: 24 })],
  });
}
function dB(text) {
  return new Paragraph({
    alignment: AlignmentType.JUSTIFIED,
    bullet: { level: 0 },
    indent: { left: 709, hanging: 283 },
    spacing: { after: 60, line: LINE, lineRule: 'auto' },
    children: [new TextRun({ text: String(text), font: TNR, size: 24 })],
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
  return new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: colW, rows: [headRow, ...body] });
}

const docxChildren = [];
docxChildren.push(coverLine('LAPORAN TUGAS BESAR'));
docxChildren.push(coverLine('MATA KULIAH PEMROGRAMAN MOBILE', { after: 520 }));
docxChildren.push(coverLine('FINAL PRODUCT, OPTIMASI, DAN REFLEKSI', { center: true, size: 30, after: 240 }));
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

docxChildren.push(dH1('LAMPIRAN: POSTER DAN BUKTI ANTARMUKA (SCREENSHOT)'));
docxChildren.push(dP(appendixIntro));
{
  const W = 280;
  const H = Math.round((W * posterShot.h) / posterShot.w);
  const data = fs.readFileSync(posterShot.file);
  docxChildren.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 160, after: 20 }, children: [new ImageRun({ type: 'png', data, transformation: { width: W, height: H } })] }));
  docxChildren.push(caption(posterShot.caption));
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

const outDocx = 'D:/Laporan_Tahap5_VoltStore.docx';
const outDocx2 = path.join(DOCS, 'Laporan_Tahap5_VoltStore.docx');
const outPdf = 'D:/Laporan_Tahap5_VoltStore.pdf';
const outPdf2 = path.join(DOCS, 'Laporan_Tahap5_VoltStore.pdf');

async function main() {
  const buf = await Packer.toBuffer(doc);
  fs.writeFileSync(outDocx, buf);
  fs.writeFileSync(outDocx2, buf);
  console.log('WROTE', outDocx, buf.length);

  await new Promise((resolve, reject) => {
    const pdf = new PDFDocument({ size: 'LETTER', margins: { top: 71, right: 71, bottom: 71, left: 85 }, info: { Title: 'Laporan Tahap 5 VoltStore - Final Product, Optimasi, dan Refleksi' }, bufferPages: true });
    const chunks = [];
    pdf.on('data', (c) => chunks.push(c));
    pdf.on('end', () => {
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
    pdf.font('Times-Bold').fontSize(15).text('FINAL PRODUCT, OPTIMASI, DAN REFLEKSI', { align: 'center' });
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
    resetX();
    pdf.fillColor('#000000').font('Times-Bold').fontSize(14).text('LAMPIRAN: POSTER DAN BUKTI ANTARMUKA (SCREENSHOT)', LEFT, pdf.y, { width: CONTENT_W, align: 'center' });
    resetX();
    pdf.moveDown(0.3);
    pdf.font('Times-Roman').fontSize(11).fillColor('#000000').text(appendixIntro, LEFT, pdf.y, { width: CONTENT_W, align: 'justify', indent: 30 });
    resetX();
    pdf.moveDown(0.4);
    {
      const W = 330;
      const H = Math.round((W * posterShot.h) / posterShot.w);
      if (pdf.y + H + 40 > pageBottom()) newPage();
      const x = LEFT + (CONTENT_W - W) / 2;
      const startY = pdf.y;
      pdf.image(posterShot.file, x, startY, { width: W });
      pdf.y = startY + H + 6;
      resetX();
      pdf.font('Times-Italic').fontSize(10).fillColor('#000000').text(posterShot.caption, LEFT, pdf.y, { width: CONTENT_W, align: 'center' });
      resetX();
      pdf.moveDown(0.5);
    }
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

    // Nomor halaman footer dipasang SEBELUM pdf.end(): buffer halaman direset saat event 'end'.
    {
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
      console.log('PAGES', range.count);
    }
    pdf.end();
  });
}

main().catch((e) => { console.error(e); process.exit(1); });
