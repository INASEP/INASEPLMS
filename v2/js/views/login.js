import { auth, signInWithEmailAndPassword, sendPasswordResetEmail } from '../firebase.js';
import { APP } from '../config.js';
import { state } from '../state.js';
import { esc } from '../utils.js';
import { icon } from '../ui/icons.js';

const ERR = {
  'auth/invalid-credential': 'Correo o contraseña incorrectos.',
  'auth/invalid-email': 'El correo no tiene un formato válido.',
  'auth/user-disabled': 'Esta cuenta está deshabilitada. Contacta a INASEP.',
  'auth/too-many-requests': 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.',
  'auth/network-request-failed': 'Sin conexión. Revisa tu internet.'
};
const K = 'inasep_login_fails';
const readFails = () => { try { return JSON.parse(localStorage.getItem(K)) || { n: 0, t: 0 }; } catch { return { n: 0, t: 0 }; } };
const writeFails = v => { try { localStorage.setItem(K, JSON.stringify(v)); } catch {} };
const lockLeft = () => { const f = readFails(); return f.n >= APP.loginMaxFails ? Math.max(0, f.t + APP.loginLockMs - Date.now()) : 0; };

export function renderLogin() {
  const app = document.getElementById('app');
  app.innerHTML = `<div class="auth">
    <section class="auth-brand">
      <div class="brand-logo"><img src="../logo.png" alt="" onerror="this.style.visibility='hidden'"><div><b>INASEP</b><span>Instituto Nacional de Seguridad Privada</span></div></div>
      <div>
        <h1>Tu formación en seguridad privada, <em>en un solo lugar</em>.</h1>
        <p class="lead">Estudia a tu ritmo, revisa tu avance y rinde tus evaluaciones desde cualquier dispositivo.</p>
        <ul class="perks">
          <li><i>${icon('book', 18)}</i>Lecciones y recursos siempre disponibles</li>
          <li><i>${icon('clock', 18)}</i>Evaluaciones con tiempo y registro de intentos</li>
          <li><i>${icon('award', 18)}</i>Seguimiento de tu progreso por curso</li>
        </ul>
      </div>
      <div class="auth-foot">Organismo Técnico de Capacitación · Quilpué, Chile</div>
    </section>
    <section class="auth-form-wrap">
      <form class="auth-card" id="f" novalidate>
        <div class="mini-logo"><img src="../logo.png" alt="" onerror="this.style.display='none'"><b>INASEP</b></div>
        <h2>Bienvenido</h2><p class="sub">Ingresa con la cuenta que te entregó INASEP.</p>
        <div class="alert" id="al" role="alert"></div>
        <div class="field"><label for="em">Correo electrónico</label>
          <input class="input" id="em" type="email" autocomplete="username" inputmode="email" placeholder="nombre@correo.cl" required></div>
        <div class="field"><label for="pw">Contraseña</label>
          <div class="input-wrap"><input class="input" id="pw" type="password" autocomplete="current-password" placeholder="Tu contraseña" required>
            <button class="eye" type="button" id="eye" aria-label="Mostrar contraseña">${icon('eye', 18)}</button></div></div>
        <div class="row-between"><span></span><button type="button" class="link-btn" id="forgot">¿Olvidaste tu contraseña?</button></div>
        <button class="btn-primary" id="go" type="submit">Ingresar</button>
        <p class="auth-note">¿Problemas para ingresar? Escríbenos desde www.inasep.cl</p>
      </form></section></div>`;

  const $ = id => document.getElementById(id);
  const alertBox = (m, k = 'err') => { const a = $('al'); a.className = 'alert show ' + k; a.textContent = m; };
  if (state.flash) { alertBox(state.flash, 'info'); state.flash = ''; }

  $('eye').onclick = () => {
    const show = $('pw').type === 'password';
    $('pw').type = show ? 'text' : 'password';
    $('eye').innerHTML = icon(show ? 'eyeoff' : 'eye', 18);
    $('eye').setAttribute('aria-label', show ? 'Ocultar contraseña' : 'Mostrar contraseña');
  };

  $('forgot').onclick = async () => {
    const email = $('em').value.trim();
    if (!email) { alertBox('Escribe tu correo arriba y vuelve a pulsar «¿Olvidaste tu contraseña?».', 'info'); $('em').focus(); return; }
    try { await sendPasswordResetEmail(auth, email); } catch {}
    alertBox('Si el correo está registrado, te enviamos un enlace para restablecer tu contraseña.', 'ok');
  };

  $('f').onsubmit = async e => {
    e.preventDefault();
    const left = lockLeft();
    if (left) return alertBox(`Demasiados intentos fallidos. Espera ${Math.ceil(left / 1000)} segundos.`);
    const email = $('em').value.trim(), pass = $('pw').value;
    if (!email || !pass) return alertBox('Completa tu correo y contraseña.');
    const b = $('go'); b.disabled = true; b.innerHTML = '<span class="spin"></span> Ingresando…';
    try {
      await signInWithEmailAndPassword(auth, email, pass);
      writeFails({ n: 0, t: 0 });
    } catch (err) {
      const f = readFails(); writeFails({ n: (Date.now() - f.t > APP.loginLockMs ? 0 : f.n) + 1, t: Date.now() });
      alertBox(ERR[err.code] || 'No se pudo iniciar sesión. Inténtalo nuevamente.');
      b.disabled = false; b.textContent = 'Ingresar';
    }
  };
}
