/**
 * 54-Figure Illustrated Archive & Native <dialog> Lightbox Modal with Pan/Zoom
 */

import figures from '../data/figures.js';
import { state, syncHashFromState } from './state.js';
import { renderLatex } from './latex.js';

let activeGalleryFilter = 'all';
let activeGalleryChapterFilter = 'all';
let currentLightboxIndex = 0;
let currentLightboxZoom = 1.0;
let currentLightboxPan = { x: 0, y: 0 };
let isLightboxDragging = false;
let lightboxDragStart = { x: 0, y: 0 };

function getFilteredFigures() {
  const searchInput = document.getElementById('gallery-search');
  const query = searchInput ? searchInput.value.trim().toLowerCase() : '';

  return figures.filter((fig) => {
    if (activeGalleryFilter !== 'all' && fig.tag !== activeGalleryFilter) return false;
    if (activeGalleryChapterFilter !== 'all') {
      if (activeGalleryChapterFilter === 'appendix') {
        if (fig.chapter_id !== 'appendix' && fig.chapter_num !== 8) return false;
      } else if (fig.chapter_id !== activeGalleryChapterFilter) {
        return false;
      }
    }
    if (query) {
      return (
        (fig.title || '').toLowerCase().includes(query) ||
        (fig.desc || '').toLowerCase().includes(query) ||
        (fig.caption || '').toLowerCase().includes(query) ||
        (fig.label || '').toLowerCase().includes(query) ||
        (fig.thesis_fig || '').toLowerCase().includes(query)
      );
    }
    return true;
  });
}

export function buildFiguresGallery() {
  const grid = document.getElementById('gallery-grid');
  if (!grid) return;
  grid.innerHTML = '';

  const filtered = getFilteredFigures();
  const countBadge = document.getElementById('gallery-results-count');
  if (countBadge) {
    countBadge.textContent = `Showing ${filtered.length} of ${figures.length} figures`;
  }

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full py-16 text-center text-slate-400 text-xs bg-slate-900/40 rounded-2xl border border-slate-800">
        <i class="fa-solid fa-face-frown text-3xl mb-3 block text-slate-600"></i>
        <span class="font-semibold text-sm text-slate-300">No figures match your filters or search query.</span>
        <p class="text-slate-400 mt-1 text-xs">Try resetting the chapter or topic tag filters above.</p>
      </div>
    `;
    return;
  }

  const tagNames = { crystal: 'Crystallography', reactor: 'Reactor/Fission', defects: 'Defects' };

  filtered.forEach((fig) => {
    const card = document.createElement('div');
    card.className = 'gallery-fig-card group bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg hover:border-zirconia-500/50 hover:shadow-zirconia-500/5 transition-all duration-300 cursor-pointer flex flex-col justify-between';
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-label', `View ${fig.thesis_fig}: ${fig.title}`);

    card.onclick = () => openLightbox(fig);
    card.onkeydown = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(fig);
      }
    };

    const chapterLabel = fig.chapter_num === 8 ? 'Appendix' : `Chapter ${fig.chapter_num}`;

    card.innerHTML = `
      <div class="relative h-48 bg-slate-950 flex items-center justify-center overflow-hidden border-b border-slate-800/80">
        <img class="fig-img h-40 max-w-full object-contain group-hover:scale-105 transition-transform duration-300" loading="lazy" decoding="async" width="${fig.width || 800}" height="${fig.height || 600}">
        <span class="fig-tag absolute top-3 left-3 bg-slate-900/90 text-slate-300 border border-slate-800 text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider"></span>
        <span class="absolute top-3 right-3 bg-slate-950/80 text-zirconia-400 border border-slate-800 text-[10px] px-2 py-0.5 rounded font-mono font-bold">${fig.thesis_fig || ''}</span>
      </div>
      <div class="p-4 space-y-2 flex-1 flex flex-col justify-between">
        <div>
          <div class="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">${chapterLabel}</div>
          <h4 class="fig-title text-xs font-bold text-white group-hover:text-zirconia-400 transition-colors duration-200 line-clamp-1"></h4>
        </div>
        <p class="fig-desc text-[11px] text-slate-400 line-clamp-2 leading-relaxed flex-1"></p>
        <div class="pt-2 text-[10px] text-zirconia-500 font-bold flex items-center space-x-1 justify-end border-t border-slate-800/60">
          <span>Inspect Figure</span>
          <i class="fa-solid fa-arrow-right-long"></i>
        </div>
      </div>
    `;

    const img = card.querySelector('.fig-img');
    img.src = fig.src;
    img.alt = fig.title;

    card.querySelector('.fig-tag').textContent = tagNames[fig.tag] || 'Defects';
    card.querySelector('.fig-title').textContent = fig.title || '';
    card.querySelector('.fig-desc').textContent = fig.desc || '';

    grid.appendChild(card);
  });
}

export function setGalleryFilter(filterName) {
  activeGalleryFilter = filterName;
  document.querySelectorAll('.gallery-tag-btn').forEach((btn) => {
    btn.className = 'gallery-tag-btn px-3 py-1 bg-slate-800 text-slate-400 rounded-full text-xs font-medium hover:text-white transition-all';
  });
  const activeBtn = document.getElementById(`tag-filter-${filterName}`);
  if (activeBtn) {
    activeBtn.className = 'gallery-tag-btn px-3 py-1 bg-zirconia-500 text-white rounded-full text-xs font-medium shadow-md transition-all';
  }
  buildFiguresGallery();
}

export function setGalleryChapterFilter(chapterId) {
  activeGalleryChapterFilter = chapterId;
  document.querySelectorAll('.chapter-filter-btn').forEach((btn) => {
    btn.className = 'chapter-filter-btn px-3 py-1 bg-slate-800 text-slate-400 hover:text-white rounded-full text-xs font-medium transition-all';
  });
  const suffix = chapterId === 'all' ? 'all' : (chapterId === 'appendix' ? 'appendix' : chapterId.replace('ch', ''));
  const activeBtn = document.getElementById(`filter-ch-${suffix}`);
  if (activeBtn) {
    activeBtn.className = 'chapter-filter-btn px-3 py-1 bg-zirconia-500 text-white rounded-full text-xs font-medium shadow-sm transition-all';
  }
  buildFiguresGallery();
}

function applyLightboxTransform() {
  const wrapper = document.getElementById('lightbox-img-wrapper');
  if (wrapper) {
    wrapper.style.transform = `translate(${currentLightboxPan.x}px, ${currentLightboxPan.y}px) scale(${currentLightboxZoom})`;
  }
  window.currentLightboxPan = currentLightboxPan;
}

export function resetLightboxZoom() {
  currentLightboxZoom = 1.0;
  currentLightboxPan = { x: 0, y: 0 };
  window.currentLightboxPan = currentLightboxPan;
  isLightboxDragging = false;
  window.isLightboxDragging = false;

  const container = document.getElementById('lightbox-img-container');
  if (container) {
    container.classList.remove('cursor-grabbing');
    container.classList.add('cursor-grab');
  }
  const wrapper = document.getElementById('lightbox-img-wrapper');
  if (wrapper) wrapper.style.transition = '';
  applyLightboxTransform();
}

export function zoomLightbox(delta) {
  currentLightboxZoom = Math.max(0.5, Math.min(5.0, parseFloat((currentLightboxZoom + delta).toFixed(2))));
  applyLightboxTransform();
}

export function openLightbox(figOrIndex) {
  let fig;
  let idx = 0;

  if (typeof figOrIndex === 'number') {
    idx = figOrIndex;
    fig = figures[idx];
  } else if (typeof figOrIndex === 'string') {
    idx = figures.findIndex((f) => f.id === figOrIndex);
    fig = idx >= 0 ? figures[idx] : null;
  } else if (typeof figOrIndex === 'object' && figOrIndex !== null) {
    fig = figOrIndex;
    idx = figures.findIndex((f) => f.id === fig.id);
  }

  if (!fig) return;
  currentLightboxIndex = idx >= 0 ? idx : 0;
  window.currentLightboxIndex = currentLightboxIndex;
  state.currentLightboxFigureId = fig.id;
  resetLightboxZoom();
  initLightboxControls();

  const tagNames = {
    crystal: 'Crystallography Reference',
    reactor: 'Reactor Physics & Fission Yields',
    defects: 'Materials Defects & Cracking'
  };

  const imgEl = document.getElementById('lightbox-img');
  const tagEl = document.getElementById('lightbox-tag');
  const chEl = document.getElementById('lightbox-chapter');
  const titleEl = document.getElementById('lightbox-title');
  const descEl = document.getElementById('lightbox-desc');
  const figNumEl = document.getElementById('lightbox-fig-num');
  const labelEl = document.getElementById('lightbox-label');
  const dimEl = document.getElementById('lightbox-dimensions');
  const counterEl = document.getElementById('lightbox-counter');
  const dlEl = document.getElementById('lightbox-download');

  if (imgEl) { imgEl.src = fig.src; imgEl.alt = fig.title || 'Thesis Figure'; }
  if (tagEl) tagEl.innerText = tagNames[fig.tag] || 'Defect Analysis';
  if (chEl) chEl.innerText = fig.chapter_num === 8 ? 'Appendices' : `Chapter ${fig.chapter_num}`;
  if (titleEl) titleEl.innerText = fig.title;
  if (descEl) descEl.innerText = fig.desc || fig.caption || '';
  if (figNumEl) figNumEl.innerText = fig.thesis_fig || `Fig ${idx + 1}`;
  if (labelEl) labelEl.innerText = fig.label || 'thesis_figure';
  if (dimEl) dimEl.innerText = `${fig.width || 1200} × ${fig.height || 800} · ${fig.format || 'PNG'}`;
  if (counterEl) counterEl.innerText = `${currentLightboxIndex + 1} / ${figures.length}`;
  if (dlEl) { dlEl.href = fig.src; dlEl.download = fig.file || 'figure.png'; }

  const lightbox = document.getElementById('lightbox');
  if (lightbox) {
    lightbox.classList.remove('hidden');
    if (typeof lightbox.showModal === 'function') {
      if (!lightbox.open) {
        try {
          lightbox.showModal();
        } catch (_) {}
      }
    } else {
      lightbox.classList.add('flex');
    }
  }

  if (descEl) renderLatex(descEl);
  if (state.activeTab === 'gallery') syncHashFromState();
}

export function closeLightbox() {
  const lightbox = document.getElementById('lightbox');
  state.currentLightboxFigureId = null;
  if (lightbox) {
    if (typeof lightbox.close === 'function' && lightbox.open) {
      lightbox.close();
    }
    lightbox.classList.remove('flex');
    lightbox.classList.add('hidden');
  }
  resetLightboxZoom();
  if (state.activeTab === 'gallery') syncHashFromState();
}

export function prevLightboxFigure() {
  currentLightboxIndex = (currentLightboxIndex - 1 + figures.length) % figures.length;
  window.currentLightboxIndex = currentLightboxIndex;
  openLightbox(currentLightboxIndex);
}

export function nextLightboxFigure() {
  currentLightboxIndex = (currentLightboxIndex + 1) % figures.length;
  window.currentLightboxIndex = currentLightboxIndex;
  openLightbox(currentLightboxIndex);
}

export function initLightboxControls() {
  const lightbox = document.getElementById('lightbox');
  if (lightbox && lightbox.dataset.dialogInit !== 'true') {
    lightbox.dataset.dialogInit = 'true';

    // Sync .hidden state & clear returnValue whenever native <dialog> closes (Esc, closedby="any", button)
    lightbox.addEventListener('close', () => {
      lightbox.returnValue = '';
      lightbox.classList.remove('flex');
      lightbox.classList.add('hidden');
      state.currentLightboxFigureId = null;
      resetLightboxZoom();
      if (state.activeTab === 'gallery') syncHashFromState();
    });

    // Safari / fallback light-dismiss for dialog[closedby="any"] testing pointer position against dialog rect
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (e, dialog) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      lightbox.addEventListener('pointerdown', (e) => {
        pressedOutside = outside(e, lightbox);
      });
      lightbox.addEventListener('pointerup', (e) => {
        if (pressedOutside && outside(e, lightbox) && lightbox.open) {
          lightbox.close();
        }
        pressedOutside = false;
      });
    }
  }

  const container = document.getElementById('lightbox-img-container');
  const wrapper = document.getElementById('lightbox-img-wrapper');
  if (!container || container.dataset.lightboxControlsInitialized === 'true') return;
  container.dataset.lightboxControlsInitialized = 'true';

  const handleStart = (clientX, clientY) => {
    isLightboxDragging = true;
    window.isLightboxDragging = true;
    lightboxDragStart = { x: clientX, y: clientY };
    container.classList.remove('cursor-grab');
    container.classList.add('cursor-grabbing');
    if (wrapper) wrapper.style.transition = 'none';
  };

  const handleMove = (clientX, clientY) => {
    if (!isLightboxDragging) return;
    const dx = clientX - lightboxDragStart.x;
    const dy = clientY - lightboxDragStart.y;
    if (dx === 0 && dy === 0) return;
    lightboxDragStart = { x: clientX, y: clientY };
    currentLightboxPan.x += dx;
    currentLightboxPan.y += dy;
    window.currentLightboxPan = currentLightboxPan;
    applyLightboxTransform();
  };

  const handleEnd = () => {
    if (!isLightboxDragging) return;
    isLightboxDragging = false;
    window.isLightboxDragging = false;
    container.classList.remove('cursor-grabbing');
    container.classList.add('cursor-grab');
    if (wrapper) wrapper.style.transition = '';
  };

  container.addEventListener('mousedown', (e) => {
    if (e.button !== 0) return;
    handleStart(e.clientX, e.clientY);
    e.preventDefault();
  });
  window.addEventListener('mousemove', (e) => handleMove(e.clientX, e.clientY));
  window.addEventListener('mouseup', handleEnd);
  container.addEventListener('mouseleave', handleEnd);

  container.addEventListener('touchstart', (e) => {
    if (!e.touches || e.touches.length !== 1) return;
    handleStart(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });

  container.addEventListener('touchmove', (e) => {
    if (!isLightboxDragging || !e.touches || e.touches.length !== 1) return;
    handleMove(e.touches[0].clientX, e.touches[0].clientY);
    if (e.cancelable) e.preventDefault();
  }, { passive: false });

  container.addEventListener('touchend', handleEnd);
  container.addEventListener('touchcancel', handleEnd);

  container.addEventListener('wheel', (e) => {
    e.preventDefault();
    zoomLightbox(e.deltaY < 0 ? 0.25 : -0.25);
  }, { passive: false });
}

export function bindLightboxKeyboard() {
  window.addEventListener('keydown', (e) => {
    const lightbox = document.getElementById('lightbox');
    if (!lightbox || (lightbox.classList.contains('hidden') && !lightbox.open)) return;

    if (e.key === 'ArrowLeft') prevLightboxFigure();
    else if (e.key === 'ArrowRight') nextLightboxFigure();
    else if (e.key === '+' || e.key === '=') zoomLightbox(0.25);
    else if (e.key === '-' || e.key === '_') zoomLightbox(-0.25);
    else if (e.key === '0') resetLightboxZoom();
  });
}
