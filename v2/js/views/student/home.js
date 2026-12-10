import { studentData, isPassed } from '../../services/data.js';
import { state } from '../../state.js';
import { esc, firstName, greeting, plural } from '../../utils.js';
import { icon } from '../../ui/icons.js';
import { courseCard } from '../../ui/components.js';
import { emptyState } from '../../ui/toast.js';

export default async function home({ root }) {
  const d = await studentData();
  const totalL = d.courses.reduce((n, c) => n + c.lessons.length, 0);
  const doneL = d.courses.reduce((n, c) => n + c.done, 0);
  const quizzes = d.courses.flatMap(c => c.quizzes);
  const passed = quizzes.filter(q => isPassed(q, d.byQuiz)).length;

  /* "Continuar": primer curso sin terminar y su próxima lección pendiente */
  const next = d.courses.find(c => c.pct < 100 && c.lessons.length);
  const nextLesson = next?.lessons.find(l => !d.viewed.has(l.id)) || next?.lessons[0];

  root.innerHTML = `
    <section class="hero">
      <h1>${greeting()}${firstName(state.profile.name) ? ', ' + esc(firstName(state.profile.name)) : ''}</h1>
      <p>${next ? `Sigues en <b>${esc(next.title)}</b>. Llevas ${next.pct}% del curso.` : d.courses.length ? 'Completaste todas tus lecciones. Revisa tus exámenes pendientes.' : 'Cuando INASEP te inscriba en un curso, aparecerá aquí.'}</p>
      ${nextLesson ? `<a class="btn gold" href="#/courses/${encodeURIComponent(next.id)}/lessons/${encodeURIComponent(nextLesson.id)}">${icon('play', 16)} Continuar: ${esc(nextLesson.title)}</a>` : ''}
    </section>
    <div class="stats">
      <div class="card stat"><div class="ico">${icon('book')}</div><div><b>${d.courses.length}</b><span>${plural(d.courses.length, 'curso activo', 'cursos activos')}</span></div></div>
      <div class="card stat"><div class="ico">${icon('check')}</div><div><b>${doneL}<small style="font-size:15px;color:var(--faint)"> / ${totalL}</small></b><span>Lecciones completadas</span></div></div>
      <div class="card stat"><div class="ico">${icon('award')}</div><div><b>${passed}<small style="font-size:15px;color:var(--faint)"> / ${quizzes.length}</small></b><span>Exámenes aprobados</span></div></div>
    </div>
    <section class="section"><h2>Mis cursos</h2>
      ${d.courses.length ? `<div class="grid">${d.courses.map(courseCard).join('')}</div>`
        : emptyState(icon('book', 28), 'Aún no tienes cursos', 'Si ya te matriculaste, pide a INASEP que revise tu inscripción.')}
    </section>`;
}
