// js/admin.js
(function(){
  function renderUsers() {
    const users = DB.getUsers();
    const rows = users.map(u => `<tr><td>${u.name || u.username}</td><td>${u.username}</td><td>${u.role}</td></tr>`);
    document.getElementById('usersTable').innerHTML = '<tr><th>Name</th><th>Username</th><th>Role</th></tr>' + rows.join('');
  }

  function renderAttendance() {
    const recs = DB.getAttendance();
    const rows = recs.map(r => `<tr><td>${r.studentName}</td><td>${r.roll}</td><td>${r.className || '-'}</td><td>${r.date}</td><td>${r.time}</td><td>${r.status}</td></tr>`);
    document.getElementById('attendanceTable').innerHTML = '<tr><th>Name</th><th>Roll</th><th>Class</th><th>Date</th><th>Time</th><th>Status</th></tr>' + rows.join('');
  }

  function renderLeaves() {
    const leaves = DB.getLeaves();
    const rows = leaves.map(l => `<tr>
      <td>${l.studentName}</td>
      <td>${l.from}</td>
      <td>${l.to}</td>
      <td>${l.reason}</td>
      <td id="status-${l.id}">${l.status}</td>
      <td>
        <button onclick="approveLeave('${l.id}')">Approve</button>
        <button onclick="rejectLeave('${l.id}')">Reject</button>
      </td>
    </tr>`);
    document.getElementById('leavesTable').innerHTML = '<tr><th>Student</th><th>From</th><th>To</th><th>Reason</th><th>Status</th><th>Action</th></tr>' + rows.join('');
  }

  window.approveLeave = function(id) {
    const l = DB.getLeaves().find(x => x.id === id);
    if(!l) return;
    l.status = 'Approved';
    DB.updateLeave(l);
    // mark attendance as Leave for each date in range
    const s = new Date(l.from), e = new Date(l.to);
    for(let d = new Date(s); d <= e; d.setDate(d.getDate()+1)) {
      DB.saveAttendance({
        id: 'att-leave-' + Date.now() + Math.floor(Math.random()*1000),
        studentId: l.studentId,
        studentName: l.studentName,
        roll: '-',
        classId: null,
        className: 'Leave',
        date: d.toLocaleDateString(),
        time: '-',
        status: 'Leave',
        location: '-'
      });
    }
    renderLeaves();
    renderAttendance();
    document.getElementById('status-' + id).innerText = 'Approved';
  };

  window.rejectLeave = function(id) {
    const l = DB.getLeaves().find(x => x.id === id);
    if(!l) return;
    l.status = 'Rejected';
    DB.updateLeave(l);
    renderLeaves();
    document.getElementById('status-' + id).innerText = 'Rejected';
  };

  // initial render
  renderUsers();
  renderAttendance();
  renderLeaves();
})();
