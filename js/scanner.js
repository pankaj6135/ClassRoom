// js/scanner.js
(function(){
  const readerId = 'reader';
  const scanResult = document.getElementById('scanResult');
  const studentInfoEl = document.getElementById('studentInfo');

  // current student from localStorage (if opened via Student Panel we pass current user)
  const user = JSON.parse(localStorage.getItem('qa_currentUser') || 'null') || { id: 'stu101', name: 'Student A', roll: '101' };
  if(studentInfoEl) studentInfoEl.innerHTML = `<strong>${user.name}</strong> (Roll: ${user.roll})`;

  function markAttendanceFromPayload(payload) {
    // payload must be { token, classId, className }
    if(!payload || !payload.token || !payload.classId) {
      scanResult.innerText = 'Invalid QR payload';
      return;
    }
    const currentToken = DB.getClassQr(payload.classId);
    if(payload.token !== currentToken) {
      scanResult.innerText = 'QR expired or invalid';
      return;
    }
    // get geolocation (optional)
    if(!navigator.geolocation) {
      saveAttendance('Present', '0,0');
      return;
    }
    navigator.geolocation.getCurrentPosition(pos => {
      const loc = pos.coords.latitude.toFixed(6) + ',' + pos.coords.longitude.toFixed(6);
      saveAttendance(determineStatus(payload.classId), loc, payload.className);
    }, err => {
      saveAttendance('Present', '0,0', payload.className);
    });
  }

  function determineStatus(classId) {
    const cls = DB.getClasses().find(c => c.id === classId);
    if(!cls) return 'Present';
    const classStart = new Date(cls.date + 'T' + cls.start);
    const now = new Date();
    const diffMin = (now - classStart) / 60000;
    if(diffMin > 15) return 'Late';
    return 'Present';
  }

  function saveAttendance(status, location='-', className='-') {
    const rec = {
      id: 'att-' + Date.now(),
      studentId: user.id,
      studentName: user.name,
      roll: user.roll || '-',
      classId: className === '-' ? null : '',
      className,
      date: new Date().toLocaleDateString(),
      time: new Date().toLocaleTimeString(),
      status,
      location
    };
    DB.saveAttendance(rec);
    scanResult.innerHTML = `<div style="color:green">Marked: ${status} at ${rec.time}</div>`;
  }

  // start html5-qrcode scanner
  const scanner = new Html5Qrcode(readerId);
  scanner.start(
    { facingMode: "environment" },
    { fps: 10, qrbox: 300 },
    (decoded) => {
      try {
        const payload = JSON.parse(decoded);
        markAttendanceFromPayload(payload);
      } catch(e) {
        scanResult.innerText = 'Scanned data is not JSON';
      }
    },
    (err) => {
      // scanning error callback - ignore
    }
  ).catch(err => {
    scanResult.innerText = 'Camera error: ' + err;
  });

})();
