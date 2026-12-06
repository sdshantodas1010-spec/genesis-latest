/* GEB Hub service worker — full offline-ready app + live data cache sync + Web Push */
const VERSION = 'genesis-v9-12';
const SHELL = [
  '/', '/index.html', '/manifest.webmanifest', '/data.json',
  '/style.css', '/planner.css', '/shell.css', '/brand.css',
  '/bus.css', '/covermaker.css', '/funds.css', '/dnacard.css', '/social.css', '/profile.css',
  '/shell.js', '/store.js', '/pwa.js', '/social-core.js', '/app.js', '/campus.js', '/firebase-auth.js',
  '/routine.js', '/planner.js', '/bus.js', '/board.js', '/library.js', '/teachers.js',
  '/covermaker.js', '/funds.js', '/dnacard.js', '/profile.js', '/exam.js', '/connect.js', '/admin.js',
  '/404.html', '/offline.html', '/favicon.ico',
  '/icons/icon-192.png', '/icons/icon-512.png', '/icons/maskable-512.png', '/icons/apple-touch-icon.png',
  '/img/genesis22-avatar.webp', '/img/genesis22-avatar.jpg', '/img/hero-banner.webp', '/img/batch-photo.webp',
  '/gallery/g01.webp', '/gallery/g02.webp', '/gallery/g03.webp', '/gallery/g04.webp',
  '/gallery/g05.webp', '/gallery/g06.webp', '/gallery/g07.webp', '/gallery/g08.webp',
  '/gallery/g09.webp', '/gallery/g10.webp', '/gallery/g11.webp'
];
const SHELL_CACHE = VERSION + '-shell';
const DATA_CACHE = VERSION + '-data';

async function warmAllAssets(forceReload) {
  const cache = await caches.open(SHELL_CACHE);
  let okCount = 0;
  await Promise.all(
    SHELL.map(async u => {
      try {
        const req = forceReload ? new Request(u, { cache: 'reload' }) : new Request(u);
        const res = await fetch(req);
        if (res && res.ok) {
          await cache.put(u, res.clone());
          okCount += 1;
        }
      } catch (_) {}
    })
  );
  const dCache = await caches.open(DATA_CACHE);
  for (const du of ['/api/data', '/data.json', '/api/bus/live']) {
    try {
      const res = await fetch(new Request(du, { cache: 'no-store' }));
      if (res && res.ok) await dCache.put(du, res.clone());
    } catch (_) {}
  }
  return okCount;
}

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(SHELL_CACHE)
      .then(c => Promise.all(SHELL.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => null))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => !k.startsWith(VERSION)).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', e => {
  const msg = e.data;
  if (msg === 'skip') {
    self.skipWaiting();
    return;
  }
  if (!msg || typeof msg !== 'object') return;

  if (msg.type === 'geb:cache-data' && msg.data) {
    e.waitUntil((async () => {
      try {
        const c = await caches.open(DATA_CACHE);
        const json = JSON.stringify(msg.data);
        const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'no-cache' };
        await c.put('/api/data', new Response(json, { status: 200, headers }));
        await c.put('/data.json', new Response(json, { status: 200, headers }));
      } catch (_) {}
    })());
    return;
  }

  if (msg.type === 'geb:cache-bus-notice' && msg.notice) {
    e.waitUntil((async () => {
      try {
        const c = await caches.open(DATA_CACHE);
        const json = JSON.stringify({ ok: true, notice: msg.notice, lostFound: [] });
        await c.put('/api/bus/live', new Response(json, { status: 200, headers: { 'Content-Type': 'application/json' } }));
      } catch (_) {}
    })());
    return;
  }

  if (msg.type === 'geb:warm-cache') {
    e.waitUntil((async () => {
      const count = await warmAllAssets(false);
      const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      list.forEach(cl => {
        try { cl.postMessage({ type: 'geb:cache-warmed', version: VERSION, count }); } catch (_) {}
      });
    })());
  }
});

self.addEventListener('sync', e => {
  if (e.tag === 'geb-admin-sync') {
    e.waitUntil(
      self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
        list.forEach(cl => {
          try { cl.postMessage({ type: 'geb:flush-offline-queue' }); } catch (_) {}
        });
      })
    );
  }
});

self.addEventListener('push', e => {
  let data = {
    title: 'GENESIS 22 · GEB, SUST',
    body: 'নতুন আপডেট যুক্ত হয়েছে।',
    url: '/#board',
    tag: 'geb-hub'
  };
  try {
    if (e.data) {
      const parsed = e.data.json();
      if (parsed && typeof parsed === 'object') data = Object.assign(data, parsed);
    }
  } catch (_) {
    try { if (e.data) data.body = e.data.text(); } catch (__) {}
  }
  e.waitUntil(
    self.registration.showNotification(String(data.title || 'GENESIS 22'), {
      body: String(data.body || ''),
      icon: '/icons/icon-192.png',
      badge: '/icons/icon-192.png',
      tag: String(data.tag || 'geb-hub'),
      data: { url: String(data.url || '/#board') }
    })
  );
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const rawUrl = (e.notification.data && e.notification.data.url) || '/#board';
  const safePath = String(rawUrl).startsWith('/') ? String(rawUrl) : '/#board';
  const fullUrl = new URL(safePath, self.location.origin).href;
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
      for (const client of list) {
        if (client.url.startsWith(self.location.origin) && 'focus' in client) {
          return client.focus().then(c => {
            if (c && safePath.includes('#')) {
              try { c.postMessage({ type: 'geb:navigate', hash: safePath.slice(safePath.indexOf('#')) }); } catch (_) {}
            }
            return c;
          });
        }
      }
      return self.clients.openWindow(fullUrl);
    })
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) {
    if (req.method === 'GET' && /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
      e.respondWith(staleWhileRevalidate(req, DATA_CACHE));
    }
    return;
  }
  if (url.pathname.startsWith('/api/student/') || url.pathname.startsWith('/api/admin/') || url.pathname.startsWith('/api/auth/')) return;
  if (url.pathname === '/api/data' || url.pathname === '/data.json' || url.pathname === '/api/bus/live' || url.pathname === '/api/funds') {
    return void e.respondWith(networkFirst(req, DATA_CACHE, true, false));
  }
  if (url.pathname.startsWith('/api/') || url.pathname === '/admin' || url.pathname === '/admin.html') return;
  if (url.pathname.startsWith('/uploads/')) return void e.respondWith(networkFirst(req, DATA_CACHE, false, false));
  if (req.mode === 'navigate') return void e.respondWith(navigate(req));
  if (/\.(js|css|webmanifest)$/i.test(url.pathname)) {
    return void e.respondWith(networkFirst(req, SHELL_CACHE, false, true));
  }
  e.respondWith(cacheFirstThenNetwork(req, SHELL_CACHE, true));
});

async function networkFirst(req, name, fallbackDataJson, isStaticAsset) {
  const cache = await caches.open(name);
  try {
    const res = await fetch(req);
    if (res.ok) cache.put(req, res.clone());
    return res;
  } catch (_) {
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    if (fallbackDataJson && new URL(req.url).pathname === '/api/data') {
      const dataHit = await cache.match('/data.json');
      if (dataHit) return dataHit;
    }
    if (isStaticAsset) return new Response('', { status: 504 });
    return new Response(JSON.stringify({ error: 'অফলাইন', offline: true }), { status: 503, headers: { 'Content-Type': 'application/json' } });
  }
}

async function cacheFirstThenNetwork(req, name, ignoreSearch) {
  const cache = await caches.open(name);
  const hit = await cache.match(req, ignoreSearch ? { ignoreSearch: true } : undefined);
  const netPromise = fetch(req).then(res => {
    if (res && res.ok) cache.put(req, res.clone());
    return res;
  }).catch(() => null);
  if (hit) {
    void netPromise;
    return hit;
  }
  const net = await netPromise;
  if (net) return net;
  return new Response('', { status: 504 });
}

async function staleWhileRevalidate(req, name) {
  const cache = await caches.open(name), hit = await cache.match(req);
  const net = fetch(req).then(res => { if (res.ok) cache.put(req, res.clone()); return res; }).catch(() => null);
  return hit || (await net) || new Response('', { status: 504 });
}

async function navigate(req) {
  const cache = await caches.open(SHELL_CACHE);
  try {
    const res = await fetch(req);
    if (res.ok && new URL(req.url).pathname === '/') cache.put('/', res.clone());
    return res;
  } catch (_) {
    return (
      (await cache.match('/', { ignoreSearch: true })) ||
      (await cache.match('/index.html', { ignoreSearch: true })) ||
      (await cache.match('/offline.html'))
    );
  }
}
