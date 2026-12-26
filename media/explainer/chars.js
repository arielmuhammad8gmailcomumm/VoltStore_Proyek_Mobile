/* eslint-disable */
/* Paper-cut characters + mascot (inline SVG, no external assets) */
window.VS = window.VS || {};
(function () {
  const owner = () => `
<svg class="pc pc-owner" viewBox="0 0 260 350" xmlns="http://www.w3.org/2000/svg">
  <g class="ol">
    <rect x="94" y="252" width="30" height="64" rx="12" fill="#1E3A8A"/>
    <rect x="134" y="252" width="30" height="64" rx="12" fill="#1E3A8A"/>
    <path d="M84 308h42c8 0 12 5 12 11 0 7-5 11-13 11H88c-9 0-14-6-14-13 0-5 4-9 10-9z" fill="#0F172A"/>
    <path d="M140 308h38c8 0 14 5 14 12 0 6-5 10-13 10h-39z" fill="#0F172A"/>
    <rect x="42" y="158" width="30" height="86" rx="15" fill="#1E3A8A" transform="rotate(12 57 201)"/>
    <path d="M60 168c0-26 20-42 46-42h40c26 0 46 16 46 42v86c0 12-10 20-22 20H82c-12 0-22-8-22-20z" fill="#2563EB"/>
    <path d="M104 128l24 38 24-38z" fill="#E0F2FE"/>
    <path d="M124 160l8-8 8 8-5 34-3 8-3-8z" fill="#FBBF24"/>
    <path d="M104 128l-18 20 30 34z" fill="#1E40AF"/>
    <path d="M152 128l18 20-30 34z" fill="#1E40AF"/>
    <circle cx="94" cy="202" r="11" fill="#FBBF24"/>
    <rect x="176" y="158" width="30" height="84" rx="15" fill="#1D4ED8" transform="rotate(-28 191 200)"/>
    <g transform="rotate(-8 214 236)">
      <rect x="176" y="186" width="78" height="98" rx="10" fill="#B45309"/>
      <rect x="184" y="198" width="62" height="76" rx="5" fill="#F8FAFC"/>
      <rect x="195" y="180" width="40" height="16" rx="7" fill="#FCD34D"/>
    </g>
    <circle cx="210" cy="238" r="15" fill="#F2C29B"/>
    <circle cx="50" cy="244" r="14" fill="#F2C29B"/>
    <rect x="112" y="112" width="28" height="28" rx="10" fill="#E0AC7E"/>
    <circle cx="126" cy="82" r="46" fill="#F2C29B"/>
    <circle cx="80" cy="88" r="9" fill="#E0AC7E"/>
    <path d="M80 80c0-32 22-54 48-54 30 0 48 22 48 50-8-12-24-18-42-14-14 3-26 2-36 10-8 6-12 10-18 8z" fill="#1F2937"/>
  </g>
  <circle cx="108" cy="84" r="5.5" fill="#0F172A"/>
  <circle cx="142" cy="84" r="5.5" fill="#0F172A"/>
  <path d="M99 71c5-4 12-4 17-1M136 70c5-3 12-3 17 1" stroke="#0F172A" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M110 102c10 9 24 9 34 0" stroke="#0F172A" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M193 214h42M193 228h34M193 242h38" stroke="#3B82F6" stroke-width="5" stroke-linecap="round" fill="none"/>
  <path d="M94 195l-6 10h5l-2 8 8-12h-5z" fill="#0F172A"/>
</svg>`;

  const kasir = () => `
<svg class="pc pc-kasir" viewBox="0 0 260 350" xmlns="http://www.w3.org/2000/svg">
  <g class="ol">
    <rect x="94" y="254" width="28" height="62" rx="12" fill="#1E3A8A"/>
    <rect x="134" y="254" width="28" height="62" rx="12" fill="#1E3A8A"/>
    <path d="M86 308h40c8 0 12 5 12 11 0 7-5 11-13 11H90c-9 0-14-6-14-13 0-5 4-9 10-9z" fill="#0F172A"/>
    <path d="M138 308h36c9 0 14 5 14 12 0 6-5 10-13 10h-37z" fill="#0F172A"/>
    <path d="M76 88c0-36 24-58 52-58 32 0 52 24 52 58 0 26-8 42-18 54l-14-36H96l-6 34c-8-8-14-24-14-52z" fill="#3B2219"/>
    <rect x="52" y="160" width="30" height="86" rx="15" fill="#F59E0B" transform="rotate(14 67 202)"/>
    <path d="M62 170c0-26 20-42 46-42h36c26 0 46 16 46 42v84c0 12-10 20-22 20H84c-12 0-22-8-22-20z" fill="#F59E0B"/>
    <path d="M105 128l21 30 21-30z" fill="#FEF3C7"/>
    <rect x="98" y="190" width="60" height="32" rx="8" fill="#07142E"/>
    <rect x="174" y="156" width="30" height="80" rx="15" fill="#D97706" transform="rotate(-42 189 196)"/>
    <rect x="214" y="202" width="58" height="26" rx="8" fill="#1E293B"/>
    <rect x="224" y="224" width="16" height="40" rx="6" fill="#0F172A"/>
    <circle cx="216" cy="226" r="14" fill="#F2C29B"/>
    <circle cx="60" cy="246" r="14" fill="#F2C29B"/>
    <rect x="112" y="114" width="28" height="26" rx="10" fill="#E0AC7E"/>
    <circle cx="126" cy="84" r="44" fill="#F2C29B"/>
    <circle cx="82" cy="90" r="8" fill="#E0AC7E"/>
    <path d="M82 84c0-32 20-52 44-52 28 0 44 20 44 48-10-12-22-18-36-16-10 2-18 8-26 16-8 8-16 10-26 4z" fill="#3B2219"/>
    <path d="M168 70c32-4 46 28 32 56-10 20-30 22-36 10 16-10 20-32 4-66z" fill="#3B2219"/>
  </g>
  <circle cx="108" cy="86" r="5.5" fill="#0F172A"/>
  <circle cx="140" cy="86" r="5.5" fill="#0F172A"/>
  <path d="M100 74c4-3 10-3 14-1M134 73c4-2 10-2 14 0" stroke="#0F172A" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M111 104c10 9 23 9 33 0" stroke="#0F172A" stroke-width="5" fill="none" stroke-linecap="round"/>
  <circle cx="96" cy="100" r="7" fill="#F87171" opacity=".35"/>
  <circle cx="152" cy="100" r="7" fill="#F87171" opacity=".35"/>
  <circle cx="82" cy="98" r="4" fill="#FDE68A"/>
  <path d="M108 202h36M108 212h22" stroke="#FDE68A" stroke-width="4" stroke-linecap="round" fill="none"/>
  <path d="M190 232l-26 12" stroke="#F87171" stroke-width="6" stroke-linecap="round" stroke-dasharray="1 11" fill="none"/>
  <path d="M262 214h10M264 226h8" stroke="#F87171" stroke-width="4" stroke-linecap="round" fill="none"/>
</svg>`;

  const gudang = () => `
<svg class="pc pc-gudang" viewBox="0 0 260 360" xmlns="http://www.w3.org/2000/svg">
  <g class="ol">
    <rect x="92" y="262" width="32" height="64" rx="12" fill="#0F766E"/>
    <rect x="136" y="262" width="32" height="64" rx="12" fill="#0F766E"/>
    <path d="M84 318h42c8 0 12 5 12 11 0 7-5 11-13 11H88c-9 0-14-6-14-13 0-5 4-9 10-9z" fill="#0F172A"/>
    <path d="M140 318h38c8 0 14 5 14 12 0 6-5 10-13 10h-39z" fill="#0F172A"/>
    <rect x="38" y="160" width="30" height="86" rx="15" fill="#0F766E" transform="rotate(28 53 203)"/>
    <rect x="192" y="160" width="30" height="86" rx="15" fill="#0F766E" transform="rotate(-28 207 203)"/>
    <path d="M58 176c0-26 20-42 46-42h52c26 0 46 16 46 42v80c0 12-10 20-22 20H80c-12 0-22-8-22-20z" fill="#0D9488"/>
    <rect x="100" y="128" width="12" height="34" fill="#1E3A8A"/>
    <rect x="148" y="128" width="12" height="34" fill="#1E3A8A"/>
    <rect x="98" y="170" width="64" height="76" rx="10" fill="#1E3A8A"/>
    <rect x="72" y="172" width="116" height="98" rx="10" fill="#B45309"/>
    <rect x="118" y="172" width="24" height="98" fill="#FCD34D"/>
    <circle cx="76" cy="232" r="16" fill="#F2C29B"/>
    <circle cx="184" cy="232" r="16" fill="#F2C29B"/>
    <rect x="114" y="118" width="28" height="26" rx="10" fill="#E0AC7E"/>
    <circle cx="128" cy="88" r="44" fill="#F2C29B"/>
    <circle cx="84" cy="94" r="9" fill="#E0AC7E"/>
    <path d="M82 82c0-34 20-56 46-56 28 0 46 22 46 54z" fill="#FBBF24"/>
    <rect x="66" y="76" width="124" height="17" rx="8" fill="#F59E0B"/>
    <rect x="120" y="22" width="16" height="16" rx="6" fill="#FDE68A"/>
  </g>
  <circle cx="110" cy="92" r="5.5" fill="#0F172A"/>
  <circle cx="146" cy="92" r="5.5" fill="#0F172A"/>
  <path d="M101 80c5-4 12-4 17-1M138 79c5-3 12-3 17 1" stroke="#0F172A" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M112 108c10 9 24 9 34 0" stroke="#0F172A" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M100 246v-26m-8 9 8-9 8 9M158 246v-26m-8 9 8-9 8 9" stroke="#FDE68A" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M78 198h104" stroke="#7C2D12" stroke-width="4" stroke-linecap="round"/>
</svg>`;

  const volty = () => `
<svg class="pc pc-volty" viewBox="0 0 170 214" xmlns="http://www.w3.org/2000/svg">
  <g class="ol">
    <rect x="2" y="116" width="16" height="44" rx="8" fill="#FBBF24" transform="rotate(30 10 138)"/>
    <rect x="142" y="100" width="16" height="46" rx="8" fill="#FBBF24" transform="rotate(-36 150 123)"/>
    <path d="M104 6L22 114h46l-12 90L148 90H92z" fill="#FBBF24"/>
    <circle cx="6" cy="160" r="10" fill="#FDE68A"/>
    <circle cx="158" cy="146" r="10" fill="#FDE68A"/>
  </g>
  <circle cx="64" cy="80" r="7" fill="#0F172A"/>
  <circle cx="96" cy="76" r="7" fill="#0F172A"/>
  <path d="M52 68c5-5 12-6 19-3M88 62c6-4 14-3 19 1" stroke="#0F172A" stroke-width="4.5" fill="none" stroke-linecap="round"/>
  <path d="M62 100c10 12 26 10 34-2" stroke="#0F172A" stroke-width="6" fill="none" stroke-linecap="round"/>
  <circle cx="46" cy="96" r="7" fill="#F87171" opacity=".45"/>
  <circle cx="108" cy="90" r="6" fill="#F87171" opacity=".45"/>
  <path d="M50 32l-8 14h8l-3 12 12-18h-8z" fill="#FEF9C3" opacity=".85"/>
</svg>`;

  VS.chars = { owner, kasir, gudang, volty };
  VS.char = (name) => ({ owner, kasir, gudang, volty }[name]());
})();
