/* Service worker do Diário de Bordo: guarda a tela no aparelho para abrir sem internet. Não guarda dados da frota. */
const VER = 'diario-v1';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(VER).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VER).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return; // chamadas ao servidor (POST) passam direto
  const url = new URL(req.url);
  if (url.hostname === 'script.google.com' || url.hostname.endsWith('googleusercontent.com')) return;
  if (req.mode === 'navigate') { // tela: tenta a internet (pega versão nova) e cai para o aparelho
    e.respondWith(fetch('./index.html?t=' + Date.now(), { cache: 'no-store' }).then((r) => { const cp = r.clone(); caches.open(VER).then((c) => c.put('./index.html', cp)); return r; }).catch(() => caches.match('./index.html').then((r) => r || caches.match('./'))));
    return;
  }
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((r) => { if (r && r.ok && (url.origin === location.origin || /fonts\.(gstatic|googleapis)\.com$/.test(url.hostname))) { const cp = r.clone(); caches.open(VER).then((c) => c.put(req, cp)); } return r; })));
});
