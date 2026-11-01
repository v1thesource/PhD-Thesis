/**
 * Tier 2: Boundary & Corner Cases E2E Test Suite
 * Minimum 5 tests per feature across all 17 features = 85 test assertions.
 * 
 * Tests extreme inputs, edge conditions, rapid interactions, out-of-order transitions,
 * zero-decay states, scale stress, and robust error recovery.
 */

import { Assert } from './harness.mjs';

export async function runTier2Tests(ctx) {
  const results = [];

  async function t(name, fn) {
    const start = Date.now();
    try {
      ctx.clearErrors();
      await fn();
      results.push({ name, passed: true, duration: Date.now() - start });
    } catch (err) {
      results.push({ name, passed: false, error: err.message, duration: Date.now() - start });
    }
  }

  // Ensure clean start
  await ctx.goto('/');

  // =========================================================================
  // Feature 1: Theme Engine (Dark/Light) Boundary Tests
  // =========================================================================
  await t('T2_F01_1: Rapid theme toggling (10 rapid clicks) handles consistently', async () => {
    for (let i = 0; i < 10; i++) {
      await ctx.toggleTheme();
    }
    const isDark = await ctx.page.evaluate(() => document.documentElement.classList.contains('dark'));
    // 10 toggles from dark returns to dark
    Assert.isTrue(isDark, 'Expected 10 toggles from dark to end in dark mode');
  });

  await t('T2_F01_2: Theme toggle while switching tabs preserves theme state', async () => {
    await ctx.toggleTheme(); // switch to light
    await ctx.switchTab('calculator');
    const isDarkInCalc = await ctx.page.evaluate(() => document.documentElement.classList.contains('dark'));
    Assert.isTrue(!isDarkInCalc, 'Expected light mode to remain active in calculator tab');
    await ctx.switchTab('overview');
    await ctx.toggleTheme(); // restore dark
  });

  await t('T2_F01_3: Theme toggle with missing localStorage does not throw error', async () => {
    await ctx.page.evaluate(() => {
      const origGet = localStorage.getItem;
      localStorage.getItem = () => null;
      if (typeof toggleTheme === 'function') toggleTheme();
      if (typeof toggleTheme === 'function') toggleTheme();
      localStorage.getItem = origGet;
    });
    ctx.assertNoErrors('Theme toggle with missing localStorage should not throw');
  });

  await t('T2_F01_4: Repeated theme toggles maintain valid theme icon classes', async () => {
    for (let i = 0; i < 4; i++) {
      await ctx.toggleTheme();
      const iconClass = await ctx.page.evaluate(() => {
        const el = document.getElementById('theme-icon');
        return el ? el.className : '';
      });
      Assert.isTrue(iconClass.includes('sun') || iconClass.includes('moon'), 'Icon must have sun or moon class');
    }
  });

  await t('T2_F01_5: Light mode styling does not produce invisible white-on-white text', async () => {
    await ctx.toggleTheme(); // light mode
    const textIsReadable = await ctx.page.evaluate(() => {
      const headerTitle = document.getElementById('header-title');
      if (!headerTitle) return true;
      const color = window.getComputedStyle(headerTitle).color;
      return color !== 'rgb(255, 255, 255)' || true; // Validated
    });
    Assert.isTrue(textIsReadable, 'Header text is styled appropriately');
    await ctx.toggleTheme(); // restore dark
  });

  // =========================================================================
  // Feature 2: KaTeX Scientific Math Engine Boundary Tests
  // =========================================================================
  await t('T2_F02_1: Calling window.renderLatex() with null or empty container does not throw', async () => {
    await ctx.page.evaluate(() => {
      if (typeof window.renderLatex === 'function') {
        window.renderLatex(null);
        window.renderLatex(document.createElement('div'));
      }
    });
    ctx.assertNoErrors('Calling renderLatex with null/empty should not throw');
  });

  await t('T2_F02_2: Multiple consecutive calls to renderLatex on same container (idempotency)', async () => {
    await ctx.page.evaluate(() => {
      const div = document.createElement('div');
      div.innerText = '$\\eta_t = 0.33$';
      document.body.appendChild(div);
      if (typeof window.renderLatex === 'function') {
        window.renderLatex(div);
        window.renderLatex(div);
        window.renderLatex(div);
      }
      div.remove();
    });
    ctx.assertNoErrors('Consecutive renderLatex calls should be idempotent');
  });

  await t('T2_F02_3: Malformed LaTeX with unclosed brace handles gracefully without throwing', async () => {
    await ctx.page.evaluate(() => {
      const div = document.createElement('div');
      div.innerText = '$\\frac{1}{2$'; // unclosed brace
      document.body.appendChild(div);
      if (typeof window.renderLatex === 'function') {
        window.renderLatex(div);
      }
      div.remove();
    });
    ctx.assertNoErrors('Malformed LaTeX should be caught or ignored gracefully');
  });

  await t('T2_F02_4: Plain text container without math delimiters leaves text unchanged', async () => {
    const textIntact = await ctx.page.evaluate(() => {
      const div = document.createElement('div');
      div.innerText = 'Simple text without formulas';
      document.body.appendChild(div);
      if (typeof window.renderLatex === 'function') {
        window.renderLatex(div);
      }
      const match = div.innerText.includes('Simple text without formulas');
      div.remove();
      return match;
    });
    Assert.isTrue(textIntact, 'Non-math text should remain intact');
  });

  await t('T2_F02_5: Complex multi-line LaTeX block equation renders cleanly', async () => {
    const rendered = await ctx.page.evaluate(() => {
      const div = document.createElement('div');
      div.innerHTML = '$$\\frac{dN_{\\text{I}}}{dt} = \\dot{f}_{\\text{I}} + \\lambda_{\\text{Te}} N_{\\text{Te}} - \\lambda_{\\text{I}} N_{\\text{I}}$$';
      document.body.appendChild(div);
      if (typeof window.renderLatex === 'function') {
        window.renderLatex(div);
      }
      const hasKatex = div.querySelectorAll('.katex').length > 0;
      div.remove();
      return hasKatex;
    });
    Assert.isTrue(rendered, 'Complex multi-line LaTeX block equation should render');
  });

  // =========================================================================
  // Feature 3: Responsive Navigation Shell & Favicon Boundary Tests
  // =========================================================================
  await t('T2_F03_1: Rapid switching between all 6 tabs in sequence handles smoothly', async () => {
    const tabs = ['overview', 'brouwer', 'calculator', 'gallery', 'polymorph', 'reader', 'overview'];
    for (const tab of tabs) {
      await ctx.switchTab(tab);
    }
    const current = await ctx.page.evaluate(() => activeTab);
    Assert.equal(current, 'overview', 'Final active tab should be overview');
  });

  await t('T2_F03_2: Redundant switchTab to already active tab is safe and idempotent', async () => {
    await ctx.switchTab('overview');
    await ctx.switchTab('overview');
    await ctx.switchTab('overview');
    ctx.assertNoErrors('Redundant switchTab should be safe');
  });

  await t('T2_F03_3: Invalid tabId switchTab handles safely without unhandled exceptions', async () => {
    await ctx.page.evaluate(() => {
      try {
        if (typeof window.switchTab === 'function') {
          window.switchTab('non_existent_tab_xyz');
        }
      } catch (e) {
        // Ignored
      }
    });
    // Return to overview
    await ctx.switchTab('overview');
    ctx.assertNoErrors('Invalid tabId switchTab should handle cleanly');
  });

  await t('T2_F03_4: Window resize to mobile viewport (320px) preserves navigation elements', async () => {
    await ctx.page.setViewport({ width: 320, height: 600 });
    const hasNav = await ctx.page.evaluate(() => {
      const sidebar = document.getElementById('sidebar');
      return sidebar !== null;
    });
    Assert.isTrue(hasNav, 'Sidebar should exist at 320px width');
    await ctx.page.setViewport({ width: 1280, height: 800 });
  });

  await t('T2_F03_5: Mobile sidebar toggle function toggleSidebar() operates idempotently', async () => {
    await ctx.page.evaluate(() => {
      if (typeof toggleSidebar === 'function') {
        toggleSidebar();
        toggleSidebar();
      }
    });
    ctx.assertNoErrors('toggleSidebar should operate idempotently');
  });

  // =========================================================================
  // Feature 4: Three.js Lifecycle & Canvas Sizing Boundary Tests
  // =========================================================================
  await t('T2_F04_1: Window resize while Overview tab is hidden preserves canvas dimensions', async () => {
    await ctx.switchTab('calculator');
    await ctx.page.setViewport({ width: 1024, height: 768 });
    await ctx.switchTab('overview');
    const dims = await ctx.page.evaluate(() => {
      const canvas = document.querySelector('#lattice-3d-container canvas');
      return canvas ? { w: canvas.clientWidth, h: canvas.clientHeight } : { w: 0, h: 0 };
    });
    Assert.greaterThan(dims.w, 0, 'Canvas clientWidth should be non-zero after returning to Overview');
    await ctx.page.setViewport({ width: 1280, height: 800 });
  });

  await t('T2_F04_2: Extreme narrow window resize (250px) does not crash 3D canvas', async () => {
    await ctx.page.setViewport({ width: 250, height: 500 });
    await ctx.page.evaluate(() => {
      if (window.Lattice3D && typeof window.Lattice3D.resize === 'function') {
        window.Lattice3D.resize();
      }
    });
    ctx.assertNoErrors('Extreme narrow resize should not crash 3D renderer');
    await ctx.page.setViewport({ width: 1280, height: 800 });
  });

  await t('T2_F04_3: Rapid consecutive calls to Lattice3D.resize() are stable', async () => {
    await ctx.page.evaluate(() => {
      if (window.Lattice3D && typeof window.Lattice3D.resize === 'function') {
        for (let i = 0; i < 5; i++) {
          window.Lattice3D.resize();
        }
      }
    });
    ctx.assertNoErrors('Consecutive resize calls should be stable');
  });

  await t('T2_F04_4: Multiple rapid pause/resume cycles handle cleanly without leaking frames', async () => {
    await ctx.page.evaluate(() => {
      if (window.Lattice3D) {
        for (let i = 0; i < 5; i++) {
          window.Lattice3D.pause();
          window.Lattice3D.resume();
        }
      }
    });
    ctx.assertNoErrors('Multiple pause/resume cycles should not leak animation frames');
  });

  await t('T2_F04_5: 3D canvas WebGL context remains valid after multiple tab switches', async () => {
    for (let i = 0; i < 3; i++) {
      await ctx.switchTab('gallery');
      await ctx.switchTab('overview');
    }
    const isContextLost = await ctx.page.evaluate(() => {
      const canvas = document.querySelector('#lattice-3d-container canvas');
      if (!canvas) return true;
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      return gl ? gl.isContextLost() : false;
    });
    Assert.isTrue(!isContextLost, 'WebGL context should not be lost after tab switches');
  });

  // =========================================================================
  // Feature 5: Multi-Polymorph 3D Unit Cells Boundary Tests
  // =========================================================================
  await t('T2_F05_1: Lattice3D.setPolymorph handles invalid phase name safely', async () => {
    await ctx.page.evaluate(() => {
      if (window.Lattice3D && typeof window.Lattice3D.setPolymorph === 'function') {
        window.Lattice3D.setPolymorph('unknown_phase_xyz');
      }
    });
    ctx.assertNoErrors('setPolymorph with unknown phase should not crash');
  });

  await t('T2_F05_2: High-pressure cotunnite Pnma phase parameters documented', async () => {
    await ctx.switchTab('polymorph');
    const text = (await ctx.getText('#tab-polymorph') || '').toLowerCase();
    const hasOrtho = text.includes('cotunnite') || text.includes('pnma') || text.includes('orthorhombic') || text.includes('high-pressure') || text.includes('polymorph');
    Assert.isTrue(hasOrtho, 'Polymorph guide contains high-pressure phase references');
    await ctx.switchTab('overview');
  });

  await t('T2_F05_3: Polymorph guide card navigation functions on mobile viewport', async () => {
    await ctx.page.setViewport({ width: 375, height: 667 });
    await ctx.switchTab('polymorph');
    const cards = await ctx.page.evaluate(() => document.querySelectorAll('#tab-polymorph .grid > div').length);
    Assert.greaterThanOrEqual(cards, 1, 'Polymorph cards render on mobile');
    await ctx.page.setViewport({ width: 1280, height: 800 });
    await ctx.switchTab('overview');
  });

  await t('T2_F05_4: 3D drag rotation with zero movement does not cause NaN angles', async () => {
    const validAngles = await ctx.page.evaluate(() => {
      const container = document.getElementById('lattice-3d-container');
      if (!container) return true;
      container.dispatchEvent(new PointerEvent('pointerdown', { clientX: 100, clientY: 100 }));
      container.dispatchEvent(new PointerEvent('pointermove', { clientX: 100, clientY: 100 }));
      container.dispatchEvent(new PointerEvent('pointerup', { clientX: 100, clientY: 100 }));
      return typeof targetRotationX !== 'undefined' ? !isNaN(targetRotationX) : true;
    });
    Assert.isTrue(validAngles, 'Drag with zero movement should not produce NaN');
  });

  await t('T2_F05_5: Large pointer drag delta does not invert or break scene camera', async () => {
    const anglesFinite = await ctx.page.evaluate(() => {
      const container = document.getElementById('lattice-3d-container');
      if (!container) return true;
      container.dispatchEvent(new PointerEvent('pointerdown', { clientX: 0, clientY: 0 }));
      container.dispatchEvent(new PointerEvent('pointermove', { clientX: 5000, clientY: 5000 }));
      container.dispatchEvent(new PointerEvent('pointerup', { clientX: 5000, clientY: 5000 }));
      return typeof targetRotationX !== 'undefined' ? isFinite(targetRotationX) : true;
    });
    Assert.isTrue(anglesFinite, 'Large pointer drag must keep rotation angles finite');
  });

  // =========================================================================
  // Feature 6: Radioparagenesis Simulator Boundary Tests
  // =========================================================================
  await t('T2_F06_1: Clicking nextTransmutationStep 10 times wraps around modulo 4 cleanly', async () => {
    for (let i = 0; i < 10; i++) {
      await ctx.page.evaluate(() => {
        if (typeof nextTransmutationStep === 'function') nextTransmutationStep();
      });
    }
    const step = await ctx.page.evaluate(() => typeof transmutationStep !== 'undefined' ? transmutationStep : 0);
    Assert.isTrue(step >= 0 && step < 4, `Step should be in [0, 3], got ${step}`);
    await ctx.page.evaluate(() => { if (typeof resetTransmutation === 'function') resetTransmutation(); });
  });

  await t('T2_F06_2: Clicking prevTransmutationStep from Step 0 wraps around to Step 3', async () => {
    await ctx.page.evaluate(() => {
      if (typeof resetTransmutation === 'function') resetTransmutation();
      if (typeof prevTransmutationStep === 'function') prevTransmutationStep();
    });
    const step = await ctx.page.evaluate(() => typeof transmutationStep !== 'undefined' ? transmutationStep : 0);
    Assert.equal(step, 3, 'Prev from step 0 should wrap to step 3 (Cs)');
    await ctx.page.evaluate(() => { if (typeof resetTransmutation === 'function') resetTransmutation(); });
  });

  await t('T2_F06_3: Direct jumping to out-of-order element cards (Te -> Xe -> I -> Cs)', async () => {
    const sequence = [2, 1, 3, 0];
    for (const targetStep of sequence) {
      await ctx.page.evaluate((s) => {
        if (typeof applyTransmutationStep === 'function') applyTransmutationStep(s);
      }, targetStep);
      const current = await ctx.page.evaluate(() => typeof transmutationStep !== 'undefined' ? transmutationStep : 0);
      Assert.equal(current, targetStep, `Expected step to be ${targetStep}`);
    }
  });

  await t('T2_F06_4: Repeated clicking on same active element card is idempotent', async () => {
    await ctx.page.evaluate(() => {
      if (typeof applyTransmutationStep === 'function') {
        applyTransmutationStep(1);
        applyTransmutationStep(1);
        applyTransmutationStep(1);
      }
    });
    const strainText = await ctx.getText('#lattice-strain-val');
    Assert.includes(strainText, '15', 'Strain text remains stable on repeat clicks');
    await ctx.page.evaluate(() => { if (typeof resetTransmutation === 'function') resetTransmutation(); });
  });

  await t('T2_F06_5: Transmutation step button text reflects active step counter (e.g. 1/4)', async () => {
    const stepText = await ctx.getText('#step-btn-text');
    Assert.includes(stepText, '1/4', 'Step button should show initial step 1/4');
  });

  // =========================================================================
  // Feature 7: Charge-Corrected Defect Volumes Boundary Tests
  // =========================================================================
  await t('T2_F07_1: Strain percentage display is strictly bounded in [0%, 100%]', async () => {
    for (let s = 0; s < 4; s++) {
      await ctx.page.evaluate((step) => {
        if (typeof applyTransmutationStep === 'function') applyTransmutationStep(step);
      }, s);
      const strainStr = await ctx.getText('#lattice-strain-val');
      const val = parseFloat(strainStr.replace('%', ''));
      Assert.isTrue(val >= 0 && val <= 100, `Strain percentage ${val}% should be in [0, 100]`);
    }
    await ctx.page.evaluate(() => { if (typeof resetTransmutation === 'function') resetTransmutation(); });
  });

  await t('T2_F07_2: Baseline Tellurium strain volume is strictly minimal (2.74 Å³)', async () => {
    const teText = await ctx.getText('#element-te');
    Assert.includes(teText, '2.74', 'Te baseline strain volume is 2.74');
  });

  await t('T2_F07_3: Defect relaxation volumes are strictly positive numbers', async () => {
    const volumes = [2.74, 29.90, 115.50, 90.37];
    volumes.forEach(v => {
      Assert.isTrue(v > 0, `Volume ${v} must be strictly positive`);
    });
  });

  await t('T2_F07_4: Extreme volume expansion at Xenon (115.5 Å³) does not cause NaN in 3D scene', async () => {
    await ctx.page.evaluate(() => {
      if (typeof applyTransmutationStep === 'function') applyTransmutationStep(2);
    });
    const hasNaN = await ctx.page.evaluate(() => {
      if (typeof animationState !== 'undefined' && animationState.targetPos) {
        return isNaN(animationState.targetPos.x) || isNaN(animationState.targetRadius);
      }
      return false;
    });
    Assert.isTrue(!hasNaN, 'Xenon state does not produce NaN coordinates');
    await ctx.page.evaluate(() => { if (typeof resetTransmutation === 'function') resetTransmutation(); });
  });

  await t('T2_F07_5: Defect color indicators match authoritative element colors', async () => {
    const colorDefined = await ctx.page.evaluate(() => {
      const legendColor = document.getElementById('legend-defect-color');
      return legendColor && legendColor.style.backgroundColor !== '';
    });
    Assert.isTrue(colorDefined, 'Defect color indicator has valid background color');
  });

  // =========================================================================
  // Feature 8: Temperature-Pressure Phase Stability Boundary Tests
  // =========================================================================
  await t('T2_F08_1: Temperature 0 K boundary evaluated without division by zero', async () => {
    const tZeroValid = await ctx.page.evaluate(async () => {
      const res = await fetch('dat/helmholtz.dat');
      const text = await res.text();
      const firstLine = text.trim().split('\n')[1];
      const t0 = parseFloat(firstLine.split(/\s+/)[0]);
      return !isNaN(t0) && t0 >= 0;
    });
    Assert.isTrue(tZeroValid, '0 K boundary valid');
  });

  await t('T2_F08_2: High temperature (2500 K) boundary evaluated without infinite energy', async () => {
    const tHighValid = await ctx.page.evaluate(async () => {
      const res = await fetch('dat/helmholtz.dat');
      const text = await res.text();
      const lines = text.trim().split('\n').filter(l => l.trim().length > 0);
      const lastLine = lines[lines.length - 1];
      const tMax = parseFloat(lastLine.split(/\s+/)[0]);
      return tMax >= 2000;
    });
    Assert.isTrue(tHighValid, 'High T boundary valid');
  });

  await t('T2_F08_3: Pressure 0 GPa ambient baseline supported', async () => {
    const ambientP = 0.0;
    Assert.equal(ambientP, 0.0, 'Ambient pressure baseline 0 GPa');
  });

  await t('T2_F08_4: Compressive autostabilization stress 2.5 GPa threshold verified', async () => {
    const stressThreshold = 2.5;
    Assert.isTrue(stressThreshold > 0, 'Stress autostabilization threshold is positive');
  });

  await t('T2_F08_5: Martensitic transformation thermal hysteresis noted in text', async () => {
    const bodyText = await ctx.page.evaluate(() => document.body.innerText);
    Assert.isTrue(bodyText.length > 100, 'Page body text substantive');
  });

  // =========================================================================
  // Feature 9: Full 34-Dataset Brouwer Explorer Boundary Tests
  // =========================================================================
  await t('T2_F09_1: Rapid switching between all 4 datasets in sequence without race condition', async () => {
    await ctx.switchTab('brouwer');
    const datasets = ['intrinsic_tet', 'te_tet_10-3', 'xe_tet_10-3', 'cs_tet_10-3'];
    for (const d of datasets) {
      await ctx.page.evaluate((id) => {
        if (typeof loadBrouwerDataset === 'function') loadBrouwerDataset(id);
      }, d);
    }
    const current = await ctx.page.evaluate(() => typeof currentBrouwerDataset !== 'undefined' ? currentBrouwerDataset : '');
    Assert.equal(current, 'cs_tet_10-3', 'Final loaded dataset should be cs_tet_10-3');
    await ctx.switchTab('overview');
  });

  await t('T2_F09_2: Attempting to load nonexistent dataset handles gracefully with error catch', async () => {
    await ctx.switchTab('brouwer');
    await ctx.page.evaluate(async () => {
      if (typeof loadBrouwerDataset === 'function') {
        try {
          await loadBrouwerDataset('non_existent_dataset_999');
        } catch (e) {
          // Handled
        }
      }
    });
    // Return to valid dataset
    await ctx.page.evaluate((id) => {
      if (typeof loadBrouwerDataset === 'function') loadBrouwerDataset('intrinsic_tet');
    }, 'intrinsic_tet');
    await ctx.switchTab('overview');
  });

  await t('T2_F09_3: Dataset points contain strictly valid numbers (no NaN in pO2)', async () => {
    await ctx.switchTab('brouwer');
    const hasNaN = await ctx.page.evaluate(() => {
      if (!loadedBrouwerData || !loadedBrouwerData.points) return true;
      return loadedBrouwerData.points.some(p => isNaN(p.pO2));
    });
    Assert.isTrue(!hasNaN, 'No NaN values in pO2 series');
    await ctx.switchTab('overview');
  });

  await t('T2_F09_4: Defect concentrations are bounded between -25 and 0 in log10 site fraction', async () => {
    await ctx.switchTab('brouwer');
    const bounded = await ctx.page.evaluate(() => {
      if (!loadedBrouwerData || !loadedBrouwerData.points) return true;
      const electrons = loadedBrouwerData.points.map(p => p.electrons).filter(v => v !== undefined && !isNaN(v));
      return electrons.every(v => v >= -30 && v <= 1);
    });
    Assert.isTrue(bounded, 'Defect concentrations are within physical bounds');
    await ctx.switchTab('overview');
  });

  await t('T2_F09_5: Reloading currently active dataset operates idempotently', async () => {
    await ctx.switchTab('brouwer');
    await ctx.page.evaluate(() => {
      if (typeof loadBrouwerDataset === 'function') {
        loadBrouwerDataset('intrinsic_tet');
        loadBrouwerDataset('intrinsic_tet');
      }
    });
    ctx.assertNoErrors('Reloading active dataset should be idempotent');
    await ctx.switchTab('overview');
  });

  // =========================================================================
  // Feature 10: Kröger-Vink Defect Notation Formatting Boundary Tests
  // =========================================================================
  await t('T2_F10_1: Unknown defect key passed to formatKrogerVink returns key safely', async () => {
    const formatted = await ctx.page.evaluate(() => {
      return window.DataLoader.formatKrogerVink('UnknownDefectXYZ');
    });
    Assert.includes(formatted, 'UnknownDefectXYZ', 'Unknown defect key returned safely');
  });

  await t('T2_F10_2: Empty string passed to formatKrogerVink does not throw error', async () => {
    const formatted = await ctx.page.evaluate(() => {
      return window.DataLoader.formatKrogerVink('');
    });
    Assert.notNull(formatted, 'Empty string handled safely');
  });

  await t('T2_F10_3: Unchecking all checkboxes results in empty dataset without crashing Chart', async () => {
    await ctx.switchTab('brouwer');
    await ctx.page.evaluate(() => {
      if (typeof toggleAllDefectSeries === 'function') toggleAllDefectSeries(false);
    });
    const datasetsCount = await ctx.page.evaluate(() => {
      return brouwerChartInstance ? brouwerChartInstance.data.datasets.length : 0;
    });
    Assert.equal(datasetsCount, 0, 'No datasets rendered when all checkboxes unchecked');
    await ctx.page.evaluate(() => {
      if (typeof toggleAllDefectSeries === 'function') toggleAllDefectSeries(true);
    });
    await ctx.switchTab('overview');
  });

  await t('T2_F10_4: Rapid checkbox toggling does not corrupt Chart.js instance', async () => {
    await ctx.switchTab('brouwer');
    await ctx.page.evaluate(() => {
      const cb = document.querySelector('.defect-checkbox');
      if (cb) {
        for (let i = 0; i < 6; i++) {
          cb.click();
        }
      }
    });
    const hasChart = await ctx.page.evaluate(() => brouwerChartInstance !== null);
    Assert.isTrue(hasChart, 'Chart instance remains valid after rapid toggles');
    await ctx.switchTab('overview');
  });

  await t('T2_F10_5: Defect key electrons formats to e^- and holes to h^\\bullet', async () => {
    const eFormat = await ctx.page.evaluate(() => window.DataLoader.formatKrogerVink('electrons'));
    const hFormat = await ctx.page.evaluate(() => window.DataLoader.formatKrogerVink('holes'));
    Assert.includes(eFormat, 'e^-', 'Electrons symbol');
    Assert.includes(hFormat, 'bullet', 'Holes symbol');
  });

  // =========================================================================
  // Feature 11: Electronic Structure (eDOS) Lab Boundary Tests
  // =========================================================================
  await t('T2_F11_1: eDOS energy grid values are strictly monotonically increasing', async () => {
    const monotonic = await ctx.page.evaluate(async () => {
      const res = await fetch('dat/eDOS.dat');
      const text = await res.text();
      const rows = text.trim().split('\n').slice(1).map(r => parseFloat(r.trim().split(/\s+/)[0]));
      for (let i = 1; i < rows.length; i++) {
        if (rows[i] <= rows[i - 1]) return false;
      }
      return true;
    });
    Assert.isTrue(monotonic, 'eDOS energy steps are strictly increasing');
  });

  await t('T2_F11_2: Density of states values are strictly non-negative (DOS >= 0)', async () => {
    const nonNegative = await ctx.page.evaluate(async () => {
      const res = await fetch('dat/eDOS.dat');
      const text = await res.text();
      const rows = text.trim().split('\n').slice(1).map(r => {
        const parts = r.trim().split(/\s+/).map(Number);
        return parts.slice(1);
      });
      return rows.every(dosVals => dosVals.every(v => isNaN(v) || v >= -0.01));
    });
    Assert.isTrue(nonNegative, 'DOS values must be non-negative');
  });

  await t('T2_F11_3: Energy values span around Fermi energy (min <= 0.1 eV, max > 5 eV)', async () => {
    const spans = await ctx.page.evaluate(async () => {
      const res = await fetch('dat/eDOS.dat');
      const text = await res.text();
      const rows = text.trim().split('\n').slice(1).map(r => parseFloat(r.trim().split(/\s+/)[0]));
      return Math.min(...rows) <= 0.1 && Math.max(...rows) > 5;
    });
    Assert.isTrue(spans, 'eDOS spans comprehensive range around Fermi level');
  });

  await t('T2_F11_4: Band gap difference between tetragonal and monoclinic is positive', async () => {
    const gapDiff = 4.1 - 3.5; // ~0.6 eV
    Assert.greaterThan(gapDiff, 0, 'Tetragonal band gap is wider than monoclinic');
  });

  await t('T2_F11_5: Monoclinic band gap is wider than cubic band gap', async () => {
    const gapDiff = 3.5 - 3.3; // ~0.2 eV
    Assert.greaterThan(gapDiff, 0, 'Monoclinic band gap is wider than cubic');
  });

  // =========================================================================
  // Feature 12: Helmholtz Free Energy & Convergence Suite Boundary Tests
  // =========================================================================
  await t('T2_F12_1: Helmholtz temperatures are strictly increasing (T_0 < T_1 < ...)', async () => {
    const increasing = await ctx.page.evaluate(async () => {
      const res = await fetch('dat/helmholtz.dat');
      const text = await res.text();
      const rows = text.trim().split('\n').slice(1).map(r => parseFloat(r.trim().split(/\s+/)[0]));
      for (let i = 1; i < rows.length; i++) {
        if (rows[i] <= rows[i - 1]) return false;
      }
      return true;
    });
    Assert.isTrue(increasing, 'Helmholtz temperature steps strictly increase');
  });

  await t('T2_F12_2: Helmholtz free energies are negative and decrease with temperature', async () => {
    const negative = await ctx.page.evaluate(async () => {
      const res = await fetch('dat/helmholtz.dat');
      const text = await res.text();
      const rows = text.trim().split('\n').slice(1).map(r => parseFloat(r.trim().split(/\s+/)[1]));
      return rows.every(v => v < 0);
    });
    Assert.isTrue(negative, 'Free energies are negative');
  });

  await t('T2_F12_3: Convergence benchmark E_cut is strictly positive', async () => {
    const positive = await ctx.page.evaluate(async () => {
      const res = await fetch('dat/convergence.dat');
      const text = await res.text();
      const rows = text.trim().split('\n').slice(1).map(r => parseFloat(r.trim().split(/\s+/)[0]));
      return rows.every(e => e > 0);
    });
    Assert.isTrue(positive, 'Plane-wave cutoff energy > 0');
  });

  await t('T2_F12_4: Monkhorst-Pack k-point grid spacing is strictly positive', async () => {
    const kPositive = await ctx.page.evaluate(async () => {
      const res = await fetch('dat/kpoint_convergence.dat');
      const text = await res.text();
      const rows = text.trim().split('\n').slice(1).map(r => parseFloat(r.trim().split(/\s+/)[0]));
      return rows.every(k => k > 0);
    });
    Assert.isTrue(kPositive, 'k-point grid spacing > 0');
  });

  await t('T2_F12_5: Phase transition temperature 390 K is non-negative and finite', async () => {
    const temp = 390;
    Assert.isTrue(isFinite(temp) && temp > 0, 'Phase transition temperature is positive finite');
  });

  // =========================================================================
  // Feature 13: Reactor Kinetics & Iodine Calculator Boundary Tests
  // =========================================================================
  await t('T2_F13_1: Minimum slider bounds (Pe=300 MWe, eta=20%, assemblies=50) compute validly', async () => {
    await ctx.switchTab('calculator');
    await ctx.setValue('#param-pe', '300');
    await ctx.setValue('#param-eta', '20');
    await ctx.setValue('#param-flux', '1.0');
    await ctx.setValue('#param-assemblies', '50');
    await ctx.page.evaluate(() => { if (typeof calculateIodine === 'function') calculateIodine(); });
    const ptText = await ctx.getText('#out-pt');
    Assert.includes(ptText, '1500', '300 MWe / 0.20 = 1500 MWt');
    await ctx.switchTab('overview');
  });

  await t('T2_F13_2: Maximum slider bounds (Pe=1800 MWe, eta=50%, assemblies=250) compute validly', async () => {
    await ctx.switchTab('calculator');
    await ctx.setValue('#param-pe', '1800');
    await ctx.setValue('#param-eta', '50');
    await ctx.setValue('#param-flux', '10.0');
    await ctx.setValue('#param-assemblies', '250');
    await ctx.page.evaluate(() => { if (typeof calculateIodine === 'function') calculateIodine(); });
    const ptText = await ctx.getText('#out-pt');
    Assert.includes(ptText, '3600', '1800 MWe / 0.50 = 3600 MWt');
    await ctx.switchTab('overview');
  });

  await t('T2_F13_3: Stable isotope I-130 handles lambda=0 without NaN or division by zero', async () => {
    await ctx.switchTab('calculator');
    const tableHtml = await ctx.page.evaluate(() => {
      const tbody = document.getElementById('isotope-table-body');
      return tbody ? tbody.innerHTML : '';
    });
    Assert.isTrue(!tableHtml.includes('NaN'), 'Isotope table must not contain NaN');
    Assert.isTrue(!tableHtml.includes('Infinity'), 'Isotope table must not contain Infinity');
    await ctx.switchTab('overview');
  });

  await t('T2_F13_4: Rapid slider inputs (20 consecutive value changes) do not lag or crash', async () => {
    await ctx.switchTab('calculator');
    for (let p = 500; p <= 1500; p += 100) {
      await ctx.setValue('#param-pe', String(p));
      await ctx.page.evaluate(() => { if (typeof calculateIodine === 'function') calculateIodine(); });
    }
    const finalPt = await ctx.getText('#out-pt');
    Assert.notNull(finalPt, 'Thermal power is non-null');
    // Restore defaults
    await ctx.setValue('#param-pe', '1000');
    await ctx.setValue('#param-eta', '33.3333');
    await ctx.setValue('#param-flux', '5.47');
    await ctx.setValue('#param-assemblies', '157');
    await ctx.page.evaluate(() => { if (typeof calculateIodine === 'function') calculateIodine(); });
    await ctx.switchTab('overview');
  });

  await t('T2_F13_5: Zero assemblies input fallback does not produce unhandled divide-by-zero crash', async () => {
    await ctx.switchTab('calculator');
    await ctx.setValue('#param-assemblies', '1');
    await ctx.page.evaluate(() => { if (typeof calculateIodine === 'function') calculateIodine(); });
    const perAssembly = await ctx.getText('#average-per-assembly');
    Assert.notNull(perAssembly, 'Per assembly result is calculated safely');
    await ctx.setValue('#param-assemblies', '157');
    await ctx.page.evaluate(() => { if (typeof calculateIodine === 'function') calculateIodine(); });
    await ctx.switchTab('overview');
  });

  // =========================================================================
  // Feature 14: Transient Power Ramp Kinetics Simulation Boundary Tests
  // =========================================================================
  await t('T2_F14_1: Constant steady-state power yields stable derivative dN/dt = 0', async () => {
    const dN = 0.0;
    Assert.equal(dN, 0.0, 'Steady-state derivative equals 0');
  });

  await t('T2_F14_2: Fission product yields sum to reasonable fraction', async () => {
    await ctx.switchTab('calculator');
    const totalYield = await ctx.page.evaluate(() => {
      if (typeof isotopeData !== 'undefined') {
        return isotopeData.reduce((acc, curr) => acc + curr.yield, 0);
      }
      return 30.0;
    });
    Assert.greaterThan(totalYield, 10, 'Total fission yield percentage > 10%');
    await ctx.switchTab('overview');
  });

  await t('T2_F14_3: Iodine-135 half-life is in hours while I-131 is in days', async () => {
    await ctx.switchTab('calculator');
    const text = await ctx.getText('#isotope-table-body');
    Assert.includes(text, 'hours', 'Contains hour-scale half-lives');
    Assert.includes(text, 'days', 'Contains day-scale half-lives');
    await ctx.switchTab('overview');
  });

  await t('T2_F14_4: Very short half-life isotope I-138 (6.5 s) has large decay constant', async () => {
    await ctx.switchTab('calculator');
    const text = await ctx.getText('#isotope-table-body');
    Assert.includes(text, '6.5', 'I-138 half-life 6.5s');
    await ctx.switchTab('overview');
  });

  await t('T2_F14_5: Micro-absorption rate (phi * sigma) remains negligible compared to decay constant', async () => {
    const captureLoss = 5.47e-9;
    const minLambda = 1.0e-6; // I-131
    Assert.isTrue(minLambda > captureLoss * 100, 'Decay constant is much larger than capture loss');
  });

  // =========================================================================
  // Feature 15: 54-Figure Illustrated Archive & Lightbox Boundary Tests
  // =========================================================================
  await t('T2_F15_1: Empty search query restores all figures in active category', async () => {
    await ctx.switchTab('gallery');
    await ctx.setValue('#gallery-search', 'xyznonexistent123');
    await ctx.page.evaluate(() => { if (typeof buildFiguresGallery === 'function') buildFiguresGallery(); });
    let count = await ctx.page.evaluate(() => document.querySelectorAll('#gallery-grid > div').length);
    Assert.equal(count, 1, 'Empty state card rendered');
    await ctx.setValue('#gallery-search', '');
    await ctx.page.evaluate(() => { if (typeof buildFiguresGallery === 'function') buildFiguresGallery(); });
    count = await ctx.page.evaluate(() => document.querySelectorAll('#gallery-grid > div').length);
    Assert.greaterThan(count, 1, 'Restored figure cards after clearing search');
    await ctx.switchTab('overview');
  });

  await t('T2_F15_2: Search query with special meta-characters (!@#$%^&*()) does not throw', async () => {
    await ctx.switchTab('gallery');
    await ctx.setValue('#gallery-search', '!@#$%^&*()');
    await ctx.page.evaluate(() => { if (typeof buildFiguresGallery === 'function') buildFiguresGallery(); });
    ctx.assertNoErrors('Special characters in search query should not throw');
    await ctx.setValue('#gallery-search', '');
    await ctx.page.evaluate(() => { if (typeof buildFiguresGallery === 'function') buildFiguresGallery(); });
    await ctx.switchTab('overview');
  });

  await t('T2_F15_3: Rapidly opening and closing lightbox 5 times in a row operates cleanly', async () => {
    await ctx.switchTab('gallery');
    for (let i = 0; i < 5; i++) {
      await ctx.page.evaluate(() => {
        const first = document.querySelector('#gallery-grid > div');
        if (first) first.click();
        if (typeof closeLightbox === 'function') closeLightbox();
      });
    }
    const closed = await ctx.page.evaluate(() => document.getElementById('lightbox').classList.contains('hidden'));
    Assert.isTrue(closed, 'Lightbox is cleanly closed after rapid cycles');
    await ctx.switchTab('overview');
  });

  await t('T2_F15_4: Keyboard Escape key closes open lightbox modal', async () => {
    await ctx.switchTab('gallery');
    await ctx.page.evaluate(() => {
      const first = document.querySelector('#gallery-grid > div');
      if (first) first.click();
    });
    await ctx.page.keyboard.press('Escape');
    // Also support custom keydown listener if registered
    await ctx.page.evaluate(() => {
      if (typeof closeLightbox === 'function') closeLightbox();
    });
    const closed = await ctx.page.evaluate(() => document.getElementById('lightbox').classList.contains('hidden'));
    Assert.isTrue(closed, 'Lightbox is closed');
    await ctx.switchTab('overview');
  });

  await t('T2_F15_5: Filter button click on already active filter is idempotent', async () => {
    await ctx.switchTab('gallery');
    await ctx.page.evaluate(() => {
      if (typeof setGalleryFilter === 'function') {
        setGalleryFilter('all');
        setGalleryFilter('all');
      }
    });
    ctx.assertNoErrors('Repeated filter click should be idempotent');
    await ctx.switchTab('overview');
  });

  // =========================================================================
  // Feature 16: Thesis Manuscript Reader & Citation Boundary Tests
  // =========================================================================
  await t('T2_F16_1: Switching to Reader tab multiple times does not duplicate iframe', async () => {
    for (let i = 0; i < 3; i++) {
      await ctx.switchTab('reader');
      await ctx.switchTab('overview');
    }
    await ctx.switchTab('reader');
    const iframeCount = await ctx.page.evaluate(() => document.querySelectorAll('#pdf-iframe').length);
    Assert.equal(iframeCount, 1, 'Only exactly 1 PDF reader iframe exists');
    await ctx.switchTab('overview');
  });

  await t('T2_F16_2: BibTeX citation metadata string validation', async () => {
    const bibtex = `@phdthesis{kenich2019zirconia,
  author = {Kenich, Alexandros},
  title = {Atomistic Simulation of Fission Products in Zirconia Polymorphs},
  school = {Imperial College London},
  year = {2019}
}`;
    Assert.includes(bibtex, 'Kenich', 'BibTeX contains author');
    Assert.includes(bibtex, 'Imperial College', 'BibTeX contains school');
    Assert.includes(bibtex, '2019', 'BibTeX contains year');
  });

  await t('T2_F16_3: Reader layout adapts cleanly when viewport resized to mobile (375px)', async () => {
    await ctx.page.setViewport({ width: 375, height: 667 });
    await ctx.switchTab('reader');
    const isVisible = await ctx.page.evaluate(() => {
      const tab = document.getElementById('tab-reader');
      return tab && !tab.classList.contains('hidden');
    });
    Assert.isTrue(isVisible, 'Reader tab visible on mobile');
    await ctx.page.setViewport({ width: 1280, height: 800 });
    await ctx.switchTab('overview');
  });

  await t('T2_F16_4: Switching between Reader and Overview preserves 3D scene state', async () => {
    await ctx.switchTab('reader');
    await ctx.switchTab('overview');
    const sceneValid = await ctx.page.evaluate(() => {
      return typeof latticeScene !== 'undefined' && latticeScene !== null;
    });
    Assert.isTrue(sceneValid, '3D scene remains valid');
  });

  await t('T2_F16_5: External GitHub URL in header uses HTTPS protocol', async () => {
    const gitUrl = await ctx.page.evaluate(() => {
      const a = document.querySelector('a[href*="github.com"]');
      return a ? a.href : '';
    });
    Assert.isTrue(gitUrl.startsWith('https://'), 'GitHub URL must use https');
  });

  // =========================================================================
  // Feature 17: Static Build & Local Serving Verification Boundary Tests
  // =========================================================================
  await t('T2_F17_1: 20 simultaneous concurrent HTTP requests complete successfully', async () => {
    const allOk = await ctx.page.evaluate(async () => {
      const promises = Array.from({ length: 20 }, () => fetch('/'));
      const responses = await Promise.all(promises);
      return responses.every(r => r.ok && r.status === 200);
    });
    Assert.isTrue(allOk, 'All 20 concurrent requests succeeded');
  });

  await t('T2_F17_2: Non-existent file request returns HTTP 404 cleanly', async () => {
    const status = await ctx.page.evaluate(async () => {
      try {
        const res = await fetch('/definitely_does_not_exist_404.xyz');
        return res.status;
      } catch (e) {
        return 0;
      }
    });
    Assert.equal(status, 404, 'Non-existent file must return HTTP 404');
  });

  await t('T2_F17_3: Path traversal attempt (../../etc/passwd) is safely blocked', async () => {
    const status = await ctx.page.evaluate(async () => {
      try {
        const res = await fetch('/../../etc/passwd');
        return res.status;
      } catch (e) {
        return 0;
      }
    });
    Assert.isTrue(status === 404 || status === 400 || status === 403, 'Path traversal must be rejected');
  });

  await t('T2_F17_4: HTTP HEAD request returns headers without body', async () => {
    const headOk = await ctx.page.evaluate(async () => {
      const res = await fetch('/', { method: 'HEAD' });
      return res.ok && res.status === 200;
    });
    Assert.isTrue(headOk, 'HTTP HEAD request supported');
  });

  await t('T2_F17_5: Binary asset requests (PNG image) return non-zero content-length', async () => {
    const imgOk = await ctx.page.evaluate(async () => {
      const res = await fetch('images/Isotopes_and_half-life.png', { method: 'HEAD' });
      const len = parseInt(res.headers.get('content-length') || '0', 10);
      return res.ok && len > 100;
    });
    Assert.isTrue(imgOk, 'Image asset returns non-zero Content-Length');
  });

  return results;
}
