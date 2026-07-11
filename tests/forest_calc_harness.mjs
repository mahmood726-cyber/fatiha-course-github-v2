// Headless regression harness for the interactive forest-plot calculator
// embedded in e156-submission/assets/meta-analysis-methods-course.html.
//
// It extracts the ACTUAL shipped generateForest() (plus its helpers) by
// brace-matching from the HTML, runs it against a stubbed DOM with Plotly
// undefined, and asserts:
//   * k<2 / se=0 / invalid rows -> friendly error, never "NaN"
//   * valid homogeneous & heterogeneous datasets -> pooled RR / CI / I2
//     matching a DerSimonian-Laird reference (metafor-style).
//
// Exit code 0 = all pass, 1 = a check failed (consumed by pytest wrapper).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const htmlPath = path.join(here, '..', 'e156-submission', 'assets', 'meta-analysis-methods-course.html');
const src = fs.readFileSync(htmlPath, 'utf8');

function extract(sig) {
  const start = src.indexOf(sig);
  if (start < 0) throw new Error('signature not found: ' + sig);
  let i = src.indexOf('{', start), depth = 0;
  for (; i < src.length; i++) {
    if (src[i] === '{') depth++;
    else if (src[i] === '}') { depth--; if (depth === 0) return src.slice(start, i + 1); }
  }
  throw new Error('unbalanced braces for: ' + sig);
}

const bundle = [
  extract('function _escHtml('),
  extract('const tCriticalValues =') + ';',
  extract('function getTCritical('),
  extract('function generateForest('),
].join('\n');

function runForest(dataVal, modelVal) {
  const out = {
    style: {}, _html: '',
    get innerHTML() { return this._html; },
    set innerHTML(v) { this._html = v; },
  };
  const doc = {
    getElementById(id) {
      if (id === 'forest-data') return { value: dataVal };
      if (id === 'forest-model') return { value: modelVal };
      if (id === 'forest-output') return out;
      return null;
    },
  };
  const factory = new Function('document', 'Plotly', 'awardPoints', 'trackToolUse',
    bundle + '\nreturn generateForest;');
  const gf = factory(doc, undefined, () => {}, () => {});
  gf();
  return out._html;
}

function statMap(html) {
  const re = /<div class="stat-value">([^<]*)<\/div>\s*<div class="stat-label">([^<]*)<\/div>/g;
  const m = {};
  let g;
  while ((g = re.exec(html)) !== null) m[g[2].trim()] = g[1].trim();
  return m;
}

let failures = 0;
function check(name, cond, detail) {
  if (cond) { console.log('PASS ' + name); }
  else { console.log('FAIL ' + name + ' :: ' + detail); failures++; }
}

// --- F3: degenerate inputs must not emit NaN ---
const k1 = runForest('A,0.8,0.6,1.0', 'random');
check('k=1 no NaN', !/NaN/.test(k1), k1.slice(0, 200));
check('k=1 friendly error', /at least 2 valid/.test(k1), k1.slice(0, 200));

const se0 = runForest('A,0.8,0.8,0.8\nB,0.9,0.9,0.9', 'random');
check('se=0 no NaN', !/NaN/.test(se0), se0.slice(0, 200));
check('se=0 friendly error', /at least 2 valid/.test(se0), se0.slice(0, 200));

const mixed = runForest('A,0.8,0.6,1.0\nB,0.8,0.8,0.8', 'random');
check('mixed (1 valid) no NaN', !/NaN/.test(mixed), mixed.slice(0, 200));

// --- F2: valid homogeneous dataset vs DL reference ---
const homo = runForest('A,0.8,0.6,1.0\nB,0.7,0.5,0.9\nC,0.85,0.7,1.05', 'random');
const hm = statMap(homo);
check('homo no NaN', !/NaN/.test(homo), homo.slice(0, 300));
check('homo pooled RR=0.80', hm['Pooled RR'] === '0.80', 'got ' + hm['Pooled RR']);
check('homo 95% CI=0.69-0.92', hm['95% CI'] === '0.69-0.92', 'got ' + hm['95% CI']);
check('homo I2=0.0%', hm['I² heterogeneity'] === '0.0%', 'got ' + hm['I² heterogeneity']);

// --- F2: valid heterogeneous dataset vs DL reference ---
const het = runForest('A,0.5,0.4,0.62\nB,1.2,1.0,1.44\nC,0.9,0.75,1.08', 'random');
const htm = statMap(het);
check('het no NaN', !/NaN/.test(het), het.slice(0, 300));
check('het pooled RR=0.82', htm['Pooled RR'] === '0.82', 'got ' + htm['Pooled RR']);
check('het I2=94.5%', htm['I² heterogeneity'] === '94.5%', 'got ' + htm['I² heterogeneity']);

// --- F4: prediction-interval df convention is t_{k-1} (Cochrane v6.5) ---
check('PI df uses studies.length - 1',
  /const piDF = Math\.max\(1, studies\.length - 1\)/.test(src),
  'piDF line not found / not k-1');
check('PI df does NOT use k-2',
  !/const piDF = Math\.max\(1, studies\.length - 2\)/.test(src),
  'stale t_{k-2} piDF still present');

if (failures) { console.log('\n' + failures + ' check(s) FAILED'); process.exit(1); }
console.log('\nAll forest-calculator checks passed');
