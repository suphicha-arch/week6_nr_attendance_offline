// NR Attendance: ลงทะเบียน Service Worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js')
      .then(reg => console.log('Service Worker ลงทะเบียนสำเร็จ!', reg))
      .catch(err => console.error('ลงทะเบียนไม่สำเร็จ', err));
  });
} else {
  console.warn('เบราว์เซอร์นี้ไม่รองรับ Service Worker');
}
