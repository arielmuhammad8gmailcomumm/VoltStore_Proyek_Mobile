/* eslint-disable */
/**
 * Audit aksesibilitas statis VoltStore (Tahap 4).
 *
 * Yang diperiksa:
 *  1. Rasio kontras WCAG 2.1 AA (>= 4.5:1 untuk teks normal) pasangan warna
 *     yang benar-benar dipakai di tema & komponen.
 *  2. Pemindaian seluruh file .tsx: setiap <Pressable> wajib memiliki
 *     accessibilityRole dan (bila hanya berisi ikon) accessibilityLabel.
 *  3. Tidak boleh ada TouchableOpacity/TouchableHighlight/TouchableWithoutFeedback.
 *  4. Touch target minimum tema harus >= 44.
 *
 * Pemakaian:
 *   node scripts/audit-accessibility.cjs [--out nama-file.json] [--check]
 * --check -> exit code 1 bila ada pelanggaran.
 */
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const ROOT = path.resolve(__dirname, '..');
const EVIDENCE = path.join(ROOT, 'docs', 'evidence');
const args = process.argv.slice(2);
const outArgIdx = args.indexOf('--out');
const OUT_NAME = outArgIdx >= 0 && args[outArgIdx + 1] ? args[outArgIdx + 1] : 'accessibility-audit.json';
const CHECK = args.includes('--check');

function walk(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '__tests__' || entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, acc);
    else if (/\.(tsx|jsx)$/.test(entry.name)) acc.push(full);
  }
  return acc;
}

/** Ambil tag JSX (mis. <Pressable ...>) dengan pelacakan kurung kurawal & kutip. */
function extractOpeningTags(source, tagName) {
  const tags = [];
  const re = new RegExp('<' + tagName + '(?=[\\s/>])', 'g');
  let m;
  while ((m = re.exec(source))) {
    let i = m.index + 1 + tagName.length;
    let depth = 0;
    let quote = null;
    for (; i < source.length; i++) {
      const ch = source[i];
      if (quote) {
        if (ch === quote && source[i - 1] !== '\\') quote = null;
        continue;
      }
      if (ch === '"' || ch === "'" || ch === '`') {
        quote = ch;
      } else if (ch === '{') depth++;
      else if (ch === '}') depth--;
      else if (ch === '>' && depth === 0) {
        break;
      }
    }
    const text = source.slice(m.index, i + 1);
    const line = source.slice(0, m.index).split('\n').length;
    const selfClosing = /\/>$/.test(text);
    // children: dari akhir tag sampai </TagName> pertama (bila bukan self-closing)
    let children = '';
    if (!selfClosing) {
      const closeIdx = source.indexOf('</' + tagName + '>', i + 1);
      if (closeIdx > 0) children = source.slice(i + 1, closeIdx);
    }
    tags.push({ line, text, selfClosing, children });
  }
  return tags;
}

async function main() {
  const { colors, touchTarget } = await import(pathToFileURL(path.join(ROOT, 'src/constants/theme.ts')).href);
  const { contrastRatio } = await import(pathToFileURL(path.join(ROOT, 'src/lib/color.ts')).href);

  // ---------- 1. Kontras WCAG ----------
  // Token fallback dipakai sebelum token tema baru ditambahkan.
  const c = {
    ...colors,
    warningDark: colors.warningDark ?? '#B45309',
    infoDark: colors.infoDark ?? '#0369A1',
  };
  const pairs = [
    ['text', 'background', 'Teks utama di latar aplikasi'],
    ['text', 'surface', 'Teks utama di kartu'],
    ['text', 'surfaceAlt', 'Teks utama di latar sekunder'],
    ['textSecondary', 'surface', 'Teks sekunder di kartu'],
    ['textSecondary', 'background', 'Teks sekunder di latar aplikasi'],
    ['textSecondary', 'surfaceAlt', 'Teks sekunder di latar sekunder'],
    ['textMuted', 'surface', 'Teks caption di kartu'],
    ['textMuted', 'background', 'Teks caption di latar aplikasi'],
    ['textMuted', 'surfaceAlt', 'Teks caption di latar sekunder'],
    ['textOnPrimary', 'primary', 'Teks tombol primary'],
    ['textOnPrimary', 'primaryDark', 'Teks tombol ditekan'],
    ['textOnPrimary', 'danger', 'Teks tombol danger & toast error'],
    ['textOnPrimary', 'success', 'Teks toast sukses'],
    ['textOnPrimary', 'text', 'Teks toast info'],
    ['primary', 'surface', 'Teks/link primary di kartu'],
    ['primary', 'background', 'Teks/link primary di latar aplikasi'],
    ['primary', 'primaryLight', 'Ikon/teks primary di primaryLight'],
    ['primaryDark', 'surface', 'Teks primaryDark di kartu'],
    ['primaryDark', 'primaryLight', 'Teks primaryDark di primaryLight (badge primary)'],
    ['danger', 'surface', 'Teks error di kartu'],
    ['danger', 'surfaceAlt', 'Teks error di latar sekunder'],
    ['danger', 'dangerLight', 'Teks/ikon danger di dangerLight'],
    ['success', 'surface', 'Teks sukses di kartu'],
    ['success', 'successLight', 'Teks sukses di successLight (badge success)'],
    ['warningDark', 'warningLight', 'Teks warning di warningLight (badge warning)'],
    ['infoDark', 'infoLight', 'Teks info di infoLight (badge info)'],
    ['text', 'volt', 'Teks gelap di atas aksen kuning'],
  ];

  const contrast = pairs.map(([fgName, bgName, usage]) => {
    const fg = c[fgName];
    const bg = c[bgName];
    const ratio = Number(contrastRatio(fg, bg).toFixed(2));
    return {
      foreground: fgName,
      background: bgName,
      fgHex: fg,
      bgHex: bg,
      ratio,
      required: 4.5,
      pass: ratio >= 4.5,
      usage,
    };
  });

  // ---------- 2. Pemindaian Pressable & touchable ----------
  const files = walk(path.join(ROOT, 'src'));
  const pressables = [];
  const violations = [];

  for (const file of files) {
    const rel = path.relative(ROOT, file).replace(/\\/g, '/');
    const source = fs.readFileSync(file, 'utf8');

    for (const tagName of ['TouchableOpacity', 'TouchableHighlight', 'TouchableWithoutFeedback']) {
      if (source.includes('<' + tagName)) {
        violations.push({ file: rel, line: 0, rule: 'legacy-touchable', message: `<${tagName}> sebaiknya diganti <Pressable> dengan accessibilityRole.` });
      }
    }

    for (const tag of extractOpeningTags(source, 'Pressable')) {
      const hasRole = /\baccessibilityRole\s*=/.test(tag.text);
      const hasLabel = /\b(accessibilityLabel|aria-label)\s*=/.test(tag.text);
      const childText = tag.children.replace(/<[^>]+>/g, '').replace(/\{[^}]*\}/g, '').trim();
      const hasAccessibleChildText = childText.length > 0;
      const onlyIcons = /<Ionicons\b/.test(tag.children) && !hasAccessibleChildText;
      const record = {
        file: rel,
        line: tag.line,
        hasRole,
        hasLabel,
        selfClosing: tag.selfClosing,
        iconOnly: onlyIcons || (tag.selfClosing && !hasLabel),
      };
      pressables.push(record);
      if (!hasRole) {
        violations.push({
          file: rel,
          line: tag.line,
          rule: 'pressable-missing-role',
          message: 'Pressable tidak memiliki accessibilityRole.',
        });
      }
      if (onlyIcons && !hasLabel) {
        violations.push({
          file: rel,
          line: tag.line,
          rule: 'pressable-icon-missing-label',
          message: 'Pressable yang hanya berisi ikon tidak memiliki accessibilityLabel.',
        });
      }
      if (tag.selfClosing && !hasLabel) {
        violations.push({
          file: rel,
          line: tag.line,
          rule: 'pressable-empty-missing-label',
          message: 'Pressable tanpa children tidak memiliki accessibilityLabel.',
        });
      }
    }
  }

  const touchTargetOk = typeof touchTarget === 'number' && touchTarget >= 44;
  if (!touchTargetOk) {
    violations.push({ file: 'src/constants/theme.ts', line: 0, rule: 'touch-target', message: `touchTarget ${touchTarget} < 44.` });
  }

  const contrastFailed = contrast.filter((p) => !p.pass);
  const result = {
    generatedAt: new Date().toISOString(),
    tool: 'scripts/audit-accessibility.cjs',
    summary: {
      contrastPairs: contrast.length,
      contrastPassed: contrast.length - contrastFailed.length,
      contrastFailed: contrastFailed.length,
      pressablesScanned: pressables.length,
      pressablesWithRole: pressables.filter((p) => p.hasRole).length,
      pressablesWithLabel: pressables.filter((p) => p.hasLabel).length,
      touchTarget,
      touchTargetOk,
      violations: violations.length,
      passed: contrastFailed.length === 0 && violations.length === 0,
    },
    contrast,
    pressables,
    violations,
  };

  fs.mkdirSync(EVIDENCE, { recursive: true });
  fs.writeFileSync(path.join(EVIDENCE, OUT_NAME), JSON.stringify(result, null, 2));

  console.log('=== AUDIT AKSESIBILITAS VOLTSTORE ===');
  console.log('Kontras WCAG AA :', `${result.summary.contrastPassed}/${result.summary.contrastPairs} pasangan lulus`);
  for (const p of contrastFailed) {
    console.log(`  GAGAL ${p.ratio.toFixed(2)} < 4.5  ${p.foreground} (${p.fgHex}) on ${p.background} (${p.bgHex}) - ${p.usage}`);
  }
  console.log('Pressable        :', `${result.summary.pressablesWithRole}/${result.summary.pressablesScanned} memiliki accessibilityRole`);
  console.log('Touch target     :', touchTarget, touchTargetOk ? '(OK)' : '(GAGAL)');
  console.log('Pelanggaran      :', violations.length);
  for (const v of violations) console.log(`  - [${v.rule}] ${v.file}:${v.line} ${v.message}`);
  console.log('Bukti JSON       :', path.relative(ROOT, path.join(EVIDENCE, OUT_NAME)));

  if (CHECK && !result.summary.passed) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
