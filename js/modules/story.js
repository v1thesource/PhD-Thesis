/**
 * 5-Act Interactive Guided Narrative ("From Fission to Fracture")
 * Connects nuclear physics, crystallography, CASTEP DFT, radioparagenesis, and I-SCC cracking.
 */

import { state, announce } from './state.js';
import { renderLatex } from './latex.js';
import { Lattice3D, applyTransmutationStep, setSublatticePathway } from './lattice3d.js';

let storyAudienceMode = 'plain'; // 'plain' | 'specialist'

export const STORY_ACTS = [
  {
    id: 0,
    badge: 'Act 1 of 5 · Cladding Barrier',
    title: 'The Protective Ceramic Shield',
    plainSummary:
      'Before a nuclear fuel rod enters the reactor, air forms a thin internal layer of zirconia (ZrO₂) inside the zirconium alloy tube. Under reactor pressure, compressive stress locks this oxide into a dense tetragonal crystal shield.',
    specialistSummary:
      'Air-formed inner ZrO₂ (~1–2 μm, Pilling-Bedworth ratio 1.57) experiences up to 2.5 GPa inward compressive stress, autostabilizing the $P4_2/nmc$ tetragonal polymorph at $650\\text{ K}$ ($dT/dP = -300\\text{ K/GPa}$) instead of monoclinic $P2_1/c$.',
    keyMetric: '2.5 GPa Compressive Lock',
    metricNote: 'Tetragonal P4₂/nmc stabilized at 650 K',
    deepDiveLabel: 'Explore T–P Phase Diagram',
    deepDiveAction: () => {
      if (window.switchTab) window.switchTab('polymorph');
      if (window.PhaseDiagram?.setPreset) window.PhaseDiagram.setPreset('pwr_autostab');
    },
    polymorph: 'tetragonal',
    sublattice: 'hybrid',
    step: 0,
    svgScene: 'shield'
  },
  {
    id: 1,
    badge: 'Act 2 of 5 · Fission Recoil',
    title: 'Fission Implantation of Tellurium',
    plainSummary:
      'When uranium-235 splits inside the fuel pellet, heavy fission fragments shoot outward up to ~8 μm into the ceramic oxide barrier. Neutron-rich Tellurium settles quietly into empty Oxygen lattice sites with minimal strain.',
    specialistSummary:
      'Bimodal $^{235}\\text{U}$ thermal fission peaks near $A \\approx 131\\text{–}135$ ($\\approx 6.54\\%$ at $A=135$). SRIM/TRIM ranges confirm $\\sim 8\\ \\mu\\text{m}$ recoil implantation into $\\text{ZrO}_2$, where chalcogen $\\text{Te}_{\\text{O}}^{\\bullet\\bullet}$ favors oxygen vacancies ($\\Delta V_{\\text{uncorr}} = 2.74\\text{ \\AA}^3$, $0.00\\%$ baseline strain).',
    keyMetric: '6.54% Mass-135 Yield',
    metricNote: 'Te implanted ~8 μm on O sites (0.00% strain)',
    deepDiveLabel: 'Inspect Fission Yields',
    deepDiveAction: () => {
      if (window.switchTab) window.switchTab('calculator');
      if (window.switchReactorSubtab) window.switchReactorSubtab('yields');
    },
    polymorph: 'tetragonal',
    sublattice: 'hybrid',
    step: 0,
    svgScene: 'implant'
  },
  {
    id: 2,
    badge: 'Act 3 of 5 · Radioparagenesis',
    title: 'Beta Decay Blows Up the Lattice',
    plainSummary:
      'Implanted Tellurium does not stay Tellurium for long: within minutes to hours it beta-decays into Iodine and then oversized Xenon gas trapped inside a rigid crystal pocket. Local lattice stress skyrockets from 0.8 GPa to 13.5 GPa.',
    specialistSummary:
      "Radioparagenesis ($^{135}\\text{Te} \\xrightarrow{19\\text{ s}} {}^{135}\\text{I} \\xrightarrow{6.57\\text{ h}} {}^{135}\\text{Xe} \\xrightarrow{9.14\\text{ h}} {}^{135}\\text{Cs}$) forces huge closed-shell $\\text{Xe}_{\\text{Zr}}''''$ into cation cages ($+115.50\\text{ \\AA}^3$ App. C / $+32.48\\text{ \\AA}^3$ Goyal), surging internal stress to $+13.53\\text{ GPa}$ ($42\\%$ strain).",
    keyMetric: '+13.53 GPa Peak Stress',
    metricNote: 'Xe forces 42% strain spike (Te → I → Xe)',
    deepDiveLabel: 'Step 3D Lattice Below',
    deepDiveAction: () => {
      const target = document.getElementById('lattice-3d-container');
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    },
    polymorph: 'tetragonal',
    sublattice: 'hybrid',
    step: 2,
    svgScene: 'strain'
  },
  {
    id: 3,
    badge: 'Act 4 of 5 · Quantum DFT',
    title: 'Defect Equilibria in CASTEP',
    plainSummary:
      'Supercomputer quantum simulations (CASTEP DFT across 96–108 atom cells) track which chemical charge states iodine prefers across oxygen-rich vs metal-rich zones, showing where oxide chemistry can—and cannot—buffer iodine.',
    specialistSummary:
      "PBE-GGA CASTEP ($E_{\\text{cut}} = 600\\text{ eV}$) + Brouwer mass-action equilibria across 16 thermodynamic regimes reveal $\\text{I}_{\\text{O}}^{\\bullet}$ and $\\text{I}_{i}'$ dominate across $p_{\\text{O}_2}$, with tetragonal iodine solubility dropping sharply under oxidizing conditions.",
    keyMetric: '96–108 Atom Supercells',
    metricNote: '31 CASTEP DFT & Brouwer datasets',
    deepDiveLabel: 'Open Brouwer & DFT Lab',
    deepDiveAction: () => {
      if (window.switchTab) window.switchTab('brouwer');
    },
    polymorph: 'monoclinic',
    sublattice: 'hybrid',
    step: 1,
    svgScene: 'dft'
  },
  {
    id: 4,
    badge: 'Act 5 of 5 · Cladding Failure',
    title: 'Microcracks & Iodine Corrosion',
    plainSummary:
      'Unlike the outer water-facing oxide, the fuel-facing oxide has almost no oxygen supply to heal itself. Accumulated Te→I→Xe→Cs mismatch cracks the ceramic shield, letting corrosive iodine attack bare zirconium metal.',
    specialistSummary:
      'Oxygen-starved inner oxide cannot regrow after stress-induced surface nucleation. Once microcracks breach the barrier, steady-state reactor iodine ($\\sim 1.3\\text{ g}$ per assembly) drives Van Arkel $\\text{Zr} + 2\\text{I}_2 \\rightleftharpoons \\text{ZrI}_4(g)$ stress corrosion cracking (I-SCC) during power ramps.',
    keyMetric: '~1.3 g Iodine / Assembly',
    metricNote: 'Van Arkel ZrI₄ pathway opens on crack initiation',
    deepDiveLabel: 'Run Power Ramp Kinetics',
    deepDiveAction: () => {
      if (window.switchTab) window.switchTab('calculator');
      if (window.switchReactorSubtab) window.switchReactorSubtab('kinetics');
    },
    polymorph: 'tetragonal',
    sublattice: 'hybrid',
    step: 3,
    svgScene: 'crack'
  }
];

function buildCladdingSvg(sceneType) {
  const showImplant = sceneType !== 'shield';
  const showStrain = sceneType === 'strain' || sceneType === 'dft' || sceneType === 'crack';
  const showCrack = sceneType === 'crack';
  const showDft = sceneType === 'dft';

  return `
    <svg viewBox="0 0 420 190" class="w-full h-auto rounded-xl border border-slate-800 bg-slate-950" role="img" aria-label="Fuel pellet to cladding cross-section schematic for ${sceneType}">
      <defs>
        <linearGradient id="fuelGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#451a03"/>
          <stop offset="100%" stop-color="#9a3412"/>
        </linearGradient>
        <linearGradient id="oxideGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#0284c7" stop-opacity="0.65"/>
          <stop offset="100%" stop-color="#0369a1" stop-opacity="0.85"/>
        </linearGradient>
        <linearGradient id="cladGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#334155"/>
          <stop offset="100%" stop-color="#475569"/>
        </linearGradient>
      </defs>

      <!-- UO2 Pellet -->
      <rect x="8" y="18" width="102" height="142" rx="6" fill="url(#fuelGrad)" stroke="#ea580c" stroke-opacity="0.5"/>
      <text x="59" y="42" text-anchor="middle" fill="#fed7aa" font-size="11" font-weight="bold">UO₂ Fuel</text>
      <text x="59" y="57" text-anchor="middle" fill="#fdba74" font-size="9">Fission Source</text>

      <!-- He Gas Gap -->
      <rect x="114" y="18" width="52" height="142" rx="4" fill="#0f172a" stroke="#334155" stroke-dasharray="3,3"/>
      <text x="140" y="42" text-anchor="middle" fill="#94a3b8" font-size="9" font-weight="bold">He Gap</text>
      <text x="140" y="55" text-anchor="middle" fill="#64748b" font-size="8">O₂-starved</text>

      <!-- Inner Zirconia Oxide -->
      <rect x="170" y="18" width="88" height="142" rx="4" fill="url(#oxideGrad)" stroke="#38bdf8" stroke-width="1.5"/>
      <text x="214" y="38" text-anchor="middle" fill="#e0f2fe" font-size="10" font-weight="bold">Inner ZrO₂</text>
      <text x="214" y="51" text-anchor="middle" fill="#bae6fd" font-size="8">t-ZrO₂ (~2 μm)</text>

      <!-- Bare Zircaloy Metal -->
      <rect x="262" y="18" width="150" height="142" rx="6" fill="url(#cladGrad)" stroke="#94a3b8" stroke-opacity="0.45"/>
      <text x="337" y="42" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="bold">Zircaloy Cladding</text>
      <text x="337" y="57" text-anchor="middle" fill="#cbd5e1" font-size="9">Bare Zr Metal Substrate</text>

      <!-- Act-specific dynamics -->
      ${sceneType === 'shield' ? `
        <path d="M 260 88 L 240 88 M 246 83 L 240 88 L 246 93" stroke="#38bdf8" stroke-width="2" fill="none"/>
        <path d="M 172 88 L 192 88 M 186 83 L 192 88 L 186 93" stroke="#38bdf8" stroke-width="2" fill="none"/>
        <text x="214" y="114" text-anchor="middle" fill="#e0f2fe" font-size="9" font-weight="bold">2.5 GPa</text>
        <text x="214" y="126" text-anchor="middle" fill="#bae6fd" font-size="8">Autostabilized</text>
      ` : ''}

      ${showImplant ? `
        <path d="M 92 92 L 196 92" stroke="#fb923c" stroke-width="2" stroke-dasharray="4,3"/>
        <polygon points="196,88 205,92 196,96" fill="#fb923c"/>
        <text x="140" y="84" text-anchor="middle" fill="#fdba74" font-size="8.5" font-weight="bold">~8 μm recoil</text>
        <circle cx="212" cy="92" r="7" fill="#fb923c" stroke="#fff" stroke-width="1"/>
        <text x="212" y="95" text-anchor="middle" fill="#0f172a" font-size="8" font-weight="bold">Te</text>
      ` : ''}

      ${showStrain ? `
        <circle cx="212" cy="92" r="19" fill="#ef4444" fill-opacity="0.22" stroke="#f87171" stroke-dasharray="3,2"/>
        <circle cx="212" cy="92" r="11" fill="${sceneType === 'strain' ? '#38bdf8' : (sceneType === 'crack' ? '#10b981' : '#a855f7')}" stroke="#fff" stroke-width="1.2"/>
        <text x="212" y="95" text-anchor="middle" fill="#0f172a" font-size="8.5" font-weight="bold">${sceneType === 'strain' ? 'Xe' : (sceneType === 'crack' ? 'Cs' : 'I')}</text>
        <text x="214" y="130" text-anchor="middle" fill="#fecaca" font-size="8.5" font-weight="bold">${sceneType === 'strain' ? '+13.53 GPa!' : (showDft ? 'I⁺ / I⁻ Equilibria' : 'Strain Nucleation')}</text>
      ` : ''}

      ${showCrack ? `
        <path d="M 170 105 L 195 100 L 214 114 L 240 108 L 266 118 L 288 112" stroke="#ef4444" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M 185 112 L 298 112" stroke="#f43f5e" stroke-width="1.8" stroke-dasharray="3,2"/>
        <polygon points="298,108 308,112 298,116" fill="#f43f5e"/>
        <text x="342" y="106" text-anchor="middle" fill="#fda4af" font-size="9" font-weight="bold">Iodine Attack (ZrI₄)</text>
        <text x="342" y="120" text-anchor="middle" fill="#fecdd3" font-size="8">I-SCC Crack Tip</text>
      ` : ''}

      <!-- Scale Footer -->
      <text x="210" y="177" text-anchor="middle" fill="#64748b" font-size="9">Schematic Cross-Section: Pellet → Gas Gap → Inner Zirconia Barrier → Zircaloy Metal</text>
    </svg>
  `;
}

export function setStoryAct(actIndex, syncLattice = true) {
  const safeIdx = Math.max(0, Math.min(STORY_ACTS.length - 1, Number(actIndex) || 0));
  state.activeStoryAct = safeIdx;
  const act = STORY_ACTS[safeIdx];

  const applyDOM = () => {
    const badge = document.getElementById('story-act-badge');
    const title = document.getElementById('story-act-title');
    const body = document.getElementById('story-act-body');
    const metric = document.getElementById('story-act-metric');
    const metricNote = document.getElementById('story-act-metric-note');
    const deepDiveBtn = document.getElementById('story-deep-dive-btn');
    const svgSlot = document.getElementById('story-cladding-svg');

    if (badge) badge.textContent = act.badge;
    if (title) title.textContent = act.title;
    if (body) body.innerHTML = storyAudienceMode === 'specialist' ? act.specialistSummary : act.plainSummary;
    if (metric) metric.textContent = act.keyMetric;
    if (metricNote) metricNote.textContent = act.metricNote;
    if (deepDiveBtn) {
      deepDiveBtn.querySelector('span').textContent = act.deepDiveLabel;
      deepDiveBtn.onclick = () => act.deepDiveAction();
    }
    if (svgSlot) {
      svgSlot.innerHTML = buildCladdingSvg(act.svgScene);
    }

    document.querySelectorAll('.story-step-pill').forEach((btn, idx) => {
      if (idx === safeIdx) {
        btn.classList.add('bg-zirconia-600', 'text-white', 'border-zirconia-400', 'shadow-sm');
        btn.classList.remove('bg-slate-900', 'text-slate-400', 'border-slate-800');
        btn.setAttribute('aria-selected', 'true');
      } else {
        btn.classList.remove('bg-zirconia-600', 'text-white', 'border-zirconia-400', 'shadow-sm');
        btn.classList.add('bg-slate-900', 'text-slate-400', 'border-slate-800');
        btn.setAttribute('aria-selected', 'false');
      }
    });

    if (body) renderLatex(body);
  };

  applyDOM();

  const stage = document.getElementById('story-cladding-svg');
  if (stage && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    stage.classList.remove('story-stage-enter');
    void stage.offsetWidth;
    stage.classList.add('story-stage-enter');
  }

  if (syncLattice && window.Lattice3D) {
    if (state.currentPolymorphId !== act.polymorph) {
      Lattice3D.setPolymorph(act.polymorph);
    }
    if (state.activeSublattice !== act.sublattice) {
      setSublatticePathway(act.sublattice);
    }
    applyTransmutationStep(act.step);
  }

  announce(`${act.badge}: ${act.title}`);
}

export function nextStoryAct() {
  setStoryAct((state.activeStoryAct + 1) % STORY_ACTS.length, true);
}

export function prevStoryAct() {
  setStoryAct((state.activeStoryAct - 1 + STORY_ACTS.length) % STORY_ACTS.length, true);
}

export function setStoryAudienceMode(mode) {
  storyAudienceMode = mode === 'specialist' ? 'specialist' : 'plain';
  ['plain', 'specialist'].forEach((m) => {
    const btn = document.getElementById(`btn-story-mode-${m}`);
    if (btn) {
      if (m === storyAudienceMode) {
        btn.classList.add('bg-nuclear-600', 'text-white');
        btn.classList.remove('text-slate-400');
      } else {
        btn.classList.remove('bg-nuclear-600', 'text-white');
        btn.classList.add('text-slate-400');
      }
    }
  });
  setStoryAct(state.activeStoryAct, false);
}

export function initStory() {
  setStoryAct(state.activeStoryAct || 0, false);
}
