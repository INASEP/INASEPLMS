/* Service worker del aula v2. Sube el número de VERSION cada vez que publiques cambios. */
const VERSION = 'inasep-v2-1';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())
));

self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;      // Firebase y CDN pasan directo, nunca se cachean
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(x => { const c = x.clone(); caches.open(VERSION).then(h => h.put(r, c)); return x; })
      .catch(() => caches.match(r).then(m => m || caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.open(VERSION).then(async h => {
    const m = await h.match(r);
    const n = fetch(r).then(x => { if (x.ok) h.put(r, x.clone()); return x; }).catch(() => m);
    return m || n;
  }));
});
