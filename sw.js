/* Offline app shell. Cache-first for same-origin GETs; nothing cross-origin
 * is ever fetched or cached. Bump CACHE_VERSION on every deploy. */
// Change CACHE_PREFIX per project (projects on one github.io origin share caches).
const CACHE_PREFIX = 'princess-vanish-';
const CACHE_VERSION = `${CACHE_PREFIX}v2`;
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './src/styles.css',
  './src/app.js',
  './src/trick.js',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './img/airbnb.webp',
  './img/background.webp',
  './img/bereal.webp',
  './img/booking.webp',
  './img/calculator.webp',
  './img/camera.webp',
  './img/chatgpt.webp',
  './img/drive.webp',
  './img/duolingo.webp',
  './img/facebook.webp',
  './img/facetime.webp',
  './img/files.webp',
  './img/gmail.webp',
  './img/googlemaps.webp',
  './img/googlephotos.webp',
  './img/health.webp',
  './img/inshot.webp',
  './img/instagram.webp',
  './img/itunesstore.webp',
  './img/linkedin.webp',
  './img/mail.webp',
  './img/messages.webp',
  './img/netflix.webp',
  './img/notes.webp',
  './img/phone.webp',
  './img/pocketcasts.webp',
  './img/podcasts.webp',
  './img/reminders.webp',
  './img/revolut.webp',
  './img/safari.webp',
  './img/shazam.webp',
  './img/soundcloud.webp',
  './img/spotify.webp',
  './img/strava.webp',
  './img/telegram.webp',
  './img/threads.webp',
  './img/tiktok.webp',
  './img/uber.webp',
  './img/vsco.webp',
  './img/wallet.webp',
  './img/whatsapp.webp',
  './img/x.webp',
  './img/xbox.webp',
  './img/youtube.webp',
  './img/ytmusic.webp',
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then(cache => cache.addAll(ASSETS.map(url => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith(CACHE_PREFIX) && k !== CACHE_VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      caches.open(CACHE_VERSION).then(cache =>
        cache.match('./index.html').then(hit => hit || fetch(req)).catch(() => cache.match('./index.html'))
      )
    );
    return;
  }

  event.respondWith(
    caches.open(CACHE_VERSION).then(cache =>
      cache.match(req, { ignoreSearch: true }).then(hit => {
        if (hit) return hit;
        return fetch(req).then(res => {
          if (res && res.ok && res.type === 'basic') cache.put(req, res.clone());
          return res;
        });
      })
    )
  );
});
