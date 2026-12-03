/* Service worker: app 100% offline após o primeiro carregamento. */
const VERSION = 'dz-v1';
const CORE = ['./', 'index.html', 'styles.css', 'app.js', 'db-seed.js', 'py-runner.js', 'py-worker.js', 'sql-worker.js', 'manifest.webmanifest',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'content/core.js'];
const VENDOR = ['vendor/sqljs/sql-wasm.js', 'vendor/sqljs/sql-wasm.wasm', 'vendor/pyodide/pyodide.mjs', 'vendor/pyodide/pyodide.asm.mjs',
  'vendor/pyodide/pyodide.asm.wasm', 'vendor/pyodide/python_stdlib.zip', 'vendor/pyodide/pyodide-lock.json'];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION);
    const idx = await (await fetch('index.html', { cache: 'no-cache' })).text();
    const content = [...idx.matchAll(/src="(content\/[^"]+)"/g)].map((m) => m[1]);
    await c.addAll([...new Set([...CORE, ...content])]);
    self.skipWaiting();
    await Promise.allSettled(VENDOR.map((u) => c.add(u)));
    const all = await self.clients.matchAll({ includeUncontrolled: true });
    all.forEach((cl) => cl.postMessage('offline-ready'));
  })());
});
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== VERSION) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', (e) => {
  const req = e.request; const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  const isVendor = url.pathname.includes('/vendor/');
  e.respondWith((async () => {
    const c = await caches.open(VERSION);
    const hit = await c.match(req, { ignoreSearch: true });
    if (isVendor && hit) return hit;
    try {
      const res = await fetch(req);
      if (res.ok) c.put(req, res.clone());
      return res;
    } catch (err) {
      if (hit) return hit;
      if (req.mode === 'navigate') return (await c.match('index.html')) || Response.error();
      return Response.error();
    }
  })());
});
