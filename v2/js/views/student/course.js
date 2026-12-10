import { studentData, isPassed, courseResources } from '../../services/data.js';
import { APP } from '../../config.js';
import { esc, clean } from '../../utils.js';
import { icon } from '../../ui/icons.js';
import { progressBar, chip } from '../../ui/components.js';
import { emptyState } from '../../ui/toast.js';

const RES_ICON = { pdf: 'file', drive: 'file', video: 'play', web: 'link' };

export default async function course({ root, params, isCurrent }) {
  const d = await studentData();
  const c = d.courses.find(x => x.id === params.cid);
  if (!c) { root.innerHTML = emptyState(icon('lock', 28), 'Curso no disponible', 'No estás inscrito en este curso o no está activo.'); return; }
  const resP = courseResources(c.id).catch(() => []);

  const lessons = c.lessons.length ? `<div class="card"><ul class="list">${c.lessons.map((l, i) => {
    const done = d.viewed.has(l.id);
    return `<li><a class="row" href="#/courses/${encodeURIComponent(c.id)}/lessons/${encodeURIComponent(l.id)}">
      <span class="num ${done ? 'done' : ''}">${done ? icon('check', 16) : i + 1}</span>
      <span class="t"><b>${esc(l.title)}</b><small>${done ? 'Completada' : 'Pendiente'}</small></span><span class="go">${icon('arrow', 18)}</span></a></li>`;
  }).join('')}</ul></div>` : emptyState(icon('doc', 28), 'Este curso aún no tiene lecciones');

  const quizzes = c.quizzes.length ? `<div class="card"><ul class="list">${c.quizzes.map(q => {
    const b = d.byQuiz[q.id], ok = isPassed(q, d.byQuiz), pass = q.passPercent ?? APP.passPercent;
    const state = ok ? chip('ok', `Aprobado · ${b.best.percentage}%`) : b ? chip('bad', `Mejor nota ${b.best.percentage}%`) : chip('gray', 'Sin rendir');
    return `<li><div class="row"><span class="num">${icon('award', 16)}</span>
      <span class="t"><b>${esc(q.title)}</b><small>${q.questions?.length || 0} preguntas · aprobación ${pass}%</small></span>
      ${state}</div></li>`;
  }).join('')}</ul></div>
  <p style="margin-top:10px;font-size:13px;color:var(--muted)">La rendición de exámenes se activa en la siguiente etapa del aula.</p>` : '';

  root.innerHTML = `
    <nav class="crumbs" aria-label="Ruta"><a href="#/courses">Mis cursos</a><span>/</span><span>${esc(c.title)}</span></nav>
    <div class="page-head"><h1>${esc(c.title)}</h1></div>
    <div class="card card-pad">${progressBar(c.pct)}<p style="margin-top:10px;font-size:13px;color:var(--muted)">${c.done} de ${c.lessons.length} lecciones completadas</p></div>
    ${c.description ? `<div class="card card-pad section"><div class="prose" id="desc"></div></div>` : ''}
    <section class="section"><h2>Lecciones</h2>${lessons}</section>
    ${quizzes ? `<section class="section"><h2>Exámenes</h2>${quizzes}</section>` : ''}
    <section class="section" id="res"></section>`;
  if (c.description) root.querySelector('#desc').innerHTML = clean(c.description);

  const res = (await resP).filter(r => /^https?:\/\//.test(r.url || ''));
  if (!isCurrent() || !res.length) return;
  root.querySelector('#res').innerHTML = `<h2>Recursos</h2><div class="card"><ul class="list">${res.map(r => {
    return `<li><a class="row" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer"><span class="num">${icon(RES_ICON[r.type] || 'link', 16)}</span>
      <span class="t"><b>${esc(r.title)}</b>${r.description ? `<small>${esc(r.description)}</small>` : ''}</span><span class="go">${icon('link', 18)}</span></a></li>`;
  }).join('')}</ul></div>`;
}
