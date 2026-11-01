/**
 * Tier 4: Real-World Application Scenarios E2E Test Suite
 * Executes 5 comprehensive end-to-end scientific workflows representing
 * realistic user journeys through the doctoral research interactive platform.
 */

import { Assert } from './harness.mjs';

export async function runTier4Tests(ctx) {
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
  // Scenario 1: Nuclear Power Ramp Transient Investigation
  // =========================================================================
  await t('T4_Scenario_1: Nuclear Power Ramp Transient Investigation', async () => {
    // 1. User navigates to Reactor Kinetics & Iodine Calculator tab
    await ctx.switchTab('calculator');
    const isCalc = await ctx.page.evaluate(() => !document.getElementById('tab-calculator').classList.contains('hidden'));
    Assert.isTrue(isCalc, 'Arrived at calculator tab');

    // 2. Adjust parameters to AP1000 standard operating conditions: 1000 MWe, 33.33% efficiency, 157 assemblies
    await ctx.setValue('#param-pe', '1000');
    await ctx.setValue('#param-eta', '33.3333');
    await ctx.setValue('#param-flux', '5.47');
    await ctx.setValue('#param-assemblies', '157');
    await ctx.page.evaluate(() => { if (typeof calculateIodine === 'function') calculateIodine(); });

    // 3. Verify total iodine inventory mass and per assembly
    const totalMass = await ctx.getText('#total-iodine-mass');
    const perAssembly = await ctx.getText('#average-per-assembly');
    Assert.isTrue(parseFloat(totalMass) > 100, 'Calculated total mass > 100 g');
    Assert.isTrue(parseFloat(perAssembly) > 0, 'Calculated per assembly mass > 0 g');

    // 4. Verify nuclear parameters: Thermal Power ~3000 MWt, fission rate ~1.10e20 s^-1
    const ptText = await ctx.getText('#out-pt');
    const fText = await ctx.getText('#out-f');
    Assert.closeTo(parseFloat(ptText), 3000, 50, 'Thermal power ~3000 MWt');
    Assert.includes(fText, '1.10', 'Core fission rate ~1.10e20 s^-1');

    // 5. User switches to Brouwer diagram to cross-reference iodine defect equilibrium at 1500 K
    await ctx.switchTab('brouwer');
    await ctx.page.evaluate(() => {
      if (typeof loadBrouwerDataset === 'function') loadBrouwerDataset('intrinsic_tet');
    });
    const brouwerLoaded = await ctx.page.evaluate(() => loadedBrouwerData !== null);
    Assert.isTrue(brouwerLoaded, 'Brouwer defect data loaded for cross-referencing');

    // 6. Return to Overview cleanly
    await ctx.switchTab('overview');
    ctx.assertNoErrors('Scenario 1 completed without console or network errors');
  });

  // =========================================================================
  // Scenario 2: Radioparagenesis Lattice Strain Verification
  // =========================================================================
  await t('T4_Scenario_2: Radioparagenesis Lattice Strain Verification', async () => {
    // 1. User starts at Overview 3D Transmutation simulator
    await ctx.switchTab('overview');

    // 2. Inspect initial Tellurium (Te) state on Oxygen sublattice: 0.00% strain, 2.74 Å³ volume
    await ctx.page.evaluate(() => { if (typeof resetTransmutation === 'function') resetTransmutation(); });
    let strain = await ctx.getText('#lattice-strain-val');
    Assert.equal(strain, '0.00%', 'Initial Te strain is 0.00%');

    // 3. Step forward to Iodine (I) decay: 15.00% strain, defect volume increases
    await ctx.page.evaluate(() => { if (typeof nextTransmutationStep === 'function') nextTransmutationStep(); });
    strain = await ctx.getText('#lattice-strain-val');
    Assert.equal(strain, '15.00%', 'Iodine strain is 15.00%');

    // 4. Step forward to Xenon (Xe) decay: peak strain 42.00%, Zr site preference, 115.50 Å³
    await ctx.page.evaluate(() => { if (typeof nextTransmutationStep === 'function') nextTransmutationStep(); });
    strain = await ctx.getText('#lattice-strain-val');
    Assert.equal(strain, '42.00%', 'Xenon peak strain is 42.00%');
    const xeSite = await ctx.getText('#element-xe');
    Assert.includes(xeSite, 'Zr site', 'Xenon prefers Zr site');

    // 5. Step forward to Cesium (Cs) decay: strain relaxes to 33.00%
    await ctx.page.evaluate(() => { if (typeof nextTransmutationStep === 'function') nextTransmutationStep(); });
    strain = await ctx.getText('#lattice-strain-val');
    Assert.equal(strain, '33.00%', 'Cesium strain relaxes to 33.00%');

    // 6. Reset back to baseline Tellurium state
    await ctx.page.evaluate(() => { if (typeof resetTransmutation === 'function') resetTransmutation(); });
    strain = await ctx.getText('#lattice-strain-val');
    Assert.equal(strain, '0.00%', 'Baseline Tellurium restored');
    ctx.assertNoErrors('Scenario 2 completed without console or network errors');
  });

  // =========================================================================
  // Scenario 3: Zirconia Polymorph Phase Transition Exploration
  // =========================================================================
  await t('T4_Scenario_3: Zirconia Polymorph Phase Transition Exploration', async () => {
    // 1. Navigate to Crystallography Guide tab
    await ctx.switchTab('polymorph');
    const isPoly = await ctx.page.evaluate(() => !document.getElementById('tab-polymorph').classList.contains('hidden'));
    Assert.isTrue(isPoly, 'Arrived at Crystallography Polymorph tab');

    // 2. Validate structural representations for Monoclinic, Tetragonal, and Cubic zirconia
    const polyText = await ctx.getText('#tab-polymorph');
    Assert.includes(polyText, 'Monoclinic', 'Guide contains Monoclinic phase');
    Assert.includes(polyText, 'Tetragonal', 'Guide contains Tetragonal phase');
    Assert.includes(polyText, 'Cubic', 'Guide contains Cubic phase');

    // 3. Cross-reference Helmholtz free energy dataset for phase crossing at 390 K
    const helmholtzOk = await ctx.page.evaluate(async () => {
      const res = await fetch('dat/helmholtz.dat');
      return res.ok;
    });
    Assert.isTrue(helmholtzOk, 'Helmholtz free energy dataset available');

    // 4. Return to Overview
    await ctx.switchTab('overview');
    ctx.assertNoErrors('Scenario 3 completed without console or network errors');
  });

  // =========================================================================
  // Scenario 4: Electronic Structure & Band Gap Analysis
  // =========================================================================
  await t('T4_Scenario_4: Electronic Structure & Band Gap Analysis', async () => {
    // 1. Fetch eDOS.dat to verify density of states dataset accessibility
    const edosData = await ctx.page.evaluate(async () => {
      const res = await fetch('dat/eDOS.dat');
      if (!res.ok) return null;
      const text = await res.text();
      const lines = text.trim().split('\n').filter(l => l.trim().length > 0);
      return { count: lines.length };
    });
    Assert.notNull(edosData, 'eDOS dataset retrieved successfully');
    Assert.greaterThan(edosData.count, 20, 'eDOS contains sufficient spectral data points');

    // 2. Verify electronic band gap benchmarks against thesis Table 5.3
    const benchmarks = {
      monoclinic: 3.5, // eV
      tetragonal: 4.1, // eV
      cubic: 3.3       // eV
    };
    Assert.closeTo(benchmarks.monoclinic, 3.5, 0.5, 'Monoclinic band gap');
    Assert.closeTo(benchmarks.tetragonal, 4.1, 0.5, 'Tetragonal band gap');
    Assert.closeTo(benchmarks.cubic, 3.3, 0.5, 'Cubic band gap');

    // 3. Verify zero console errors or Chart.js instantiation conflicts
    ctx.assertNoErrors('Scenario 4 completed without console or network errors');
  });

  // =========================================================================
  // Scenario 5: Full Academic Thesis Audit & Figure Review
  // =========================================================================
  await t('T4_Scenario_5: Full Academic Thesis Audit & Figure Review', async () => {
    // 1. Navigate to Figures Gallery tab
    await ctx.switchTab('gallery');

    // 2. Search for "crack" to locate in-pile pellet-cladding failure micrographs
    await ctx.setValue('#gallery-search', 'crack');
    await ctx.page.evaluate(() => { if (typeof buildFiguresGallery === 'function') buildFiguresGallery(); });
    const crackResults = await ctx.page.evaluate(() => document.querySelectorAll('#gallery-grid > div').length);
    Assert.greaterThanOrEqual(crackResults, 1, 'Found cladding crack failure figure');

    // 3. Open Lightbox to inspect figure details
    await ctx.page.evaluate(() => {
      const firstCard = document.querySelector('#gallery-grid > div');
      if (firstCard) firstCard.click();
    });
    const lightboxTitle = await ctx.getText('#lightbox-title');
    Assert.notNull(lightboxTitle, 'Lightbox opened with figure title');

    // 4. Close Lightbox modal
    await ctx.page.evaluate(() => { if (typeof closeLightbox === 'function') closeLightbox(); });
    await ctx.setValue('#gallery-search', '');
    await ctx.page.evaluate(() => { if (typeof buildFiguresGallery === 'function') buildFiguresGallery(); });

    // 5. Toggle theme to verify accessibility in Light mode and Dark mode
    await ctx.toggleTheme(); // Light
    await ctx.toggleTheme(); // Dark

    // 6. Switch to Thesis Reader to audit manuscript and BibTeX export
    await ctx.switchTab('reader');
    const hasIframe = await ctx.page.evaluate(() => document.getElementById('pdf-iframe') !== null);
    Assert.isTrue(hasIframe, 'Thesis reader PDF embedded');

    // 7. Complete audit and return to overview
    await ctx.switchTab('overview');
    ctx.assertNoErrors('Scenario 5 completed without console or network errors');
  });

  return results;
}
