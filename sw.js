/* ليلى — service worker: تخزين مؤقت لكل ملفات التطبيق عشان يشتغل أوفلاين */
const CACHE = 'leila-v15';
const ASSETS = [
  './', './index.html', './manifest.webmanifest',
  './assets/css/base.css', './assets/css/components.css', './assets/css/screens.css', './assets/css/themes.css', './assets/css/lock.css',
  './assets/js/icons.js', './assets/js/store.js', './assets/js/auth.js', './assets/js/views-home.js',
  './assets/js/views-videos.js', './assets/js/views-extra.js', './assets/js/app.js', './assets/js/sync.js',
  './data/production.json',
  './assets/img/icon-192.png', './assets/img/icon-512.png',
  './assets/img/cover-hero.jpg', './assets/img/ph-hkawy.jpg', './assets/img/ph-mostakawy.jpg',
  './assets/img/thumb-roof-clay.jpg', './assets/img/thumb-bed.jpg',
  './assets/img/thumb-sleep-pics.jpg', './assets/img/thumb-mom-guest.jpg',
  './assets/img/thumb-arrive.jpg', './assets/img/thumb-gta6-tunnel.jpg',
  './assets/img/thumb-yt-cfB-Cfn9-KQ.jpg', './assets/img/thumb-yt-2tgL3AOBppI.jpg',
  './assets/img/thumb-yt-93nrn4dzXn0.jpg', './assets/img/thumb-yt-TxpWIFZY3d0.jpg',
  './assets/img/thumb-ktaf-alarm.jpg',
  './assets/img/thumb-oda2y-adeq.jpg',
  './assets/img/thumb-3add-shobak.jpg',
  './assets/img/thumb-sandoq-bareed.jpg',
  './assets/img/thumb-shaqqa-rakheesa.jpg',
  './assets/img/thumb-geary-balcona.jpg',
  './assets/img/thumb-tal3a-15.jpg',
  './assets/img/thumb-microbus-stop.jpg',
  './assets/img/thumb-night-market.jpg',
  './assets/img/thumb-hospital-records.jpg',
  './assets/fonts/cairo-arabic-400-normal.woff2', './assets/fonts/cairo-arabic-600-normal.woff2',
  './assets/fonts/cairo-arabic-700-normal.woff2', './assets/fonts/cairo-arabic-900-normal.woff2',
  './assets/fonts/cairo-latin-400-normal.woff2', './assets/fonts/cairo-latin-700-normal.woff2'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  /* صور ثمبنيل يوتيوب: تتكاش أول مرة عشان تشتغل أوفلاين */
  if (url.hostname === 'i.ytimg.com') {
    e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match(e.request))));
    return;
  }
  if (url.origin !== location.origin) return;
  /* بيانات الإنتاج: من الشبكة الأول عشان أي تحديث يظهر على طول، وكاش لو أوفلاين */
  if (url.pathname.indexOf('/data/') !== -1) {
    e.respondWith(fetch(e.request).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match(e.request)));
    return;
  }
  e.respondWith(
    caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match('./index.html')))
  );
});
