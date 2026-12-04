/* RC Reviews service worker. Scope: /rc-texts/ only. Offline shell; nothing is sent anywhere.
   queue.enc.json (the encrypted daily customer list) is NEVER cached here: it always goes straight to the network. */
const CACHE = 'rc-reviews-v2';
const SHELL = [
  './', 'index.html', 'manifest.json', 'logo.png', 'icon-180.png', 'icon-192.png', 'icon-512.png',
  'fonts/HTxwL3I-JCGChYJ8VI-L6OO_au7B4873z3bWuYMBYro.woff2',
  'fonts/HTxwL3I-JCGChYJ8VI-L6OO_au7B46r2z3bWuYMBYro.woff2',
  'fonts/HTxwL3I-JCGChYJ8VI-L6OO_au7B47b1z3bWuYMBYro.woff2',
  'fonts/rP2Yp2ywxg089UriI5-g4vlH9VoD8Cmcqbu0-K6z9mXg.woff2'
];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  /* customer list: not handled by the service worker at all (no caching, no offline copy) */
  if (/queue(\.enc)?\.json$/.test(url.pathname)) return;
  /* network first so app updates show up, cache fallback when offline */
  e.respondWith(
    fetch(req).then(function (res) {
      var copy = res.clone();
      if (res.ok) caches.open(CACHE).then(function (c) { c.put(req, copy); });
      return res;
    }).catch(function () { return caches.match(req, { ignoreSearch: true }).then(function (r) { return r || caches.match('index.html'); }); })
  );
});
