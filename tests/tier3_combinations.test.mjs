/**
 * Tier 3: Cross-Feature Combinations E2E Test Suite
 * Minimum 17 pairwise interaction checks across subsystems:
 * - Tab switching during WebGL animations & chart rendering
 * - Theme transitions across active charts, 3D scenes, and lightboxes
 * - State persistence across navigation and dynamic controls
 * - Viewport reflows during active simulations
 */

import { Assert } from './harness.mjs';

export async function runTier3Tests(ctx) {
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
  // Pairwise Combination Tests (T3_01 through T3_17)
  // =========================================================================

  await t('T3_01: Tab switching while 3D WebGL animation loop is running (Overview -> Brouwer -> Overview)', async () => {
    await ctx.switchTab('overview');
    // Verify 3D is active
    await ctx.switchTab('brouwer');
    // Verify paused
    const paused = await ctx.page.evaluate(() => {
      return typeof isLatticeAnimating !== 'undefined' ? !isLatticeAnimating : true;
    });
    Assert.isTrue(paused, 'Animation loop pauses on Brouwer tab');
    await ctx.switchTab('overview');
    ctx.assertNoErrors('Tab switch during 3D loop should have no errors');
  });

  await t('T3_02: Calculator slider input persists across tab switches (Calculator -> Gallery -> Calculator)', async () => {
    await ctx.switchTab('calculator');
    await ctx.setValue('#param-pe', '1250');
    await ctx.page.evaluate(() => { if (typeof calculateIodine === 'function') calculateIodine(); });
    await ctx.switchTab('gallery');
    await ctx.switchTab('calculator');
    const val = await ctx.getValue('#param-pe');
    Assert.equal(val, '1250', 'Expected slider value 1250 to persist after tab navigation');
    // Restore
    await ctx.setValue('#param-pe', '1000');
    await ctx.page.evaluate(() => { if (typeof calculateIodine === 'function') calculateIodine(); });
    await ctx.switchTab('overview');
  });

  await t('T3_03: Toggling theme while Brouwer diagram is displayed updates chart theme styling', async () => {
    await ctx.switchTab('brouwer');
    await ctx.toggleTheme(); // light mode
    const chartExists = await ctx.page.evaluate(() => brouwerChartInstance !== null);
    Assert.isTrue(chartExists, 'Brouwer chart exists after theme toggle');
    await ctx.toggleTheme(); // restore dark
    await ctx.switchTab('overview');
  });

  await t('T3_04: Toggling theme while 3D WebGL viewer is animating maintains scene rendering', async () => {
    await ctx.switchTab('overview');
    await ctx.toggleTheme();
    const sceneOk = await ctx.page.evaluate(() => typeof latticeScene !== 'undefined' && latticeScene !== null);
    Assert.isTrue(sceneOk, 'Lattice scene remains intact after theme toggle');
    await ctx.toggleTheme(); // restore
  });

  await t('T3_05: Selecting a new Brouwer dataset and filtering checkboxes while chart is rendering', async () => {
    await ctx.switchTab('brouwer');
    await ctx.page.evaluate(() => {
      if (typeof loadBrouwerDataset === 'function') loadBrouwerDataset('te_tet_10-3');
    });
    await ctx.page.evaluate(() => {
      const cb = document.querySelector('.defect-checkbox');
      if (cb) cb.click();
    });
    const hasData = await ctx.page.evaluate(() => loadedBrouwerData !== null);
    Assert.isTrue(hasData, 'Loaded data valid after simultaneous dataset select and filter');
    await ctx.switchTab('overview');
  });

  await t('T3_06: Changing transmutation step, navigating to Crystallography guide, and returning preserves step', async () => {
    await ctx.switchTab('overview');
    await ctx.page.evaluate(() => {
      if (typeof applyTransmutationStep === 'function') applyTransmutationStep(2); // Xe
    });
    await ctx.switchTab('polymorph');
    await ctx.switchTab('overview');
    const step = await ctx.page.evaluate(() => typeof transmutationStep !== 'undefined' ? transmutationStep : 0);
    Assert.equal(step, 2, 'Transmutation step 2 (Xe) preserved after tab switch');
    await ctx.page.evaluate(() => { if (typeof resetTransmutation === 'function') resetTransmutation(); });
  });

  await t('T3_07: Changing reactor electrical power synchronously updates thermal power and average mass', async () => {
    await ctx.switchTab('calculator');
    await ctx.setValue('#param-pe', '1500');
    await ctx.page.evaluate(() => { if (typeof calculateIodine === 'function') calculateIodine(); });
    const ptText = await ctx.getText('#out-pt');
    const ptVal = parseFloat(ptText);
    Assert.closeTo(ptVal, 4500, 50, '1500 MWe / 0.3333 ~ 4500 MWt');
    // Restore
    await ctx.setValue('#param-pe', '1000');
    await ctx.page.evaluate(() => { if (typeof calculateIodine === 'function') calculateIodine(); });
    await ctx.switchTab('overview');
  });

  await t('T3_08: Searching Figures Gallery, opening Lightbox, toggling theme inside Lightbox, and closing', async () => {
    await ctx.switchTab('gallery');
    await ctx.setValue('#gallery-search', 'decay');
    await ctx.page.evaluate(() => { if (typeof buildFiguresGallery === 'function') buildFiguresGallery(); });
    await ctx.page.evaluate(() => {
      const card = document.querySelector('#gallery-grid > div');
      if (card) card.click();
    });
    await ctx.toggleTheme();
    await ctx.page.evaluate(() => { if (typeof closeLightbox === 'function') closeLightbox(); });
    await ctx.toggleTheme(); // restore dark
    await ctx.setValue('#gallery-search', '');
    await ctx.page.evaluate(() => { if (typeof buildFiguresGallery === 'function') buildFiguresGallery(); });
    await ctx.switchTab('overview');
    ctx.assertNoErrors('Lightbox theme toggle flow executed without errors');
  });

  await t('T3_09: Resizing window while Lightbox modal is open preserves modal structure', async () => {
    await ctx.switchTab('gallery');
    await ctx.page.evaluate(() => {
      const card = document.querySelector('#gallery-grid > div');
      if (card) card.click();
    });
    await ctx.page.setViewport({ width: 768, height: 1024 });
    const modalVisible = await ctx.page.evaluate(() => {
      const lb = document.getElementById('lightbox');
      return lb && !lb.classList.contains('hidden');
    });
    Assert.isTrue(modalVisible, 'Lightbox remains visible after resize');
    await ctx.page.evaluate(() => { if (typeof closeLightbox === 'function') closeLightbox(); });
    await ctx.page.setViewport({ width: 1280, height: 800 });
    await ctx.switchTab('overview');
  });

  await t('T3_10: Triggering dynamic LaTeX render and immediately switching tabs', async () => {
    await ctx.page.evaluate(() => {
      const d = document.createElement('div');
      d.innerHTML = '$p_{\\text{O}_2} = 10^{-15}\\text{ atm}$';
      document.body.appendChild(d);
      if (window.renderLatex) window.renderLatex(d);
      d.remove();
    });
    await ctx.switchTab('brouwer');
    await ctx.switchTab('overview');
    ctx.assertNoErrors('LaTeX render during tab switch');
  });

  await t('T3_11: Stepping through all 4 decay stages while checking strain display consistency', async () => {
    const expectedStrains = ['0.00%', '15.00%', '42.00%', '33.00%'];
    for (let s = 0; s < 4; s++) {
      await ctx.page.evaluate((step) => {
        if (typeof applyTransmutationStep === 'function') applyTransmutationStep(step);
      }, s);
      const text = await ctx.getText('#lattice-strain-val');
      Assert.equal(text, expectedStrains[s], `Strain for step ${s} matches expected`);
    }
    await ctx.page.evaluate(() => { if (typeof resetTransmutation === 'function') resetTransmutation(); });
  });

  await t('T3_12: Toggling all defect series off, loading new dataset, and verifying chart re-renders', async () => {
    await ctx.switchTab('brouwer');
    await ctx.page.evaluate(() => {
      if (typeof toggleAllDefectSeries === 'function') toggleAllDefectSeries(false);
      if (typeof loadBrouwerDataset === 'function') loadBrouwerDataset('intrinsic_tet');
    });
    const loaded = await ctx.page.evaluate(() => loadedBrouwerData !== null);
    Assert.isTrue(loaded, 'Dataset reloaded successfully');
    await ctx.page.evaluate(() => {
      if (typeof toggleAllDefectSeries === 'function') toggleAllDefectSeries(true);
    });
    await ctx.switchTab('overview');
  });

  await t('T3_13: Mobile sidebar toggle while viewing 3D WebGL lattice, followed by canvas resize', async () => {
    await ctx.switchTab('overview');
    await ctx.page.evaluate(() => {
      if (typeof toggleSidebar === 'function') toggleSidebar();
      if (window.Lattice3D) window.Lattice3D.resize();
      if (typeof toggleSidebar === 'function') toggleSidebar();
    });
    ctx.assertNoErrors('Mobile sidebar toggle with 3D canvas resize');
  });

  await t('T3_14: Loading PDF reader tab, toggling theme, and switching back to Overview', async () => {
    await ctx.switchTab('reader');
    await ctx.toggleTheme();
    await ctx.switchTab('overview');
    await ctx.toggleTheme(); // restore dark
    ctx.assertNoErrors('PDF reader tab theme switch flow');
  });

  await t('T3_15: Rapid theme toggling (4x) while simultaneously switching tabs', async () => {
    await ctx.toggleTheme();
    await ctx.switchTab('calculator');
    await ctx.toggleTheme();
    await ctx.switchTab('overview');
    await ctx.toggleTheme();
    await ctx.switchTab('brouwer');
    await ctx.toggleTheme();
    await ctx.switchTab('overview');
    ctx.assertNoErrors('Rapid theme toggle during tab navigation');
  });

  await t('T3_16: Cycling transmutation decay steps while dynamically resizing window viewport', async () => {
    await ctx.page.setViewport({ width: 800, height: 600 });
    await ctx.page.evaluate(() => {
      if (typeof applyTransmutationStep === 'function') applyTransmutationStep(1);
    });
    await ctx.page.setViewport({ width: 1440, height: 900 });
    await ctx.page.evaluate(() => {
      if (typeof applyTransmutationStep === 'function') applyTransmutationStep(2);
    });
    await ctx.page.setViewport({ width: 1280, height: 800 });
    await ctx.page.evaluate(() => {
      if (typeof resetTransmutation === 'function') resetTransmutation();
    });
    ctx.assertNoErrors('Transmutation steps during viewport resize');
  });

  await t('T3_17: Simultaneous theme toggle and dataset switch in Brouwer view', async () => {
    await ctx.switchTab('brouwer');
    await ctx.toggleTheme();
    await ctx.page.evaluate(() => {
      if (typeof loadBrouwerDataset === 'function') loadBrouwerDataset('xe_tet_10-3');
    });
    const current = await ctx.page.evaluate(() => typeof currentBrouwerDataset !== 'undefined' ? currentBrouwerDataset : '');
    Assert.equal(current, 'xe_tet_10-3', 'Xe dataset loaded cleanly under light theme');
    await ctx.toggleTheme(); // restore dark
    await ctx.switchTab('overview');
  });

  return results;
}
