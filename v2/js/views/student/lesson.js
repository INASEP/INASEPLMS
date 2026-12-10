import { studentData, markViewed } from '../../services/data.js';
import { esc, clean } from '../../utils.js';
import { icon } from '../../ui/icons.js';
import { emptyState, toast } from '../../ui/toast.js';

export default async function lesson({ root, params, go }) {
  const d = await studentData();
  const c = d.courses.find(x => x.id === params.cid);
  const i = c ? c.lessons.findIndex(l => l.id === params.lid) : -1;
  if (i < 0) { root.innerHTML = emptyState(icon('lock', 28), 'Lección no disponible', 'No estás inscrito en este curso o la lección fue retirada.'); return; }
  const l = c.lessons[i], prev = c.lessons[i - 1], next = c.lessons[i + 1], base = `#/courses/${encodeURIComponent(c.id)}`;
  const done = () => d.viewed.has(l.id);

  root.innerHTML = `
    <div class="lesson-bar" aria-hidden="true"><i style="width:${Math.round((i + 1) / c.lessons.length * 100)}%"></i></div>
    <div class="lesson-wrap">
      <nav class="crumbs" aria-label="Ruta"><a href="#/courses">Mis cursos</a><span>/</span><a href="${base}">${esc(c.title)}</a><span>/</span><span>Lección ${i + 1} de ${c.lessons.length}</span></nav>
      <div class="page-head"><h1>${esc(l.title)}</h1></div>
      <article class="prose" id="body"></article>
      <div class="pager">
        ${prev ? `<a class="btn ghost" href="${base}/lessons/${encodeURIComponent(prev.id)}">${icon('back', 16)} Anterior</a>` : `<a class="btn ghost" href="${base}">${icon('back', 16)} Al curso</a>`}
        <button class="btn gold" id="next" type="button">${next ? 'Completar y continuar' : 'Completar lección'} ${icon(next ? 'arrow' : 'check', 16)}</button>
      </div></div>`;
  root.querySelector('#body').innerHTML = clean(l.content) || '<p style="color:var(--muted)">Esta lección no tiene contenido todavía.</p>';
  if (done()) root.querySelector('#next').innerHTML = `${next ? 'Siguiente' : 'Volver al curso'} ${icon('arrow', 16)}`;

  root.querySelector('#next').onclick = async e => {
    const b = e.currentTarget; b.disabled = true;
    try { await markViewed(c.id, l.id); }
    catch (err) { if (err.code !== 'permission-denied') { b.disabled = false; return toast('No se pudo guardar tu avance. Inténtalo de nuevo.', 'err'); } }
    if (next) go(`/courses/${encodeURIComponent(c.id)}/lessons/${encodeURIComponent(next.id)}`);
    else { toast('¡Terminaste las lecciones de este curso!', 'ok'); go(`/courses/${encodeURIComponent(c.id)}`); }
  };
}
