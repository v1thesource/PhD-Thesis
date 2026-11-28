/**
 * Theme System: Obsidian Dark & Academic Archival Light Mode Engine
 * Preserves localStorage('theme'), html.dark class, <meta name="color-scheme">,
 * cross-tab storage synchronization, and active visualization re-renders.
 */

import { state, announce } from './state.js';
import { renderLatex } from './latex.js';

function safeStorageGet(key) {
  try {
    return window.localStorage.getItem(key);
  } catch (_) {
    return null;
  }
}

function safeStorageSet(key, val) {
  try {
    window.localStorage.setItem(key, val);
  } catch (_) {}
}

function syncColorSchemeMeta(scheme) {
  let meta = document.querySelector('meta[name="color-scheme"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'color-scheme';
    document.head.appendChild(meta);
  }
  meta.content = scheme;
}

export function isDarkTheme() {
  return document.documentElement.classList.contains('dark');
}

export function getChartThemeColors() {
  const isDark = isDarkTheme();
  return {
    isDark,
    gridColor: isDark ? 'rgba(148, 163, 184, 0.10)' : 'rgba(15, 23, 42, 0.08)',
    textColor: isDark ? '#94a3b8' : '#334155',
    titleColor: isDark ? '#f8fafc' : '#0f172a',
    tooltipBg: isDark ? '#0f172a' : '#ffffff',
    tooltipTitle: isDark ? '#f8fafc' : '#0f172a',
    tooltipBody: isDark ? '#cbd5e1' : '#334155',
    tooltipBorder: isDark ? '#1e293b' : '#cbd5e1'
  };
}

function applyThemeClass(isLight) {
  const html = document.documentElement;
  const themeIcon = document.getElementById('theme-icon');

  if (isLight) {
    html.classList.remove('dark');
    if (themeIcon) themeIcon.className = 'fa-solid fa-moon';
    syncColorSchemeMeta('light');
  } else {
    html.classList.add('dark');
    if (themeIcon) themeIcon.className = 'fa-solid fa-sun';
    syncColorSchemeMeta('dark');
  }
}

function refreshActiveVisualizations(isDark) {
  if (window.Lattice3D && typeof window.Lattice3D.setTheme === 'function') {
    window.Lattice3D.setTheme(isDark);
  }

  if (state.activeTab === 'brouwer') {
    if (state.activeBrouwerSubtab === 'edos' && typeof window.renderEDOSChart === 'function') {
      window.renderEDOSChart();
    } else if (state.activeBrouwerSubtab === 'helmholtz' && typeof window.renderDftChart === 'function') {
      window.renderDftChart();
    } else if (typeof window.renderBrouwerChart === 'function') {
      window.renderBrouwerChart();
    }
  } else if (state.activeTab === 'calculator') {
    if (state.activeReactorSubtab === 'kinetics' && typeof window.renderReactorKinetics === 'function') {
      window.renderReactorKinetics();
    } else if (state.activeReactorSubtab === 'yields') {
      if (typeof window.renderFissionYields === 'function') window.renderFissionYields();
      if (typeof window.renderDecayChain === 'function') window.renderDecayChain();
    }
  } else if (state.activeTab === 'polymorph') {
    if (typeof window.renderZrOBondChart === 'function') {
      window.renderZrOBondChart();
    }
  }

  renderLatex();
}

export function initTheme() {
  const savedTheme = safeStorageGet('theme');
  const isLight = savedTheme === 'light';
  applyThemeClass(isLight);
}

export function toggleTheme() {
  const isCurrentlyDark = isDarkTheme();
  const nextIsLight = isCurrentlyDark;
  applyThemeClass(nextIsLight);
  safeStorageSet('theme', nextIsLight ? 'light' : 'dark');
  refreshActiveVisualizations(!nextIsLight);
  announce(nextIsLight ? 'Switched to light theme' : 'Switched to dark theme');
}

export function bindThemeStorageSync() {
  window.addEventListener('storage', (e) => {
    if (e.key === 'theme') {
      const isLight = e.newValue === 'light';
      applyThemeClass(isLight);
      refreshActiveVisualizations(!isLight);
    }
  });
}
