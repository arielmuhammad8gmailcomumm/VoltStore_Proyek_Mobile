/* eslint-disable */
/* Scenes s05..s08 */
window.VS = window.VS || {};
(function () {
  const { A, ic, plate, head, outAt } = VS;
  const P = '../../ss_ui/';

  /* ============================== s05 — KASIR ============================== */
  VS.scenes.s05 = () => {
    const steps = [
      { beat: 'cari', icon: 'search', label: 'Cari / Scan' },
      { beat: 'keranjang', icon: 'cart', label: 'Keranjang' },
      { beat: 'jumlah', icon: 'form', label: 'Atur Jumlah' },
      { beat: 'diskon', icon: 'tag', label: 'Diskon' },
      { beat: 'pembayaran', icon: 'cash', label: 'Bayar' },
      { beat: 'simpan', icon: 'receipt', label: 'Simpan' },
    ];
    return `
    <div class="bg-glow" style="left:120px;top:430px;width:560px;height:600px;background:rgba(251,191,36,.2)"></div>
    ${head({ n: 5, kicker: 'Peran · Kasir', l1: 'KASIR:', l2: 'CEPAT, TANPA SALAH HITUNG', size: 'sm' })}

    <!-- karakter kasir + phone -->
    <div style="position:absolute;left:34px;top:688px;width:188px;height:253px;z-index:5" ${A('pop', 'beat:kasir-0.05', 0.55)} data-float="3.5|1.6|0.5">
      ${VS.chars.kasir()}
    </div>
    <div style="position:absolute;left:118px;top:840px;width:300px;height:200px;background:rgba(56,189,248,.26);filter:blur(60px);z-index:2"></div>
    <div class="phone" style="left:174px;top:326px;width:300px;height:620px;transform:rotate(-3deg)" ${A('zoom', 'beat:kasir+0.1', 0.6)}>
      <div class="screen swap">
        <img data-show="0" src="${P}photo_2026-12-01_05-01-54.jpg" alt="Katalog Kasir">
        <img data-show="beat:scan-0.3" src="${P}photo_2026-12-01_05-02-07.jpg" alt="Scan Barcode">
        <img data-show="beat:keranjang-0.4" src="${P}photo_2026-12-01_05-01-49.jpg" alt="Keranjang Kasir">
      </div>
      <div class="notch"></div>
      <div class="p-label"><span class="plate sm dark">Layar Kasir</span></div>
    </div>

    <!-- langkah transaksi -->
    <div class="steps" style="left:540px;top:316px;width:1284px">
      ${steps.map((s, i) => `
      <div class="step" ${A('up', `beat:${s.beat}-0.05`, 0.45, '', 'data-float="2|1.4|' + (i * 0.7) + '"')}>
        <span class="n">0${i + 1}</span>
        <span class="c-amber">${ic(s.icon)}</span>
        <span>${s.label}</span>
      </div>`).join('')}
    </div>

    <!-- validasi database -->
    <div class="card solid" style="left:540px;top:430px;width:618px;height:248px;padding:18px 22px;border-left:6px solid var(--green)" ${A('up', 'beat:harga-0.35', 0.55)}>
      <div style="display:flex;align-items:center;gap:11px">
        <span class="c-green">${ic('shield', 'sm')}</span>
        <h3 class="hand" style="font-size:34px;line-height:1">Validasi ulang di database</h3>
      </div>
      <div style="display:flex;gap:8px;margin-top:11px">
        <span class="chip green" style="font-size:21px;padding:4px 10px" ${A('pop', 'beat:stok-0.05', 0.42)}>${ic('check', 'xs')} Stok dicek ulang</span>
        <span class="chip green" style="font-size:21px;padding:4px 10px" ${A('pop', 'beat:divalidasi-0.05', 0.42)}>${ic('check', 'xs')} Harga dicek ulang</span>
        <span class="chip amber mono" style="font-size:20px;padding:4px 10px;color:#FEF3C7" ${A('pop', 'beat:complete-0.05', 0.42)}>complete_sale()</span>
      </div>
      <p class="body muted" style="font-size:22px;margin-top:10px;line-height:1.2;padding-right:292px" ${A('fade', 'beat:database-0.25', 0.5)}>
        Klien hanya mengirim <span class="mono sky" style="font-size:20px">product_id</span> + <span class="mono sky" style="font-size:20px">quantity</span>.
        Harga dan stok dihitung ulang di database.
      </p>
      <div style="position:absolute;right:18px;bottom:14px;transform:rotate(-4deg);border:2.5px solid var(--green);color:#6EE7B7;background:#062E24;white-space:nowrap;z-index:8;
        font-family:var(--f-logo);font-weight:800;font-size:16px;line-height:1.25;letter-spacing:1.1px;padding:6px 12px;border-radius:10px;box-shadow:0 0 20px rgba(52,211,153,.25)"
        ${A('stamp', 'beat:siluman', 0.45)}>TIDAK ADA HARGA SILUMAN ✓</div>
    </div>

    <!-- nota digital -->
    <div class="card" style="left:540px;top:700px;width:618px;height:248px;padding:16px 22px;border-left:6px solid var(--amber)" ${A('up', 'beat:nota-0.25', 0.55)}>
      <div style="display:flex;align-items:center;gap:11px">
        <span class="c-amber">${ic('receipt', 'sm')}</span>
        <h3 class="hand" style="font-size:34px;line-height:1">Nota digital</h3>
        <span class="chip green" style="margin-left:auto;font-size:20px" ${A('pop', 'beat:tampil-0.05', 0.42)}>${ic('check', 'xs')} langsung tampil</span>
      </div>
      <div style="margin-top:10px;padding:10px 14px;border-radius:12px;background:rgba(2,10,24,.5);border:1.5px dashed rgba(125,211,252,.4);font-family:var(--f-body);font-size:22px;line-height:1.28">
        <div class="flex jcb" ${A('fade', 'beat:digital-0.15', 0.4)}><span>2× Bohlam LED 12 Watt</span><span>Rp 84.000</span></div>
        <div class="flex jcb" ${A('fade', 'beat:digital-0.05', 0.4)}><span>1× Kabel NYM 2×1,5 mm</span><span>Rp 185.000</span></div>
        <div class="flex jcb green" ${A('fade', 'beat:digital+0.05', 0.4)}><span>Diskon member</span><span>− Rp 10.000</span></div>
        <div class="flex jcb" style="border-top:1.5px dashed rgba(125,211,252,.4);margin-top:5px;padding-top:5px;font-family:var(--f-logo);font-weight:700;font-size:23px;color:var(--gold)" ${A('fade', 'beat:tampil-0.1', 0.4)}>
          <span>TOTAL</span><span>Rp 259.000</span>
        </div>
      </div>
    </div>

    <!-- keranjang -->
    <div class="card solid" style="left:1180px;top:424px;width:650px;height:268px;padding:14px 22px;border-left:6px solid var(--sky)" ${A('up', 'beat:keranjang-0.4', 0.55)}>
      <div style="display:flex;align-items:center;gap:11px">
        <span class="c-sky">${ic('cart', 'sm')}</span>
        <h3 class="hand" style="font-size:33px;line-height:1">Keranjang &amp; pembayaran</h3>
        <span class="chip amber" style="margin-left:auto;font-size:20px" ${A('pop', 'beat:pembayaran-0.05', 0.42)}>${ic('cash', 'xs')} Tunai</span>
      </div>
      <div style="margin-top:6px;font-family:var(--f-body);font-size:22px;line-height:1.12">
        <div class="flex aic jcb" style="padding:4px 0" ${A('left', 'beat:jumlah-0.15', 0.42)}>
          <span style="flex:1">Bohlam LED 12 Watt</span>
          <span class="flex aic" style="gap:8px;margin-right:22px;font-family:var(--f-logo);font-weight:700;font-size:19px"><i style="font-style:normal;width:25px;height:25px;border-radius:7px;background:rgba(125,211,252,.16);display:inline-flex;align-items:center;justify-content:center">−</i>2<i style="font-style:normal;width:25px;height:25px;border-radius:7px;background:rgba(251,191,36,.3);display:inline-flex;align-items:center;justify-content:center">+</i></span>
          <b style="font-family:var(--f-logo);font-weight:700;font-size:21px">Rp 84.000</b>
        </div>
        <div class="flex aic jcb" style="padding:4px 0" ${A('left', 'beat:jumlah+0.05', 0.42)}>
          <span style="flex:1">Kabel NYM 2×1,5 mm</span>
          <span class="flex aic" style="gap:8px;margin-right:22px;font-family:var(--f-logo);font-weight:700;font-size:19px"><i style="font-style:normal;width:25px;height:25px;border-radius:7px;background:rgba(125,211,252,.16);display:inline-flex;align-items:center;justify-content:center">−</i>1<i style="font-style:normal;width:25px;height:25px;border-radius:7px;background:rgba(251,191,36,.3);display:inline-flex;align-items:center;justify-content:center">+</i></span>
          <b style="font-family:var(--f-logo);font-weight:700;font-size:21px">Rp 185.000</b>
        </div>
        <div class="flex jcb green" style="padding:3px 0;font-size:21px" ${A('left', 'beat:diskon-0.1', 0.42)}><span>Diskon member</span><span>− Rp 10.000</span></div>
        <div class="flex jcb" style="padding:4px 0 0;border-top:1.5px dashed rgba(125,211,252,.35);font-family:var(--f-logo);font-weight:800;font-size:23px;color:var(--gold)" ${A('fade', 'beat:metode-0.15', 0.42)}><span>TOTAL</span><span>Rp 259.000</span></div>
      </div>
      <div style="margin-top:7px;display:flex;justify-content:center">
        <span style="display:inline-flex;align-items:center;gap:8px;padding:4px 16px;border-radius:11px;background:rgba(52,211,153,.16);border:2px solid var(--green);color:#D1FAE5;font-family:var(--f-hand);font-weight:700;font-size:23px;line-height:1.1" ${A('pop', 'beat:simpan-0.05', 0.45)}>${ic('check', 'c-green xs')} Transaksi tersimpan · stok terpotong</span>
      </div>
    </div>

    <!-- pembatalan -->
    <div class="card" style="left:1180px;top:704px;width:650px;height:244px;padding:14px 22px;border-left:6px solid var(--red)" ${A('up', 'beat:pembatalan-0.35', 0.55)}>
      <div style="display:flex;align-items:center;gap:11px">
        <span class="c-red">${ic('refresh', 'sm')}</span>
        <h3 class="hand" style="font-size:33px;line-height:1">Pembatalan transaksi</h3>
        <span class="chip amber" style="margin-left:auto;font-size:19px" ${A('pop', 'beat:menunggu-0.05', 0.42)}>menunggu review</span>
      </div>
      <div style="display:flex;align-items:stretch;gap:8px;margin-top:11px">
        <div style="flex:1;display:flex;flex-direction:column;justify-content:center;border-radius:13px;background:rgba(56,189,248,.1);border:2px solid rgba(125,211,252,.5);padding:8px 8px;text-align:center" ${A('pop', 'beat:diajukan-0.05', 0.45)}>
          <div class="mono sky" style="font-size:14px;line-height:1.2;letter-spacing:1px">01</div>
          <div class="hand" style="font-size:25px;line-height:1.04;margin-top:2px">Kasir<br>ajukan</div>
        </div>
        <div style="display:flex;align-items:center;color:var(--amber);flex:0 0 auto"><svg viewBox="0 0 64 64" style="width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:6;stroke-linecap:round;stroke-linejoin:round"><use href="#i-arrow"/></svg></div>
        <div style="flex:1.5;display:flex;flex-direction:column;justify-content:center;border-radius:13px;background:rgba(251,191,36,.12);border:2px solid var(--amber);padding:8px 8px;text-align:center" ${A('pop', 'beat:menunggu-0.12', 0.45)}>
          <div class="mono" style="font-size:14px;line-height:1.2;letter-spacing:1px;color:var(--gold)">02</div>
          <div class="hand" style="font-size:25px;line-height:1.04;margin-top:2px">Menunggu persetujuan Owner</div>
        </div>
        <div style="display:flex;align-items:center;color:var(--amber);flex:0 0 auto"><svg viewBox="0 0 64 64" style="width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:6;stroke-linecap:round;stroke-linejoin:round"><use href="#i-arrow"/></svg></div>
        <div style="flex:1;display:flex;flex-direction:column;justify-content:center;border-radius:13px;background:rgba(52,211,153,.1);border:2px solid rgba(52,211,153,.55);padding:8px 8px;text-align:center" ${A('pop', 'beat:owner-0.1', 0.45)}>
          <div class="mono green" style="font-size:14px;line-height:1.2;letter-spacing:1px">03</div>
          <div class="hand" style="font-size:25px;line-height:1.04;margin-top:2px">Review<br>Owner</div>
        </div>
      </div>
      <p class="body muted" style="font-size:21px;line-height:1.15;margin-top:9px">Nota &amp; stok tidak dibatalkan sebelum disetujui Owner.</p>
    </div>
    `;
  };

  /* ============================== s06 — GUDANG ============================== */
  VS.scenes.s06 = () => {
    const cards = [
      { x: 574, y: 316, beat: 'daftar', color: '#F87171', icon: 'warn', k: '01', title: 'Stok Kritis', sub: 'Daftar stok menipis langsung di dashboard.' },
      { x: 998, y: 316, beat: 'penerimaan', color: '#34D399', icon: 'box', k: '02', title: 'Terima Barang', sub: 'Catat penerimaan barang masuk dari supplier.' },
      { x: 1422, y: 316, beat: 'stock', color: '#38BDF8', icon: 'form', k: '03', title: 'Stock Opname', sub: 'Hitung fisik lalu sesuaikan stok tercatat.' },
      { x: 574, y: 518, beat: 'koreksi', color: '#FBBF24', icon: 'layers', k: '04', title: 'Koreksi Stok', sub: 'Ajukan koreksi stok kepada Owner.' },
      { x: 998, y: 518, beat: 'perubahan', color: '#22D3EE', icon: 'clock', k: '05', title: 'Pergerakan Stok', sub: 'Setiap perubahan tercatat sebagai pergerakan.' },
      { x: 1422, y: 518, beat: 'disetujui', color: '#6EE7B7', icon: 'shield', k: '06', title: 'Approval Owner', sub: 'Koreksi harus disetujui Owner dulu.' },
    ];
    return `
    <div class="bg-glow" style="left:80px;top:430px;width:560px;height:600px;background:rgba(16,185,129,.2)"></div>
    ${head({ n: 6, kicker: 'Peran · Petugas Gudang', l1: 'GUDANG:', l2: 'STOK SELALU TERKONTROL', size: 'sm' })}

    <div class="phone" style="left:132px;top:328px;width:294px;height:606px;transform:rotate(3deg)" ${A('zoom', 'beat:petugas-0.05', 0.6)}>
      <div class="screen"><img src="${P}photo_2026-12-01_05-01-58.jpg" alt="Dashboard Petugas Gudang"></div>
      <div class="notch"></div>
      <div class="p-label"><span class="plate sm dark">Layar Gudang</span></div>
    </div>
    <div style="position:absolute;left:372px;top:676px;width:188px;height:260px;z-index:9" ${A('pop', 'beat:gudang+0.05', 0.55)} data-float="3.5|1.7|1.2">
      ${VS.chars.gudang()}
    </div>

    ${cards.map(c => `
    <div class="card" style="left:${c.x}px;top:${c.y}px;width:402px;height:184px;padding:16px 18px;border-top:5px solid ${c.color}" ${A('up', `beat:${c.beat}-0.05`, 0.5)} data-float="2|1.25|${c.x * 0.01}">
      <div style="display:flex;align-items:center;gap:12px">
        <div style="width:62px;height:62px;border-radius:15px;display:flex;align-items:center;justify-content:center;background:${c.color}1f;border:2px solid ${c.color}88;color:${c.color};flex:0 0 auto">${ic(c.icon, 'sm')}</div>
        <div>
          <div style="font-family:var(--f-logo);font-weight:700;font-size:13px;letter-spacing:2px;color:${c.color}">LANGKAH ${c.k}</div>
          <h3 class="hand" style="font-size:33px;line-height:1;margin-top:2px">${c.title}</h3>
        </div>
      </div>
      <p class="body muted" style="font-size:24px;line-height:1.18;margin-top:10px">${c.sub}</p>
    </div>`).join('')}

    <!-- papan stock_movements -->
    <div class="card solid green" style="left:574px;top:720px;width:1250px;height:234px;padding:16px 24px" ${A('up', 'beat:pergerakan-0.2', 0.55)}>
      <div style="display:flex;gap:24px;height:100%">
        <div style="flex:1 1 0;padding-top:4px">
          <span class="chip green mono" style="font-size:17px;padding:2px 10px;line-height:1.2">stock_movements</span>
          <h3 class="hand" style="font-size:31px;line-height:1.02;margin-top:7px">Setiap perubahan stok<br><span class="gold">tercatat sebagai pergerakan.</span></h3>
          <p class="body muted" style="font-size:21px;margin-top:5px;line-height:1.15">Stok selalu bisa dipertanggungjawabkan.</p>
          <div style="margin-top:6px" ${A('stamp', 'beat:dipertanggungjawabkan-0.05', 0.45)}>
            <span style="display:inline-block;border:2.5px solid var(--green);color:#6EE7B7;background:#062E24;border-radius:9px;padding:3px 13px;font-family:var(--f-logo);font-weight:800;font-size:17px;line-height:1.35;letter-spacing:1.8px;transform:rotate(-2deg)">AUDITABLE ✓</span>
          </div>
        </div>
        <div style="flex:1.08 1 0;display:flex;flex-direction:column;justify-content:center;gap:7px;font-family:var(--f-body);font-size:22px">
          <div class="flex aic" style="gap:10px;background:rgba(52,211,153,.1);border:1.5px solid rgba(52,211,153,.32);border-radius:10px;padding:6px 12px" ${A('left', 'beat:pergerakan-0.05', 0.4)}>
            <span class="mono sky" style="font-size:18px">10:24</span><span style="flex:1">Penerimaan barang</span><b class="green" style="font-family:var(--f-logo);font-size:21px">+20 unit</b>
          </div>
          <div class="flex aic" style="gap:10px;background:rgba(251,191,36,.1);border:1.5px solid rgba(251,191,36,.32);border-radius:10px;padding:6px 12px" ${A('left', 'beat:pergerakan+0.08', 0.4)}>
            <span class="mono sky" style="font-size:18px">10:31</span><span style="flex:1">Stock opname</span><b class="amber" style="font-family:var(--f-logo);font-size:21px">−2 unit</b>
          </div>
          <div class="flex aic" style="gap:10px;background:rgba(56,189,248,.1);border:1.5px solid rgba(125,211,252,.32);border-radius:10px;padding:6px 12px" ${A('left', 'beat:pergerakan+0.21', 0.4)}>
            <span class="mono sky" style="font-size:18px">10:36</span><span style="flex:1">Koreksi stok diajukan</span><b class="sky" style="font-family:var(--f-logo);font-size:20px">menunggu</b>
          </div>
          <div class="flex aic" style="gap:10px;background:rgba(52,211,153,.1);border:1.5px solid rgba(52,211,153,.32);border-radius:10px;padding:6px 12px" ${A('left', 'beat:disetujui-0.1', 0.4)}>
            <span class="mono sky" style="font-size:18px">11:02</span><span style="flex:1">Koreksi disetujui Owner</span><b class="green" style="font-family:var(--f-logo);font-size:20px">✓ terkunci</b>
          </div>
        </div>
      </div>
    </div>
    `;
  };

  /* ============================== s07 — PERANGKAT ============================== */
  VS.scenes.s07 = () => {
    const layout = [
      { x: 96, y: 316, beat: 'kamera', color: '#38BDF8', icon: 'camera', title: 'Kamera', sub: 'Scan barcode produk', lib: 'expo-camera' },
      { x: 442, y: 316, beat: 'lokasi', color: '#34D399', icon: 'pin', title: 'GPS', sub: 'Lokasi toko via GPS', lib: 'expo-location' },
      { x: 96, y: 520, beat: 'sensor', color: '#FBBF24', icon: 'sensor', title: 'Sensor', sub: 'Manfaatkan sensor perangkat', lib: 'expo-sensors' },
      { x: 442, y: 520, beat: 'telepon', color: '#A78BFA', icon: 'phone', title: 'Telepon & SMS', sub: 'Hubungi supplier', lib: 'Linking · tel: / sms:' },
      { x: 1152, y: 316, beat: 'notifikasi', color: '#FDE68A', icon: 'bell', title: 'Notifikasi', sub: 'Notifikasi real-time', lib: 'expo-notifications' },
      { x: 1498, y: 316, beat: 'banner', color: '#F87171', icon: 'offline', title: 'Offline', sub: 'Banner offline + Coba lagi', lib: 'expo-network' },
    ];
    return `
    <div class="bg-glow" style="left:680px;top:360px;width:560px;height:620px;background:rgba(56,189,248,.26)"></div>
    ${head({ n: 7, kicker: 'Fitur Perangkat', l1: 'TERHUBUNG DENGAN', l2: 'PERANGKAT' })}

    <div class="phone-glow" style="left:720px;top:420px;width:480px;height:480px"></div>
    <div class="phone" style="left:806px;top:316px;width:308px;height:604px;transform:rotate(-2deg)" ${A('zoom', 'beat:kamera-0.35', 0.6)}>
      <div class="screen"><img src="${P}photo_2026-12-01_05-02-07.jpg" alt="Scan Barcode VoltStore"></div>
      <div class="notch"></div>
      <div class="p-label"><span class="plate sm dark">Scan barcode</span></div>
    </div>

    ${layout.map(c => `
    <div class="card" style="left:${c.x}px;top:${c.y}px;width:326px;height:188px;padding:16px 16px;border-left:6px solid ${c.color}" ${A('up', `beat:${c.beat}-0.05`, 0.5)} data-float="2|1.3|${c.x * 0.013}">
      <div style="display:flex;align-items:center;gap:12px">
        <div style="width:68px;height:68px;border-radius:16px;display:flex;align-items:center;justify-content:center;background:${c.color}1f;border:2px solid ${c.color}88;color:${c.color};flex:0 0 auto;box-shadow:0 0 22px ${c.color}33">${ic(c.icon, 'sm')}</div>
        <div style="min-width:0">
          <h3 class="hand" style="font-size:31px;line-height:1">${c.title}</h3>
          <p class="body muted" style="font-size:21px;line-height:1.15;margin-top:3px">${c.sub}</p>
        </div>
      </div>
      <div style="position:absolute;left:16px;right:16px;bottom:14px">
        <span class="chip mono" style="font-size:17px;border-color:${c.color}66;color:${c.color};background:${c.color}14">${c.lib}</span>
      </div>
    </div>`).join('')}

    <div class="body muted center" style="position:absolute;left:640px;top:948px;width:650px;font-size:25px" ${A('fade', 'beat:lagi+0.15', 0.55)}>
      Kamera · GPS · Sensor · Telepon/SMS · Notifikasi · Offline
    </div>
    `;
  };

  /* ============================== s08 — FRONTEND & STATE ============================== */
  VS.scenes.s08 = () => {
    const r1 = [
      { x: 96, y: 312, w: 417, tc: '#7DD3FC', tc2: '#0EA5E9', k: 'UI Native', badge: 'RN', title: 'React Native', ver: '0.88', p: 'Satu basis kode untuk iOS & Android.', icon: 'smartphone', at: 'beat:react-0.1' },
      { x: 533, y: 312, w: 417, tc: '#FDE68A', tc2: '#F59E0B', k: 'Toolchain', badge: 'EX', title: 'Expo', ver: 'SDK 58', p: 'Modul native & alur build yang rapi.', icon: 'box', at: 'beat:expo+0.02' },
      { x: 970, y: 312, w: 417, tc: '#6EE7B7', tc2: '#10B981', k: 'Routing', badge: 'ER', title: 'Expo Router', p: 'Navigasi berbasis berkas · 35 rute layar.', icon: 'layers', at: 'beat:router' },
      { x: 1407, y: 312, w: 417, tc: '#60A5FA', tc2: '#2563EB', k: 'Bahasa', badge: 'TS', title: 'TypeScript', p: 'Tipe statis · tsc --noEmit 0 error.', icon: 'code', at: 'beat:typescript' },
    ];
    const r2 = [
      { x: 96, y: 530, w: 562, tc: '#A78BFA', tc2: '#7C3AED', k: 'State', badge: 'Z', title: 'Zustand', p: 'State global ringan: sesi, keranjang, dan filter.', icon: 'layers', at: 'beat:zustand' },
      { x: 679, y: 530, w: 562, tc: '#FB923C', tc2: '#EA580C', k: 'Data Jaringan', badge: 'TQ', title: 'TanStack Query', p: 'Cache, refetch, dan sinkronisasi data jaringan.', icon: 'refresh', at: 'beat:tanstack' },
      { x: 1262, y: 530, w: 562, tc: '#F472B6', tc2: '#DB2777', k: 'Form', badge: 'RZ', title: 'React Hook Form + Zod', p: 'Form cepat dengan validasi skema yang aman.', icon: 'form', at: 'beat:form' },
    ];
    const card = (c, h) => `
      <div class="tech-card" style="left:${c.x}px;top:${c.y}px;width:${c.w}px;height:${h}px;--tc:${c.tc};--tc2:${c.tc2}" ${A('up', c.at, 0.5)}>
        <div class="t-badge">${c.badge}</div>
        <div class="t-k">${c.k}</div>
        <h4>${c.title}${c.ver ? `<span class="ver">${c.ver}</span>` : ''}</h4>
        <p>${c.p}</p>
        ${ic(c.icon, 't-ic')}
      </div>`;
    return `
    <div class="bg-glow" style="left:1100px;top:60px;width:620px;height:460px;background:rgba(56,189,248,.2)"></div>
    ${head({ n: 8, kicker: 'Di balik layar', l1: 'TEKNOLOGI:', l2: 'FRONTEND & STATE', size: 'sm' })}

    ${r1.map(c => card(c, 200)).join('')}
    ${r2.map(c => card(c, 196)).join('')}

    <!-- aksesibilitas -->
    <div class="tech-card" style="left:96px;top:744px;width:854px;height:200px;--tc:#34D399;--tc2:#059669" ${A('up', 'beat:tampilannya', 0.5)}>
      <div class="t-badge">A11Y</div>
      <div class="t-k">Komponen Aksesibel</div>
      <h4>Aksesibilitas</h4>
      <p style="max-width:660px">Seluruh layar memakai komponen yang aksesibel.</p>
      <div style="display:flex;gap:8px;margin-top:8px;position:relative;z-index:2">
        <span class="chip green" style="font-size:20px" ${A('pop', 'beat:aksesibel-0.15', 0.4)}>27/27 kontras</span>
        <span class="chip green" style="font-size:20px" ${A('pop', 'beat:aksesibel+0.05', 0.4)}>23/23 Pressable ber-role</span>
        <span class="chip green" style="font-size:20px" ${A('pop', 'beat:aksesibel+0.25', 0.4)}>0 pelanggaran</span>
      </div>
    </div>

    <!-- pengujian -->
    <div class="tech-card" style="left:970px;top:744px;width:854px;height:200px;--tc:#FBBF24;--tc2:#D97706" ${A('up', 'beat:jest', 0.5)}>
      <div class="t-badge" style="font-size:19px">JEST</div>
      <div class="t-k">Pengujian</div>
      <h4>Jest 30 + RNTL 14</h4>
      <p style="max-width:660px">Tampilan dan alur diuji otomatis — bukan sekadar terlihat benar.</p>
      <div style="display:flex;align-items:center;gap:8px;margin-top:8px;position:relative;z-index:2">
        <span class="chip green" style="font-size:20px" ${A('pop', 'beat:jest+0.25', 0.4)}>30 suite</span>
        <span class="chip green" style="font-size:20px" ${A('pop', 'beat:diuji-0.05', 0.4)}>210 test lulus</span>
        <span class="chip green" style="font-size:20px" ${A('pop', 'beat:testing-0.05', 0.4)}>0 gagal</span>
      </div>
    </div>
    `;
  };
})();
