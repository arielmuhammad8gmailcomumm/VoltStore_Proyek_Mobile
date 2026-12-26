/* eslint-disable */
/* Scenes s09..s11 */
window.VS = window.VS || {};
(function () {
  const { A, ic, head } = VS;
  const P = '../../ss_ui/';

  /* ============================== s09 — BACKEND & KEAMANAN ============================== */
  VS.scenes.s09 = () => {
    const rpcs = ['complete_sale', 'receive_purchase', 'request_cancellation', 'review_cancellation', 'request_stock_correction', 'review_stock_correction', 'adjust_stock'];
    const apis = [
      { ic: 'camera', name: 'expo-camera', sub: 'Kamera & scan barcode', at: 'beat:camera' },
      { ic: 'pin', name: 'expo-location', sub: 'Lokasi toko (GPS)', at: 'beat:location' },
      { ic: 'sensor', name: 'expo-sensors', sub: 'Sensor perangkat', at: 'beat:sensors' },
      { ic: 'bell', name: 'expo-notifications', sub: 'Notifikasi real-time', at: 'beat:notifications' },
      { ic: 'offline', name: 'expo-network', sub: 'Deteksi status offline', at: 'beat:network' },
      { ic: 'phone', name: 'Linking', sub: 'Telepon & SMS supplier', at: 'beat:linking' },
      { ic: 'refresh', name: 'AppState', sub: 'Siklus hidup aplikasi', at: 'beat:app' },
    ];
    return `
    <div class="bg-glow" style="left:60px;top:520px;width:620px;height:560px;background:rgba(56,189,248,.22)"></div>
    <div class="bg-glow" style="left:1360px;top:620px;width:560px;height:460px;background:rgba(52,211,153,.16)"></div>
    ${head({ n: 9, kicker: 'Di balik layar', l1: 'TEKNOLOGI:', l2: 'BACKEND & KEAMANAN', size: 'sm' })}

    <!-- hub Supabase -->
    <div class="card solid" style="left:96px;top:316px;width:634px;height:248px;padding:20px 24px;border-left:6px solid var(--green)" ${A('up', 'beat:supabase-0.3', 0.55)}>
      <div style="display:flex;align-items:center;gap:18px">
        <div class="logo-tile" style="width:88px;height:88px;border-radius:23px;background:linear-gradient(160deg,#6EE7B7,#10B981 60%,#047857);transform:rotate(-4deg)">
          <svg viewBox="0 0 64 64" style="width:54px;height:54px;fill:#052E22;stroke:none"><use href="#i-bolt"/></svg>
        </div>
        <div>
          <h3 style="font-family:var(--f-logo);font-weight:800;font-size:54px;line-height:.95;color:var(--ink)">Supabase</h3>
          <p class="body muted" style="font-size:26px;line-height:1.1;margin-top:2px">Backend as a Service · PostgreSQL + Auth + API</p>
        </div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:16px">
        <span class="chip green" style="font-size:24px" ${A('pop', 'beat:postgresql-0.05', 0.42)}>${ic('db', 'xs')} PostgreSQL</span>
        <span class="chip green" style="font-size:24px" ${A('pop', 'beat:tabel-0.05', 0.42)}>${ic('shield', 'xs')} RLS 14 tabel</span>
        <span class="chip green" style="font-size:24px" ${A('pop', 'beat:autentikasi-0.05', 0.42)}>${ic('key', 'xs')} Auth</span>
        <span class="chip green" style="font-size:24px" ${A('pop', 'beat:atomik-0.05', 0.42)}>${ic('bolt', 'xs')} 7 RPC atomik</span>
      </div>
    </div>

    <!-- RLS -->
    <div class="card solid" style="left:96px;top:582px;width:634px;height:170px;padding:16px 22px" ${A('up', 'beat:row-0.25', 0.55)}>
      <div style="display:flex;align-items:center;gap:16px;height:100%">
        <div style="flex:1 1 auto;min-width:0">
          <div style="display:flex;align-items:center;gap:10px">
            <span class="c-amber">${ic('shield', 'sm')}</span>
            <h3 class="hand" style="font-size:33px;line-height:1">Row Level Security</h3>
          </div>
          <p class="body muted" style="font-size:23px;line-height:1.18;margin-top:6px">Setiap role hanya melihat &amp; mengubah data yang boleh.</p>
          <div style="display:flex;gap:7px;margin-top:9px">
            <span class="chip amber" style="font-size:19px" ${A('pop', 'beat:empat-0.05', 0.4)}>Owner</span>
            <span class="chip amber" style="font-size:19px" ${A('pop', 'beat:empat+0.15', 0.4)}>Kasir</span>
            <span class="chip amber" style="font-size:19px" ${A('pop', 'beat:empat+0.25', 0.4)}>Petugas Gudang</span>
          </div>
        </div>
        <div style="flex:0 0 auto;display:flex;flex-direction:column;justify-content:center;text-align:center;padding-left:14px;border-left:2px dashed rgba(125,211,252,.3)">
          <div style="font-family:var(--f-logo);font-weight:800;font-size:62px;line-height:1.2;color:var(--gold);text-shadow:0 3px 0 rgba(0,0,0,.3)" ${A('pop', 'beat:tabel-0.1', 0.5)}>14</div>
          <div style="font-family:var(--f-logo);font-weight:700;font-size:14px;line-height:1.2;letter-spacing:2px;text-transform:uppercase;color:var(--sky);margin-top:12px">tabel</div>
        </div>
      </div>
    </div>

    <!-- 7 RPC -->
    <div class="card solid amber" style="left:96px;top:770px;width:634px;height:190px;padding:14px 20px" ${A('up', 'beat:tujuh-0.35', 0.55)}>
      <div style="display:flex;align-items:center;gap:10px">
        <span class="c-amber">${ic('db', 'sm')}</span>
        <h3 class="hand" style="font-size:32px;line-height:1">7 Fungsi Bisnis Atomik</h3>
        <span class="chip amber" style="margin-left:auto;font-size:18px;padding:3px 9px">aman di database</span>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:9px">
        ${rpcs.map((r, i) => `<span class="rpc-chip" style="font-size:16px;padding:4px 9px" ${A('pop', i < 4 ? 'beat:fungsi-0.12' : (i < 6 ? 'beat:bisnis-0.05' : 'beat:atomik-0.02'), 0.38)}>${r}</span>`).join('')}
      </div>
    </div>

    <!-- phone akun -->
    <div class="phone" style="left:760px;top:336px;width:246px;height:528px;border-radius:40px;padding:10px;transform:rotate(3deg)" ${A('zoom', 'beat:autentikasi-0.3', 0.6)}>
      <div class="screen" style="border-radius:31px"><img src="${P}photo_2026-12-01_05-02-15.jpg" alt="Layar Akun VoltStore"></div>
      <div class="notch" style="width:72px;height:15px;top:15px"></div>
      <div class="p-label"><span class="plate sm dark">Akun &amp; sesi</span></div>
    </div>
    <div class="note" style="position:absolute;left:770px;top:884px;width:250px;text-align:center;font-size:27px;color:var(--sky);line-height:1.05" ${A('fade', 'beat:sesi-0.15', 0.5)}>
      login → token sesi → peran
    </div>

    <!-- API perangkat -->
    <div class="card solid" style="left:1040px;top:316px;width:784px;height:404px;padding:16px 20px" ${A('up', 'beat:perangkat-0.15', 0.55)}>
      <div style="display:flex;align-items:center;gap:10px">
        <span class="c-sky">${ic('smartphone', 'sm')}</span>
        <h3 class="hand" style="font-size:33px;line-height:1">Perangkat &amp; API Expo</h3>
        <span class="chip" style="margin-left:auto;font-size:18px;padding:3px 10px">native module</span>
      </div>
      <p class="body muted" style="font-size:22px;line-height:1.15;margin:5px 0 9px">Perangkat keras dimanfaatkan lewat modul resmi:</p>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:9px 12px">
        ${apis.map(a => `
        <div class="api-chip" ${A('left', `${a.at}-0.08`, 0.42)}>
          <span class="c-sky">${ic(a.ic, 'sm')}</span>
          <div style="min-width:0"><b>${a.name}</b><span>${a.sub}</span></div>
        </div>`).join('')}
        <div class="api-chip" style="border-style:dashed;background:transparent;justify-content:center;color:var(--muted)">
          <span style="font-family:var(--f-hand);font-weight:700;font-size:23px;color:var(--muted)">Akses perangkat sesuai izin</span>
        </div>
      </div>
    </div>

    <!-- SecureStore -->
    <div class="card solid green" style="left:1040px;top:740px;width:784px;height:220px;padding:16px 22px" ${A('up', 'beat:token-0.3', 0.55)}>
      <div style="display:flex;align-items:center;gap:16px;height:100%">
        <div style="width:84px;height:84px;border-radius:20px;background:rgba(52,211,153,.14);border:2.5px solid rgba(52,211,153,.6);display:flex;align-items:center;justify-content:center;flex:0 0 auto" class="c-green">${ic('lock', 'lg')}</div>
        <div style="flex:1 1 auto;min-width:0">
          <div style="display:flex;align-items:center;gap:10px">
            <h3 class="hand" style="font-size:34px;line-height:1">Token sesi di <span class="gold">SecureStore</span></h3>
          </div>
          <p class="body muted" style="font-size:23px;line-height:1.18;margin-top:4px">Sesi login disimpan terenkripsi di perangkat — bukan di penyimpanan biasa.</p>
          <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">
            <span class="chip green" style="font-size:20px" ${A('pop', 'beat:sesi-0.05', 0.4)}>${ic('key', 'xs')} Token sesi</span>
            <span class="chip green" style="font-size:20px" ${A('pop', 'beat:secure-0.05', 0.4)}>${ic('lock', 'xs')} Terenkripsi</span>
            <span class="chip green" style="font-size:20px" ${A('pop', 'beat:store-0.05', 0.4)}>${ic('shield', 'xs')} expo-secure-store</span>
          </div>
        </div>
        <div style="position:absolute;right:20px;top:18px;transform:rotate(6deg);border:3px solid var(--green);color:var(--green);background:rgba(6,58,46,.7);
          font-family:var(--f-logo);font-weight:800;font-size:19px;letter-spacing:1.6px;padding:6px 12px;border-radius:10px" ${A('pop', 'beat:store+0.15', 0.42)}>AMAN ✓</div>
      </div>
    </div>
    `;
  };

  /* ============================== s10 — KUALITAS & OPTIMASI ============================== */
  VS.scenes.s10 = () => {
    return `
    <div class="bg-glow" style="left:120px;top:360px;width:700px;height:560px;background:rgba(16,185,129,.16)"></div>
    <div class="bg-glow" style="left:1250px;top:520px;width:620px;height:500px;background:rgba(251,191,36,.13)"></div>
    ${head({ n: 10, kicker: 'Kualitas & Optimasi', l1: 'TERUJI &', l2: 'TEROPTIMASI' })}

    <!-- 1. Tes -->
    <div class="metric" style="left:96px;top:316px" ${A('up', 'beat:tiga-0.15', 0.55)}>
      <div class="m-top">
        <div class="m-ic" style="color:var(--green);background:rgba(52,211,153,.12);border-color:rgba(52,211,153,.45)">${ic('test', 'sm')}</div>
        <div><div class="m-k" style="color:var(--green)">Pengujian Otomatis</div><div class="m-t">30 suite · 210 test</div></div>
      </div>
      <div class="m-big" style="color:#6EE7B7"><span ${A('num', 'beat:test-0.1', 1.15)} data-from="0" data-to="210">210</span><small> test lulus</small></div>
      <div class="m-sub">Jest 30 + React Native Testing Library 14 · <b class="green">0 gagal</b></div>
      <div class="m-foot">
        <div class="dots" ${A('fade', 'beat:lulus-0.1', 0.45)}>
          ${Array.from({ length: 30 }).map(() => '<i style="width:11px;height:11px"></i>').join('')}
        </div>
      </div>
    </div>

    <!-- 2. Coverage -->
    <div class="metric" style="left:680px;top:316px" ${A('up', 'beat:cakupan-0.25', 0.55)}>
      <div class="m-top">
        <div class="m-ic">${ic('chart', 'sm')}</div>
        <div><div class="m-k">Cakupan Kode</div><div class="m-t">Coverage statements</div></div>
      </div>
      <div class="m-big" style="color:var(--sky)"><span ${A('num', 'beat:cakupan-0.05', 1.15)} data-from="0" data-to="93.2" data-dec="1" data-suffix="%">93,2%</span></div>
      <div class="bar" style="margin:8px 0 8px"><i style="width:93.2%;transform-origin:left center" ${A('grow-x', 'beat:cakupan+0.15', 0.9)}></i></div>
      <div class="m-sub" style="font-size:23px">statements 93,2% · lines <b class="gold">93,15%</b></div>
      <div class="m-foot">
        <span class="chip" style="font-size:18px">branches 79,95%</span>
        <span class="chip" style="font-size:18px">functions 90,71%</span>
      </div>
    </div>

    <!-- 3. Keamanan -->
    <div class="metric" style="left:1264px;top:316px" ${A('up', 'beat:audit-0.3', 0.55)}>
      <div class="m-top">
        <div class="m-ic" style="color:var(--amber);background:rgba(251,191,36,.12);border-color:rgba(251,191,36,.45)">${ic('shield', 'sm')}</div>
        <div><div class="m-k" style="color:var(--amber)">Audit Keamanan</div><div class="m-t">Audit keamanan statis</div></div>
      </div>
      <div class="m-big" style="color:var(--gold)"><span ${A('num', 'beat:keamanan-0.05', 1.05)} data-from="0" data-to="100">100</span><small>/100</small></div>
      <div class="m-sub">10/10 kontrol keamanan lulus · <b class="gold">skor sempurna</b></div>
      <div class="m-foot">
        <span class="chip green" style="font-size:18px">${ic('check', 'xs')} RLS &amp; RBAC</span>
        <span class="chip green" style="font-size:18px">${ic('check', 'xs')} Audit log read-only</span>
        <span class="chip green" style="font-size:18px">${ic('check', 'xs')} 0 temuan kritis</span>
      </div>
    </div>

    <!-- 4. Aksesibilitas -->
    <div class="metric" style="left:96px;top:636px" ${A('up', 'beat:nol-0.25', 0.55)}>
      <div class="m-top">
        <div class="m-ic" style="color:var(--green);background:rgba(52,211,153,.12);border-color:rgba(52,211,153,.45)">${ic('users', 'sm')}</div>
        <div><div class="m-k" style="color:var(--green)">Aksesibilitas</div><div class="m-t">Pelanggaran aksesibilitas</div></div>
      </div>
      <div class="m-big" style="color:var(--green)"><span ${A('pop', 'beat:pelanggaran-0.05', 0.55)}>0</span><small> pelanggaran</small></div>
      <div class="m-sub">Kontras &amp; peran aksesibel lolos di seluruh layar.</div>
      <div class="m-foot">
        <span class="chip green" style="font-size:18px" ${A('pop', 'beat:pelanggaran+0.12', 0.4)}>27/27 kontras</span>
        <span class="chip green" style="font-size:18px" ${A('pop', 'beat:aksesibilitas-0.05', 0.4)}>23/23 Pressable ber-role</span>
        <span class="chip green" style="font-size:18px" ${A('pop', 'beat:aksesibilitas+0.2', 0.4)}>0 pelanggaran</span>
      </div>
    </div>

    <!-- 5. Bundle -->
    <div class="metric" style="left:680px;top:636px" ${A('up', 'beat:tahap-0.2', 0.55)}>
      <div class="m-top">
        <div class="m-ic" style="color:var(--amber);background:rgba(251,191,36,.12);border-color:rgba(251,191,36,.45)">${ic('box', 'sm')}</div>
        <div><div class="m-k" style="color:var(--amber)">Tahap 5 · Optimasi</div><div class="m-t">Ukuran bundle Android</div></div>
      </div>
      <div class="m-big" style="color:var(--amber)"><span ${A('num', 'beat:turun-0.05', 1.05)} data-from="0" data-to="44.5" data-dec="1" data-prefix="−" data-suffix="%">−44,5%</span></div>
      <div style="display:flex;align-items:center;gap:10px;margin-top:3px;font-family:var(--f-body);font-size:20px">
        <span style="width:92px;color:var(--muted)">Sebelum</span>
        <div class="bar red" style="flex:1;height:13px"><i style="width:100%"></i></div>
        <b class="mono" style="width:88px;text-align:right;font-size:18px">8,64 MB</b>
      </div>
      <div style="display:flex;align-items:center;gap:10px;margin-top:6px;font-family:var(--f-body);font-size:20px">
        <span style="width:92px;color:var(--muted)">Sesudah</span>
        <div class="bar green" style="flex:1;height:13px"><i style="width:55.6%;transform-origin:left center" ${A('grow-x', 'beat:bundle-0.05', 0.8)}></i></div>
        <b class="mono" style="width:88px;text-align:right;font-size:18px;color:#6EE7B7">4,80 MB</b>
      </div>
      <div class="m-foot" style="bottom:14px">
        <span class="chip green" style="font-size:18px" ${A('pop', 'beat:turun+0.35', 0.4)}>aset −89,9% · 46 → 28 berkas</span>
        <span class="chip amber" style="font-size:18px" ${A('pop', 'beat:turun+0.5', 0.4)}>HBC 4,73 → 4,40 MB</span>
      </div>
    </div>

    <!-- 6. Formatter -->
    <div class="metric" style="left:1264px;top:636px" ${A('up', 'beat:formatter-0.25', 0.55)}>
      <div class="m-top">
        <div class="m-ic" style="color:var(--amber);background:rgba(251,191,36,.12);border-color:rgba(251,191,36,.45)">${ic('bolt', 'sm')}</div>
        <div><div class="m-k" style="color:var(--amber)">Tahap 5 · Optimasi</div><div class="m-t">Formatter tanggal &amp; angka</div></div>
      </div>
      <div class="m-big" style="font-size:68px;color:var(--sky);letter-spacing:-1.5px;margin-top:12px"><span ${A('pop', 'beat:formatter+0.05', 0.58)}>9,46–26,57×</span></div>
      <div class="m-sub" style="font-size:23px">lebih cepat dengan cache formatter · <b class="gold">output identik</b></div>
      <div class="m-foot">
        <span class="chip" style="font-size:18px" ${A('pop', 'beat:tanggal-0.1', 0.4)}>tanggal</span>
        <span class="chip" style="font-size:18px" ${A('pop', 'beat:angka-0.1', 0.4)}>angka</span>
        <span class="chip green" style="font-size:18px" ${A('pop', 'beat:menjadi-0.05', 0.4)}>${ic('check', 'xs')} output identik</span>
      </div>
    </div>
    `;
  };

  /* ============================== s11 — PENUTUP ============================== */
  VS.scenes.s11 = () => {
    return `
    <div class="bg-glow" style="left:560px;top:60px;width:820px;height:520px;background:rgba(251,191,36,.15)"></div>
    <div class="bg-glow" style="left:140px;top:640px;width:460px;height:440px;background:rgba(56,189,248,.2)"></div>
    <div class="bg-glow" style="left:1440px;top:560px;width:460px;height:460px;background:rgba(52,211,153,.16)"></div>

    <!-- karakter samping -->
    <div style="position:absolute;left:52px;top:760px;width:198px;height:267px;z-index:5" ${A('pop', 'beat:voltstore+0.35', 0.6)} data-float="4|1.6|0.3">
      ${VS.chars.owner()}
    </div>
    <div style="position:absolute;left:250px;top:776px;width:186px;height:250px;z-index:6" ${A('pop', 'beat:voltstore+0.55', 0.6)} data-float="4|1.8|1.4">
      ${VS.chars.kasir()}
    </div>
    <div style="position:absolute;left:1660px;top:756px;width:196px;height:271px;z-index:5" ${A('pop', 'beat:voltstore+0.45', 0.6)} data-float="4|1.7|2.4">
      ${VS.chars.gudang()}
    </div>
    <div style="position:absolute;left:1690px;top:512px;width:160px;height:202px;z-index:6" ${A('pop', 'beat:kelola-0.15', 0.6)} data-float="6|1.9|0.8">
      ${VS.chars.volty()}
    </div>

    <!-- logo -->
    <div style="position:absolute;left:0;top:126px;width:1920px;display:flex;justify-content:center;z-index:8">
      <div class="logo-lock" style="gap:24px" ${A('pop', 'beat:voltstore-0.3', 0.65)}>
        <div class="logo-tile" style="width:118px;height:118px;border-radius:30px"><svg viewBox="0 0 64 64" style="width:74px;height:74px;fill:currentColor;stroke:none"><use href="#i-bolt"/></svg></div>
        <div class="logo-word" style="font-size:136px">Volt<span>Store</span></div>
      </div>
    </div>
    <svg class="spark" style="left:470px;top:132px;width:46px;height:46px" viewBox="0 0 64 64"><use href="#i-bolt"/></svg>
    <svg class="spark" style="left:1418px;top:168px;width:34px;height:34px;color:var(--sky)" viewBox="0 0 64 64"><use href="#i-sparkle"/></svg>
    <svg class="spark" style="left:1436px;top:118px;width:24px;height:24px" viewBox="0 0 64 64"><use href="#i-sparkle"/></svg>

    <!-- tagline -->
    <div style="position:absolute;left:0;top:286px;width:1920px;text-align:center;z-index:8">
      <div class="hand" style="font-size:54px;line-height:1.08;color:var(--ink)" ${A('up', 'beat:kelola-0.15', 0.55)}>Kelola stok, transaksi, dan laporan toko elektrik</div>
      <div class="hand" style="font-size:62px;line-height:1.1;color:var(--gold);margin-top:4px" ${A('up', 'beat:aplikasi-0.12', 0.55)}>dari satu aplikasi.</div>
    </div>

    <!-- repo card -->
    <div class="repo-card" style="left:455px;top:476px;width:1010px;transform:none" ${A('up', 'beat:kode-0.3', 0.55)}>
      <div style="display:flex;align-items:center;gap:12px">
        <svg viewBox="0 0 64 64" style="width:34px;height:34px;fill:var(--gold);stroke:none;flex:0 0 auto"><use href="#i-github"/></svg>
        <h3 class="hand" style="font-size:33px;line-height:1">Repositori GitHub <span class="gold">Kelompok TEPRESAK</span></h3>
        <span class="chip amber" style="margin-left:auto;font-size:19px">Tugas Besar Pemrograman Mobile</span>
      </div>
      <div style="display:flex;gap:10px;margin-top:14px;justify-content:center">
        <span class="chip green" style="font-size:24px;padding:6px 15px" ${A('pop', 'beat:kode-0.05', 0.42)}>${ic('check', 'xs')} Kode sumber</span>
        <span class="chip green" style="font-size:24px;padding:6px 15px" ${A('pop', 'beat:dokumentasi-0.05', 0.42)}>${ic('check', 'xs')} Dokumentasi</span>
        <span class="chip green" style="font-size:24px;padding:6px 15px" ${A('pop', 'beat:poster-0.05', 0.42)}>${ic('check', 'xs')} Poster</span>
        <span class="chip green" style="font-size:24px;padding:6px 15px" ${A('pop', 'beat:tersedia-0.55', 0.42)}>${ic('check', 'xs')} Laporan</span>
      </div>
      <div class="repo-url" ${A('wipe', 'beat:github-0.15', 0.6)}>
        <svg viewBox="0 0 64 64" style="width:26px;height:26px;fill:var(--gold);stroke:none;flex:0 0 auto"><use href="#i-github"/></svg>
        github.com/arielmuhammad8gmailcomumm/VoltStore_Proyek_Mobile
      </div>
    </div>

    <!-- tim & terima kasih -->
    <div style="position:absolute;left:0;top:700px;width:1920px;display:flex;flex-direction:column;align-items:center;z-index:9">
      <div style="display:flex;align-items:center;gap:14px" ${A('up', 'beat:kelompok-0.05', 0.5)}>
        <span class="plate sm">Kelompok TEPRESAK</span>
        <span class="body muted" style="font-size:27px">Muhammad Ariel Syaputra · An H Kurnia</span>
      </div>
      <div class="body muted" style="font-size:20px;margin-top:6px;letter-spacing:.3px" ${A('fade', 'beat:tepresak-0.05', 0.5)}>
        NIM 202410370110480 · 202410370110466 &nbsp;|&nbsp; Program Studi Informatika · Fakultas Teknik · Universitas Muhammadiyah Malang
      </div>
    </div>
    <div class="note" style="position:absolute;left:0;top:812px;width:1920px;text-align:center;font-size:108px;line-height:1;color:var(--gold);text-shadow:0 4px 0 rgba(0,0,0,.35), 0 0 34px rgba(251,191,36,.35);z-index:9" ${A('pop', 'beat:terima-0.12', 0.55)}>
      Terima kasih!
    </div>
    <div class="body center" style="position:absolute;left:0;top:926px;width:1920px;font-size:25px;color:var(--chalk);z-index:9" ${A('fade', 'beat:kasih+0.25', 0.55)}>
      VoltStore — Kelola stok, transaksi, dan laporan toko elektrik dari satu aplikasi.
    </div>
    `;
  };
})();
