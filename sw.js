const CACHE_NAME = 'idle-clicker-cache-v0.19';
const FILES_TO_CACHE = [
  './docs/',
  './index.html',
  './manifest.json',
  './sw.js'
];

// Install - cache files
self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(FILES_TO_CACHE))
  );
});

// Activate - cleanup old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.map(k => { if(k !== CACHE_NAME) return caches.delete(k); })
    ))
  );
  self.clients.claim();
});

// Fetch - cache-first, fallback to network
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(cached => {
      if(cached) return cached;
      return fetch(event.request).then(resp => {
        // cache new GET requests (best-effort)
        if(event.request.method === 'GET' && resp && resp.status === 200 && resp.type !== 'opaque'){
          const respClone = resp.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, respClone));
        }
        return resp;
      }).catch(()=> caches.match('./')); // fallback to index
    })
  );
});
