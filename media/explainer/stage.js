/* eslint-disable */
/* ============================================================
   VoltStore Explainer Engine — deterministic VS.seek(t) + interactive shell
   ============================================================ */
(function () {
  'use strict';
  const TL = window.VS_TIMELINE;
  const VS = window.VS;
  const params = new URLSearchParams(location.search);
  const RENDER = params.has('render') || window.__VS_RENDER__ === true;
  if (RENDER) document.body.classList.add('render');
  if (window.__VS_BUNDLED__) document.body.classList.add('bundled');

  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const easeBack = (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
  const fmtNum = (v, dec) => {
    const s = Math.abs(v).toFixed(dec);
    const parts = s.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return parts.join(',');
  };
  const fmtTime = (t) => {
    t = Math.max(0, t);
    const m = Math.floor(t / 60), s = Math.floor(t % 60);
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  };

  /* ---------------- SVG helpers ---------------- */
  const SVG_NS = 'http://www.w3.org/2000/svg';
  function boltPath() {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 64 64');
    const p = document.createElementNS(SVG_NS, 'path');
    p.setAttribute('d', 'M37 5 13 36h16l-4 23 27-34H37z');
    svg.appendChild(p);
    return svg;
  }

  /* ---------------- build scenes ---------------- */
  const scenesRoot = document.getElementById('scenes');
  const scenes = TL.scenes.map((sc, idx) => {
    const el = document.createElement('section');
    el.className = 'scene ' + sc.id;
    el.dataset.id = sc.id;
    const builder = VS.scenes[sc.id];
    el.innerHTML = builder ? builder(sc) : '';
    scenesRoot.appendChild(el);
    const state = { sc, idx, el, anims: [], swaps: [], active: false };
    return state;
  });

  function parseAt(str, sc) {
    str = String(str).trim();
    if (str.indexOf('beat:') === 0) {
      const rest = str.slice(5);
      const m = rest.match(/^([a-zA-Z0-9_]+)([+-][0-9.]+)?$/);
      if (m && sc.beats && sc.beats[m[1]] !== undefined) {
        return sc.voStart + sc.beats[m[1]] + (m[2] ? parseFloat(m[2]) : 0);
      }
      return sc.voStart + 0.4;
    }
    const v = parseFloat(str);
    return isNaN(v) ? 0 : v;
  }

  function initScene(state) {
    const sc = state.sc, root = state.el;
    root.querySelectorAll('[data-anim], [data-out-at]').forEach((el) => {
      if (el._vsInit) return;
      el._vsInit = true;
      const hasAnim = el.hasAttribute('data-anim');
      const type = hasAnim ? (el.getAttribute('data-anim') || 'up') : null;
      const delay = hasAnim ? parseAt(el.getAttribute('data-at') || '0', sc) : 0;
      const dur = hasAnim ? (parseFloat(el.getAttribute('data-dur')) || 0.55) : 0;
      const outAttr = el.getAttribute('data-out-at');
      const outDelay = outAttr != null ? parseAt(outAttr, sc) : null;
      const outDur = parseFloat(el.getAttribute('data-out-dur')) || 0.35;
      const fl = el.getAttribute('data-float');
      let float = null;
      if (fl) { const p = fl.split('|').map(Number); float = { amp: p[0] || 3, speed: p[1] || 1.5, phase: p[2] || 0 }; }
      const num = type === 'num' ? {
        from: parseFloat(el.getAttribute('data-from') || '0'),
        to: parseFloat(el.getAttribute('data-to') || '0'),
        dec: parseInt(el.getAttribute('data-dec') || '0', 10),
        prefix: el.getAttribute('data-prefix') || '',
        suffix: el.getAttribute('data-suffix') || '',
      } : null;
      const st = { el, type, delay, dur, outDelay, outDur, float, num, baseRot: parseFloat(el.getAttribute('data-rot')) || 0, len: 0, drawInit: false };
      if (type === 'draw' && el.getTotalLength) {
        try { st.len = el.getTotalLength(); } catch (e) { st.len = 0; }
      }
      el._vs = st;
      state.anims.push(st);
    });
    root.querySelectorAll('.swap').forEach((wrap) => {
      if (wrap._vsInit) return;
      wrap._vsInit = true;
      const imgs = Array.from(wrap.querySelectorAll('img')).map((img) => ({
        img, show: parseAt(img.getAttribute('data-show') || '0', sc),
      })).sort((a, b) => a.show - b.show);
      state.swaps.push(imgs);
    });
  }

  function applyAnim(s, lt) {
    const el = s.el;
    const type = s.type;
    let e = 0;
    if (type) {
      if (s.dur > 0) e = easeOutCubic(clamp((lt - s.delay) / s.dur, 0, 1));
      else e = lt >= s.delay ? 1 : 0;
      const rawP = s.dur > 0 ? clamp((lt - s.delay) / s.dur, 0, 1) : e;
      let outP = 0;
      if (s.outDelay != null) outP = clamp((lt - s.outDelay) / s.outDur, 0, 1);
      let opacity = 1;
      let tf = '';
      if (type === 'draw') {
        if (!s.drawInit) { el.style.strokeDasharray = s.len + ' ' + s.len; el.style.strokeDashoffset = s.len; s.drawInit = true; }
        el.style.strokeDashoffset = String(s.len * (1 - e));
        opacity = 1;
      } else if (type === 'wipe') {
        el.style.clipPath = 'inset(0 ' + ((1 - e) * 100).toFixed(2) + '% 0 0)';
        el.style.webkitClipPath = el.style.clipPath;
        opacity = 1;
      } else if (type === 'num' && s.num) {
        const v = s.num.from + (s.num.to - s.num.from) * e;
        el.textContent = s.num.prefix + fmtNum(v, s.num.dec) + s.num.suffix;
        opacity = 1;
      } else if (type === 'pop') {
        const sc = 0.6 + 0.4 * easeBack(rawP);
        tf = 'translateY(' + ((1 - e) * 10).toFixed(2) + 'px) scale(' + sc.toFixed(4) + ')';
        opacity = clamp(rawP * 4, 0, 1);
      } else if (type === 'left') {
        tf = 'translate3d(' + (-(1 - e) * 64).toFixed(2) + 'px,0,0)';
        opacity = clamp(rawP * 2.5, 0, 1);
      } else if (type === 'right') {
        tf = 'translate3d(' + ((1 - e) * 64).toFixed(2) + 'px,0,0)';
        opacity = clamp(rawP * 2.5, 0, 1);
      } else if (type === 'zoom') {
        tf = 'scale(' + (0.82 + 0.18 * e).toFixed(4) + ')';
        opacity = clamp(rawP * 2, 0, 1);
      } else if (type === 'stamp') {
        const sc = 1.65 - 0.65 * easeBack(rawP);
        tf = 'rotate(-5deg) scale(' + sc.toFixed(4) + ')';
        opacity = clamp(rawP * 3, 0, 1);
      } else if (type === 'grow-x') {
        tf = 'scaleX(' + e.toFixed(4) + ')';
        el.style.transformOrigin = 'left center';
        opacity = 1;
      } else if (type === 'grow-y') {
        tf = 'scaleY(' + e.toFixed(4) + ')';
        el.style.transformOrigin = 'center bottom';
        opacity = 1;
      } else if (type === 'fade') {
        opacity = e;
      } else { // up (default)
        tf = 'translate3d(0,' + ((1 - e) * 34).toFixed(2) + 'px,0) scale(' + (0.97 + 0.03 * e).toFixed(4) + ')';
        opacity = clamp(rawP * 2.5, 0, 1);
      }
      if (outP > 0) opacity *= (1 - outP);
      el.style.opacity = String(clamp(opacity, 0, 1));
      if (type !== 'draw' && type !== 'wipe' && type !== 'num') {
        let full = tf;
        if (s.baseRot) full += ' rotate(' + s.baseRot + 'deg)';
        if (outP > 0) full = 'translate3d(0,' + (-outP * 16).toFixed(2) + 'px,0) ' + full;
        if (s.float) {
          const f = s.float;
          full += ' translateY(' + (Math.sin(lt * f.speed + f.phase) * f.amp).toFixed(2) + 'px) rotate(' + (Math.sin(lt * f.speed * 0.7 + f.phase) * 0.9).toFixed(2) + 'deg)';
        }
        el.style.transform = full.trim();
      }
    } else {
      // out-only element
      let outP = 0;
      if (s.outDelay != null) outP = clamp((lt - s.outDelay) / s.outDur, 0, 1);
      el.style.opacity = String(1 - outP);
      if (outP > 0) el.style.transform = 'translate3d(0,' + (-outP * 16).toFixed(2) + 'px,0)';
      else if (el.style.transform) el.style.transform = '';
    }
  }

  function applyScene(state, lt) {
    for (let i = 0; i < state.anims.length; i++) applyAnim(state.anims[i], lt);
    for (let i = 0; i < state.swaps.length; i++) {
      const imgs = state.swaps[i];
      for (let j = 0; j < imgs.length; j++) {
        const it = imgs[j], next = imgs[j + 1];
        const a = clamp((lt - it.show) / 0.28, 0, 1);
        const b = next ? clamp((next.show - lt) / 0.28, 0, 1) : 1;
        it.img.style.opacity = String(Math.min(a, b));
      }
    }
  }

  /* ---------------- stage refs ---------------- */
  const stage = document.getElementById('stage');
  const flash = document.getElementById('flash');
  const flashBolt = flash.querySelector('.flash-bolt');
  const progFill = document.querySelector('#stage-progress i');
  const total = TL.total;

  let curT = -1;
  let activeIdx = -1;
  function seekRaw(t) {
    t = clamp(Number(t) || 0, 0, total);
    curT = t;
    let idx = 0;
    for (let i = 0; i < scenes.length; i++) {
      const s = scenes[i].sc;
      if (t >= s.start && t < s.start + s.dur) { idx = i; break; }
      if (i === scenes.length - 1) idx = i;
    }
    if (idx !== activeIdx) {
      activeIdx = idx;
      scenes.forEach((st, i) => {
        st.active = i === idx;
        st.el.classList.toggle('active', i === idx);
        if (!st._inited) { initScene(st); st._inited = true; }
      });
      onSceneChange(idx, t);
    }
    const st = scenes[idx];
    applyScene(st, t - st.sc.start);

    // lightning transition at scene boundaries
    let op = 0;
    for (let i = 1; i < scenes.length; i++) {
      const dt = t - scenes[i].sc.start;
      if (dt >= 0 && dt < 0.42) {
        const a = Math.exp(-dt * 12) * (0.86 + 0.14 * Math.sin(dt * 85));
        if (a > op) op = a;
      }
    }
    if (op > 0.005) {
      flash.style.opacity = String(op * 0.92);
      const sc = 0.72 + op * 0.42;
      flashBolt.style.transform = 'translate(-50%,-52%) scale(' + sc.toFixed(3) + ') rotate(' + ((1 - op) * -10).toFixed(1) + 'deg)';
    } else if (flash.style.opacity !== '0') {
      flash.style.opacity = '0';
    }
    if (progFill) progFill.style.width = (clamp(t / total, 0, 1) * 100).toFixed(3) + '%';
  }

  /* ---------------- interactive shell ---------------- */
  const audio = RENDER ? null : new Audio('audio/mix.m4a');
  if (audio) { audio.preload = 'auto'; audio.id = 'vsAudio'; audio.style.display = 'none'; document.body.appendChild(audio); }
  let playing = false, rafId = 0, useFallback = false, fallbackStart = 0, fallbackBase = 0;
  const $ = (id) => document.getElementById(id);
  let ui = {};
  if (!RENDER) {
    ui = {
      playBtn: $('playBtn'), playIcon: $('playIcon'), timeCode: $('timeCode'),
      scrubWrap: $('scrubWrap'), scrubFill: $('scrubFill'), scrubHead: $('scrubHead'),
      scrubSegs: $('scrubSegs'), scrubMarks: $('scrubMarks'),
      panel: $('panel'), pTitle: $('pTitle'), pSub: $('pSub'), pNum: $('pNum'), pName: $('pName'), pTech: $('pTech'), pChaps: $('pChaps'),
      btnPanel: $('btnPanel'), btnFs: $('btnFs'), viewport: $('viewport'),
    };
  }

  const PANEL = {
    s01: { sub: 'Pembuka: masalah klasik toko elektrik dan janji solusinya.', tech: [
      { tag: 'Konteks', title: 'Toko elektrik masih manual', desc: 'Stok selisih, harga salah hitung, dan bon hilang menjadi tiga keluhan utama yang diangkat video ini.' },
      { tag: 'Solusi', title: 'VoltStore', desc: 'Aplikasi mobile manajemen toko elektrik: inventaris, penjualan, dan laporan untuk tiga peran.' },
      { tag: 'Tim', title: 'Kelompok TEPRESAK', desc: 'Tugas Besar Pemrograman Mobile — Muhammad Ariel Syaputra & An H Kurnia, Informatika UMM.' } ] },
    s02: { sub: 'Lima masalah operasional yang mendasari kebutuhan sistem.', tech: [
      { tag: 'Masalah 1', title: 'Stok sering selisih', desc: 'Restok dan stok kritis tidak terpantau karena pencatatan manual.' },
      { tag: 'Masalah 2', title: 'Harga rawan salah hitung', desc: 'Total belanja dihitung manual sehingga rawan keliru dan merugikan omzet.' },
      { tag: 'Masalah 3', title: 'Katalog sulit dicari', desc: 'Banyak merek dan spesifikasi membuat produk sulit ditemukan cepat.' },
      { tag: 'Masalah 4', title: 'Toko tak terpantau', desc: 'Pemilik tidak bisa memantau toko saat berada di luar.' },
      { tag: 'Masalah 5', title: 'Akses tanpa pembatasan', desc: 'Data penting bisa berubah tanpa jejak audit.' } ] },
    s03: { sub: 'Satu aplikasi dengan tiga peran dan aturan bisnis di database.', tech: [
      { tag: 'Arsitektur', title: 'Satu aplikasi, tiga peran', desc: 'Owner, Kasir, dan Petugas Gudang memakai aplikasi yang sama dengan menu dan izin berbeda.' },
      { tag: 'Aturan bisnis', title: 'Dijaga di database', desc: 'Supabase Row Level Security (14 tabel) dan 7 RPC atomik menjaga aturan walau klien mencoba melewatinya.' },
      { tag: 'Tampilan', title: 'Dashboard per peran', desc: 'Setiap peran langsung melihat ringkasan yang relevan: omzet, keranjang, atau stok kritis.' } ] },
    s04: { sub: 'Peran Owner: memantau, mengelola, menyetujui, dan membaca audit log.', tech: [
      { tag: 'Dashboard', title: 'Omzet, laba kotor, stok kritis', desc: 'KPI utama dan peringatan stok langsung tampil di layar Owner.' },
      { tag: 'Laporan', title: '7 hari · 30 hari · bulanan', desc: 'Laporan penjualan dapat dipilih periodenya dan langsung divisualisasikan.' },
      { tag: 'Kontrol', title: 'Produk, harga, persetujuan', desc: 'Owner mengelola produk & harga serta menyetujui pembatalan transaksi dan koreksi stok.' },
      { tag: 'Audit', title: 'Audit log read-only', desc: 'Perubahan penting tercatat otomatis dan tidak dapat diubah dari aplikasi.' } ] },
    s05: { sub: 'Peran Kasir: alur transaksi cepat dengan validasi ulang di database.', tech: [
      { tag: 'Alur', title: 'Cari/scan → keranjang → bayar', desc: 'Enam langkah ringkas: cari atau scan barcode, keranjang, jumlah, diskon, pembayaran, simpan.' },
      { tag: 'Integritas', title: 'complete_sale()', desc: 'Harga dan stok divalidasi ulang di database; klien hanya mengirim product_id dan quantity sehingga tidak ada harga siluman.' },
      { tag: 'Nota', title: 'Nota digital', desc: 'Struk digital langsung tampil setelah transaksi tersimpan dan stok terpotong.' },
      { tag: 'Pembatalan', title: 'Butuh persetujuan Owner', desc: 'Pembatalan diajukan Kasir lalu menunggu review Owner sebelum nota dan stok dibatalkan.' } ] },
    s06: { sub: 'Peran Petugas Gudang: stok terkontrol dan dapat dipertanggungjawabkan.', tech: [
      { tag: 'Pemantauan', title: 'Stok kritis', desc: 'Daftar produk dengan stok menipis tampil di dashboard gudang.' },
      { tag: 'Penerimaan', title: 'Terima barang & stock opname', desc: 'Penerimaan barang dari supplier dicatat atomik; opname menyesuaikan stok fisik.' },
      { tag: 'Koreksi', title: 'Koreksi stok butuh approval', desc: 'Koreksi diajukan Petugas Gudang dan harus disetujui Owner.' },
      { tag: 'Jejak', title: 'stock_movements', desc: 'Setiap perubahan tercatat sebagai pergerakan stok: waktu, jumlah, dan jenisnya.' } ] },
    s07: { sub: 'Fitur perangkat: kamera, GPS, sensor, telepon/SMS, notifikasi, offline.', tech: [
      { tag: 'Kamera', title: 'expo-camera', desc: 'Scan barcode produk langsung dari layar Kasir.' },
      { tag: 'Lokasi', title: 'expo-location', desc: 'Mengambil lokasi toko lewat GPS untuk kebutuhan LBS.' },
      { tag: 'Telepon & SMS', title: 'Linking', desc: 'Membuka aplikasi telepon atau SMS ke supplier.' },
      { tag: 'Notifikasi', title: 'expo-notifications', desc: 'Notifikasi real-time untuk peristiwa penting seperti approval.' },
      { tag: 'Jaringan', title: 'expo-network + offline banner', desc: 'Mendeteksi status offline dan menampilkan banner dengan tombol Coba lagi.' } ] },
    s08: { sub: 'Teknologi frontend: React Native, Expo, routing, state, data, form, dan aksesibilitas.', tech: [
      { tag: 'Framework', title: 'React Native 0.88 + Expo SDK 58', desc: 'Satu basis kode untuk iOS & Android dengan modul native resmi Expo.' },
      { tag: 'Navigasi & bahasa', title: 'Expo Router + TypeScript', desc: 'Routing berbasis berkas dengan 35 berkas rute layar dan tipe statis (tsc 0 error).' },
      { tag: 'State & data', title: 'Zustand + TanStack Query', desc: 'Zustand untuk state global ringan; TanStack Query untuk cache dan sinkronisasi data jaringan.' },
      { tag: 'Form', title: 'React Hook Form + Zod', desc: 'Form cepat dengan validasi skema yang aman.' },
      { tag: 'Aksesibilitas & tes', title: 'Komponen aksesibel + Jest/RNTL', desc: 'Kontras 27/27, Pressable ber-role 23/23, 0 pelanggaran, diuji dengan Jest 30 dan RNTL 14.' } ] },
    s09: { sub: 'Backend Supabase, keamanan RLS/RPC, API perangkat, dan SecureStore.', tech: [
      { tag: 'Backend', title: 'Supabase + PostgreSQL', desc: 'Database relasional, autentikasi, dan API dalam satu backend as a service.' },
      { tag: 'Keamanan', title: 'RLS 14 tabel + Auth', desc: 'Row Level Security membatasi akses per peran (Owner, Kasir, Petugas Gudang).' },
      { tag: 'Logika bisnis', title: '7 RPC atomik', desc: 'complete_sale, receive_purchase, request_cancellation, review_cancellation, request_stock_correction, review_stock_correction, adjust_stock.' },
      { tag: 'Perangkat', title: 'Expo Camera, Location, Sensors, Notifications, Network, Linking, AppState', desc: 'Tujuh API perangkat dimanfaatkan lewat modul Expo dan React Native.' },
      { tag: 'Sesi', title: 'SecureStore', desc: 'Token sesi disimpan terenkripsi di perangkat, bukan di penyimpanan biasa.' } ] },
    s10: { sub: 'Bukti kualitas dan optimasi Tahap 5.', tech: [
      { tag: 'Pengujian', title: '30 suite · 210 test lulus', desc: 'Jest 30 + React Native Testing Library 14, tanpa test gagal.' },
      { tag: 'Cakupan', title: 'Coverage 93,2% statements', desc: 'Lines 93,15%, branches 79,95%, functions 90,71%.' },
      { tag: 'Keamanan & a11y', title: '100/100 · 0 pelanggaran', desc: 'Audit keamanan statis 10/10 kontrol; aksesibilitas 27/27 kontras dan 23/23 Pressable ber-role.' },
      { tag: 'Bundle', title: '8,64 MB → 4,80 MB (−44,5%)', desc: 'Aset turun 89,9% (46 → 28 berkas, 4.003,5 → 404,6 KB); HBC 4,73 → 4,40 MB.' },
      { tag: 'Formatter', title: '9,46–26,57× lebih cepat', desc: 'Cache Intl.Formatter di src/lib/utils.ts dengan output identik.' } ] },
    s11: { sub: 'Penutup: VoltStore, repositori GitHub, dan terima kasih.', tech: [
      { tag: 'Repo', title: 'github.com/arielmuhammad8gmailcomumm/VoltStore_Proyek_Mobile', desc: 'Kode sumber, dokumentasi, poster, dan laporan tersedia di repositori GitHub Kelompok TEPRESAK.' },
      { tag: 'Rilis', title: 'v1.2.0 — Tahap 5', desc: 'Web export final 101 berkas (3,82 MB), ZIP rilis, laporan, poster, dan video explainer.' },
      { tag: 'Tim', title: 'Muhammad Ariel Syaputra & An H Kurnia', desc: 'Program Studi Informatika, Fakultas Teknik, Universitas Muhammadiyah Malang.' } ] },
  };

  function renderPanel(idx) {
    if (RENDER || !ui.panel) return;
    const sc = scenes[idx].sc;
    const d = PANEL[sc.id] || { sub: '', tech: [] };
    ui.pTitle.textContent = sc.title;
    ui.pSub.textContent = d.sub;
    ui.pNum.textContent = String(idx + 1).padStart(2, '0');
    ui.pName.textContent = sc.chapter;
    ui.pTech.innerHTML = d.tech.map((t) => `
      <div class="tech">
        <h4>${t.title}<span>${t.tag}</span></h4>
        <p>${t.desc}</p>
      </div>`).join('');
    ui.pChaps.innerHTML = scenes.map((s, i) => `
      <button type="button" data-idx="${i}" class="${i === idx ? 'on' : ''}">
        <span class="n">${String(i + 1).padStart(2, '0')}</span>
        <span class="t">${s.sc.chapter}</span>
        <span class="d">${fmtTime(s.sc.start)}</span>
      </button>`).join('');
    ui.pChaps.querySelectorAll('button').forEach((b) => {
      b.addEventListener('click', () => {
        const i = parseInt(b.dataset.idx, 10);
        const target = scenes[i].sc.start + 0.002;
        seekTo(target, true);
      });
    });
  }

  let lastUiT = -1;
  function updateChrome(t) {
    if (RENDER) return;
    if (Math.abs(t - lastUiT) < 0.02) return;
    lastUiT = t;
    const pct = clamp(t / total, 0, 1) * 100;
    ui.scrubFill.style.width = pct.toFixed(3) + '%';
    ui.scrubHead.style.left = pct.toFixed(3) + '%';
    ui.timeCode.innerHTML = '<b>' + fmtTime(t) + '</b> / ' + fmtTime(total);
    if (ui.scrubMarks.children.length) {
      const idx = activeIdx;
      ui.scrubMarks.querySelectorAll('b').forEach((b, i) => b.classList.toggle('on', i === idx));
      ui.scrubSegs.querySelectorAll('i').forEach((el, i) => el.classList.toggle('on', i === idx));
    }
  }

  function onSceneChange(idx, t) {
    renderPanel(idx);
    if (!RENDER) updateChromeForced(t);
  }
  function updateChromeForced(t) {
    lastUiT = -1;
    updateChrome(t);
  }

  function seekTo(t, fromUser) {
    t = clamp(Number(t) || 0, 0, total);
    if (!RENDER && audio) {
      try { audio.currentTime = t; } catch (e) { /* metadata belum siap */ }
    }
    if (playing && useFallback) { fallbackStart = performance.now(); fallbackBase = t; }
    seekRaw(t);
    updateChromeForced(t);
  }

  /* ---------- interactive init ---------- */
  function buildChrome() {
    if (RENDER) return;
    // segments
    ui.scrubSegs.innerHTML = scenes.map((s) => `<i style="flex:${s.sc.dur} 1 0"></i>`).join('');
    // marks
    ui.scrubMarks.innerHTML = scenes.map((s, i) => {
      const pct = (s.sc.start / total) * 100;
      const style = i === 0 ? 'left:' + pct.toFixed(2) + '%;transform:none;padding-left:2px' : 'left:' + pct.toFixed(2) + '%';
      return `<b style="${style}">${s.sc.chapter}</b>`;
    }).join('');
    ui.timeCode.innerHTML = '<b>00:00</b> / ' + fmtTime(total);
    ui.scrubFill.style.width = '0%';
    ui.scrubHead.style.left = '0%';

    // play / pause
    ui.playBtn.addEventListener('click', () => (playing ? pause() : play()));
    // scrub
    let dragging = false;
    const posToT = (ev) => {
      const r = ui.scrubWrap.getBoundingClientRect();
      return clamp((ev.clientX - r.left) / r.width, 0, 1) * total;
    };
    ui.scrubWrap.addEventListener('pointerdown', (ev) => {
      dragging = true;
      try { ui.scrubWrap.setPointerCapture(ev.pointerId); } catch (e) {}
      seekTo(posToT(ev), true);
    });
    ui.scrubWrap.addEventListener('pointermove', (ev) => { if (dragging) seekTo(posToT(ev), true); });
    const endDrag = () => { dragging = false; };
    ui.scrubWrap.addEventListener('pointerup', endDrag);
    ui.scrubWrap.addEventListener('pointercancel', endDrag);

    // panel
    ui.btnPanel.addEventListener('click', () => {
      document.body.classList.toggle('panel-closed');
      ui.btnPanel.classList.toggle('on', !document.body.classList.contains('panel-closed'));
      fitStage();
    });
    // fullscreen
    ui.btnFs.addEventListener('click', () => {
      if (document.fullscreenElement) document.exitFullscreen();
      else document.documentElement.requestFullscreen && document.documentElement.requestFullscreen();
    });
    const reload = $('btnReload');
    if (reload) reload.addEventListener('click', () => location.reload());

    // keyboard
    window.addEventListener('keydown', (ev) => {
      if (ev.target && /INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)) return;
      const k = ev.key.toLowerCase();
      if (k === ' ' || k === 'k') { ev.preventDefault(); playing ? pause() : play(); }
      else if (k === 'arrowright') { ev.preventDefault(); seekTo((curT + (ev.shiftKey ? 5 : 2)) % total, true); }
      else if (k === 'arrowleft') { ev.preventDefault(); seekTo(Math.max(0, curT - (ev.shiftKey ? 5 : 2)), true); }
      else if (k === 'home') { ev.preventDefault(); seekTo(0, true); }
      else if (k === 'end') { ev.preventDefault(); seekTo(total - 0.05, true); }
      else if (k === 'd') { ui.btnPanel.click(); }
      else if (k === 'f') { ui.btnFs.click(); }
    });

    // audio events
    if (audio) {
      audio.addEventListener('error', () => { useFallback = true; });
    }
    window.addEventListener('resize', fitStage);
    if (window.ResizeObserver) new ResizeObserver(fitStage).observe(ui.viewport);
    fitStage();
  }

  function fitStage() {
    if (RENDER) return;
    const vp = ui.viewport;
    if (!vp) return;
    const r = vp.getBoundingClientRect();
    if (r.width < 10 || r.height < 10) return;
    const s = Math.min(r.width / TL.width, r.height / TL.height);
    stage.style.transform = 'scale(' + s.toFixed(5) + ')';
  }

  function updatePlayIcon() {
    if (RENDER || !ui.playIcon) return;
    ui.playIcon.innerHTML = playing
      ? '<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>'
      : '<path d="M8 5v14l11-7z"/>';
  }

  function play() {
    if (RENDER) return;
    if (curT >= total - 0.08) { seekTo(0, true); }
    playing = true;
    updatePlayIcon();
    if (audio && !useFallback) {
      try {
        audio.currentTime = curT;
        const pr = audio.play();
        if (pr && pr.catch) pr.catch(() => { useFallback = true; fallbackStart = performance.now(); fallbackBase = curT; });
      } catch (e) { useFallback = true; }
    } else { useFallback = true; }
    fallbackStart = performance.now(); fallbackBase = curT;
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(tick);
  }

  function pause() {
    playing = false;
    updatePlayIcon();
    cancelAnimationFrame(rafId);
    if (audio) { try { audio.pause(); } catch (e) {} }
  }

  function tick() {
    if (!playing) return;
    let t;
    if (audio && !useFallback && !audio.error && !audio.paused) {
      t = audio.currentTime;
    } else {
      t = fallbackBase + (performance.now() - fallbackStart) / 1000;
    }
    if (t >= total) {
      seekRaw(total);
      updateChromeForced(total);
      pause();
      return;
    }
    seekRaw(t);
    updateChrome(t);
    rafId = requestAnimationFrame(tick);
  }

  /* ---------------- public API ---------------- */
  VS.seek = (t) => { seekRaw(t); if (!RENDER) updateChromeForced(t); return curT; };
  VS.play = play;
  VS.pause = pause;
  VS.seekTo = seekTo;
  VS.getTime = () => curT;
  Object.defineProperty(VS, 'playing', { get: () => playing });
  VS.audio = audio;
  VS.debug = () => ({ playing, useFallback, curT, audioReady: audio ? audio.readyState : -1, audioPaused: audio ? audio.paused : true, audioTime: audio ? +audio.currentTime.toFixed(2) : -1, audioErr: audio && audio.error ? audio.error.code : 0 });
  Object.defineProperty(VS, 'time', { get: () => curT, set: (v) => { if (!playing) seekRaw(v); }, configurable: true });
  VS.panel = PANEL;

  /* ---------------- boot ---------------- */
  // pre-init scene 0 anim states at t=0
  seekRaw(0);
  buildChrome();
  seekRaw(0);
  updateChromeForced(0);

  const ready = (async () => {
    try { if (document.fonts && document.fonts.ready) await document.fonts.ready; } catch (e) {}
    const imgs = Array.from(document.querySelectorAll('#stage img'));
    await Promise.all(imgs.map((img) => (img.complete && img.naturalWidth > 0) ? Promise.resolve() : new Promise((res) => {
      img.addEventListener('load', res, { once: true });
      img.addEventListener('error', res, { once: true });
    })));
    try { await Promise.all(imgs.map((img) => img.decode ? img.decode().catch(() => {}) : Promise.resolve())); } catch (e) {}
    seekRaw(0);
    updateChromeForced(0);
    window.__VS_READY__ = true;
  })();
  VS.ready = ready;
})();
