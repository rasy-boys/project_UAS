// Cek status login
if (localStorage.getItem(DB_KEYS.AUTH) !== 'true') {
  window.location.href = 'index.html';
}

function logoutAdmin() {
  localStorage.removeItem(DB_KEYS.AUTH);
  window.location.href = 'index.html';
}

function resetDemoData() {
  if (confirm('Kembalikan semua data Menu, Pesanan, dan Member ke data default?')) {
    localStorage.removeItem(DB_KEYS.MENUS);
    localStorage.removeItem(DB_KEYS.ORDERS);
    localStorage.removeItem(DB_KEYS.MEMBERS);
    initDB();
    refreshAll();
  }
}

function updateStats() {
  const menus = getData(DB_KEYS.MENUS);
  const orders = getData(DB_KEYS.ORDERS);
  const members = getData(DB_KEYS.MEMBERS);
  const totalRevenue = orders.reduce((sum, item) => sum + Number(item.total), 0);

  document.getElementById('stat-menu').textContent = menus.length;
  document.getElementById('stat-order').textContent = orders.length;
  document.getElementById('stat-revenue').textContent = formatRupiah(totalRevenue);
  document.getElementById('stat-member').textContent = members.length;
}

// ==========================================
// 1. CRUD DATA MENU
// ==========================================
function renderMenuTable() {
  const keyword = document.getElementById('search-menu').value.toLowerCase();
  const menus = getData(DB_KEYS.MENUS).filter(m =>
    m.nama.toLowerCase().includes(keyword) || m.kategori.toLowerCase().includes(keyword)
  );

  const tbody = document.getElementById('table-menu-body');
  tbody.innerHTML = menus.map(m => `
    <tr>
      <td>${m.id}</td>
      <td class="font-weight-bold">${m.nama}</td>
      <td><span class="badge badge-info">${m.kategori}</span></td>
      <td>${formatRupiah(m.harga)}</td>
      <td><span class="badge ${m.stok === 'Tersedia' ? 'badge-success' : 'badge-danger'}">${m.stok}</span></td>
      <td>
        <button onclick="editMenu('${m.id}')" class="btn btn-xs btn-warning"><i class="fas fa-edit"></i> Edit</button>
        <button onclick="deleteMenu('${m.id}')" class="btn btn-xs btn-danger"><i class="fas fa-trash"></i> Hapus</button>
      </td>
    </tr>
  `).join('') || '<tr><td colspan="6" class="text-center text-muted">Data menu tidak ditemukan.</td></tr>';

  // Perbarui dropdown menu di form pesanan admin
  const orderMenuSelect = document.getElementById('adm-order-menu');
  orderMenuSelect.innerHTML = getData(DB_KEYS.MENUS).map(m =>
    `<option value="${m.nama}" data-harga="${m.harga}">${m.nama} (${formatRupiah(m.harga)})</option>`
  ).join('');
}

document.getElementById('form-menu').addEventListener('submit', function(e) {
  e.preventDefault();
  const menus = getData(DB_KEYS.MENUS);
  const id = document.getElementById('menu-id').value;

  const payload = {
    id: id || 'MN-' + Math.floor(10 + Math.random() * 90),
    nama: document.getElementById('menu-nama').value.trim(),
    kategori: document.getElementById('menu-kategori').value,
    harga: Number(document.getElementById('menu-harga').value),
    stok: document.getElementById('menu-stok').value,
    deskripsi: document.getElementById('menu-deskripsi').value.trim(),
    gambar: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=600&q=80'
  };

  if (id) {
    const idx = menus.findIndex(m => m.id === id);
    if (idx !== -1) menus[idx] = { ...menus[idx], ...payload };
  } else {
    menus.unshift(payload);
  }

  saveData(DB_KEYS.MENUS, menus);
  resetMenuForm();
  refreshAll();
});

function editMenu(id) {
  const m = getData(DB_KEYS.MENUS).find(item => item.id === id);
  if (!m) return;
  document.getElementById('menu-id').value = m.id;
  document.getElementById('menu-nama').value = m.nama;
  document.getElementById('menu-kategori').value = m.kategori;
  document.getElementById('menu-harga').value = m.harga;
  document.getElementById('menu-stok').value = m.stok;
  document.getElementById('menu-deskripsi').value = m.deskripsi || '';
}

function deleteMenu(id) {
  if (confirm('Hapus menu ini?')) {
    const menus = getData(DB_KEYS.MENUS).filter(m => m.id !== id);
    saveData(DB_KEYS.MENUS, menus);
    refreshAll();
  }
}

function resetMenuForm() {
  document.getElementById('form-menu').reset();
  document.getElementById('menu-id').value = '';
}

// ==========================================
// 2. CRUD DATA PESANAN
// ==========================================
function renderOrderTable() {
  const keyword = document.getElementById('search-order').value.toLowerCase();
  const orders = getData(DB_KEYS.ORDERS).filter(o =>
    o.pemesan.toLowerCase().includes(keyword) ||
    o.meja.toLowerCase().includes(keyword) ||
    o.status.toLowerCase().includes(keyword)
  );

  const tbody = document.getElementById('table-order-body');
  tbody.innerHTML = orders.map(o => `
    <tr>
      <td>${o.id}</td>
      <td class="font-weight-bold">${o.pemesan}</td>
      <td>${o.meja}</td>
      <td>${o.menu}</td>
      <td>${o.jumlah}</td>
      <td>${formatRupiah(o.total)}</td>
      <td><span class="badge ${o.status === 'Selesai' ? 'badge-success' : 'badge-warning'}">${o.status}</span></td>
      <td>
        <button onclick="editOrder('${o.id}')" class="btn btn-xs btn-warning"><i class="fas fa-edit"></i> Edit</button>
        <button onclick="deleteOrder('${o.id}')" class="btn btn-xs btn-danger"><i class="fas fa-trash"></i> Hapus</button>
      </td>
    </tr>
  `).join('') || '<tr><td colspan="8" class="text-center text-muted">Data pesanan tidak ditemukan.</td></tr>';
}

document.getElementById('form-order').addEventListener('submit', function(e) {
  e.preventDefault();
  const orders = getData(DB_KEYS.ORDERS);
  const id = document.getElementById('adm-order-id').value;
  const select = document.getElementById('adm-order-menu');
  const harga = Number(select.options[select.selectedIndex].getAttribute('data-harga')) || 0;
  const jumlah = Number(document.getElementById('adm-order-jumlah').value);

  const payload = {
    id: id || 'ORD-' + Math.floor(100 + Math.random() * 900),
    pemesan: document.getElementById('adm-order-pemesan').value.trim(),
    meja: document.getElementById('adm-order-meja').value.trim(),
    menu: select.value,
    jumlah: jumlah,
    total: harga * jumlah,
    status: document.getElementById('adm-order-status').value,
    catatan: '-'
  };

  if (id) {
    const idx = orders.findIndex(o => o.id === id);
    if (idx !== -1) orders[idx] = payload;
  } else {
    orders.unshift(payload);
  }

  saveData(DB_KEYS.ORDERS, orders);
  resetOrderForm();
  refreshAll();
});

function editOrder(id) {
  const o = getData(DB_KEYS.ORDERS).find(item => item.id === id);
  if (!o) return;
  document.getElementById('adm-order-id').value = o.id;
  document.getElementById('adm-order-pemesan').value = o.pemesan;
  document.getElementById('adm-order-meja').value = o.meja;
  document.getElementById('adm-order-menu').value = o.menu;
  document.getElementById('adm-order-jumlah').value = o.jumlah;
  document.getElementById('adm-order-status').value = o.status;
}

function deleteOrder(id) {
  if (confirm('Hapus data pesanan ini?')) {
    const orders = getData(DB_KEYS.ORDERS).filter(o => o.id !== id);
    saveData(DB_KEYS.ORDERS, orders);
    refreshAll();
  }
}

function resetOrderForm() {
  document.getElementById('form-order').reset();
  document.getElementById('adm-order-id').value = '';
}

// ==========================================
// 3. CRUD DATA MEMBER
// ==========================================
function renderMemberTable() {
  const keyword = document.getElementById('search-member').value.toLowerCase();
  const members = getData(DB_KEYS.MEMBERS).filter(mb =>
    mb.nama.toLowerCase().includes(keyword) || mb.telepon.includes(keyword)
  );

  const tbody = document.getElementById('table-member-body');
  tbody.innerHTML = members.map(mb => `
    <tr>
      <td>${mb.id}</td>
      <td class="font-weight-bold">${mb.nama}</td>
      <td>${mb.telepon}</td>
      <td>${mb.poin} pts</td>
      <td><span class="badge badge-primary">${mb.level}</span></td>
      <td>
        <button onclick="editMember('${mb.id}')" class="btn btn-xs btn-warning"><i class="fas fa-edit"></i> Edit</button>
        <button onclick="deleteMember('${mb.id}')" class="btn btn-xs btn-danger"><i class="fas fa-trash"></i> Hapus</button>
      </td>
    </tr>
  `).join('') || '<tr><td colspan="6" class="text-center text-muted">Data member tidak ditemukan.</td></tr>';
}

document.getElementById('form-member').addEventListener('submit', function(e) {
  e.preventDefault();
  const members = getData(DB_KEYS.MEMBERS);
  const id = document.getElementById('member-id').value;

  const payload = {
    id: id || 'MBR-' + Math.floor(10 + Math.random() * 90),
    nama: document.getElementById('member-nama').value.trim(),
    telepon: document.getElementById('member-telepon').value.trim(),
    poin: Number(document.getElementById('member-poin').value) || 0,
    level: document.getElementById('member-level').value
  };

  if (id) {
    const idx = members.findIndex(mb => mb.id === id);
    if (idx !== -1) members[idx] = payload;
  } else {
    members.unshift(payload);
  }

  saveData(DB_KEYS.MEMBERS, members);
  resetMemberForm();
  refreshAll();
});

function editMember(id) {
  const mb = getData(DB_KEYS.MEMBERS).find(item => item.id === id);
  if (!mb) return;
  document.getElementById('member-id').value = mb.id;
  document.getElementById('member-nama').value = mb.nama;
  document.getElementById('member-telepon').value = mb.telepon;
  document.getElementById('member-poin').value = mb.poin;
  document.getElementById('member-level').value = mb.level;
}

function deleteMember(id) {
  if (confirm('Hapus data member ini?')) {
    const members = getData(DB_KEYS.MEMBERS).filter(mb => mb.id !== id);
    saveData(DB_KEYS.MEMBERS, members);
    refreshAll();
  }
}

function resetMemberForm() {
  document.getElementById('form-member').reset();
  document.getElementById('member-id').value = '';
}

function refreshAll() {
  updateStats();
  renderMenuTable();
  renderOrderTable();
  renderMemberTable();
}

refreshAll();