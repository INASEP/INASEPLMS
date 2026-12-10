const ENT = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ENT[c]);

/* Sanitiza el HTML de las lecciones (viene de un editor de texto). Solo permite iframes de video conocidos. */
const IFRAME_OK = /^https:\/\/(www\.youtube(-nocookie)?\.com\/embed\/|player\.vimeo\.com\/video\/|drive\.google\.com\/file\/d\/[^/]+\/preview)/;
let hooked = false;
export function clean(html) {
  const P = window.DOMPurify;
  if (!P) return esc(html);
  if (!hooked) {
    hooked = true;
    P.addHook('afterSanitizeAttributes', n => {
      if (n.tagName === 'A' && n.getAttribute('href')) { n.setAttribute('target', '_blank'); n.setAttribute('rel', 'noopener noreferrer'); }
      if (n.tagName === 'IFRAME' && !IFRAME_OK.test(n.getAttribute('src') || '')) n.remove();
    });
  }
  return P.sanitize(html || '', {
    ADD_TAGS: ['iframe'], ADD_ATTR: ['allowfullscreen', 'target', 'loading'],
    FORBID_TAGS: ['style', 'form', 'input', 'button', 'textarea', 'select', 'script'],
    FORBID_ATTR: ['style']
  });
}

export const fmtDate = v => {
  const d = v?.toDate ? v.toDate() : v ? new Date(v) : null;
  return d && !isNaN(d) ? d.toLocaleDateString('es-CL', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
};
export const initials = n => (String(n || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('') || '?').toUpperCase();
export const firstName = n => String(n || '').trim().split(/\s+/)[0] || '';
export const greeting = () => { const h = new Date().getHours(); return h < 6 ? 'Buenas noches' : h < 13 ? 'Buenos días' : h < 20 ? 'Buenas tardes' : 'Buenas noches'; };
export const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
