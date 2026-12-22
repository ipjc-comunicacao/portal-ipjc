// Service worker: guarda o portal para abrir rápido e funcionar sem internet.
// Estratégia "rede primeiro": sempre tenta a versão mais nova; se estiver offline, usa a cópia guardada.
const CACHE = 'ipjc-portal-v17';
const BASE = ['./', './index.html', './manifest.webmanifest', './assets/style.css', './assets/core.js', './assets/datas.js', './assets/ui.js', './assets/app.js',
  './assets/logo.svg', './assets/logo-branco.svg', './assets/simbolo.svg', './data/db-inicial.js', './icones/icone-192.png'];

self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(BASE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  if (url.hostname === 'api.github.com') return; // dados sincronizados: nunca do cache
  const mesmaOrigem = url.origin === location.origin, fontes = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!mesmaOrigem && !fontes) return;
  e.respondWith(fetch(req, mesmaOrigem ? { cache: 'no-cache' } : {}).then((r) => {
    if (r.ok) { const copia = r.clone(); caches.open(CACHE).then((c) => c.put(req, copia)); }
    return r;
  }).catch(() => caches.match(req, { ignoreSearch: url.pathname.endsWith('.json') }).then((r) => r || caches.match('./index.html'))));
});
