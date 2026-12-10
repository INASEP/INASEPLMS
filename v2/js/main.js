import { auth, db, doc, getDoc, onAuthStateChanged, signOut } from './firebase.js';
import { state } from './state.js';
import { mountShell } from './shell.js';
import { render } from './router.js';
import { renderLogin } from './views/login.js';
import { invalidate } from './services/data.js';

if (window.top !== window.self) { document.body.innerHTML = ''; throw new Error('embed bloqueado'); }

const boot = document.getElementById('boot');
const hideBoot = () => { boot.classList.add('out'); setTimeout(() => boot.remove(), 400); };
let listening = false;

onAuthStateChanged(auth, async user => {
  if (!user) {
    state.user = state.profile = null; invalidate();
    renderLogin(); hideBoot(); return;
  }
  try {
    const snap = await getDoc(doc(db, 'users', user.uid));
    if (!snap.exists() || snap.data().active === false) {
      state.flash = 'Tu cuenta aún no está habilitada. Contacta a INASEP.';
      await signOut(auth); return;
    }
    state.user = user; state.profile = { uid: user.uid, ...snap.data() };
    mountShell();
    if (!listening) { listening = true; window.addEventListener('hashchange', () => state.profile && render()); }
    await render();
  } catch (e) {
    console.error(e);
    state.flash = 'No pudimos cargar tu cuenta. Revisa tu conexión e inténtalo de nuevo.';
    await signOut(auth);
  }
  hideBoot();
});

if ('serviceWorker' in navigator) {
  addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
