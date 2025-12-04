// js/db.js
// LocalStorage-backed "DB" and helper functions

(function(){ // encapsulate
  function ensure() {
    if(!localStorage.getItem('qa_users')) {
      const users = [
        { id: 'admin', username: 'admin', password: 'admin', role: 'admin', name: 'Administrator' },
        { id: 'teach1', username: 'teacher', password: 'teacher', role: 'teacher', name: 'Teacher A' },
        { id: 'stu101', username: 'stu101', password: 'stu101', role: 'student', name: 'Student A', roll: '101' }
      ];
      localStorage.setItem('qa_users', JSON.stringify(users));
    }
    if(!localStorage.getItem('qa_attendance')) localStorage.setItem('qa_attendance', JSON.stringify([]));
    if(!localStorage.getItem('qa_classes')) localStorage.setItem('qa_classes', JSON.stringify([]));
    if(!localStorage.getItem('qa_leaves')) localStorage.setItem('qa_leaves', JSON.stringify([]));
    if(!localStorage.getItem('qa_classqrs')) localStorage.setItem('qa_classqrs', JSON.stringify({}));
  }

  ensure();

  window.DB = {
    // users
    getUsers: () => JSON.parse(localStorage.getItem('qa_users') || '[]'),
    findUserByUsername: (username) => DB.getUsers().find(u => u.username === username),

    // attendance records
    getAttendance: () => JSON.parse(localStorage.getItem('qa_attendance') || '[]'),
    saveAttendance: (rec) => {
      const a = DB.getAttendance();
      a.push(rec);
      localStorage.setItem('qa_attendance', JSON.stringify(a));
    },

    // classes
    getClasses: () => JSON.parse(localStorage.getItem('qa_classes') || '[]'),
    saveClass: (c) => {
      const list = DB.getClasses();
      list.push(c);
      localStorage.setItem('qa_classes', JSON.stringify(list));
    },
    updateClass: (updated) => {
      const list = DB.getClasses().map(c => c.id === updated.id ? updated : c);
      localStorage.setItem('qa_classes', JSON.stringify(list));
    },

    // leaves
    getLeaves: () => JSON.parse(localStorage.getItem('qa_leaves') || '[]'),
    saveLeave: (l) => {
      const list = DB.getLeaves();
      list.push(l);
      localStorage.setItem('qa_leaves', JSON.stringify(list));
    },
    updateLeave: (updated) => {
      const list = DB.getLeaves().map(l => l.id === updated.id ? updated : l);
      localStorage.setItem('qa_leaves', JSON.stringify(list));
    },

    // class QR tokens map { classId: token }
    getClassQrs: () => JSON.parse(localStorage.getItem('qa_classqrs') || '{}'),
    setClassQr: (classId, token) => {
      const m = DB.getClassQrs();
      if(token === null) delete m[classId];
      else m[classId] = token;
      localStorage.setItem('qa_classqrs', JSON.stringify(m));
    },
    getClassQr: (classId) => DB.getClassQrs()[classId] || null,

    // helpers
    calcAttendancePercent: (studentId) => {
      const all = DB.getAttendance().filter(a => a.studentId === studentId);
      if(all.length === 0) return 0;
      const present = all.filter(a => a.status === 'Present').length;
      return Math.round((present / all.length) * 100);
    },

    getAttendanceByStudent: (studentId) => DB.getAttendance().filter(a => a.studentId === studentId),
  };

})();
