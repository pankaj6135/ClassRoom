// js/student.js
(function(){
  const currentUser = JSON.parse(localStorage.getItem('qa_currentUser') || 'null');
  if(!currentUser) {
    // fallback - guest view
    document.getElementById('stuName').innerText = 'Guest';
    return;
  }
  document.getElementById('stuName').innerText = currentUser.name;
  document.getElementById('stuRoll').innerText = currentUser.roll || '-';
  document.getElementById('btnOpenScanner').addEventListener('click', ()=> window.open('scan.html','_blank'));

  const loadHistory = () => {
    const recs = DB.getAttendanceByStudent(currentUser.id);
    const rows = recs.map(r => `<tr><td>${r.date}</td><td>${r.time}</td><td>${r.className||'-'}</td><td>${r.status}</td></tr>`);
    document.getElementById('historyTable').innerHTML = '<tr><th>Date</th><th>Time</th><th>Class</th><th>Status</th></tr>' + rows.join('');
  };

  const loadPercent = () => {
    const p = DB.calcAttendancePercent(currentUser.id);
    document.getElementById('stuPercent').innerText = p + '%';
  };

  document.getElementById('btnRequestLeave').addEventListener('click', ()=> {
    const from = document.getElementById('leaveFrom').value;
    const to = document.getElementById('leaveTo').value;
    const reason = document.getElementById('leaveReason').value.trim();
    if(!from || !to || !reason) return alert('Fill all fields');
    const leave = {
      id: 'leave-' + Date.now(),
      studentId: currentUser.id,
      studentName: currentUser.name,
      from, to, reason,
      status: 'Pending',
      createdAt: new Date().toLocaleString()
    };
    DB.saveLeave(leave);
    loadMyLeaves();
    alert('Leave requested');
  });

  const loadMyLeaves = () => {
    const leaves = DB.getLeaves().filter(l => l.studentId === currentUser.id);
    const rows = leaves.map(l => `<tr><td>${l.from}</td><td>${l.to}</td><td>${l.reason}</td><td>${l.status}</td></tr>`);
    document.getElementById('myLeavesTable').innerHTML = '<tr><th>From</th><th>To</th><th>Reason</th><th>Status</th></tr>' + rows.join('');
  };

  // initial
  loadHistory();
  loadPercent();
  loadMyLeaves();
})();
