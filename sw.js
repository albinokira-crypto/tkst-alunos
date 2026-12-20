const CACHE_NAME = 'tkst-alunos-v386';
const CORE_SHELL_ASSETS = [
  './',
  './manifest.json?v=386',
  './assets/css/main.css?v=386',
  './assets/css/components.css?v=386',
  './assets/vendor/fontawesome/css/all.min.css?v=386',
  './assets/vendor/fontawesome/webfonts/fa-solid-900.woff2',
  './assets/vendor/fontawesome/webfonts/fa-regular-400.woff2',
  './assets/vendor/fontawesome/webfonts/fa-brands-400.woff2',
  './assets/vendor/fontawesome/webfonts/fa-v4compatibility.woff2',
  './assets/js/data-curriculum.js?v=386',
  './assets/js/data-katas.js?v=386',
  './assets/js/data-kumite.js?v=386',
  './assets/js/data-glossary.js?v=386',
  './assets/js/data-quiz.js?v=386',
  './assets/js/shotokan-ai-engine.js?v=386',
  './assets/js/data-media.js?v=386',
  './assets/js/data-exams.js?v=386',
  './assets/js/qr-generator.js?v=386',
  './assets/js/auth.js?v=386',
  './assets/js/app.js?v=386',
  './assets/images/icon-192.png?v=386',
  './assets/images/icon-512.png?v=386',
  './assets/images/apple-touch-icon.png?v=386',
  './assets/images/logo-tkst.png',
  './assets/images/logo-tkst-emblem-transp.png',
  './assets/images/logo-header-banner.png',
  './assets/images/tigre.png'
];

function stripRedirectFlag(response) {
  if (!response || !response.redirected) return response;
  try {
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: new Headers(response.headers)
    });
  } catch (e) {
    return response;
  }
}

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.all(
        CORE_SHELL_ASSETS.map((url) =>
          fetch(url, { cache: 'reload' })
            .then((res) => (res && res.status === 200 ? cache.put(url, stripRedirectFlag(res)) : null))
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
  if (!event.data) return;
  if (event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }
  if (event.data.type === 'PREPARE_OFFLINE_CACHE') {
    const replyPort = (event.ports && event.ports[0]) || null;
    const replyClient = event.source || null;
    event.waitUntil(
      caches.open(CACHE_NAME).then(async (cache) => {
        let cachedCount = 0;
        await Promise.all(
          CORE_SHELL_ASSETS.map(async (url) => {
            try {
              const existing = await cache.match(url);
              if (existing) {
                cachedCount += 1;
                return;
              }
              const res = await fetch(url, { cache: 'reload' });
              if (res && res.status === 200) {
                await cache.put(url, stripRedirectFlag(res));
                cachedCount += 1;
              }
            } catch (e) { }
          })
        );
        const payload = {
          type: 'PREPARE_OFFLINE_CACHE_DONE',
          ok: cachedCount === CORE_SHELL_ASSETS.length,
          cachedCount,
          totalCount: CORE_SHELL_ASSETS.length
        };
        if (replyPort) {
          replyPort.postMessage(payload);
        } else if (replyClient && typeof replyClient.postMessage === 'function') {
          replyClient.postMessage(payload);
        }
      }).catch(() => {})
    );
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
      const cleanRes = stripRedirectFlag(networkResponse.clone());
      caches.open(CACHE_NAME).then((cache) => cache.put(event.request, cleanRes)).catch(() => {});
    }
    return networkResponse;
  };

  // Navegação HTML: Network-First (sem usar respostas redirecionadas 308 no cache offline)
  if (event.request.mode === 'navigate') {
    event.respondWith(
      caches.match(event.request, { ignoreSearch: true }).then((cachedPage) =>
        caches.match('./', { ignoreSearch: true }).then((cachedRoot) => {
          const rawFallback = (cachedPage && !cachedPage.redirected ? cachedPage : null) || cachedRoot || cachedPage;
          const fallback = stripRedirectFlag(rawFallback);
          if (!fallback) {
            return fetch(event.request).then(cacheSuccess);
          }
          const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
          const timer = controller ? setTimeout(() => controller.abort(), 2200) : null;
          return fetch(event.request, controller ? { signal: controller.signal } : undefined)
            .then((res) => {
              if (timer) clearTimeout(timer);
              return stripRedirectFlag(cacheSuccess(res));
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

  // Recursos estáticos versionados (?v=380), fontes e imagens locais: Cache-First (zero travamento sem sinal)
  const isCacheFirstAsset =
    /[?&]v=\d+/.test(reqUrl.search) ||
    reqUrl.pathname.includes('/assets/vendor/') ||
    reqUrl.pathname.includes('/assets/images/');
  if (isCacheFirstAsset) {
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
