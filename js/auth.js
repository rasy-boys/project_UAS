function togglePass(inputId, btn) {
  const inp = document.getElementById(inputId);
  if (!inp) return;
  if (inp.type === 'password') {
    inp.type = 'text';
    btn.innerHTML = '<i data-lucide="eye-off" class="w-4 h-4"></i>';
  } else {
    inp.type = 'password';
    btn.innerHTML = '<i data-lucide="eye" class="w-4 h-4"></i>';
  }
  if (window.lucide) lucide.createIcons();
}

function fillDemoUser() {
  document.getElementById('ulogin-user').value = 'rasya';
  document.getElementById('ulogin-pass').value = 'user123';
}

function fillDemoAdmin() {
  document.getElementById('alogin-user').value = 'admin';
  document.getElementById('alogin-pass').value = 'admin123';
}

function getSafeUsers() {
  if (typeof initDB === 'function') initDB();
  let users = (typeof getData === 'function' && typeof DB_KEYS !== 'undefined')
    ? getData(DB_KEYS.USERS)
    : JSON.parse(localStorage.getItem('kn_users') || '[]');

  if (!Array.isArray(users) || users.length === 0) {
    users = [{ id: 'USR-01', nama: 'Rasya Fattah', username: 'rasya', password: 'user123' }];
    if (typeof saveData === 'function' && typeof DB_KEYS !== 'undefined') {
      saveData(DB_KEYS.USERS, users);
    } else {
      localStorage.setItem('kn_users', JSON.stringify(users));
    }
  }
  return users;
}

document.addEventListener('DOMContentLoaded', function () {
  if (window.lucide) lucide.createIcons();
  if (typeof initDB === 'function') initDB();

  // 1. Login Pelanggan (login.html)
  const formUserLogin = document.getElementById('form-user-login');
  if (formUserLogin) {
    formUserLogin.addEventListener('submit', function (e) {
      e.preventDefault();
      const u = document.getElementById('ulogin-user').value.trim();
      const p = document.getElementById('ulogin-pass').value;
      const found = getSafeUsers().find(acc => acc.username === u && acc.password === p);

      if (found) {
        const key = (typeof DB_KEYS !== 'undefined' && DB_KEYS.CURRENT_USER) ? DB_KEYS.CURRENT_USER : 'kn_current_user';
        localStorage.setItem(key, JSON.stringify(found));
        window.location.href = 'reservasi.html';
      } else {
        document.getElementById('ulogin-err').classList.remove('hidden');
      }
    });
  }

  // 2. Daftar Pelanggan Baru (register.html)
  const formUserRegister = document.getElementById('form-user-register');
  if (formUserRegister) {
    formUserRegister.addEventListener('submit', function (e) {
      e.preventDefault();
      const nama = document.getElementById('ureg-nama').value.trim();
      const username = document.getElementById('ureg-user').value.trim();
      const password = document.getElementById('ureg-pass').value;
      const errEl = document.getElementById('ureg-err');

      const users = getSafeUsers();
      if (users.some(acc => acc.username === username)) {
        if (errEl) errEl.classList.remove('hidden');
        return;
      }

      const newUser = { id: 'USR-' + Date.now(), nama, username, password };
      users.push(newUser);

      if (typeof saveData === 'function' && typeof DB_KEYS !== 'undefined') {
        saveData(DB_KEYS.USERS, users);
        localStorage.setItem(DB_KEYS.CURRENT_USER, JSON.stringify(newUser));
      } else {
        localStorage.setItem('kn_users', JSON.stringify(users));
        localStorage.setItem('kn_current_user', JSON.stringify(newUser));
      }

      window.location.href = 'reservasi.html';
    });
  }

  // 3. Login Admin (admin-login.html)
  const formAdminLogin = document.getElementById('form-admin-login');
  if (formAdminLogin) {
    formAdminLogin.addEventListener('submit', function (e) {
      e.preventDefault();
      const u = document.getElementById('alogin-user').value.trim();
      const p = document.getElementById('alogin-pass').value;

      if (u === 'admin' && p === 'admin123') {
        const adminKey = (typeof DB_KEYS !== 'undefined' && DB_KEYS.ADMIN_AUTH) ? DB_KEYS.ADMIN_AUTH : 'kn_admin_auth';
        localStorage.setItem(adminKey, 'true');
        window.location.href = 'admin-dashboard.html';
      } else {
        document.getElementById('alogin-err').classList.remove('hidden');
      }
    });
  }
});