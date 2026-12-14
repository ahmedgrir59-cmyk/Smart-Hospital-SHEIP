// SHEIP Service Worker - Offline Fallback
// This caches essential assets for emergency offline use

const CACHE_NAME = 'sheip-v1';
const ASSETS = [
  '/',
  '/manifest.json',
];

// OFFLINE FALLBACK CONCEPT:
// In production, this would cache:
// - Hospital capacity data (IndexedDB snapshot)
// - First aid guidance cards (always available offline)
// - Patient records (encrypted, cached with consent)
// - AI prediction results (cached for 24h)
//
// Strategy:
// 1. Cache-first for static assets
// 2. Network-first for live data, fallback to cached snapshot
// 3. Background sync for audit logs when back online

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => {
      // Safe fallback: service worker installs even if caching fails
      console.log('SHEIP SW: Cache skipped, offline mode available via app fallback');
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  // Skip non-GET and non-http requests
  if (event.request.method !== 'GET' || !event.request.url.startsWith('http')) return;

  event.respondWith(
    fetch(event.request).catch(async () => {
      // Network failed - serve from cache or return offline page
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(event.request);
      if (cached) return cached;

      // For API requests, return empty JSON so frontend fallback works
      if (event.request.url.includes('/api') || event.request.url.includes('localhost')) {
        return new Response(JSON.stringify({ offline: true, message: 'Demo fallback active' }), {
          headers: { 'Content-Type': 'application/json' },
        });
      }

      return cache.match('/');
    })
  );
});
