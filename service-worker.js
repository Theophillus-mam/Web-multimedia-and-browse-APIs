// Service Worker for offline support
const CACHE_NAME = 'multimedia-player-v1';
const urlsToCache = [
    '/',
    '/index.html',
    '/script.js',
    '/style.css',
    '/manifest.json',
    'https://kit.fontawesome.com/c4254e24a8.js'
];

// Install event - cache assets
self.addEventListener('install', (event) => {
    console.log('Service Worker: Installing');
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            console.log('Service Worker: Caching app shell');
            return cache.addAll(urlsToCache).catch((error) => {
                console.warn('Service Worker: Some assets could not be cached', error);
                // Continue even if some assets fail to cache
                return Promise.resolve();
            });
        })
    );
    self.skipWaiting();
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
    console.log('Service Worker: Activating');
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== CACHE_NAME) {
                        console.log('Service Worker: Deleting old cache:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
    self.clients.claim();
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
    // Skip non-GET requests
    if (event.request.method !== 'GET') {
        return;
    }

    event.respondWith(
        caches.match(event.request).then((response) => {
            // Return cached response if available
            if (response) {
                console.log('Service Worker: Serving from cache:', event.request.url);
                return response;
            }

            // Try to fetch from network
            return fetch(event.request).then((response) => {
                // Don't cache if response is not valid
                if (!response || response.status !== 200 || response.type === 'error') {
                    return response;
                }

                // Clone the response for caching
                const responseToCache = response.clone();
                caches.open(CACHE_NAME).then((cache) => {
                    cache.put(event.request, responseToCache);
                    console.log('Service Worker: Cached new asset:', event.request.url);
                });

                return response;
            }).catch((error) => {
                console.log('Service Worker: Fetch failed, using cache:', event.request.url);
                // Return cached version if network fails
                return caches.match(event.request).then((cachedResponse) => {
                    if (cachedResponse) {
                        return cachedResponse;
                    }
                    
                    // Return appropriate offline message based on request type
                    const requestUrl = new URL(event.request.url);
                    if (requestUrl.pathname.endsWith('.html')) {
                        return caches.match('/index.html');
                    }
                    
                    return new Response('Offline - content not available', {
                        status: 503,
                        statusText: 'Service Unavailable',
                        headers: new Headers({
                            'Content-Type': 'text/plain'
                        })
                    });
                });
            });
        })
    );
});
