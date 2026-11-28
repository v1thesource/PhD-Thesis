/**
 * Temperature-Pressure (T-P) Phase Stability Laboratory + Zr-O Radial Bond Distribution Chart
 */

import { renderLatex } from './latex.js';
import { getChartThemeColors } from './theme.js';
import { loadZrOBondDistances, exportTableCSV } from './data-loader.js';
import { safeDestroyChart } from './brouwer.js';

export const PhaseDiagram = (function () {
  const pdState = {
    p: 2.5,
    t: 650,
    direction: 'equilibrium',
    activePhase: 'tetragonal',
    isDragging: false
  };

  const dims = {
    w: 700,
    h: 420,
    marginLeft: 65,
    marginRight: 35,
    marginTop: 30,
    marginBottom: 50,
    pMin: 0.0,
    pMax: 20.0,
    tMin: 0.0,
    tMax: 3000.0
  };

  const plotW = dims.w - dims.marginLeft - dims.marginRight;
  const plotH = dims.h - dims.marginTop - dims.marginBottom;

  function pToX(p) {
    return dims.marginLeft + ((p - dims.pMin) / (dims.pMax - dims.pMin)) * plotW;
  }

  function tToY(t) {
    return dims.marginTop + plotH - ((t - dims.tMin) / (dims.tMax - dims.tMin)) * plotH;
  }

  function xToP(x) {
    const clampedX = Math.max(dims.marginLeft, Math.min(dims.marginLeft + plotW, x));
    return dims.pMin + ((clampedX - dims.marginLeft) / plotW) * (dims.pMax - dims.pMin);
  }

  function yToT(y) {
    const clampedY = Math.max(dims.marginTop, Math.min(dims.marginTop + plotH, y));
    return dims.tMax - ((clampedY - dims.marginTop) / plotH) * (dims.tMax - dims.tMin);
  }

  function evaluatePhase(p, t, dir) {
    if (t >= 2377 && p <= 5.0) {
      return { id: 'cubic', name: 'Cubic Fluorite', spaceGroup: 'Fm\\bar{3}m', coordZr: '8-fold', coordO: '4-fold tetrahedral', isHysteresis: false, desc: 'High-temperature fluorite phase (stable 2377–2950 K). FCC Zr cations, regular 8-fold cube.' };
    }

    if (t >= 1273 && p >= 12.0) {
      const pCot = 15.5 + 0.009 * (t - 1273);
      if (p >= pCot) {
        return { id: 'cotunnite', name: 'Ortho II (Cotunnite)', spaceGroup: 'Pnma', coordZr: '9-fold', coordO: '4 & 5-fold', isHysteresis: false, desc: 'Ultra-high pressure cotunnite post-fluorite phase (> 15 GPa). Dense tricapped trigonal prism.' };
      }
      return { id: 'hexagonal', name: 'Hexagonal High-P', spaceGroup: 'P6_3/mmc', coordZr: '8-fold', coordO: '4-fold', isHysteresis: false, desc: 'Extreme high-P / high-T hexagonal phase (P > 12 GPa, T > 1273 K).' };
    }

    const pCot = 13.0 + (2.5 / 1273.0) * t;
    if (p >= pCot) {
      return { id: 'cotunnite', name: 'Ortho II (Cotunnite)', spaceGroup: 'Pnma', coordZr: '9-fold', coordO: '4 & 5-fold', isHysteresis: false, desc: 'Ultra-high pressure cotunnite post-fluorite phase (> 15 GPa). Dense tricapped trigonal prism.' };
    }

    if (t < 700 && p >= 3.33) {
      return { id: 'ortho1', name: 'Orthorhombic I', spaceGroup: 'Pbca', coordZr: '7-fold', coordO: '3 & 4-fold', isHysteresis: false, desc: 'Intermediate high-pressure orthorhombic phase (3.5–15 GPa, T < 700 K).' };
    }

    const tEq = 1400.0 - 300.0 * p;
    const tHeat = 1500.0 - 300.0 * p;
    const tCool = 1300.0 - 300.0 * p;
    const inHysteresis = t >= tCool && t <= tHeat && p < 3.33;

    if (dir === 'heating') {
      if (t >= tHeat) {
        return { id: 'tetragonal', name: 'Tetragonal Zirconia', spaceGroup: 'P4_2/nmc', coordZr: '8-fold', coordO: '4-fold', isHysteresis: inHysteresis, desc: 'Heating path above 1500 - 300·P K. 8-fold coordinated tetragonal zirconia.' };
      }
      return { id: 'monoclinic', name: 'Monoclinic Baddeleyite', spaceGroup: 'P2_1/c', coordZr: '7-fold', coordO: '3 & 4-fold', isHysteresis: inHysteresis, desc: 'Heating path below transition. 7-fold coordinated baddeleyite.' };
    }
    if (dir === 'cooling') {
      if (t <= tCool) {
        return { id: 'monoclinic', name: 'Monoclinic Baddeleyite', spaceGroup: 'P2_1/c', coordZr: '7-fold', coordO: '3 & 4-fold', isHysteresis: inHysteresis, desc: 'Cooling path below 1300 - 300·P K. 7-fold coordinated baddeleyite.' };
      }
      return { id: 'tetragonal', name: 'Tetragonal Zirconia', spaceGroup: 'P4_2/nmc', coordZr: '8-fold', coordO: '4-fold', isHysteresis: inHysteresis, desc: 'Cooling path above transition. Metastable tetragonal retained.' };
    }

    if (t >= tEq) {
      return { id: 'tetragonal', name: 'Tetragonal Zirconia', spaceGroup: 'P4_2/nmc', coordZr: '8-fold', coordO: '4-fold', isHysteresis: inHysteresis, desc: 'Autostabilized or high-temperature tetragonal phase (dT/dP = -300 K/GPa).' };
    }
    return { id: 'monoclinic', name: 'Monoclinic Baddeleyite', spaceGroup: 'P2_1/c', coordZr: '7-fold', coordO: '3 & 4-fold', isHysteresis: inHysteresis, desc: 'Ambient ground state baddeleyite with 7-fold Zr coordination and 9° shear.' };
  }

  function renderSvg() {
    const svg = document.getElementById('phase-diagram-svg');
    if (!svg) return;

    const defs = `
      <defs>
        <pattern id="hysteresis-hatch" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="0" y2="8" stroke="#f59e0b" stroke-width="2" opacity="0.4" />
        </pattern>
        <linearGradient id="pwr-box-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.35"/>
          <stop offset="100%" stop-color="#0284c7" stop-opacity="0.15"/>
        </linearGradient>
      </defs>
    `;

    const polyMono = `
      <polygon points="${pToX(0)},${tToY(0)} ${pToX(3.33)},${tToY(0)} ${pToX(3.33)},${tToY(400)} ${pToX(0)},${tToY(1400)}"
               fill="#8b5cf6" fill-opacity="0.22" stroke="#8b5cf6" stroke-width="1.5"/>
      <text class="phase-svg-label phase-svg-mono" x="${pToX(0.8)}" y="${tToY(500)}" fill="#a78bfa" font-size="12" font-weight="bold" font-family="sans-serif">Monoclinic (P2₁/c)</text>
    `;

    const polyHysteresis = `
      <polygon points="${pToX(0)},${tToY(1500)} ${pToX(3.67)},${tToY(400)} ${pToX(3.0)},${tToY(400)} ${pToX(0)},${tToY(1300)}"
               fill="url(#hysteresis-hatch)" stroke="#f59e0b" stroke-width="1" stroke-dasharray="3,3" opacity="0.85"/>
      <text class="phase-svg-label phase-svg-hysteresis" x="${pToX(0.3)}" y="${tToY(1420)}" fill="#f59e0b" font-size="9" font-weight="bold" font-family="sans-serif">200 K Hysteresis</text>
    `;

    const polyTet = `
      <polygon points="${pToX(0)},${tToY(1400)} ${pToX(3.33)},${tToY(400)} ${pToX(3.33)},${tToY(700)} ${pToX(13)},${tToY(700)} ${pToX(15.5)},${tToY(1273)} ${pToX(12)},${tToY(1273)} ${pToX(5)},${tToY(2377)} ${pToX(0)},${tToY(2377)}"
               fill="#0ea5e9" fill-opacity="0.22" stroke="#0ea5e9" stroke-width="1.5"/>
      <text class="phase-svg-label phase-svg-tet" x="${pToX(3.5)}" y="${tToY(1500)}" fill="#38bdf8" font-size="13" font-weight="bold" font-family="sans-serif">Tetragonal (P4₂/nmc)</text>
    `;

    const polyCubic = `
      <polygon points="${pToX(0)},${tToY(2377)} ${pToX(5)},${tToY(2377)} ${pToX(5)},${tToY(3000)} ${pToX(0)},${tToY(3000)}"
               fill="#10b981" fill-opacity="0.22" stroke="#10b981" stroke-width="1.5"/>
      <text class="phase-svg-label phase-svg-cubic" x="${pToX(1.5)}" y="${tToY(2700)}" fill="#34d399" font-size="12" font-weight="bold" font-family="sans-serif">Cubic (Fm3̄m)</text>
    `;

    const polyOrtho1 = `
      <polygon points="${pToX(3.33)},${tToY(0)} ${pToX(13)},${tToY(0)} ${pToX(13)},${tToY(700)} ${pToX(3.33)},${tToY(700)}"
               fill="#f59e0b" fill-opacity="0.20" stroke="#f59e0b" stroke-width="1.5"/>
      <text class="phase-svg-label phase-svg-ortho" x="${pToX(6.0)}" y="${tToY(350)}" fill="#fbbf24" font-size="11" font-weight="bold" font-family="sans-serif">Ortho I (Pbca)</text>
    `;

    const polyCotunnite = `
      <polygon points="${pToX(13)},${tToY(0)} ${pToX(20)},${tToY(0)} ${pToX(20)},${tToY(1473)} ${pToX(15.5)},${tToY(1273)}"
               fill="#f43f5e" fill-opacity="0.22" stroke="#f43f5e" stroke-width="1.5"/>
      <text class="phase-svg-label phase-svg-cotunnite" x="${pToX(15.0)}" y="${tToY(500)}" fill="#fb7185" font-size="11" font-weight="bold" font-family="sans-serif">Cotunnite (Pnma)</text>
    `;

    const polyHex = `
      <polygon points="${pToX(12)},${tToY(1273)} ${pToX(15.5)},${tToY(1273)} ${pToX(20)},${tToY(1473)} ${pToX(20)},${tToY(3000)} ${pToX(5)},${tToY(3000)} ${pToX(5)},${tToY(2377)} ${pToX(12)},${tToY(1273)}"
               fill="#a855f7" fill-opacity="0.20" stroke="#a855f7" stroke-width="1.5"/>
      <text class="phase-svg-label phase-svg-hex" x="${pToX(13.5)}" y="${tToY(2200)}" fill="#c084fc" font-size="10" font-weight="bold" font-family="sans-serif">Hexagonal</text>
    `;

    const pwrX1 = pToX(0);
    const pwrX2 = pToX(2.5);
    const pwrY1 = tToY(650);
    const pwrY2 = tToY(600);
    const pwrBox = `
      <rect x="${pwrX1}" y="${pwrY1}" width="${pwrX2 - pwrX1}" height="${Math.abs(pwrY2 - pwrY1)}"
            fill="url(#pwr-box-grad)" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="4,3" rx="2"/>
      <text class="phase-svg-label phase-svg-pwr" x="${pwrX2 + 8}" y="${pwrY1 + 12}" fill="#38bdf8" font-size="9" font-weight="bold" font-family="sans-serif">
        LWR Operating (600–650 K, ≤ 2.5 GPa)
      </text>
    `;

    let gridLines = '';
    [0, 2.5, 5, 10, 15, 20].forEach((p) => {
      const x = pToX(p);
      const isAuto = p === 2.5;
      gridLines += `
        <line x1="${x}" y1="${dims.marginTop}" x2="${x}" y2="${dims.marginTop + plotH}" stroke="${isAuto ? '#38bdf8' : '#334155'}" stroke-width="${isAuto ? '1.5' : '1'}" stroke-dasharray="${isAuto ? '4,4' : '2,2'}" opacity="${isAuto ? '0.8' : '0.4'}"/>
        <text class="phase-svg-label phase-svg-axis-tick" x="${x}" y="${dims.marginTop + plotH + 18}" fill="${isAuto ? '#38bdf8' : '#94a3b8'}" font-size="10" font-family="monospace" text-anchor="middle">${p}${isAuto ? ' (Autostab)' : ' GPa'}</text>
      `;
    });

    [0, 650, 1205, 1400, 2377, 3000].forEach((t) => {
      const y = tToY(t);
      const isPwr = t === 650;
      gridLines += `
        <line x1="${dims.marginLeft}" y1="${y}" x2="${dims.marginLeft + plotW}" y2="${y}" stroke="${isPwr ? '#38bdf8' : '#334155'}" stroke-width="${isPwr ? '1.5' : '1'}" stroke-dasharray="${isPwr ? '4,4' : '2,2'}" opacity="${isPwr ? '0.8' : '0.4'}"/>
        <text class="phase-svg-label phase-svg-axis-tick" x="${dims.marginLeft - 8}" y="${y + 4}" fill="${isPwr ? '#38bdf8' : '#94a3b8'}" font-size="10" font-family="monospace" text-anchor="end">${t} K</text>
      `;
    });

    const axisTitles = `
      <text class="phase-svg-label phase-svg-axis-title" x="${dims.marginLeft + plotW / 2}" y="${dims.h - 10}" fill="#cbd5e1" font-size="11" font-weight="bold" font-family="sans-serif" text-anchor="middle">Hydrostatic Pressure / Autostabilization Stress (GPa)</text>
      <text class="phase-svg-label phase-svg-axis-title" x="18" y="${dims.marginTop + plotH / 2}" fill="#cbd5e1" font-size="11" font-weight="bold" font-family="sans-serif" text-anchor="middle" transform="rotate(-90 18 ${dims.marginTop + plotH / 2})">Temperature (K)</text>
    `;

    const curX = pToX(pdState.p);
    const curY = tToY(pdState.t);
    const crosshair = `
      <g id="crosshair-group">
        <line id="crosshair-h" x1="${dims.marginLeft}" y1="${curY}" x2="${dims.marginLeft + plotW}" y2="${curY}" stroke="#ffffff" stroke-width="1.5" stroke-dasharray="3,3" opacity="0.8"/>
        <line id="crosshair-v" x1="${curX}" y1="${dims.marginTop}" x2="${curX}" y2="${dims.marginTop + plotH}" stroke="#ffffff" stroke-width="1.5" stroke-dasharray="3,3" opacity="0.8"/>
        <circle id="crosshair-halo" cx="${curX}" cy="${curY}" r="14" fill="#0ea5e9" fill-opacity="0.25"/>
        <circle id="crosshair-dot" cx="${curX}" cy="${curY}" r="6" fill="#0ea5e9" stroke="#ffffff" stroke-width="2"/>
      </g>
    `;

    svg.innerHTML = defs + polyMono + polyTet + polyCubic + polyOrtho1 + polyCotunnite + polyHex + polyHysteresis + pwrBox + gridLines + axisTitles + crosshair;
    attachSvgEvents(svg);
  }

  function attachSvgEvents(svg) {
    function handlePointer(e) {
      const rect = svg.getBoundingClientRect();
      const svgX = ((e.clientX - rect.left) / rect.width) * dims.w;
      const svgY = ((e.clientY - rect.top) / rect.height) * dims.h;
      update(xToP(svgX), yToT(svgY));
    }

    svg.onpointerdown = (e) => {
      pdState.isDragging = true;
      svg.setPointerCapture(e.pointerId);
      handlePointer(e);
    };
    svg.onpointermove = (e) => {
      if (pdState.isDragging) handlePointer(e);
    };
    svg.onpointerup = (e) => {
      pdState.isDragging = false;
      try { svg.releasePointerCapture(e.pointerId); } catch (_) {}
    };
    svg.onpointercancel = () => {
      pdState.isDragging = false;
    };
  }

  function updateAutostabMeter(p, t, phase) {
    if (!phase) phase = evaluatePhase(p, t, pdState.direction);
    const stressRatio = Math.min(1.0, Math.max(0.0, p / 2.5));
    const elStressLabel = document.getElementById('telemetry-stress-label');
    const elStressBar = document.getElementById('telemetry-stress-bar');
    const elAutostabStatus = document.getElementById('telemetry-autostab-status');

    if (elStressLabel) elStressLabel.innerText = `${p.toFixed(1)} / 2.5 GPa`;
    if (elStressBar) elStressBar.style.width = `${(stressRatio * 100).toFixed(0)}%`;

    if (elAutostabStatus) {
      if (phase.id !== 'cotunnite' && p >= 2.5 && t >= 600 && t <= 750) {
        elAutostabStatus.innerHTML = '<i class="fa-solid fa-circle-check text-emerald-400"></i><span class="text-emerald-400">Tetragonal phase autostabilized at reactor operating temperature (650 K).</span>';
      } else if (p < 2.5 && t <= 1205) {
        elAutostabStatus.innerHTML = '<i class="fa-solid fa-triangle-exclamation text-amber-400"></i><span class="text-amber-300">Stress below 2.5 GPa: oxide transforms into monoclinic (dilation & tearing).</span>';
      } else {
        elAutostabStatus.innerHTML = '<i class="fa-solid fa-circle-info text-sky-400"></i><span class="text-sky-300">Phase determined by thermodynamic equilibrium (' + (phase.name || 'ambient') + ').</span>';
      }
    }
  }

  function update(p, t) {
    const fallbackP = typeof pdState.p === 'number' && Number.isFinite(pdState.p) ? pdState.p : 2.5;
    const fallbackT = typeof pdState.t === 'number' && Number.isFinite(pdState.t) ? pdState.t : 650;

    let numP = fallbackP;
    if (typeof p === 'number' && Number.isFinite(p)) numP = p;
    else if (typeof p === 'string' && p.trim() !== '' && Number.isFinite(Number(p))) numP = Number(p);

    let numT = fallbackT;
    if (typeof t === 'number' && Number.isFinite(t)) numT = t;
    else if (typeof t === 'string' && t.trim() !== '' && Number.isFinite(Number(t))) numT = Number(t);

    pdState.p = Math.max(dims.pMin, Math.min(dims.pMax, Math.round(numP * 10) / 10));
    pdState.t = Math.max(dims.tMin, Math.min(dims.tMax, Math.round(numT)));

    const slP = document.getElementById('slider-press');
    const slT = document.getElementById('slider-temp');
    if (slP && slP.value != pdState.p) slP.value = pdState.p;
    if (slT && slT.value != pdState.t) slT.value = pdState.t;

    const txtP = document.getElementById('slider-press-val');
    const txtTK = document.getElementById('slider-temp-k');
    const txtTC = document.getElementById('slider-temp-c');
    if (txtP) txtP.innerText = pdState.p.toFixed(1);
    if (txtTK) txtTK.innerText = pdState.t;
    if (txtTC) txtTC.innerText = Math.round(pdState.t - 273.15);

    const curX = pToX(pdState.p);
    const curY = tToY(pdState.t);
    const chH = document.getElementById('crosshair-h');
    const chV = document.getElementById('crosshair-v');
    const chDot = document.getElementById('crosshair-dot');
    const chHalo = document.getElementById('crosshair-halo');
    if (chH) { chH.setAttribute('y1', curY); chH.setAttribute('y2', curY); }
    if (chV) { chV.setAttribute('x1', curX); chV.setAttribute('x2', curX); }
    if (chDot) { chDot.setAttribute('cx', curX); chDot.setAttribute('cy', curY); }
    if (chHalo) { chHalo.setAttribute('cx', curX); chHalo.setAttribute('cy', curY); }

    const phase = evaluatePhase(pdState.p, pdState.t, pdState.direction);
    pdState.activePhase = phase.id;

    const elName = document.getElementById('telemetry-phase-name');
    const elSg = document.getElementById('telemetry-space-group');
    const elDesc = document.getElementById('telemetry-phase-desc');
    const elCoordZr = document.getElementById('telemetry-coord-zr');
    const elCoordO = document.getElementById('telemetry-coord-o');

    if (elName) elName.innerText = phase.name;
    if (elSg) {
      elSg.innerText = `$${phase.spaceGroup}$`;
      if (elSg.parentElement) renderLatex(elSg.parentElement);
    }
    if (elDesc) elDesc.innerText = phase.desc;
    if (elCoordZr) elCoordZr.innerText = phase.coordZr;
    if (elCoordO) elCoordO.innerText = phase.coordO;

    updateAutostabMeter(pdState.p, pdState.t, phase);

    const elHystCard = document.getElementById('telemetry-hysteresis-card');
    if (elHystCard) {
      elHystCard.classList.toggle('hidden', !phase.isHysteresis);
    }
  }

  function setPreset(presetId) {
    const presets = {
      pwr_autostab: { p: 2.5, t: 650, dir: 'equilibrium' },
      stress_relief: { p: 0.0, t: 650, dir: 'cooling' },
      ambient: { p: 0.0, t: 298, dir: 'equilibrium' },
      high_t_tet: { p: 0.0, t: 1500, dir: 'equilibrium' },
      cubic: { p: 0.0, t: 2500, dir: 'equilibrium' },
      cotunnite: { p: 18.0, t: 300, dir: 'equilibrium' }
    };
    const sel = presets[presetId];
    if (sel) {
      pdState.direction = sel.dir;
      update(sel.p, sel.t);
    }
  }

  function setPath(path) {
    pdState.direction = path;
    ['equilibrium', 'heating', 'cooling'].forEach((p) => {
      const btn = document.getElementById(`btn-path-${p}`);
      if (btn) {
        if (p === path) {
          btn.classList.add('bg-zirconia-500', 'text-white', 'font-semibold');
          btn.classList.remove('text-slate-400');
        } else {
          btn.classList.remove('bg-zirconia-500', 'text-white', 'font-semibold');
          btn.classList.add('text-slate-400');
        }
      }
    });
    update(pdState.p, pdState.t);
  }

  function linkTo3DViewer() {
    if (window.Lattice3D && typeof window.Lattice3D.setPolymorph === 'function') {
      window.Lattice3D.setPolymorph(pdState.activePhase);
    }
    if (typeof window.switchTab === 'function') {
      window.switchTab('overview');
    }
  }

  function init() {
    renderSvg();
    update(pdState.p, pdState.t);

    const slP = document.getElementById('slider-press');
    const slT = document.getElementById('slider-temp');
    if (slP && !slP.dataset.bound) {
      slP.dataset.bound = 'true';
      slP.addEventListener('input', (e) => {
        update(parseFloat(e.target.value), pdState.t);
      });
    }
    if (slT && !slT.dataset.bound) {
      slT.dataset.bound = 'true';
      slT.addEventListener('input', (e) => {
        update(pdState.p, parseFloat(e.target.value));
      });
    }

    renderZrOBondChart();
  }

  return {
    init,
    update,
    updateAutostabMeter,
    setPreset,
    setPath,
    linkTo3DViewer,
    getState: () => ({ ...pdState })
  };
})();

let bondChartInstance = null;
const activeBondPhases = { monoclinic: true, tetragonal: true, cubic: true };

export async function toggleBondPhase(phaseKey) {
  if (!(phaseKey in activeBondPhases)) return;
  activeBondPhases[phaseKey] = !activeBondPhases[phaseKey];
  const btn = document.getElementById(`btn-bond-phase-${phaseKey}`);
  if (btn) {
    btn.setAttribute('aria-pressed', String(activeBondPhases[phaseKey]));
    btn.classList.toggle('opacity-50', !activeBondPhases[phaseKey]);
  }
  await renderZrOBondChart();
}

export async function exportZrOBondCSV() {
  const data = await loadZrOBondDistances();
  exportTableCSV(
    'zro2_zr_o_bond_distances.csv',
    ['distance_A', 'monoclinic_occ', 'tetragonal_occ', 'cubic_occ'],
    data.map((r) => [r.dist, r.monoclinic, r.tetragonal, r.cubic])
  );
}

export async function renderZrOBondChart() {
  const canvas = document.getElementById('zrOBondChart');
  if (!canvas || typeof window.Chart === 'undefined') return;
  const rows = await loadZrOBondDistances();
  if (!canvas.isConnected) return;

  const { gridColor, textColor, tooltipBg, tooltipTitle, tooltipBody, tooltipBorder } = getChartThemeColors();
  safeDestroyChart(canvas, bondChartInstance);

  const datasets = [];
  if (activeBondPhases.monoclinic) {
    datasets.push({
      label: 'Monoclinic (7-fold, mean 2.31 Å)',
      data: rows.map((r) => ({ x: r.dist, y: r.monoclinic })),
      borderColor: '#8b5cf6',
      backgroundColor: 'rgba(139, 92, 246, 0.16)',
      borderWidth: 2,
      pointRadius: 0,
      fill: true,
      tension: 0.25
    });
  }
  if (activeBondPhases.tetragonal) {
    datasets.push({
      label: 'Tetragonal (4+4 split: 2.08 Å & 2.44 Å)',
      data: rows.map((r) => ({ x: r.dist, y: r.tetragonal })),
      borderColor: '#0ea5e9',
      backgroundColor: 'rgba(14, 165, 233, 0.16)',
      borderWidth: 2.2,
      borderDash: [5, 3],
      pointRadius: 0,
      fill: true,
      tension: 0.25
    });
  }
  if (activeBondPhases.cubic) {
    datasets.push({
      label: 'Cubic Fluorite (8-fold uniform @ 2.22 Å)',
      data: rows.map((r) => ({ x: r.dist, y: r.cubic })),
      borderColor: '#10b981',
      backgroundColor: 'rgba(16, 185, 129, 0.16)',
      borderWidth: 2.2,
      borderDash: [2, 2],
      pointRadius: 0,
      fill: true,
      tension: 0.25
    });
  }

  bondChartInstance = new window.Chart(canvas.getContext('2d'), {
    type: 'line',
    data: { datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { display: true, position: 'top', labels: { color: textColor, font: { size: 11 } } },
        tooltip: {
          backgroundColor: tooltipBg,
          titleColor: tooltipTitle,
          bodyColor: tooltipBody,
          borderColor: tooltipBorder,
          borderWidth: 1,
          callbacks: {
            title: (items) => `Zr–O Distance: ${Number(items[0].parsed.x).toFixed(3)} Å`,
            label: (item) => `${item.dataset.label.split(' (')[0]}: ${item.parsed.y.toFixed(1)}`
          }
        }
      },
      scales: {
        x: {
          type: 'linear',
          min: 2.0,
          max: 2.5,
          title: { display: true, text: 'Nearest-Neighbour Zr–O Bond Distance (Å)', color: textColor, font: { size: 11, weight: 'bold' } },
          grid: { color: gridColor },
          ticks: { color: textColor }
        },
        y: {
          min: 0,
          max: 140,
          title: { display: true, text: 'Relative Bond Occurrence Density', color: textColor, font: { size: 11, weight: 'bold' } },
          grid: { color: gridColor },
          ticks: { color: textColor }
        }
      }
    }
  });
}
