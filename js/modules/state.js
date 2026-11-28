/**
 * Shared Dashboard State & URL Hash Deep-Linking Router
 */

export const VALID_TABS = new Set(['overview', 'brouwer', 'calculator', 'gallery', 'polymorph', 'reader']);
export const VALID_BROUWER_SUBTABS = new Set(['brouwer', 'edos', 'helmholtz']);
export const VALID_REACTOR_SUBTABS = new Set(['presets', 'kinetics', 'yields']);
export const VALID_DFT_MODES = new Set([
  'helmholtz-curves',
  'helmholtz-delta',
  'conv-ecut',
  'conv-kpoint',
  'plus-u',
  'vacancies-fermi',
  'interstitials-fermi',
  'xc-otf',
  'pseudopotentials'
]);

export const state = {
  activeTab: 'overview',
  activeBrouwerSubtab: 'brouwer',
  activeReactorSubtab: 'presets',
  currentBrouwerDataset: 'intrinsic_tet',
  dftVisualizerMode: 'helmholtz-curves',
  transmutationStep: 0,
  activeStoryAct: 0,
  currentPolymorphId: 'tetragonal',
  activeSublattice: 'hybrid',
  activeVolumeModel: 'corrected',
  currentLightboxFigureId: null,
  hasUserNavigated: false,
  isApplyingHash: false
};

export function announce(message) {
  const el = document.getElementById('sr-announcer');
  if (!el) return;
  el.textContent = '';
  requestAnimationFrame(() => {
    el.textContent = message;
  });
}

export function buildHashFromState() {
  if (state.activeTab === 'overview') {
    return state.transmutationStep > 0 ? `#overview/step-${state.transmutationStep}` : '#overview';
  }
  if (state.activeTab === 'brouwer') {
    if (state.activeBrouwerSubtab === 'helmholtz') {
      return `#brouwer/helmholtz/${state.dftVisualizerMode}`;
    }
    if (state.activeBrouwerSubtab === 'edos') {
      return '#brouwer/edos';
    }
    return `#brouwer/brouwer/${state.currentBrouwerDataset || 'intrinsic_tet'}`;
  }
  if (state.activeTab === 'calculator') {
    return `#calculator/${state.activeReactorSubtab || 'presets'}`;
  }
  if (state.activeTab === 'gallery') {
    return state.currentLightboxFigureId ? `#gallery/${state.currentLightboxFigureId}` : '#gallery';
  }
  return `#${state.activeTab}`;
}

export function syncHashFromState(force = false) {
  if (state.isApplyingHash) return;
  if (!force && !state.hasUserNavigated && !window.location.hash) return;
  const targetHash = buildHashFromState();
  if (window.location.hash !== targetHash) {
    try {
      window.history.replaceState(null, '', targetHash);
    } catch (_) {
      // Ignore history restrictions in synthetic contexts
    }
  }
}

export function markUserNavigated() {
  if (!state.isApplyingHash) {
    state.hasUserNavigated = true;
  }
}

export function parseHashToRoute(hashStr) {
  const raw = (hashStr || '').replace(/^#/, '').trim();
  if (!raw) return null;
  const parts = raw.split('/').filter(Boolean);
  if (parts.length === 0) return null;

  const tab = parts[0];
  if (!VALID_TABS.has(tab)) return null;

  const route = { tab };
  if (tab === 'overview' && parts[1] && /^step-[0-3]$/.test(parts[1])) {
    route.step = parseInt(parts[1].slice(5), 10);
  } else if (tab === 'brouwer') {
    if (parts[1] && VALID_BROUWER_SUBTABS.has(parts[1])) {
      route.subtab = parts[1];
      if (parts[1] === 'brouwer' && parts[2]) {
        route.dataset = parts[2];
      } else if (parts[1] === 'helmholtz' && parts[2] && VALID_DFT_MODES.has(parts[2])) {
        route.dftMode = parts[2];
      }
    }
  } else if (tab === 'calculator') {
    if (parts[1] && VALID_REACTOR_SUBTABS.has(parts[1])) {
      route.subtab = parts[1];
    }
  } else if (tab === 'gallery' && parts[1]) {
    route.figureId = parts[1];
  }

  return route;
}

export function copyCurrentViewLink() {
  state.hasUserNavigated = true;
  syncHashFromState(true);
  const url = window.location.href;

  const showToast = () => {
    const label = document.getElementById('share-view-label');
    if (label) {
      const prev = label.dataset.orig || label.textContent;
      label.dataset.orig = prev;
      label.textContent = 'Copied!';
      setTimeout(() => {
        label.textContent = prev;
      }, 2000);
    }
    announce('Direct view link copied to clipboard.');
  };

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(url).then(showToast).catch(() => {
      fallbackCopyText(url, showToast);
    });
  } else {
    fallbackCopyText(url, showToast);
  }
}

function fallbackCopyText(text, onSuccess) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.left = '-9999px';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    if (onSuccess) onSuccess();
  } catch (_) {}
  document.body.removeChild(ta);
}
