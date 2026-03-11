const CACHE = 'absensi-musik-v2';
const ASSETS = [
  './index.html',
  './manifest.json'
];

// Install event - cache assets
self.addEventListener('install', e => {
  console.log('[SW] Installing...');
  e.waitUntil(
    caches.open(CACHE)
      .then(cache => {
        console.log('[SW] Caching assets');
        return cache.addAll(ASSETS);
      })
      .then(() => self.skipWaiting())
  );
});

// Activate event - clean old caches
self.addEventListener('activate', e => {
  console.log('[SW] Activating...');
  e.waitUntil(
    caches.keys()
      .then(keys => {
        return Promise.all(
          keys
            .filter(key => key !== CACHE)
            .map(key => {
              console.log('[SW] Deleting old cache:', key);
              return caches.delete(key);
            })
        );
      })
      .then(() => self.clients.claim())
  );
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', e => {
  // Skip non-GET requests
  if (e.request.method !== 'GET') return;

  e.respondWith(
    caches.match(e.request)
      .then(cached => {
        // Return cached version if available
        if (cached) {
          console.log('[SW] Serving from cache:', e.request.url);
          return cached;
        }

        // Otherwise fetch from network
        console.log('[SW] Fetching from network:', e.request.url);
        return fetch(e.request)
          .then(response => {
            // Cache successful responses
            if (response && response.status === 200) {
              const responseClone = response.clone();
              caches.open(CACHE).then(cache => {
                cache.put(e.request, responseClone);
              });
            }
            return response;
          })
          .catch(() => {
            // Fallback to index.html for navigation requests
            if (e.request.mode === 'navigate') {
              return caches.match('./index.html');
            }
            return new Response('Offline', {
              status: 503,
              statusText: 'Service Unavailable'
            });
          });
      })
  );
});

// Background sync for future features
self.addEventListener('sync', e => {
  console.log('[SW] Background sync:', e.tag);
  if (e.tag === 'sync-attendance') {
    e.waitUntil(syncAttendance());
  }
});

// Notification click handler
self.addEventListener('notificationclick', e => {
  console.log('[SW] Notification clicked:', e.notification.tag);
  e.notification.close();
  e.waitUntil(
    clients.openWindow('/')
  );
});

// Helper function for future sync feature
async function syncAttendance() {
  // Placeholder for future offline sync functionality
  console.log('[SW] Syncing attendance data...');
  return Promise.resolve();
}
