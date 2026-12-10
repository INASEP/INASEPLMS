import { studentData } from '../../services/data.js';
import { icon } from '../../ui/icons.js';
import { courseCard } from '../../ui/components.js';
import { emptyState } from '../../ui/toast.js';

export default async function courses({ root }) {
  const d = await studentData();
  root.innerHTML = `<div class="page-head"><h1>Mis cursos</h1><p>Retoma tus lecciones y revisa tu avance.</p></div>
    ${d.courses.length ? `<div class="grid">${d.courses.map(courseCard).join('')}</div>`
      : emptyState(icon('book', 28), 'Aún no tienes cursos inscritos', 'Cuando INASEP te inscriba, aparecerán aquí.')}`;
}
