// Opt-in offline snapshot. Only this project's own files may enter the cache.
const base = self.registration.scope;
const cacheName = 'astra-pack:' + base;
const game = 'games/mossmere/index.html';
const files = [
  'index.html', 'style.css', 'catalog.js', 'covers.js', 'app.js', 'showcase.js', 'offline.js',
  'assets/mark.svg', 'assets/aurora.webp', 'assets/town.jpg', 'assets/winter.webp',
  game, 'games/mossmere/third-party-notices.txt', 'games/mossmere/LICENSE'
];
const urls = new Set(files.map(path => new URL(path, base).href));
const gameUrl = new URL(game, base).href;
let operation = Promise.resolve();

self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

async function complete() {
  if (!await caches.has(cacheName)) return false;
  const cache = await caches.open(cacheName);
  const saved = new Set((await cache.keys()).map(key => key.url));
  return [...urls].every(url => saved.has(url));
}

async function processRequest(action) {
  if (action === 'save') {
    const cache = await caches.open(cacheName);
    // Replace all entries as one batch so a failed refresh keeps the previous snapshot.
    await cache.addAll([...urls].map(url => new Request(url, {cache: 'reload', redirect: 'error'})));
    if (!await complete()) throw new Error('Incomplete snapshot');
  } else if (action === 'remove') {
    await caches.delete(cacheName);
  }
  return complete();
}

self.addEventListener('message', event => {
  const port = event.ports[0];
  const action = event.data?.action;
  if (!port || !['save', 'remove', 'status'].includes(action) || !event.source?.url.startsWith(base)) return;
  operation = operation.then(async () => {
    try {
      const saved = await processRequest(action);
      port.postMessage({saved});
    } catch (error) {
      port.postMessage({error: error.name, saved: await complete().catch(() => false)});
    }
  });
  event.waitUntil(operation);
});

async function serve(request, key) {
  // Use the saved game even while online. Keep the smaller web interface up to date.
  const stored = () => caches.match(key, {cacheName});
  if (key === gameUrl || !self.navigator.onLine) {
    const copy = await stored();
    if (copy) return copy;
  }
  try {
    const response = await fetch(request);
    if (response.ok) return response;
    return (await stored()) || response;
  } catch (error) {
    const copy = await stored();
    if (copy) return copy;
    throw error;
  }
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(base)) return;
  const url = new URL(request.url);
  url.search = '';
  url.hash = '';
  // Both the bare directory and index.html should open the same cached page.
  // The actual navigation URL still carries the game mode and replay parameters.
  const key = url.href === base ? base + 'index.html' : url.href;
  if (urls.has(key)) event.respondWith(serve(request, key));
});
