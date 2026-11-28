/**
 * Brouwer Defect Chemistry Explorer (16 Datasets + Kröger-Vink Series Controls + CSV Export)
 */

import { state, syncHashFromState } from './state.js';
import { renderLatex } from './latex.js';
import { getChartThemeColors } from './theme.js';
import { KrogerVinkFormatter, formatKrogerVink, getSeriesColor, fetchText, exportTableCSV } from './data-loader.js';

export function safeDestroyChart(canvas, instanceRef) {
  if (!canvas) return;
  const canvasEl = typeof canvas === 'string' ? document.getElementById(canvas) : canvas;
  let chartFromCanvas = null;
  if (canvasEl && typeof window.Chart !== 'undefined' && typeof window.Chart.getChart === 'function') {
    chartFromCanvas = window.Chart.getChart(canvasEl);
    if (chartFromCanvas && typeof chartFromCanvas.destroy === 'function') {
      try { chartFromCanvas.destroy(); } catch (_) {}
    }
  }
  if (instanceRef && instanceRef !== chartFromCanvas && typeof instanceRef.destroy === 'function' && !instanceRef.destroyed) {
    try { instanceRef.destroy(); } catch (_) {}
  }
}

let loadedBrouwerData = null;
let brouwerChartInstance = null;
let brouwerLoadSequenceId = 0;
let showBrouwerSlopes = false;

export function getLoadedBrouwerData() {
  return loadedBrouwerData;
}

export const brouwerTitles = {
  '1e5iconcmono650': 'Monoclinic ZrO₂ with I (10⁻⁵, 650 K)',
  '1e3iconcmono650': 'Monoclinic ZrO₂ with I (10⁻³, 650 K)',
  '1e5iconctet1500': 'Tetragonal ZrO₂ with I (10⁻⁵, 1500 K)',
  '1e3iconctet1500': 'Tetragonal ZrO₂ with I (10⁻³, 1500 K)',
  '1e5iconctet1500_sc_e-1': 'Tetragonal ZrO₂ with I (10⁻⁵) + Space Charge',
  '1e3iconctet1500_sc_e-1': 'Tetragonal ZrO₂ with I (10⁻³) + Space Charge',
  'intrinsic_mono': 'Intrinsic Monoclinic Zirconia (650 K)',
  'intrinsic_tet': 'Intrinsic Tetragonal Zirconia',
  'intrinsic_cubic': 'Intrinsic Cubic Zirconia (2500 K)',
  'intrinsic_spacecharge01': 'Intrinsic Tetragonal ZrO₂ + Space Charge',
  'te_tet_10-5': 'Tetragonal ZrO₂ with Te (10⁻⁵)',
  'te_tet_10-3': 'Tetragonal ZrO₂ with Te (10⁻³)',
  'xe_tet_10-5': 'Tetragonal ZrO₂ with Xe (10⁻⁵)',
  'xe_tet_10-3': 'Tetragonal ZrO₂ with Xe (10⁻³)',
  'cs_tet_10-5': 'Tetragonal ZrO₂ with Cs (10⁻⁵)',
  'cs_tet_10-3': 'Tetragonal ZrO₂ with Cs (10⁻³)'
};

export async function loadBrouwerDataset(datasetId) {
  const reqId = ++brouwerLoadSequenceId;
  state.currentBrouwerDataset = datasetId;

  document.querySelectorAll('.brouwer-env-btn').forEach((btn) => {
    btn.className = 'brouwer-env-btn w-full text-left px-3.5 py-2.5 rounded-lg text-xs font-semibold text-slate-400 hover:bg-slate-800/50 hover:text-white border-l-4 border-transparent';
  });
  const activeBtn = document.getElementById(`btn-env-${datasetId}`);
  if (activeBtn) {
    activeBtn.className = 'brouwer-env-btn w-full text-left px-3.5 py-2.5 rounded-lg text-xs font-semibold bg-slate-800 border-l-4 border-zirconia-500 text-white shadow';
  }

  const titleEl = document.getElementById('chart-title');
  if (titleEl) {
    titleEl.innerText = `Brouwer Diagram: ${brouwerTitles[datasetId] || datasetId}`;
  }

  const tempSpan = document.getElementById('brouwer-temp-display');
  if (tempSpan) {
    if (datasetId.includes('mono') || datasetId.includes('650')) {
      tempSpan.innerHTML = '$650\\text{ K}$';
    } else if (datasetId.includes('cubic') || datasetId.includes('2500')) {
      tempSpan.innerHTML = '$2500\\text{ K}$';
    } else {
      tempSpan.innerHTML = '$1500\\text{ K}$';
    }
    renderLatex(tempSpan);
  }

  try {
    const text = await fetchText(`dat/${datasetId}.dat`);
    if (reqId !== brouwerLoadSequenceId) return;
    parseBrouwerData(text);
    if (state.activeTab === 'brouwer' && state.activeBrouwerSubtab === 'brouwer') {
      syncHashFromState();
    }
  } catch (err) {
    if (reqId === brouwerLoadSequenceId) console.error(err);
  }
}

function parseBrouwerData(rawText) {
  const rawLines = rawText.split('\n');
  const lines = [];
  for (let i = 0; i < rawLines.length; i++) {
    const trimmed = rawLines[i].trim();
    if (trimmed.length > 0) lines.push(trimmed);
  }
  if (lines.length === 0) return;

  const headers = lines[0].split(/\s+/);
  const dataPoints = [];

  for (let i = 1; i < lines.length; i++) {
    const parts = lines[i].split(/\s+/).map(Number);
    if (parts.length === headers.length) {
      const point = {};
      headers.forEach((h, index) => {
        point[h] = parts[index];
      });
      dataPoints.push(point);
    }
  }

  loadedBrouwerData = { headers, points: dataPoints };
  populateDefectSeriesList();
  renderBrouwerChart();
}

function populateDefectSeriesList() {
  const container = document.getElementById('series-checkboxes-container');
  if (!container || !loadedBrouwerData) return;
  container.innerHTML = '';

  const excludelist = ['pO2', 'mew_e', 'Stoich'];
  const printableHeaders = loadedBrouwerData.headers.filter((h) => !excludelist.includes(h));
  const defaultActive = new Set(['electrons', 'holes', 'VO{2}', 'Oi{-2}', 'TesubO{2}', 'TesubO{1}', 'XesubZr{-4}', 'CssubZr{-3}']);

  printableHeaders.forEach((h) => {
    const isActive = defaultActive.has(h) || h.startsWith('Te') || h.startsWith('Xe') || h.startsWith('Cs') || h.startsWith('I');
    const color = getSeriesColor(h);

    const wrapper = document.createElement('label');
    wrapper.className = 'flex items-center space-x-2.5 py-1 px-1.5 rounded hover:bg-slate-800/40 cursor-pointer text-slate-300 transition-colors duration-100';

    const input = document.createElement('input');
    input.type = 'checkbox';
    input.value = h;
    input.checked = isActive;
    input.onchange = renderBrouwerChart;
    input.className = 'defect-checkbox h-3.5 w-3.5 rounded bg-slate-950 border-slate-800 accent-zirconia-500';

    const colorSpan = document.createElement('span');
    colorSpan.className = 'inline-block w-2.5 h-2.5 rounded-full flex-shrink-0';
    colorSpan.style.backgroundColor = color;

    const textSpan = document.createElement('span');
    textSpan.className = 'text-xs font-mono font-medium flex-1';
    textSpan.innerHTML = `$${formatKrogerVink(h)}$`;

    wrapper.appendChild(input);
    wrapper.appendChild(colorSpan);
    wrapper.appendChild(textSpan);
    container.appendChild(wrapper);
  });

  renderLatex(container);
}

export function toggleAllDefectSeries(checked) {
  document.querySelectorAll('.defect-checkbox').forEach((cb) => { cb.checked = checked; });
  renderBrouwerChart();
}

export function toggleDominantDefects() {
  const dominant = new Set(['electrons', 'holes', 'VO{2}', 'VM{-4}', 'Oi{-2}', 'IsubO{1}', 'IsubZr{-3}', 'TesubO{2}', 'XesubZr{-4}', 'CssubZr{-3}']);
  document.querySelectorAll('.defect-checkbox').forEach((cb) => {
    cb.checked = dominant.has(cb.value);
  });
  renderBrouwerChart();
}

export function toggleBrouwerSlopes(enabled) {
  showBrouwerSlopes = enabled;
  renderBrouwerChart();
}

export function exportBrouwerCSV() {
  if (!loadedBrouwerData) return;
  const headers = loadedBrouwerData.headers;
  const rows = loadedBrouwerData.points.map((pt) => headers.map((h) => pt[h]));
  exportTableCSV(`${state.currentBrouwerDataset || 'brouwer'}.csv`, headers, rows);
}

export function renderBrouwerChart() {
  if (!loadedBrouwerData || typeof window.Chart === 'undefined') return;

  const { gridColor, textColor, tooltipBg, tooltipTitle, tooltipBody, tooltipBorder } = getChartThemeColors();
  const selectedSeries = Array.from(document.querySelectorAll('.defect-checkbox'))
    .filter((cb) => cb.checked)
    .map((cb) => cb.value);

  const xData = loadedBrouwerData.points.map((p) => p.pO2);
  const datasets = selectedSeries.map((s) => {
    const color = getSeriesColor(s);
    return {
      label: s,
      data: loadedBrouwerData.points.map((p) => ({ x: p.pO2, y: p[s] })),
      borderColor: color,
      backgroundColor: color + '15',
      borderWidth: 2,
      pointRadius: 0,
      pointHoverRadius: 5,
      tension: 0.1,
      fill: false
    };
  });

  if (showBrouwerSlopes) {
    datasets.push(
      {
        label: 'Slope -1/6 (Reducing: VO••, e′)',
        data: [{ x: -35, y: -2.33 }, { x: -17, y: -5.33 }],
        borderColor: '#f59e0b',
        borderWidth: 1.5,
        borderDash: [6, 4],
        pointRadius: 0,
        fill: false
      },
      {
        label: 'Slope +1/6 (Oxidizing: h•)',
        data: [{ x: -17, y: -5.33 }, { x: 0, y: -2.5 }],
        borderColor: '#38bdf8',
        borderWidth: 1.5,
        borderDash: [6, 4],
        pointRadius: 0,
        fill: false
      },
      {
        label: 'Slope +1/3 (Oxidizing: V_Zr′′′′)',
        data: [{ x: -15, y: -6.0 }, { x: 0, y: -1.0 }],
        borderColor: '#ef4444',
        borderWidth: 1.5,
        borderDash: [6, 4],
        pointRadius: 0,
        fill: false
      },
      {
        label: 'Slope -1/4 (Stoichiometric)',
        data: [{ x: -16, y: -4.5 }, { x: -8, y: -6.5 }],
        borderColor: '#a855f7',
        borderWidth: 1.5,
        borderDash: [3, 3],
        pointRadius: 0,
        fill: false
      },
      {
        label: 'Slope +1/4 (Stoichiometric)',
        data: [{ x: -16, y: -6.5 }, { x: -8, y: -4.5 }],
        borderColor: '#a855f7',
        borderWidth: 1.5,
        borderDash: [3, 3],
        pointRadius: 0,
        fill: false
      }
    );
  }

  const canvas = document.getElementById('brouwerChart');
  if (!canvas || !canvas.isConnected) return;
  const ctx = canvas.getContext('2d');
  safeDestroyChart(canvas, brouwerChartInstance);

  brouwerChartInstance = new window.Chart(ctx, {
    type: 'line',
    data: { labels: xData, datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: showBrouwerSlopes,
          position: 'top',
          labels: { color: textColor, boxWidth: 14, font: { size: 10 } }
        },
        tooltip: {
          mode: 'index',
          intersect: false,
          backgroundColor: tooltipBg,
          titleColor: tooltipTitle,
          bodyColor: tooltipBody,
          borderColor: tooltipBorder,
          borderWidth: 1,
          callbacks: {
            title: (items) => (items && items[0] ? `pO₂ = 10^(${items[0].parsed.x.toFixed(1)}) atm` : ''),
            label: (item) => `${KrogerVinkFormatter.format(item.dataset.label, 'unicode')}: ${item.parsed.y.toFixed(2)} log₁₀`
          }
        }
      },
      scales: {
        x: {
          type: 'linear',
          position: 'bottom',
          title: { display: true, text: 'Oxygen Partial Pressure (log₁₀ pO₂ / atm)', color: textColor, font: { size: 11, weight: 'bold' } },
          grid: { color: gridColor },
          ticks: { color: textColor }
        },
        y: {
          title: { display: true, text: 'Concentration (log₁₀ Site Fraction)', color: textColor, font: { size: 11, weight: 'bold' } },
          grid: { color: gridColor },
          ticks: { color: textColor },
          min: -25,
          max: 0
        }
      }
    }
  });

  window.brouwerChartInstance = brouwerChartInstance;
}

export function switchBrouwerSubtab(subtabId) {
  state.activeBrouwerSubtab = subtabId;

  document.querySelectorAll('#tab-brouwer .subtab-btn').forEach((btn) => {
    btn.classList.remove('bg-slate-800', 'text-zirconia-400', 'border-zirconia-500/40', 'shadow-sm');
    btn.classList.add('text-slate-400', 'hover:text-white', 'hover:bg-slate-800/60', 'border-transparent');
  });
  const activeBtn = document.getElementById(`subtab-btn-${subtabId}`);
  if (activeBtn) {
    activeBtn.classList.remove('text-slate-400', 'hover:text-white', 'hover:bg-slate-800/60', 'border-transparent');
    activeBtn.classList.add('bg-slate-800', 'text-zirconia-400', 'border-zirconia-500/40', 'shadow-sm');
  }

  document.querySelectorAll('#tab-brouwer .subtab-view').forEach((view) => {
    view.classList.add('hidden');
  });
  const activeView = document.getElementById(`subtab-view-${subtabId}`);
  if (activeView) activeView.classList.remove('hidden');

  if (subtabId !== 'helmholtz' && typeof window.destroyDftChart === 'function') {
    window.destroyDftChart();
  }

  if (subtabId === 'brouwer') {
    if (!loadedBrouwerData) {
      loadBrouwerDataset(state.currentBrouwerDataset || 'intrinsic_tet');
    } else {
      renderBrouwerChart();
    }
  } else if (subtabId === 'edos') {
    if (typeof window.initEDOSLab === 'function') window.initEDOSLab();
  } else if (subtabId === 'helmholtz') {
    if (typeof window.initHelmholtzSuite === 'function') window.initHelmholtzSuite();
  }

  if (state.activeTab === 'brouwer') {
    syncHashFromState();
  }
  if (activeView) renderLatex(activeView);
}
