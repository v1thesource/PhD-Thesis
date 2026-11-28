/**
 * KaTeX Mathematical & Kröger-Vink Typesetting Pipeline
 */

export function renderLatex(container) {
  const target = container || document.body;
  if (!target) return;

  if (typeof window.renderMathInElement === 'function') {
    try {
      window.renderMathInElement(target, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false },
          { left: '\\[', right: '\\]', display: true },
          { left: '\\(', right: '\\)', display: false }
        ],
        ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code'],
        throwOnError: false,
        macros: {
          '\\pO': 'p_{\\text{O}_2}',
          '\\VO': 'V_{\\text{O}}^{\\bullet\\bullet}',
          '\\VZr': "V_{\\text{Zr}}''''",
          '\\Oi': "\\text{O}_i''",
          '\\Zri': '\\text{Zr}_i^{\\bullet\\bullet\\bullet\\bullet}',
          '\\TeO': '\\text{Te}_{\\text{O}}^{\\bullet\\bullet}',
          '\\XeZr': "\\text{Xe}_{\\text{Zr}}''''",
          '\\CsZr': "\\text{Cs}_{\\text{Zr}}'''",
          '\\IO': '\\text{I}_{\\text{O}}^{\\bullet}',
          '\\IZr': "\\text{I}_{\\text{Zr}}'''",
          '\\Ii': "\\text{I}_i'"
        }
      });
    } catch (err) {
      console.warn('KaTeX render error:', err);
    }
  } else {
    setTimeout(() => {
      if (typeof window.renderMathInElement === 'function') {
        renderLatex(target);
      }
    }, 150);
  }
}
