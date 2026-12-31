/* The page itself is kept on the telephone. Raise V whenever a file of this folder changes: telephones then take the new one. */
const V = 'comptage-2', LIB = '../terrain/lib/', SHELL = ['./', 'app.js', 'store.js', 'app.css', 'manifest.webmanifest', ...['jsQR.js', 'latin-400.woff2', 'latin-600.woff2', 'arabic-400.woff2', 'arabic-600.woff2', 'icon-192.png', 'icon-180.png'].map(f => LIB + f)];
addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => skipWaiting())); });
addEventListener('activate', e => { e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('comptage-') && k !== V).map(k => caches.delete(k)))).then(() => clients.claim())); });
addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(V).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
