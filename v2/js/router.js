import { state } from './state.js';
import { mainEl, setTitle, setActive } from './shell.js';
import { skeleton, emptyState } from './ui/toast.js';
import { icon } from './ui/icons.js';

/* [patrón, vista (carpeta/archivo en js/views), título] — para sumar una pantalla basta una línea aquí. */
const ROUTES = [
  ['/', 'student/home', 'Inicio'],
  ['/courses', 'student/courses', 'Mis cursos'],
  ['/courses/:cid', 'student/course', 'Curso'],
  ['/courses/:cid/lessons/:lid', 'student/lesson', 'Lección'],
  ['/results', 'student/results', 'Mis resultados'],
  ['/admin', 'admin/home', 'Panel de administración']
].map(([p, view, title]) => {
  const keys = [];
  const re = new RegExp('^' + p.replace(/:([a-z]+)/g, (_, k) => (keys.push(k), '([^/]+)')) + '/?$');
  return { re, keys, view, title };
});

export const current = () => (location.hash.replace(/^#/, '') || '/').split('?')[0];
export const go = p => { if (current() === p) render(); else location.hash = p; };

let tok = 0, cleanup = null;
export async function render() {
  const t = ++tok;
  if (typeof cleanup === 'function') { try { cleanup(); } catch {} }
  cleanup = null;
  const path = current(), admin = state.profile.role === 'admin';
  if (admin !== path.startsWith('/admin')) return go(admin ? '/admin' : '/');

  const hit = ROUTES.map(r => ({ r, m: path.match(r.re) })).find(x => x.m);
  const root = mainEl();
  if (!hit) { setTitle('No encontrado'); root.innerHTML = emptyState(icon('lock', 28), 'Página no encontrada', 'La dirección no existe o ya no está disponible.'); return; }
  const params = Object.fromEntries(hit.r.keys.map((k, i) => [k, decodeURIComponent(hit.m[i + 1])]));
  setTitle(hit.r.title); setActive(path);
  root.innerHTML = skeleton();
  try {
    const mod = await import(`./views/${hit.r.view}.js`);
    if (t !== tok) return;
    const ctx = { root, params, go, setTitle, isCurrent: () => t === tok };
    const out = await mod.default(ctx);
    if (t !== tok) return;
    cleanup = out;
  } catch (e) {
    if (t !== tok) return;
    console.error(e);
    root.innerHTML = emptyState(icon('shield', 28), 'No se pudo cargar esta pantalla',
      e?.code === 'permission-denied' ? 'Tu cuenta no tiene permiso para ver esta información.' : 'Revisa tu conexión e inténtalo nuevamente.');
  }
  if (t === tok) { window.scrollTo(0, 0); }
}
