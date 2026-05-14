/* ============================================================
   NSA-CSC Engine Room System — Service Worker v3.0
   Caches all app files for full offline functionality.
   ============================================================ */

const CACHE_NAME = 'nsa-csc-ers-v3';

const CORE_FILES = [
  'login.html',
  'dashboard.html',
  'daily-log.html',
  'fuel-oil.html',
  'maintenance.html',
  'checklist.html',
  'noon-report.html',
  'arrival.html',
  'departure.html',
  'sosp-eosp.html',
  'daily-summary.html',
  'reports.html',
  'assets/style.css',
  'assets/app.js',
  'assets/bg.jpeg',
  'assets/nsa_bg.png',
  'manifest.json',
  'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.0/chart.umd.min.js'
];

/* ── Install: cache all core files ──────────────────────────── */
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      console.log('[SW] Caching core files');
      return cache.addAll(CORE_FILES);
    }).then(() => self.skipWaiting())
  );
});

/* ── Activate: remove old caches ────────────────────────────── */
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => {
            console.log('[SW] Deleting old cache:', key);
            return caches.delete(key);
          })
      )
    ).then(() => self.clients.claim())
  );
});

/* ── Fetch: serve from cache, fall back to network ──────────── */
self.addEventListener('fetch', event => {
  // Only handle GET requests
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) {
        // Return cached version immediately
        return cached;
      }

      // Not cached — try network, then cache the response
      return fetch(event.request).then(response => {
        if (!response || response.status !== 200 || response.type === 'opaque') {
          return response;
        }
        const toCache = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, toCache));
        return response;
      }).catch(() => {
        // Offline and not cached — return a friendly offline page for HTML requests
        if (event.request.headers.get('accept')?.includes('text/html')) {
          return caches.match('login.html');
        }
      });
    })
  );
});
