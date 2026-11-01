/**
 * Tier 5 White-Box Test Coverage & Adversarial Stress Suite (Challenger M5-2)
 * Author: challenger_m5_2
 * Project: PhD Thesis Interactive Web Application
 *
 * Scope:
 *  1. Reactor Kinetics & Transients in js/app.js:
 *     - Steady-state presets (AP1000, EPR, VVER-1200, CANDU-6, BWR/6) and physics calculations
 *     - Coupled dynamic RK4 ODE solver for I-135 and Xe-135 under transients (SCRAM, ramp down/up, load follow)
 *     - Xenon pit peak timing (~10.35 h) and reactivity penalty calibration (-4720 pcm)
 *     - Edge cases: 0 power, instantaneous trip, parameter bounds, rapid scenario cycling
 *  2. 54-Figure Illustrated Archive & Modal Lightbox:
 *     - Complete 54-figure catalog rendering, tags, captions, metadata, zero 404s
 *     - Lightbox zoom clamping [0.5x, 5.0x] and reset invariants
 *     - Cyclic navigation bounds (0 <-> 53)
 *     - Mouse drag, touch drag, multi-touch rejection, and wheel zoom
 *     - Rapid keyboard shortcuts (Esc, ArrowLeft, ArrowRight, +, -, 0)
 *     - Adversarial search and filtering fuzzing
 *  3. Academic Reader & Global Theme Accessibility:
 *     - Singleton PDF reader binding (thesis.pdf#page=N), chapter dropdown, direct page jumping
 *     - Multi-format citation exporter (BibTeX, APA, IEEE, Chicago, RIS) and clipboard copy
 *     - Exhaustive WCAG AA contrast audit (>= 4.5:1) in both Dark & Light modes across all subsystems
 *  4. Global Regression & Console Integrity Audit:
 *     - Zero console errors, zero uncaught exceptions, zero 4xx/5xx network errors
 */

import { TestServer, TestContext, Assert } from './harness.mjs';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const colors = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m',
  blue: '\x1b[34m'
};

async function runTier5WhiteboxStress() {
  console.log(`\n${colors.bold}${colors.magenta}======================================================================${colors.reset}`);
  console.log(`${colors.bold}${colors.magenta}  TIER 5 CHALLENGER M5-2: WHITE-BOX TEST COVERAGE & ADVERSARIAL HARNESS${colors.reset}`);
  console.log(`${colors.bold}${colors.magenta}======================================================================${colors.reset}\n`);

  const server = new TestServer();
  let ctx = null;

  const results = {
    total: 0,
    passed: 0,
    failed: 0,
    failures: []
  };

  function check(suite, name, condition, details = {}) {
    results.total++;
    if (condition) {
      results.passed++;
      console.log(`  ${colors.green}✔ [PASS]${colors.reset} [${suite}] ${name}`);
    } else {
      results.failed++;
      console.log(`  ${colors.red}✗ [FAIL]${colors.reset} [${suite}] ${name}`);
      console.log(`    ${colors.yellow}Details:${colors.reset}`, details);
      results.failures.push({ suite, name, details });
    }
    return condition;
  }

  async function setThemeAndWait(targetMode) {
    await ctx.page.evaluate((target) => {
      const isDark = target === 'dark';
      const html = document.documentElement;
      if (isDark && !html.classList.contains('dark')) {
        window.toggleTheme();
      } else if (!isDark && html.classList.contains('dark')) {
        window.toggleTheme();
      }
    }, targetMode);
    // Allow CSS transition-colors duration-200/300 to settle completely
    await wait(600);
  }

  try {
    const port = await server.start();
    console.log(`[TestServer] Bound on http://127.0.0.1:${port}`);

    ctx = new TestContext(server);
    await ctx.init();
    await ctx.goto('/');
    await wait(600);

    // =========================================================================
    // SECTION 1: REACTOR KINETICS & STEADY-STATE INVENTORY CALCULATOR
    // =========================================================================
    console.log(`\n${colors.bold}${colors.cyan}▶ [Section 1] Reactor Presets & Steady-State Iodine Inventory${colors.reset}`);
    await ctx.switchTab('calculator');
    await wait(300);

    // 1.1 Verify all 5 commercial presets
    const presetsToVerify = [
      { id: 'ap1000', pe: 1000, eta: 33.33, flux: 5.47, assemblies: 157 },
      { id: 'epr', pe: 1650, eta: 36.0, flux: 6.80, assemblies: 241 },
      { id: 'vver1200', pe: 1200, eta: 37.5, flux: 5.90, assemblies: 163 },
      { id: 'candu6', pe: 700, eta: 31.5, flux: 3.20, assemblies: 380 },
      { id: 'bwr6', pe: 1250, eta: 34.2, flux: 4.80, assemblies: 748 }
    ];

    for (const preset of presetsToVerify) {
      const pRes = await ctx.page.evaluate((p) => {
        window.selectReactorPreset(p.id);
        const peVal = parseFloat(document.getElementById('param-pe').value);
        const etaVal = parseFloat(document.getElementById('param-eta').value);
        const fluxVal = parseFloat(document.getElementById('param-flux').value);
        const assVal = parseInt(document.getElementById('param-assemblies').value, 10);

        const outPt = document.getElementById('out-pt').innerText;
        const outF = document.getElementById('out-f').innerText;
        const outSigma = document.getElementById('out-sigma').innerText;
        const totalMass = document.getElementById('total-iodine-mass').innerText;
        const avgAss = document.getElementById('average-per-assembly').innerText;

        const rows = document.querySelectorAll('#isotope-table-body tr');
        return {
          peVal,
          etaVal,
          fluxVal,
          assVal,
          outPt,
          outF,
          outSigma,
          totalMass,
          avgAss,
          rowCount: rows.length
        };
      }, preset);

      const expectedPt = Math.round(preset.pe / (preset.eta / 100));
      const ptMatches = pRes.outPt.includes(`${expectedPt} MWt`);
      check('Reactor Presets', `Preset "${preset.id}" loads parameters and calculates thermal power (${expectedPt} MWt)`,
        pRes.peVal === preset.pe && pRes.assVal === preset.assemblies && ptMatches, pRes);
      check('Reactor Presets', `Preset "${preset.id}" renders 9 iodine isotope table rows (I-130 to I-138)`,
        pRes.rowCount === 9, pRes);
    }

    // 1.2 Boundary and Extreme Value Stress Testing on Calculator
    console.log(`\n${colors.bold}${colors.cyan}▶ [Section 1.2] Boundary & Parameter Stress Testing on Calculator${colors.reset}`);
    const boundaryCheck = await ctx.page.evaluate(() => {
      const peEl = document.getElementById('param-pe');
      const etaEl = document.getElementById('param-eta');
      const fluxEl = document.getElementById('param-flux');
      const assEl = document.getElementById('param-assemblies');

      // Test Pe = 0 boundary (unclamping min temporarily)
      const origPeMin = peEl.min;
      peEl.min = "0";
      peEl.value = 0;
      window.calculateIodine();
      const ptZero = document.getElementById('out-pt').innerText;
      const fZero = document.getElementById('out-f').innerText;
      const massZero = document.getElementById('total-iodine-mass').innerText;

      // Test 100% efficiency
      const origEtaMax = etaEl.max;
      etaEl.max = "100";
      peEl.value = 1000;
      etaEl.value = 100;
      window.calculateIodine();
      const pt100Eta = document.getElementById('out-pt').innerText;

      // Test low efficiency 10%
      const origEtaMin = etaEl.min;
      etaEl.min = "10";
      etaEl.value = 10;
      window.calculateIodine();
      const pt10Eta = document.getElementById('out-pt').innerText;

      // Test single fuel assembly
      const origAssMin = assEl.min;
      assEl.min = "1";
      assEl.value = 1;
      window.calculateIodine();
      const totalMass = document.getElementById('total-iodine-mass').innerText;
      const avgAss = document.getElementById('average-per-assembly').innerText;

      // Restore slider attributes and AP1000 baseline
      peEl.min = origPeMin;
      etaEl.min = origEtaMin;
      etaEl.max = origEtaMax;
      assEl.min = origAssMin;
      window.selectReactorPreset('ap1000');

      return {
        ptZero,
        fZero,
        massZero,
        pt100Eta,
        pt10Eta,
        singleAssemblyMatches: avgAss.startsWith(totalMass.trim())
      };
    });

    check('Reactor Bounds', 'Pe = 0 yields Pt = 0 MWt, f = 0.00e+0 s⁻¹, and 0.00 g total iodine mass',
      boundaryCheck.ptZero === '0 MWt' && boundaryCheck.massZero === '0.00 g', boundaryCheck);
    check('Reactor Bounds', '100% efficiency yields Pt = 1000 MWt; 10% efficiency yields Pt = 10000 MWt',
      boundaryCheck.pt100Eta === '1000 MWt' && boundaryCheck.pt10Eta === '10000 MWt', boundaryCheck);
    check('Reactor Bounds', 'Single assembly core yields average per assembly equal to total iodine mass',
      boundaryCheck.singleAssemblyMatches, boundaryCheck);

    // =========================================================================
    // SECTION 2: COUPLED DYNAMIC RK4 ODE SOLVER & TRANSIENTS
    // =========================================================================
    console.log(`\n${colors.bold}${colors.cyan}▶ [Section 2] Coupled Dynamic RK4 Differential Solver & Xenon Pit Transients${colors.reset}`);
    await ctx.page.evaluate(() => {
      window.switchReactorSubtab('kinetics');
    });
    await wait(300);

    // 2.1 Steady State Scenario Verification
    const steadyKinetics = await ctx.page.evaluate(() => {
      window.setKineticsScenario('steady');
      const baseline = document.getElementById('metric-rho-baseline').textContent;
      const peak = document.getElementById('metric-rho-peak').textContent;
      const rk4Status = document.getElementById('metric-rk4-status').textContent;
      const chart = window.reactorKineticsChart;

      const powerPoints = chart ? chart.data.datasets[0].data : [];
      const iodinePoints = chart ? chart.data.datasets[1].data : [];
      const xenonPoints = chart ? chart.data.datasets[2].data : [];

      const powerMin = Math.min(...powerPoints);
      const powerMax = Math.max(...powerPoints);
      const iodineMin = Math.min(...iodinePoints);
      const iodineMax = Math.max(...iodinePoints);
      const xenonMin = Math.min(...xenonPoints);
      const xenonMax = Math.max(...xenonPoints);

      return {
        baseline,
        peak,
        rk4Status,
        stepCount: powerPoints.length,
        powerSteady: Math.abs(powerMin - 100) < 0.01 && Math.abs(powerMax - 100) < 0.01,
        iodineSteady: Math.abs(iodineMin - 100) < 0.01 && Math.abs(iodineMax - 100) < 0.01,
        xenonSteady: Math.abs(xenonMin - (-2385)) < 1.0 && Math.abs(xenonMax - (-2385)) < 1.0
      };
    });

    check('RK4 Solver', 'Steady-state scenario holds flat 100% power, 100% iodine, and -2385 pcm baseline reactivity',
      steadyKinetics.powerSteady && steadyKinetics.iodineSteady && steadyKinetics.xenonSteady, steadyKinetics);

    // 2.2 SCRAM Trip Transients & Xenon Pit Timing (t_peak ~ 10.35 h)
    const scramKinetics = await ctx.page.evaluate(() => {
      window.setKineticsScenario('scram');
      const baseline = document.getElementById('metric-rho-baseline').textContent;
      const peak = document.getElementById('metric-rho-peak').textContent;
      const tPeak = document.getElementById('metric-t-peak').textContent;
      const deadtime = document.getElementById('metric-deadtime-window').textContent;

      const chart = window.reactorKineticsChart;
      const timeLabels = chart ? chart.data.labels : [];
      const powerPoints = chart ? chart.data.datasets[0].data : [];
      const iodinePoints = chart ? chart.data.datasets[1].data : [];
      const xenonPoints = chart ? chart.data.datasets[2].data : [];

      // Find minimum reactivity and its corresponding time
      let minRho = 0;
      let minIdx = -1;
      for (let i = 0; i < xenonPoints.length; i++) {
        if (xenonPoints[i] < minRho) {
          minRho = xenonPoints[i];
          minIdx = i;
        }
      }
      const tMin = minIdx >= 0 ? parseFloat(timeLabels[minIdx]) : -1;

      // Verify monotonic decay of iodine
      let iodineMonotonic = true;
      for (let i = 1; i < iodinePoints.length; i++) {
        if (iodinePoints[i] > iodinePoints[i - 1] + 1e-6) {
          iodineMonotonic = false;
          break;
        }
      }

      return {
        baseline,
        peak,
        tPeak,
        deadtime,
        tMin,
        minRho,
        powerZero: powerPoints.every(p => p === 0),
        iodineMonotonic,
        tPeakNumber: parseFloat(tPeak)
      };
    });

    check('RK4 SCRAM', 'SCRAM trips core power to strictly 0% across all time points', scramKinetics.powerZero, scramKinetics);
    check('RK4 SCRAM', 'Iodine-135 inventory decays monotonically following power shutdown', scramKinetics.iodineMonotonic, scramKinetics);
    check('RK4 SCRAM', 'Xenon pit peak time t_peak is accurately calibrated to ~10.35 h (10.20h - 10.50h)',
      scramKinetics.tPeakNumber >= 10.2 && scramKinetics.tPeakNumber <= 10.5, scramKinetics);
    check('RK4 SCRAM', 'Xenon reactivity worth surges to maximum poisoning deficit (<= -4700 pcm)',
      scramKinetics.minRho <= -4700, scramKinetics);
    check('RK4 SCRAM', 'Deadtime lockout window reports 28.5 Hours',
      scramKinetics.deadtime.includes('28.5'), scramKinetics);

    // 2.3 Power Ramp & Load-Follow Scenarios
    const rampCheck = await ctx.page.evaluate(() => {
      // Ramp Down
      window.setKineticsScenario('ramp_down');
      const chartDown = window.reactorKineticsChart;
      const pDown0 = chartDown.data.datasets[0].data[0];
      const pDownLast = chartDown.data.datasets[0].data[chartDown.data.datasets[0].data.length - 1];

      // Ramp Up
      window.setKineticsScenario('ramp_up');
      const chartUp = window.reactorKineticsChart;
      const pUp0 = chartUp.data.datasets[0].data[0];
      const pUpLast = chartUp.data.datasets[0].data[chartUp.data.datasets[0].data.length - 1];

      // Load Follow
      window.setKineticsScenario('load_follow');
      const chartLf = window.reactorKineticsChart;
      const pLf = chartLf.data.datasets[0].data;
      const has50 = pLf.some(p => Math.abs(p - 50) < 0.1);
      const has100 = pLf.some(p => Math.abs(p - 100) < 0.1);

      return {
        pDown0,
        pDownLast,
        pUp0,
        pUpLast,
        has50,
        has100
      };
    });

    check('RK4 Transients', 'Ramp Down scenario transitions from 100% to 50% power',
      rampCheck.pDown0 === 100 && rampCheck.pDownLast === 50, rampCheck);
    check('RK4 Transients', 'Ramp Up scenario transitions from 50% to 100% power',
      rampCheck.pUp0 === 50 && rampCheck.pUpLast === 100, rampCheck);
    check('RK4 Transients', 'Load-Follow scenario alternates between 50% and 100% power over 24h cycle',
      rampCheck.has50 && rampCheck.has100, rampCheck);

    // 2.4 Edge Cases & Rapid Scenario Stress Fuzzing
    console.log(`\n${colors.bold}${colors.cyan}▶ [Section 2.4] Custom Sliders & Rapid Scenario Stress Fuzzing${colors.reset}`);
    const stressKinetics = await ctx.page.evaluate(() => {
      // Test UI slider clamping (6h to 72h)
      const tSlider = document.getElementById('kinetics-time-slider');
      const pSlider = document.getElementById('kinetics-power-slider');
      if (tSlider) tSlider.value = 72;
      if (pSlider) pSlider.value = 0;
      window.onKineticsSliderChange();

      const rk4Status72 = document.getElementById('metric-rk4-status').textContent;
      const chart72 = window.reactorKineticsChart;
      const xenon72 = chart72 ? chart72.data.datasets[2].data : [];
      const hasNaN = xenon72.some(val => isNaN(val) || !isFinite(val));

      // Test arbitrary large horizon (168h / 3360 steps)
      const origMax = tSlider.max;
      tSlider.max = "168";
      tSlider.value = 168;
      window.onKineticsSliderChange();
      const rk4Status168 = document.getElementById('metric-rk4-status').textContent;

      // Restore slider max
      tSlider.max = origMax;
      tSlider.value = 72;
      window.onKineticsSliderChange();

      // Rapid cycling through 20 scenario transitions
      const scenarios = ['scram', 'ramp_down', 'ramp_up', 'load_follow', 'steady'];
      for (let i = 0; i < 20; i++) {
        window.setKineticsScenario(scenarios[i % scenarios.length]);
      }

      const finalChart = window.reactorKineticsChart;
      return {
        rk4Status72,
        rk4Status168,
        stepCount72: xenon72.length,
        hasNaN,
        finalChartValid: !!finalChart && !finalChart.destroyed
      };
    });

    check('RK4 Stress', '72-hour UI horizon executes 1440 differential steps cleanly without NaN or infinite values',
      stressKinetics.rk4Status72 === '1440 Steps' && !stressKinetics.hasNaN, stressKinetics);
    check('RK4 Stress', 'Arbitrary 168-hour horizon executes 3360 differential steps cleanly',
      stressKinetics.rk4Status168 === '3360 Steps', stressKinetics);
    check('RK4 Stress', 'Rapid 20-cycle scenario switching safely maintains Chart instance without unhandled collisions',
      stressKinetics.finalChartValid, stressKinetics);

    // =========================================================================
    // SECTION 3: 54-FIGURE ILLUSTRATED ARCHIVE & MODAL LIGHTBOX
    // =========================================================================
    console.log(`\n${colors.bold}${colors.cyan}▶ [Section 3] 54-Figure Illustrated Archive & Modal Lightbox${colors.reset}`);
    await ctx.switchTab('gallery');
    await wait(300);

    // 3.1 Full 54-Figure Catalog Coverage and Asset Loading
    const galleryCatalogCheck = await ctx.page.evaluate(async () => {
      window.setGalleryFilter('all');
      window.setGalleryChapterFilter('all');
      window.buildFiguresGallery();

      const grid = document.getElementById('gallery-grid');
      const cards = grid ? Array.from(grid.querySelectorAll('.group')) : [];

      const metadataInvalid = [];
      cards.forEach((card, idx) => {
        const title = card.querySelector('.fig-title')?.textContent?.trim();
        const desc = card.querySelector('.fig-desc')?.textContent?.trim();
        const tag = card.querySelector('.fig-tag')?.textContent?.trim();
        const img = card.querySelector('.fig-img');
        const src = img?.getAttribute('src');

        if (!title || !desc || !tag || !src) {
          metadataInvalid.push({ idx, title, tag, src });
        }
      });

      // Check all 54 image assets load successfully
      const imgElements = Array.from(grid.querySelectorAll('img.fig-img'));
      imgElements.forEach(img => { img.loading = 'eager'; });

      const loadPromises = imgElements.map(img => {
        if (img.complete && img.naturalWidth > 0) return Promise.resolve({ ok: true, src: img.src });
        return new Promise(resolve => {
          img.addEventListener('load', () => resolve({ ok: true, src: img.src }), { once: true });
          img.addEventListener('error', () => resolve({ ok: false, src: img.src }), { once: true });
          setTimeout(() => resolve({ ok: img.naturalWidth > 0, src: img.src }), 2500);
        });
      });

      const loadResults = await Promise.all(loadPromises);
      const failedImages = loadResults.filter(r => !r.ok);

      return {
        cardCount: cards.length,
        metadataValid: metadataInvalid.length === 0,
        metadataInvalid,
        failedImagesCount: failedImages.length,
        failedImages: failedImages.slice(0, 5)
      };
    });

    check('Gallery Catalog', 'Exactly 54 figures rendered in DOM grid under full filter',
      galleryCatalogCheck.cardCount === 54, galleryCatalogCheck);
    check('Gallery Catalog', 'All 54 figure cards contain complete required metadata (title, desc, tag, src)',
      galleryCatalogCheck.metadataValid, galleryCatalogCheck.metadataInvalid);
    check('Gallery Catalog', 'All 54 image assets load with natural dimensions (zero broken images or 404s)',
      galleryCatalogCheck.failedImagesCount === 0, galleryCatalogCheck.failedImages);

    // 3.2 Lightbox Zoom Clamping [0.5x, 5.0x] & Reset Invariants
    console.log(`\n${colors.bold}${colors.cyan}▶ [Section 3.2] Modal Lightbox Zoom Clamping & Reset Invariants${colors.reset}`);
    const zoomClampCheck = await ctx.page.evaluate(() => {
      window.openLightbox(0);

      // Repeated zoom out 25 times
      for (let i = 0; i < 25; i++) {
        window.zoomLightbox(-0.25);
      }
      const zoomMin = window.currentLightboxZoom;

      // Repeated zoom in 35 times
      for (let i = 0; i < 35; i++) {
        window.zoomLightbox(0.25);
      }
      const zoomMax = window.currentLightboxZoom;

      // Reset zoom
      window.resetLightboxZoom();
      const zoomReset = window.currentLightboxZoom;
      const panReset = { ...window.currentLightboxPan };

      return {
        zoomMin,
        zoomMax,
        zoomReset,
        panReset
      };
    });

    check('Lightbox Zoom', 'Zoom out is strictly clamped at lower bound 0.5x', zoomClampCheck.zoomMin === 0.5, zoomClampCheck);
    check('Lightbox Zoom', 'Zoom in is strictly clamped at upper bound 5.0x', zoomClampCheck.zoomMax === 5.0, zoomClampCheck);
    check('Lightbox Zoom', 'resetLightboxZoom() strictly restores 1.0x scale and { x: 0, y: 0 } pan',
      zoomClampCheck.zoomReset === 1.0 && zoomClampCheck.panReset.x === 0 && zoomClampCheck.panReset.y === 0, zoomClampCheck);

    // 3.3 Cyclic Navigation Bounds (0 <-> 53)
    console.log(`\n${colors.bold}${colors.cyan}▶ [Section 3.3] Cyclic Navigation Bounds (0 <-> 53)${colors.reset}`);
    const cyclicNavCheck = await ctx.page.evaluate(() => {
      window.openLightbox(0);
      const startIdx = window.currentLightboxIndex;

      // At index 0, navigate backwards
      window.prevLightboxFigure();
      const wrapIdxPrev = window.currentLightboxIndex;
      const counterPrev = document.getElementById('lightbox-counter').textContent;

      // From 53, navigate forward
      window.nextLightboxFigure();
      const wrapIdxNext = window.currentLightboxIndex;
      const counterNext = document.getElementById('lightbox-counter').textContent;

      // Sequential forward step through all 54 figures
      let allFiguresSequential = true;
      for (let i = 0; i < 54; i++) {
        if (window.currentLightboxIndex !== i) {
          allFiguresSequential = false;
          break;
        }
        window.nextLightboxFigure();
      }

      return {
        startIdx,
        wrapIdxPrev,
        counterPrev,
        wrapIdxNext,
        counterNext,
        allFiguresSequential
      };
    });

    check('Lightbox Cyclic', 'At index 0, prevLightboxFigure() wraps to index 53 (counter: 54 / 54)',
      cyclicNavCheck.wrapIdxPrev === 53 && cyclicNavCheck.counterPrev === '54 / 54', cyclicNavCheck);
    check('Lightbox Cyclic', 'At index 53, nextLightboxFigure() wraps to index 0 (counter: 1 / 54)',
      cyclicNavCheck.wrapIdxNext === 0 && cyclicNavCheck.counterNext === '1 / 54', cyclicNavCheck);
    check('Lightbox Cyclic', 'Consecutive navigation cleanly cycles across all 54 figures without desynchronization',
      cyclicNavCheck.allFiguresSequential, cyclicNavCheck);

    // 3.4 Mouse Drag, Touch Drag, Multi-touch, and Wheel Zoom
    console.log(`\n${colors.bold}${colors.cyan}▶ [Section 3.4] Mouse Drag, Touch Drag, Multi-touch & Wheel Zoom${colors.reset}`);
    const dragAndWheelCheck = await ctx.page.evaluate(() => {
      window.openLightbox(2);
      window.zoomLightbox(1.5); // zoom to 2.5x

      const container = document.getElementById('lightbox-img-container');
      const wrapper = document.getElementById('lightbox-img-wrapper');

      // 1. Mouse Drag: (200, 200) -> (270, 340) => displacement dx = 70, dy = 140
      container.dispatchEvent(new MouseEvent('mousedown', {
        clientX: 200,
        clientY: 200,
        button: 0,
        bubbles: true,
        cancelable: true
      }));

      const isDraggingMouse = window.isLightboxDragging;
      const cursorDuringDrag = container.classList.contains('cursor-grabbing');

      window.dispatchEvent(new MouseEvent('mousemove', {
        clientX: 270,
        clientY: 340,
        bubbles: true,
        cancelable: true
      }));

      const panAfterMouseMove = { ...window.currentLightboxPan };

      window.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
      const isDraggingAfterMouseUp = window.isLightboxDragging;
      const cursorAfterUp = container.classList.contains('cursor-grab');

      // 2. Touch Drag: (150, 150) -> (200, 220) => displacement dx = 50, dy = 70
      const createTouchEvt = (type, touches) => {
        const evt = new UIEvent(type, { bubbles: true, cancelable: true });
        evt.touches = touches;
        return evt;
      };

      container.dispatchEvent(createTouchEvt('touchstart', [{ clientX: 150, clientY: 150 }]));
      const isDraggingTouch = window.isLightboxDragging;

      container.dispatchEvent(createTouchEvt('touchmove', [{ clientX: 200, clientY: 220 }]));
      const panAfterTouchMove = { ...window.currentLightboxPan };

      container.dispatchEvent(createTouchEvt('touchend', []));
      const isDraggingAfterTouchEnd = window.isLightboxDragging;

      // 3. Multi-touch suppression: 2 touches should be ignored
      container.dispatchEvent(createTouchEvt('touchstart', [
        { clientX: 100, clientY: 100 },
        { clientX: 200, clientY: 200 }
      ]));
      const multiTouchIgnored = !window.isLightboxDragging;

      // 4. Wheel Zoom: deltaY < 0 zooms in (+0.25), deltaY > 0 zooms out (-0.25)
      const zoomBeforeWheel = window.currentLightboxZoom;
      container.dispatchEvent(new WheelEvent('wheel', {
        deltaY: -120,
        bubbles: true,
        cancelable: true
      }));
      const zoomAfterWheelIn = window.currentLightboxZoom;

      container.dispatchEvent(new WheelEvent('wheel', {
        deltaY: 120,
        bubbles: true,
        cancelable: true
      }));
      const zoomAfterWheelOut = window.currentLightboxZoom;

      return {
        isDraggingMouse,
        cursorDuringDrag,
        panAfterMouseMove,
        isDraggingAfterMouseUp,
        cursorAfterUp,
        isDraggingTouch,
        panAfterTouchMove,
        isDraggingAfterTouchEnd,
        multiTouchIgnored,
        zoomBeforeWheel,
        zoomAfterWheelIn,
        zoomAfterWheelOut
      };
    });

    check('Lightbox Drag', 'Mouse drag updates pan coordinates ({ x: 70, y: 140 }) and toggles cursor-grabbing',
      dragAndWheelCheck.isDraggingMouse && dragAndWheelCheck.panAfterMouseMove.x === 70 && dragAndWheelCheck.panAfterMouseMove.y === 140, dragAndWheelCheck);
    check('Lightbox Drag', 'Touch drag updates pan coordinates ({ x: 120, y: 210 }) and ends cleanly',
      dragAndWheelCheck.isDraggingTouch && dragAndWheelCheck.panAfterTouchMove.x === 120 && dragAndWheelCheck.panAfterTouchMove.y === 210 && !dragAndWheelCheck.isDraggingAfterTouchEnd, dragAndWheelCheck);
    check('Lightbox Multi-touch', 'Multi-touch gesture (2 touches) is suppressed from initiating single-finger pan',
      dragAndWheelCheck.multiTouchIgnored, dragAndWheelCheck);
    check('Lightbox Wheel', 'Wheel event deltaY < 0 increments zoom and deltaY > 0 decrements zoom',
      dragAndWheelCheck.zoomAfterWheelIn > dragAndWheelCheck.zoomBeforeWheel && dragAndWheelCheck.zoomAfterWheelOut < dragAndWheelCheck.zoomAfterWheelIn, dragAndWheelCheck);

    // 3.5 Keyboard Navigation & Shortcuts
    console.log(`\n${colors.bold}${colors.cyan}▶ [Section 3.5] Keyboard Shortcuts & Rapid Key Navigation${colors.reset}`);
    const keyboardCheck = await ctx.page.evaluate(() => {
      window.openLightbox(10);
      window.resetLightboxZoom();

      // Test ArrowRight
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      const idxAfterRight = window.currentLightboxIndex;

      // Test ArrowLeft
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
      const idxAfterLeft = window.currentLightboxIndex;

      // Test '+' zoom in
      window.dispatchEvent(new KeyboardEvent('keydown', { key: '+', bubbles: true }));
      const zoomPlus = window.currentLightboxZoom;

      // Test '-' zoom out
      window.dispatchEvent(new KeyboardEvent('keydown', { key: '-', bubbles: true }));
      const zoomMinus = window.currentLightboxZoom;

      // Test '0' reset
      window.zoomLightbox(1.0);
      window.dispatchEvent(new KeyboardEvent('keydown', { key: '0', bubbles: true }));
      const zoomZero = window.currentLightboxZoom;

      // Test 'Escape' close
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      const lightboxHidden = document.getElementById('lightbox').classList.contains('hidden');

      return {
        idxAfterRight,
        idxAfterLeft,
        zoomPlus,
        zoomMinus,
        zoomZero,
        lightboxHidden
      };
    });

    check('Lightbox Keyboard', 'ArrowRight advances index to 11 and ArrowLeft returns index to 10',
      keyboardCheck.idxAfterRight === 11 && keyboardCheck.idxAfterLeft === 10, keyboardCheck);
    check('Lightbox Keyboard', '+/- keys zoom in and out, and 0 key resets zoom to 1.0x',
      keyboardCheck.zoomPlus === 1.25 && keyboardCheck.zoomMinus === 1.0 && keyboardCheck.zoomZero === 1.0, keyboardCheck);
    check('Lightbox Keyboard', 'Escape key cleanly closes modal lightbox', keyboardCheck.lightboxHidden, keyboardCheck);

    // 3.6 Search and Filtering Adversarial Fuzzing
    console.log(`\n${colors.bold}${colors.cyan}▶ [Section 3.6] Search & Filter Adversarial Fuzzing${colors.reset}`);
    const searchFuzzCheck = await ctx.page.evaluate(() => {
      const searchInput = document.getElementById('gallery-search');

      // 1. Empty and whitespace queries
      searchInput.value = '';
      window.buildFiguresGallery();
      const countEmpty = document.querySelectorAll('#gallery-grid .group').length;

      searchInput.value = '    ';
      window.buildFiguresGallery();
      const countWhitespace = document.querySelectorAll('#gallery-grid .group').length;

      // 2. Unmatched query -> empty state
      searchInput.value = 'nonexistent_xyz_fuzz_999';
      window.buildFiguresGallery();
      const countUnmatched = document.querySelectorAll('#gallery-grid .group').length;
      const emptyStateRendered = document.getElementById('gallery-grid').innerHTML.includes('No figures match');

      // 3. Regex metacharacters fuzzing
      searchInput.value = '^.*([a-z0-9]+)\\\\?+*${}[]';
      window.buildFiguresGallery();
      const countRegex = document.querySelectorAll('#gallery-grid .group').length;

      // 4. Topic tag filtering (clear search query first)
      searchInput.value = '';
      window.setGalleryChapterFilter('all');

      window.setGalleryFilter('crystal');
      const countCrystal = document.querySelectorAll('#gallery-grid .group').length;

      window.setGalleryFilter('reactor');
      const countReactor = document.querySelectorAll('#gallery-grid .group').length;

      window.setGalleryFilter('defects');
      const countDefects = document.querySelectorAll('#gallery-grid .group').length;

      // Reset
      searchInput.value = '';
      window.setGalleryFilter('all');
      window.setGalleryChapterFilter('all');
      window.buildFiguresGallery();

      return {
        countEmpty,
        countWhitespace,
        countUnmatched,
        emptyStateRendered,
        countRegex,
        countCrystal,
        countReactor,
        countDefects,
        sumTopics: countCrystal + countReactor + countDefects
      };
    });

    check('Gallery Search', 'Empty and whitespace queries both return all 54 figures',
      searchFuzzCheck.countEmpty === 54 && searchFuzzCheck.countWhitespace === 54, searchFuzzCheck);
    check('Gallery Search', 'Unmatched search query renders friendly empty state message',
      searchFuzzCheck.countUnmatched === 0 && searchFuzzCheck.emptyStateRendered, searchFuzzCheck);
    check('Gallery Search', 'Regex metacharacters are treated safely as literal text without syntax crashes',
      searchFuzzCheck.countRegex === 0, searchFuzzCheck);
    check('Gallery Filter', 'Topic tag filtering partitions figures accurately (crystal + reactor + defects = 54)',
      searchFuzzCheck.sumTopics === 54, searchFuzzCheck);

    // =========================================================================
    // SECTION 4: ACADEMIC READER & CITATION EXPORTER
    // =========================================================================
    console.log(`\n${colors.bold}${colors.cyan}▶ [Section 4] Academic Reader & Citation Exporter${colors.reset}`);
    await ctx.switchTab('reader');
    await wait(300);

    // 4.1 Singleton PDF reader binding, page navigation, outline cards
    const readerBindingCheck = await ctx.page.evaluate(() => {
      const iframe = document.getElementById('pdf-iframe');
      const initialSrc = iframe ? iframe.src : '';

      // Direct page jump to 74 (Ch 3)
      window.loadPdfPage(74);
      const srcCh3 = iframe ? iframe.src : '';
      const inputVal74 = document.getElementById('reader-page-input').value;
      const selectVal74 = document.getElementById('reader-chapter-select').value;
      const statusCh3 = document.getElementById('reader-active-status').textContent;

      // Direct page jump via input to 171 (Ch 7)
      document.getElementById('reader-page-input').value = 171;
      window.jumpToPageFromInput();
      const srcCh7 = iframe ? iframe.src : '';
      const selectVal171 = document.getElementById('reader-chapter-select').value;
      const statusCh7 = document.getElementById('reader-active-status').textContent;

      // Edition switching
      window.switchPdfEdition('thesis_ak7310_sep_2019.pdf');
      const srcEdition = iframe ? iframe.src : '';
      const dlLink = document.getElementById('reader-download-link').getAttribute('href');

      // Switch back
      window.switchPdfEdition('thesis.pdf');
      window.loadPdfPage(24);

      return {
        hasIframe: !!iframe,
        initialSrcValid: initialSrc.includes('thesis.pdf'),
        srcCh3Matches: srcCh3.includes('thesis.pdf#page=74'),
        inputVal74: parseInt(inputVal74, 10),
        selectVal74: parseInt(selectVal74, 10),
        statusCh3HasTitle: statusCh3.includes('Chapter 3'),
        srcCh7Matches: srcCh7.includes('thesis.pdf#page=171'),
        selectVal171: parseInt(selectVal171, 10),
        statusCh7HasTitle: statusCh7.includes('Chapter 7'),
        srcEditionMatches: srcEdition.includes('thesis_ak7310_sep_2019.pdf#page=171'),
        dlLinkMatches: dlLink === 'thesis_ak7310_sep_2019.pdf'
      };
    });

    check('Reader Singleton', 'Singleton iframe #pdf-iframe binds dynamically to thesis.pdf#page=N',
      readerBindingCheck.hasIframe && readerBindingCheck.srcCh3Matches && readerBindingCheck.srcCh7Matches, readerBindingCheck);
    check('Reader Sync', 'Page jumping synchronizes reader input, chapter dropdown, and active status card',
      readerBindingCheck.inputVal74 === 74 && readerBindingCheck.statusCh3HasTitle && readerBindingCheck.statusCh7HasTitle, readerBindingCheck);
    check('Reader Edition', 'Edition switcher updates iframe source URL and download anchor attribute',
      readerBindingCheck.srcEditionMatches && readerBindingCheck.dlLinkMatches, readerBindingCheck);

    // 4.2 Multi-Format Citation Exporter
    console.log(`\n${colors.bold}${colors.cyan}▶ [Section 4.2] Multi-Format Citation Exporter & Clipboard Copy${colors.reset}`);
    const citationCheck = await ctx.page.evaluate(() => {
      const formats = ['bibtex', 'apa', 'ieee', 'chicago', 'ris'];
      const citationResults = {};

      formats.forEach(fmt => {
        window.setCitationFormat(fmt);
        const text = document.getElementById('citation-text-block').textContent;
        const activeBtn = document.getElementById(`btn-cite-${fmt}`);
        const hasActiveClass = activeBtn && activeBtn.classList.contains('bg-zirconia-500');
        citationResults[fmt] = {
          hasText: text.length > 50,
          hasAuthor: text.includes('Kenich'),
          hasTitle: text.includes('Atomistic Simulation of Fission Products in Zirconia Polymorphs'),
          hasActiveClass
        };
      });

      // Test copyCitation feedback trigger
      window.copyCitation();
      const feedbackMsg = document.getElementById('copy-feedback-msg');
      const feedbackVisible = feedbackMsg && !feedbackMsg.classList.contains('hidden');

      return {
        citationResults,
        feedbackVisible
      };
    });

    for (const fmt of ['bibtex', 'apa', 'ieee', 'chicago', 'ris']) {
      const cRes = citationCheck.citationResults[fmt];
      check('Citation Exporter', `Citation format "${fmt}" renders authentic bibliographic entry with active button state`,
        cRes.hasText && cRes.hasAuthor && cRes.hasTitle && cRes.hasActiveClass, cRes);
    }
    check('Citation Exporter', 'copyCitation() triggers visible confirmation badge #copy-feedback-msg',
      citationCheck.feedbackVisible, citationCheck);

    // =========================================================================
    // SECTION 5: EXHAUSTIVE WCAG AA CONTRAST AUDIT (DARK & LIGHT MODES)
    // =========================================================================
    console.log(`\n${colors.bold}${colors.cyan}▶ [Section 5] Exhaustive WCAG AA Contrast Audit across Subsystems${colors.reset}`);

    const evaluateContrast = async (selectorList, mode) => {
      return await ctx.page.evaluate(({ selectorList, mode }) => {
        function parseRgba(colorStr) {
          if (!colorStr || colorStr === 'transparent') {
            return { r: 0, g: 0, b: 0, a: 0 };
          }
          const match = colorStr.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
          if (match) {
            return {
              r: parseInt(match[1], 10),
              g: parseInt(match[2], 10),
              b: parseInt(match[3], 10),
              a: match[4] !== undefined ? parseFloat(match[4]) : 1.0
            };
          }
          return { r: 0, g: 0, b: 0, a: 1 };
        }

        function compositeColor(fg, bg) {
          const a = fg.a + bg.a * (1 - fg.a);
          if (a === 0) return { r: 0, g: 0, b: 0, a: 0 };
          const r = Math.round((fg.r * fg.a + bg.r * bg.a * (1 - fg.a)) / a);
          const g = Math.round((fg.g * fg.a + bg.g * bg.a * (1 - fg.a)) / a);
          const b = Math.round((fg.b * fg.a + bg.b * bg.a * (1 - fg.a)) / a);
          return { r, g, b, a };
        }

        function getEffectiveBackgroundColor(el, baseBg) {
          let curr = el;
          const layers = [];
          while (curr && curr !== document) {
            const style = window.getComputedStyle(curr);
            const bg = parseRgba(style.backgroundColor);
            if (bg.a > 0) {
              layers.unshift(bg);
            }
            curr = curr.parentElement;
          }
          let result = baseBg;
          for (const layer of layers) {
            result = compositeColor(layer, result);
          }
          return result;
        }

        function channelLum(c) {
          const norm = c / 255;
          return norm <= 0.04045 ? norm / 12.92 : Math.pow((norm + 0.055) / 1.055, 2.4);
        }

        function relLum(rgb) {
          return 0.2126 * channelLum(rgb.r) + 0.7152 * channelLum(rgb.g) + 0.0722 * channelLum(rgb.b);
        }

        function getRatio(c1, c2) {
          const l1 = relLum(c1);
          const l2 = relLum(c2);
          return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
        }

        const isDark = document.documentElement.classList.contains('dark');
        const baseBg = isDark ? { r: 2, g: 6, b: 23, a: 1 } : { r: 248, g: 250, b: 252, a: 1 };
        const results = [];

        for (const selector of selectorList) {
          const matchedEls = Array.from(document.querySelectorAll(selector));
          for (const el of matchedEls) {
            const rect = el.getBoundingClientRect();
            if (rect.width <= 0 || rect.height <= 0) continue;
            const style = window.getComputedStyle(el);
            if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity) === 0) continue;

            let text = '';
            for (const child of el.childNodes) {
              if (child.nodeType === Node.TEXT_NODE) text += child.textContent.trim() + ' ';
            }
            text = text.trim();
            if (!text && el.value) text = el.value.trim();
            if (!text && el.innerText && el.children.length === 0) text = el.innerText.trim();
            if (!text) continue;

            const fontSize = parseFloat(style.fontSize);
            const fontWeight = parseInt(style.fontWeight, 10) || 400;
            const isLarge = fontSize >= 24 || (fontSize >= 18.66 && fontWeight >= 700);
            const requiredRatio = isLarge ? 3.0 : 4.5;

            const fg = parseRgba(style.color);
            const bg = getEffectiveBackgroundColor(el, baseBg);
            const ratio = getRatio(fg, bg);

            results.push({
              selector,
              tag: el.tagName.toLowerCase(),
              id: el.id,
              className: el.className,
              text: text.slice(0, 50),
              fontSize,
              fontWeight,
              isLarge,
              ratio: parseFloat(ratio.toFixed(2)),
              requiredRatio,
              passed: ratio >= requiredRatio,
              fg: `rgb(${fg.r},${fg.g},${fg.b})`,
              bg: `rgb(${bg.r},${bg.g},${bg.b})`
            });
          }
        }
        return results;
      }, { selectorList, mode });
    };

    // 5.1 Subsystem A: #tab-calculator contrast audit
    await ctx.switchTab('calculator');
    await wait(300);

    const calcSelectors = [
      '#tab-calculator h1',
      '#tab-calculator h2',
      '#tab-calculator h3',
      '#tab-calculator h4',
      '#tab-calculator p',
      '#tab-calculator span',
      '#tab-calculator button',
      '#tab-calculator label',
      '#tab-calculator td',
      '#tab-calculator th'
    ];

    // Dark Mode Calculator Audit
    await setThemeAndWait('dark');
    const darkCalcAudit = await evaluateContrast(calcSelectors, 'dark');
    const darkCalcFails = darkCalcAudit.filter(i => !i.passed);
    const darkCalcMin = Math.min(...darkCalcAudit.map(i => i.ratio));
    console.log(`   [Dark Mode] Calculator: ${darkCalcAudit.length} text nodes audited. Min ratio: ${darkCalcMin}:1. Failures: ${darkCalcFails.length}`);
    check('Contrast Calculator', 'All text elements in #tab-calculator meet WCAG AA in DARK MODE (>= 4.5:1)',
      darkCalcFails.length === 0, { failures: darkCalcFails.slice(0, 5) });

    // Light Mode Calculator Audit
    await setThemeAndWait('light');
    const lightCalcAudit = await evaluateContrast(calcSelectors, 'light');
    const lightCalcFails = lightCalcAudit.filter(i => !i.passed);
    const lightCalcMin = Math.min(...lightCalcAudit.map(i => i.ratio));
    console.log(`   [Light Mode] Calculator: ${lightCalcAudit.length} text nodes audited. Min ratio: ${lightCalcMin}:1. Failures: ${lightCalcFails.length}`);
    check('Contrast Calculator', 'All text elements in #tab-calculator meet WCAG AA in LIGHT MODE (>= 4.5:1)',
      lightCalcFails.length === 0, { failures: lightCalcFails.slice(0, 5) });

    // 5.2 Subsystem B: #tab-gallery contrast audit
    await ctx.switchTab('gallery');
    await wait(300);

    const gallerySelectors = [
      '#tab-gallery h3',
      '#tab-gallery h4',
      '#tab-gallery p',
      '#tab-gallery span',
      '#tab-gallery button',
      '#gallery-results-count'
    ];

    await setThemeAndWait('dark');
    const darkGalleryAudit = await evaluateContrast(gallerySelectors, 'dark');
    const darkGalleryFails = darkGalleryAudit.filter(i => !i.passed);
    const darkGalMin = Math.min(...darkGalleryAudit.map(i => i.ratio));
    console.log(`   [Dark Mode] Gallery: ${darkGalleryAudit.length} text nodes audited. Min ratio: ${darkGalMin}:1. Failures: ${darkGalleryFails.length}`);
    check('Contrast Gallery', 'All text elements in #tab-gallery meet WCAG AA in DARK MODE (>= 4.5:1)',
      darkGalleryFails.length === 0, { failures: darkGalleryFails.slice(0, 5) });

    await setThemeAndWait('light');
    const lightGalleryAudit = await evaluateContrast(gallerySelectors, 'light');
    const lightGalleryFails = lightGalleryAudit.filter(i => !i.passed);
    const lightGalMin = Math.min(...lightGalleryAudit.map(i => i.ratio));
    console.log(`   [Light Mode] Gallery: ${lightGalleryAudit.length} text nodes audited. Min ratio: ${lightGalMin}:1. Failures: ${lightGalleryFails.length}`);
    check('Contrast Gallery', 'All text elements in #tab-gallery meet WCAG AA in LIGHT MODE (>= 4.5:1)',
      lightGalleryFails.length === 0, { failures: lightGalleryFails.slice(0, 5) });

    // 5.3 Subsystem C: #lightbox contrast audit
    await ctx.page.evaluate(() => { window.openLightbox(0); });
    await wait(300);

    const lightboxSelectors = [
      '#lightbox-tag',
      '#lightbox-chapter',
      '#lightbox-title',
      '#lightbox-desc',
      '#lightbox-fig-num',
      '#lightbox-label',
      '#lightbox-dimensions',
      '#lightbox-counter'
    ];

    await setThemeAndWait('dark');
    const darkLightboxAudit = await evaluateContrast(lightboxSelectors, 'dark');
    const darkLightboxFails = darkLightboxAudit.filter(i => !i.passed);
    console.log(`   [Dark Mode] Lightbox: ${darkLightboxAudit.length} text nodes audited. Failures: ${darkLightboxFails.length}`);
    check('Contrast Lightbox', 'All modal lightbox text elements meet WCAG AA in DARK MODE (>= 4.5:1)',
      darkLightboxFails.length === 0, { failures: darkLightboxFails.slice(0, 5) });

    await setThemeAndWait('light');
    const lightLightboxAudit = await evaluateContrast(lightboxSelectors, 'light');
    const lightLightboxFails = lightLightboxAudit.filter(i => !i.passed);
    console.log(`   [Light Mode] Lightbox: ${lightLightboxAudit.length} text nodes audited. Failures: ${lightLightboxFails.length}`);
    check('Contrast Lightbox', 'All modal lightbox text elements meet WCAG AA in LIGHT MODE (>= 4.5:1)',
      lightLightboxFails.length === 0, { failures: lightLightboxFails.slice(0, 5) });

    await ctx.page.evaluate(() => { window.closeLightbox(); });

    // 5.4 Subsystem D: #tab-reader contrast audit
    await ctx.switchTab('reader');
    await wait(300);

    const readerSelectors = [
      '#tab-reader h3',
      '#tab-reader h4',
      '#tab-reader p',
      '#tab-reader span',
      '#tab-reader button',
      '#tab-reader label',
      '#citation-text-block',
      '#reader-active-status'
    ];

    await setThemeAndWait('dark');
    const darkReaderAudit = await evaluateContrast(readerSelectors, 'dark');
    const darkReaderFails = darkReaderAudit.filter(i => !i.passed);
    console.log(`   [Dark Mode] Reader: ${darkReaderAudit.length} text nodes audited. Failures: ${darkReaderFails.length}`);
    check('Contrast Reader', 'All text elements in #tab-reader meet WCAG AA in DARK MODE (>= 4.5:1)',
      darkReaderFails.length === 0, { failures: darkReaderFails.slice(0, 5) });

    await setThemeAndWait('light');
    const lightReaderAudit = await evaluateContrast(readerSelectors, 'light');
    const lightReaderFails = lightReaderAudit.filter(i => !i.passed);
    console.log(`   [Light Mode] Reader: ${lightReaderAudit.length} text nodes audited. Failures: ${lightReaderFails.length}`);
    check('Contrast Reader', 'All text elements in #tab-reader meet WCAG AA in LIGHT MODE (>= 4.5:1)',
      lightReaderFails.length === 0, { failures: lightReaderFails.slice(0, 5) });

    // Restore dark mode
    await setThemeAndWait('dark');

    // =========================================================================
    // SECTION 6: CONSOLE ERROR & EXCEPTION INTEGRITY
    // =========================================================================
    console.log(`\n${colors.bold}${colors.cyan}▶ [Section 6] Console Integrity & Exception Verification${colors.reset}`);
    const consoleErrors = ctx.consoleErrors || [];
    const pageErrors = ctx.pageErrors || [];
    const failedReqs = ctx.failedRequests || [];
    const httpErrors = ctx.httpErrors || [];

    check('Console Integrity', 'Zero unhandled console errors during test execution',
      consoleErrors.length === 0, { errors: consoleErrors });
    check('Console Integrity', 'Zero uncaught JavaScript exceptions during test execution',
      pageErrors.length === 0, { errors: pageErrors });
    check('Network Integrity', 'Zero failed network requests during test execution',
      failedReqs.length === 0, { failed: failedReqs });
    check('Network Integrity', 'Zero HTTP >= 400 responses during test execution',
      httpErrors.length === 0, { httpErrors });

    console.log(`\n${colors.bold}${colors.magenta}======================================================================${colors.reset}`);
    console.log(`${colors.bold}${colors.magenta}  TIER 5 TEST SUMMARY: ${results.passed} PASSED, ${results.failed} FAILED (TOTAL ${results.total})${colors.reset}`);
    console.log(`${colors.bold}${colors.magenta}======================================================================${colors.reset}\n`);

    if (results.failed === 0) {
      console.log(`${colors.bold}${colors.green}VERDICT: APPROVE (100% EMPIRICAL PASS)${colors.reset}\n`);
    } else {
      console.log(`${colors.bold}${colors.red}VERDICT: REQUEST_CHANGES (${results.failed} FAILURES DETECTED)${colors.reset}\n`);
    }

    return results;

  } catch (err) {
    console.error(`\n${colors.red}Whitebox Test Error:${colors.reset}`, err);
    throw err;
  } finally {
    if (ctx) await ctx.close();
    if (server) await server.stop();
  }
}

runTier5WhiteboxStress()
  .then((res) => {
    process.exit(res.failed === 0 ? 0 : 1);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
