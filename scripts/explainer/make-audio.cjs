/* eslint-disable */
/* Menyintesis musik latar elektrik + SFX zap, lalu mencampur dengan narasi TTS.
   Output: media/explainer/audio/{music.wav,zap.wav,mix.m4a} */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..');
const AUDIO = path.join(ROOT, 'media', 'explainer', 'audio');
const plan = JSON.parse(fs.readFileSync(path.join(__dirname, 'mix-plan.json'), 'utf8'));

function writeWav(file, L, R, sr) {
  const n = L.length;
  const buf = Buffer.alloc(44 + n * 4);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write('WAVE', 8);
  buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(sr, 24); buf.writeUInt32LE(sr * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) {
    buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(L[i] * 32767))), 44 + i * 4);
    buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(R[i] * 32767))), 46 + i * 4);
  }
  fs.writeFileSync(file, buf);
}

// ---------- MUSIC ----------
function makeMusic(totalSec) {
  const sr = 32000;
  const n = Math.ceil((totalSec + 0.5) * sr);
  const L = new Float32Array(n), R = new Float32Array(n);
  const bpm = 104, beat = 60 / bpm, sBeat = beat * sr, bar = 4 * beat;
  // A minor: Am - F - C - G
  const chords = [
    { root: 110.0, pad: [220.0, 261.63, 329.63], arp: [440.0, 523.25, 659.25, 880.0] },
    { root: 87.31, pad: [174.61, 220.0, 261.63], arp: [349.23, 440.0, 523.25, 698.46] },
    { root: 130.81, pad: [196.0, 261.63, 329.63], arp: [523.25, 659.25, 783.99, 1046.5] },
    { root: 98.0, pad: [196.0, 246.94, 293.66], arp: [392.0, 493.88, 587.33, 783.99] },
  ];
  const seedRnd = (() => { let s = 1337; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; })();
  const bars = Math.ceil(totalSec / bar) + 1;
  for (let bi = 0; bi < bars; bi++) {
    const ch = chords[bi % 4];
    const t0 = bi * bar;
    const s0 = Math.floor(t0 * sr), s1 = Math.min(n, Math.floor((t0 + bar) * sr));
    // Pad (soft detuned sines, slow swell, stereo spread)
    for (let i = s0; i < s1; i++) {
      const u = (i - s0) / sr / bar; // 0..1
      const env = Math.min(1, u / 0.12) * Math.min(1, (1 - u) / 0.16);
      const t = i / sr;
      let l = 0, r = 0;
      for (let k = 0; k < ch.pad.length; k++) {
        const f = ch.pad[k];
        const a = 0.042 * (1 - k * 0.16);
        l += a * (Math.sin(2 * Math.PI * f * t) + 0.35 * Math.sin(2 * Math.PI * (f * 1.004) * t + k));
        r += a * (Math.sin(2 * Math.PI * f * t + 0.6) + 0.35 * Math.sin(2 * Math.PI * (f * 0.996) * t + k * 1.7));
      }
      const trem = 0.85 + 0.15 * Math.sin(2 * Math.PI * 0.28 * t);
      L[i] += l * env * trem; R[i] += r * env * trem;
    }
    // Beats: bass + hats + arps (8th notes)
    for (let b = 0; b < 4; b++) {
      const bs = Math.floor((t0 + b * beat) * sr), be = Math.min(n, Math.floor((t0 + (b + 1) * beat) * sr));
      const root = ch.root;
      for (let i = bs; i < be; i++) {
        const tb = (i - bs) / sr;
        const env = Math.exp(-3.2 * tb / beat);
        const w = 2 * Math.PI * root * tb;
        const v = 0.20 * env * (Math.sin(w) + 0.28 * Math.sin(2 * w) + 0.12 * Math.sin(3 * w));
        L[i] += v; R[i] += v;
      }
      // hats on every half-beat
      for (let h = 0; h < 2; h++) {
        const hs = Math.floor((t0 + b * beat + h * beat / 2) * sr);
        const acc = h === 1 ? 1.0 : 0.55;
        let prev = 0;
        for (let i = 0; i < 900 && hs + i < n; i++) {
          const tb = i / sr;
          const nz = seedRnd() * 2 - 1;
          const hp = nz - prev; prev = nz;
          const v = 0.035 * acc * hp * Math.exp(-90 * tb);
          L[hs + i] += v * 0.9; R[hs + i] += v * 1.1;
        }
      }
      // arpeggio plucks
      for (let h = 0; h < 2; h++) {
        const step = (b * 2 + h) % 8;
        const pat = [0, 2, 1, 2, 3, 2, 1, 2];
        const f = ch.arp[pat[step] % 4];
        const ps = Math.floor((t0 + b * beat + h * beat / 2) * sr);
        const pan = step % 2 === 0 ? 0.72 : 1.0;
        for (let i = 0; i < 7000 && ps + i < n; i++) {
          const tb = i / sr;
          const env = Math.exp(-7.5 * tb);
          const w = 2 * Math.PI * f * tb;
          const v = 0.062 * env * (Math.sin(w) + 0.25 * Math.sin(3 * w) * Math.exp(-12 * tb));
          L[ps + i] += v * pan; R[ps + i] += v * (1.5 - pan) * 0.8;
        }
      }
    }
    // sparkle every 2 bars
    if (bi % 2 === 1) {
      const f = ch.arp[3] * 2;
      const ps = Math.floor((t0 + 2.5 * beat) * sr);
      for (let i = 0; i < 6000 && ps + i < n; i++) {
        const tb = i / sr;
        const v = 0.03 * Math.exp(-9 * tb) * Math.sin(2 * Math.PI * f * tb);
        L[ps + i] += v * 0.6; R[ps + i] += v;
      }
    }
  }
  // master: gentle fade in/out + soft clip
  const fin = Math.floor(1.2 * sr), fout = Math.floor(2.2 * sr);
  for (let i = 0; i < n; i++) {
    let g = 1;
    if (i < fin) g *= i / fin;
    if (i > n - fout) g *= Math.max(0, (n - i) / fout);
    L[i] = Math.tanh(L[i] * 1.4 * g) * 0.8;
    R[i] = Math.tanh(R[i] * 1.4 * g) * 0.8;
  }
  writeWav(path.join(AUDIO, 'music.wav'), L, R, sr);
}

// ---------- ZAP SFX ----------
function makeZap() {
  const sr = 48000, dur = 0.55, n = Math.floor(sr * dur);
  const L = new Float32Array(n), R = new Float32Array(n);
  let s = 99; const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const env = Math.exp(-7.5 * t);
    const noise = (rnd() * 2 - 1) * Math.exp(-14 * t);
    // descending buzz
    const f = 150 + 1900 * Math.exp(-9 * t);
    const ph = 2 * Math.PI * (150 * t - (1900 / 9) * (Math.exp(-9 * t) - 1) / 9);
    const buzz = Math.sign(Math.sin(ph)) * 0.35 * env + Math.sin(ph) * 0.25 * env;
    const crackle = (Math.sin(2 * Math.PI * 47 * t) > 0.2 ? 1 : 0.25) * (rnd() * 2 - 1) * 0.35 * env;
    const v = (noise * 0.55 + buzz * 0.7 + crackle) * 0.55;
    L[i] = Math.tanh(v * 1.2); R[i] = Math.tanh(v * 1.2 * 0.96 + 0.02 * noise);
  }
  writeWav(path.join(AUDIO, 'zap.wav'), L, R, sr);
}

// ---------- MIX ----------
function run(cmd, args) {
  const r = spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 1024 * 1024 * 64 });
  if (r.status !== 0) { console.error(r.stderr); throw new Error('command failed: ' + cmd); }
  return r;
}
function mix() {
  const inputs = ['-i', path.join(AUDIO, 'music.wav'), '-i', path.join(AUDIO, 'zap.wav')];
  const filters = [];
  filters.push(`[0:a]aresample=48000,volume=0.30[m]`);
  // zap at every scene start except first (and light one at 0.05)
  const zaps = [0.06, ...plan.scenes.slice(1).map(s => s.start)];
  zaps.forEach((t, i) => {
    inputs.push('-i', path.join(AUDIO, 'zap.wav'));
    filters.push(`[${i + 2}:a]aresample=48000,volume=${i === 0 ? 0.42 : 0.34},adelay=${Math.round(t * 1000)}|${Math.round(t * 1000)}[z${i}]`);
  });
  const voLabels = [];
  plan.scenes.forEach((s, i) => {
    inputs.push('-i', path.join(AUDIO, s.id + '.mp3'));
    const delay = Math.round((s.start + s.voStart) * 1000);
    filters.push(`[${i + 2 + zaps.length}:a]aresample=48000,volume=1.25,adelay=${delay}|${delay}[v${i}]`);
    voLabels.push(`[v${i}]`);
  });
  const zLabels = zaps.map((_, i) => `[z${i}]`).join('');
  filters.push(`[m]${zLabels}${voLabels.join('')}amix=inputs=${1 + zaps.length + plan.scenes.length}:normalize=0:dropout_transition=0,alimiter=limit=0.92[out]`);
  const out = path.join(AUDIO, 'mix.m4a');
  run('ffmpeg', ['-y', '-v', 'error', ...inputs, '-filter_complex', filters.join(';'), '-map', '[out]', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', out]);
  console.log('MIX OK', out, fs.statSync(out).size);
}

if (process.argv.includes('--only-mix')) { mix(); process.exit(0); }
console.log('synth music', plan.total, 's ...');
makeMusic(plan.total);
makeZap();
mix();
const m = run('ffmpeg', ['-hide_banner', '-i', path.join(AUDIO, 'mix.m4a'), '-af', 'volumedetect', '-f', 'null', '-']);
const lines = (m.stderr || '').split(/\r?\n/).filter(l => /mean_volume|max_volume/.test(l));
console.log(lines.join('\n'));
