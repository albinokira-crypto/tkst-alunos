const CACHE_NAME = 'tkst-alunos-v363';
const CORE_SHELL_ASSETS = [
  './',
  './index.html',
  './assets/css/main.css?v=363',
  './assets/css/components.css?v=363'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.all(
        CORE_SHELL_ASSETS.map((url) =>
          fetch(url, { cache: 'reload' })
            .then((res) => (res && res.status === 200 ? cache.put(url, res) : null))
            .catch(() => null)
        )
      );
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  let reqUrl;
  try {
    reqUrl = new URL(event.request.url);
  } catch (e) {
    return;
  }

  // Nunca intercepta requisições externas nem APIs/dados dinâmicos
  if (
    reqUrl.origin !== self.location.origin ||
    reqUrl.pathname.includes('/api/') ||
    reqUrl.pathname.includes('/assets/data/')
  ) {
    return;
  }

  const cacheSuccess = (networkResponse) => {
    if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
      const clone = networkResponse.clone();
      caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone)).catch(() => {});
    }
    return networkResponse;
  };

  // Navegação HTML: Network-First (com timeout só se já houver cache offline)
  if (event.request.mode === 'navigate') {
    event.respondWith(
      caches.match(event.request).then((cachedPage) =>
        caches.match('./index.html').then((cachedIndex) => {
          const fallback = cachedPage || cachedIndex;
          if (!fallback) {
            return fetch(event.request).then(cacheSuccess);
          }
          const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
          const timer = controller ? setTimeout(() => controller.abort(), 4500) : null;
          return fetch(event.request, controller ? { signal: controller.signal } : undefined)
            .then((res) => {
              if (timer) clearTimeout(timer);
              return cacheSuccess(res);
            })
            .catch(() => {
              if (timer) clearTimeout(timer);
              return fallback;
            });
        })
      )
    );
    return;
  }

  // Recursos estáticos versionados (?v=363): Cache-First sem abort por timeout (CSS/JS nunca falham no 4G)
  if (/[?&]v=\d+/.test(reqUrl.search)) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then(cacheSuccess).catch(() => caches.match(event.request));
      })
    );
    return;
  }

  // Demais arquivos locais: rede direta sem timeout curto, com fallback de cache para offline
  event.respondWith(
    fetch(event.request)
      .then(cacheSuccess)
      .catch(() => caches.match(event.request).then((cached) => cached || Response.error()))
  );
});
