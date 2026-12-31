/* The app itself is kept on the telephone. Raise V whenever a file of this folder changes: telephones then take the new one. */
const V = 'terrain-4', SHELL = ['./', 'app.js', 'store.js', 'gps.js', 'app.css', 'opening.js', 'film.js', 'manifest.webmanifest', 'image/index.json', 'lib/leaflet.js', 'lib/leaflet.css', 'lib/jsQR.js', 'lib/latin-400.woff2', 'lib/latin-600.woff2', 'lib/arabic-400.woff2', 'lib/arabic-600.woff2', 'lib/film-color.webp', 'lib/film-time.webp', 'lib/crest.webp', 'lib/zellige.svg', 'lib/river.svg', 'lib/icon-192.png', 'lib/icon-180.png'];
addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => skipWaiting())); });
addEventListener('activate', e => { e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('terrain-') && k !== V).map(k => caches.delete(k)))).then(() => clients.claim())); });
addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(new URL('./', location).pathname)) return;
  if (/\/image\/.*webp$/.test(u.pathname)) return;   // the satellite image has its own place, looked after by the app
  e.respondWith(caches.open(V).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
