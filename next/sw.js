// Journey of Light: keeps the game on the device so it opens and plays without internet.
// The story videos stay on YouTube and are never stored here.
var V = (self.location.search.match(/v=(\d+)/) || [0, '0'])[1];
// The game (at the main address) and its preview (under next/) live side by side: each keeps its own page and scripts, and neither clears the other's.
var TAG = /\/next\//.test(self.location.pathname) ? 'next-' : 'main-';
var SHELL = 'jol-shell-' + TAG + V, ART = 'jol-art-1';
var CORE = ['./', 'index.html', 'core.js?v=' + V, 'quiz.js?v=' + V, 'voice.js?v=' + V, 'lottie.min.js?v=' + V, 'anim.js?v=' + V, 'game.js?v=' + V, 'app.js?v=' + V, 'manifest.webmanifest', 'icon2-180.png', 'icon2-192.png', 'fonts/baloo2-500.woff2', 'fonts/baloo2-700.woff2', 'fonts/baloo2-800.woff2'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(SHELL).then(function (c) { return c.addAll(CORE.map(function (u) { return new Request(u, { cache: 'reload' }); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return (k.indexOf('jol-shell-' + TAG) === 0 || /^jol-shell-\d+$/.test(k)) && k !== SHELL; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
function sameOrigin(u) { return u.origin === self.location.origin; }
function isArt(u) { return /\.(jpg|jpeg|png|mp3|webp)$/i.test(u.pathname); }
function ranged(req, res) { // Safari asks for sound in pieces; give it the piece it asks for
  var h = req.headers.get('range'); if (!h || !res || res.status !== 200) return Promise.resolve(res);
  return res.arrayBuffer().then(function (buf) {
    var m = /bytes=(\d*)-(\d*)/.exec(h) || [], size = buf.byteLength, a = m[1] === '' ? Math.max(0, size - Number(m[2] || 0)) : Number(m[1]), b = (m[1] === '' || m[2] === '' || m[2] === undefined) ? size - 1 : Math.min(size - 1, Number(m[2]));
    if (a > b || a >= size) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + size } });
    return new Response(buf.slice(a, b + 1), { status: 206, statusText: 'Partial Content', headers: { 'Content-Type': res.headers.get('Content-Type') || 'audio/mpeg', 'Content-Range': 'bytes ' + a + '-' + b + '/' + size, 'Content-Length': String(b - a + 1), 'Accept-Ranges': 'bytes' } });
  });
}
function get(url) { // the whole file; if the browser's own store gives trouble (a sound it once loaded in pieces), ask the network afresh
  return fetch(url, { credentials: 'same-origin' }).then(function (r) { if (r && r.status === 200) return r; throw new Error('status ' + (r && r.status)); }).catch(function () { return fetch(url, { credentials: 'same-origin', cache: 'reload' }); });
}
function fromNet(req, cacheName, key) { // fetch the whole file, keep a copy, answer
  return get(key || req.url).then(function (res) {
    if (res && res.status === 200) { var copy = res.clone(); caches.open(cacheName).then(function (c) { c.put(key || req.url, copy); }); }
    return res; });
}
self.addEventListener('fetch', function (e) {
  var req = e.request, u = new URL(req.url);
  if (req.method !== 'GET' || !sameOrigin(u)) return; // YouTube and everything else outside go straight to the network
  if (u.searchParams.has('fresh')) return; // the page asking which version is the newest: always from the network, never kept
  if (req.mode === 'navigate') { // the page itself: the newest one when there is internet, the saved one when there is none
    e.respondWith(new Promise(function (done) {
      var settled = false, saved = caches.match('index.html');
      var timer = setTimeout(function () { saved.then(function (r) { if (r && !settled) { settled = true; done(r); } }); }, 3500);
      fetch(req).then(function (res) { clearTimeout(timer); if (res && res.status === 200) { var copy = res.clone(); caches.open(SHELL).then(function (c) { c.put('index.html', copy); }); } if (!settled) { settled = true; done(res); } })
        .catch(function () { clearTimeout(timer); saved.then(function (r) { if (!settled) { settled = true; done(r || new Response('Journey of Light needs the internet the first time it opens.', { status: 503, headers: { 'Content-Type': 'text/plain' } })); } }); });
    }));
    return;
  }
  if (isArt(u)) { // pictures and recorded voice: saved copy first
    var key = u.origin + u.pathname;
    e.respondWith(caches.open(ART).then(function (c) { return c.match(key); }).then(function (hit) { return hit || caches.match(key); }).then(function (hit) {
      if (hit) return ranged(req, hit);
      return fromNet(req, ART, key).then(function (res) { return ranged(req, res); }); }));
    return;
  }
  // scripts and the like: the saved copy of exactly this version, else the network
  e.respondWith(caches.match(req).then(function (hit) { return hit || fromNet(req, SHELL).catch(function () { return caches.match(req, { ignoreSearch: true }); }); }));
});
// the page asks for everything to be saved for playing without internet
self.addEventListener('message', function (e) {
  if (!e.data || e.data.type !== 'save-all') return;
  var src = e.source;
  e.waitUntil(fetch('offline.json?v=' + V, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (list) {
    return caches.open(ART).then(function (c) {
      var i = 0, okN = 0, bad = 0, why = [];
      function one() { if (i >= list.length) return Promise.resolve(); var name = list[i++], url = new URL(name, self.location.href), key = url.origin + url.pathname, miss = function (r) { bad++; if (why.length < 4) why.push(name + ': ' + r); };
        return c.match(key).then(function (hit) { if (hit) { okN++; return; } return get(key).then(function (res) { if (res && res.status === 200) { okN++; return c.put(key, res); } miss('status ' + (res && res.status)); }).catch(function (e) { miss(String(e && e.message || e)); }); }).then(one); }
      return Promise.all([one(), one(), one(), one()]).then(function () { if (src) src.postMessage({ type: 'saved', ok: okN, bad: bad, total: list.length, why: why }); });
    });
  }).catch(function () { if (src) src.postMessage({ type: 'saved', ok: 0, bad: 1, total: 0 }); }));
});
