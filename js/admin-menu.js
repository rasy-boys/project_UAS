function renderMenuTable() {
  if (window.$ && $.fn.DataTable && $.fn.DataTable.isDataTable('#datatable-menu')) {
    $('#datatable-menu').DataTable().destroy();
  }

  const filterKategori = document.getElementById('filter-kategori-menu')?.value || '';
  const filterStok = document.getElementById('filter-stok-menu')?.value || '';

  const list = getData(DB_KEYS.MENUS).filter(m => {
    const matchKat = !filterKategori || m.kategori === filterKategori;
    const matchStok = !filterStok || m.stok === filterStok;
    return matchKat && matchStok;
  });

  const tbody = document.getElementById('table-menu-body');
  tbody.innerHTML = list.map(m => {
    const imgSrc = m.gambar || 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=120&q=80';
    return `
      <tr>
        <td class="text-center">
          <img src="${imgSrc}" alt="${m.nama}" class="rounded border" style="width:48px;height:48px;object-fit:cover;" />
        </td>
        <td>
          <div class="font-weight-bold">${m.nama}</div>
          <small class="text-muted">${m.deskripsi || '-'}</small>
        </td>
        <td><span class="badge badge-light border">${m.kategori}</span></td>
        <td class="font-weight-bold" style="color:#B85D3B;">${formatRupiah(m.harga)}</td>
        <td>
          <span class="badge ${m.stok === 'Tersedia' ? 'badge-success' : 'badge-danger'}">${m.stok}</span>
        </td>
        <td>
          <button onclick="editMenu('${m.id}')" class="btn btn-xs btn-outline-dark mr-1" title="Edit Menu">
            <i class="fas fa-edit"></i>
          </button>
          <button onclick="deleteMenu('${m.id}')" class="btn btn-xs btn-outline-danger" title="Hapus Menu">
            <i class="fas fa-trash"></i>
          </button>
        </td>
      </tr>
    `;
  }).join('');

  initAdminDataTable('#datatable-menu');
}

document.getElementById('form-menu').addEventListener('submit', function(e) {
  e.preventDefault();
  const id = document.getElementById('menu-id').value;
  const list = getData(DB_KEYS.MENUS);

  const payload = {
    id: id || ('MNU-' + Math.floor(100 + Math.random() * 900)),
    nama: document.getElementById('menu-nama').value.trim(),
    kategori: document.getElementById('menu-kategori').value,
    harga: Number(document.getElementById('menu-harga').value),
    stok: document.getElementById('menu-stok').value,
    gambar: document.getElementById('menu-gambar').value.trim(),
    deskripsi: document.getElementById('menu-deskripsi').value.trim()
  };

  if (id) {
    const idx = list.findIndex(m => m.id === id);
    if (idx !== -1) list[idx] = payload;
    showAdminToast('Berhasil', `Menu "${payload.nama}" berhasil diperbarui.`, 'bg-success');
  } else {
    list.unshift(payload);
    showAdminToast('Berhasil', `Menu baru "${payload.nama}" berhasil ditambahkan.`, 'bg-success');
  }

  saveData(DB_KEYS.MENUS, list);
  resetMenuForm();
  renderMenuTable();
});

function editMenu(id) {
  const m = getData(DB_KEYS.MENUS).find(item => item.id === id);
  if (!m) return;
  document.getElementById('menu-id').value = m.id;
  document.getElementById('menu-nama').value = m.nama;
  document.getElementById('menu-kategori').value = m.kategori;
  document.getElementById('menu-harga').value = m.harga;
  document.getElementById('menu-stok').value = m.stok;
  document.getElementById('menu-gambar').value = m.gambar || '';
  document.getElementById('menu-deskripsi').value = m.deskripsi || '';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function deleteMenu(id) {
  if (!confirm('Hapus menu ini?')) return;
  saveData(DB_KEYS.MENUS, getData(DB_KEYS.MENUS).filter(m => m.id !== id));
  renderMenuTable();
  showAdminToast('Dihapus', 'Data menu telah dihapus dari katalog.', 'bg-warning');
}

function resetMenuForm() {
  document.getElementById('form-menu').reset();
  document.getElementById('menu-id').value = '';
}

renderMenuTable();