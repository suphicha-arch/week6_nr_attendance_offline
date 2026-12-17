# Week 6 - NR Attendance Offline PWA

ต่อยอดจากสัปดาห์ที่ 5 เพิ่ม Service Worker สำหรับแคช App Shell และเปิดหน้าแอปเดิมได้เมื่อไม่มีอินเทอร์เน็ต

## ไฟล์ที่เพิ่ม
- `app.js` ลงทะเบียน Service Worker เมื่อหน้าเว็บโหลดเสร็จ
- `sw.js` จัดการวงจร Install, Activate และ Fetch
- `index.html` เชื่อม `app.js` เข้ากับหน้าเว็บ และแสดงโลโก้จริงจาก `photo/Logo.png`
- ไอคอนแท็บเบราว์เซอร์ `favicon-32.png` และไอคอน PWA ใน `icons/` สร้างจากโลโก้เดียวกัน

## วิธีทดสอบบนคอมพิวเตอร์
1. เปิดโฟลเดอร์นี้ใน VS Code และรัน `index.html` ด้วย Live Server (ใช้ `http://localhost:5500` หรือพอร์ตที่ Live Server กำหนด)
2. ต้องเปิดหน้าเว็บแบบออนไลน์อย่างน้อยหนึ่งครั้ง เพื่อให้ Service Worker ลงทะเบียนและดาวน์โหลดไฟล์ลง Cache
3. กด F12 > Console ตรวจข้อความ `Service Worker ลงทะเบียนสำเร็จ!`
4. ไปที่ Application > Service Workers ตรวจว่า `sw.js` เป็น Activated
5. ไปที่ Application > Cache Storage ตรวจ `nr-attendance-cache-v2` และไฟล์หลัก
6. ไปที่ Network เลือก Offline แล้ว Refresh หน้าเว็บ ควรยังเปิดหน้าแอปได้
7. ทดสอบเมนู Dashboard, นักเรียน, เช็กชื่อ และรายงาน รวมถึงเพิ่มข้อมูลตัวอย่าง

## การแคชทรัพยากรภายนอก
Bootstrap, Bootstrap Icons และ Google Fonts ยังอ้างอิง CDN เหมือนเดิม Service Worker จะพยายามเก็บทรัพยากร GET ที่โหลดสำเร็จไว้ใน Cache เมื่อเปิดออนไลน์ครั้งแรก หาก CDN ไม่อนุญาตหรือไฟล์ยังไม่เคยถูกโหลด หน้าแอปอาจแสดงผลไม่ครบเมื่อ Offline

## ข้อจำกัดสำคัญ
- Service Worker ต้องใช้ HTTPS หรือ localhost/127.0.0.1 ในการทดสอบ
- `http://192.168.x.x` ผ่าน IP วง LAN โดยทั่วไปไม่ใช่ secure context จึงไม่เหมาะกับการทดสอบ Service Worker
- ข้อมูลนักเรียนและการเช็กชื่อเก็บใน Local Storage ของเบราว์เซอร์/อุปกรณ์เดิม ไม่ได้ซิงก์ข้ามอุปกรณ์
- Offline ในเวอร์ชันนี้หมายถึงเปิดหน้าและใช้ฟังก์ชันที่ทำงานในเครื่องได้ ไม่สามารถส่งข้อมูลไปเซิร์ฟเวอร์หรือซิงก์ข้อมูลขณะไม่มีอินเทอร์เน็ต
- เมื่อแก้ไฟล์ที่แคช ให้เปลี่ยน `CACHE_NAME` เป็น `nr-attendance-cache-v3` เพื่อให้ Service Worker ติดตั้ง Cache รุ่นใหม่

## หลักฐานใบงานที่ 6
1. Console แสดงการลงทะเบียน Service Worker สำเร็จ
2. Application > Service Workers แสดง Activated and running
3. Application > Cache Storage แสดง `nr-attendance-cache-v2`
4. หน้า NR Attendance หลังตั้ง Network เป็น Offline และ Refresh แล้วยังเปิดได้
5. ภาพทดสอบบนมือถือในโหมดเครื่องบิน (ถ้าทำได้ผ่าน HTTPS)
