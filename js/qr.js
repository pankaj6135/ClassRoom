// js/qr.js
(function(){
  const canvas = document.getElementById('qrCanvas');
  const timerEl = document.getElementById('qrTimer');
  const titleEl = document.getElementById('currentClassTitle');
  const btnStop = document.getElementById('btnStopQR');

  let classId = null;
  let interval = null;
  let counter = 20;

  function param(name) {
    return new URLSearchParams(window.location.search).get(name);
  }

  function draw(payload) {
    // use qrcode library (QRCode.toCanvas)
    QRCode.toCanvas(canvas, JSON.stringify(payload), { width: 240 });
  }

  function refresh() {
    if(!classId) return;
    const token = DB.getClassQr(classId);
    if(!token) {
      // nothing to show
      titleEl.innerText = 'Class: QR not active';
      canvas.getContext('2d').clearRect(0,0,canvas.width, canvas.height);
      return;
    }
    const classes = DB.getClasses();
    const cls = classes.find(c=> c.id === classId) || { name: 'Unknown' };
    titleEl.innerText = `Class: ${cls.name} (${cls.date} ${cls.start})`;
    const payload = { token, classId, className: cls.name };
    draw(payload);
  }

  function startLoop() {
    if(interval) clearInterval(interval);
    counter = 20;
    interval = setInterval(()=> {
      counter--;
      timerEl.innerText = counter;
      if(counter <= 0) {
        counter = 20;
        // token should be created by teacher panel; just refresh the canvas to read latest token
        refresh();
      }
    }, 1000);
  }

  classId = param('classId');
  refresh();
  startLoop();

  btnStop && btnStop.addEventListener('click', ()=> {
    if(classId) DB.setClassQr(classId, null);
    refresh();
    if(interval) { clearInterval(interval); interval = null; }
  });
})();
