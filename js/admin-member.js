function renderUserTable() {
  if (window.$ && $.fn.DataTable && $.fn.DataTable.isDataTable('#datatable-user')) {
    $('#datatable-user').DataTable().destroy();
  }

  const users = getData(DB_KEYS.USERS);
  const tbody = document.getElementById('table-user-body');

  tbody.innerHTML = users.map(u => `
    <tr>
      <td><span class="badge badge-light border">${u.id}</span></td>
      <td class="font-weight-bold">${u.nama}</td>
      <td><code>${u.username}</code></td>
      <td><span class="text-muted">${u.password}</span></td>
      <td>
        <button onclick="editUser('${u.id}')" class="btn btn-xs btn-outline-dark mr-1" title="Edit User">
          <i class="fas fa-edit"></i>
        </button>
        <button onclick="deleteUser('${u.id}')" class="btn btn-xs btn-outline-danger" title="Hapus User">
          <i class="fas fa-trash"></i>
        </button>
      </td>
    </tr>
  `).join('');

  initAdminDataTable('#datatable-user');
}

document.getElementById('form-user').addEventListener('submit', function(e) {
  e.preventDefault();
  const id = document.getElementById('user-id').value;
  const nama = document.getElementById('user-nama').value.trim();
  const username = document.getElementById('user-username').value.trim();
  const password = document.getElementById('user-password').value;

  const users = getData(DB_KEYS.USERS);
  const duplicate = users.some(u => u.username === username && u.id !== id);
  if (duplicate) {
    showAdminToast('Gagal', `Username "${username}" sudah digunakan.`, 'bg-danger');
    return;
  }

  if (id) {
    const idx = users.findIndex(u => u.id === id);
    if (idx !== -1) users[idx] = { id, nama, username, password };
    showAdminToast('Berhasil', `Data user ${nama} berhasil diperbarui.`, 'bg-success');
  } else {
    users.unshift({
      id: 'USR-' + Math.floor(100 + Math.random() * 900),
      nama,
      username,
      password
    });
    showAdminToast('Berhasil', `User baru ${nama} berhasil ditambahkan.`, 'bg-success');
  }

  saveData(DB_KEYS.USERS, users);
  resetUserForm();
  renderUserTable();
});

function editUser(id) {
  const u = getData(DB_KEYS.USERS).find(item => item.id === id);
  if (!u) return;
  document.getElementById('user-id').value = u.id;
  document.getElementById('user-nama').value = u.nama;
  document.getElementById('user-username').value = u.username;
  document.getElementById('user-password').value = u.password;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function deleteUser(id) {
  if (!confirm('Hapus akun user ini?')) return;
  saveData(DB_KEYS.USERS, getData(DB_KEYS.USERS).filter(u => u.id !== id));
  renderUserTable();
  showAdminToast('Dihapus', 'Akun user telah dihapus dari sistem.', 'bg-warning');
}

function resetUserForm() {
  document.getElementById('form-user').reset();
  document.getElementById('user-id').value = '';
}

renderUserTable();