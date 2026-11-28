/**
 * Tier 6: Enhanced Architecture, Scientific Datasets, Guided Story & Modern Web Verification
 * Tests all Phase 1-4 thesis dashboard improvements end-to-end.
 */

import { Assert } from './harness.mjs';

export async function runTier6Tests(ctx) {
  const results = [];

  async function t(name, fn) {
    const start = Date.now();
    try {
      ctx.clearErrors();
      await fn();
      ctx.assertNoErrors(name);
      results.push({ name, passed: true, duration: Date.now() - start });
    } catch (err) {
      results.push({ name, passed: false, error: err.message, duration: Date.now() - start });
    }
  }

  // Fresh start on Overview
  await ctx.goto('/');
  await ctx.waitFor(250);

  // =========================================================================
  // T6_01: Static Tailwind CSS, Local OG Asset & Single H1
  // =========================================================================
  await t('T6_01: Static Tailwind bundle replaces CDN, OG preview loads, and single <h1> exists', async () => {
    const audit = await ctx.page.evaluate(async () => {
      const cdnScript = document.querySelector('script[src*="cdn.tailwindcss.com"]');
      const twLink = Array.from(document.querySelectorAll('link[rel="stylesheet"]'))
        .find((el) => (el.getAttribute('href') || '').includes('css/tailwind.css'));
      const h1s = document.querySelectorAll('h1');
      const [twRes, ogRes] = await Promise.all([
        fetch('css/tailwind.css'),
        fetch('images/og-preview.png')
      ]);
      const twText = await twRes.text();
      return {
        hasCdnScript: Boolean(cdnScript),
        hasTwLink: Boolean(twLink),
        twStatus: twRes.status,
        twLength: twText.length,
        ogStatus: ogRes.status,
        ogType: ogRes.headers.get('content-type') || '',
        h1Count: h1s.length
      };
    });

    Assert.isTrue(!audit.hasCdnScript, 'cdn.tailwindcss.com script must not be present');
    Assert.isTrue(audit.hasTwLink, 'Static css/tailwind.css link should be present');
    Assert.equal(audit.twStatus, 200, 'css/tailwind.css must return HTTP 200');
    Assert.greaterThan(audit.twLength, 5000, 'Built tailwind.css should be non-empty');
    Assert.equal(audit.ogStatus, 200, 'images/og-preview.png must return HTTP 200');
    Assert.includes(audit.ogType.toLowerCase(), 'image/png', 'OG preview should be served as PNG');
    Assert.equal(audit.h1Count, 1, 'Document should have exactly one <h1> element');
  });

  // =========================================================================
  // T6_02: Academic, Open Graph, Twitter & JSON-LD Metadata
  // =========================================================================
  await t('T6_02: Open Graph, Twitter Card, Google Scholar, and ScholarlyArticle JSON-LD metadata exist', async () => {
    const meta = await ctx.page.evaluate(() => {
      const getMeta = (sel) => document.querySelector(sel)?.getAttribute('content') || '';
      const ldEl = document.querySelector('script[type="application/ld+json"]');
      let ldParsed = null;
      try {
        ldParsed = ldEl ? JSON.parse(ldEl.textContent || '{}') : null;
      } catch {
        ldParsed = null;
      }
      return {
        ogTitle: getMeta('meta[property="og:title"]'),
        ogImage: getMeta('meta[property="og:image"]'),
        twitterCard: getMeta('meta[name="twitter:card"]'),
        citationTitle: getMeta('meta[name="citation_title"]'),
        citationAuthor: getMeta('meta[name="citation_author"]'),
        ldType: ldParsed?.['@type'] || ''
      };
    });

    Assert.includes(meta.ogTitle, 'Zirconia', 'og:title should mention Zirconia');
    Assert.includes(meta.ogImage, 'og-preview.png', 'og:image should point to og-preview.png');
    Assert.equal(meta.twitterCard, 'summary_large_image', 'twitter:card should be summary_large_image');
    Assert.includes(meta.citationTitle, 'Zirconia', 'citation_title meta must be populated');
    Assert.includes(meta.citationAuthor, 'Kenich', 'citation_author meta must identify author');
    Assert.equal(meta.ldType, 'Thesis', 'JSON-LD @type should be Thesis');
  });

  // =========================================================================
  // T6_03: 5-Act Guided Story Navigation & Audience Mode Toggle
  // =========================================================================
  await t('T6_03: 5-Act Guided Story walks Acts 1-5, toggles Plain/Specialist prose, and renders cladding SVG', async () => {
    await ctx.switchTab('overview');
    const titles = [];
    for (let i = 0; i < 5; i++) {
      await ctx.page.click(`#story-pill-${i}`);
      await ctx.page.waitForFunction(
        (expected) => document.getElementById('story-act-badge')?.textContent?.includes(expected),
        { timeout: 2000 },
        `Act ${i + 1} of 5`
      );
      const actSnap = await ctx.page.evaluate((idx) => ({
        idx,
        badge: document.getElementById('story-act-badge')?.textContent?.trim() || '',
        title: document.getElementById('story-act-title')?.textContent?.trim() || '',
        hasSvg: Boolean(document.querySelector('#story-cladding-svg svg'))
      }), i);
      titles.push(actSnap);
    }

    await ctx.page.click('#story-pill-2');
    await ctx.waitFor(80);
    await ctx.page.click('#btn-story-mode-plain');
    await ctx.waitFor(80);
    const plainBody = await ctx.getText('#story-act-body');
    await ctx.page.click('#btn-story-mode-specialist');
    await ctx.waitFor(80);
    const specialistBody = await ctx.getText('#story-act-body');

    await ctx.page.evaluate(() => nextStoryAct());
    await ctx.waitFor(80);
    const afterNext = await ctx.getText('#story-act-badge');

    await ctx.page.evaluate(() => prevStoryAct());
    await ctx.waitFor(80);
    const afterPrev = await ctx.getText('#story-act-badge');

    await ctx.page.click('#btn-story-mode-plain');
    await ctx.page.click('#story-pill-0');
    await ctx.waitFor(80);

    Assert.equal(titles.length, 5, 'Should visit all 5 story acts');
    titles.forEach((act) => {
      Assert.includes(act.badge, `Act ${act.idx + 1} of 5`, `Badge should reflect Act ${act.idx + 1}`);
      Assert.isTrue(act.title.length > 5, `Act ${act.idx + 1} should have a title`);
      Assert.isTrue(act.hasSvg, `Act ${act.idx + 1} should render cladding schematic SVG`);
    });
    Assert.isTrue(
      plainBody !== specialistBody && specialistBody.length > 20,
      'Specialist mode should swap in technical thesis summary'
    );
    Assert.includes(afterNext.toLowerCase(), 'act 4 of 5', 'nextStoryAct should advance to Act 4');
    Assert.includes(afterPrev.toLowerCase(), 'act 3 of 5', 'prevStoryAct should return to Act 3');
  });

  // =========================================================================
  // T6_04: Interactive 3D Viewport Controls (Decay Tour, Rotate, Vectors, Reset)
  // =========================================================================
  await t('T6_04: 3D Lattice toolbar controls toggle Decay Tour, Auto-Rotate, Stress Vectors, and Camera Reset cleanly', async () => {
    await ctx.switchTab('overview');
    const stateCheck = await ctx.page.evaluate(() => {
      const tourBtn = document.getElementById('btn-decay-tour');
      const rotBtn = document.getElementById('btn-lattice-autorotate');
      const vecBtn = document.getElementById('btn-lattice-vectors');

      toggleDecayTour();
      const tourStart = tourBtn?.getAttribute('aria-pressed');
      toggleDecayTour(); // turn off so background interval stops
      const tourStop = tourBtn?.getAttribute('aria-pressed');

      const rotBefore = rotBtn?.getAttribute('aria-pressed');
      toggleLatticeAutoRotate();
      const rotAfter = rotBtn?.getAttribute('aria-pressed');
      toggleLatticeAutoRotate(); // restore

      const vecBefore = vecBtn?.getAttribute('aria-pressed');
      toggleStressVectorsVisibility();
      const vecAfter = vecBtn?.getAttribute('aria-pressed');
      toggleStressVectorsVisibility(); // restore

      resetLatticeCamera();
      return { tourStart, tourStop, rotBefore, rotAfter, vecBefore, vecAfter };
    });

    Assert.equal(stateCheck.tourStart, 'true', 'Decay tour should set aria-pressed=true');
    Assert.equal(stateCheck.tourStop, 'false', 'Stopping decay tour should reset aria-pressed=false');
    Assert.isTrue(stateCheck.rotBefore !== stateCheck.rotAfter, 'Auto-rotate toggle should flip aria-pressed');
    Assert.isTrue(stateCheck.vecBefore !== stateCheck.vecAfter, 'Stress vectors toggle should flip aria-pressed');
  });

  // =========================================================================
  // T6_05: All 5 New CASTEP DFT Datasets & Submodes Render Live Charts
  // =========================================================================
  await t('T6_05: DFT Suite renders plus-u, vacancies-fermi, interstitials-fermi, xc-otf, and pseudopotentials', async () => {
    await ctx.switchTab('brouwer');
    await ctx.page.evaluate(() => {
      if (typeof switchBrouwerSubtab === 'function') switchBrouwerSubtab('helmholtz');
    });

    const cases = [
      { mode: 'plus-u', cat: 'plus-u', val: 'bandgap', minDatasets: 2 },
      { mode: 'plus-u', cat: 'plus-u', val: 'mono-lattice', minDatasets: 1 },
      { mode: 'plus-u', cat: 'plus-u', val: 'tet-cubic', minDatasets: 2 },
      { mode: 'vacancies-fermi', cat: 'vacancies', val: 'mono', minDatasets: 2 },
      { mode: 'vacancies-fermi', cat: 'vacancies', val: 'all', minDatasets: 3 },
      { mode: 'interstitials-fermi', cat: 'interstitials', val: 'mono', minDatasets: 2 },
      { mode: 'interstitials-fermi', cat: 'interstitials', val: 'tet-cubic', minDatasets: 2 },
      { mode: 'xc-otf', cat: 'xc-otf', val: 'xc', minDatasets: 2 },
      { mode: 'xc-otf', cat: 'xc-otf', val: 'otf', minDatasets: 1 },
      { mode: 'pseudopotentials', cat: 'pp', val: 'Zr_d', minDatasets: 2 },
      { mode: 'pseudopotentials', cat: 'pp', val: 'O_p', minDatasets: 2 }
    ];

    let lastMode = '';
    for (const c of cases) {
      if (c.mode !== lastMode) {
        await ctx.page.evaluate(async (m) => { await setDftVisualizerMode(m); }, c.mode);
        lastMode = c.mode;
      }
      await ctx.page.evaluate((cat, val) => { setDftSubmode(cat, val); }, c.cat, c.val);
      await ctx.page.waitForFunction(() => {
        const canvas = document.getElementById('dftScienceChart');
        const chart = canvas && window.Chart ? window.Chart.getChart(canvas) : null;
        return Boolean(chart && chart.data?.datasets?.length > 0 && chart.data.datasets[0].data?.length > 0);
      }, { timeout: 4000 });

      const stats = await ctx.page.evaluate(() => {
        const chart = window.Chart.getChart(document.getElementById('dftScienceChart'));
        const subHtml = document.getElementById('dft-subcontrols')?.innerHTML || '';
        const title = document.getElementById('dft-chart-title')?.innerText || '';
        const hasFinite = chart.data.datasets.every((ds) =>
          ds.data.some((pt) => Number.isFinite(typeof pt === 'object' ? pt.y : pt))
        );
        return {
          dsCount: chart.data.datasets.length,
          firstLen: chart.data.datasets[0].data.length,
          hasFinite,
          hasSubcontrols: subHtml.length > 10,
          title
        };
      });

      Assert.greaterThanOrEqual(stats.dsCount, c.minDatasets, `${c.mode}/${c.val} should have >= ${c.minDatasets} datasets`);
      Assert.greaterThan(stats.firstLen, 1, `${c.mode}/${c.val} dataset should have > 1 point`);
      Assert.isTrue(stats.hasFinite, `${c.mode}/${c.val} should plot finite numerical values`);
      Assert.isTrue(stats.hasSubcontrols, `${c.mode}/${c.val} should render subcontrols`);
    }

    // Restore default mode
    await ctx.page.evaluate(async () => { await setDftVisualizerMode('helmholtz-curves'); });
  });

  // =========================================================================
  // T6_06: Polymorph Tab Zr-O Radial Bond Distance Distribution (dat/zr_o_bond_distances.dat)
  // =========================================================================
  await t('T6_06: Zr-O Radial Bond Distance Distribution loads 3 phases and toggles cleanly', async () => {
    await ctx.switchTab('polymorph');
    await ctx.page.waitForFunction(() => {
      const canvas = document.getElementById('zrOBondChart');
      const chart = canvas && window.Chart ? window.Chart.getChart(canvas) : null;
      return Boolean(chart && chart.data?.datasets?.length === 3);
    }, { timeout: 4000 });

    await ctx.page.evaluate(async () => { await toggleBondPhase('monoclinic'); });
    const afterToggleOff = await ctx.page.evaluate(() => {
      const btn = document.getElementById('btn-bond-phase-monoclinic');
      const chart = window.Chart.getChart(document.getElementById('zrOBondChart'));
      return {
        pressed: btn?.getAttribute('aria-pressed'),
        dsCount: chart?.data?.datasets?.length || 0
      };
    });
    Assert.equal(afterToggleOff.pressed, 'false', 'Toggling monoclinic off should set aria-pressed=false');
    Assert.equal(afterToggleOff.dsCount, 2, 'Dataset count should drop from 3 to 2');

    await ctx.page.evaluate(async () => { await toggleBondPhase('monoclinic'); });
    const afterRestore = await ctx.page.evaluate(() => ({
      pressed: document.getElementById('btn-bond-phase-monoclinic')?.getAttribute('aria-pressed'),
      dsCount: window.Chart.getChart(document.getElementById('zrOBondChart'))?.data?.datasets?.length || 0
    }));
    Assert.equal(afterRestore.pressed, 'true', 'Restoring monoclinic should set aria-pressed=true');
    Assert.equal(afterRestore.dsCount, 3, 'Dataset count should return to 3');
  });

  // =========================================================================
  // T6_07: Native <dialog id="lightbox"> Modal Semantics & Light Dismiss
  // =========================================================================
  await t('T6_07: Lightbox uses native top-layer <dialog closedby="any"> and Escape closes cleanly', async () => {
    await ctx.switchTab('gallery');
    await ctx.page.waitForSelector('#gallery-grid .gallery-fig-card', { timeout: 3000 });
    await ctx.page.click('#gallery-grid .gallery-fig-card');
    await ctx.waitFor(150);

    const openState = await ctx.page.evaluate(() => {
      const lb = document.getElementById('lightbox');
      return {
        isDialog: lb instanceof HTMLDialogElement,
        isOpen: lb?.open === true,
        closedby: lb?.getAttribute('closedby'),
        hasRoleAttr: lb?.hasAttribute('role'),
        hasAriaModal: lb?.hasAttribute('aria-modal'),
        hasHiddenClass: lb?.classList.contains('hidden')
      };
    });
    Assert.isTrue(openState.isDialog, '#lightbox must be an HTMLDialogElement');
    Assert.isTrue(openState.isOpen, 'Clicking gallery card should open <dialog> via showModal()');
    Assert.equal(openState.closedby, 'any', '<dialog> should declare closedby="any"');
    Assert.isTrue(!openState.hasRoleAttr, '<dialog> should not duplicate role="dialog"');
    Assert.isTrue(!openState.hasAriaModal, 'Native showModal() <dialog> should not declare aria-modal');
    Assert.isTrue(!openState.hasHiddenClass, 'Open lightbox must not have .hidden class');

    await ctx.page.keyboard.press('Escape');
    await ctx.waitFor(150);

    const closedState = await ctx.page.evaluate(() => {
      const lb = document.getElementById('lightbox');
      return {
        isOpen: lb?.open === true,
        hasHiddenClass: lb?.classList.contains('hidden'),
        returnValue: lb?.returnValue
      };
    });
    Assert.isTrue(!closedState.isOpen, 'Escape key must close native <dialog>');
    Assert.isTrue(closedState.hasHiddenClass, 'Closing dialog should resync .hidden class');
    Assert.equal(closedState.returnValue, '', 'close listener should reset returnValue');
  });

  // =========================================================================
  // T6_08: URL Hash Deep-Linking on Cold Navigation
  // =========================================================================
  await t('T6_08: URL hash deep-links restore exact tab, DFT mode, and Polymorph tab on cold load', async () => {
    await ctx.goto('/#brouwer/helmholtz/plus-u');
    await ctx.page.waitForFunction(() => {
      const canvas = document.getElementById('dftScienceChart');
      const chart = canvas && window.Chart ? window.Chart.getChart(canvas) : null;
      return Boolean(chart && chart.data?.datasets?.length > 0);
    }, { timeout: 4000 });

    const deepDft = await ctx.page.evaluate(() => ({
      activeTab: window.activeTab,
      brouwerVisible: !document.getElementById('tab-brouwer')?.classList.contains('hidden'),
      helmholtzVisible: !document.getElementById('subtab-view-helmholtz')?.classList.contains('hidden'),
      plusUBtnActive: document.getElementById('btn-dft-mode-plus-u')?.className?.includes('bg-zirconia-500')
    }));
    Assert.equal(deepDft.activeTab, 'brouwer', 'Hash #brouwer/helmholtz/plus-u should activate brouwer tab');
    Assert.isTrue(deepDft.brouwerVisible, '#tab-brouwer should be visible');
    Assert.isTrue(deepDft.helmholtzVisible, '#subtab-view-helmholtz should be visible');
    Assert.isTrue(deepDft.plusUBtnActive, 'plus-u button should be active');

    await ctx.goto('/#polymorph');
    await ctx.waitFor(250);
    const deepPoly = await ctx.page.evaluate(() => ({
      activeTab: window.activeTab,
      polyVisible: !document.getElementById('tab-polymorph')?.classList.contains('hidden')
    }));
    Assert.equal(deepPoly.activeTab, 'polymorph', 'Hash #polymorph should activate polymorph tab');
    Assert.isTrue(deepPoly.polyVisible, '#tab-polymorph should be visible');
  });

  // =========================================================================
  // T6_09: Color-Scheme Meta Sync & Responsive Zero Overflow (Dark & Light)
  // =========================================================================
  await t('T6_09: Theme toggle syncs color-scheme meta and maintains zero horizontal overflow on desktop & mobile', async () => {
    await ctx.goto('/');
    await ctx.waitFor(250);

    const viewports = [
      { label: 'desktop', width: 1280, height: 800 },
      { label: 'mobile', width: 390, height: 844 }
    ];

    for (const vp of viewports) {
      await ctx.page.setViewport({ width: vp.width, height: vp.height });
      await ctx.waitFor(120);

      // Dark mode check
      const darkMetrics = await ctx.page.evaluate(() => ({
        isDark: document.documentElement.classList.contains('dark'),
        colorScheme: document.querySelector('meta[name="color-scheme"]')?.getAttribute('content'),
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth
      }));
      Assert.isTrue(darkMetrics.isDark, `${vp.label} dark mode active`);
      Assert.equal(darkMetrics.colorScheme, 'dark', `${vp.label} color-scheme meta should be dark`);
      Assert.isTrue(
        darkMetrics.scrollWidth <= darkMetrics.innerWidth + 1,
        `${vp.label} dark mode overflow: ${darkMetrics.scrollWidth} > ${darkMetrics.innerWidth}`
      );

      // Switch to Light mode
      await ctx.toggleTheme();
      const lightMetrics = await ctx.page.evaluate(() => ({
        isDark: document.documentElement.classList.contains('dark'),
        colorScheme: document.querySelector('meta[name="color-scheme"]')?.getAttribute('content'),
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth
      }));
      Assert.isTrue(!lightMetrics.isDark, `${vp.label} light mode active`);
      Assert.equal(lightMetrics.colorScheme, 'light', `${vp.label} color-scheme meta should be light`);
      Assert.isTrue(
        lightMetrics.scrollWidth <= lightMetrics.innerWidth + 1,
        `${vp.label} light mode overflow: ${lightMetrics.scrollWidth} > ${lightMetrics.innerWidth}`
      );

      // Restore dark mode for next iteration / clean exit
      await ctx.toggleTheme();
    }

    await ctx.page.setViewport({ width: 1280, height: 800 });
  });

  return results;
}
