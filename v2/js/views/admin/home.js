import { icon } from '../../ui/icons.js';
import { emptyState } from '../../ui/toast.js';

/* Etapa 3 reemplazará esta pantalla por el panel completo. */
export default async function adminHome({ root }) {
  root.innerHTML = `<div class="page-head"><h1>Panel de administración</h1></div>` +
    emptyState(icon('gear', 28), 'Panel en construcción', 'Mientras tanto, administra cursos, alumnos y exámenes desde el LMS actual.');
}
