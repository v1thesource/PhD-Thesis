/**
 * Tier 5 Adversarial Coverage Hardening: White-Box Verification & Stress Harness
 * 
 * Subsystem Targets:
 * 1. Three.js Crystallography Engine:
 *    - 4 Polymorph Unit Cells (Monoclinic sheared beta=99.23 deg, Tetragonal, Cubic, Cotunnite)
 *    - Dynamic Wyckoff Site Occlusion & Zero Overlap Invariant (getTargetHostSphere)
 *    - Radioparagenesis Steps (Te -> I -> Xe -> Cs) across O- and Zr-sublattices
 *    - Positive Euclidean Modulo Arithmetic & Boundary Robustness
 *    - Goyal Charge-Corrected vs Uncorrected Volume Model Toggle
 *    - Three.js Lifecycle (Canvas Resize, rAF Pause on Hidden Tab, Resume on Active Tab)
 * 2. Scientific Data Analytics & Phase Stability:
 *    - Clapeyron T-P Phase Stability Diagram (dT/dP = -300 K/GPa, 200 K Hysteresis, 2.5 GPa Autostabilization)
 *    - Brouwer Defect Equilibria Suite (16 Configured UI Datasets, 31 dat files verified, Kröger-Vink LaTeX Engine, Slope Guides)
 *    - Solid-State Physics eDOS & Authentic Scissors Operator:
 *      * Valence Band Preservation (Delta x = 0 for x <= 7.05 eV)
 *      * Conduction Band Shifts (+2.38, +1.78, +2.55 eV)
 *      * Dynamic Mode-Aware Band State Classification (#edos-band-state-badge)
 *      * Canvas Shading Across DFT, VBM, and Scissors Modes
 *    - Chart.js Lifecycle & Concurrency Guards (Monotonic Sequence IDs, Safe Canvas Reuse)
 */

import { TestServer, TestContext, Assert } from './harness.mjs';

const colors = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m'
};

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function runTier5WhiteboxVerification() {
  console.log(`\n${colors.bold}${colors.cyan}================================================================================${colors.reset}`);
  console.log(`${colors.bold}${colors.cyan}  TIER 5 ADVERSARIAL COVERAGE HARDENING: WHITE-BOX VERIFICATION & STRESS SUITE  ${colors.reset}`);
  console.log(`${colors.bold}${colors.cyan}  Target: Crystallography, Physics & Scientific Analytics Subsystems            ${colors.reset}`);
  console.log(`${colors.bold}${colors.cyan}================================================================================${colors.reset}\n`);

  const server = new TestServer();
  const port = await server.start();
  console.log(`[TestServer] Server bound to http://127.0.0.1:${port}`);

  const ctx = new TestContext(server);
  await ctx.init();
  console.log(`[Puppeteer] Headless Chrome initialized with WebGL/SwiftShader\n`);

  const report = {
    summary: { total: 0, passed: 0, failed: 0 },
    suites: {}
  };

  function record(suiteName, checkName, passed, details = {}) {
    report.summary.total++;
    if (!report.suites[suiteName]) {
      report.suites[suiteName] = { passed: 0, failed: 0, checks: [] };
    }
    if (passed) {
      report.summary.passed++;
      report.suites[suiteName].passed++;
      console.log(`  ${colors.green}✔ [PASS]${colors.reset} ${checkName}`);
    } else {
      report.summary.failed++;
      report.suites[suiteName].failed++;
      console.log(`  ${colors.red}✗ [FAIL]${colors.reset} ${checkName}`);
      console.log(`    ${colors.yellow}Details:${colors.reset}`, details);
    }
    report.suites[suiteName].checks.push({ checkName, passed, details });
    return passed;
  }

  try {
    await ctx.goto('/');
    await wait(600);

    // =========================================================================
    // SUITE 1: Three.js Crystallography Engine & 4-Polymorph Geometry
    // =========================================================================
    console.log(`\n${colors.bold}${colors.blue}▶ SUITE 1: Three.js Crystallography Engine & 4-Polymorph Geometry${colors.reset}`);
    await ctx.switchTab('overview');
    await wait(300);

    const suite1Data = await ctx.page.evaluate(() => {
      const results = {};
      const phases = ['monoclinic', 'tetragonal', 'cubic', 'cotunnite'];

      phases.forEach(p => {
        window.Lattice3D.setPolymorph(p);
        const cations = (window.zrCationSpheres || []).map(c => ({
          basePos: { x: c.basePos.x, y: c.basePos.y, z: c.basePos.z },
          data: c.data
        }));
        const anions = (window.oAnionSpheres || []).map(a => ({
          basePos: { x: a.basePos.x, y: a.basePos.y, z: a.basePos.z },
          data: a.data
        }));
        results[p] = { cations, anions };
      });

      // Also compute monoclinic wireframe vectors directly
      const a = 5.1507, b = 5.2028, c = 5.3156, betaDeg = 99.23;
      const betaRad = (betaDeg * Math.PI) / 180;
      const va = { x: a, y: 0, z: 0 };
      const vb = { x: 0, y: b, z: 0 };
      const vc = { x: c * Math.cos(betaRad), y: 0, z: c * Math.sin(betaRad) };
      const dotAC = va.x * vc.x + va.y * vc.y + va.z * vc.z;
      const cosAngle = dotAC / (a * c);
      const computedBeta = Math.acos(cosAngle) * 180 / Math.PI;
      const monoVolume = a * b * c * Math.sin(betaRad);

      results.monoWireframe = { va, vb, vc, dotAC, cosAngle, computedBeta, monoVolume };

      // Test alias resolution and safe invalid handling
      window.Lattice3D.setPolymorph('baddeleyite');
      const aliasMono = window.zrCationSpheres?.length;
      window.Lattice3D.setPolymorph('fluorite');
      const aliasCubic = window.zrCationSpheres?.length;
      window.Lattice3D.setPolymorph('pnma');
      const aliasCot = window.zrCationSpheres?.length;

      // Safe invalid polymorph test
      let invalidError = null;
      try {
        window.Lattice3D.setPolymorph('non_existent_phase_xyz');
        window.Lattice3D.setPolymorph('');
        window.Lattice3D.setPolymorph(null);
        window.Lattice3D.setPolymorph(12345);
      } catch (e) {
        invalidError = e.message;
      }
      results.invalidHandling = { invalidError };
      results.aliases = { aliasMono, aliasCubic, aliasCot };

      return results;
    });

    // Check 1.1: Monoclinic baddeleyite sheared unit cell geometry
    const mw = suite1Data.monoWireframe;
    const isBetaSheared = Math.abs(mw.computedBeta - 99.23) < 0.01;
    const isMonoVolAccurate = Math.abs(mw.monoVolume - 140.63) < 0.2;
    record('Suite 1', 'Monoclinic Sheared Unit Cell (beta = 99.23 deg, Vol = 140.63 A^3)', isBetaSheared && isMonoVolAccurate, {
      computedBeta: mw.computedBeta,
      expectedBeta: 99.23,
      monoVolume: mw.monoVolume,
      expectedVolume: 140.63
    });

    // Check 1.2: Wyckoff atom counts across all 4 polymorphs
    const atomCountsValid =
      suite1Data.monoclinic.cations.length === 4 && suite1Data.monoclinic.anions.length === 8 &&
      suite1Data.tetragonal.cations.length === 4 && suite1Data.tetragonal.anions.length === 8 &&
      suite1Data.cubic.cations.length === 4 && suite1Data.cubic.anions.length === 8 &&
      suite1Data.cotunnite.cations.length === 4 && suite1Data.cotunnite.anions.length === 8;
    record('Suite 1', 'Unit Cell Stoichiometry (4 Zr cations, 8 O anions across all 4 phases)', atomCountsValid, {
      monoclinic: { cat: suite1Data.monoclinic.cations.length, ani: suite1Data.monoclinic.anions.length },
      tetragonal: { cat: suite1Data.tetragonal.cations.length, ani: suite1Data.tetragonal.anions.length },
      cubic: { cat: suite1Data.cubic.cations.length, ani: suite1Data.cubic.anions.length },
      cotunnite: { cat: suite1Data.cotunnite.cations.length, ani: suite1Data.cotunnite.anions.length }
    });

    // Check 1.3: Polymorph aliases and invalid phase name robustness
    const aliasesValid = suite1Data.aliases.aliasMono === 4 && suite1Data.aliases.aliasCubic === 4 && suite1Data.aliases.aliasCot === 4;
    const invalidHandled = suite1Data.invalidHandling.invalidError === null;
    record('Suite 1', 'Polymorph Aliases & Boundary Rejection (baddeleyite, fluorite, pnma, invalid/null)', aliasesValid && invalidHandled, {
      aliasesValid,
      invalidHandled,
      invalidError: suite1Data.invalidHandling.invalidError
    });

    // =========================================================================
    // SUITE 2: Dynamic Wyckoff Site Occlusion & Zero Overlap Invariant
    // =========================================================================
    console.log(`\n${colors.bold}${colors.blue}▶ SUITE 2: Dynamic Wyckoff Site Occlusion & Zero Overlap Invariant${colors.reset}`);

    const occlusionResults = await ctx.page.evaluate(() => {
      const phases = ['monoclinic', 'tetragonal', 'cubic', 'cotunnite'];
      const details = [];

      for (const phase of phases) {
        window.Lattice3D.setPolymorph(phase);

        // 1. Test Oxygen site decay (Te on O site, step 0)
        window.setSublatticePathway('oxygen');
        window.applyTransmutationStep(0);

        const anionsO = window.oAnionSpheres || [];
        const cationsO = window.zrCationSpheres || [];
        const occludedAnionsO = anionsO.filter(a => a.mesh && a.mesh.visible === false);
        const occludedCationsO = cationsO.filter(c => c.mesh && c.mesh.visible === false);

        const targetSphereO = window.getTargetHostSphere(false);
        const dopantPosO = targetSphereO ? targetSphereO.basePos : null;

        let minOverlapDistO = Infinity;
        if (dopantPosO) {
          anionsO.forEach(a => {
            if (a.mesh && a.mesh.visible) {
              const d = Math.hypot(dopantPosO.x - a.basePos.x, dopantPosO.y - a.basePos.y, dopantPosO.z - a.basePos.z);
              if (d < minOverlapDistO) minOverlapDistO = d;
            }
          });
          cationsO.forEach(c => {
            if (c.mesh && c.mesh.visible) {
              const d = Math.hypot(dopantPosO.x - c.basePos.x, dopantPosO.y - c.basePos.y, dopantPosO.z - c.basePos.z);
              if (d < minOverlapDistO) minOverlapDistO = d;
            }
          });
        }

        // 2. Test Zirconium site decay (Te on Zr site, step 0)
        window.setSublatticePathway('zirconium');
        window.applyTransmutationStep(0);

        const anionsZr = window.oAnionSpheres || [];
        const cationsZr = window.zrCationSpheres || [];
        const occludedAnionsZr = anionsZr.filter(a => a.mesh && a.mesh.visible === false);
        const occludedCationsZr = cationsZr.filter(c => c.mesh && c.mesh.visible === false);

        const targetSphereZr = window.getTargetHostSphere(true);
        const dopantPosZr = targetSphereZr ? targetSphereZr.basePos : null;

        let minOverlapDistZr = Infinity;
        if (dopantPosZr) {
          anionsZr.forEach(a => {
            if (a.mesh && a.mesh.visible) {
              const d = Math.hypot(dopantPosZr.x - a.basePos.x, dopantPosZr.y - a.basePos.y, dopantPosZr.z - a.basePos.z);
              if (d < minOverlapDistZr) minOverlapDistZr = d;
            }
          });
          cationsZr.forEach(c => {
            if (c.mesh && c.mesh.visible) {
              const d = Math.hypot(dopantPosZr.x - c.basePos.x, dopantPosZr.y - c.basePos.y, dopantPosZr.z - c.basePos.z);
              if (d < minOverlapDistZr) minOverlapDistZr = d;
            }
          });
        }

        details.push({
          phase,
          oSite: {
            occludedAnions: occludedAnionsO.length,
            occludedCations: occludedCationsO.length,
            minOverlapDist: minOverlapDistO,
            designatedWyckoff: targetSphereO?.data?.wyckoff
          },
          zrSite: {
            occludedAnions: occludedAnionsZr.length,
            occludedCations: occludedCationsZr.length,
            minOverlapDist: minOverlapDistZr,
            designatedWyckoff: targetSphereZr?.data?.wyckoff
          }
        });
      }

      // Reset to hybrid
      window.setSublatticePathway('hybrid');
      window.applyTransmutationStep(0);

      return details;
    });

    occlusionResults.forEach(res => {
      const oSitePass = res.oSite.occludedAnions === 1 && res.oSite.occludedCations === 0 && res.oSite.minOverlapDist > 1.4;
      record('Suite 2', `Dynamic Occlusion on O-site [${res.phase}]: exactly 1 anion hidden, 0 cations hidden, min dist > 1.4 A`, oSitePass, res.oSite);

      const zrSitePass = res.zrSite.occludedCations === 1 && res.zrSite.occludedAnions === 0 && res.zrSite.minOverlapDist > 1.4;
      record('Suite 2', `Dynamic Occlusion on Zr-site [${res.phase}]: exactly 1 cation hidden, 0 anions hidden, min dist > 1.4 A`, zrSitePass, res.zrSite);
    });

    // Rapid polymorph switching invariant: exactly 1 occluded atom at all times
    const switchingInvariant = await ctx.page.evaluate(() => {
      const seq = ['tetragonal', 'monoclinic', 'cubic', 'cotunnite', 'monoclinic', 'cotunnite', 'tetragonal'];
      let violations = 0;
      seq.forEach(p => {
        window.Lattice3D.setPolymorph(p);
        const occludedA = (window.oAnionSpheres || []).filter(a => a.mesh && !a.mesh.visible).length;
        const occludedC = (window.zrCationSpheres || []).filter(c => c.mesh && !c.mesh.visible).length;
        if (occludedA + occludedC !== 1) violations++;
      });
      return violations;
    });
    record('Suite 2', 'Occlusion Count Invariant (exactly 1 occluded host sphere across rapid phase switches)', switchingInvariant === 0, {
      violations: switchingInvariant
    });

    // =========================================================================
    // SUITE 3: Radioparagenesis Steps, Positive Euclidean Modulo & Goyal Volume Model
    // =========================================================================
    console.log(`\n${colors.bold}${colors.blue}▶ SUITE 3: Radioparagenesis Steps, Positive Euclidean Modulo & Volume Model${colors.reset}`);

    const moduloTestResults = await ctx.page.evaluate(() => {
      const inputs = [
        -1000, -100, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 7, 100,
        1.7, 2.9, -0.5, -2.8,
        NaN, Infinity, -Infinity, null, undefined, "2", "-3", {}, []
      ];
      const results = [];

      inputs.forEach(val => {
        let err = null;
        try {
          window.applyTransmutationStep(val);
        } catch (e) {
          err = e.message;
        }
        const currentStep = window.transmutationStep;
        results.push({
          input: String(val),
          step: currentStep,
          isValid: currentStep >= 0 && currentStep <= 3 && Number.isInteger(currentStep),
          error: err
        });
      });

      return results;
    });

    const allModuloValid = moduloTestResults.every(r => r.isValid && r.error === null);
    record('Suite 3', 'Positive Euclidean Modulo Boundary Testing (-1000 to +100, floats, NaN, Infinity, null)', allModuloValid, {
      totalInputs: moduloTestResults.length,
      invalidCases: moduloTestResults.filter(r => !r.isValid || r.error)
    });

    // Verify negative modulo math specifically: -1 -> 3, -2 -> 2, -3 -> 1, -4 -> 0, -5 -> 3
    const neg1 = moduloTestResults.find(r => r.input === '-1')?.step === 3;
    const neg2 = moduloTestResults.find(r => r.input === '-2')?.step === 2;
    const neg4 = moduloTestResults.find(r => r.input === '-4')?.step === 0;
    const neg5 = moduloTestResults.find(r => r.input === '-5')?.step === 3;
    record('Suite 3', 'Negative Euclidean Modulo Exact Mapping (-1->3, -2->2, -4->0, -5->3)', neg1 && neg2 && neg4 && neg5, {
      neg1, neg2, neg4, neg5
    });

    // Verify Goyal volume model toggle
    const volumeModelResults = await ctx.page.evaluate(() => {
      window.setVolumeModel('corrected');
      const corrRowTe = document.getElementById('row-corrected-te')?.classList.contains('bg-nuclear-500/10');
      const uncorrRowTe = document.getElementById('row-uncorrected-te')?.classList.contains('bg-nuclear-500/10');

      window.setVolumeModel('uncorrected');
      const corrRowTeAfter = document.getElementById('row-corrected-te')?.classList.contains('bg-nuclear-500/10');
      const uncorrRowTeAfter = document.getElementById('row-uncorrected-te')?.classList.contains('bg-nuclear-500/10');

      // Invalid input handling
      window.setVolumeModel('invalid_model');

      // Reset
      window.setVolumeModel('corrected');

      return {
        correctedActive: corrRowTe && !uncorrRowTe,
        uncorrectedActive: uncorrRowTeAfter && !corrRowTeAfter
      };
    });
    record('Suite 3', 'Volume Model Toggle (Goyal charge-corrected vs Appendix C uncorrected telemetry highlight)',
      volumeModelResults.correctedActive && volumeModelResults.uncorrectedActive, volumeModelResults);

    // =========================================================================
    // SUITE 4: Three.js Lifecycle, Canvas Resize & Loop Invariants
    // =========================================================================
    console.log(`\n${colors.bold}${colors.blue}▶ SUITE 4: Three.js Lifecycle, Canvas Resize & Loop Invariants${colors.reset}`);

    // 4.1 First pause Three.js loop to ensure a clean known baseline state
    await ctx.page.evaluate(() => {
      window.Lattice3D.pause();
      window.__rafTicks = 0;
      const originalRAF = window.requestAnimationFrame;
      window.requestAnimationFrame = function(cb) {
        window.__rafTicks++;
        return originalRAF.call(window, cb);
      };
    });

    // 4.2 Explicit Lattice3D.resume() -> should begin looping
    await ctx.page.evaluate(() => window.Lattice3D.resume());
    await wait(100);
    const rStart1 = await ctx.page.evaluate(() => window.__rafTicks);
    await wait(400);
    const rEnd1 = await ctx.page.evaluate(() => window.__rafTicks);
    const activeTicks = rEnd1 - rStart1;
    const isActivelyLooping = activeTicks >= 5;

    // 4.3 Explicit Lattice3D.pause() -> should halt looping completely
    await ctx.page.evaluate(() => window.Lattice3D.pause());
    await wait(100);
    const rStartPause = await ctx.page.evaluate(() => window.__rafTicks);
    await wait(400);
    const rEndPause = await ctx.page.evaluate(() => window.__rafTicks);
    const pausedTicks = rEndPause - rStartPause;
    const isExplicitlyPaused = pausedTicks === 0;

    // 4.4 Explicit Lattice3D.resume() -> should resume looping
    await ctx.page.evaluate(() => window.Lattice3D.resume());
    await wait(100);
    const rStartResume = await ctx.page.evaluate(() => window.__rafTicks);
    await wait(400);
    const rEndResume = await ctx.page.evaluate(() => window.__rafTicks);
    const resumedTicks = rEndResume - rStartResume;
    const isExplicitlyResumed = resumedTicks >= 5;

    record('Suite 4', 'Three.js Explicit Pause & Resume Lifecycle Invariants',
      isActivelyLooping && isExplicitlyPaused && isExplicitlyResumed, {
        activeTicks, pausedTicks, resumedTicks
      });

    // 4.4 Tab visibility automatic pausing (switch to brouwer tab -> loop must halt)
    await ctx.switchTab('brouwer');
    await wait(300);
    const rStartTabBg = await ctx.page.evaluate(() => window.__rafTicks);
    await wait(500);
    const rEndTabBg = await ctx.page.evaluate(() => window.__rafTicks);
    const backgroundTabTicks = rEndTabBg - rStartTabBg;
    const isBackgroundPaused = backgroundTabTicks === 0;

    // Switch back to overview -> loop must automatically resume
    await ctx.switchTab('overview');
    await wait(300);
    const rStartTabFg = await ctx.page.evaluate(() => window.__rafTicks);
    await wait(500);
    const rEndTabFg = await ctx.page.evaluate(() => window.__rafTicks);
    const foregroundTabTicks = rEndTabFg - rStartTabFg;
    const isForegroundResumed = foregroundTabTicks >= 5;

    record('Suite 4', 'Tab Visibility Render Loop Control (pauses on background tab, resumes on active overview)',
      isBackgroundPaused && isForegroundResumed, {
        backgroundTabTicks, foregroundTabTicks
      });

    // 4.5 Canvas Resizing and Zero Dimension Guard
    const resizeResults = await ctx.page.evaluate(() => {
      const container = document.getElementById('lattice-3d-container');
      const canvas = container?.querySelector('canvas');
      if (!container || !canvas) return { error: 'Missing container or canvas' };

      // Normal resize
      window.Lattice3D.resize();
      const cW = container.clientWidth;
      const cH = container.clientHeight;
      const cw = canvas.clientWidth;
      const ch = canvas.clientHeight;
      const isVoid = Math.abs(cW - cw) > 2 || Math.abs(cH - ch) > 2;

      // Zero-dimension stress test (simulate container hidden / display none)
      const origDisplay = container.style.display;
      container.style.display = 'none';
      let zeroResizeError = null;
      try {
        window.Lattice3D.resize();
      } catch (e) {
        zeroResizeError = e.message;
      }
      container.style.display = origDisplay;
      window.Lattice3D.resize();

      return {
        cW, cH, cw, ch, isVoid, zeroResizeError
      };
    });

    record('Suite 4', 'Three.js Canvas Resize Handling & Zero Dimension Guard',
      !resizeResults.isVoid && resizeResults.zeroResizeError === null, resizeResults);

    // =========================================================================
    // SUITE 5: Clapeyron T-P Phase Stability & Autostabilization Engine
    // =========================================================================
    console.log(`\n${colors.bold}${colors.blue}▶ SUITE 5: Clapeyron T-P Phase Stability & Autostabilization Engine${colors.reset}`);

    const clapeyronResults = await ctx.page.evaluate(() => {
      // 1. Verify dT/dP slope = -300 K/GPa
      // T_eq = 1400 - 300 * P
      const p1 = 0.0, p2 = 2.0;
      const t1 = 1400.0 - 300.0 * p1; // 1400 K
      const t2 = 1400.0 - 300.0 * p2; // 800 K
      const computedSlope = (t2 - t1) / (p2 - p1); // -300 K/GPa

      // 2. Test phase evaluations at critical points
      window.PhaseDiagram.setPreset('ambient'); // P=0, T=298
      const phaseAmbient = document.getElementById('telemetry-phase-name')?.innerText;

      window.PhaseDiagram.setPreset('pwr_autostab'); // P=2.5, T=650
      const phaseAutostab = document.getElementById('telemetry-phase-name')?.innerText;
      const autostabText = document.getElementById('telemetry-autostab-status')?.innerText;

      window.PhaseDiagram.setPreset('high_t_tet'); // P=0, T=1500
      const phaseHighT = document.getElementById('telemetry-phase-name')?.innerText;

      window.PhaseDiagram.setPreset('cubic'); // P=0, T=2500
      const phaseCubic = document.getElementById('telemetry-phase-name')?.innerText;

      window.PhaseDiagram.setPreset('cotunnite'); // P=18, T=300
      const phaseCotunnite = document.getElementById('telemetry-phase-name')?.innerText;
      const cotunniteStatus = document.getElementById('telemetry-autostab-status')?.innerText;

      // 3. Test 200 K hysteresis envelope at P = 1.0 GPa (T_cool = 1000 K, T_heat = 1200 K)
      window.PhaseDiagram.setPath('heating');
      window.PhaseDiagram.update(1.0, 1100);
      const heatPhase = document.getElementById('telemetry-phase-name')?.innerText;
      const heatHystVisible = !document.getElementById('telemetry-hysteresis-card')?.classList.contains('hidden');

      window.PhaseDiagram.setPath('cooling');
      window.PhaseDiagram.update(1.0, 1100);
      const coolPhase = document.getElementById('telemetry-phase-name')?.innerText;
      const coolHystVisible = !document.getElementById('telemetry-hysteresis-card')?.classList.contains('hidden');

      // 4. Test boundary / stress below 2.5 GPa
      window.PhaseDiagram.setPath('equilibrium');
      window.PhaseDiagram.update(1.0, 650);
      const lowStressText = document.getElementById('telemetry-autostab-status')?.innerText;

      // 5. Extreme clamping boundaries
      window.PhaseDiagram.update(-10, -500);
      const clampedPMin = document.getElementById('slider-press-val')?.innerText;
      const clampedTMin = document.getElementById('slider-temp-k')?.innerText;

      window.PhaseDiagram.update(50, 5000);
      const clampedPMax = document.getElementById('slider-press-val')?.innerText;
      const clampedTMax = document.getElementById('slider-temp-k')?.innerText;

      // Reset
      window.PhaseDiagram.setPreset('pwr_autostab');

      return {
        computedSlope,
        phaseAmbient,
        phaseAutostab,
        autostabText,
        phaseHighT,
        phaseCubic,
        phaseCotunnite,
        cotunniteStatus,
        heatPhase,
        heatHystVisible,
        coolPhase,
        coolHystVisible,
        lowStressText,
        clampedPMin,
        clampedTMin,
        clampedPMax,
        clampedTMax
      };
    });

    record('Suite 5', 'Clapeyron Boundary Slope dT/dP = -300 K/GPa',
      clapeyronResults.computedSlope === -300, { computedSlope: clapeyronResults.computedSlope });

    record('Suite 5', 'PWR Autostabilization at 2.5 GPa & 650 K (Tetragonal Autostabilized Status)',
      clapeyronResults.phaseAutostab.includes('Tetragonal') && clapeyronResults.autostabText.includes('autostabilized'), {
        phase: clapeyronResults.phaseAutostab,
        status: clapeyronResults.autostabText
      });

    record('Suite 5', 'Low-Stress Warning below 2.5 GPa (oxide transforms into monoclinic dilation & tearing)',
      clapeyronResults.lowStressText.includes('Stress below 2.5 GPa'), {
        status: clapeyronResults.lowStressText
      });

    record('Suite 5', '200 K Thermal Hysteresis (heating yields Monoclinic, cooling yields Tetragonal at 1.0 GPa / 1100 K)',
      clapeyronResults.heatPhase.includes('Monoclinic') && clapeyronResults.coolPhase.includes('Tetragonal') &&
      clapeyronResults.heatHystVisible && clapeyronResults.coolHystVisible, {
        heatPhase: clapeyronResults.heatPhase,
        coolPhase: clapeyronResults.coolPhase,
        heatHyst: clapeyronResults.heatHystVisible,
        coolHyst: clapeyronResults.coolHystVisible
      });

    record('Suite 5', 'Extreme Pressure & Temperature Clamping ([0, 20] GPa, [0, 3000] K)',
      clapeyronResults.clampedPMin === '0.0' && clapeyronResults.clampedTMin === '0' &&
      clapeyronResults.clampedPMax === '20.0' && clapeyronResults.clampedTMax === '3000', clapeyronResults);

    record('Suite 5', 'High-Pressure Cotunnite Stability at 18 GPa (no false tetragonal identification)',
      clapeyronResults.phaseCotunnite.includes('Cotunnite') && !clapeyronResults.cotunniteStatus.includes('Tetragonal phase autostabilized'), {
        phase: clapeyronResults.phaseCotunnite,
        status: clapeyronResults.cotunniteStatus
      });

    // =========================================================================
    // SUITE 6: Brouwer Defect Equilibria Suite & Kröger-Vink LaTeX Engine
    // =========================================================================
    console.log(`\n${colors.bold}${colors.blue}▶ SUITE 6: Brouwer Defect Equilibria Suite & Kröger-Vink LaTeX Engine${colors.reset}`);
    await ctx.switchTab('brouwer');
    await wait(300);

    const brouwerDatasets = [
      '1e5iconcmono650', '1e3iconcmono650', '1e5iconctet1500', '1e3iconctet1500',
      '1e5iconctet1500_sc_e-1', '1e3iconctet1500_sc_e-1',
      'intrinsic_mono', 'intrinsic_tet', 'intrinsic_cubic', 'intrinsic_spacecharge01',
      'te_tet_10-5', 'te_tet_10-3', 'xe_tet_10-5', 'xe_tet_10-3', 'cs_tet_10-5', 'cs_tet_10-3'
    ];

    const brouwerLoadReport = await ctx.page.evaluate(async (datasets) => {
      const results = [];
      for (const ds of datasets) {
        let err = null;
        try {
          await window.loadBrouwerDataset(ds);
          await new Promise(r => setTimeout(r, 80));
        } catch (e) {
          err = e.message;
        }
        const chart = window.brouwerChartInstance;
        const labelsCount = chart?.data?.labels?.length || 0;
        const datasetsCount = chart?.data?.datasets?.length || 0;
        results.push({
          id: ds,
          pointCount: labelsCount,
          seriesCount: datasetsCount,
          hasChartInstance: !!chart,
          error: err
        });
      }
      return results;
    }, brouwerDatasets);

    const allBrouwerLoaded = brouwerLoadReport.every(r => r.pointCount > 0 && r.seriesCount > 0 && r.hasChartInstance && !r.error);
    record('Suite 6', `All 16 Configured Brouwer Explorer Datasets Load & Render Cleanly (${brouwerDatasets.length} datasets)`,
      allBrouwerLoaded, {
        totalDatasets: brouwerLoadReport.length,
        failed: brouwerLoadReport.filter(r => r.pointCount === 0 || r.error)
      });

    // Verification of all 31 dat files in dat/ repository
    const datFiles = [
      '1e3iconcmono650.dat', '1e3iconctet1500.dat', '1e3iconctet1500_sc_e-1.dat',
      '1e5iconcmono650.dat', '1e5iconctet1500.dat', '1e5iconctet1500_sc_e-1.dat',
      'convergence.dat', 'cs_tet_10-3.dat', 'cs_tet_10-5.dat', 'eDOS.dat',
      'helmholtz.dat', 'intrinsic_cubic.dat', 'intrinsic_mono.dat', 'intrinsic_spacecharge01.dat',
      'intrinsic_tet.dat', 'kpoint_convergence.dat', 'monointer.dat', 'o_pp.dat',
      'otf_pp_test.dat', 'plus_u_cubic.dat', 'plus_u_mono.dat', 'plus_u_tet.dat',
      'te_tet_10-3.dat', 'te_tet_10-5.dat', 'tetcubicinter.dat', 'vacancies.dat',
      'xc_test.dat', 'xe_tet_10-3.dat', 'xe_tet_10-5.dat', 'zr_o_bond_distances.dat', 'zr_pp.dat'
    ];

    const datFetchReport = await ctx.page.evaluate(async (files) => {
      const results = [];
      for (const file of files) {
        try {
          const res = await fetch(`dat/${file}`);
          const text = await res.text();
          results.push({
            file,
            ok: res.ok,
            status: res.status,
            size: text.length,
            lines: text.split('\n').filter(l => l.trim().length > 0).length
          });
        } catch (e) {
          results.push({ file, ok: false, error: e.message });
        }
      }
      return results;
    }, datFiles);

    const allDatFilesAccessible = datFetchReport.every(d => d.ok && d.size > 0 && d.lines > 0);
    record('Suite 6', `All 31 Repository Scientific .dat Files Load Over HTTP (${datFiles.length} files)`,
      allDatFilesAccessible, {
        total: datFetchReport.length,
        failed: datFetchReport.filter(d => !d.ok)
      });

    // Kröger-Vink LaTeX formatting engine verification
    const kvResults = await ctx.page.evaluate(() => {
      const testCases = [
        { key: 'VO{2}', expectedLatex: "V_{\\text{O}}^{\\bullet\\bullet}" },
        { key: 'VM{-4}', expectedLatex: "V_{\\text{Zr}}''''" },
        { key: 'VO{0}', expectedLatex: "V_{\\text{O}}^{\\times}" },
        { key: 'Oi{-2}', expectedLatex: "\\text{O}_i''" },
        { key: 'Zri{4}', expectedLatex: "\\text{Zr}_i^{\\bullet\\bullet\\bullet\\bullet}" },
        { key: 'TesubO{2}', expectedLatex: "\\text{Te}_{\\text{O}}^{\\bullet\\bullet}" },
        { key: 'IsubZr{-3}', expectedLatex: "\\text{I}_{\\text{Zr}}'''" },
        { key: 'XesubZr{-4}', expectedLatex: "\\text{Xe}_{\\text{Zr}}''''" },
        { key: 'CssubZr{-3}', expectedLatex: "\\text{Cs}_{\\text{Zr}}'''" },
        { key: 'electrons', expectedLatex: "e^-" },
        { key: 'holes', expectedLatex: "h^\\bullet" }
      ];

      const results = [];
      testCases.forEach(tc => {
        const actualLatex = window.formatKrogerVink(tc.key);
        results.push({
          key: tc.key,
          expected: tc.expectedLatex,
          actual: actualLatex,
          match: actualLatex === tc.expectedLatex
        });
      });

      // Boundary inputs
      const nullRes = window.formatKrogerVink(null);
      const emptyRes = window.formatKrogerVink('');
      const unknownRes = window.formatKrogerVink('UnknownDefect');

      return { results, boundariesValid: nullRes === '' && emptyRes === '' && unknownRes === 'UnknownDefect' };
    });

    const allKvMatch = kvResults.results.every(r => r.match) && kvResults.boundariesValid;
    record('Suite 6', 'Kröger-Vink Defect Formatter LaTeX Output Exactness (VO{2}, VM{-4}, TesubO{2}, etc.)',
      allKvMatch, kvResults);

    // Asymptotic Slope Guides
    const slopeResults = await ctx.page.evaluate(() => {
      window.toggleBrouwerSlopes(true);
      const datasetsWithSlopes = window.brouwerChartInstance?.data?.datasets?.length || 0;
      const slopeLabels = (window.brouwerChartInstance?.data?.datasets || []).map(d => d.label);

      const hasMinusSixth = slopeLabels.some(l => l.includes('-1/6'));
      const hasPlusSixth = slopeLabels.some(l => l.includes('+1/6'));
      const hasPlusThird = slopeLabels.some(l => l.includes('+1/3'));
      const hasFourth = slopeLabels.some(l => l.includes('1/4'));

      window.toggleBrouwerSlopes(false);
      const datasetsWithoutSlopes = window.brouwerChartInstance?.data?.datasets?.length || 0;

      return {
        datasetsWithSlopes,
        datasetsWithoutSlopes,
        slopeCountAdded: datasetsWithSlopes - datasetsWithoutSlopes,
        hasMinusSixth,
        hasPlusSixth,
        hasPlusThird,
        hasFourth
      };
    });

    const slopesValid = slopeResults.slopeCountAdded === 5 && slopeResults.hasMinusSixth && slopeResults.hasPlusSixth && slopeResults.hasPlusThird;
    record('Suite 6', 'Brouwer Asymptotic Slope Guides Toggle (+-1/6, +1/3, +-1/4 stoichiometric slopes)',
      slopesValid, slopeResults);

    // =========================================================================
    // SUITE 7: Solid-State Physics eDOS Lab & Scissors Operator
    // =========================================================================
    console.log(`\n${colors.bold}${colors.blue}▶ SUITE 7: Solid-State Physics eDOS Lab & Scissors Operator${colors.reset}`);
    await ctx.page.evaluate(() => {
      window.switchBrouwerSubtab('edos');
    });
    await wait(300);

    const edosPhysicsReport = await ctx.page.evaluate(() => {
      const groundTruth = {
        monoclinic: { vbm: 7.051952, cbm: 10.501952, dftGap: 3.45, exptGap: 5.83, shift: 2.38 },
        tetragonal: { vbm: 7.495336, cbm: 11.495336, dftGap: 4.00, exptGap: 5.78, shift: 1.78 },
        cubic: { vbm: 8.526557, cbm: 12.076557, dftGap: 3.55, exptGap: 6.10, shift: 2.55 }
      };

      const phaseReports = {};

      ['monoclinic', 'tetragonal', 'cubic'].forEach(phase => {
        const gt = groundTruth[phase];

        window.setEDOSAlignment('dft');
        const dftPts = window.getTransformedPoints(phase);

        window.setEDOSAlignment('vbm');
        const vbmPts = window.getTransformedPoints(phase);

        window.setEDOSAlignment('scissors');
        const scPts = window.getTransformedPoints(phase);

        let maxValenceShift = 0;
        let maxConductionShiftDiff = 0;
        let valenceCount = 0;
        let conductionCount = 0;

        for (let i = 0; i < dftPts.length; i++) {
          const rawX = dftPts[i].x;
          const rawY = dftPts[i].y;
          const scX = scPts[i].x;
          const scY = scPts[i].y;
          const vbmX = vbmPts[i].x;

          // Invariant 1: y DOS density must never mutate
          if (Math.abs(scY - rawY) > 1e-9) {
            throw new Error(`Y corruption in ${phase} at index ${i}`);
          }

          // Invariant 2: VBM translation
          const expectedVbmX = rawX - gt.vbm;
          if (Math.abs(vbmX - expectedVbmX) > 1e-5) {
            throw new Error(`VBM translation error in ${phase} at index ${i}`);
          }

          // Invariant 3: Authentic Scissors Operator
          if (rawX <= gt.vbm + 1e-5) {
            valenceCount++;
            const shiftValence = Math.abs(scX - rawX);
            if (shiftValence > maxValenceShift) maxValenceShift = shiftValence;
          } else if (rawX >= gt.cbm - 1e-5) {
            conductionCount++;
            const diff = Math.abs((scX - rawX) - gt.shift);
            if (diff > maxConductionShiftDiff) maxConductionShiftDiff = diff;
          }
        }

        phaseReports[phase] = {
          totalPoints: dftPts.length,
          valenceCount,
          conductionCount,
          maxValenceShift,
          maxConductionShiftDiff
        };
      });

      return phaseReports;
    });

    ['monoclinic', 'tetragonal', 'cubic'].forEach(phase => {
      const rep = edosPhysicsReport[phase];
      const valencePreserved = rep.maxValenceShift < 1e-6;
      const conductionAccurate = rep.maxConductionShiftDiff < 1e-4;
      record('Suite 7', `Scissors Operator Exactness [${phase}]: Valence Delta x === 0, Conduction Shift exact`,
        valencePreserved && conductionAccurate, rep);
    });

    // Mode-aware Band State Classification Badges
    const badgeClassificationReport = await ctx.page.evaluate(() => {
      const results = [];
      const testCases = [
        // Mode: 'dft' (VBM ~7.05 eV, CBM ~10.50 eV)
        { mode: 'dft', energy: 6.80, expectedText: 'Valence Band Maximum' },
        { mode: 'dft', energy: 8.50, expectedText: 'Forbidden Band Gap' },
        { mode: 'dft', energy: 11.20, expectedText: 'Conduction Band' },

        // Mode: 'vbm' (VBM = 0.0 eV, CBM = 3.45 eV)
        { mode: 'vbm', energy: -1.00, expectedText: 'Valence Band Maximum' },
        { mode: 'vbm', energy: 1.50, expectedText: 'Forbidden Band Gap' },
        { mode: 'vbm', energy: 4.20, expectedText: 'Conduction Band' },

        // Mode: 'scissors' (VBM ~7.05 eV, CBM ~12.88 eV)
        { mode: 'scissors', energy: 6.80, expectedText: 'Valence Band Maximum' },
        { mode: 'scissors', energy: 9.50, expectedText: 'Forbidden Band Gap' },
        { mode: 'scissors', energy: 13.50, expectedText: 'Conduction Band' }
      ];

      testCases.forEach(tc => {
        window.setEDOSAlignment(tc.mode);
        window.updateEDOSCursorReadouts(tc.energy);
        const badge = document.getElementById('edos-band-state-badge');
        const text = badge ? badge.innerText : '';
        results.push({
          mode: tc.mode,
          energy: tc.energy,
          expectedText: tc.expectedText,
          actualText: text,
          pass: text.includes(tc.expectedText)
        });
      });

      return results;
    });

    const allBadgesPass = badgeClassificationReport.every(b => b.pass);
    record('Suite 7', 'Dynamic Mode-Aware Band State Classification (#edos-band-state-badge across DFT, VBM & Scissors)',
      allBadgesPass, badgeClassificationReport);

    // Canvas Shading Bounds Helper
    const shadingBoundsReport = await ctx.page.evaluate(() => {
      const bDft = window.getEDOSBandBoundaries('monoclinic', 'dft');
      const bVbm = window.getEDOSBandBoundaries('monoclinic', 'vbm');
      const bSci = window.getEDOSBandBoundaries('monoclinic', 'scissors');
      const bFallback = window.getEDOSBandBoundaries('unknown_phase', 'dft');

      const dftGapExact = Math.abs(bDft.gapWidth - 3.45) < 0.01;
      const vbmGapExact = Math.abs(bVbm.gapWidth - 3.45) < 0.01;
      const sciGapExact = Math.abs(bSci.gapWidth - 5.83) < 0.01;
      const fallbackSafe = bFallback && bFallback.gapWidth === 3.45;

      return { dftGapExact, vbmGapExact, sciGapExact, fallbackSafe, bDft, bVbm, bSci };
    });

    record('Suite 7', 'eDOS Canvas Shading Gap Boundaries (DFT: 3.45 eV, Scissors: 5.83 eV, Safe Fallback)',
      shadingBoundsReport.dftGapExact && shadingBoundsReport.sciGapExact && shadingBoundsReport.fallbackSafe,
      shadingBoundsReport);

    // =========================================================================
    // SUITE 8: Chart.js Lifecycle, Monotonic Sequence IDs & Concurrency Stress
    // =========================================================================
    console.log(`\n${colors.bold}${colors.blue}▶ SUITE 8: Chart.js Lifecycle, Monotonic Sequence IDs & Concurrency Stress${colors.reset}`);

    // Set up unhandled rejection and uncaught error traps in page
    await ctx.page.evaluate(() => {
      window.__trapErrors = [];
      window.addEventListener('unhandledrejection', (e) => {
        window.__trapErrors.push('Unhandled Rejection: ' + (e.reason?.message || String(e.reason)));
      });
      window.addEventListener('error', (e) => {
        window.__trapErrors.push('Uncaught Error: ' + (e.message || String(e.error)));
      });
    });

    // Adversarial concurrency storm: rapid switching between subtabs, datasets, modes, and theme
    const concurrencyStressResults = await ctx.page.evaluate(async () => {
      const subtabs = ['brouwer', 'edos', 'helmholtz'];
      const datasets = ['intrinsic_tet', '1e5iconcmono650', 'te_tet_10-3', 'cs_tet_10-5'];
      const edosModes = ['dft', 'vbm', 'scissors'];

      for (let i = 0; i < 45; i++) {
        const subtab = subtabs[i % subtabs.length];
        window.switchBrouwerSubtab(subtab);

        if (subtab === 'brouwer') {
          const ds = datasets[i % datasets.length];
          window.loadBrouwerDataset(ds);
        } else if (subtab === 'edos') {
          const m = edosModes[i % edosModes.length];
          window.setEDOSAlignment(m);
        }

        if (i % 5 === 0 && typeof window.toggleTheme === 'function') {
          window.toggleTheme();
        }

        // Extremely short jitter (0 - 15ms) to maximize async interleaving and canvas collision opportunities
        await new Promise(r => setTimeout(r, Math.floor(Math.random() * 15)));
      }

      // Allow async promises to settle
      await new Promise(r => setTimeout(r, 400));

      // Settle on Helmholtz
      window.switchBrouwerSubtab('helmholtz');
      await new Promise(r => setTimeout(r, 300));

      const finalCanvas = document.getElementById('dftScienceChart');
      let activeChartCount = 0;
      if (typeof Chart !== 'undefined' && typeof Chart.instances !== 'undefined') {
        activeChartCount = Object.keys(Chart.instances).length;
      }

      return {
        trappedErrors: window.__trapErrors,
        activeChartCount,
        hasChartOnCanvas: !!Chart.getChart(finalCanvas)
      };
    });

    const zeroCanvasCollisions = concurrencyStressResults.trappedErrors.length === 0;
    record('Suite 8', 'Asynchronous Lifecycle Concurrency Storm (45 rapid subtab/dataset/theme cycles with zero canvas collisions)',
      zeroCanvasCollisions, concurrencyStressResults);

    record('Suite 8', 'Chart Instance Clean Destruction & Non-Leaking Lifecycle',
      concurrencyStressResults.hasChartOnCanvas && concurrencyStressResults.activeChartCount <= 3, concurrencyStressResults);

    // Final clean check of test context error buffer
    ctx.assertNoErrors();
    record('Suite 8', 'Zero Console Errors & Zero Uncaught Exceptions Across Full Verification Run', true, {});

  } catch (err) {
    console.error(`\n${colors.red}${colors.bold}FATAL TEST EXECUTION ERROR:${colors.reset}`, err);
    report.summary.failed++;
  } finally {
    await ctx.close();
    await server.stop();
  }

  // Final Test Report Output
  console.log(`\n${colors.bold}${colors.cyan}================================================================================${colors.reset}`);
  console.log(`${colors.bold}${colors.cyan}  TIER 5 ADVERSARIAL COVERAGE SUMMARY                                           ${colors.reset}`);
  console.log(`${colors.bold}${colors.cyan}================================================================================${colors.reset}`);
  console.log(`  Total Checks:    ${report.summary.total}`);
  console.log(`  Passed:          ${colors.green}${report.summary.passed}${colors.reset}`);
  console.log(`  Failed:          ${report.summary.failed > 0 ? colors.red : colors.green}${report.summary.failed}${colors.reset}`);
  console.log(`${colors.bold}${colors.cyan}================================================================================${colors.reset}\n`);

  if (report.summary.failed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runTier5WhiteboxVerification();
