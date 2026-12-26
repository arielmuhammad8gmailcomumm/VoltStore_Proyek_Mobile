/* eslint-disable */
/* Menyusun timeline video dari durasi & word-boundary TTS.
   Output: media/explainer/timeline.js + scripts/explainer/mix-plan.json */
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(ROOT, 'media', 'explainer');
const scenesCfg = JSON.parse(fs.readFileSync(path.join(__dirname, 'scenes.json'), 'utf8'));
const durs = JSON.parse(fs.readFileSync(path.join(__dirname, 'vo-durations.json'), 'utf8'));
const words = JSON.parse(fs.readFileSync(path.join(__dirname, 'vo-words.json'), 'utf8'));

const FPS = 30;
const LEAD = 0.65;
const TAIL = 0.70;
const W = 1920, H = 1080;

let t = 0;
const scenes = [];
for (const s of scenesCfg.scenes) {
  const vo = durs[s.id].vo;
  const dur = Math.round((LEAD + vo + TAIL) * 100) / 100;
  const beats = {};
  for (const w of words[s.id] || []) {
    const k = String(w.w).toLowerCase().replace(/[^a-z0-9]/g, '');
    if (k && beats[k] === undefined) beats[k] = w.t;
  }
  scenes.push({ id: s.id, chapter: s.chapter, title: s.title, start: Math.round(t * 1000) / 1000, dur, voStart: LEAD, voDur: vo, beats });
  t += dur;
}
const total = Math.round(t * 1000) / 1000;
const tl = { fps: FPS, width: W, height: H, lead: LEAD, tail: TAIL, total, scenes };
fs.writeFileSync(path.join(OUT, 'timeline.js'), 'window.VS_TIMELINE = ' + JSON.stringify(tl, null, 1) + ';\n', 'utf8');
fs.writeFileSync(path.join(__dirname, 'mix-plan.json'), JSON.stringify({ total, lead: LEAD, scenes: scenes.map(s => ({ id: s.id, start: s.start, voStart: s.voStart, voDur: s.voDur, dur: s.dur })) }, null, 2), 'utf8');
console.log(scenes.map(s => `${s.id} ${s.chapter.padEnd(10)} start=${s.start.toFixed(2)} dur=${s.dur.toFixed(2)} vo=${s.voDur}`).join('\n'));
console.log('TOTAL', total, 's =', Math.floor(total / 60) + ':' + String(Math.round(total % 60)).padStart(2, '0'), '| frames', Math.round(total * FPS));
