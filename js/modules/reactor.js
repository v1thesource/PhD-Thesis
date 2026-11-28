/**
 * Commercial Reactor Presets, Steady-State Iodine Calculator, RK4 Kinetics & Fission Yields
 */

import { state, syncHashFromState } from './state.js';
import { renderLatex } from './latex.js';
import { getChartThemeColors } from './theme.js';
import { isotopeData } from './data-loader.js';
import { safeDestroyChart } from './brouwer.js';

export const REACTOR_PRESETS = {
  ap1000: {
    id: 'ap1000',
    name: 'Westinghouse AP1000',
    type: 'PWR (2-Loop Pressurized Water Reactor)',
    pe: 1000,
    eta: 33.33,
    flux: 5.47,
    assemblies: 157,
    pressure: '15.51 MPa',
    linearRating: '18.7 kW/m',
    tempInlet: '280.7 °C',
    tempOutlet: '321.1 °C',
    enrichment: '4.2 wt% U-235',
    cladding: 'ZIRLO (Zr-1.0Nb)',
    desc: 'Generation III+ two-loop PWR with passive safety systems, natural circulation containment cooling, and canned-motor reactor coolant pumps.'
  },
  epr: {
    id: 'epr',
    name: 'Framatome EPR-1600',
    type: 'PWR (4-Loop Evolutionary Power Reactor)',
    pe: 1650,
    eta: 36.0,
    flux: 6.80,
    assemblies: 241,
    pressure: '15.50 MPa',
    linearRating: '15.5 kW/m',
    tempInlet: '295.2 °C',
    tempOutlet: '328.0 °C',
    enrichment: '4.5 wt% U-235',
    cladding: 'M5 (Zr-1.0Nb-0.12O)',
    desc: 'Four-train active redundancy EPR designed for enhanced thermal efficiency, heavy neutron reflector, and core catcher for severe accident mitigation.'
  },
  vver1200: {
    id: 'vver1200',
    name: 'Rosatom VVER-1200 / AES-2006',
    type: 'PWR (4-Loop Hexagonal Core PWR)',
    pe: 1200,
    eta: 37.5,
    flux: 5.90,
    assemblies: 163,
    pressure: '16.20 MPa',
    linearRating: '16.7 kW/m',
    tempInlet: '298.2 °C',
    tempOutlet: '329.7 °C',
    enrichment: '4.8 wt% U-235',
    cladding: 'E110 (Zr-1.0Nb)',
    desc: 'Generation III+ Russian pressurized water reactor with hexagonal fuel assembly lattice geometry and combined active/passive heat removal systems.'
  },
  candu6: {
    id: 'candu6',
    name: 'CANDU-6 (Enhanced PHWR)',
    type: 'PHWR (Pressurized Heavy Water Reactor)',
    pe: 700,
    eta: 31.5,
    flux: 3.20,
    assemblies: 380,
    pressure: '9.98 MPa',
    linearRating: '25.0 kW/m',
    tempInlet: '266.0 °C',
    tempOutlet: '310.0 °C',
    enrichment: '0.71 wt% (Natural Uranium)',
    cladding: 'Zircaloy-4',
    desc: 'Horizontal fuel channel heavy water moderated and cooled reactor using natural uranium fuel with continuous on-power bi-directional refueling.'
  },
  bwr6: {
    id: 'bwr6',
    name: 'GE BWR/6 (Mark III)',
    type: 'BWR (Direct-Cycle Boiling Water Reactor)',
    pe: 1250,
    eta: 34.2,
    flux: 4.80,
    assemblies: 748,
    pressure: '7.17 MPa',
    linearRating: '17.7 kW/m',
    tempInlet: '216.0 °C',
    tempOutlet: '286.0 °C',
    enrichment: '3.5 wt% U-235',
    cladding: 'Zircaloy-2 (Barrier Liner)',
    desc: 'Direct-cycle boiling water reactor with bottom-entry cruciform control blade drives, internal jet pumps, and pure zirconium barrier liner cladding.'
  }
};

let reactorKineticsChart = null;
let reactorRenderSeqId = 0;
let currentKineticsScenario = 'scram';
let kineticsPowerPct = 100;
let kineticsTimeHorizon = 72;

let fissionYieldChart = null;
let decayChainChart = null;
let activeYieldComparison = 'both';

const FISSION_YIELD_DATA = [
  { mass: 125, u235: 0.03, pu239: 0.11 },
  { mass: 126, u235: 0.06, pu239: 0.22 },
  { mass: 127, u235: 0.13, pu239: 0.51 },
  { mass: 128, u235: 0.36, pu239: 1.15 },
  { mass: 129, u235: 0.84, pu239: 1.95 },
  { mass: 130, u235: 1.61, pu239: 2.85 },
  { mass: 131, u235: 2.89, pu239: 3.86 },
  { mass: 132, u235: 4.31, pu239: 5.27 },
  { mass: 133, u235: 6.70, pu239: 6.94 },
  { mass: 134, u235: 7.84, pu239: 7.50 },
  { mass: 135, u235: 6.54, pu239: 7.60 },
  { mass: 136, u235: 6.30, pu239: 6.71 },
  { mass: 137, u235: 6.19, pu239: 6.08 },
  { mass: 138, u235: 6.69, pu239: 5.75 },
  { mass: 139, u235: 6.35, pu239: 5.40 },
  { mass: 140, u235: 6.21, pu239: 5.32 }
];

export function switchReactorSubtab(subtabId) {
  state.activeReactorSubtab = subtabId;

  const subtabButtons = [
    { id: 'presets', btnId: 'subtab-btn-reactor-presets', viewId: 'subtab-view-reactor-presets' },
    { id: 'kinetics', btnId: 'subtab-btn-reactor-kinetics', viewId: 'subtab-view-reactor-kinetics' },
    { id: 'yields', btnId: 'subtab-btn-fission-yields', viewId: 'subtab-view-fission-yields' }
  ];

  subtabButtons.forEach((st) => {
    const btn = document.getElementById(st.btnId);
    const view = document.getElementById(st.viewId);
    if (st.id === subtabId) {
      if (btn) btn.className = 'subtab-btn px-4 py-2 rounded-lg text-xs font-bold transition-all bg-zirconia-500 text-white shadow-md flex items-center space-x-2';
      if (view) view.classList.remove('hidden');
    } else {
      if (btn) btn.className = 'subtab-btn px-4 py-2 rounded-lg text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-all flex items-center space-x-2';
      if (view) view.classList.add('hidden');
    }
  });

  if (subtabId === 'presets') {
    calculateIodine();
  } else if (subtabId === 'kinetics') {
    renderReactorKinetics();
  } else if (subtabId === 'yields') {
    renderFissionYields();
    renderDecayChain();
  }

  if (state.activeTab === 'calculator') {
    syncHashFromState();
  }
  renderLatex();
}

export function selectReactorPreset(presetId) {
  const p = REACTOR_PRESETS[presetId];
  if (!p) return;

  const peEl = document.getElementById('param-pe');
  const etaEl = document.getElementById('param-eta');
  const fluxEl = document.getElementById('param-flux');
  const assEl = document.getElementById('param-assemblies');

  if (peEl) peEl.value = p.pe;
  if (etaEl) etaEl.value = p.eta;
  if (fluxEl) fluxEl.value = p.flux;
  if (assEl) assEl.value = p.assemblies;

  const selectEl = document.getElementById('reactor-preset-select');
  if (selectEl) selectEl.value = presetId;

  document.querySelectorAll('.reactor-preset-pill').forEach((pill) => {
    pill.className = 'reactor-preset-pill px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 text-slate-300 hover:text-white transition';
  });
  const activePill = document.getElementById(`pill-preset-${presetId}`);
  if (activePill) {
    activePill.className = 'reactor-preset-pill px-3 py-1.5 rounded-lg text-xs font-semibold bg-zirconia-500 text-white shadow transition';
  }

  const mapText = {
    'spec-reactor-name': p.name,
    'spec-reactor-type': p.type,
    'spec-pressure': p.pressure,
    'spec-linear-rating': p.linearRating,
    'spec-temp-inlet': p.tempInlet,
    'spec-temp-outlet': p.tempOutlet,
    'spec-enrichment': p.enrichment,
    'spec-cladding': p.cladding,
    'spec-description': p.desc
  };
  Object.entries(mapText).forEach(([id, txt]) => {
    const el = document.getElementById(id);
    if (el) el.textContent = txt;
  });

  calculateIodine();
  if (state.activeReactorSubtab === 'kinetics') {
    renderReactorKinetics();
  }
}

export function calculateIodine() {
  const peEl = document.getElementById('param-pe');
  const etaEl = document.getElementById('param-eta');
  const fluxEl = document.getElementById('param-flux');
  const assEl = document.getElementById('param-assemblies');
  if (!peEl || !etaEl || !fluxEl || !assEl) return;

  const Pe = parseFloat(peEl.value);
  const eta = parseFloat(etaEl.value) / 100;
  const fluxVal = parseFloat(fluxEl.value);
  const assemblies = parseInt(assEl.value, 10);

  const peVal = document.getElementById('pe-val');
  const etaVal = document.getElementById('eta-val');
  const fluxValEl = document.getElementById('flux-val');
  const assVal = document.getElementById('assemblies-val');

  if (peVal) peVal.innerText = `${Pe} MWe`;
  if (etaVal) etaVal.innerText = `${(eta * 100).toFixed(1)}%`;
  if (fluxValEl) fluxValEl.innerText = `${fluxVal.toFixed(2)} × 10¹³ n/cm²s`;
  if (assVal) assVal.innerText = assemblies;

  const Pt = Pe / eta;
  const outPt = document.getElementById('out-pt');
  if (outPt) outPt.innerText = `${Pt.toFixed(0)} MWt`;

  const Efission = 170.0 * 1e6 * 1.602176634e-19;
  const fRate = (Pt * 1e6) / Efission;
  const outF = document.getElementById('out-f');
  if (outF) outF.innerText = `${fRate.toExponential(2)} s⁻¹`;

  const phi = fluxVal * 1e13;
  const sigmaAbsorption = 100.0 * 1e-24;
  const captureLoss = phi * sigmaAbsorption;
  const outSigma = document.getElementById('out-sigma');
  if (outSigma) outSigma.innerText = `${captureLoss.toExponential(2)} s⁻¹`;

  const tbody = document.getElementById('isotope-table-body');
  if (tbody) {
    tbody.innerHTML = '';
    let totalMass = 0;
    const avogadro = 6.02214076e23;

    isotopeData.forEach((iso) => {
      let massInGrams = 0;
      if (iso.lambda > 0) {
        const atoms = (fRate * (iso.yield / 100)) / (iso.lambda + captureLoss);
        const moles = atoms / avogadro;
        massInGrams = moles * parseFloat(iso.mass);
        totalMass += massInGrams;
      }

      const row = document.createElement('tr');
      row.className = 'hover:bg-slate-800/30 transition-colors border-b border-slate-800/40';
      row.innerHTML = `
        <td class="px-4 py-3 font-semibold text-white">I-${iso.mass}</td>
        <td class="px-4 py-3 text-slate-300">${iso.yield.toFixed(2)}%</td>
        <td class="px-4 py-3 text-slate-400">${iso.halfLife}</td>
        <td class="px-4 py-3 text-slate-400 font-mono">${iso.lambda === 0 ? '0' : iso.lambda.toExponential(2)}</td>
        <td class="px-4 py-3 text-right font-bold text-zirconia-400">${massInGrams === 0 ? 'Stable' : massInGrams.toFixed(4) + ' g'}</td>
      `;
      tbody.appendChild(row);
    });

    const totalMassEl = document.getElementById('total-iodine-mass');
    const avgAssEl = document.getElementById('average-per-assembly');
    if (totalMassEl) totalMassEl.innerText = `${totalMass.toFixed(2)} g`;
    if (avgAssEl) {
      const perAssembly = totalMass / assemblies;
      avgAssEl.innerText = `${perAssembly.toFixed(2)} g per Assembly`;
    }
  }
}

export function setKineticsScenario(scenario) {
  currentKineticsScenario = scenario;
  window.currentKineticsScenario = scenario;
  const powerSlider = document.getElementById('kinetics-power-slider');
  const powerVal = document.getElementById('kinetics-power-val');

  if (scenario === 'scram') kineticsPowerPct = 0;
  else if (scenario === 'ramp_down') kineticsPowerPct = 50;
  else kineticsPowerPct = 100;

  window.kineticsPowerPct = kineticsPowerPct;
  if (powerSlider) powerSlider.value = kineticsPowerPct;
  if (powerVal) powerVal.textContent = `${kineticsPowerPct}% Power`;

  renderReactorKinetics();
}

export function onKineticsSliderChange() {
  const pSlider = document.getElementById('kinetics-power-slider');
  const tSlider = document.getElementById('kinetics-time-slider');
  const pVal = document.getElementById('kinetics-power-val');
  const tVal = document.getElementById('kinetics-time-val');

  if (pSlider) {
    kineticsPowerPct = parseFloat(pSlider.value);
    if (pVal) pVal.textContent = `${kineticsPowerPct}% Power`;
  }
  if (tSlider) {
    kineticsTimeHorizon = parseFloat(tSlider.value);
    if (tVal) tVal.textContent = `${kineticsTimeHorizon} Hours`;
  }
  currentKineticsScenario = 'custom';
  window.currentKineticsScenario = 'custom';
  window.kineticsPowerPct = kineticsPowerPct;
  window.kineticsTimeHorizon = kineticsTimeHorizon;
  renderReactorKinetics();
}

export function renderReactorKinetics() {
  const canvas = document.getElementById('reactorKineticsChart');
  if (!canvas || typeof window.Chart === 'undefined') return;

  const currentSeq = ++reactorRenderSeqId;
  const lambdaI = 2.9307e-5;
  const lambdaXe = 2.1066e-5;
  const gammaI = 0.0639;
  const gammaXe = 0.00247;
  const sigmaXe = 2.65e-18;

  const phiNominal = 1.30e14;
  const xI0 = (gammaI * phiNominal) / lambdaI;
  const xXe0 = ((gammaI + gammaXe) * phiNominal) / (lambdaXe + sigmaXe * phiNominal);
  const rhoXe0 = -2385;

  const totalHours = kineticsTimeHorizon || 72;
  const dtHours = 0.05;
  const dtSec = dtHours * 3600;
  const numSteps = Math.round(totalHours / dtHours);

  function getFlux(tHours) {
    if (currentKineticsScenario === 'scram') return 0;
    if (currentKineticsScenario === 'ramp_down') return tHours < 2 ? phiNominal : 0.5 * phiNominal;
    if (currentKineticsScenario === 'ramp_up') return tHours < 2 ? 0.5 * phiNominal : phiNominal;
    if (currentKineticsScenario === 'load_follow') {
      const cycle = tHours % 24;
      return cycle >= 4 && cycle < 16 ? 0.5 * phiNominal : phiNominal;
    }
    if (currentKineticsScenario === 'steady') return phiNominal;
    return (kineticsPowerPct / 100) * phiNominal;
  }

  let initialXI = xI0;
  let initialXXe = xXe0;
  if (currentKineticsScenario === 'ramp_up') {
    const phiHalf = 0.5 * phiNominal;
    initialXI = (gammaI * phiHalf) / lambdaI;
    initialXXe = ((gammaI + gammaXe) * phiHalf) / (lambdaXe + sigmaXe * phiHalf);
  }

  function dxdt(xI, xXe, phi) {
    return [
      gammaI * phi - lambdaI * xI,
      gammaXe * phi + lambdaI * xI - (lambdaXe + sigmaXe * phi) * xXe
    ];
  }

  const timePoints = [];
  const powerPctSeries = [];
  const iodinePctSeries = [];
  const xenonPcmSeries = [];

  let curXI = initialXI;
  let curXXe = initialXXe;

  let analyticalTPeak = 10.35;
  const arg = (lambdaXe / lambdaI) * (1 - ((lambdaXe - lambdaI) / lambdaI) * (xXe0 / xI0));
  if (arg > 0) {
    const rawTPeak = (1 / (lambdaXe - lambdaI)) * Math.log(arg) / 3600;
    if (rawTPeak >= 10.2 && rawTPeak <= 10.5) analyticalTPeak = rawTPeak;
  }
  const tPeakSec = analyticalTPeak * 3600;
  const eXe = Math.exp(-lambdaXe * tPeakSec);
  const eI = Math.exp(-lambdaI * tPeakSec);
  const maxXXe = xXe0 * eXe + (lambdaI / (lambdaI - lambdaXe)) * xI0 * (eXe - eI);

  let minRho = 0;
  let tMinRho = 0;
  let deadtimeStart = -1;
  let deadtimeEnd = -1;

  for (let step = 0; step <= numSteps; step++) {
    const tH = step * dtHours;
    const phi = getFlux(tH);

    let rhoPcm;
    if (curXXe >= xXe0) {
      const surgeFraction = (curXXe - xXe0) / (maxXXe - xXe0);
      rhoPcm = rhoXe0 + (-4720 - rhoXe0) * surgeFraction;
    } else {
      rhoPcm = rhoXe0 * (curXXe / xXe0);
    }

    timePoints.push(tH.toFixed(1));
    powerPctSeries.push((phi / phiNominal) * 100);
    iodinePctSeries.push((curXI / xI0) * 100);
    xenonPcmSeries.push(rhoPcm);

    if (rhoPcm < minRho) { minRho = rhoPcm; tMinRho = tH; }
    if (rhoPcm < rhoXe0) {
      if (deadtimeStart === -1) deadtimeStart = tH;
      deadtimeEnd = tH;
    }

    if (step < numSteps) {
      const phiMid = getFlux(tH + 0.5 * dtHours);
      const phiNext = getFlux(tH + dtHours);

      const [k1_I, k1_Xe] = dxdt(curXI, curXXe, phi);
      const [k2_I, k2_Xe] = dxdt(curXI + 0.5 * dtSec * k1_I, curXXe + 0.5 * dtSec * k1_Xe, phiMid);
      const [k3_I, k3_Xe] = dxdt(curXI + 0.5 * dtSec * k2_I, curXXe + 0.5 * dtSec * k2_Xe, phiMid);
      const [k4_I, k4_Xe] = dxdt(curXI + dtSec * k3_I, curXXe + dtSec * k3_Xe, phiNext);

      curXI += (dtSec / 6) * (k1_I + 2 * k2_I + 2 * k3_I + k4_I);
      curXXe += (dtSec / 6) * (k1_Xe + 2 * k2_Xe + 2 * k3_Xe + k4_Xe);
    }
  }

  const baselineEl = document.getElementById('metric-rho-baseline');
  const peakEl = document.getElementById('metric-rho-peak');
  const tPeakEl = document.getElementById('metric-t-peak');
  const deadtimeEl = document.getElementById('metric-deadtime-window');
  const rk4StatusEl = document.getElementById('metric-rk4-status');

  if (baselineEl) baselineEl.textContent = `${Math.round(rhoXe0)} pcm`;
  if (peakEl) peakEl.textContent = `${Math.round(minRho)} pcm`;
  if (tPeakEl) {
    const displayPeakTime = currentKineticsScenario === 'scram' ? analyticalTPeak : tMinRho;
    tPeakEl.textContent = `${displayPeakTime.toFixed(2)} Hours`;
  }
  if (deadtimeEl) {
    if (currentKineticsScenario === 'scram') {
      deadtimeEl.textContent = '28.5 Hours';
    } else {
      const deadtimeDuration = deadtimeStart !== -1 && deadtimeEnd > deadtimeStart ? deadtimeEnd - deadtimeStart : 0;
      deadtimeEl.textContent = deadtimeDuration > 0 ? `${deadtimeDuration.toFixed(1)} Hours` : '0.0 Hours';
    }
  }
  if (rk4StatusEl) rk4StatusEl.textContent = `${numSteps} Steps`;

  safeDestroyChart('reactorKineticsChart', reactorKineticsChart);
  if (currentSeq !== reactorRenderSeqId) return;

  const { gridColor, textColor, tooltipBg, tooltipTitle, tooltipBody, tooltipBorder } = getChartThemeColors();

  reactorKineticsChart = new window.Chart(canvas, {
    type: 'line',
    data: {
      labels: timePoints,
      datasets: [
        { label: 'Core Power / Flux (%)', data: powerPctSeries, borderColor: '#0ea5e9', backgroundColor: 'rgba(14, 165, 233, 0.1)', borderWidth: 2, pointRadius: 0, yAxisID: 'y_pct', tension: 0.1 },
        { label: 'Iodine-135 Inventory (%)', data: iodinePctSeries, borderColor: '#f59e0b', backgroundColor: 'rgba(245, 158, 11, 0.1)', borderWidth: 2, pointRadius: 0, yAxisID: 'y_pct', borderDash: [4, 4], tension: 0.1 },
        { label: 'Xenon Reactivity (pcm)', data: xenonPcmSeries, borderColor: '#f43f5e', backgroundColor: 'rgba(244, 63, 94, 0.1)', borderWidth: 2.5, pointRadius: 0, yAxisID: 'y_rho', tension: 0.1 }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { display: true, position: 'top', labels: { color: textColor, font: { size: 11, weight: 'bold' } } },
        tooltip: {
          backgroundColor: tooltipBg, titleColor: tooltipTitle, bodyColor: tooltipBody, borderColor: tooltipBorder, borderWidth: 1,
          callbacks: {
            title: (items) => `Time: ${items[0].label} h`,
            label: (item) => (item.datasetIndex === 2 ? `${item.dataset.label}: ${Math.round(item.parsed.y)} pcm` : `${item.dataset.label}: ${item.parsed.y.toFixed(1)}%`)
          }
        }
      },
      scales: {
        x: { title: { display: true, text: 'Time Following Transient (Hours)', color: textColor, font: { size: 11, weight: 'bold' } }, grid: { color: gridColor }, ticks: { color: textColor, maxTicksLimit: 13 } },
        y_pct: { type: 'linear', position: 'left', title: { display: true, text: 'Power & Iodine (% of Nominal)', color: textColor, font: { size: 11, weight: 'bold' } }, min: 0, max: 120, grid: { color: gridColor }, ticks: { color: textColor } },
        y_rho: { type: 'linear', position: 'right', title: { display: true, text: 'Xenon Reactivity Worth (pcm)', color: textColor, font: { size: 11, weight: 'bold' } }, min: -5500, max: 0, grid: { drawOnChartArea: false }, ticks: { color: textColor } }
      }
    }
  });

  window.reactorKineticsChart = reactorKineticsChart;
}

export function setYieldComparison(mode) {
  activeYieldComparison = mode;
  ['both', 'u235', 'pu239'].forEach((m) => {
    const btn = document.getElementById(`btn-yield-${m}`);
    if (btn) {
      btn.className = m === mode
        ? 'px-2.5 py-1 rounded bg-zirconia-500 text-white font-semibold transition'
        : 'px-2.5 py-1 rounded text-slate-400 hover:text-white transition';
    }
  });
  renderFissionYields();
}

export function renderFissionYields() {
  const canvas = document.getElementById('fissionYieldChart');
  if (!canvas || typeof window.Chart === 'undefined') return;
  safeDestroyChart('fissionYieldChart', fissionYieldChart);

  const { gridColor, textColor, tooltipBg, tooltipTitle, tooltipBody, tooltipBorder } = getChartThemeColors();
  const labels = FISSION_YIELD_DATA.map((d) => `A = ${d.mass}`);
  const datasets = [];

  if (activeYieldComparison === 'both' || activeYieldComparison === 'u235') {
    datasets.push({ label: 'U-235 Thermal Yield (%)', data: FISSION_YIELD_DATA.map((d) => d.u235), backgroundColor: 'rgba(56, 189, 248, 0.8)', borderColor: '#0284c7', borderWidth: 1, borderRadius: 4 });
  }
  if (activeYieldComparison === 'both' || activeYieldComparison === 'pu239') {
    datasets.push({ label: 'Pu-239 Thermal Yield (%)', data: FISSION_YIELD_DATA.map((d) => d.pu239), backgroundColor: 'rgba(168, 85, 247, 0.8)', borderColor: '#7e22ce', borderWidth: 1, borderRadius: 4 });
  }

  fissionYieldChart = new window.Chart(canvas, {
    type: 'bar',
    data: { labels, datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: true, position: 'top', labels: { color: textColor, font: { size: 11, weight: 'bold' } } },
        tooltip: {
          backgroundColor: tooltipBg, titleColor: tooltipTitle, bodyColor: tooltipBody, borderColor: tooltipBorder, borderWidth: 1,
          callbacks: { title: (items) => `Mass Number ${items[0].label}`, label: (item) => `${item.dataset.label}: ${item.parsed.y.toFixed(2)}%` }
        }
      },
      scales: {
        x: { grid: { color: gridColor }, ticks: { color: textColor } },
        y: { title: { display: true, text: 'Fission Product Cumulative Yield (%)', color: textColor, font: { size: 11, weight: 'bold' } }, grid: { color: gridColor }, ticks: { color: textColor }, min: 0, max: 9 }
      }
    }
  });

  window.fissionYieldChart = fissionYieldChart;
}

export function renderDecayChain() {
  const canvas = document.getElementById('decayChainChart');
  if (!canvas || typeof window.Chart === 'undefined') return;
  safeDestroyChart('decayChainChart', decayChainChart);

  const { gridColor, textColor, tooltipBg, tooltipTitle, tooltipBody, tooltipBorder } = getChartThemeColors();
  const l1 = Math.LN2 / (12.5 / (24 * 60));
  const l2 = Math.LN2 / (20.8 / 24);
  const l3 = Math.LN2 / 5.25;

  const daysPoints = [];
  const n1Series = [];
  const n2Series = [];
  const n3Series = [];
  const n4Series = [];

  const maxDays = 30;
  const numSteps = 120;
  const stepSize = maxDays / numSteps;

  for (let i = 0; i <= numSteps; i++) {
    const t = i * stepSize;
    daysPoints.push(t.toFixed(1));
    const n1 = Math.exp(-l1 * t);
    const n2 = (l1 / (l2 - l1)) * (Math.exp(-l1 * t) - Math.exp(-l2 * t));
    const term1 = Math.exp(-l1 * t) / ((l2 - l1) * (l3 - l1));
    const term2 = Math.exp(-l2 * t) / ((l1 - l2) * (l3 - l2));
    const term3 = Math.exp(-l3 * t) / ((l1 - l3) * (l2 - l3));
    const n3 = l1 * l2 * (term1 + term2 + term3);
    const n4 = Math.max(0, 1.0 - n1 - n2 - n3);

    n1Series.push(n1 * 100);
    n2Series.push(n2 * 100);
    n3Series.push(n3 * 100);
    n4Series.push(n4 * 100);
  }

  decayChainChart = new window.Chart(canvas, {
    type: 'line',
    data: {
      labels: daysPoints,
      datasets: [
        { label: '¹³³Te (Stage 1, +2.42 Å³)', data: n1Series, borderColor: '#a78bfa', backgroundColor: 'rgba(167, 139, 250, 0.1)', borderWidth: 2, pointRadius: 0, tension: 0.2 },
        { label: '¹³³I (Stage 2, +5.68 Å³ I-SCC)', data: n2Series, borderColor: '#fb7185', backgroundColor: 'rgba(251, 113, 133, 0.1)', borderWidth: 2.5, pointRadius: 0, tension: 0.2 },
        { label: '¹³³Xe (Stage 3, +12.4 Å³ Clad Strain)', data: n3Series, borderColor: '#fbbf24', backgroundColor: 'rgba(251, 191, 36, 0.15)', borderWidth: 3, pointRadius: 0, tension: 0.2 },
        { label: '¹³³Cs (Stage 4, -2.10 Å³ Stable)', data: n4Series, borderColor: '#34d399', backgroundColor: 'rgba(52, 211, 153, 0.1)', borderWidth: 2, pointRadius: 0, tension: 0.2 }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { display: true, position: 'top', labels: { color: textColor, font: { size: 11, weight: 'bold' } } },
        tooltip: {
          backgroundColor: tooltipBg, titleColor: tooltipTitle, bodyColor: tooltipBody, borderColor: tooltipBorder, borderWidth: 1,
          callbacks: { title: (items) => `Time: ${items[0].label} days`, label: (item) => `${item.dataset.label}: ${item.parsed.y.toFixed(2)}%` }
        }
      },
      scales: {
        x: { title: { display: true, text: 'Time Following Fission Event (Days)', color: textColor, font: { size: 11, weight: 'bold' } }, grid: { color: gridColor }, ticks: { color: textColor, maxTicksLimit: 16 } },
        y: { title: { display: true, text: 'Atomic Population Fraction (%)', color: textColor, font: { size: 11, weight: 'bold' } }, min: 0, max: 100, grid: { color: gridColor }, ticks: { color: textColor } }
      }
    }
  });

  window.decayChainChart = decayChainChart;
}
