/* eslint-disable */
// Generator Laporan Tahap 3 VoltStore (gaya mengikuti Proposal_VoltStore.docx)
// Jalankan: node scripts/generate-report.cjs
const fs = require('fs');
const path = require('path');
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, ImageRun,
  Footer, PageNumber,
} = require('docx');
const PDFDocument = require('pdfkit');

const TNR = 'Times New Roman';
const REPO = 'https://github.com/arielmuhammad8gmailcomumm/VoltStore_Proyek_Mobile';
const SS = path.resolve(__dirname, '..', 'ss_ui');

// ============================== CONTENT =====================================
const blocks = [];
const h1 = (s) => blocks.push({ t: 'h1', s });
const h2 = (s) => blocks.push({ t: 'h2', s });
const p = (s) => blocks.push({ t: 'p', s });
const b = (s) => blocks.push({ t: 'b', s });

h1('RINGKASAN PROYEK');
p('VoltStore adalah aplikasi mobile (React Native + Expo + TypeScript) untuk manajemen toko elektrik: produk dan inventaris, transaksi penjualan, pembelian dan supplier, dashboard dan laporan, approval workflow, audit log, serta pencarian dan pemindaian barcode. Backend dan database menggunakan Supabase (PostgreSQL, Supabase Auth, Row Level Security, dan fungsi database). Aplikasi memiliki tiga peran: Owner, Kasir, dan Petugas Gudang, dengan hak akses yang dibatasi di sisi database.');
p('Tahap 3 berfokus pada integrasi API, pemrosesan asinkron, penanganan offline/timeout/retry/error, serta integrasi Location-Based Service (LBS), sensor, telephony, notifikasi, dan state lifecycle aplikasi.');

h1('CHECKLIST KELENGKAPAN');
p('Seluruh kriteria kelengkapan Tahap 3 telah tersedia pada proyek:');
b('Repository Git — kode dikelola pada repositori Git (GitHub) dengan struktur folder rapi dan dokumentasi pada folder docs/.');
b('API client dan JWT/OAuth — integrasi Supabase (REST/PostgREST dan RPC) dengan autentikasi JWT dari Supabase Auth.');
b('Async/offline handling — async/await, TanStack Query, deteksi koneksi (expo-network), cache, dan pemetaan error terpusat.');
b('LBS dan sensor — expo-location (GPS) dan expo-sensors (accelerometer dan gyroscope) dengan data real-time.');
b('Telephony/notifikasi/lifecycle — Linking (telepon/SMS), expo-notifications (notifikasi lokal dan in-app), serta AppState.');

h1('JAWABAN PERTANYAAN TAHAP 3');
h2('1. Endpoint, DTO, parsing JSON, dan token authentication');
p('Endpoint. Backend memakai Supabase: REST PostgREST untuk operasi data (/rest/v1/<tabel>), RPC untuk logika bisnis (/rest/v1/rpc/<fungsi>) seperti transaksi, penerimaan barang, dan approval, serta Auth (/auth/v1) untuk login. Operasi yang butuh konsistensi dijalankan lewat fungsi database.');
p('DTO. Didefinisikan sebagai tipe TypeScript pada folder src/types (Profile, Product, Sale, dst.) yang selaras kolom database. Argumen RPC memakai nama jelas (p_items, p_payment_method, p_customer_name, p_discount). Validasi klien memakai Zod + React Hook Form, sedangkan validasi otoritatif (harga, stok, hak akses) dilakukan di database.');
p('Parsing JSON. Library supabase-js menangani serialisasi/deserialisasi JSON otomatis; respons PostgREST/RPC dipetakan ke tipe domain tanpa parsing manual.');
p('Token authentication. Supabase Auth memakai JWT (access + refresh token). Access token disimpan aman di Expo SecureStore dan dikirim otomatis pada header Authorization: Bearer <token> + apikey, serta di-refresh otomatis. Password dikelola Supabase Auth. RLS memakai auth.uid() untuk otorisasi per baris sesuai peran.');

h2('2. Penanganan offline, timeout, retry, dan error HTTP');
p('Offline dideteksi real-time dengan expo-network (useNetworkState): muncul banner offline dan checkout diblokir. Data terakhir tetap tampil lewat cache TanStack Query (read-only) dan disegarkan saat online. Timeout ditangani dengan batas waktu request dan status loading/error yang jelas. Retry: query retry=1 (operasi baca), mutasi retry=0 (mencegah transaksi dobel), plus tombol Coba Lagi. Error HTTP dipetakan terpusat: 401 sesi kedaluwarsa, 403 tidak punya izin, 404 tidak ditemukan, 409 duplikat, 5xx coba lagi, jaringan putus tanpa koneksi; pesan mentah database tidak ditampilkan. Antrean transaksi offline multi-perangkat tidak diklaim (di luar MVP).');

h2('3. Proses asynchronous mencegah blocking dan ANR');
p('Seluruh I/O jaringan memakai async/await (non-blocking). TanStack Query mengelola loading/error/cache sehingga UI responsif, dan operasi konsisten dijalankan sebagai satu RPC ke database. Daftar panjang memakai FlatList (virtualized). Animasi/gesture berjalan di UI thread. Setiap proses memakai try/catch/finally dengan state loading, dan seluruh subscription dibersihkan untuk mencegah memory leak dan ANR.');

h2('4. Integrasi LBS, sensor, telephony, notifikasi, dan state lifecycle');
p('LBS: expo-location — izin foreground, getCurrentPositionAsync, reverse geocode, menangani izin ditolak/GPS mati, tidak mengambil lokasi diam-diam. Sensor: expo-sensors (accelerometer & gyroscope) menampilkan data real-time; subscription dibersihkan dan dijeda saat aplikasi background. Telephony: React Native Linking (tel: dan sms:) dari data supplier, nomor divalidasi dan dicek canOpenURL. Notifikasi: expo-notifications (izin, channel Android, local notification, handler foreground) + notifikasi in-app untuk stok kritis dan approval; remote push belum dikonfigurasi (butuh FCM/APNs). Lifecycle: AppState (active/background/inactive) — sensor dijeda di background, listener dibersihkan.');

h2('5. Kontribusi anggota dan pengelolaan source code');
p('Pembagian tugas dijelaskan pada bagian Pembagian Tugas. Source code dikelola dengan Git + GitHub: branch main/dev/feature/*, commit deskriptif, .gitignore (node_modules, .env), rahasia tidak di-commit (memakai .env.example), integrasi lewat review/PR, dan dokumentasi di folder docs/.');

h1('PEMBAGIAN TUGAS DAN JOBDESK');
h2('Ketua — Muhammad Ariel Syaputra (NIM 202410370110480)');
p('Fokus: Backend, basis data, keamanan data, dan integrasi API.');
b('Merancang skema database dan relasi antar tabel.');
b('Menulis migrasi SQL: struktur tabel, index, Row Level Security (RLS), fungsi dan trigger.');
b('Menerapkan autentikasi dan hak akses (Supabase Auth + JWT + RLS) untuk Owner, Kasir, dan Petugas Gudang.');
b('Membangun lapisan API client dan service (Supabase) untuk produk, penjualan, pembelian, laporan, dan approval.');
b('Menyiapkan data awal (seed) dan akun demo, serta koordinasi integrasi dan Quality Assurance.');
b('Menyusun dokumentasi teknis backend dan keamanan.');
p('Skor kontribusi yang diusulkan: 55.');

h2('Anggota — I An H Kurnia (NIM 202410370110466)');
p('Fokus: Frontend mobile, UI/UX, dan fitur perangkat.');
b('Merancang design system dan komponen antarmuka.');
b('Membangun seluruh layar per peran beserta navigasi dengan Expo Router.');
b('Menerapkan form dan validasi (React Hook Form + Zod).');
b('Mengimplementasikan pemindai barcode (expo-camera) dan alur keranjang serta nota.');
b('Mengimplementasikan LBS (expo-location), sensor (expo-sensors), telephony/SMS (Linking), notifikasi (expo-notifications), dan lifecycle (AppState).');
b('Menangani pengalaman offline/jaringan (expo-network) dan status loading/error.');
b('Menyusun dokumentasi UI/UX dan melakukan pengujian tampilan.');
p('Skor kontribusi yang diusulkan: 45.');
p('Catatan: skor kontribusi bersifat usulan dan dapat disesuaikan dengan kesepakatan kelompok. Alternatif setara adalah 50 : 50.');

h1('PENGELOLAAN SOURCE CODE');
p('Repositori proyek (source code) dapat diakses secara publik pada tautan berikut: ' + REPO);
b('Version control menggunakan Git, repositori di GitHub: ' + REPO);
b('Branching: main (stabil), dev (pengembangan), feature/* (fitur baru).');
b('Commit message deskriptif.');
b('Berkas sensitif dan dependensi diabaikan melalui .gitignore (node_modules, .env, .expo).');
b('Rahasia (service role key) tidak di-commit; konfigurasi klien memakai EXPO_PUBLIC_* dan disediakan .env.example.');
b('Integrasi perubahan melalui review/pull request sebelum digabung ke main.');
b('Dokumentasi teknis tersimpan pada folder docs/.');

h1('BUKTI (EVIDENCE)');
b('Repository GitHub (source code): ' + REPO);
b('Tangkapan layar login dan dashboard untuk tiap peran (Owner, Kasir, Petugas Gudang).');
b('Tangkapan layar transaksi kasir mulai dari pencarian/scan barcode hingga nota.');
b('Tangkapan layar menu Approval dan Audit Log.');
b('Tangkapan layar fitur LBS, sensor, dan notifikasi.');
b('Tangkapan layar tabel database dan kebijakan RLS pada dashboard Supabase.');
b('Tangkapan layar struktur repositori dan riwayat commit pada GitHub.');

h1('LAMPIRAN: BUKTI ANTARMUKA (SCREENSHOT)');
p('Berikut tangkapan layar antarmuka VoltStore yang dikelompokkan berdasarkan peran pengguna.');

const appendix = [
  {
    group: 'Owner',
    items: [
      { file: 'photo_2026-12-01_05-01-39.jpg', w: 586, h: 1280, caption: 'Gambar 1. Dashboard Owner — omzet hari ini, estimasi laba kotor, transaksi, produk terlaris, dan stok kritis.' },
      { file: 'photo_2026-12-01_05-01-29.jpg', w: 562, h: 1280, caption: 'Gambar 2. Laporan Penjualan — filter periode, total omzet dan transaksi, produk terlaris.' },
      { file: 'photo_2026-12-01_05-01-34.jpg', w: 562, h: 1280, caption: 'Gambar 3. Manajemen Supplier — daftar supplier beserta kontak.' },
      { file: 'photo_2026-12-01_05-01-01.jpg', w: 586, h: 1280, caption: 'Gambar 4. Detail Supplier — tombol Telepon, SMS, Edit, dan Hapus.' },
      { file: 'photo_2026-12-01_05-01-45.jpg', w: 506, h: 1280, caption: 'Gambar 5. Lokasi Toko (LBS/GPS) — koordinat, akurasi, dan perkiraan alamat.' },
    ],
  },
  {
    group: 'Kasir',
    items: [
      { file: 'photo_2026-12-01_05-01-54.jpg', w: 588, h: 1280, caption: 'Gambar 6. Katalog Produk (Kasir) — pencarian produk untuk ditambahkan ke keranjang.' },
      { file: 'photo_2026-12-01_05-01-49.jpg', w: 589, h: 1280, caption: 'Gambar 7. Keranjang & Checkout — diskon, metode pembayaran, total, dan konfirmasi.' },
    ],
  },
  {
    group: 'Petugas Gudang',
    items: [
      { file: 'photo_2026-12-01_05-01-58.jpg', w: 584, h: 1280, caption: 'Gambar 8. Dashboard Petugas Gudang — stok kritis, menu cepat, daftar perlu ditindaklanjuti.' },
      { file: 'photo_2026-12-01_05-02-02.jpg', w: 585, h: 1280, caption: 'Gambar 9. Daftar Stok — pencarian dan filter kategori/stok kritis.' },
      { file: 'photo_2026-12-01_05-02-11.jpg', w: 562, h: 1280, caption: 'Gambar 10. Detail Produk (Gudang) — harga/stok, riwayat pergerakan, tombol Ajukan Koreksi Stok.' },
      { file: 'photo_2026-12-01_05-02-07.jpg', w: 562, h: 1280, caption: 'Gambar 11. Scan Barcode — kamera untuk memindai barcode produk.' },
      { file: 'photo_2026-12-01_05-02-15.jpg', w: 562, h: 1280, caption: 'Gambar 12. Akun Petugas Gudang — profil, notifikasi, LBS, sensor, dan keluar.' },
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

const docxChildren = [];
docxChildren.push(coverLine('LAPORAN TUGAS BESAR'));
docxChildren.push(coverLine('MATA KULIAH PEMROGRAMAN MOBILE', { after: 520 }));
docxChildren.push(coverLine('DEVELOPMENT: API, LBS, SENSOR, DAN KOMUNIKASI', { center: true, size: 30, after: 240 }));
docxChildren.push(coverLine('VoltStore — Aplikasi Mobile Manajemen Toko Elektrik, Inventaris & Penjualan', { center: true, size: 24, after: 520 }));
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
  if (blk.t === 'h1') {
    docxChildren.push(dH1(blk.s, firstH1));
    firstH1 = false;
  } else if (blk.t === 'h2') docxChildren.push(dH2(blk.s));
  else if (blk.t === 'p') docxChildren.push(dP(blk.s));
  else docxChildren.push(dB(blk.s));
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

// Repository screenshot (docx)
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
  sections: [
    {
      properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1417, right: 1417, bottom: 1417, left: 1701, header: 720, footer: 720 } } },
      footers: {
        default: new Footer({
          children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT], font: TNR, size: 20 })] })],
        }),
      },
      children: docxChildren,
    },
  ],
});

const outDocx = 'D:/Laporan_Tahap3_VoltStore.docx';
const outDocx2 = path.join('D:/VOLTSTORE-FULL-PROJECT/docs', 'Laporan_Tahap3_VoltStore.docx');
const outPdf = 'D:/Laporan_Tahap3_VoltStore.pdf';
const outPdf2 = path.join('D:/VOLTSTORE-FULL-PROJECT/docs', 'Laporan_Tahap3_VoltStore.pdf');

async function main() {
  const buf = await Packer.toBuffer(doc);
  fs.writeFileSync(outDocx, buf);
  fs.writeFileSync(outDocx2, buf);
  console.log('WROTE', outDocx, buf.length);

  await new Promise((resolve, reject) => {
    const pdf = new PDFDocument({ size: 'LETTER', margins: { top: 71, right: 71, bottom: 71, left: 85 }, info: { Title: 'Laporan Tahap 3 VoltStore' } });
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
    pdf.font('Times-Bold').fontSize(15).text('DEVELOPMENT: API, LBS, SENSOR, DAN KOMUNIKASI', { align: 'center' });
    pdf.moveDown(0.4);
    pdf.font('Times-Bold').fontSize(12).text('VoltStore — Aplikasi Mobile Manajemen Toko Elektrik, Inventaris & Penjualan', { align: 'center' });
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
    for (const blk of blocks) {
      if (blk.t === 'h1') {
        pdf.moveDown(0.6);
        pdf.fillColor('#000000').font('Times-Bold').fontSize(14).text(blk.s, { align: 'center' });
        pdf.moveDown(0.35);
      } else if (blk.t === 'h2') {
        pdf.moveDown(0.35);
        pdf.fillColor('#000000').font('Times-Bold').fontSize(12).text(blk.s);
        pdf.moveDown(0.2);
      } else if (blk.t === 'p') {
        pdf.fillColor('#000000').font('Times-Roman').fontSize(12).text(blk.s, { align: 'justify', indent: 35, lineGap: 4 });
        pdf.moveDown(0.25);
      } else {
        pdf.fillColor('#000000').font('Times-Roman').fontSize(12).text('•  ' + blk.s, { indent: 20, lineGap: 4 });
        pdf.moveDown(0.12);
      }
    }

    // Appendix images
    pdf.addPage();
    pdf.fillColor('#000000').font('Times-Bold').fontSize(14).text('LAMPIRAN: BUKTI ANTARMUKA (SCREENSHOT)', { align: 'center' });
    pdf.moveDown(0.4);

    const pageBottom = () => pdf.page.height - 71;
    for (const g of appendix) {
      if (pdf.y + 60 > pageBottom()) {
        pdf.addPage();
        pdf.y = pdf.page.margins.top;
      }
      pdf.font('Times-Bold').fontSize(12).text('Peran ' + g.group);
      pdf.moveDown(0.2);
      for (const it of g.items) {
        const W = 150;
        const H = Math.round((W * it.h) / it.w);
        if (pdf.y + H + 40 > pageBottom()) {
          pdf.addPage();
          pdf.y = pdf.page.margins.top;
        }
        const x = LEFT + (CONTENT_W - W) / 2;
        const startY = pdf.y;
        pdf.image(path.join(SS, it.file), x, startY, { width: W });
        pdf.y = startY + H + 6;
        pdf.font('Times-Italic').fontSize(10).fillColor('#000000').text(it.caption, { align: 'center', width: CONTENT_W });
        pdf.moveDown(0.35);
      }
    }
    // Repository screenshot (pdf)
    {
      if (pdf.y + 60 > pageBottom()) {
        pdf.addPage();
        pdf.y = pdf.page.margins.top;
      }
      pdf.font('Times-Bold').fontSize(12).text('Repositori GitHub');
      pdf.moveDown(0.15);
      pdf.font('Times-Roman').fontSize(11).text('Tautan: ' + REPO);
      pdf.moveDown(0.2);
      const W = 300;
      const H = Math.round((W * repoShot.h) / repoShot.w);
      if (pdf.y + H + 40 > pageBottom()) {
        pdf.addPage();
        pdf.y = pdf.page.margins.top;
      }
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

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
