// Service Worker v6.3 para RevolutionPOS (Protección Anti-Caídas del Hosting)
const CACHE_NAME = 'revolution-pos-v6.3';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './index.css?v=6.3',
  './app.js?v=6.3',
  './supabase.js',
  './manifest.json',
  './logo_oficial.jpg'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return Promise.allSettled(
        ASSETS_TO_CACHE.map(url =>
          fetch(url, { cache: 'no-cache' })
            .then(res => (res && res.ok ? cache.put(url, res.clone()) : null))
            .catch(() => null)
        )
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames =>
      Promise.all(
        cacheNames.map(name => (name !== CACHE_NAME ? caches.delete(name) : null))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try {
    url = new URL(req.url);
  } catch (_) {
    return;
  }

  // No interceptar Supabase ni CDNs externos
  if (url.origin !== self.location.origin) return;

  // No cachear rutas dinámicas PHP, manifiesto de versión ni APKs
  const path = url.pathname.toLowerCase();
  if (
    path.endsWith('.php') ||
    path.includes('version_pos.json') ||
    path.includes('/apk/') ||
    path.endsWith('sw.js')
  ) {
    return;
  }

  // Network-First con timeout de 4 segundos -> fallback a caché local si cPanel cae o bloquea IP
  event.respondWith(
    (async () => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);
      try {
        const networkRes = await fetch(req, { signal: controller.signal });
        clearTimeout(timeoutId);
        if (networkRes && networkRes.ok) {
          const cache = await caches.open(CACHE_NAME);
          cache.put(req, networkRes.clone()).catch(() => {});
        }
        return networkRes;
      } catch (_) {
        clearTimeout(timeoutId);
        const cached = await caches.match(req, { ignoreSearch: true });
        if (cached) return cached;
        if (req.mode === 'navigate') {
          const fallbackHtml = await caches.match('./index.html', { ignoreSearch: true });
          if (fallbackHtml) return fallbackHtml;
        }
        return Response.error();
      }
    })()
  );
});
