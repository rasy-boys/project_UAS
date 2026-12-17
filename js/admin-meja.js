function renderRsvTable() {
  if (window.$ && $.fn.DataTable && $.fn.DataTable.isDataTable('#datatable-rsv')) {
    $('#datatable-rsv').DataTable().destroy();
  }

  const filterStatus = document.getElementById('filter-status-rsv')?.value || '';
  const list = getData(DB_KEYS.RESERVATIONS).filter(r =>
    !filterStatus || r.status === filterStatus
  );

  const tbody = document.getElementById('table-rsv-body');
  tbody.innerHTML = list.map(r => {
    let badge = 'badge-warning';
    let statusText = r.status;
    if (r.status === 'Disetujui') {
      badge = 'badge-success';
      statusText = 'Disetujui (Terpakai)';
    } else if (r.status === 'Selesai') {
      badge = 'badge-secondary';
      statusText = 'Selesai (Meja Kosong)';
    } else if (r.status === 'Ditolak') {
      badge = 'badge-danger';
    }

    let actionButtons = '';
    if (r.status === 'Menunggu ACC') {
      actionButtons = `
        <button onclick="setRsvStatus('${r.id}', 'Disetujui')" class="btn btn-xs btn-success mr-1" title="ACC Meja">
          <i class="fas fa-check"></i> ACC
        </button>
        <button onclick="setRsvStatus('${r.id}', 'Ditolak')" class="btn btn-xs btn-outline-secondary mr-1" title="Tolak">
          <i class="fas fa-times"></i>
        </button>
      `;
    } else if (r.status === 'Disetujui') {
      actionButtons = `
        <button onclick="setRsvStatus('${r.id}', 'Selesai')" class="btn btn-xs btn-copper mr-1" title="Pelanggan pulang, kembalikan meja jadi tersedia">
          <i class="fas fa-door-open"></i> Pulang / Tersedia Lagi
        </button>
      `;
    } else {
      actionButtons = `
        <button onclick="setRsvStatus('${r.id}', 'Disetujui')" class="btn btn-xs btn-outline-success mr-1" title="Aktifkan Kembali">
          <i class="fas fa-redo"></i>
        </button>
      `;
    }

    return `
      <tr>
        <td><span class="badge badge-light border">${r.id}</span></td>
        <td class="font-weight-bold">${r.pemesan}</td>
        <td>${r.meja}</td>
        <td><small>${r.waktu}</small></td>
        <td><span class="badge ${badge}">${statusText}</span></td>
        <td>
          ${actionButtons}
          <button onclick="editRsv('${r.id}')" class="btn btn-xs btn-outline-dark mr-1" title="Edit"><i class="fas fa-edit"></i></button>
          <button onclick="deleteRsv('${r.id}')" class="btn btn-xs btn-outline-danger" title="Hapus"><i class="fas fa-trash"></i></button>
        </td>
      </tr>
    `;
  }).join('');

  initAdminDataTable('#datatable-rsv');
  if (typeof updateSidebarBadges === 'function') updateSidebarBadges();
}

function setRsvStatus(id, status) {
  const list = getData(DB_KEYS.RESERVATIONS);
  const idx = list.findIndex(r => r.id === id);
  if (idx !== -1) {
    list[idx].status = status;
    saveData(DB_KEYS.RESERVATIONS, list);
    renderRsvTable();

    if (typeof showAdminToast === 'function') {
      if (status === 'Selesai') {
        showAdminToast('Meja Tersedia Lagi', `${list[idx].meja} kini kosong dan bisa dipesan pelanggan lain.`, 'bg-info');
      } else if (status === 'Disetujui') {
        showAdminToast('Meja Di-ACC', `Reservasi ${id} disetujui dan meja terkunci terpakai.`, 'bg-success');
      } else {
        showAdminToast('Status Diperbarui', `Reservasi ${id} diubah menjadi ${status}.`, 'bg-warning');
      }
    }
  }
}

document.getElementById('form-rsv').addEventListener('submit', function(e) {
  e.preventDefault();
  const id = document.getElementById('adm-rsv-id').value;
  const list = getData(DB_KEYS.RESERVATIONS);

  const payload = {
    id: id || ('RSV-' + Math.floor(10 + Math.random() * 90)),
    pemesan: document.getElementById('adm-rsv-pemesan').value.trim(),
    meja: document.getElementById('adm-rsv-meja').value,
    waktu: document.getElementById('adm-rsv-waktu').value.trim(),
    status: document.getElementById('adm-rsv-status').value
  };

  if (id) {
    const idx = list.findIndex(r => r.id === id);
    if (idx !== -1) list[idx] = { ...list[idx], ...payload };
  } else {
    list.unshift(payload);
  }

  saveData(DB_KEYS.RESERVATIONS, list);
  resetRsvForm();
  renderRsvTable();
  showAdminToast('Berhasil', 'Data reservasi meja berhasil disimpan.', 'bg-success');
});

function editRsv(id) {
  const r = getData(DB_KEYS.RESERVATIONS).find(item => item.id === id);
  if (!r) return;
  document.getElementById('adm-rsv-id').value = r.id;
  document.getElementById('adm-rsv-pemesan').value = r.pemesan;
  document.getElementById('adm-rsv-meja').value = r.meja;
  document.getElementById('adm-rsv-waktu').value = r.waktu;
  document.getElementById('adm-rsv-status').value = r.status;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function deleteRsv(id) {
  if (!confirm('Hapus data reservasi ini?')) return;
  saveData(DB_KEYS.RESERVATIONS, getData(DB_KEYS.RESERVATIONS).filter(r => r.id !== id));
  renderRsvTable();
  showAdminToast('Dihapus', 'Data reservasi telah dihapus.', 'bg-warning');
}

function resetRsvForm() {
  document.getElementById('form-rsv').reset();
  document.getElementById('adm-rsv-id').value = '';
}

window.addEventListener('storage', function(e) {
  if (e.key === DB_KEYS.RESERVATIONS) renderRsvTable();
});

renderRsvTable();