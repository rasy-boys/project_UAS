function renderOrderTable() {
  if (window.$ && $.fn.DataTable && $.fn.DataTable.isDataTable('#datatable-order')) {
    $('#datatable-order').DataTable().destroy();
  }

  const filterStatus = document.getElementById('filter-status-order')?.value || '';
  const list = getData(DB_KEYS.ORDERS).filter(o =>
    !filterStatus || o.status === filterStatus
  );

  const tbody = document.getElementById('table-order-body');
  tbody.innerHTML = list.map(o => `
    <tr>
      <td><span class="badge badge-light border">${o.id}</span></td>
      <td class="font-weight-bold">${o.pemesan}</td>
      <td>${o.meja}</td>
      <td>
        <div class="font-weight-bold small">${o.detailMenu}</div>
        <small class="text-muted">Catatan: ${o.catatan || '-'}</small>
      </td>
      <td class="font-weight-bold" style="color:#B85D3B;">${formatRupiah(o.total)}</td>
      <td>
        <span class="badge ${o.status === 'Selesai' ? 'badge-success' : 'badge-warning'}">${o.status}</span>
      </td>
      <td>
        ${o.status === 'Diproses'
          ? `<button onclick="setOrderStatus('${o.id}', 'Selesai')" class="btn btn-xs btn-success mr-1" title="Tandai Selesai"><i class="fas fa-check"></i> Selesai</button>`
          : `<button onclick="setOrderStatus('${o.id}', 'Diproses')" class="btn btn-xs btn-outline-warning mr-1" title="Kembalikan ke Diproses"><i class="fas fa-undo"></i></button>`
        }
        <button onclick="deleteOrder('${o.id}')" class="btn btn-xs btn-outline-danger" title="Hapus Pesanan"><i class="fas fa-trash"></i></button>
      </td>
    </tr>
  `).join('');

  initAdminDataTable('#datatable-order');
  if (typeof updateSidebarBadges === 'function') updateSidebarBadges();
}

function setOrderStatus(id, status) {
  const list = getData(DB_KEYS.ORDERS);
  const idx = list.findIndex(o => o.id === id);
  if (idx !== -1) {
    list[idx].status = status;
    saveData(DB_KEYS.ORDERS, list);
    renderOrderTable();
    showAdminToast('Status Pesanan', `Pesanan ${id} diubah menjadi ${status}.`, status === 'Selesai' ? 'bg-success' : 'bg-warning');
  }
}

function deleteOrder(id) {
  if (!confirm('Hapus pesanan ini?')) return;
  saveData(DB_KEYS.ORDERS, getData(DB_KEYS.ORDERS).filter(o => o.id !== id));
  renderOrderTable();
  showAdminToast('Dihapus', 'Data pesanan telah dihapus.', 'bg-warning');
}

window.addEventListener('storage', function(e) {
  if (e.key === DB_KEYS.ORDERS) renderOrderTable();
});

renderOrderTable();