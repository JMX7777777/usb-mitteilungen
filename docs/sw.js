// Hält U.M auf dem Gerät bereit, damit es ohne Internet läuft
const FACH = 'um-ba5028214e4a', DATEIEN = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png', 'icon-rund.png', 'icon-apfel.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(FACH).then(c => c.addAll(DATEIEN.map(d => new Request(d, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(n => Promise.all(n.filter(x => x.startsWith('um-') && x !== FACH).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method === 'GET') e.respondWith(caches.open(FACH).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r ?? fetch(e.request)));
});
