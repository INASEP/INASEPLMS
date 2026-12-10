import { auth, signOut } from './firebase.js';
import { state } from './state.js';
import { esc, initials } from './utils.js';
import { icon } from './ui/icons.js';

const NAV = {
  student: [['/', 'Inicio', 'home'], ['/courses', 'Mis cursos', 'book'], ['/results', 'Mis resultados', 'chart']],
  admin: [['/admin', 'Panel', 'home']]
};
const ROLE = { student: 'Alumno', admin: 'Administrador' };

export function mountShell() {
  const p = state.profile, nav = NAV[p.role] || NAV.student;
  const app = document.getElementById('app');
  app.innerHTML = `<div class="shell" id="shell">
    <aside class="side" id="side" aria-label="Navegación principal">
      <div class="brand"><img src="../logo.png" alt="" onerror="this.style.visibility='hidden'"><div><b>INASEP</b><span>Aula virtual</span></div></div>
      <nav class="nav">${nav.map(([h, l, i]) => `<a href="#${h}" data-h="${h}">${icon(i)}<span>${l}</span></a>`).join('')}</nav>
      <div class="me"><div class="avatar">${esc(initials(p.name || p.email))}</div>
        <div class="who"><b>${esc(p.name || p.email)}</b><span>${ROLE[p.role] || ''}</span></div>
        <button id="logout" aria-label="Cerrar sesión" title="Cerrar sesión">${icon('out', 18)}</button></div>
    </aside>
    <div class="scrim" id="scrim"></div>
    <div class="content">
      <header class="topbar"><button class="burger" id="burger" aria-label="Abrir menú">${icon('menu')}</button><b id="ttl">INASEP</b></header>
      <main class="main" id="main" tabindex="-1"></main>
    </div></div>`;
  const shell = document.getElementById('shell');
  const toggle = v => shell.classList.toggle('open', v);
  document.getElementById('burger').onclick = () => toggle(true);
  document.getElementById('scrim').onclick = () => toggle(false);
  document.getElementById('side').addEventListener('click', e => { if (e.target.closest('a')) toggle(false); });
  document.getElementById('logout').onclick = () => signOut(auth);
}

export const mainEl = () => document.getElementById('main');
export function setTitle(t) {
  document.title = t ? `${t} · INASEP` : 'INASEP · Aula virtual';
  const el = document.getElementById('ttl'); if (el) el.textContent = t || 'INASEP';
}
export function setActive(path) {
  document.querySelectorAll('.nav a').forEach(a => {
    const h = a.dataset.h;
    a.classList.toggle('on', h === path || (h !== '/' && h !== '/admin' && path.startsWith(h + '/')) || (h === '/admin' && path.startsWith('/admin')));
    if (a.classList.contains('on')) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
}
