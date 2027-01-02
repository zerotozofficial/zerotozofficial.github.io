/* Zero to Z Official — minimal service worker.
   Caches ONLY the app shell (same-origin) cache-first.
   Everything else — including every outbound platform link — goes to the network untouched. */
var CACHE = 'ztz-shell-v23';
var SHELL = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/logo.png',
  '/icon-192.png',
  '/icon-512.png',
  '/icon-maskable-512.png',
  '/apple-touch-icon.png',
  '/z-yatra-still.png',
  '/signature-logo-240.png', '/audio/suprabhat-0-sunday.mp3', '/audio/suprabhat-1-monday.mp3', '/audio/suprabhat-2-tuesday.mp3', '/audio/suprabhat-3-wednesday.mp3', '/audio/suprabhat-4-thursday.mp3', '/audio/suprabhat-5-friday.mp3', '/audio/suprabhat-6-saturday.mp3'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return cache.addAll(SHELL);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        if (key !== CACHE) return caches.delete(key);
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // never touch cross-origin (platform links etc.)

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (cached) {
      if (cached) return cached;
      return fetch(req).then(function (res) {
        // Runtime-cache successful same-origin responses (e.g. navigations to "/").
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
        }
        return res;
      });
    })
  );
});
