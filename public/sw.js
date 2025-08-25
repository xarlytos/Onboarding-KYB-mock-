// Service Worker for KYB Application
// Provides offline support, background sync, and intelligent caching

const CACHE_NAME = 'kyb-app-v1';
const OFFLINE_URL = '/offline.html';

// Resources to cache immediately
const STATIC_RESOURCES = [
  '/',
  '/manifest.json',
  '/logo.svg',
  OFFLINE_URL,
];

// Cache strategies
const CACHE_STRATEGIES = {
  CACHE_FIRST: 'cache-first',
  NETWORK_FIRST: 'network-first',
  STALE_WHILE_REVALIDATE: 'stale-while-revalidate',
  NETWORK_ONLY: 'network-only',
  CACHE_ONLY: 'cache-only',
};

// Route patterns and their cache strategies
const ROUTE_CACHE_MAP = [
  { pattern: /\.(js|css|woff2?|ttf|eot)$/, strategy: CACHE_STRATEGIES.CACHE_FIRST, maxAge: 30 * 24 * 60 * 60 }, // 30 days
  { pattern: /\.(png|jpg|jpeg|svg|gif|webp)$/, strategy: CACHE_STRATEGIES.CACHE_FIRST, maxAge: 7 * 24 * 60 * 60 }, // 7 days
  { pattern: /\/api\/drafts/, strategy: CACHE_STRATEGIES.NETWORK_FIRST, maxAge: 5 * 60 }, // 5 minutes
  { pattern: /\/api\/upload/, strategy: CACHE_STRATEGIES.NETWORK_ONLY }, // Never cache uploads
  { pattern: /\/api\//, strategy: CACHE_STRATEGIES.NETWORK_FIRST, maxAge: 60 }, // 1 minute
  { pattern: /.*/, strategy: CACHE_STRATEGIES.STALE_WHILE_REVALIDATE, maxAge: 24 * 60 * 60 }, // 1 day
];

// Install event - cache static resources
self.addEventListener('install', (event) => {
  console.log('Service Worker: Installing');
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Service Worker: Caching static resources');
        return cache.addAll(STATIC_RESOURCES);
      })
      .then(() => {
        console.log('Service Worker: Installed');
        return self.skipWaiting();
      })
      .catch((error) => {
        console.error('Service Worker: Installation failed', error);
      })
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('Service Worker: Activating');
  
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== CACHE_NAME) {
              console.log('Service Worker: Deleting old cache', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      })
      .then(() => {
        console.log('Service Worker: Activated');
        return self.clients.claim();
      })
  );
});

// Fetch event - handle requests with appropriate cache strategy
self.addEventListener('fetch', (event) => {
  // Skip non-GET requests
  if (event.request.method !== 'GET') {
    return;
  }

  const url = new URL(event.request.url);
  
  // Skip external requests
  if (url.origin !== location.origin) {
    return;
  }

  const strategy = getStrategy(event.request.url);
  
  switch (strategy.type) {
    case CACHE_STRATEGIES.CACHE_FIRST:
      event.respondWith(cacheFirst(event.request, strategy.maxAge));
      break;
    case CACHE_STRATEGIES.NETWORK_FIRST:
      event.respondWith(networkFirst(event.request, strategy.maxAge));
      break;
    case CACHE_STRATEGIES.STALE_WHILE_REVALIDATE:
      event.respondWith(staleWhileRevalidate(event.request, strategy.maxAge));
      break;
    case CACHE_STRATEGIES.NETWORK_ONLY:
      // Let the browser handle it
      break;
    case CACHE_STRATEGIES.CACHE_ONLY:
      event.respondWith(cacheOnly(event.request));
      break;
    default:
      event.respondWith(staleWhileRevalidate(event.request, strategy.maxAge));
  }
});

// Background sync for draft saving
self.addEventListener('sync', (event) => {
  if (event.tag === 'background-sync-draft') {
    console.log('Service Worker: Background syncing draft');
    event.waitUntil(syncDraft());
  }
});

// Push notifications
self.addEventListener('push', (event) => {
  if (event.data) {
    const data = event.data.json();
    console.log('Service Worker: Push message received', data);
    
    event.waitUntil(
      self.registration.showNotification(data.title, {
        body: data.body,
        icon: '/logo.svg',
        badge: '/logo.svg',
        data: data.data,
        tag: data.tag,
        requireInteraction: data.requireInteraction || false,
      })
    );
  }
});

// Notification click handling
self.addEventListener('notificationclick', (event) => {
  console.log('Service Worker: Notification clicked', event.notification.data);
  
  event.notification.close();
  
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientList) => {
        // If a client is already open, focus it
        for (const client of clientList) {
          if (client.url.includes(location.origin) && 'focus' in client) {
            return client.focus();
          }
        }
        
        // Otherwise, open a new window
        if (clients.openWindow) {
          const targetUrl = event.notification.data?.url || '/';
          return clients.openWindow(targetUrl);
        }
      })
  );
});

// Helper functions for cache strategies
async function cacheFirst(request, maxAge) {
  try {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);
    
    if (cached && !isExpired(cached, maxAge)) {
      return cached;
    }
    
    const response = await fetch(request);
    
    if (response.ok) {
      cache.put(request, response.clone());
    }
    
    return response;
  } catch (error) {
    console.error('Cache first strategy failed:', error);
    return caches.match(OFFLINE_URL);
  }
}

async function networkFirst(request, maxAge) {
  try {
    const response = await fetch(request);
    
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, response.clone());
    }
    
    return response;
  } catch (error) {
    console.log('Network failed, trying cache:', error);
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);
    
    if (cached && !isExpired(cached, maxAge)) {
      return cached;
    }
    
    return caches.match(OFFLINE_URL);
  }
}

async function staleWhileRevalidate(request, maxAge) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);
  
  // Start network request in background
  const networkPromise = fetch(request)
    .then((response) => {
      if (response.ok) {
        cache.put(request, response.clone());
      }
      return response;
    })
    .catch(() => null);
  
  // Return cached version if available and not expired
  if (cached && !isExpired(cached, maxAge)) {
    // Update cache in background
    networkPromise.catch(() => {});
    return cached;
  }
  
  // Otherwise wait for network
  const networkResponse = await networkPromise;
  return networkResponse || caches.match(OFFLINE_URL);
}

async function cacheOnly(request) {
  const cache = await caches.open(CACHE_NAME);
  return cache.match(request) || caches.match(OFFLINE_URL);
}

function getStrategy(url) {
  for (const route of ROUTE_CACHE_MAP) {
    if (route.pattern.test(url)) {
      return {
        type: route.strategy,
        maxAge: (route.maxAge || 0) * 1000, // Convert to milliseconds
      };
    }
  }
  
  return {
    type: CACHE_STRATEGIES.STALE_WHILE_REVALIDATE,
    maxAge: 24 * 60 * 60 * 1000, // 1 day default
  };
}

function isExpired(response, maxAge) {
  if (!maxAge) return false;
  
  const dateHeader = response.headers.get('date');
  if (!dateHeader) return false;
  
  const responseTime = new Date(dateHeader).getTime();
  const now = Date.now();
  
  return (now - responseTime) > maxAge;
}

async function syncDraft() {
  try {
    // Get draft from IndexedDB or localStorage
    const draft = await getStoredDraft();
    
    if (draft) {
      const response = await fetch('/api/drafts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(draft),
      });
      
      if (response.ok) {
        console.log('Service Worker: Draft synced successfully');
        await clearStoredDraft();
      }
    }
  } catch (error) {
    console.error('Service Worker: Draft sync failed:', error);
  }
}

async function getStoredDraft() {
  // This would typically use IndexedDB, but for simplicity we'll return null
  // In a real implementation, you'd retrieve the draft from IndexedDB
  return null;
}

async function clearStoredDraft() {
  // Clear the stored draft after successful sync
  // In a real implementation, you'd remove it from IndexedDB
}

// Message handling for communication with main thread
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  
  if (event.data && event.data.type === 'GET_CACHE_STATS') {
    getCacheStats().then((stats) => {
      event.ports[0].postMessage(stats);
    });
  }
});

async function getCacheStats() {
  try {
    const cache = await caches.open(CACHE_NAME);
    const keys = await cache.keys();
    const stats = {
      cacheSize: keys.length,
      cacheName: CACHE_NAME,
      cacheKeys: keys.map(req => req.url),
    };
    return stats;
  } catch (error) {
    return { error: error.message };
  }
}