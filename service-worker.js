/* Service worker thay thế cho bản cũ tại github.io/tinh_luong_QD.
   Ứng dụng đã chuyển sang https://tro-ly-quan-nhan.web.app/
   Mọi lần mở ứng dụng đã cài sẽ hiện trang thông báo có nút mở link mới. */
const CACHE_NAME = 'tinh-luong-qd-thong-bao-v2';
const ASSETS = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (c) {
      return c.addAll(ASSETS.map(function (u) { return new Request(u, { cache: 'reload' }); }));
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE_NAME; }).map(function (k) { return caches.delete(k); }));
    }).then(function () {
      return self.clients.claim();
    })
  );
  /* Đang mở bản cũ -> tải lại để hiện thông báo ngay. KHÔNG đặt trong waitUntil:
     lượt tải lại phải chờ service worker kích hoạt xong, chờ lẫn nhau sẽ treo trang. */
  self.clients.matchAll({ type: 'window' }).then(function (clients) {
    clients.forEach(function (client) {
      client.navigate(client.url).catch(function () {});
    });
  });
});

self.addEventListener('fetch', function (event) {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const target = req.mode === 'navigate' ? new Request('./index.html') : req;
  event.respondWith(
    fetch(target, { cache: 'no-store' }).then(function (res) {
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(CACHE_NAME).then(function (c) { c.put(target, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(target, { ignoreSearch: true });
    })
  );
});
