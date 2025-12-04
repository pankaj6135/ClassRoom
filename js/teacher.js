// js/teacher.js
(function(){
  const btnCreate = document.getElementById('btnCreateClass');
  const scheduleTable = document.getElementById('scheduleTable');
  const btnOpenQr = document.getElementById('btnOpenQrPage');

  let currentRunningClass = null;
  let interval = null;
  let timer = 20;

  function renderSchedule() {
    const classes = DB.getClasses();
    const rows = classes.map(c => {
      return `<tr>
        <td>${c.name}</td>
        <td>${c.date}</td>
        <td>${c.start}</td>
        <td>${c.end}</td>
        <td>
          <button onclick="startClassQR('${c.id}')">Start QR</button>
          <button onclick="stopClassQR('${c.id}')">Stop QR</button>
        </td>
      </tr>`;
    });
    scheduleTable.innerHTML = '<tr><th>Class</th><th>Date</th><th>Start</th><th>End</th><th>Actions</th></tr>' + rows.join('');
  }

  // expose functions for inline buttons
  window.startClassQR = function(classId) {
    if(interval) clearInterval(interval);
    currentRunningClass = classId;
    generateAndSaveQr();
    timer = 20;
    interval = setInterval(()=> {
      timer--;
      if(timer <= 0) { timer = 20; generateAndSaveQr(); }
    }, 1000);
    alert('QR started for class. Open QR page to view.');
  };

  window.stopClassQR = function(classId) {
    if(interval) { clearInterval(interval); interval = null; }
    currentRunningClass = null;
    DB.setClassQr(classId, null);
    alert('QR stopped for class.');
  };

  function generateAndSaveQr() {
    if(!currentRunningClass) return;
    const classes = DB.getClasses();
    const cls = classes.find(c=> c.id === currentRunningClass);
    if(!cls) return;
    const token = 'CLS-' + currentRunningClass + '-' + Date.now();
    DB.setClassQr(currentRunningClass, token);
    // store also lastGenerated timestamp in class record (optional)
    cls.lastQrAt = new Date().toISOString();
    DB.updateClass(cls);
  }

  btnCreate && btnCreate.addEventListener('click', ()=> {
    const name = document.getElementById('className').value.trim();
    const date = document.getElementById('classDate').value;
    const start = document.getElementById('classStart').value;
    const end = document.getElementById('classEnd').value;
    if(!name || !date || !start || !end) return alert('Fill all fields');
    const cls = { id: 'class-' + Date.now(), name, date, start, end, teacherId: 'teach1' };
    DB.saveClass(cls);
    renderSchedule();
    document.getElementById('className').value = '';
  });

  btnOpenQr && btnOpenQr.addEventListener('click', ()=> {
    // open QR page and pass the running class id as query param
    const url = 'qr.html' + (currentRunningClass ? ('?classId=' + currentRunningClass) : '');
    window.open(url, '_blank');
  });

  renderSchedule();
})();
