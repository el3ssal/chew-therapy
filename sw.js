const CACHE = 'chew-therapy-v1';

const FILES = [
  '/',
  '/index.html',
  '/style.css',
  '/js/audio.js',
  '/js/characters.js',
  '/js/main.js',
  '/characters-data.js',
  '/sounds-data.js'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(FILES))
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.map(k => { if (k !== CACHE) return caches.delete(k); }))
    )
  );
});

self.addEventListener('fetch', e => {
  e.respondWith(
    caches.match(e.request).then(r => r || fetch(e.request))
  );
});
