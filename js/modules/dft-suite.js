/**
 * Helmholtz Free Energy, DFT Convergence & Extended Thesis Datasets Suite
 * Covers all 9 modes:
 * - helmholtz-curves, helmholtz-delta, conv-ecut, conv-kpoint (original 4)
 * - plus-u, vacancies-fermi, interstitials-fermi, xc-otf, pseudopotentials (new 5)
 */

import { state, syncHashFromState } from './state.js';
import { renderLatex } from './latex.js';
import { getChartThemeColors } from './theme.js';
import {
  loadHelmholtzData,
  loadConvEcutData,
  loadConvKptData,
  loadPlusUData,
  loadVacanciesData,
  loadInterstitialsData,
  loadXcAndOtfData,
  loadPseudopotentialData,
  exportTableCSV
} from './data-loader.js';
import { safeDestroyChart } from './brouwer.js';

let dftChartInstance = null;
let dftRenderSequenceId = 0;

// Sub-mode states for the 5 newly integrated datasets
let plusUSubmode = 'bandgap';          // 'bandgap' | 'mono-lattice' | 'tet-cubic'
let vacancySubmode = 'mono';           // 'mono' | 'tet' | 'cubic' | 'all'
let interstitialSubmode = 'mono';      // 'mono' | 'tet-cubic'
let xcOtfSubmode = 'xc';               // 'xc' | 'otf'
let ppChannel = 'O_p';                 // 'O_s' | 'O_p' | 'Zr_s' | 'Zr_p' | 'Zr_d'

export function destroyDftChart() {
  dftRenderSequenceId++;
  safeDestroyChart('dftScienceChart', dftChartInstance);
  dftChartInstance = null;
}

export function bumpDftSequence() {
  dftRenderSequenceId++;
}

export async function initHelmholtzSuite() {
  await loadHelmholtzData();
  await renderDftChart();
}

export async function setDftVisualizerMode(mode) {
  state.dftVisualizerMode = mode;
  document.querySelectorAll('.dft-mode-btn').forEach((btn) => {
    btn.className = 'dft-mode-btn w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-slate-400 hover:bg-slate-800';
  });
  const activeBtn = document.getElementById(`btn-dft-mode-${mode}`);
  if (activeBtn) {
    activeBtn.className = 'dft-mode-btn w-full text-left px-3 py-2 rounded-lg text-xs font-semibold bg-zirconia-500 text-white shadow';
  }
  if (state.activeTab === 'brouwer' && state.activeBrouwerSubtab === 'helmholtz') {
    syncHashFromState();
  }
  await renderDftChart();
}

export function setDftSubmode(category, val) {
  if (category === 'plus-u') plusUSubmode = val;
  else if (category === 'vacancies') vacancySubmode = val;
  else if (category === 'interstitials') interstitialSubmode = val;
  else if (category === 'xc-otf') xcOtfSubmode = val;
  else if (category === 'pp') ppChannel = val;
  renderDftChart();
}

function renderDftSubcontrols(mode) {
  const host = document.getElementById('dft-subcontrols');
  if (!host) return;

  const makeBtn = (cat, val, activeVal, label) => {
    const active = val === activeVal;
    const cls = active
      ? 'px-3 py-1 rounded-md text-xs font-semibold bg-zirconia-600 text-white shadow-sm transition'
      : 'px-3 py-1 rounded-md text-xs font-semibold bg-slate-800 text-slate-300 hover:text-white transition';
    return `<button type="button" onclick="setDftSubmode('${cat}','${val}')" class="${cls}">${label}</button>`;
  };

  let html = '';
  if (mode === 'plus-u') {
    html = [
      makeBtn('plus-u', 'bandgap', plusUSubmode, 'Band Gap E_g(U)'),
      makeBtn('plus-u', 'mono-lattice', plusUSubmode, 'Monoclinic Collapse (β → 90°)'),
      makeBtn('plus-u', 'tet-cubic', plusUSubmode, 'Tetragonal & Cubic Parameters')
    ].join('');
  } else if (mode === 'vacancies-fermi') {
    html = [
      makeBtn('vacancies', 'mono', vacancySubmode, 'Monoclinic (O_III vs O_IV)'),
      makeBtn('vacancies', 'tet', vacancySubmode, 'Tetragonal'),
      makeBtn('vacancies', 'cubic', vacancySubmode, 'Cubic Fluorite'),
      makeBtn('vacancies', 'all', vacancySubmode, 'Compare All Phases')
    ].join('');
  } else if (mode === 'interstitials-fermi') {
    html = [
      makeBtn('interstitials', 'mono', interstitialSubmode, 'Monoclinic (2a / 2b / 2c / 2d)'),
      makeBtn('interstitials', 'tet-cubic', interstitialSubmode, 'Tetragonal (2b, 8e) & Cubic (24d, 4b)')
    ].join('');
  } else if (mode === 'xc-otf') {
    html = [
      makeBtn('xc-otf', 'xc', xcOtfSubmode, 'XC Functionals (6 GGA/LDA)'),
      makeBtn('xc-otf', 'otf', xcOtfSubmode, 'OTF Pseudopotential Seed Variance')
    ].join('');
  } else if (mode === 'pseudopotentials') {
    html = [
      makeBtn('pp', 'O_s', ppChannel, 'O 2s'),
      makeBtn('pp', 'O_p', ppChannel, 'O 2p'),
      makeBtn('pp', 'Zr_s', ppChannel, 'Zr 5s'),
      makeBtn('pp', 'Zr_p', ppChannel, 'Zr 4p'),
      makeBtn('pp', 'Zr_d', ppChannel, 'Zr 4d')
    ].join('');
  }

  if (html) {
    host.innerHTML = html;
    host.classList.remove('hidden');
    host.classList.add('flex');
  } else {
    host.innerHTML = '';
    host.classList.add('hidden');
    host.classList.remove('flex');
  }
}

function updateDftContextCards(mode) {
  const c1Title = document.getElementById('dft-card-1-title');
  const c1Body = document.getElementById('dft-card-1-body');
  const c2Title = document.getElementById('dft-card-2-title');
  const c2Body = document.getElementById('dft-card-2-body');
  const badgeEl = document.getElementById('dft-range-badge');
  if (!c1Title || !c1Body || !c2Title || !c2Body) return;

  const cards = {
    'helmholtz-curves': {
      badge: '10 K – 2800 K',
      t1: '$390\\text{ K}$ Transition Underestimation',
      b1: 'Constant-volume harmonic DFT predicts $m \\to t$ crossover at $390\\text{ K}$ ($117\\ ^\\circ\\text{C}$), underestimating the experimental $1453\\text{ K}$ ($1180\\ ^\\circ\\text{C}$) transition by $\\approx 1100\\text{ K}$. Clamping cell volumes at $0\\text{ K}$ prevents thermal expansion ($35.96\\text{ \\AA}^3/\\text{fu}$) and softening of acoustic modes.',
      t2: 'Tetragonal Shear Softening ($C_{44}$)',
      b2: 'Tetragonal shear constant $C_{44} = 9.38\\text{ GPa}$ is $8\\times$ smaller than monoclinic ($76.35\\text{ GPa}$). Softer acoustic shear branches produce higher vibrational entropy $S_v(T)$, causing the $-T S_v$ free energy term to dip steeply and stabilize tetragonal above $390\\text{ K}$.'
    },
    'helmholtz-delta': {
      badge: '10 K – 2800 K',
      t1: '$390\\text{ K}$ Harmonic Crossover',
      b1: 'Free energy difference $\\Delta A_{t-m}$ crosses zero at $390\\text{ K}$ under the harmonic approximation, well below the experimental $1453\\text{ K}$ transition due to fixed $0\\text{ K}$ lattice constants.',
      t2: 'Cubic Stabilization Regime',
      b2: 'Higher-symmetry fluorite cubic $\\Delta A_{c-t}$ closes only at elevated temperatures where vibrational entropy offsets the $0\\text{ K}$ electronic energy penalty.'
    },
    'conv-ecut': {
      badge: '300 – 750 eV',
      t1: 'Plane-Wave Convergence ($600\\text{ eV}$)',
      b1: 'Total energy error drops exponentially as kinetic cutoff $E_{\\text{cut}}$ increases, meeting the $< 0.01\\text{ eV/atom}$ ($\\log_{10} = -2.0$) benchmark smoothly at $E_{\\text{cut}} = 600\\text{ eV}$.',
      t2: 'Uniform Convergence Across Polymorphs',
      b2: 'Monoclinic, tetragonal, and cubic cells share identical OTF ultrasoft pseudopotentials so basis-set errors cancel cleanly when computing defect formation energies.'
    },
    'conv-kpoint': {
      badge: '0.02 – 0.20 Å⁻¹',
      t1: 'Monkhorst-Pack Sampling ($0.09\\text{ \\AA}^{-1}$)',
      b1: 'Insulating wide-gap $\\text{ZrO}_2$ converges rapidly in reciprocal space: a grid spacing of $\\Delta k = 0.09\\text{ \\AA}^{-1}$ keeps energy drift below $0.01\\text{ eV}$ across all supercells.',
      t2: '96–108 Atom Supercell Feasibility',
      b2: 'Choosing $\\Delta k = 0.09\\text{ \\AA}^{-1}$ and $E_{\\text{cut}} = 600\\text{ eV}$ enables $> 10.2\\text{ \\AA}$ defect separation within Imperial HPC 72-hour job limits.'
    },
    'plus-u': {
      badge: 'U = 0 – 12 eV',
      t1: 'Why Hubbard $+U$ Was Excluded',
      b1: 'Applying $+U$ to $\\text{Zr } 4d$ states raises the band gap from $3.35\\text{–}3.95\\text{ eV}$ to at most $4.55\\text{ eV}$ — still $\\sim 1.5\\text{ eV}$ below experimental values ($5.8\\text{–}6.1\\text{ eV}$).',
      t2: 'Symmetry Collapse Above $U = 6\\text{–}10.5\\text{ eV}$',
      b2: 'At $U > 6\\text{ eV}$, tetragonal $c$ collapses into cubic ($2a^2 = c^2$); above $10.5\\text{ eV}$, monoclinic $\\beta$ snaps from $99.6^\\circ \\to 90.0^\\circ$ (coordination $7 \\to 6$). Pure PBE ($U=0$) preserves phase symmetry consistently.'
    },
    'vacancies-fermi': {
      badge: 'μ_e = 0 – 6 eV',
      t1: '$0.6\\text{ eV}$ Oxygen Site Splitting in $m\\text{-ZrO}_2$',
      b1: 'Threefold $\\text{O}_{\\text{III}}$ vacancies cost $0.6\\text{ eV}$ less than fourfold $\\text{O}_{\\text{IV}}$ at low $\\mu_e$ ($V_{\\text{O}}^{\\bullet\\bullet}$), transitioning to neutral $V_{\\text{O}}^\\times$ ($\\sim 0.9\\text{ eV}$) above $\\mu_e \\approx 3\\text{ eV}$.',
      t2: "Metal-Oxide Interface ($V_{\\text{Zr}}''''$ Dominance)",
      b2: "At high Fermi levels ($> 4.3\\text{–}4.6\\text{ eV}$, representative of the electron-rich metal-oxide boundary), $V_{\\text{Zr}}''''$ formation energies turn negative and outcompete $V_{\\text{O}}^\\times$."
    },
    'interstitials-fermi': {
      badge: 'μ_e = 0 – 6 eV',
      t1: 'Wyckoff Interstitial Site Selectivity',
      b1: "In monoclinic $\\text{ZrO}_2$, the $2b$ site is consistently lowest-energy ($0.4\\text{ eV}$ below $2a$, $1\\text{–}4\\text{ eV}$ below $2c/2d$). Charge switches from $\\text{I}_i^{\\bullet}$ ($+1$) at low $\\mu_e$ to $\\text{I}_i'$ ($-1$) near the CBM.",
      t2: 'Amphoteric Iodine Chemistry ($+1 / -1$)',
      b2: 'Notice the sharp slope reversal: $\\text{I}_i^+$ dominates under $p$-type conditions while $\\text{I}_i^-$ dominates under $n$-type conditions, leaving $\\text{I}_i^\\times$ confined to a narrow mid-gap plateau.'
    },
    'xc-otf': {
      badge: 'Ch. 4 Benchmarks',
      t1: 'XC Functional Phase Ordering Agreement',
      b1: 'All 6 converged CASTEP functionals (LDA, PBE, PBEsol, RPBE, PW91, WC) agree on relative stability ($m < t < c$) within $\\sim 0.1\\text{ eV/f.u.}$, validating non-empirical PBE-GGA.',
      t2: 'OTF Pseudopotential Seed Variance ($< 1.2\\text{ meV}$)',
      b2: 'Testing 9 randomly seeded on-the-fly pseudopotential pairs yields max drift $1.21\\text{ meV}$ (mean $\\sim 0.6\\text{ meV}$), an order of magnitude tighter than the $10\\text{ meV}$ target.'
    },
    'pseudopotentials': {
      badge: 'AE vs OTF PP',
      t1: 'Core Node Smoothing Beyond Cutoff Radius $r_c$',
      b1: 'Dashed all-electron (AE) radial wavefunctions oscillate rapidly inside the atomic core; solid CASTEP OTF ultrasoft pseudopotentials replace nodes with smooth curves that match AE exactly for $r > r_c$.',
      t2: 'Valence Shell Choice ($\\text{O } 2s^2 2p^4$, $\\text{Zr } 4s^2 4p^6 4d^2 5s^2$)',
      b2: 'Treating semicore $\\text{Zr } 4s/4p$ orbitals explicitly in the 12-electron Zr pseudopotential ensures transferable energetics across high-strain defect geometries.'
    }
  };

  const c = cards[mode] || cards['helmholtz-curves'];
  if (badgeEl) badgeEl.textContent = c.badge;
  c1Title.innerHTML = c.t1;
  c1Body.innerHTML = c.b1;
  c2Title.innerHTML = c.t2;
  c2Body.innerHTML = c.b2;

  [c1Title, c1Body, c2Title, c2Body].forEach((el) => renderLatex(el));
}

export async function exportCurrentDftCSV() {
  const mode = state.dftVisualizerMode;
  if (mode === 'helmholtz-curves' || mode === 'helmholtz-delta') {
    const data = await loadHelmholtzData();
    exportTableCSV('helmholtz_free_energy.csv', ['T_K', 'mono_eV', 'tet_eV', 'cubic_eV', 'delta_tm', 'delta_ct'],
      data.map((d) => [d.T, d.mono, d.tet, d.cubic, d.deltaTM, d.deltaCT]));
  } else if (mode === 'conv-ecut') {
    const data = await loadConvEcutData();
    exportTableCSV('ecut_convergence.csv', ['ecut_eV', 'mono_log10_dE', 'tet_log10_dE', 'cubic_log10_dE'],
      data.map((d) => [d.ecut, d.mono, d.tet, d.cubic]));
  } else if (mode === 'conv-kpoint') {
    const data = await loadConvKptData();
    exportTableCSV('kpoint_convergence.csv', ['dk_Ainv', 'mono_log10_dE', 'tet_log10_dE', 'cubic_log10_dE'],
      data.map((d) => [d.kpt, d.mono, d.tet, d.cubic]));
  } else if (mode === 'plus-u') {
    const d = await loadPlusUData();
    exportTableCSV('dft_plus_u_sweep.csv', ['U_eV', 'mono_Eg', 'mono_beta', 'tet_Eg', 'tet_a', 'tet_c', 'cubic_Eg', 'cubic_a'],
      d.monoclinic.map((m, i) => [m.u, m.bandgap, m.beta, d.tetragonal[i]?.bandgap ?? '', d.tetragonal[i]?.a ?? '', d.tetragonal[i]?.c ?? '', d.cubic[i]?.bandgap ?? '', d.cubic[i]?.a ?? '']));
  } else if (mode === 'vacancies-fermi') {
    const v = await loadVacanciesData();
    const rows = [];
    Object.entries(v).forEach(([series, pts]) => pts.forEach((pt) => rows.push([series, pt.x, pt.y])));
    exportTableCSV('vacancy_formation_fermi.csv', ['series', 'fermi_eV', 'formation_energy_eV'], rows);
  } else if (mode === 'interstitials-fermi') {
    const d = await loadInterstitialsData();
    const rows = [];
    Object.entries(d).forEach(([site, pts]) => pts.forEach((pt) => rows.push([site, pt.x, pt.y])));
    exportTableCSV('iodine_interstitials_fermi.csv', ['wyckoff_site', 'fermi_eV', 'formation_energy_eV'], rows);
  } else if (mode === 'xc-otf') {
    const d = await loadXcAndOtfData();
    if (xcOtfSubmode === 'otf') {
      exportTableCSV('otf_pp_variance.csv', ['pp_pair', 'energy_diff_meV'], d.otf.map((r) => [r.pair, r.deltaMeV]));
    } else {
      exportTableCSV('xc_functional_energies.csv', ['functional', 'mono_neg_eV_fu', 'tet_neg_eV_fu', 'cubic_neg_eV_fu'], d.xc.map((r) => [r.functional, r.mono, r.tet, r.cubic]));
    }
  } else if (mode === 'pseudopotentials') {
    const el = ppChannel.startsWith('Zr') ? 'zr' : 'o';
    const d = await loadPseudopotentialData(el);
    exportTableCSV(`${el}_pseudopotential_sampled.csv`, d.headers, d.points.map((pt) => d.headers.map((h) => pt[h])));
  }
}

export async function renderDftChart() {
  const mode = state.dftVisualizerMode || 'helmholtz-curves';
  const currentReqId = ++dftRenderSequenceId;
  const { gridColor, textColor, tooltipBg, tooltipTitle, tooltipBody, tooltipBorder } = getChartThemeColors();

  renderDftSubcontrols(mode);
  updateDftContextCards(mode);

  const canvas = document.getElementById('dftScienceChart');
  if (!canvas || !canvas.isConnected || typeof window.Chart === 'undefined') return;
  const ctx = canvas.getContext('2d');

  safeDestroyChart(canvas, dftChartInstance);
  dftChartInstance = null;

  const titleEl = document.getElementById('dft-chart-title');
  const commonTooltip = {
    backgroundColor: tooltipBg,
    titleColor: tooltipTitle,
    bodyColor: tooltipBody,
    borderColor: tooltipBorder,
    borderWidth: 1
  };

  if (mode === 'helmholtz-curves') {
    if (titleEl) titleEl.innerText = 'Helmholtz Free Energy A(T, V) vs Temperature (10 K – 2800 K)';
    const data = await loadHelmholtzData();
    if (currentReqId !== dftRenderSequenceId || !canvas.isConnected) return;
    safeDestroyChart(canvas, dftChartInstance);

    const crossingPlugin = {
      id: 'helmholtzCrossingMarker',
      afterDatasetsDraw(chart) {
        const { ctx: c, chartArea, scales: { x } } = chart;
        if (!chartArea || !x) return;
        const x390 = x.getPixelForValue(390);
        const x1453 = x.getPixelForValue(1453);

        c.save();
        c.strokeStyle = '#ef4444';
        c.lineWidth = 1.5;
        c.setLineDash([4, 3]);
        c.beginPath(); c.moveTo(x390, chartArea.top); c.lineTo(x390, chartArea.bottom); c.stroke();
        c.font = 'bold 10px monospace';
        c.fillStyle = '#ef4444';
        c.fillText('m → t (390 K Harmonic)', x390 + 4, chartArea.top + 20);

        c.strokeStyle = '#f59e0b';
        c.beginPath(); c.moveTo(x1453, chartArea.top); c.lineTo(x1453, chartArea.bottom); c.stroke();
        c.fillStyle = '#f59e0b';
        c.fillText('Expt Transition: 1453 K', x1453 + 4, chartArea.top + 36);
        c.restore();
      }
    };

    dftChartInstance = new window.Chart(ctx, {
      type: 'line',
      data: {
        datasets: [
          { label: 'Monoclinic (P2₁/c)', data: data.map((d) => ({ x: d.T, y: d.mono })), borderColor: '#8b5cf6', backgroundColor: 'rgba(139, 92, 246, 0.08)', borderWidth: 2.2, pointRadius: 0, tension: 0.1 },
          { label: 'Tetragonal (P4₂/nmc)', data: data.map((d) => ({ x: d.T, y: d.tet })), borderColor: '#0284c7', backgroundColor: 'rgba(2, 132, 199, 0.08)', borderWidth: 2.2, borderDash: [5, 3], pointRadius: 0, tension: 0.1 },
          { label: 'Cubic (Fm3̄m)', data: data.map((d) => ({ x: d.T, y: d.cubic })), borderColor: '#10b981', backgroundColor: 'rgba(16, 185, 129, 0.08)', borderWidth: 2, borderDash: [2, 2], pointRadius: 0, tension: 0.1 }
        ]
      },
      plugins: [crossingPlugin],
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: true, position: 'top', labels: { color: textColor, font: { size: 11 } } },
          tooltip: {
            ...commonTooltip, mode: 'index', intersect: false,
            callbacks: { title: (items) => `Temperature: ${items[0].parsed.x} K`, label: (item) => `${item.dataset.label}: ${item.parsed.y.toFixed(2)} eV/fu` }
          }
        },
        scales: {
          x: { type: 'linear', min: 0, max: 2800, title: { display: true, text: 'Temperature T (K)', color: textColor, font: { size: 11, weight: 'bold' } }, grid: { color: gridColor }, ticks: { color: textColor } },
          y: { min: -29, max: -10, title: { display: true, text: 'Free Energy A(T, V) (eV / f.u.)', color: textColor, font: { size: 11, weight: 'bold' } }, grid: { color: gridColor }, ticks: { color: textColor } }
        }
      }
    });

  } else if (mode === 'helmholtz-delta') {
    if (titleEl) titleEl.innerText = 'Free Energy Differences: ΔA vs Temperature (Phase Crossover at 390 K)';
    const data = await loadHelmholtzData();
    if (currentReqId !== dftRenderSequenceId || !canvas.isConnected) return;
    safeDestroyChart(canvas, dftChartInstance);

    dftChartInstance = new window.Chart(ctx, {
      type: 'line',
      data: {
        datasets: [
          { label: 'ΔA (Tetragonal − Monoclinic)', data: data.map((d) => ({ x: d.T, y: d.deltaTM })), borderColor: '#0284c7', backgroundColor: 'rgba(2, 132, 199, 0.08)', borderWidth: 2.5, pointRadius: 0, tension: 0.1 },
          { label: 'ΔA (Cubic − Tetragonal)', data: data.map((d) => ({ x: d.T, y: d.deltaCT })), borderColor: '#10b981', borderWidth: 2, borderDash: [4, 4], pointRadius: 0, tension: 0.1 },
          { label: 'Zero Baseline (Phase Equilibrium)', data: [{ x: 0, y: 0 }, { x: 2800, y: 0 }], borderColor: textColor, borderWidth: 1.5, borderDash: [2, 2], pointRadius: 0 }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: true, position: 'top', labels: { color: textColor, font: { size: 11 } } },
          tooltip: {
            ...commonTooltip, mode: 'index', intersect: false,
            callbacks: { title: (items) => `Temperature: ${items[0].parsed.x} K`, label: (item) => `${item.dataset.label}: ${item.parsed.y.toFixed(3)} eV/fu` }
          }
        },
        scales: {
          x: { type: 'linear', min: 0, max: 2800, title: { display: true, text: 'Temperature T (K)', color: textColor, font: { size: 11, weight: 'bold' } }, grid: { color: gridColor }, ticks: { color: textColor } },
          y: { min: -1.0, max: 0.5, title: { display: true, text: 'Free Energy Difference ΔA (eV / f.u.)', color: textColor, font: { size: 11, weight: 'bold' } }, grid: { color: gridColor }, ticks: { color: textColor } }
        }
      }
    });

  } else if (mode === 'conv-ecut') {
    if (titleEl) titleEl.innerText = 'Plane-Wave Cutoff Energy Convergence (Benchmark: E_cut = 600 eV)';
    const data = await loadConvEcutData();
    if (currentReqId !== dftRenderSequenceId || !canvas.isConnected) return;
    safeDestroyChart(canvas, dftChartInstance);

    dftChartInstance = new window.Chart(ctx, {
      type: 'line',
      data: {
        datasets: [
          { label: 'Monoclinic Error', data: data.map((d) => ({ x: d.ecut, y: d.mono })), borderColor: '#8b5cf6', borderWidth: 2, pointRadius: 3, tension: 0.1 },
          { label: 'Tetragonal Error', data: data.map((d) => ({ x: d.ecut, y: d.tet })), borderColor: '#0284c7', borderWidth: 2, pointRadius: 3, borderDash: [4, 4], tension: 0.1 },
          { label: 'Cubic Error', data: data.map((d) => ({ x: d.ecut, y: d.cubic })), borderColor: '#10b981', borderWidth: 2, pointRadius: 3, borderDash: [2, 2], tension: 0.1 },
          { label: '0.01 eV Precision Threshold (log₁₀ = −2.0)', data: [{ x: 300, y: -2.0 }, { x: 750, y: -2.0 }], borderColor: '#ef4444', borderWidth: 1.5, borderDash: [5, 4], pointRadius: 0 }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: true, position: 'top', labels: { color: textColor, font: { size: 11 } } },
          tooltip: { ...commonTooltip, callbacks: { title: (items) => `Cutoff Energy: ${items[0].parsed.x} eV`, label: (item) => `${item.dataset.label}: ${item.parsed.y.toFixed(4)}` } }
        },
        scales: {
          x: { type: 'linear', min: 300, max: 750, title: { display: true, text: 'Cutoff Energy E_cut (eV)', color: textColor, font: { size: 11, weight: 'bold' } }, grid: { color: gridColor }, ticks: { color: textColor } },
          y: { title: { display: true, text: 'log₁₀(ΔE / eV)', color: textColor, font: { size: 11, weight: 'bold' } }, grid: { color: gridColor }, ticks: { color: textColor } }
        }
      }
    });

  } else if (mode === 'conv-kpoint') {
    if (titleEl) titleEl.innerText = 'Monkhorst-Pack k-Point Grid Spacing Convergence (Benchmark: Δk = 0.09 Å⁻¹)';
    const data = await loadConvKptData();
    if (currentReqId !== dftRenderSequenceId || !canvas.isConnected) return;
    safeDestroyChart(canvas, dftChartInstance);

    dftChartInstance = new window.Chart(ctx, {
      type: 'line',
      data: {
        datasets: [
          { label: 'Monoclinic', data: data.map((d) => ({ x: d.kpt, y: d.mono })), borderColor: '#8b5cf6', borderWidth: 2, pointRadius: 3, tension: 0.1 },
          { label: 'Tetragonal', data: data.map((d) => ({ x: d.kpt, y: d.tet })), borderColor: '#0284c7', borderWidth: 2, pointRadius: 3, borderDash: [4, 4], tension: 0.1 },
          { label: 'Cubic', data: data.map((d) => ({ x: d.kpt, y: d.cubic })), borderColor: '#10b981', borderWidth: 2, pointRadius: 3, borderDash: [2, 2], tension: 0.1 },
          { label: '0.01 eV Precision Threshold (log₁₀ = −2.0)', data: [{ x: 0.02, y: -2.0 }, { x: 0.20, y: -2.0 }], borderColor: '#ef4444', borderWidth: 1.5, borderDash: [5, 4], pointRadius: 0 }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: true, position: 'top', labels: { color: textColor, font: { size: 11 } } },
          tooltip: { ...commonTooltip, callbacks: { title: (items) => `k-Point Spacing: ${items[0].parsed.x} Å⁻¹`, label: (item) => `${item.dataset.label}: ${item.parsed.y.toFixed(4)}` } }
        },
        scales: {
          x: { type: 'linear', min: 0.02, max: 0.20, title: { display: true, text: 'k-Point Grid Spacing Δk (Å⁻¹)', color: textColor, font: { size: 11, weight: 'bold' } }, grid: { color: gridColor }, ticks: { color: textColor } },
          y: { title: { display: true, text: 'log₁₀(ΔE / eV)', color: textColor, font: { size: 11, weight: 'bold' } }, grid: { color: gridColor }, ticks: { color: textColor } }
        }
      }
    });

  } else if (mode === 'plus-u') {
    const data = await loadPlusUData();
    if (currentReqId !== dftRenderSequenceId || !canvas.isConnected) return;
    safeDestroyChart(canvas, dftChartInstance);

    if (plusUSubmode === 'mono-lattice') {
      if (titleEl) titleEl.innerText = 'Hubbard DFT+U Sweep: Monoclinic Cell Parameters & β-Angle Collapse';
      dftChartInstance = new window.Chart(ctx, {
        type: 'line',
        data: {
          datasets: [
            { label: 'a (Å)', data: data.monoclinic.map((r) => ({ x: r.u, y: r.a })), borderColor: '#0ea5e9', borderWidth: 2, pointRadius: 0, yAxisID: 'y_len' },
            { label: 'b (Å)', data: data.monoclinic.map((r) => ({ x: r.u, y: r.b })), borderColor: '#8b5cf6', borderWidth: 2, borderDash: [4, 3], pointRadius: 0, yAxisID: 'y_len' },
            { label: 'c (Å)', data: data.monoclinic.map((r) => ({ x: r.u, y: r.c })), borderColor: '#10b981', borderWidth: 2, borderDash: [2, 2], pointRadius: 0, yAxisID: 'y_len' },
            { label: 'Monoclinic β Angle (°)', data: data.monoclinic.map((r) => ({ x: r.u, y: r.beta })), borderColor: '#f43f5e', borderWidth: 2.5, pointRadius: 0, yAxisID: 'y_deg' }
          ]
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: true, position: 'top', labels: { color: textColor, font: { size: 11 } } }, tooltip: { ...commonTooltip, mode: 'index', intersect: false } },
          scales: {
            x: { type: 'linear', min: 0, max: 12, title: { display: true, text: 'Hubbard +U on Zr 4d Orbitals (eV)', color: textColor, font: { size: 11, weight: 'bold' } }, grid: { color: gridColor }, ticks: { color: textColor } },
            y_len: { type: 'linear', position: 'left', min: 4.9, max: 6.3, title: { display: true, text: 'Lattice Parameter a, b, c (Å)', color: textColor, font: { size: 11, weight: 'bold' } }, grid: { color: gridColor }, ticks: { color: textColor } },
            y_deg: { type: 'linear', position: 'right', min: 89, max: 101, title: { display: true, text: 'Shear Angle β (deg)', color: '#f43f5e', font: { size: 11, weight: 'bold' } }, grid: { drawOnChartArea: false }, ticks: { color: '#f43f5e' } }
          }
        }
      });
    } else if (plusUSubmode === 'tet-cubic') {
      if (titleEl) titleEl.innerText = 'Hubbard DFT+U Sweep: Tetragonal (c → Cubic) & Cubic Lattice Expansion';
      dftChartInstance = new window.Chart(ctx, {
        type: 'line',
        data: {
          datasets: [
            { label: 'Tetragonal a (Å)', data: data.tetragonal.map((r) => ({ x: r.u, y: r.a })), borderColor: '#0ea5e9', borderWidth: 2.2, pointRadius: 0, yAxisID: 'y_a' },
            { label: 'Tetragonal c (Å)', data: data.tetragonal.map((r) => ({ x: r.u, y: r.c })), borderColor: '#f59e0b', borderWidth: 2.2, borderDash: [5, 3], pointRadius: 0, yAxisID: 'y_c' },
            { label: 'Cubic a (Å)', data: data.cubic.map((r) => ({ x: r.u, y: r.a })), borderColor: '#10b981', borderWidth: 2.2, pointRadius: 0, yAxisID: 'y_c' }
          ]
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: true, position: 'top', labels: { color: textColor, font: { size: 11 } } }, tooltip: { ...commonTooltip, mode: 'index', intersect: false } },
          scales: {
            x: { type: 'linear', min: 0, max: 12, title: { display: true, text: 'Hubbard +U on Zr 4d Orbitals (eV)', color: textColor, font: { size: 11, weight: 'bold' } }, grid: { color: gridColor }, ticks: { color: textColor } },
            y_a: { type: 'linear', position: 'left', min: 3.60, max: 3.78, title: { display: true, text: 'Tetragonal a (Å)', color: '#0ea5e9', font: { size: 11, weight: 'bold' } }, grid: { color: gridColor }, ticks: { color: '#0ea5e9' } },
            y_c: { type: 'linear', position: 'right', min: 5.10, max: 5.34, title: { display: true, text: 'Tetragonal c & Cubic a (Å)', color: textColor, font: { size: 11, weight: 'bold' } }, grid: { drawOnChartArea: false }, ticks: { color: textColor } }
          }
        }
      });
    } else {
      if (titleEl) titleEl.innerText = 'Hubbard DFT+U Sweep: Electronic Band Gap E_g vs U (0 – 12 eV)';
      dftChartInstance = new window.Chart(ctx, {
        type: 'line',
        data: {
          datasets: [
            { label: 'Monoclinic E_g (eV)', data: data.monoclinic.map((r) => ({ x: r.u, y: r.bandgap })), borderColor: '#8b5cf6', borderWidth: 2.2, pointRadius: 0 },
            { label: 'Tetragonal E_g (eV)', data: data.tetragonal.map((r) => ({ x: r.u, y: r.bandgap })), borderColor: '#0ea5e9', borderWidth: 2.2, borderDash: [5, 3], pointRadius: 0 },
            { label: 'Cubic E_g (eV)', data: data.cubic.map((r) => ({ x: r.u, y: r.bandgap })), borderColor: '#10b981', borderWidth: 2.2, borderDash: [2, 2], pointRadius: 0 }
          ]
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: true, position: 'top', labels: { color: textColor, font: { size: 11 } } }, tooltip: { ...commonTooltip, mode: 'index', intersect: false } },
          scales: {
            x: { type: 'linear', min: 0, max: 12, title: { display: true, text: 'Hubbard +U on Zr 4d Orbitals (eV)', color: textColor, font: { size: 11, weight: 'bold' } }, grid: { color: gridColor }, ticks: { color: textColor } },
            y: { min: 3.2, max: 5.0, title: { display: true, text: 'Calculated DFT+U Band Gap (eV)', color: textColor, font: { size: 11, weight: 'bold' } }, grid: { color: gridColor }, ticks: { color: textColor } }
          }
        }
      });
    }

  } else if (mode === 'vacancies-fermi') {
    if (titleEl) titleEl.innerText = 'Intrinsic Vacancy Formation Energies vs Electronic Fermi Level (μ_e)';
    const v = await loadVacanciesData();
    if (currentReqId !== dftRenderSequenceId || !canvas.isConnected) return;
    safeDestroyChart(canvas, dftChartInstance);

    const dsBySub = {
      mono: [
        { label: 'Monoclinic V_Zr', data: v.monoZr, borderColor: '#38bdf8', borderWidth: 2.4, pointRadius: 3 },
        { label: 'Monoclinic V_O (III-coord)', data: v.monoO3, borderColor: '#ef4444', borderWidth: 2.4, borderDash: [5, 3], pointRadius: 3 },
        { label: 'Monoclinic V_O (IV-coord)', data: v.monoO4, borderColor: '#f59e0b', borderWidth: 2.2, pointRadius: 3 }
      ],
      tet: [
        { label: 'Tetragonal V_Zr', data: v.tetZr, borderColor: '#38bdf8', borderWidth: 2.4, pointRadius: 3 },
        { label: 'Tetragonal V_O', data: v.tetO, borderColor: '#ef4444', borderWidth: 2.4, pointRadius: 3 }
      ],
      cubic: [
        { label: 'Cubic V_Zr', data: v.cubicZr, borderColor: '#38bdf8', borderWidth: 2.4, pointRadius: 3 },
        { label: 'Cubic V_O', data: v.cubicO, borderColor: '#ef4444', borderWidth: 2.4, pointRadius: 3 }
      ],
      all: [
        { label: 'Mono V_Zr', data: v.monoZr, borderColor: '#8b5cf6', borderWidth: 2, pointRadius: 2 },
        { label: 'Tet V_Zr', data: v.tetZr, borderColor: '#0ea5e9', borderWidth: 2, borderDash: [5, 3], pointRadius: 2 },
        { label: 'Cubic V_Zr', data: v.cubicZr, borderColor: '#10b981', borderWidth: 2, borderDash: [2, 2], pointRadius: 2 },
        { label: 'Mono V_O (III)', data: v.monoO3, borderColor: '#ef4444', borderWidth: 2, pointRadius: 2 },
        { label: 'Tet V_O', data: v.tetO, borderColor: '#f59e0b', borderWidth: 2, borderDash: [5, 3], pointRadius: 2 },
        { label: 'Cubic V_O', data: v.cubicO, borderColor: '#ec4899', borderWidth: 2, borderDash: [2, 2], pointRadius: 2 }
      ]
    };

    dftChartInstance = new window.Chart(ctx, {
      type: 'line',
      data: { datasets: dsBySub[vacancySubmode] || dsBySub.mono },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: true, position: 'top', labels: { color: textColor, font: { size: 11 } } }, tooltip: commonTooltip },
        scales: {
          x: { type: 'linear', min: 0, max: 6, title: { display: true, text: 'Fermi Level μ_e above VBM (eV)', color: textColor, font: { size: 11, weight: 'bold' } }, grid: { color: gridColor }, ticks: { color: textColor } },
          y: { min: -10, max: 20, title: { display: true, text: 'Defect Formation Energy (eV / f.u.)', color: textColor, font: { size: 11, weight: 'bold' } }, grid: { color: gridColor }, ticks: { color: textColor } }
        }
      }
    });

  } else if (mode === 'interstitials-fermi') {
    if (titleEl) titleEl.innerText = 'Iodine Interstitial Formation Energies vs Fermi Level Across Wyckoff Sites';
    const d = await loadInterstitialsData();
    if (currentReqId !== dftRenderSequenceId || !canvas.isConnected) return;
    safeDestroyChart(canvas, dftChartInstance);

    const datasets = interstitialSubmode === 'tet-cubic'
      ? [
          { label: 'Tetragonal 2b site (lower energy)', data: d.tet2b, borderColor: '#0ea5e9', borderWidth: 2.4, pointRadius: 3 },
          { label: 'Tetragonal 8e site', data: d.tet8e, borderColor: '#38bdf8', borderWidth: 2.2, borderDash: [5, 3], pointRadius: 3 },
          { label: 'Cubic 24d site', data: d.cubic24d, borderColor: '#10b981', borderWidth: 2.4, pointRadius: 3 },
          { label: 'Cubic 4b site', data: d.cubic4b, borderColor: '#34d399', borderWidth: 2.2, borderDash: [4, 4], pointRadius: 3 }
        ]
      : [
          { label: 'Monoclinic 2b (Most Favourable)', data: d.mono2b, borderColor: '#10b981', borderWidth: 2.6, pointRadius: 3 },
          { label: 'Monoclinic 2a', data: d.mono2a, borderColor: '#0ea5e9', borderWidth: 2.2, pointRadius: 3 },
          { label: 'Monoclinic 2c', data: d.mono2c, borderColor: '#f59e0b', borderWidth: 2.2, borderDash: [5, 3], pointRadius: 3 },
          { label: 'Monoclinic 2d', data: d.mono2d, borderColor: '#ef4444', borderWidth: 2.2, borderDash: [2, 2], pointRadius: 3 }
        ];

    dftChartInstance = new window.Chart(ctx, {
      type: 'line',
      data: { datasets },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: true, position: 'top', labels: { color: textColor, font: { size: 11 } } }, tooltip: commonTooltip },
        scales: {
          x: { type: 'linear', min: 0, max: 6, title: { display: true, text: 'Fermi Level μ_e above VBM (eV)', color: textColor, font: { size: 11, weight: 'bold' } }, grid: { color: gridColor }, ticks: { color: textColor } },
          y: { min: 4, max: 14, title: { display: true, text: 'Iodine Interstitial Formation Energy (eV)', color: textColor, font: { size: 11, weight: 'bold' } }, grid: { color: gridColor }, ticks: { color: textColor } }
        }
      }
    });

  } else if (mode === 'xc-otf') {
    const d = await loadXcAndOtfData();
    if (currentReqId !== dftRenderSequenceId || !canvas.isConnected) return;
    safeDestroyChart(canvas, dftChartInstance);

    if (xcOtfSubmode === 'otf') {
      if (titleEl) titleEl.innerText = 'On-The-Fly (OTF) Pseudopotential Random Seed Variance (meV)';
      dftChartInstance = new window.Chart(ctx, {
        type: 'bar',
        data: {
          labels: d.otf.map((r) => `Seed Pair ${r.pair}`),
          datasets: [
            { label: 'Energy Deviation wrt Lowest Seed (meV)', data: d.otf.map((r) => r.deltaMeV), backgroundColor: 'rgba(14, 165, 233, 0.78)', borderColor: '#0284c7', borderWidth: 1, borderRadius: 6 }
          ]
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: true, position: 'top', labels: { color: textColor, font: { size: 11 } } }, tooltip: commonTooltip },
          scales: {
            x: { grid: { color: gridColor }, ticks: { color: textColor } },
            y: { min: 0, max: 1.6, title: { display: true, text: 'Total Energy Deviation (meV, Target < 10 meV)', color: textColor, font: { size: 11, weight: 'bold' } }, grid: { color: gridColor }, ticks: { color: textColor } }
          }
        }
      });
    } else {
      if (titleEl) titleEl.innerText = 'Exchange-Correlation Functional Total Energy Benchmark (-eV / f.u.)';
      dftChartInstance = new window.Chart(ctx, {
        type: 'bar',
        data: {
          labels: d.xc.map((r) => r.functional),
          datasets: [
            { label: 'Monoclinic (−eV/f.u.)', data: d.xc.map((r) => r.mono), backgroundColor: 'rgba(139, 92, 246, 0.8)', borderRadius: 4 },
            { label: 'Tetragonal (−eV/f.u.)', data: d.xc.map((r) => r.tet), backgroundColor: 'rgba(14, 165, 233, 0.8)', borderRadius: 4 },
            { label: 'Cubic (−eV/f.u.)', data: d.xc.map((r) => r.cubic), backgroundColor: 'rgba(16, 185, 129, 0.8)', borderRadius: 4 }
          ]
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: true, position: 'top', labels: { color: textColor, font: { size: 11 } } }, tooltip: commonTooltip },
          scales: {
            x: { grid: { color: gridColor }, ticks: { color: textColor } },
            y: { min: 2350, max: 2363, title: { display: true, text: 'Unit Cell Energy (−eV / f.u.)', color: textColor, font: { size: 11, weight: 'bold' } }, grid: { color: gridColor }, ticks: { color: textColor } }
          }
        }
      });
    }

  } else if (mode === 'pseudopotentials') {
    const isZr = ppChannel.startsWith('Zr');
    const channelMap = {
      O_s: { title: 'Oxygen 2s All-Electron vs OTF Pseudopotential Wavefunctions', keys: ['O_AE_s1', 'O_pp_s1', 'O_AE_s2', 'O_pp_s2'] },
      O_p: { title: 'Oxygen 2p All-Electron vs OTF Pseudopotential Wavefunctions', keys: ['O_AE_p1', 'O_pp_p1', 'O_AE_p2', 'O_pp_p2'] },
      Zr_s: { title: 'Zirconium 5s All-Electron vs OTF Pseudopotential Wavefunctions', keys: ['Zr_AE_s1', 'Zr_pp_s1', 'Zr_AE_s2', 'Zr_pp_s2'] },
      Zr_p: { title: 'Zirconium 4p All-Electron vs OTF Pseudopotential Wavefunctions', keys: ['Zr_AE_p1', 'Zr_pp_p1', 'Zr_AE_p2', 'Zr_pp_p2'] },
      Zr_d: { title: 'Zirconium 4d All-Electron vs OTF Pseudopotential Wavefunctions', keys: ['Zr_AE_d1', 'Zr_pp_d1', 'Zr_AE_d2', 'Zr_pp_d2'] }
    };
    const cfg = channelMap[ppChannel] || channelMap.O_p;
    if (titleEl) titleEl.innerText = cfg.title;

    const data = await loadPseudopotentialData(isZr ? 'zr' : 'o');
    if (currentReqId !== dftRenderSequenceId || !canvas.isConnected) return;
    safeDestroyChart(canvas, dftChartInstance);

    const [ae1, pp1, ae2, pp2] = cfg.keys;
    dftChartInstance = new window.Chart(ctx, {
      type: 'line',
      data: {
        datasets: [
          { label: `${ae1} (All-Electron)`, data: data.points.map((p) => ({ x: p.distance, y: p[ae1] })), borderColor: '#ef4444', borderWidth: 1.8, borderDash: [5, 4], pointRadius: 0, tension: 0.1 },
          { label: `${pp1} (OTF Ultrasoft)`, data: data.points.map((p) => ({ x: p.distance, y: p[pp1] })), borderColor: '#f97316', borderWidth: 2.3, pointRadius: 0, tension: 0.1 },
          { label: `${ae2} (All-Electron)`, data: data.points.map((p) => ({ x: p.distance, y: p[ae2] })), borderColor: '#38bdf8', borderWidth: 1.8, borderDash: [5, 4], pointRadius: 0, tension: 0.1 },
          { label: `${pp2} (OTF Ultrasoft)`, data: data.points.map((p) => ({ x: p.distance, y: p[pp2] })), borderColor: '#10b981', borderWidth: 2.3, pointRadius: 0, tension: 0.1 }
        ]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: {
          legend: { display: true, position: 'top', labels: { color: textColor, font: { size: 11 } } },
          tooltip: { ...commonTooltip, mode: 'index', intersect: false }
        },
        scales: {
          x: { type: 'linear', min: 0, title: { display: true, text: 'Radial Distance r (Bohr a₀)', color: textColor, font: { size: 11, weight: 'bold' } }, grid: { color: gridColor }, ticks: { color: textColor } },
          y: { title: { display: true, text: 'Radial Wavefunction r · ψ(r)', color: textColor, font: { size: 11, weight: 'bold' } }, grid: { color: gridColor }, ticks: { color: textColor } }
        }
      }
    });
  }

  window.dftChartInstance = dftChartInstance;
}
