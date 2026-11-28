/**
 * Academic Manuscript PDF Reader & Multi-Format Citation Exporter
 */

import { announce } from './state.js';

let currentPdfFile = 'thesis.pdf';
let currentPdfPage = 24;
let currentCitationFormat = 'bibtex';

const CHAPTER_OUTLINE = [
  { chapter: 'Frontmatter', title: 'Abstract, Dedication & Declaration', printedPage: 'i', pdfPage: 1, summary: 'Doctoral declaration, acknowledgements, abstract summarizing DFT methodology, Kröger-Vink defect models, and I-SCC mechanisms in Zircaloy.' },
  { chapter: 'Chapter 1', title: 'Introduction', printedPage: 1, pdfPage: 24, summary: 'Commercial nuclear power overview (PWR/BWR/PHWR), fission product inventories, pellet-cladding mechanical interaction (PCMI), and cladding failure.' },
  { chapter: 'Chapter 2', title: 'Literature Review', printedPage: 19, pdfPage: 42, summary: 'In-pile fuel performance, stress corrosion cracking (I-SCC), Van Arkel chemical transport, and experimental Goyal defect volumes.' },
  { chapter: 'Chapter 3', title: 'Crystallography & Point Defects', printedPage: 51, pdfPage: 74, summary: 'Monoclinic (P2₁/c), tetragonal (P4₂/nmc), cubic (Fm-3m), and high-pressure cotunnite (Pnma) ZrO₂ structures, Frenkel/Schottky defect chemistry.' },
  { chapter: 'Chapter 4', title: 'Computational Methodology', printedPage: 65, pdfPage: 88, summary: 'Density Functional Theory (DFT) using CASTEP, PBE-GGA exchange-correlation, cut-off energy (600 eV), and k-point mesh convergence.' },
  { chapter: 'Chapter 5', title: 'Structure Properties & Intrinsic Defects', printedPage: 104, pdfPage: 127, summary: 'Electronic density of states (EDOS), band gaps (3.45–4.00 eV), intrinsic formation energies, and quasi-harmonic Helmholtz free energy.' },
  { chapter: 'Chapter 6', title: 'Iodine Defect Energies & Equilibria', printedPage: 131, pdfPage: 154, summary: 'Extrinsic iodine doping equilibria, Brouwer defect concentration diagrams as function of pO₂ and temperature (650 K, 1500 K).' },
  { chapter: 'Chapter 7', title: 'Radioparagenesis in Tetragonal ZrO₂', printedPage: 148, pdfPage: 171, summary: 'Mass 133 transmutation dynamics (Te -> I -> Xe -> Cs), huge Xe defect volume surge (+12.4 Å³), and localized cladding hoop stress (>3.5 GPa).' },
  { chapter: 'Chapter 8', title: 'Summary and Further Work', printedPage: 163, pdfPage: 186, summary: 'Synthesis of multi-scale atomistic findings and strategic design proposals for accident-tolerant fuel (ATF) claddings.' },
  { chapter: 'Bibliography', title: 'References & Literature Cited', printedPage: 173, pdfPage: 196, summary: 'Authoritative corpus of 200+ peer-reviewed nuclear engineering, materials science, and solid-state physics citations.' },
  { chapter: 'Appendix A–B', title: 'ParaSweep Scripts & CASTEP HPC Parameters', printedPage: 201, pdfPage: 224, summary: 'Shell scripts and Python automation workflows for high-throughput CASTEP geometry relaxations on Imperial College HPC cluster.' },
  { chapter: 'Appendix C–D', title: 'Defect Volumes & Steady-State Iodine Inventory', printedPage: 203, pdfPage: 226, summary: 'Uncorrected defect volume comparisons and analytical steady-state radioactive iodine isotopic inventory derivation.' }
];

const CITATIONS_DATA = {
  bibtex: `@phdthesis{kenich2020zirconia,
  author       = {Kenich, Alexandros},
  title        = {Atomistic Simulation of Fission Products in Zirconia Polymorphs},
  school       = {Imperial College London},
  department   = {Department of Materials},
  year         = {2020},
  month        = {September},
  note         = {Submitted September 2019, Conferred 2020},
  url          = {https://hdl.handle.net/10044/1/88851},
  howpublished = {Imperial College London Spiral Repository}
}`,
  apa: `Kenich, A. (2020). Atomistic Simulation of Fission Products in Zirconia Polymorphs (Doctoral dissertation, Imperial College London). Spiral Repository. https://hdl.handle.net/10044/1/88851`,
  ieee: `A. Kenich, "Atomistic Simulation of Fission Products in Zirconia Polymorphs," Ph.D. dissertation, Dept. Materials, Imperial College London, London, UK, 2020. [Online]. Available: https://hdl.handle.net/10044/1/88851`,
  chicago: `Kenich, Alexandros. "Atomistic Simulation of Fission Products in Zirconia Polymorphs." PhD diss., Imperial College London, 2020. https://hdl.handle.net/10044/1/88851.`,
  ris: `TY  - THES
AU  - Kenich, Alexandros
TI  - Atomistic Simulation of Fission Products in Zirconia Polymorphs
PB  - Imperial College London
CY  - London, UK
PY  - 2020
UR  - https://hdl.handle.net/10044/1/88851
ER  - `
};

export function initChapterOutline() {
  const container = document.getElementById('reader-chapters-container');
  if (!container || container.children.length > 0) return;

  container.innerHTML = '';
  CHAPTER_OUTLINE.forEach((ch) => {
    const card = document.createElement('div');
    card.className = 'bg-slate-950 p-3 rounded-xl border border-slate-800/80 hover:border-zirconia-500/50 hover:bg-slate-900 cursor-pointer transition space-y-1.5';
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.onclick = () => loadPdfPage(ch.pdfPage);
    card.onkeydown = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        loadPdfPage(ch.pdfPage);
      }
    };

    card.innerHTML = `
      <div class="flex items-center justify-between">
        <span class="text-xs font-bold text-white">${ch.chapter}: ${ch.title}</span>
        <span class="text-[10px] bg-slate-800 text-zirconia-400 px-1.5 py-0.5 rounded font-mono font-semibold">PDF p.${ch.pdfPage}</span>
      </div>
      <p class="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">${ch.summary}</p>
      <div class="text-[10px] text-slate-400 flex justify-between pt-1 border-t border-slate-800/40">
        <span>Printed Page: ${ch.printedPage}</span>
        <span class="text-zirconia-400 font-semibold hover:underline">Read Chapter →</span>
      </div>
    `;
    container.appendChild(card);
  });
}

export function getCurrentPdfFile() {
  return currentPdfFile;
}

export function loadPdfPage(page) {
  currentPdfPage = parseInt(page, 10) || 24;
  const iframe = document.getElementById('pdf-iframe');
  if (iframe) iframe.src = `${currentPdfFile}#page=${currentPdfPage}`;

  const pageInput = document.getElementById('reader-page-input');
  if (pageInput) pageInput.value = currentPdfPage;

  const chapterSelect = document.getElementById('reader-chapter-select');
  if (chapterSelect) {
    const options = Array.from(chapterSelect.options);
    let bestOption = options[0];
    for (const opt of options) {
      if (parseInt(opt.value, 10) <= currentPdfPage) bestOption = opt;
    }
    chapterSelect.value = bestOption.value;
  }

  const activeStatus = document.getElementById('reader-active-status');
  if (activeStatus) {
    const matched = CHAPTER_OUTLINE.slice().reverse().find((c) => c.pdfPage <= currentPdfPage) || CHAPTER_OUTLINE[0];
    activeStatus.textContent = `Viewing Manuscript (${matched.chapter}: ${matched.title} — PDF p.${currentPdfPage})`;
  }
}

export function switchPdfEdition(edition) {
  currentPdfFile = edition;
  const dlLink = document.getElementById('reader-download-link');
  if (dlLink) { dlLink.href = edition; dlLink.download = edition; }
  loadPdfPage(currentPdfPage);
}

export function jumpToPageFromInput() {
  const pageInput = document.getElementById('reader-page-input');
  if (pageInput) loadPdfPage(pageInput.value);
}

export function jumpToChapterFromSelect(pageVal) {
  loadPdfPage(pageVal);
}

export function togglePdfFullscreen() {
  const iframe = document.getElementById('pdf-iframe');
  if (!iframe) return;
  if (!document.fullscreenElement) {
    if (iframe.requestFullscreen) iframe.requestFullscreen();
    else if (iframe.webkitRequestFullscreen) iframe.webkitRequestFullscreen();
  } else if (document.exitFullscreen) {
    document.exitFullscreen();
  }
}

export function setCitationFormat(format) {
  currentCitationFormat = format;
  const block = document.getElementById('citation-text-block');
  if (block && CITATIONS_DATA[format]) {
    block.textContent = CITATIONS_DATA[format];
  }
  ['bibtex', 'apa', 'ieee', 'chicago', 'ris'].forEach((fmt) => {
    const btn = document.getElementById(`btn-cite-${fmt}`);
    if (btn) {
      btn.className = fmt === format
        ? 'cite-format-btn px-3 py-1.5 rounded-lg bg-zirconia-500 text-white font-bold shadow-sm transition'
        : 'cite-format-btn px-3 py-1.5 rounded-lg text-slate-400 hover:text-white font-medium transition';
    }
  });
}

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.left = '-9999px';
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); } catch (err) { console.error('Copy fallback failed', err); }
  document.body.removeChild(ta);
}

export function copyCitation() {
  const text = CITATIONS_DATA[currentCitationFormat] || '';
  if (!text) return;

  const msg = document.getElementById('copy-feedback-msg');
  if (msg) {
    msg.classList.remove('hidden');
    msg.classList.add('flex');
    setTimeout(() => {
      msg.classList.remove('flex');
      msg.classList.add('hidden');
    }, 2500);
  }
  announce('Citation copied to clipboard.');

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
  } else {
    fallbackCopy(text);
  }
}

export function downloadBibFile() {
  const blob = new Blob([CITATIONS_DATA.bibtex], { type: 'application/x-bibtex' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'kenich_2020_thesis.bib';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function downloadRisFile() {
  const blob = new Blob([CITATIONS_DATA.ris], { type: 'application/x-research-info-systems' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'kenich_2020_thesis.ris';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
