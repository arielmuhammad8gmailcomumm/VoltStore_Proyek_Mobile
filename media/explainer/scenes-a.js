/* eslint-disable */
/* Helpers + scenes s01..s04 */
window.VS = window.VS || {};
(function () {
  const A = (type, at, dur = 0.55, cls = '', extra = '') =>
    `${cls ? `class="anim ${cls}" ` : ''}data-anim="${type}" data-at="${at}" data-dur="${dur}"${extra ? ' ' + extra : ''}`;
  const ic = (name, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 64 64"><use href="#i-${name}"/></svg>`;
  const plate = (txt, cls = '', extra = '') => `<span class="plate ${cls}" ${extra}>${txt}</span>`;
  const outAt = (at, dur = 0.4) => `data-out-at="${at}" data-out-dur="${dur}"`;

  const head = (o) => {
    const size = o.size === 'xl' ? ' style="font-size:94px"' : (o.size === 'sm' ? ' style="font-size:68px"' : '');
    return `
    <div class="shead">
      <div ${A('fade', 0.05, 0.45, 'plate')}>${o.kicker}</div>
      <h2 class="title"${size}>
        <span ${A('up', 0.12, 0.55, '', 'style="display:inline-block"')}>${o.l1}</span><br>
        <span ${A('up', 0.30, 0.55, 'gold', 'style="display:inline-block"')}>${o.l2}</span>
      </h2>
      <svg class="title-rule" viewBox="0 0 520 24"><path ${A('draw', 0.52, 0.7)} d="M6 15 C 120 4, 260 22, 514 9"/></svg>
    </div>
    <div class="scene-tag"><div class="idx">${String(o.n).padStart(2, '0')}</div><div class="of"><b>Bab</b>dari 11</div></div>`;
  };

  VS.A = A; VS.ic = ic; VS.plate = plate; VS.head = head; VS.outAt = outAt;
  VS.scenes = VS.scenes || {};

  /* ============================== s01 — PEMBUKA ============================== */
  VS.scenes.s01 = () => {
    const sticky = (i, beat, icon, title, sub, cls, rot) => `
      <div class="sticky ${cls}" style="top:${i * 140}px" data-rot="${rot}" ${A('up', `beat:${beat}`, 0.55)}>
        <div class="sic">${ic(icon)}</div>
        <div><h4>${title}</h4><p>${sub}</p></div>
      </div>`;
    return `
    <div class="bg-glow" style="left:1040px;top:330px;width:720px;height:600px;background:rgba(37,99,235,.34)"></div>
    ${head({ n: 1, kicker: 'Tugas Besar Pemrograman Mobile · Kelompok TEPRESAK', l1: 'TOKO ELEKTRIK,', l2: 'MASIH MANUAL?', size: 'xl' })}

    <div class="hand" style="position:absolute;left:104px;top:368px;width:860px;font-weight:400;font-size:31px;line-height:1.14;color:var(--chalk)" ${A('fade', 0.55, 0.6)} ${outAt('beat:tenang-0.62', 0.38)}>
      Masalah klasik toko elektrik — dan satu solusi yang bikin kerja lebih ringan.
    </div>

    <!-- karakter paper-cut -->
    <div style="position:absolute;left:1082px;top:596px;width:286px;height:385px;z-index:6" ${A('pop', 0.28, 0.6)} data-float="4|1.7|0.2">
      ${VS.chars.owner()}
    </div>
    <div style="position:absolute;left:1332px;top:606px;width:286px;height:385px;z-index:7" ${A('pop', 0.46, 0.6)} data-float="4|1.5|1.7">
      ${VS.chars.kasir()}
    </div>
    <div style="position:absolute;left:1586px;top:600px;width:270px;height:374px;z-index:6" ${A('pop', 0.64, 0.6)} data-float="4|1.9|3.1">
      ${VS.chars.gudang()}
    </div>
    <style>
      .s01 .pc{width:100%;height:100%}
    </style>

    <!-- kartu masalah -->
    <div style="position:absolute;left:104px;top:464px;width:680px;height:440px;z-index:8" ${outAt('beat:tenang-0.62', 0.38)}>
      ${sticky(0, 'stok', 'warn', 'Stok sering selisih', 'Restok dan stok kritis tak terpantau', 'st-red', -1.2)}
      ${sticky(1, 'harga', 'receipt', 'Harga sering salah hitung', 'Total belanja manual gampang keliru', 'st-amber', 0.8)}
      ${sticky(2, 'catatan', 'x', 'Catatan bon hilang', 'Riwayat transaksi susah dilacak', 'st-red', -0.6)}
    </div>

    <div class="bubble amber" style="left:1210px;top:474px;z-index:14" ${A('pop', 'beat:manual-0.15', 0.5)} ${outAt('beat:tenang-0.55', 0.35)}>
      Manual… melelahkan!
    </div>

    <!-- reveal solusi -->
    <div style="position:absolute;left:100px;top:430px;width:900px;height:520px;z-index:12">
      <div ${A('pop', 'beat:tenang', 0.62)} style="position:absolute;left:0;top:0;width:900px;height:520px">
        <div class="logo-lock" style="position:absolute;left:6px;top:12px">
          <div class="logo-tile" style="width:106px;height:106px;border-radius:27px"><svg viewBox="0 0 64 64" style="width:66px;height:66px;fill:currentColor;stroke:none"><use href="#i-bolt"/></svg></div>
          <div class="logo-word" style="font-size:110px">Volt<span>Store</span></div>
        </div>
        <div class="hand" style="position:absolute;left:10px;top:180px;font-size:64px;color:var(--gold);display:flex;align-items:center;gap:14px" ${A('up', 'beat:ada', 0.5)}>
          Ada solusinya!
          <svg style="width:46px;height:46px;fill:var(--amber);stroke:none;filter:drop-shadow(0 0 10px rgba(251,191,36,.8))" viewBox="0 0 64 64"><use href="#i-bolt"/></svg>
        </div>
        <div class="body muted" style="position:absolute;left:12px;top:278px;width:650px;font-size:33px;line-height:1.25" ${A('up', 'beat:solusinya+0.25', 0.55)}>
          Satu aplikasi mobile untuk <b class="gold">Owner</b>, <b class="gold">Kasir</b>, dan <b class="gold">Petugas Gudang</b>.
        </div>
        <div style="position:absolute;left:12px;top:388px;display:flex;gap:12px" ${A('fade', 'beat:solusinya+0.6', 0.6)}>
          <span class="chip amber" style="font-size:25px;padding:7px 15px">Inventaris</span>
          <span class="chip amber" style="font-size:25px;padding:7px 15px">Penjualan</span>
          <span class="chip amber" style="font-size:25px;padding:7px 15px">Laporan</span>
        </div>
      </div>
      <div style="position:absolute;left:742px;top:118px;width:236px;height:300px;z-index:13" ${A('pop', 'beat:tenang+0.12', 0.6)} data-float="7|1.9|0.4">
        ${VS.chars.volty()}
      </div>
      <svg class="spark" style="left:744px;top:86px;width:44px;height:44px" viewBox="0 0 64 64"><use href="#i-bolt"/></svg>
      <svg class="spark" style="left:952px;top:120px;width:30px;height:30px;color:var(--sky)" viewBox="0 0 64 64"><use href="#i-sparkle"/></svg>
      <svg class="spark" style="left:700px;top:350px;width:28px;height:28px;color:var(--sky)" viewBox="0 0 64 64"><use href="#i-sparkle"/></svg>
    </div>
    `;
  };

  /* ============================== s02 — LIMA MASALAH ============================== */
  VS.scenes.s02 = () => {
    const cards = [
      { beat: 'stok', tone: 'red', color: '#F87171', icon: 'warn', title: 'Stok sering selisih', desc: 'Restok dan stok kritis tidak terpantau.', tag: 'Inventaris kacau', bar: 58 },
      { beat: 'harga', tone: 'amber', color: '#FBBF24', icon: 'receipt', title: 'Harga rawan salah hitung', desc: 'Total belanja manual sering keliru.', tag: 'Omzet bocor', bar: 46 },
      { beat: 'produk', tone: 'sky', color: '#38BDF8', icon: 'grid', title: 'Banyak merek & spesifikasi', desc: 'Produk elektrik sulit dicari dan dibandingkan.', tag: 'Pelanggan menunggu', bar: 64 },
      { beat: 'pemilik', tone: 'violet', color: '#A78BFA', icon: 'eyeoff', title: 'Toko tak terpantau', desc: 'Pemilik tak bisa memantau dari lokasi lain.', tag: 'Keputusan lambat', bar: 52 },
      { beat: 'tanpa', tone: 'red', color: '#F87171', icon: 'shield', title: 'Akses tanpa pembatasan', desc: 'Data penting rawan berubah tanpa jejak.', tag: 'Tanpa jejak', bar: 40 },
    ];
    return `
    <div class="bg-glow" style="left:-180px;top:560px;width:620px;height:520px;background:rgba(248,113,113,.18)"></div>
    ${head({ n: 2, kicker: 'Masalah', l1: 'LIMA MASALAH', l2: 'UTAMA' })}
    <div class="note" style="position:absolute;right:104px;top:150px;font-size:42px;color:var(--sky);transform:rotate(-3deg)" ${A('fade', 0.8, 0.6)}>kenapa perlu VoltStore?</div>

    ${cards.map((c, i) => `
    <div class="card" style="left:${96 + i * 350}px;top:322px;width:328px;height:596px;padding:22px 22px 24px;border-top:6px solid ${c.color};text-align:left" ${A('up', `beat:${c.beat}`, 0.6)} data-float="2.5|1.3|${i * 0.9}">
      <div style="position:absolute;top:-14px;left:50%;transform:translateX(-50%) rotate(${i % 2 ? 2 : -2}deg);width:92px;height:24px;background:rgba(253,224,71,.62);border-radius:3px"></div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px">
        <span style="font-family:var(--f-logo);font-weight:800;font-size:38px;color:${c.color};line-height:1">0${i + 1}</span>
        <div style="width:108px;height:108px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:${c.color}1f;border:2.5px solid ${c.color}99;color:${c.color};box-shadow:0 0 26px ${c.color}33">
          ${ic(c.icon, 'lg')}
        </div>
      </div>
      <h3 class="hand" style="font-size:40px;line-height:1.02;min-height:124px;margin-top:4px">${c.title}</h3>
      <p class="body muted" style="font-size:26px;line-height:1.2;margin-top:8px">${c.desc}</p>
      <div style="position:absolute;left:22px;right:22px;bottom:22px">
        <div class="bar"><i style="width:${c.bar}%;background:linear-gradient(90deg,${c.color},#FDE68A)"></i></div>
        <div style="margin-top:12px"><span class="chip" style="border-color:${c.color}88;color:#FFF;background:${c.color}1f;font-size:21px;padding:6px 12px">Dampak: ${c.tag}</span></div>
      </div>
    </div>`).join('')}

    <div class="note" style="position:absolute;right:104px;bottom:60px;font-size:46px;color:var(--gold);display:flex;align-items:center;gap:10px" ${A('up', 'beat:tanpa+1.05', 0.55)}>
      Kenali masalahnya
      <svg viewBox="0 0 64 64" style="width:40px;height:40px;fill:none;stroke:currentColor;stroke-width:6;stroke-linecap:round;stroke-linejoin:round"><use href="#i-arrow"/></svg>
      satu solusi: VoltStore
    </div>
    `;
  };

  /* ============================== s03 — SOLUSI / TIGA PERAN ============================== */
  VS.scenes.s03 = () => {
    const roles = [
      { x: 790, name: 'Owner', color: '#7DD3FC', color2: '#0EA5E9', beat: 'owner', icon: 'chart', char: VS.chars.owner(),
        h: 'Pantau toko', list: ['Dashboard & laporan', 'Kelola produk & harga', 'Setujui pembatalan', 'Baca audit log'] },
      { x: 1136, name: 'Kasir', color: '#FDE68A', color2: '#F59E0B', beat: 'kasir', icon: 'cart', char: VS.chars.kasir(),
        h: 'Cepat & akurat', list: ['Cari atau scan produk', 'Keranjang & jumlah', 'Atur diskon & bayar', 'Nota & ajukan batal'] },
      { x: 1482, name: 'Petugas Gudang', color: '#6EE7B7', color2: '#10B981', beat: 'petugas', icon: 'box', char: VS.chars.gudang(),
        h: 'Stok terkontrol', list: ['Pantau stok kritis', 'Terima barang & opname', 'Ajukan koreksi stok', 'Lihat pergerakan stok'] },
    ];
    return `
    <div class="bg-glow" style="left:120px;top:480px;width:620px;height:520px;background:rgba(56,189,248,.26)"></div>
    ${head({ n: 3, kicker: 'Solusi', l1: 'SATU APLIKASI,', l2: 'TIGA PERAN', size: 'sm' })}

    <!-- hero kiri -->
    <div style="position:absolute;left:100px;top:314px;width:660px;z-index:6" ${A('up', 'beat:voltstore-0.25', 0.6)}>
      <div class="logo-lock" style="gap:18px">
        <div class="logo-tile" style="width:86px;height:86px;border-radius:22px"><svg viewBox="0 0 64 64" style="width:54px;height:54px;fill:currentColor;stroke:none"><use href="#i-bolt"/></svg></div>
        <div class="logo-word" style="font-size:86px">Volt<span>Store</span></div>
      </div>
    </div>
    <div class="hand" style="position:absolute;left:104px;top:418px;width:450px;font-size:37px;line-height:1.08;font-weight:700" ${A('up', 'beat:aplikasi-0.15', 0.55)}>
      Aplikasi mobile manajemen<br><span class="gold">toko elektrik</span>
    </div>
    <div style="position:absolute;left:104px;top:524px;width:470px;display:flex;flex-wrap:wrap;gap:10px;z-index:6">
      <span class="chip green" style="font-size:25px;padding:7px 14px" ${A('pop', 'beat:inventaris-0.1', 0.45)}>${ic('box', 'xs')} Inventaris</span>
      <span class="chip amber" style="font-size:25px;padding:7px 14px" ${A('pop', 'beat:penjualan-0.1', 0.45)}>${ic('cart', 'xs')} Penjualan</span>
      <span class="chip" style="font-size:25px;padding:7px 14px" ${A('pop', 'beat:penjualan+0.45', 0.45)}>${ic('chart', 'xs')} Laporan</span>
    </div>

    <!-- kartu aturan database -->
    <div class="card solid" style="left:100px;top:686px;width:430px;height:214px;padding:18px 20px;z-index:8" ${A('up', 'beat:aturan-0.15', 0.55)}>
      <div style="display:flex;align-items:center;gap:12px">
        <div style="width:56px;height:56px;border-radius:14px;background:rgba(52,211,153,.14);border:2px solid rgba(52,211,153,.5);display:flex;align-items:center;justify-content:center" class="c-green">${ic('shield', 'sm')}</div>
        <h4 class="hand" style="font-size:30px;line-height:1.04">Aturan bisnis dijaga<br><span class="gold">langsung di database</span></h4>
      </div>
      <div style="display:flex;gap:7px;flex-wrap:wrap;margin-top:14px">
        <span class="chip green" style="font-size:19px" ${A('pop', 'beat:database-0.05', 0.4)}>RLS 14 tabel</span>
        <span class="chip amber" style="font-size:19px" ${A('pop', 'beat:database+0.3', 0.4)}>7 RPC atomik</span>
        <span class="chip" style="font-size:19px" ${A('pop', 'beat:database+0.55', 0.4)}>RBAC 3 role</span>
      </div>
    </div>

    <!-- phone kecil + Volty -->
    <div class="phone" style="left:566px;top:330px;width:204px;height:436px;border-radius:36px;padding:9px;transform:rotate(3.5deg)" ${A('zoom', 'beat:voltstore+0.25', 0.6)}>
      <div class="screen" style="border-radius:28px"><img src="../../ss_ui/photo_2026-12-01_05-01-39.jpg" alt="Dashboard Owner"></div>
      <div class="notch" style="width:62px;height:14px;top:14px"></div>
    </div>
    <div style="position:absolute;left:512px;top:648px;width:160px;height:202px;z-index:12" ${A('pop', 'beat:penjualan+0.65', 0.55)} data-float="6|1.8|0.6">
      ${VS.chars.volty()}
    </div>
    <svg class="spark" style="left:512px;top:636px;width:32px;height:32px" viewBox="0 0 64 64"><use href="#i-bolt"/></svg>

    <!-- 3 kartu peran -->
    ${roles.map((r, i) => `
    <div class="role" style="left:${r.x}px;top:324px;height:612px;--rc:${r.color};--rc2:${r.color2}" ${A('up', `beat:satu${(-0.45 + i * 0.14).toFixed(2)}`, 0.55)}>
      <div style="height:42px;display:flex;align-items:center;justify-content:center">
        <span class="r-ribbon" ${A('pop', `beat:${r.beat}`, 0.5)}>${r.name}</span>
      </div>
      <div class="r-char" ${A('pop', `beat:${r.beat}`, 0.55)} data-float="3.5|1.6|${i * 1.1}">${r.char}</div>
      <h4>${r.h}</h4>
      <ul>
        ${r.list.map(t => `<li>${ic('check', 'c-green')}<span>${t}</span></li>`).join('')}
      </ul>
      <div style="position:absolute;left:20px;right:20px;bottom:16px;display:flex;justify-content:center">
        <span class="plate sm dark" style="letter-spacing:1px">${ic(r.icon, 'xs')} Akses sesuai peran</span>
      </div>
    </div>`).join('')}
    `;
  };

  /* ============================== s04 — OWNER ============================== */
  VS.scenes.s04 = () => {
    const bars = [54, 78, 64, 92, 70, 100, 84];
    const barHtml = bars.map((h, i) => `<div class="${'anim'}" data-anim="grow-y" data-at="beat:laporan+${(0.12 + i * 0.07).toFixed(2)}" data-dur="0.45" style="width:34px;height:${h}px;background:linear-gradient(180deg,#7DD3FC,#0EA5E9);border-radius:8px 8px 4px 4px;box-shadow:0 0 14px rgba(56,189,248,.25)"></div>`).join('');
    return `
    <div class="bg-glow" style="left:60px;top:420px;width:560px;height:600px;background:rgba(56,189,248,.25)"></div>
    ${head({ n: 4, kicker: 'Peran · Owner', l1: 'OWNER:', l2: 'PANTAU DARI MANA SAJA', size: 'sm' })}

    <!-- phone utama -->
    <div class="phone" style="left:128px;top:330px;width:298px;height:612px;transform:rotate(-3.5deg)" ${A('zoom', 'beat:owner+0.15', 0.6)}>
      <div class="screen"><img src="../../ss_ui/photo_2026-12-01_05-01-39.jpg" alt="Dashboard Owner VoltStore"></div>
      <div class="notch"></div>
    </div>

    <!-- callout KPI -->
    <div class="callout" style="left:424px;top:352px;z-index:15" ${A('left', 'beat:omzet-0.1', 0.5)}>
      ${ic('cash', 'c-amber')}<div><b>Omzet</b><span>langsung di dashboard</span></div>
    </div>
    <svg class="arrow" style="left:396px;top:398px;width:58px;height:64px;z-index:14" viewBox="0 0 60 70"><path ${A('draw', 'beat:omzet', 0.45)} d="M52 8 C 14 18, 10 46, 34 60"/><path ${A('draw', 'beat:omzet+0.2', 0.3)} d="M22 50l12 11-2-16"/></svg>
    <div class="callout sky" style="left:440px;top:520px;z-index:15" ${A('left', 'beat:estimasi-0.05', 0.5)}>
      ${ic('chart', 'c-sky')}<div><b>Laba kotor</b><span>estimasi otomatis</span></div>
    </div>
    <svg class="arrow sky" style="left:414px;top:560px;width:52px;height:58px;z-index:14" viewBox="0 0 60 70"><path ${A('draw', 'beat:laba', 0.45)} d="M50 8 C 16 20, 14 44, 34 58"/><path ${A('draw', 'beat:laba+0.2', 0.3)} d="M22 49l12 10-1-15"/></svg>
    <div class="callout" style="left:426px;top:700px;border-color:var(--green);z-index:15" ${A('left', 'beat:stok-0.05', 0.5)}>
      ${ic('warn', 'c-green')}<div><b>Stok kritis</b><span>peringatan dini</span></div>
    </div>
    <svg class="arrow" style="left:394px;top:742px;width:60px;height:64px;z-index:14" viewBox="0 0 60 70"><path ${A('draw', 'beat:kritis', 0.45)} d="M52 8 C 12 18, 12 46, 34 60"/><path ${A('draw', 'beat:kritis+0.2', 0.3)} d="M22 50l12 11-2-16"/></svg>

    <!-- Row A: Laporan -->
    <div class="card" style="left:650px;top:322px;width:1174px;height:208px;padding:18px 24px" ${A('up', 'beat:dashboard+0.1', 0.55)}>
      <div style="display:flex;gap:20px;align-items:center;height:100%">
        <div style="flex:1 1 auto;min-width:0">
          <div style="display:flex;align-items:center;gap:10px">
            <span class="c-sky">${ic('chart', 'sm')}</span>
            <h3 class="hand" style="font-size:35px;line-height:1">Laporan penjualan</h3>
          </div>
          <p class="body muted" style="font-size:23px;margin-top:4px">Tinggal pilih periode — performa toko langsung terlihat.</p>
          <div style="display:flex;gap:10px;margin-top:14px">
            <span class="chip amber" style="font-size:25px;padding:7px 16px;font-family:var(--f-hand);font-weight:700" ${A('pop', 'beat:tujuh-0.05', 0.4)}>7 hari</span>
            <span class="chip" style="font-size:25px;padding:7px 16px;font-family:var(--f-hand);font-weight:700" ${A('pop', 'beat:tiga-0.05', 0.4)}>30 hari</span>
            <span class="chip" style="font-size:25px;padding:7px 16px;font-family:var(--f-hand);font-weight:700" ${A('pop', 'beat:bulanan-0.05', 0.4)}>Bulanan</span>
          </div>
        </div>
        <div style="flex:0 0 410px;display:flex;align-items:flex-end;justify-content:flex-end;gap:12px;height:142px;padding:0 10px 4px;border-bottom:2.5px dashed rgba(125,211,252,.35);position:relative">
          ${barHtml}
          <span class="note" style="position:absolute;right:8px;top:-14px;font-size:26px;color:var(--sky);transform:rotate(-2deg)">omzet naik!</span>
        </div>
      </div>
    </div>

    <!-- Row B1: Produk & Harga -->
    <div class="card" style="left:650px;top:548px;width:574px;height:200px;padding:18px 22px" ${A('up', 'beat:mengelola-0.1', 0.55)}>
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">
        <span class="c-amber">${ic('tag', 'sm')}</span>
        <h3 class="hand" style="font-size:33px;line-height:1">Produk &amp; Harga</h3>
        <span class="plate sm dark" style="margin-left:auto">Owner</span>
      </div>
      <div style="display:flex;flex-direction:column;gap:9px">
        <div class="flex aic jcb" style="background:rgba(56,189,248,.08);border:1.5px solid rgba(125,211,252,.28);border-radius:11px;padding:8px 13px" ${A('left', 'beat:harga-0.12', 0.45)}>
          <span class="body" style="font-size:24px">Bohlam LED 12 Watt</span><b class="logo" style="font-family:var(--f-logo);font-weight:700;font-size:24px;color:var(--gold)">Rp 42.000</b>
        </div>
        <div class="flex aic jcb" style="background:rgba(56,189,248,.08);border:1.5px solid rgba(125,211,252,.28);border-radius:11px;padding:8px 13px" ${A('left', 'beat:harga+0.22', 0.45)}>
          <span class="body" style="font-size:24px">Kabel NYM 2×1,5 mm</span><b style="font-family:var(--f-logo);font-weight:700;font-size:24px;color:var(--gold)">Rp 185.000</b>
        </div>
      </div>
    </div>

    <!-- Row B2: Persetujuan -->
    <div class="card amber" style="left:1240px;top:548px;width:584px;height:200px;padding:18px 22px" ${A('up', 'beat:menyetujui-0.1', 0.55)}>
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">
        <span class="c-amber">${ic('shield', 'sm')}</span>
        <h3 class="hand" style="font-size:33px;line-height:1">Persetujuan Owner</h3>
      </div>
      <div style="display:flex;flex-direction:column;gap:9px">
        <div class="flex aic jcb" style="background:rgba(251,191,36,.08);border:1.5px solid rgba(251,191,36,.35);border-radius:11px;padding:7px 11px" ${A('left', 'beat:pembatalan-0.08', 0.45)}>
          <span class="body" style="font-size:23px">Pembatalan transaksi</span>
          <span style="display:flex;gap:6px"><span class="chip green" style="font-size:18px;padding:2px 9px">Setujui</span><span class="chip red" style="font-size:18px;padding:2px 9px">Tolak</span></span>
        </div>
        <div class="flex aic jcb" style="background:rgba(251,191,36,.08);border:1.5px solid rgba(251,191,36,.35);border-radius:11px;padding:7px 11px" ${A('left', 'beat:koreksi-0.08', 0.45)}>
          <span class="body" style="font-size:23px">Koreksi stok gudang</span>
          <span style="display:flex;gap:6px"><span class="chip green" style="font-size:18px;padding:2px 9px">Setujui</span><span class="chip red" style="font-size:18px;padding:2px 9px">Tolak</span></span>
        </div>
      </div>
    </div>

    <!-- Row C: Audit log -->
    <div class="card green" style="left:650px;top:766px;width:1174px;height:192px;padding:16px 24px" ${A('up', 'beat:membaca-0.05', 0.55)}>
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">
        <span class="c-green">${ic('lock', 'sm')}</span>
        <h3 class="hand" style="font-size:33px;line-height:1">Audit Log</h3>
        <span class="chip green" style="margin-left:auto;font-size:20px" ${A('pop', 'beat:diubah-0.05', 0.45)}>${ic('lock', 'xs')} read-only dari aplikasi</span>
      </div>
      <div style="display:flex;flex-direction:column;gap:6px;font-family:var(--f-body);font-size:22px;color:var(--chalk)">
        <div class="flex aic" style="gap:10px" ${A('left', 'beat:audit-0.05', 0.45)}>
          <span class="mono" style="color:var(--sky);font-size:19px">09:42</span>
          <span style="width:8px;height:8px;border-radius:50%;background:var(--amber)"></span>
          <span>Harga <b class="gold">Bohlam LED 12 Watt</b> diubah Rp 42.000 → Rp 39.500 <span class="muted">· oleh Owner</span></span>
        </div>
        <div class="flex aic" style="gap:10px" ${A('left', 'beat:audit+0.28', 0.45)}>
          <span class="mono" style="color:var(--sky);font-size:19px">09:51</span>
          <span style="width:8px;height:8px;border-radius:50%;background:var(--green)"></span>
          <span>Koreksi stok disetujui: <b class="gold">−2 unit</b> <span class="muted">· oleh Owner</span></span>
        </div>
      </div>
    </div>
    `;
  };
})();
