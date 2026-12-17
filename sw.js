// NR Attendance - Service Worker
const CACHE_NAME = 'nr-attendance-cache-v2';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './app.js',
  './js/script.js',
  './css/style.css',
  './photo/Logo.png',
  './favicon-32.png',
  './icons/icon-192x192.png',
  './icons/icon-512x512.png',
  './icons/apple-touch-icon.png'
];

// INSTALL: เก็บไฟล์หลักของแอปไว้ใน Cache
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

// ACTIVATE: ลบเฉพาะ Cache รุ่นเก่าของ NR Attendance
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(names => Promise.all(
      names.filter(name => name.startsWith('nr-attendance-') && name !== CACHE_NAME)
        .map(name => caches.delete(name))
    )).then(() => self.clients.claim())
  );
});

// FETCH: Cache First; ถ้าไม่พบจึงเรียก Network และเก็บผลลัพธ์ไว้ใช้ครั้งต่อไป
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  event.respondWith((async () => {
    const cached = await caches.match(request);
    if (cached) return cached;

    try {
      const response = await fetch(request);
      // เก็บคำขอ GET ที่สำเร็จไว้ด้วย รวมถึงทรัพยากร CDN ที่เบราว์เซอร์อนุญาตให้แคช
      if (response && (response.ok || response.type === 'opaque')) {
        const cache = await caches.open(CACHE_NAME);
        cache.put(request, response.clone()).catch(() => {});
      }
      return response;
    } catch (error) {
      // เมื่อเปิดหน้าเว็บแบบ Offline ให้แสดง App Shell ที่แคชไว้
      if (request.mode === 'navigate') {
        return (await caches.match('./index.html')) || new Response(
          'ไม่สามารถเชื่อมต่อได้ กรุณาเปิดแอปออนไลน์อย่างน้อยหนึ่งครั้งก่อนใช้งานออฟไลน์',
          { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }
        );
      }
      return new Response('', { status: 503, statusText: 'Offline' });
    }
  })());
});
