/**
 * Electronic Density of States (eDOS) Laboratory
 */

import { getChartThemeColors } from './theme.js';
import { fetchText, exportTableCSV } from './data-loader.js';
import { safeDestroyChart } from './brouwer.js';

let edosRawData = null;
let edosActivePhase = 'all';
let edosAlignmentMode = 'dft';
let edosCursorEnergy = 7.30;
let edosChartInstance = null;

export function parseEDOSData(rawText) {
  const lines = rawText.trim().split(/\r?\n/);
  const mono = [];
  const tet = [];
  const cubic = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;
    const parts = line.includes('\t') ? line.split('\t') : line.trim().split(/\s+/);

    if (parts.length > 1 && parts[0].trim() !== '' && parts[1].trim() !== '') {
      const x = parseFloat(parts[0]);
      const y = parseFloat(parts[1]);
      if (!isNaN(x) && !isNaN(y)) mono.push({ x, y });
    }
    if (parts.length > 3 && parts[2].trim() !== '' && parts[3].trim() !== '') {
      const x = parseFloat(parts[2]);
      const y = parseFloat(parts[3]);
      if (!isNaN(x) && !isNaN(y)) tet.push({ x, y });
    }
    if (parts.length > 5 && parts[4].trim() !== '' && parts[5].trim() !== '') {
      const x = parseFloat(parts[4]);
      const y = parseFloat(parts[5]);
      if (!isNaN(x) && !isNaN(y)) cubic.push({ x, y });
    }
  }

  return {
    monoclinic: { points: mono, vbm: 7.051952, cbm: 10.501952, dftGap: 3.45, exptGap: 5.83, scissorsShift: 2.38 },
    tetragonal: { points: tet, vbm: 7.495336, cbm: 11.495336, dftGap: 4.00, exptGap: 5.78, scissorsShift: 1.78 },
    cubic: { points: cubic, vbm: 8.526557, cbm: 12.076557, dftGap: 3.55, exptGap: 6.10, scissorsShift: 2.55 }
  };
}

export async function initEDOSLab() {
  if (!edosRawData) {
    try {
      const text = await fetchText('dat/eDOS.dat');
      edosRawData = parseEDOSData(text);
    } catch (e) {
      console.error(e);
      return;
    }
  }
  renderEDOSChart();
  updateEDOSCursorReadouts(edosCursorEnergy);
}

export function getTransformedPoints(phaseKey) {
  const data = edosRawData ? edosRawData[phaseKey] : null;
  if (!data) return [];
  if (edosAlignmentMode === 'vbm') {
    return data.points.map((p) => ({ x: p.x - data.vbm, y: p.y }));
  }
  if (edosAlignmentMode === 'scissors') {
    const shift = data.scissorsShift !== undefined ? data.scissorsShift : (data.exptGap - data.dftGap);
    return data.points.map((p) => ({
      x: p.x >= data.cbm - 1e-5 ? p.x + shift : p.x,
      y: p.y
    }));
  }
  return data.points;
}

export function getEDOSBandBoundaries(phaseKey, mode) {
  const phase = phaseKey && phaseKey !== 'all' && edosRawData && edosRawData[phaseKey]
    ? phaseKey
    : 'monoclinic';
  const data = edosRawData ? edosRawData[phase] : null;
  const vbm = data ? data.vbm : 7.051952;
  const cbm = data ? data.cbm : 10.501952;
  const dftGap = data ? data.dftGap : 3.45;
  const exptGap = data ? data.exptGap : 5.83;
  const shift = data ? (data.scissorsShift !== undefined ? data.scissorsShift : exptGap - dftGap) : 2.38;

  if (mode === 'vbm') {
    return { valenceMax: 0.05, gapStart: 0.0, gapEnd: dftGap, conductionMin: dftGap, gapWidth: dftGap };
  }
  if (mode === 'scissors') {
    return { valenceMax: vbm, gapStart: vbm, gapEnd: cbm + shift, conductionMin: cbm + shift, gapWidth: exptGap };
  }
  return { valenceMax: vbm, gapStart: vbm, gapEnd: cbm, conductionMin: cbm, gapWidth: dftGap };
}

export function setEDOSPhase(phaseKey) {
  edosActivePhase = phaseKey;
  document.querySelectorAll('.edos-phase-btn').forEach((btn) => {
    btn.className = 'edos-phase-btn text-left px-2.5 py-2 rounded-lg text-xs font-semibold bg-slate-800 text-slate-400 hover:text-white';
  });
  const activeBtn = document.getElementById(`btn-edos-phase-${phaseKey}`);
  if (activeBtn) {
    activeBtn.className = 'edos-phase-btn text-left px-2.5 py-2 rounded-lg text-xs font-semibold bg-zirconia-600 text-white shadow';
  }
  renderEDOSChart();
  updateEDOSCursorReadouts(edosCursorEnergy);
}

export function setEDOSAlignment(mode) {
  edosAlignmentMode = mode;
  document.querySelectorAll('.edos-align-btn').forEach((btn) => {
    btn.className = 'edos-align-btn w-full text-left px-3 py-2 rounded-lg text-xs font-semibold bg-slate-800 text-slate-400 hover:text-white';
  });
  const activeBtn = document.getElementById(`btn-edos-align-${mode}`);
  if (activeBtn) {
    activeBtn.className = 'edos-align-btn w-full text-left px-3 py-2 rounded-lg text-xs font-semibold bg-nuclear-600 text-white shadow';
  }

  const slider = document.getElementById('edos-energy-slider');
  if (slider) {
    if (mode === 'scissors') {
      slider.min = 0; slider.max = 18; slider.value = 8.5; edosCursorEnergy = 8.5;
    } else if (mode === 'vbm') {
      slider.min = -6; slider.max = 8; slider.value = 0.0; edosCursorEnergy = 0.0;
    } else {
      slider.min = 0; slider.max = 16; slider.value = 7.3; edosCursorEnergy = 7.3;
    }
  }

  renderEDOSChart();
  updateEDOSCursorReadouts(edosCursorEnergy);
}

function interpolateDOS(points, targetX) {
  if (!points || points.length === 0) return 0;
  if (targetX <= points[0].x) return points[0].y;
  if (targetX >= points[points.length - 1].x) return points[points.length - 1].y;

  let low = 0;
  let high = points.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (points[mid].x < targetX) low = mid + 1;
    else high = mid - 1;
  }

  const i0 = Math.max(0, low - 1);
  const i1 = Math.min(points.length - 1, low);
  if (i0 === i1) return points[i0].y;

  const p0 = points[i0];
  const p1 = points[i1];
  const t = (targetX - p0.x) / (p1.x - p0.x);
  return Math.max(0, p0.y + t * (p1.y - p0.y));
}

export function updateEDOSCursorReadouts(energy) {
  let parsed = parseFloat(energy);
  if (isNaN(parsed) || !isFinite(parsed)) parsed = 0.0;
  edosCursorEnergy = parsed;

  const valEl = document.getElementById('edos-cursor-val');
  if (valEl) valEl.innerText = `${edosCursorEnergy.toFixed(2)} eV`;
  if (!edosRawData) return;

  const monoDOS = interpolateDOS(getTransformedPoints('monoclinic'), edosCursorEnergy);
  const tetDOS = interpolateDOS(getTransformedPoints('tetragonal'), edosCursorEnergy);
  const cubicDOS = interpolateDOS(getTransformedPoints('cubic'), edosCursorEnergy);

  const elM = document.getElementById('edos-readout-mono');
  const elT = document.getElementById('edos-readout-tet');
  const elC = document.getElementById('edos-readout-cubic');
  if (elM) elM.innerText = monoDOS.toFixed(3);
  if (elT) elT.innerText = tetDOS.toFixed(3);
  if (elC) elC.innerText = cubicDOS.toFixed(3);

  const badgeEl = document.getElementById('edos-band-state-badge');
  if (badgeEl) {
    const bounds = getEDOSBandBoundaries(edosActivePhase, edosAlignmentMode);
    if (edosCursorEnergy <= bounds.valenceMax) {
      badgeEl.innerText = 'Valence Band Maximum (O 2p)';
      badgeEl.className = 'px-2 py-1 rounded text-[11px] font-semibold bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300 border border-violet-300 dark:border-violet-500/30';
    } else if (edosCursorEnergy < bounds.conductionMin) {
      badgeEl.innerText = 'Forbidden Band Gap (Insulating)';
      badgeEl.className = 'px-2 py-1 rounded text-[11px] font-semibold bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300 border border-amber-300 dark:border-amber-500/30';
    } else {
      badgeEl.innerText = 'Conduction Band (Empty Zr 4d)';
      badgeEl.className = 'px-2 py-1 rounded text-[11px] font-semibold bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/30';
    }
  }

  if (edosChartInstance) {
    edosChartInstance.update('none');
  }
}

export function exportEDOSCSV() {
  if (!edosRawData) return;
  const mono = getTransformedPoints('monoclinic');
  const tet = getTransformedPoints('tetragonal');
  const cubic = getTransformedPoints('cubic');
  const n = Math.max(mono.length, tet.length, cubic.length);
  const rows = [];
  for (let i = 0; i < n; i++) {
    rows.push([
      mono[i]?.x ?? '', mono[i]?.y ?? '',
      tet[i]?.x ?? '', tet[i]?.y ?? '',
      cubic[i]?.x ?? '', cubic[i]?.y ?? ''
    ]);
  }
  exportTableCSV(
    `zro2_edos_${edosAlignmentMode}.csv`,
    ['mono_E_eV', 'mono_DOS', 'tet_E_eV', 'tet_DOS', 'cubic_E_eV', 'cubic_DOS'],
    rows
  );
}

export function renderEDOSChart() {
  if (!edosRawData || typeof window.Chart === 'undefined') return;
  const { isDark, gridColor, textColor, tooltipBg, tooltipTitle, tooltipBody, tooltipBorder } = getChartThemeColors();

  const canvas = document.getElementById('edosChart');
  if (!canvas || !canvas.isConnected) return;
  const ctx = canvas.getContext('2d');

  safeDestroyChart(canvas, edosChartInstance);
  edosChartInstance = null;

  const allDatasets = [
    { key: 'monoclinic', label: 'Monoclinic (P2₁/c)', data: getTransformedPoints('monoclinic'), borderColor: '#8b5cf6', backgroundColor: 'rgba(139, 92, 246, 0.08)', borderWidth: 2, pointRadius: 0, tension: 0.1, fill: true },
    { key: 'tetragonal', label: 'Tetragonal (P4₂/nmc)', data: getTransformedPoints('tetragonal'), borderColor: '#0284c7', backgroundColor: 'rgba(2, 132, 199, 0.08)', borderWidth: 2, borderDash: [5, 3], pointRadius: 0, tension: 0.1, fill: true },
    { key: 'cubic', label: 'Cubic (Fm3̄m)', data: getTransformedPoints('cubic'), borderColor: '#10b981', backgroundColor: 'rgba(16, 185, 129, 0.08)', borderWidth: 2, borderDash: [2, 2], pointRadius: 0, tension: 0.1, fill: true }
  ];

  const filteredDatasets = edosActivePhase === 'all' ? allDatasets : allDatasets.filter((d) => d.key === edosActivePhase);

  const edosPlugin = {
    id: 'edosCanvasShadingAndCursor',
    beforeDatasetsDraw(chart) {
      const { ctx: c, chartArea, scales: { x } } = chart;
      if (!chartArea || !x) return;

      const bounds = getEDOSBandBoundaries(edosActivePhase, edosAlignmentMode);
      const px0 = x.getPixelForValue(bounds.gapStart);
      const px1 = x.getPixelForValue(bounds.gapEnd);

      if (px0 !== undefined && px1 !== undefined && !isNaN(px0) && !isNaN(px1)) {
        const left = Math.max(chartArea.left, Math.min(px0, px1));
        const right = Math.min(chartArea.right, Math.max(px0, px1));
        if (right > left) {
          c.save();
          c.fillStyle = isDark ? 'rgba(56, 189, 248, 0.07)' : 'rgba(2, 132, 199, 0.07)';
          c.fillRect(left, chartArea.top, right - left, chartArea.bottom - chartArea.top);

          if (px1 >= chartArea.left && px1 <= chartArea.right) {
            c.strokeStyle = isDark ? 'rgba(56, 189, 248, 0.4)' : 'rgba(2, 132, 199, 0.4)';
            c.setLineDash([4, 4]);
            c.lineWidth = 1;
            c.beginPath();
            c.moveTo(px1, chartArea.top);
            c.lineTo(px1, chartArea.bottom);
            c.stroke();
          }

          if (bounds.gapStart !== 0 && px0 >= chartArea.left && px0 <= chartArea.right) {
            c.strokeStyle = isDark ? 'rgba(56, 189, 248, 0.4)' : 'rgba(2, 132, 199, 0.4)';
            c.setLineDash([4, 4]);
            c.lineWidth = 1;
            c.beginPath();
            c.moveTo(px0, chartArea.top);
            c.lineTo(px0, chartArea.bottom);
            c.stroke();
          }

          c.font = '10px monospace';
          c.fillStyle = isDark ? '#38bdf8' : '#0284c7';
          let labelText = `Band Gap: ${bounds.gapWidth.toFixed(2)} eV`;
          if (edosAlignmentMode === 'scissors') labelText = `Scissors Gap: ${bounds.gapWidth.toFixed(2)} eV`;
          else if (edosAlignmentMode === 'dft') labelText = `DFT Gap: ${bounds.gapWidth.toFixed(2)} eV`;
          c.fillText(labelText, left + 4, chartArea.top + 16);
          c.restore();
        }
      }
    },
    afterDatasetsDraw(chart) {
      const { ctx: c, chartArea, scales: { x } } = chart;
      if (!chartArea || !x) return;
      const xPos = x.getPixelForValue(edosCursorEnergy);
      if (xPos >= chartArea.left && xPos <= chartArea.right) {
        c.save();
        c.strokeStyle = '#ef4444';
        c.lineWidth = 1.5;
        c.setLineDash([5, 3]);
        c.beginPath();
        c.moveTo(xPos, chartArea.top);
        c.lineTo(xPos, chartArea.bottom);
        c.stroke();

        c.font = 'bold 10px monospace';
        c.fillStyle = '#ef4444';
        c.fillText(`E* = ${edosCursorEnergy.toFixed(2)} eV`, xPos + 4, chartArea.top + 32);
        c.restore();
      }
    }
  };

  const xMax = edosAlignmentMode === 'scissors' ? 18 : 16;

  edosChartInstance = new window.Chart(ctx, {
    type: 'line',
    data: { datasets: filteredDatasets },
    plugins: [edosPlugin],
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: true, position: 'top', labels: { color: textColor, font: { size: 11 } } },
        tooltip: {
          mode: 'index',
          intersect: false,
          backgroundColor: tooltipBg,
          titleColor: tooltipTitle,
          bodyColor: tooltipBody,
          borderColor: tooltipBorder,
          borderWidth: 1,
          callbacks: {
            title: (items) => `Energy: ${items[0].parsed.x.toFixed(2)} eV`,
            label: (item) => `${item.dataset.label}: ${item.parsed.y.toFixed(3)} states/eV`
          }
        }
      },
      scales: {
        x: {
          type: 'linear',
          position: 'bottom',
          min: edosAlignmentMode === 'vbm' ? -6 : 0,
          max: edosAlignmentMode === 'vbm' ? 8 : xMax,
          title: {
            display: true,
            text: edosAlignmentMode === 'vbm'
              ? 'Energy relative to VBM E - E_VBM (eV)'
              : (edosAlignmentMode === 'scissors' ? 'Scissors-Shifted Absolute Energy E (eV)' : 'DFT Absolute Energy E (eV)'),
            color: textColor,
            font: { size: 11, weight: 'bold' }
          },
          grid: { color: gridColor },
          ticks: { color: textColor }
        },
        y: {
          min: 0,
          max: 13,
          title: { display: true, text: 'Density of States g(E) (states / eV / cell)', color: textColor, font: { size: 11, weight: 'bold' } },
          grid: { color: gridColor },
          ticks: { color: textColor }
        }
      }
    }
  });

  window.edosChartInstance = edosChartInstance;
}
