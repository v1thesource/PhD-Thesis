/**
 * PhD Thesis Interactive Dashboard — ES Module Entry Point
 * Orchestrates navigation, URL hash routing, lifecycle, and preserves all window contracts.
 */

import {
  state,
  syncHashFromState,
  markUserNavigated,
  parseHashToRoute,
  copyCurrentViewLink
} from './modules/state.js';
import { renderLatex } from './modules/latex.js';
import { initTheme, toggleTheme, bindThemeStorageSync } from './modules/theme.js';
import { DataLoader, KrogerVinkFormatter, isotopeData } from './modules/data-loader.js';
import {
  Lattice3D,
  init3DLattice,
  applyTransmutationStep,
  nextTransmutationStep,
  prevTransmutationStep,
  resetTransmutation,
  setSublatticePathway,
  setVolumeModel,
  getTargetHostSphere,
  updateHostAtomOcclusion,
  updateStrainVectorArrows,
  toggleDecayTour,
  toggleLatticeAutoRotate,
  toggleStressVectorsVisibility,
  resetLatticeCamera,
  getLatticeRuntimeBindings
} from './modules/lattice3d.js';
import { initStory, setStoryAct, nextStoryAct, prevStoryAct, setStoryAudienceMode } from './modules/story.js';
import { PhaseDiagram, toggleBondPhase, renderZrOBondChart, exportZrOBondCSV } from './modules/phase-diagram.js';
import {
  loadBrouwerDataset,
  renderBrouwerChart,
  switchBrouwerSubtab,
  toggleAllDefectSeries,
  toggleDominantDefects,
  toggleBrouwerSlopes,
  safeDestroyChart,
  getLoadedBrouwerData,
  exportBrouwerCSV
} from './modules/brouwer.js';
import {
  initEDOSLab,
  parseEDOSData,
  getTransformedPoints,
  getEDOSBandBoundaries,
  setEDOSPhase,
  setEDOSAlignment,
  updateEDOSCursorReadouts,
  renderEDOSChart,
  exportEDOSCSV
} from './modules/edos.js';
import {
  initHelmholtzSuite,
  setDftVisualizerMode,
  setDftSubmode,
  renderDftChart,
  destroyDftChart,
  exportCurrentDftCSV
} from './modules/dft-suite.js';
import {
  switchReactorSubtab,
  selectReactorPreset,
  calculateIodine,
  setKineticsScenario,
  onKineticsSliderChange,
  renderReactorKinetics,
  setYieldComparison,
  renderFissionYields,
  renderDecayChain
} from './modules/reactor.js';
import {
  buildFiguresGallery,
  setGalleryFilter,
  setGalleryChapterFilter,
  openLightbox,
  closeLightbox,
  prevLightboxFigure,
  nextLightboxFigure,
  zoomLightbox,
  resetLightboxZoom,
  initLightboxControls,
  bindLightboxKeyboard
} from './modules/gallery.js';
import {
  initChapterOutline,
  getCurrentPdfFile,
  loadPdfPage,
  switchPdfEdition,
  jumpToPageFromInput,
  jumpToChapterFromSelect,
  togglePdfFullscreen,
  setCitationFormat,
  copyCitation,
  downloadBibFile,
  downloadRisFile
} from './modules/reader.js';

export function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebar-overlay');
  if (sidebar) sidebar.classList.toggle('-translate-x-full');
  if (overlay) overlay.classList.toggle('hidden');
}

export function switchTab(tabId) {
  if (tabId === 'edos' || tabId === 'dft' || tabId === 'helmholtz') {
    switchTab('brouwer');
    switchBrouwerSubtab(tabId === 'dft' ? 'brouwer' : tabId);
    return;
  }

  state.activeTab = tabId;

  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.classList.remove('bg-slate-800', 'text-zirconia-500', 'border-zirconia-500', 'shadow-md');
    btn.classList.add('text-slate-400', 'hover:bg-slate-800/50', 'hover:text-white', 'border-transparent');
  });
  const activeBtn = document.getElementById(`tab-btn-${tabId}`);
  if (activeBtn) {
    activeBtn.classList.remove('text-slate-400', 'hover:bg-slate-800/50', 'hover:text-white', 'border-transparent');
    activeBtn.classList.add('bg-slate-800', 'text-zirconia-500', 'border-zirconia-500', 'shadow-md');
  }

  document.querySelectorAll('.tab-content').forEach((content) => {
    content.classList.add('hidden');
  });
  const activeSection = document.getElementById(`tab-${tabId}`);
  if (activeSection) {
    activeSection.classList.remove('hidden');
  }

  const headerTitle = document.getElementById('header-title');
  const headerSubtitle = document.getElementById('header-subtitle');
  const tabNames = {
    overview: { title: 'Interactive Thesis Reader', subtitle: 'dashboard overview' },
    brouwer: { title: 'Defect Brouwer Diagrams & DFT Lab', subtitle: 'dft defect chemistry' },
    calculator: { title: 'Steady-State Iodine Calculator', subtitle: 'reactor physics model' },
    gallery: { title: 'Figures and Visual Captions', subtitle: 'illustrated results' },
    polymorph: { title: 'Zirconia Crystallography Guide', subtitle: 'structural polymorphs' },
    reader: { title: 'Full Thesis Document (PDF)', subtitle: 'official raw manuscript' }
  };

  if (tabNames[tabId]) {
    if (headerTitle) headerTitle.innerText = tabNames[tabId].title;
    if (headerSubtitle) headerSubtitle.innerText = tabNames[tabId].subtitle;
  }

  if (tabId === 'overview') {
    Lattice3D.resume();
    requestAnimationFrame(() => Lattice3D.resize());
  } else {
    Lattice3D.pause();
  }

  if (tabId === 'polymorph') {
    PhaseDiagram.init();
  }

  if (tabId === 'brouwer') {
    if (state.activeBrouwerSubtab === 'edos') {
      initEDOSLab();
    } else if (state.activeBrouwerSubtab === 'helmholtz') {
      initHelmholtzSuite();
    } else if (!getLoadedBrouwerData()) {
      loadBrouwerDataset(state.currentBrouwerDataset || 'intrinsic_tet');
    }
  }

  if (tabId === 'calculator') {
    if (state.activeReactorSubtab === 'kinetics') {
      renderReactorKinetics();
    } else if (state.activeReactorSubtab === 'yields') {
      renderFissionYields();
      renderDecayChain();
    }
  }

  if (tabId === 'reader') {
    const iframe = document.getElementById('pdf-iframe');
    if (iframe && (iframe.src === 'about:blank' || iframe.getAttribute('src') === 'about:blank')) {
      iframe.src = `${getCurrentPdfFile()}#page=24`;
    }
    initChapterOutline();
  }

  const sidebar = document.getElementById('sidebar');
  if (sidebar && !sidebar.classList.contains('-translate-x-full') && window.innerWidth < 768) {
    toggleSidebar();
  }

  syncHashFromState();
  window.dispatchEvent(new CustomEvent('dashboard:tab-switch', { detail: { tabId } }));

  if (activeSection) renderLatex(activeSection);
}

function applyHashRoute(hashStr) {
  const route = parseHashToRoute(hashStr);
  if (!route) return false;

  state.isApplyingHash = true;
  try {
    if (route.tab === 'brouwer' && route.subtab) {
      state.activeBrouwerSubtab = route.subtab;
      if (route.dataset) state.currentBrouwerDataset = route.dataset;
      if (route.dftMode) state.dftVisualizerMode = route.dftMode;
    } else if (route.tab === 'calculator' && route.subtab) {
      state.activeReactorSubtab = route.subtab;
    }

    switchTab(route.tab);

    if (route.tab === 'overview' && typeof route.step === 'number') {
      applyTransmutationStep(route.step);
    } else if (route.tab === 'brouwer') {
      switchBrouwerSubtab(state.activeBrouwerSubtab);
      if (state.activeBrouwerSubtab === 'brouwer' && route.dataset) {
        loadBrouwerDataset(route.dataset);
      } else if (state.activeBrouwerSubtab === 'helmholtz' && route.dftMode) {
        setDftVisualizerMode(route.dftMode);
      }
    } else if (route.tab === 'calculator' && route.subtab) {
      switchReactorSubtab(route.subtab);
    } else if (route.tab === 'gallery' && route.figureId) {
      openLightbox(route.figureId);
    }
  } finally {
    state.isApplyingHash = false;
  }
  return true;
}

// Wrap user-initiated tab/subtab/step navigation to mark deep-link engagement
function wrapNav(fn) {
  return (...args) => {
    markUserNavigated();
    return fn(...args);
  };
}

// Bind all global window contracts expected by inline HTML handlers and E2E suites
Object.assign(window, {
  renderLatex,
  toggleTheme,
  toggleSidebar,
  switchTab: wrapNav(switchTab),
  copyCurrentViewLink,

  // DataLoader & Kröger-Vink
  KrogerVinkFormatter,
  DataLoader,
  isotopeData,
  safeDestroyChart,

  // 3D Lattice & Radioparagenesis
  Lattice3D,
  init3DLattice,
  applyTransmutationStep,
  nextTransmutationStep,
  prevTransmutationStep,
  resetTransmutation,
  setSublatticePathway: wrapNav(setSublatticePathway),
  setVolumeModel: wrapNav(setVolumeModel),
  getTargetHostSphere,
  updateHostAtomOcclusion,
  updateStrainVectorArrows,
  toggleDecayTour,
  toggleLatticeAutoRotate,
  toggleStressVectorsVisibility,
  resetLatticeCamera,

  // Guided Story
  setStoryAct,
  nextStoryAct,
  prevStoryAct,
  setStoryAudienceMode,

  // Phase Diagram & Zr-O Bonds
  PhaseDiagram,
  toggleBondPhase,
  renderZrOBondChart,
  exportZrOBondCSV,

  // Brouwer, eDOS & DFT Lab
  switchBrouwerSubtab: wrapNav(switchBrouwerSubtab),
  loadBrouwerDataset: wrapNav(loadBrouwerDataset),
  renderBrouwerChart,
  toggleAllDefectSeries,
  toggleDominantDefects,
  toggleBrouwerSlopes,
  exportBrouwerCSV,
  initEDOSLab,
  parseEDOSData,
  getTransformedPoints,
  getEDOSBandBoundaries,
  setEDOSPhase,
  setEDOSAlignment,
  updateEDOSCursorReadouts,
  renderEDOSChart,
  exportEDOSCSV,
  initHelmholtzSuite,
  setDftVisualizerMode: wrapNav(setDftVisualizerMode),
  setDftSubmode,
  renderDftChart,
  destroyDftChart,
  exportCurrentDftCSV,

  // Reactor Kinetics & Yields
  switchReactorSubtab: wrapNav(switchReactorSubtab),
  selectReactorPreset,
  calculateIodine,
  setKineticsScenario,
  onKineticsSliderChange,
  renderReactorKinetics,
  setYieldComparison,
  renderFissionYields,
  renderDecayChain,

  // Gallery & Lightbox
  buildFiguresGallery,
  setGalleryFilter,
  setGalleryChapterFilter,
  openLightbox,
  closeLightbox,
  prevLightboxFigure,
  nextLightboxFigure,
  zoomLightbox,
  resetLightboxZoom,
  initLightboxControls,

  // Reader & Citations
  initChapterOutline,
  loadPdfPage,
  switchPdfEdition,
  jumpToPageFromInput,
  jumpToChapterFromSelect,
  togglePdfFullscreen,
  setCitationFormat,
  copyCitation,
  downloadBibFile,
  downloadRisFile
});

// Expose live global getters for legacy non-module variable checks in E2E boundary tests
const latticeBindings = getLatticeRuntimeBindings();
Object.defineProperties(window, {
  activeTab: {
    get: () => state.activeTab,
    set: (v) => { state.activeTab = v; },
    configurable: true
  },
  isLatticeAnimating: { get: latticeBindings.getIsLatticeAnimating, configurable: true },
  latticeScene: { get: latticeBindings.getLatticeScene, configurable: true },
  animationState: { get: latticeBindings.getAnimationState, configurable: true },
  targetRotationX: {
    get: latticeBindings.getTargetRotationX,
    set: latticeBindings.setTargetRotationX,
    configurable: true
  },
  zrCationSpheres: { get: latticeBindings.getZrCationSpheres, configurable: true },
  oAnionSpheres: { get: latticeBindings.getOAnionSpheres, configurable: true },
  centralDopantAtom: { get: latticeBindings.getCentralDopantAtom, configurable: true },
  transmutationStep: {
    get: () => state.transmutationStep,
    set: (v) => { state.transmutationStep = v; },
    configurable: true
  },
  loadedBrouwerData: { get: getLoadedBrouwerData, configurable: true },
  currentBrouwerDataset: {
    get: () => state.currentBrouwerDataset,
    set: (v) => { state.currentBrouwerDataset = v; },
    configurable: true
  }
});

function bootstrap() {
  initTheme();
  bindThemeStorageSync();
  selectReactorPreset('ap1000');
  calculateIodine();
  buildFiguresGallery();
  initLightboxControls();
  bindLightboxKeyboard();
  init3DLattice();
  initChapterOutline();
  PhaseDiagram.init();
  initStory();

  const applied = applyHashRoute(window.location.hash);
  if (!applied) {
    switchTab('overview');
  }

  window.addEventListener('hashchange', () => {
    applyHashRoute(window.location.hash);
  });

  renderLatex();
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}

window.addEventListener('load', () => {
  renderLatex();
});
