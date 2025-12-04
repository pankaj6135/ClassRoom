// js/auth.js
document.getElementById('btnLogin').addEventListener('click', login);

function login() {
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value.trim();
  const user = DB.findUserByUsername(username);
  if(!user || user.password !== password) {
    return alert('Invalid credentials');
  }
  localStorage.setItem('qa_currentUser', JSON.stringify(user));
  if(user.role === 'admin') location.href = 'admin.html';
  else if(user.role === 'teacher') location.href = 'teacher.html';
  else location.href = 'student.html';
}
