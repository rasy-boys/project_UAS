// Cek autentikasi admin
if (localStorage.getItem(DB_KEYS.ADMIN_AUTH) !== 'true') {
  window.location.href = 'admin-login.html';
}

function logoutAdmin() {
  localStorage.removeItem(DB_KEYS.ADMIN_AUTH);
  window.location.href = 'admin-login.html';
}

function showAdminToast(title, body, bgClass = 'bg-success') {
  if (window.$ && $.fn.Toasts) {
    $(document).Toasts('create', {
      title: title,
      body: body,
      class: bgClass,
      autohide: true,
      delay: 3000,
      position: 'bottomRight'
    });
  }
}

// Helper universal DataTables Bahasa Indonesia
const dataTableInstances = {};

function initAdminDataTable(tableSelector) {
  if (!window.$ || !$.fn.DataTable) return null;

  if ($.fn.DataTable.isDataTable(tableSelector)) {
    $(tableSelector).DataTable().destroy();
  }

  const dt = $(tableSelector).DataTable({
    pageLength: 10,
    lengthMenu: [[5, 10, 25, 50, -1], ['5 baris', '10 baris', '25 baris', '50 baris', 'Semua']],
    responsive: true,
    autoWidth: false,
    order: [],
    language: {
      search: 'Cari:',
      lengthMenu: 'Tampilkan _MENU_',
      info: 'Menampilkan _START_ - _END_ dari _TOTAL_ data',
      infoEmpty: 'Tidak ada data tersedia',
      infoFiltered: '(disaring dari _MAX_ total data)',
      zeroRecords: 'Tidak ada data yang cocok',
      paginate: {
        first: 'Awal',
        last: 'Akhir',
        next: 'Berikutnya',
        previous: 'Sebelumnya'
      }
    }
  });

  dataTableInstances[tableSelector] = dt;
  return dt;
}

// Update badge angka notifikasi otomatis di sidebar
function updateSidebarBadges() {
  if (typeof getData !== 'function' || typeof DB_KEYS === 'undefined') return;

  const pendingTables = getData(DB_KEYS.RESERVATIONS).filter(r => r.status === 'Menunggu ACC').length;
  const activeOrders = getData(DB_KEYS.ORDERS).filter(o => o.status === 'Diproses').length;

  const mejaLink = document.querySelector('a[href="admin-meja.html"] p');
  const orderLink = document.querySelector('a[href="admin-pesanan.html"] p');

  if (mejaLink) {
    const existing = mejaLink.querySelector('.sidebar-badge-meja');
    if (existing) existing.remove();
    if (pendingTables > 0) {
      mejaLink.insertAdjacentHTML('beforeend', `<span class="right badge badge-warning sidebar-badge-meja">${pendingTables}</span>`);
    }
  }

  if (orderLink) {
    const existing = orderLink.querySelector('.sidebar-badge-order');
    if (existing) existing.remove();
    if (activeOrders > 0) {
      orderLink.insertAdjacentHTML('beforeend', `<span class="right badge badge-danger sidebar-badge-order">${activeOrders}</span>`);
    }
  }
}

document.addEventListener('DOMContentLoaded', updateSidebarBadges);
window.addEventListener('storage', updateSidebarBadges);