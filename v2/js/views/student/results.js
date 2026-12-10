import { studentData, isPassed } from '../../services/data.js';
import { APP } from '../../config.js';
import { esc, fmtDate } from '../../utils.js';
import { icon } from '../../ui/icons.js';
import { chip } from '../../ui/components.js';
import { emptyState } from '../../ui/toast.js';

export default async function results({ root }) {
  const d = await studentData();
  const rows = d.courses.flatMap(c => c.quizzes.map(q => ({ c, q, b: d.byQuiz[q.id] }))).filter(r => r.b);
  root.innerHTML = `<div class="page-head"><h1>Mis resultados</h1><p>Tu mejor nota y tus intentos en cada examen.</p></div>` + (rows.length
    ? `<div class="card table-wrap"><table class="t"><thead><tr><th>Examen</th><th>Curso</th><th>Mejor nota</th><th>Intentos</th><th>Último</th><th>Estado</th></tr></thead><tbody>${rows.map(({ c, q, b }) =>
      `<tr><td><b>${esc(q.title)}</b></td><td>${esc(c.title)}</td><td><b>${b.best.percentage}%</b></td><td>${b.attempts}</td><td>${fmtDate(b.last?.createdAt)}</td>
       <td>${isPassed(q, d.byQuiz) ? chip('ok', 'Aprobado') : chip('bad', `Bajo ${q.passPercent ?? APP.passPercent}%`)}</td></tr>`).join('')}</tbody></table></div>`
    : emptyState(icon('chart', 28), 'Aún no has rendido exámenes', 'Tus resultados aparecerán aquí.'));
}
