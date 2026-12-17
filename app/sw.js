// エール管理 PWA シェル用 Service Worker
// キャッシュするのはこの入口ページ（シェル）だけ。HP管理（GAS）側の画面・データは一切キャッシュしない。
var CACHE = 'eeru-app-shell-v2';
var SHELL = [
  '/app/',
  '/app/manifest.webmanifest',
  '/assets/img/icon-192.png',
  '/assets/img/icon-512.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) { return c.addAll(SHELL); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        return k === CACHE ? null : caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var url = new URL(e.request.url);
  // 同一オリジン・GET・/app/ 配下（とアイコン）だけ扱う。それ以外は素通し。
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (url.pathname.indexOf('/app/') !== 0 && url.pathname.indexOf('/assets/img/icon-') !== 0) return;
  // 管理データ（媒体ダッシュボードのJSON）はキャッシュしない
  if (url.pathname === '/app/media/data.json') return;
  // ナビゲーションはネットワーク優先（最新シェル）、オフライン時はキャッシュ
  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put('/app/', copy); });
        return res;
      }).catch(function () { return caches.match('/app/'); })
    );
    return;
  }
  e.respondWith(
    caches.match(e.request).then(function (hit) { return hit || fetch(e.request); })
  );
});
