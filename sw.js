// Offline support: serve the app shell from cache, refresh it in the background.
const CACHE = 'firststep-v19';
const SHELL = ['./', 'index.html', 'app.css', 'app.js', 'drills.js', 'playbooks.js', 'icons.js', 'manifest.json', 'icon.svg', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
// Drill content: precache each drill.json and poster (small). Videos are streamed, never cached.
const DRILLS = 'content/drills/';
const drillFiles = () => fetch(DRILLS + 'index.json').then(r => r.json()).then(ix => Promise.all((ix.drills || []).map(id =>
  fetch(`${DRILLS}${id}/drill.json`).then(r => r.json()).then(m => [`${DRILLS}${id}/drill.json`, ...(m.poster ? [`${DRILLS}${id}/${m.poster}`] : [])]).catch(() => []))))
  .then(l => [DRILLS + 'index.json', ...l.flat()]).catch(() => []);
// Coaches: precache each coach.json, avatar, still and intro poster. Intro clips stream like drill videos.
const COACH = 'content/coach/';
const coachFiles = () => fetch(COACH + 'index.json').then(r => r.json()).then(ix => Promise.all((ix.coaches || []).map(id =>
  fetch(`${COACH}${id}/coach.json`).then(r => r.json()).then(c => [`${COACH}${id}/coach.json`, ...[c.avatar, c.image, c.intro?.poster].filter(Boolean).map(n => `${COACH}${id}/${n}`)]).catch(() => []))))
  .then(l => [COACH + 'index.json', ...l.flat()]).catch(() => []);
// Practice library: every playbook.json and drills.json. The app cannot start without it, so a failure here fails the install.
const BOOKS = 'playbooks/';
const bookFiles = () => fetch(BOOKS + 'index.json').then(r => r.json()).then(ix => [BOOKS + 'index.json', ...ix.practices.flatMap(id => [`${BOOKS}${id}/playbook.json`, `${BOOKS}${id}/drills.json`])]);
const isVideo = req => req.headers.has('range') || /\.(mp4|webm|mov)$/i.test(new URL(req.url).pathname);
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL).then(bookFiles).then(f => c.addAll(f)).then(() => Promise.all([drillFiles(), coachFiles()])).then(([a, b]) => [...a, ...b]).then(f => Promise.all(f.map(u => c.add(u).catch(() => {})))))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || isVideo(e.request)) return;
  e.respondWith(caches.match(e.request).then(hit => {
    const net = fetch(e.request).then(r => { if (r.status === 200 && new URL(e.request.url).origin === location.origin) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; }).catch(() => hit);
    return hit || net;
  }));
});
