// Student Attendance System - Bootstrap 5 edition
let students = JSON.parse(localStorage.getItem('students') || '[]');
let attendance = JSON.parse(localStorage.getItem('attendance') || '{}');
function saveData(){localStorage.setItem('students',JSON.stringify(students));localStorage.setItem('attendance',JSON.stringify(attendance));}
const today = new Date().toLocaleDateString('en-CA');
const todayTH = new Date().toLocaleDateString('th-TH',{weekday:'long',year:'numeric',month:'long',day:'numeric'});
document.getElementById('todayText').textContent=todayTH;
document.getElementById('dateShort').textContent=new Date().toLocaleDateString('th-TH',{day:'numeric',month:'short',year:'numeric'});
['dashboardDate','attendanceDate','reportStart','reportEnd'].forEach(id=>document.getElementById(id).value=today);

function showPage(page,button){
 document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
 const target=document.getElementById(page); if(!target)return; target.classList.add('active');
 document.querySelectorAll('[data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===page));
 const titles={dashboard:'ภาพรวมระบบ',students:'จัดการนักเรียน',attendance:'เช็กชื่อเข้าเรียน',reports:'รายงานการเข้าเรียน'};
 document.getElementById('pageTitle').textContent=titles[page]||'ระบบเช็กชื่อ';
 window.scrollTo({top:0,behavior:'smooth'});
}
function showToast(message){document.getElementById('toastMessage').textContent=message;const el=document.getElementById('appToast');if(window.bootstrap)bootstrap.Toast.getOrCreateInstance(el).show();}
function addStudent(){
 const id=document.getElementById('newStudentId').value.trim(),name=document.getElementById('newStudentName').value.trim();
 if(!id||!name){showToast('กรุณากรอกรหัสและชื่อ-นามสกุล');return;}
 if(students.some(s=>s.id===id)){showToast('รหัสนักเรียนนี้มีอยู่แล้ว');return;}
 students.push({id,name});saveData();renderAll();document.getElementById('studentForm').reset();
 bootstrap.Modal.getOrCreateInstance(document.getElementById('studentModal')).hide();showToast('เพิ่มรายชื่อนักเรียนเรียบร้อย');
}
document.getElementById('studentForm').addEventListener('submit',e=>{e.preventDefault();addStudent();});
function deleteStudent(id){
 if(!confirm('ต้องการลบนักเรียนคนนี้หรือไม่?'))return;
 students=students.filter(s=>s.id!==id);
 Object.keys(attendance).forEach(date=>{if(attendance[date])delete attendance[date][id];});
 saveData();renderAll();showToast('ลบข้อมูลนักเรียนแล้ว');
}
function renderStudents(){
 const search=document.getElementById('studentSearch').value.toLowerCase();
 const filtered=students.filter(s=>s.id.toLowerCase().includes(search)||s.name.toLowerCase().includes(search));
 document.getElementById('studentTable').innerHTML=filtered.length?filtered.map(s=>`<tr><td>${escapeHTML(s.id)}</td><td>${escapeHTML(s.name)}</td><td><button class="btn btn-sm btn-outline-danger" onclick="deleteStudent('${escapeJS(s.id)}')"><i class="bi bi-trash"></i> ลบ</button></td></tr>`).join(''):`<tr><td colspan="3" class="empty">ยังไม่มีข้อมูลนักเรียน</td></tr>`;
}
const statusOptions=[{value:'present',label:'มาเรียน'},{value:'absent',label:'ขาดเรียน'},{value:'leave',label:'ลากิจ'},{value:'late',label:'มาสาย'}];
function renderAttendance(){
 const date=document.getElementById('attendanceDate').value;if(!date)return;
 const search=document.getElementById('attendanceSearch').value.toLowerCase();
 const filtered=students.filter(s=>s.id.toLowerCase().includes(search)||s.name.toLowerCase().includes(search));
 document.getElementById('attendanceTable').innerHTML=filtered.length?filtered.map(s=>{const status=attendance[date]?.[s.id]||'';return `<tr><td>${escapeHTML(s.id)}</td><td>${escapeHTML(s.name)}</td><td><select class="form-select status" aria-label="สถานะ ${escapeHTML(s.name)}" onchange="setStatus('${escapeJS(s.id)}',this.value)"><option value="">เลือกสถานะ</option>${statusOptions.map(o=>`<option value="${o.value}" ${status===o.value?'selected':''}>${o.label}</option>`).join('')}</select></td></tr>`}).join(''):`<tr><td colspan="3" class="empty">ยังไม่มีข้อมูลนักเรียน</td></tr>`;
}
function setStatus(id,status){
 const date=document.getElementById('attendanceDate').value;if(!date)return;
 if(!attendance[date])attendance[date]={};
 if(status)attendance[date][id]=status;else delete attendance[date][id];
 saveData();renderAll();showToast('บันทึกสถานะเรียบร้อย');
}
function renderDashboard(){
 const date=document.getElementById('dashboardDate').value,records=attendance[date]||{};
 const count={present:0,absent:0,leave:0,late:0};
 students.forEach(s=>{if(count[records[s.id]]!==undefined)count[records[s.id]]++;});
 document.getElementById('totalStudents').textContent=students.length;
 document.getElementById('totalPresent').textContent=count.present;
 document.getElementById('totalAbsent').textContent=count.absent;
 document.getElementById('totalOther').textContent=count.late+count.leave;
 const colors={present:'status-present',absent:'status-absent',leave:'status-leave',late:'status-late'};
 document.getElementById('dashboardTable').innerHTML=students.length?students.map(s=>{const status=records[s.id],opt=statusOptions.find(o=>o.value===status);return `<tr><td>${escapeHTML(s.id)}</td><td>${escapeHTML(s.name)}</td><td><span class="status ${colors[status]||'bg-light text-secondary'}">${opt?opt.label:'ยังไม่เช็กชื่อ'}</span></td></tr>`}).join(''):`<tr><td colspan="3" class="empty">กรุณาเพิ่มรายชื่อนักเรียนก่อนใช้งาน</td></tr>`;
}
function generateReport(){
 const start=document.getElementById('reportStart').value,end=document.getElementById('reportEnd').value;
 if(!start||!end||start>end){showToast('กรุณาตรวจสอบช่วงวันที่');return;}
 const count={present:0,absent:0,leave:0,late:0};
 Object.keys(attendance).forEach(date=>{if(date>=start&&date<=end)Object.values(attendance[date]).forEach(status=>{if(count[status]!==undefined)count[status]++;});});
 document.getElementById('reportPresent').textContent=count.present;document.getElementById('reportAbsent').textContent=count.absent;document.getElementById('reportLeave').textContent=count.leave;document.getElementById('reportLate').textContent=count.late;
}
function exportCSV(){
 const rows=[['วันที่','รหัสนักเรียน','ชื่อ','สถานะ']];
 Object.keys(attendance).sort().forEach(date=>Object.entries(attendance[date]).forEach(([id,status])=>{const student=students.find(s=>s.id===id);if(student){const label=statusOptions.find(o=>o.value===status)?.label;rows.push([date,student.id,student.name,label]);}}));
 if(rows.length===1){showToast('ยังไม่มีข้อมูลสำหรับส่งออก');return;}
 const csv='\uFEFF'+rows.map(row=>row.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\n');
 const blob=new Blob([csv],{type:'text/csv;charset=utf-8;'}),url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='attendance-report.csv';link.click();URL.revokeObjectURL(url);
}
function backupJSON(){
 const data={app:'Student Attendance System',version:1,backupDate:new Date().toISOString(),students,attendance};
 const blob=new Blob([JSON.stringify(data,null,4)],{type:'application/json'}),url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=`attendance-backup-${today}.json`;link.click();URL.revokeObjectURL(url);showToast('สำรองข้อมูลเรียบร้อย');
}
function restoreJSON(event){
 const file=event.target.files[0];if(!file)return;const reader=new FileReader();
 reader.onload=e=>{try{const data=JSON.parse(e.target.result);
 if(data.app!=='Student Attendance System'||!Array.isArray(data.students)||!data.attendance||typeof data.attendance!=='object'||Array.isArray(data.attendance))throw new Error('รูปแบบไฟล์ไม่ถูกต้อง');
 if(!data.students.every(s=>s&&typeof s.id==='string'&&typeof s.name==='string'))throw new Error('ข้อมูลนักเรียนไม่ถูกต้อง');
 const ids=data.students.map(s=>s.id);if(new Set(ids).size!==ids.length)throw new Error('พบรหัสนักเรียนซ้ำ');
 const valid=['present','absent','leave','late'];for(const [date,records] of Object.entries(data.attendance)){if(!/^\\d{4}-\\d{2}-\\d{2}$/.test(date)||!records||typeof records!=='object'||Array.isArray(records)||Object.values(records).some(v=>!valid.includes(v)))throw new Error('ข้อมูลการเข้าเรียนไม่ถูกต้อง');}
 if(!confirm('ยืนยันกู้คืนข้อมูล? ข้อมูลปัจจุบันจะถูกแทนที่'))return;
 students=data.students;attendance=data.attendance;saveData();renderAll();showToast('กู้คืนข้อมูลสำเร็จ');
 }catch(err){alert('ไม่สามารถกู้คืนข้อมูลได้: '+err.message);}finally{event.target.value='';}};
 reader.readAsText(file);
}
function escapeHTML(v){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function escapeJS(v){return String(v).replace(/\\/g,'\\\\').replace(/'/g,"\\'");}
function renderAll(){renderStudents();renderAttendance();renderDashboard();generateReport();}
renderAll();
