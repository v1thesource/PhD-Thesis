/**
 * Centralized Data Loader, Parsers (All 31 .dat files), Kröger-Vink Formatter & CSV Exporter
 */

export const isotopeData = [
  { mass: '130', yield: 1.61, halfLife: 'Stable', lambda: 0 },
  { mass: '131', yield: 2.80, halfLife: '8.02 days', lambda: 1.0e-6 },
  { mass: '132', yield: 4.31, halfLife: '2.29 hours', lambda: 8.41e-5 },
  { mass: '133', yield: 6.70, halfLife: '20.8 hours', lambda: 9.26e-6 },
  { mass: '134', yield: 7.84, halfLife: '52.5 mins', lambda: 2.20e-4 },
  { mass: '135', yield: 6.54, halfLife: '6.57 hours', lambda: 2.93e-5 },
  { mass: '136', yield: 3.10, halfLife: '83 seconds', lambda: 8.35e-3 },
  { mass: '137', yield: 0.16, halfLife: '24 seconds', lambda: 2.89e-2 },
  { mass: '138', yield: 0.01, halfLife: '6.5 seconds', lambda: 1.07e-1 }
];

const defectColors = {
  'electrons': '#10b981',
  'holes': '#ef4444',
  'VO{2}': '#38bdf8',
  'Oi{-2}': '#f59e0b',
  'Oi{-1}': '#fbbf24',
  'Oi{0}': '#fef08a',
  'VM{-4}': '#ec4899',
  'VM{-3}': '#f472b6',
  'VM{-2}': '#fbcfe8',
  'Mi{4}': '#8b5cf6',
  'Mi{3}': '#a78bfa',
  'Mi{2}': '#c4b5fd'
};

export function getSeriesColor(name) {
  if (defectColors[name]) return defectColors[name];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const h = Math.abs(hash % 360);
  const color = `hsl(${h}, 80%, 60%)`;
  defectColors[name] = color;
  return color;
}

export const KrogerVinkFormatter = (function () {
  const symbolMap = {
    'electrons': { latex: 'e^-', unicode: 'e′', html: 'e<sup>−</sup>', name: 'Conduction Electron' },
    'holes': { latex: 'h^\\bullet', unicode: 'h•', html: 'h<sup>•</sup>', name: 'Valence Hole' },
    'e{-1}': { latex: 'e^-', unicode: 'e′', html: 'e<sup>−</sup>', name: 'Electron' },
    'h{1}': { latex: 'h^\\bullet', unicode: 'h•', html: 'h<sup>•</sup>', name: 'Hole' },
    'mew_e': { latex: '\\mu_e', unicode: 'μe', html: 'μ<sub>e</sub>', name: 'Fermi Level' },
    'pO2': { latex: 'p_{\\text{O}_2}', unicode: 'pO₂', html: 'p<sub>O₂</sub>', name: 'Oxygen Partial Pressure' },
    'Stoich': { latex: '\\delta', unicode: 'δ', html: 'δ', name: 'Stoichiometric Deviation' },

    'VO{2}': { latex: 'V_{\\text{O}}^{\\bullet\\bullet}', unicode: 'V_O••', html: 'V<sub>O</sub><sup>••</sup>', name: 'Oxygen Vacancy (+2)' },
    'VO{1}': { latex: 'V_{\\text{O}}^{\\bullet}', unicode: 'V_O•', html: 'V<sub>O</sub><sup>•</sup>', name: 'Oxygen Vacancy (+1)' },
    'VO{0}': { latex: 'V_{\\text{O}}^{\\times}', unicode: 'V_O×', html: 'V<sub>O</sub><sup>×</sup>', name: 'Neutral Oxygen Vacancy' },

    'VM{-4}': { latex: "V_{\\text{Zr}}''''", unicode: 'V_Zr′′′′', html: 'V<sub>Zr</sub><sup>′′′′</sup>', name: 'Zr Vacancy (-4)' },
    'VM{-3}': { latex: "V_{\\text{Zr}}'''", unicode: 'V_Zr′′′', html: 'V<sub>Zr</sub><sup>′′′</sup>', name: 'Zr Vacancy (-3)' },
    'VM{-2}': { latex: "V_{\\text{Zr}}''", unicode: 'V_Zr′′', html: 'V<sub>Zr</sub><sup>′′</sup>', name: 'Zr Vacancy (-2)' },
    'VM{-1}': { latex: "V_{\\text{Zr}}'", unicode: 'V_Zr′', html: 'V<sub>Zr</sub><sup>′</sup>', name: 'Zr Vacancy (-1)' },
    'VM{0}': { latex: 'V_{\\text{Zr}}^{\\times}', unicode: 'V_Zr×', html: 'V<sub>Zr</sub><sup>×</sup>', name: 'Neutral Zr Vacancy' },

    'Oi{-2}': { latex: "\\text{O}_i''", unicode: 'O_i″', html: 'O<sub>i</sub><sup>′′</sup>', name: 'Oxygen Interstitial (-2)' },
    'Oi{-1}': { latex: "\\text{O}_i'", unicode: 'O_i′', html: 'O<sub>i</sub><sup>′</sup>', name: 'Oxygen Interstitial (-1)' },
    'Oi{0}': { latex: '\\text{O}_i^\\times', unicode: 'O_i×', html: 'O<sub>i</sub><sup>×</sup>', name: 'Neutral Oxygen Interstitial' },
    'Mi{4}': { latex: '\\text{Zr}_i^{\\bullet\\bullet\\bullet\\bullet}', unicode: 'Zr_i••••', html: 'Zr<sub>i</sub><sup>••••</sup>', name: 'Zr Interstitial (+4)' },
    'Mi{3}': { latex: '\\text{Zr}_i^{\\bullet\\bullet\\bullet}', unicode: 'Zr_i•••', html: 'Zr<sub>i</sub><sup>•••</sup>', name: 'Zr Interstitial (+3)' },
    'Mi{2}': { latex: '\\text{Zr}_i^{\\bullet\\bullet}', unicode: 'Zr_i••', html: 'Zr<sub>i</sub><sup>••</sup>', name: 'Zr Interstitial (+2)' },
    'Mi{1}': { latex: '\\text{Zr}_i^\\bullet', unicode: 'Zr_i•', html: 'Zr<sub>i</sub><sup>•</sup>', name: 'Zr Interstitial (+1)' },
    'Mi{0}': { latex: '\\text{Zr}_i^\\times', unicode: 'Zr_i×', html: 'Zr<sub>i</sub><sup>×</sup>', name: 'Neutral Zr Interstitial' },

    'Ii{1}': { latex: '\\text{I}_i^\\bullet', unicode: 'I_i•', html: 'I<sub>i</sub><sup>•</sup>', name: 'Iodine Interstitial (+1)' },
    'Ii{0}': { latex: '\\text{I}_i^\\times', unicode: 'I_i×', html: 'I<sub>i</sub><sup>×</sup>', name: 'Neutral Iodine Interstitial' },
    'Ii{-1}': { latex: "\\text{I}_i'", unicode: 'I_i′', html: 'I<sub>i</sub><sup>′</sup>', name: 'Iodide Interstitial (-1)' },
    'IsubO{1}': { latex: '\\text{I}_{\\text{O}}^\\bullet', unicode: 'I_O•', html: 'I<sub>O</sub><sup>•</sup>', name: 'Iodine on Oxygen (+1)' },
    'IsubO{2}': { latex: '\\text{I}_{\\text{O}}^{\\bullet\\bullet}', unicode: 'I_O••', html: 'I<sub>O</sub><sup>••</sup>', name: 'Iodine on Oxygen (+2)' },
    'IsubO{3}': { latex: '\\text{I}_{\\text{O}}^{\\bullet\\bullet\\bullet}', unicode: 'I_O•••', html: 'I<sub>O</sub><sup>•••</sup>', name: 'Iodine on Oxygen (+3)' },
    'IsubZr{-3}': { latex: "\\text{I}_{\\text{Zr}}'''", unicode: 'I_Zr′′′', html: 'I<sub>Zr</sub><sup>′′′</sup>', name: 'Iodine on Zr (-3)' },
    'IsubZr{-4}': { latex: "\\text{I}_{\\text{Zr}}''''", unicode: 'I_Zr′′′′', html: 'I<sub>Zr</sub><sup>′′′′</sup>', name: 'Iodine on Zr (-4)' },
    'IsubZr{-5}': { latex: "\\text{I}_{\\text{Zr}}'''''", unicode: 'I_Zr′′′′′', html: 'I<sub>Zr</sub><sup>′′′′′</sup>', name: 'Iodine on Zr (-5)' },

    'Tei{1}': { latex: '\\text{Te}_i^\\bullet', unicode: 'Te_i•', html: 'Te<sub>i</sub><sup>•</sup>', name: 'Tellurium Interstitial (+1)' },
    'Tei{0}': { latex: '\\text{Te}_i^\\times', unicode: 'Te_i×', html: 'Te<sub>i</sub><sup>×</sup>', name: 'Neutral Tellurium Interstitial' },
    'Tei{-1}': { latex: "\\text{Te}_i'", unicode: 'Te_i′', html: 'Te<sub>i</sub><sup>′</sup>', name: 'Tellurium Interstitial (-1)' },
    'TesubO{1}': { latex: '\\text{Te}_{\\text{O}}^\\bullet', unicode: 'Te_O•', html: 'Te<sub>O</sub><sup>•</sup>', name: 'Tellurium on Oxygen (+1)' },
    'TesubO{2}': { latex: '\\text{Te}_{\\text{O}}^{\\bullet\\bullet}', unicode: 'Te_O••', html: 'Te<sub>O</sub><sup>••</sup>', name: 'Tellurium on Oxygen (+2)' },
    'TesubO{3}': { latex: '\\text{Te}_{\\text{O}}^{\\bullet\\bullet\\bullet}', unicode: 'Te_O•••', html: 'Te<sub>O</sub><sup>•••</sup>', name: 'Tellurium on Oxygen (+3)' },
    'TesubZr{-3}': { latex: "\\text{Te}_{\\text{Zr}}'''", unicode: 'Te_Zr′′′', html: 'Te<sub>Zr</sub><sup>′′′</sup>', name: 'Tellurium on Zr (-3)' },
    'TesubZr{-4}': { latex: "\\text{Te}_{\\text{Zr}}''''", unicode: 'Te_Zr′′′′', html: 'Te<sub>Zr</sub><sup>′′′′</sup>', name: 'Tellurium on Zr (-4)' },
    'TesubZr{-5}': { latex: "\\text{Te}_{\\text{Zr}}'''''", unicode: 'Te_Zr′′′′′', html: 'Te<sub>Zr</sub><sup>′′′′′</sup>', name: 'Tellurium on Zr (-5)' },

    'Xei{1}': { latex: '\\text{Xe}_i^\\bullet', unicode: 'Xe_i•', html: 'Xe<sub>i</sub><sup>•</sup>', name: 'Xenon Interstitial (+1)' },
    'Xei{0}': { latex: '\\text{Xe}_i^\\times', unicode: 'Xe_i×', html: 'Xe<sub>i</sub><sup>×</sup>', name: 'Neutral Xenon Interstitial' },
    'Xei{-1}': { latex: "\\text{Xe}_i'", unicode: 'Xe_i′', html: 'Xe<sub>i</sub><sup>′</sup>', name: 'Xenon Interstitial (-1)' },
    'XesubO{1}': { latex: '\\text{Xe}_{\\text{O}}^\\bullet', unicode: 'Xe_O•', html: 'Xe<sub>O</sub><sup>•</sup>', name: 'Xenon on Oxygen (+1)' },
    'XesubO{2}': { latex: '\\text{Xe}_{\\text{O}}^{\\bullet\\bullet}', unicode: 'Xe_O••', html: 'Xe<sub>O</sub><sup>••</sup>', name: 'Xenon on Oxygen (+2)' },
    'XesubO{3}': { latex: '\\text{Xe}_{\\text{O}}^{\\bullet\\bullet\\bullet}', unicode: 'Xe_O•••', html: 'Xe<sub>O</sub><sup>•••</sup>', name: 'Xenon on Oxygen (+3)' },
    'XesubZr{-3}': { latex: "\\text{Xe}_{\\text{Zr}}'''", unicode: 'Xe_Zr′′′', html: 'Xe<sub>Zr</sub><sup>′′′</sup>', name: 'Xenon on Zr (-3)' },
    'XesubZr{-4}': { latex: "\\text{Xe}_{\\text{Zr}}''''", unicode: 'Xe_Zr′′′′', html: 'Xe<sub>Zr</sub><sup>′′′′</sup>', name: 'Xenon on Zr (-4)' },
    'XesubZr{-5}': { latex: "\\text{Xe}_{\\text{Zr}}'''''", unicode: 'Xe_Zr′′′′′', html: 'Xe<sub>Zr</sub><sup>′′′′′</sup>', name: 'Xenon on Zr (-5)' },

    'Csi{1}': { latex: '\\text{Cs}_i^\\bullet', unicode: 'Cs_i•', html: 'Cs<sub>i</sub><sup>•</sup>', name: 'Cesium Interstitial (+1)' },
    'Csi{0}': { latex: '\\text{Cs}_i^\\times', unicode: 'Cs_i×', html: 'Cs<sub>i</sub><sup>×</sup>', name: 'Neutral Cesium Interstitial' },
    'Csi{-1}': { latex: "\\text{Cs}_i'", unicode: 'Cs_i′', html: 'Cs<sub>i</sub><sup>′</sup>', name: 'Cesium Interstitial (-1)' },
    'CssubO{1}': { latex: '\\text{Cs}_{\\text{O}}^\\bullet', unicode: 'Cs_O•', html: 'Cs<sub>O</sub><sup>•</sup>', name: 'Cesium on Oxygen (+1)' },
    'CssubO{2}': { latex: '\\text{Cs}_{\\text{O}}^{\\bullet\\bullet}', unicode: 'Cs_O••', html: 'Cs<sub>O</sub><sup>••</sup>', name: 'Cesium on Oxygen (+2)' },
    'CssubO{3}': { latex: '\\text{Cs}_{\\text{O}}^{\\bullet\\bullet\\bullet}', unicode: 'Cs_O•••', html: 'Cs<sub>O</sub><sup>•••</sup>', name: 'Cesium on Oxygen (+3)' },
    'CssubZr{-3}': { latex: "\\text{Cs}_{\\text{Zr}}'''", unicode: 'Cs_Zr′′′', html: 'Cs<sub>Zr</sub><sup>′′′</sup>', name: 'Cesium on Zr (-3)' },
    'CssubZr{-4}': { latex: "\\text{Cs}_{\\text{Zr}}''''", unicode: 'Cs_Zr′′′′', html: 'Cs<sub>Zr</sub><sup>′′′′</sup>', name: 'Cesium on Zr (-4)' },
    'CssubZr{-5}': { latex: "\\text{Cs}_{\\text{Zr}}'''''", unicode: 'Cs_Zr′′′′′', html: 'Cs<sub>Zr</sub><sup>′′′′′</sup>', name: 'Cesium on Zr (-5)' }
  };

  function formatCharge(q, mode) {
    if (q === 0) return mode === 'latex' ? '^{\\times}' : (mode === 'unicode' ? '×' : '<sup>×</sup>');
    if (q > 0) {
      if (mode === 'latex') return `^{${'\\bullet'.repeat(q)}}`;
      if (mode === 'unicode') return '•'.repeat(q);
      return `<sup>${'•'.repeat(q)}</sup>`;
    }
    const count = Math.abs(q);
    if (mode === 'latex') return "'".repeat(count);
    if (mode === 'unicode') return '′'.repeat(count);
    return `<sup>${'′'.repeat(count)}</sup>`;
  }

  function parseGeneric(raw) {
    if (!raw || typeof raw !== 'string') return { latex: '', unicode: '', html: '', name: '' };
    if (symbolMap[raw]) return symbolMap[raw];

    const subM = raw.match(/^([A-Z][a-z]*)sub([A-Z][a-z]*)\{(-?\d+)\}$/);
    if (subM) {
      const def = subM[1];
      const site = subM[2];
      const q = parseInt(subM[3], 10);
      const siteLatex = (site === 'Zr' || site === 'O') ? `\\text{${site}}` : site;
      return {
        latex: `\\text{${def}}_{${siteLatex}}${formatCharge(q, 'latex')}`,
        unicode: `${def}_${site}${formatCharge(q, 'unicode')}`,
        html: `${def}<sub>${site}</sub>${formatCharge(q, 'html')}`,
        name: `${def} on ${site} site (${q})`
      };
    }

    const intM = raw.match(/^([A-Z][a-z]*)i\{(-?\d+)\}$/);
    if (intM) {
      const def = intM[1];
      const q = parseInt(intM[2], 10);
      return {
        latex: `\\text{${def}}_i${formatCharge(q, 'latex')}`,
        unicode: `${def}_i${formatCharge(q, 'unicode')}`,
        html: `${def}<sub>i</sub>${formatCharge(q, 'html')}`,
        name: `${def} interstitial (${q})`
      };
    }

    const vacM = raw.match(/^V([A-Z][a-z]*)\{(-?\d+)\}$/);
    if (vacM) {
      const site = vacM[1] === 'M' ? 'Zr' : vacM[1];
      const q = parseInt(vacM[2], 10);
      return {
        latex: `V_{\\text{${site}}}${formatCharge(q, 'latex')}`,
        unicode: `V_${site}${formatCharge(q, 'unicode')}`,
        html: `V<sub>${site}</sub>${formatCharge(q, 'html')}`,
        name: `${site} vacancy (${q})`
      };
    }

    return { latex: raw, unicode: raw, html: raw, name: raw };
  }

  return {
    format: function (key, format = 'latex') {
      if (!key) return '';
      const entry = parseGeneric(key);
      return entry[format] || entry.latex || key;
    },
    getName: function (key) {
      if (!key) return '';
      const entry = parseGeneric(key);
      return entry.name || key;
    },
    symbols: symbolMap
  };
})();

export function formatKrogerVink(key) {
  if (!key) return '';
  return KrogerVinkFormatter.format(key, 'latex');
}

const textCache = new Map();

export async function fetchText(path) {
  if (textCache.has(path)) return textCache.get(path);
  const res = await fetch(path);
  if (!res.ok) throw new Error(`Could not fetch ${path}`);
  const text = await res.text();
  textCache.set(path, text);
  return text;
}

function parseWhitespaceTable(rawText) {
  const lines = rawText.trim().split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length === 0) return { headers: [], rows: [] };
  const headers = lines[0].trim().split(/\s+/);
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const parts = lines[i].trim().split(/\s+/);
    if (parts.length > 0) rows.push(parts);
  }
  return { headers, rows };
}

const dataCache = {};

export async function loadHelmholtzData() {
  if (dataCache.helmholtz) return dataCache.helmholtz;
  const text = await fetchText('dat/helmholtz.dat');
  const { rows } = parseWhitespaceTable(text);
  dataCache.helmholtz = rows.map((parts) => {
    const T = parseFloat(parts[0]);
    const m = parseFloat(parts[1]);
    const c = parseFloat(parts[2]);
    const t = parseFloat(parts[3]);
    return {
      T,
      mono: m,
      cubic: c,
      tet: t,
      deltaTM: parseFloat((t - m).toFixed(4)),
      deltaCT: parseFloat((c - t).toFixed(4))
    };
  });
  return dataCache.helmholtz;
}

export async function loadConvEcutData() {
  if (dataCache.convEcut) return dataCache.convEcut;
  const text = await fetchText('dat/convergence.dat');
  const { rows } = parseWhitespaceTable(text);
  dataCache.convEcut = rows.map((parts) => ({
    ecut: parseFloat(parts[0]),
    mono: parseFloat(parts[1]),
    tet: parseFloat(parts[2]),
    cubic: parseFloat(parts[3])
  }));
  return dataCache.convEcut;
}

export async function loadConvKptData() {
  if (dataCache.convKpt) return dataCache.convKpt;
  const text = await fetchText('dat/kpoint_convergence.dat');
  const { rows } = parseWhitespaceTable(text);
  dataCache.convKpt = rows.map((parts) => ({
    kpt: parseFloat(parts[0]),
    mono: parseFloat(parts[1]),
    tet: parseFloat(parts[2]),
    cubic: parseFloat(parts[3])
  }));
  return dataCache.convKpt;
}

export async function loadPlusUData() {
  if (dataCache.plusU) return dataCache.plusU;
  const [monoTxt, tetTxt, cubicTxt] = await Promise.all([
    fetchText('dat/plus_u_mono.dat'),
    fetchText('dat/plus_u_tet.dat'),
    fetchText('dat/plus_u_cubic.dat')
  ]);
  const mapRows = (txt) => parseWhitespaceTable(txt).rows.map((p) => ({
    u: parseFloat(p[0]),
    a: parseFloat(p[1]),
    b: parseFloat(p[2]),
    c: parseFloat(p[3]),
    alpha: parseFloat(p[4]),
    beta: parseFloat(p[5]),
    gamma: parseFloat(p[6]),
    bandgap: parseFloat(p[7])
  }));
  dataCache.plusU = {
    monoclinic: mapRows(monoTxt),
    tetragonal: mapRows(tetTxt),
    cubic: mapRows(cubicTxt)
  };
  return dataCache.plusU;
}

function dedupeXYPoints(points) {
  const seen = new Set();
  const out = [];
  for (const pt of points) {
    if (!Number.isFinite(pt.x) || !Number.isFinite(pt.y)) continue;
    const key = `${pt.x.toFixed(6)}|${pt.y.toFixed(6)}`;
    if (!seen.has(key)) {
      seen.add(key);
      out.push(pt);
    }
  }
  return out;
}

export async function loadVacanciesData() {
  if (dataCache.vacancies) return dataCache.vacancies;
  const text = await fetchText('dat/vacancies.dat');
  const { headers, rows } = parseWhitespaceTable(text);
  const colIdx = {};
  headers.forEach((h, i) => { colIdx[h] = i; });
  const extractPair = (xKey, yKey) => dedupeXYPoints(rows.map((r) => ({
    x: parseFloat(r[colIdx[xKey]]),
    y: parseFloat(r[colIdx[yKey]])
  })));
  dataCache.vacancies = {
    monoZr: extractPair('ZRmono1', 'ZRmono2'),
    monoO3: extractPair('O3mono1', 'O3mono2'),
    monoO4: extractPair('O4mono1', 'O4mono2'),
    tetZr: extractPair('ZRtet1', 'ZRtet2'),
    tetO: extractPair('Otet1', 'Otet2'),
    cubicZr: extractPair('ZRcubic1', 'ZRcubic2'),
    cubicO: extractPair('Ocubic1', 'Ocubic2')
  };
  return dataCache.vacancies;
}

export async function loadInterstitialsData() {
  if (dataCache.interstitials) return dataCache.interstitials;
  const [monoTxt, tcTxt] = await Promise.all([
    fetchText('dat/monointer.dat'),
    fetchText('dat/tetcubicinter.dat')
  ]);
  const monoTbl = parseWhitespaceTable(monoTxt);
  const tcTbl = parseWhitespaceTable(tcTxt);
  const pairFrom = (tbl, xKey, yKey) => {
    const xi = tbl.headers.indexOf(xKey);
    const yi = tbl.headers.indexOf(yKey);
    return dedupeXYPoints(tbl.rows.map((r) => ({
      x: parseFloat(r[xi]),
      y: parseFloat(r[yi])
    })));
  };
  dataCache.interstitials = {
    mono2a: pairFrom(monoTbl, '2a1', '2a2'),
    mono2b: pairFrom(monoTbl, '2b1', '2b2'),
    mono2c: pairFrom(monoTbl, '2c1', '2c2'),
    mono2d: pairFrom(monoTbl, '2d1', '2d2'),
    tet2b: pairFrom(tcTbl, '2atet1', '2atet2'),
    tet8e: pairFrom(tcTbl, '8etet1', '8etet2'),
    cubic24d: pairFrom(tcTbl, '24cubic1', '24cubic2'),
    cubic4b: pairFrom(tcTbl, '4bmcubic1', '4bmcubic2')
  };
  return dataCache.interstitials;
}

export async function loadXcAndOtfData() {
  if (dataCache.xcOtf) return dataCache.xcOtf;
  const [xcTxt, otfTxt] = await Promise.all([
    fetchText('dat/xc_test.dat'),
    fetchText('dat/otf_pp_test.dat')
  ]);
  const xc = parseWhitespaceTable(xcTxt).rows.map((p) => ({
    functional: p[0],
    mono: parseFloat(p[1]),
    tet: parseFloat(p[2]),
    cubic: parseFloat(p[3])
  }));
  const otf = parseWhitespaceTable(otfTxt).rows.map((p) => ({
    pair: parseInt(p[0], 10),
    deltaMeV: parseFloat(p[1])
  }));
  dataCache.xcOtf = { xc, otf };
  return dataCache.xcOtf;
}

export async function loadPseudopotentialData(element) {
  const key = element === 'zr' ? 'zr_pp' : 'o_pp';
  if (dataCache[key]) return dataCache[key];
  const text = await fetchText(`dat/${key}.dat`);
  const { headers, rows } = parseWhitespaceTable(text);
  // Keep denser sampling near the core (r < 1.2 Bohr) and smooth uniform sampling beyond
  const sampled = [];
  for (let i = 0; i < rows.length; i++) {
    const r = parseFloat(rows[i][0]);
    const stride = r < 1.2 ? 6 : 10;
    if (i === 0 || i === rows.length - 1 || i % stride === 0) {
      const obj = {};
      for (let c = 0; c < headers.length; c++) {
        obj[headers[c]] = parseFloat(rows[i][c]);
      }
      sampled.push(obj);
    }
  }
  dataCache[key] = { headers, points: sampled, totalRawRows: rows.length };
  return dataCache[key];
}

export async function loadZrOBondDistances() {
  if (dataCache.zrOBond) return dataCache.zrOBond;
  const text = await fetchText('dat/zr_o_bond_distances.dat');
  const { rows } = parseWhitespaceTable(text);
  dataCache.zrOBond = rows
    .filter((parts) => parts.length >= 6)
    .map((parts) => ({
      dist: parseFloat(parts[0]),
      monoclinic: parseFloat(parts[1]),
      tetragonal: parseFloat(parts[3]),
      cubic: parseFloat(parts[5])
    }));
  return dataCache.zrOBond;
}

export function exportTableCSV(filename, headers, rows) {
  const escapeCsv = (val) => {
    const str = String(val ?? '');
    return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };
  const csvLines = [headers.map(escapeCsv).join(',')];
  rows.forEach((r) => csvLines.push(r.map(escapeCsv).join(',')));
  const blob = new Blob([csvLines.join('\n') + '\n'], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export const DataLoader = {
  formatKrogerVink: function (key) {
    if (!key) return '';
    return '$' + formatKrogerVink(key) + '$';
  },
  loadHelmholtzData,
  loadConvEcutData,
  loadConvKptData,
  loadPlusUData,
  loadVacanciesData,
  loadInterstitialsData,
  loadXcAndOtfData,
  loadPseudopotentialData,
  loadZrOBondDistances
};
