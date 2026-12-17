const currentUser = JSON.parse(localStorage.getItem(DB_KEYS.CURRENT_USER));
if (!currentUser) {
  window.location.href = 'login.html';
}

function refreshIcons() {
  if (window.lucide) lucide.createIcons();
}

document.getElementById('user-badge').innerHTML = `<i data-lucide="user" class="w-3.5 h-3.5 text-[#A85334]"></i><span>${currentUser.nama}</span>`;

function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  const bg = type === 'warning' ? 'bg-[#7A351E] border-[#A85334]' : 'bg-[#1C1917] border-white/15';
  const icon = type === 'warning' ? 'alert-circle' : 'check-circle-2';

  toast.className = `${bg} border text-[#F9F6F0] text-xs font-medium px-4 py-3 rounded-full shadow-xl flex items-center gap-2.5 transition-all duration-300`;
  toast.innerHTML = `<i data-lucide="${icon}" class="w-4 h-4 text-[#E6A188] shrink-0"></i><span>${message}</span>`;
  container.appendChild(toast);
  refreshIcons();

  setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-2');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

function logoutUser() {
  localStorage.removeItem(DB_KEYS.CURRENT_USER);
  window.location.href = 'index.html';
}

// Kontrol Modal Pop-Up Pesanan Terkirim
function openOrdersModal() {
  renderMyOrders();
  const modal = document.getElementById('orders-modal');
  if (modal) modal.classList.remove('hidden');
  refreshIcons();
}

function closeOrdersModal() {
  const modal = document.getElementById('orders-modal');
  if (modal) modal.classList.add('hidden');
}

document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') closeOrdersModal();
});

// Cek meja aktif terbaru milik user yang berstatus 'Disetujui'
function checkApprovedTableAccess() {
  const approvedRsv = getData(DB_KEYS.RESERVATIONS).filter(
    r => r.pemesan === currentUser.nama && r.status === 'Disetujui'
  );

  const lockedState = document.getElementById('no-approved-table-state');
  const workspaceState = document.getElementById('order-workspace-state');

  if (approvedRsv.length === 0) {
    lockedState.classList.remove('hidden');
    workspaceState.classList.add('hidden');
  } else {
    lockedState.classList.add('hidden');
    workspaceState.classList.remove('hidden');

    const activeTable = approvedRsv[0];
    document.getElementById('ord-rsv-id').value = activeTable.id;
    document.getElementById('active-table-display').textContent = activeTable.meja;
    document.getElementById('active-table-time').textContent = `Kode ${activeTable.id} • Jadwal: ${activeTable.waktu}`;
  }
  refreshIcons();
}

let cart = [];
let userMenuFilter = 'Semua';

function setUserMenuFilter(cat) {
  userMenuFilter = cat;
  document.querySelectorAll('.u-filter-btn').forEach(btn => {
    btn.className = btn.textContent === cat
      ? 'u-filter-btn bg-[#1C1917] text-[#F9F6F0] text-xs font-semibold px-4 py-2 rounded-xl cursor-pointer transition'
      : 'u-filter-btn bg-transparent text-[#57534E] text-xs font-semibold px-4 py-2 rounded-xl hover:bg-[#F9F6F0] cursor-pointer transition';
  });
  renderUserMenuCards();
}

function renderUserMenuCards() {
  const keyword = (document.getElementById('order-search-input')?.value || '').toLowerCase();
  const menus = getData(DB_KEYS.MENUS).filter(m => m.stok === 'Tersedia');

  const filtered = menus.filter(m => {
    const matchCat = userMenuFilter === 'Semua' || m.kategori === userMenuFilter;
    const matchKey = m.nama.toLowerCase().includes(keyword) || (m.deskripsi || '').toLowerCase().includes(keyword);
    return matchCat && matchKey;
  });

  const grid = document.getElementById('user-menu-cards');
  if (filtered.length === 0) {
    grid.innerHTML = `<div class="col-span-2 bg-white border border-[#E7E0D6] rounded-3xl py-12 text-center text-xs text-[#78716C]">Menu yang dicari tidak tersedia.</div>`;
    return;
  }

  grid.innerHTML = filtered.map(m => {
    const inCart = cart.find(c => c.menuId === m.id);
    const qty = inCart ? inCart.qty : 0;

    const actionControl = qty > 0
      ? `
        <div class="inline-flex items-center gap-2 bg-[#1C1917] text-white px-2.5 py-1.5 rounded-full">
          <button type="button" onclick="updateCartByMenuId('${m.id}', -1)" class="w-5 h-5 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer">
            <i data-lucide="minus" class="w-3 h-3"></i>
          </button>
          <span class="text-xs font-bold min-w-[16px] text-center">${qty}</span>
          <button type="button" onclick="updateCartByMenuId('${m.id}', 1)" class="w-5 h-5 rounded-full bg-[#A85334] hover:bg-[#c26341] flex items-center justify-center cursor-pointer">
            <i data-lucide="plus" class="w-3 h-3"></i>
          </button>
        </div>
      `
      : `
        <button type="button" onclick="addMenuToCart('${m.id}')" class="bg-[#F9F6F0] hover:bg-[#1C1917] hover:text-white text-[#1C1917] border border-[#E7E0D6] hover:border-[#1C1917] text-xs font-semibold px-3.5 py-1.5 rounded-full transition cursor-pointer inline-flex items-center gap-1">
          <i data-lucide="plus" class="w-3.5 h-3.5"></i>
          <span>Tambah</span>
        </button>
      `;

    return `
      <div class="bg-white border ${qty > 0 ? 'border-[#A85334]' : 'border-[#E7E0D6]'} rounded-3xl p-4 flex flex-col justify-between gap-3.5 transition hover:shadow-sm">
        <div class="flex gap-3.5 items-start">
          <img src="${m.gambar || 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=300&q=80'}" alt="${m.nama}" class="w-20 h-20 rounded-2xl object-cover shrink-0 bg-[#EFECE6]" />
          <div class="min-w-0 flex-1">
            <span class="text-[10px] uppercase tracking-wider font-bold text-[#A85334]">${m.kategori}</span>
            <h4 class="font-serif text-lg font-bold text-[#1C1917] leading-snug line-clamp-1">${m.nama}</h4>
            <p class="text-[11px] text-[#78716C] line-clamp-2 mt-0.5 leading-relaxed">${m.deskripsi || 'Sajian segar racikan Kopi Nusantara & Bistro.'}</p>
          </div>
        </div>

        <div class="flex items-center justify-between pt-2.5 border-t border-[#F5F0E8]">
          <span class="text-sm font-bold text-[#1C1917]">${formatRupiah(m.harga)}</span>
          ${actionControl}
        </div>
      </div>
    `;
  }).join('');
  refreshIcons();
}

function addMenuToCart(menuId) {
  const menu = getData(DB_KEYS.MENUS).find(m => m.id === menuId);
  if (!menu) return;

  const existing = cart.find(c => c.menuId === menuId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ menuId: menu.id, nama: menu.nama, harga: menu.harga, qty: 1 });
  }
  syncCartAndCards();
  showToast(`${menu.nama} ditambahkan ke pesanan`);
}

function updateCartByMenuId(menuId, delta) {
  const idx = cart.findIndex(c => c.menuId === menuId);
  if (idx === -1) return;
  cart[idx].qty += delta;
  if (cart[idx].qty <= 0) {
    cart.splice(idx, 1);
  }
  syncCartAndCards();
}

function changeCartQty(index, delta) {
  cart[index].qty += delta;
  if (cart[index].qty <= 0) {
    cart.splice(index, 1);
  }
  syncCartAndCards();
}

function clearCart() {
  cart = [];
  syncCartAndCards();
}

function syncCartAndCards() {
  renderCart();
  renderUserMenuCards();
}

function renderCart() {
  const list = document.getElementById('cart-items-list');
  const totalEl = document.getElementById('cart-grand-total');
  const countBadge = document.getElementById('cart-count-badge');
  const clearBtn = document.getElementById('btn-clear-cart');

  const totalItems = cart.reduce((s, i) => s + i.qty, 0);
  countBadge.textContent = `${totalItems} Item`;
  clearBtn.classList.toggle('hidden', cart.length === 0);

  if (cart.length === 0) {
    list.innerHTML = `
      <div class="text-center py-7 px-3 bg-[#F9F6F0]/70 rounded-2xl">
        <p class="text-xs font-medium text-[#78716C]">Belum ada menu dipilih</p>
        <p class="text-[11px] text-[#A8A29E] mt-0.5">Klik tombol "+ Tambah" pada kartu menu di sebelah kiri.</p>
      </div>
    `;
    totalEl.textContent = 'Rp 0';
    return;
  }

  let grandTotal = 0;
  list.innerHTML = cart.map((item, idx) => {
    const subtotal = item.harga * item.qty;
    grandTotal += subtotal;
    return `
      <div class="py-3 flex justify-between items-center gap-3">
        <div class="min-w-0">
          <p class="font-bold text-xs text-[#1C1917] truncate">${item.nama}</p>
          <p class="text-[11px] text-[#A85334] font-semibold">${formatRupiah(item.harga)} × ${item.qty} = ${formatRupiah(subtotal)}</p>
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          <button type="button" onclick="changeCartQty(${idx}, -1)" class="w-6 h-6 rounded-full bg-[#EFECE6] hover:bg-[#DFD7CC] flex items-center justify-center cursor-pointer">
            <i data-lucide="minus" class="w-3 h-3"></i>
          </button>
          <span class="w-5 text-center text-xs font-bold">${item.qty}</span>
          <button type="button" onclick="changeCartQty(${idx}, 1)" class="w-6 h-6 rounded-full bg-[#1C1917] hover:bg-[#A85334] text-white flex items-center justify-center cursor-pointer">
            <i data-lucide="plus" class="w-3 h-3"></i>
          </button>
        </div>
      </div>
    `;
  }).join('');

  totalEl.textContent = formatRupiah(grandTotal);
  refreshIcons();
}

function submitFoodOrder() {
  if (cart.length === 0) {
    showToast('Pilih minimal satu menu sebelum mengirim ke dapur.', 'warning');
    return;
  }

  const rsvId = document.getElementById('ord-rsv-id').value;
  const rsvObj = getData(DB_KEYS.RESERVATIONS).find(r => r.id === rsvId && r.status === 'Disetujui');
  if (!rsvObj) {
    showToast('Sesi meja sudah berakhir. Silakan reservasi meja kembali.', 'warning');
    checkApprovedTableAccess();
    return;
  }

  const detailMenu = cart.map(c => `${c.nama} (${c.qty}x)`).join(', ');
  const total = cart.reduce((sum, c) => sum + (c.harga * c.qty), 0);

  const orders = getData(DB_KEYS.ORDERS);
  const newOrder = {
    id: 'ORD-' + Math.floor(100 + Math.random() * 900),
    rsvId: rsvObj.id,
    pemesan: currentUser.nama,
    meja: rsvObj.meja,
    detailMenu: detailMenu,
    total: total,
    status: 'Diproses',
    catatan: document.getElementById('ord-catatan').value.trim() || '-'
  };

  orders.unshift(newOrder);
  saveData(DB_KEYS.ORDERS, orders);

  cart = [];
  document.getElementById('ord-catatan').value = '';
  syncCartAndCards();
  renderMyOrders();
  showToast(`Pesanan ${newOrder.id} untuk ${rsvObj.meja.split(' (')[0]} diteruskan ke dapur.`);
}

function renderMyOrders() {
  const myOrders = getData(DB_KEYS.ORDERS).filter(o => o.pemesan === currentUser.nama);
  const container = document.getElementById('my-orders-list');
  const navBadge = document.getElementById('sent-orders-badge');
  const headerCount = document.getElementById('header-orders-count');

  // Update badge jumlah pesanan di tombol ikon navbar & header
  if (navBadge) {
    navBadge.textContent = myOrders.length;
    navBadge.classList.toggle('hidden', myOrders.length === 0);
  }
  if (headerCount) {
    headerCount.textContent = myOrders.length;
  }

  if (myOrders.length === 0) {
    container.innerHTML = `
      <div class="text-center py-10 px-4 bg-white border border-[#E7E0D6] rounded-2xl space-y-2">
        <i data-lucide="utensils" class="w-6 h-6 text-[#A8A29E] mx-auto"></i>
        <p class="text-xs font-semibold text-[#1C1917]">Belum ada pesanan terkirim</p>
        <p class="text-[11px] text-[#78716C]">Pesanan yang kamu kirim ke dapur akan muncul di sini.</p>
      </div>
    `;
    refreshIcons();
    return;
  }

  container.innerHTML = myOrders.map(o => `
    <div class="border border-[#E7E0D6] rounded-2xl p-4 text-xs bg-white space-y-2 shadow-2xs">
      <div class="flex justify-between items-center gap-2">
        <span class="font-bold text-[#1C1917]">${o.id} • ${o.meja.split(' (')[0]}</span>
        <span class="px-2.5 py-0.5 rounded-full font-bold text-[10px] shrink-0 ${o.status === 'Selesai' ? 'bg-[#2F5D46]/15 text-[#2F5D46]' : 'bg-[#A85334]/15 text-[#A85334]'}">${o.status}</span>
      </div>
      <p class="text-[#1C1917] font-medium leading-relaxed">${o.detailMenu}</p>
      <div class="flex justify-between items-center pt-2 border-t border-[#F0EAE1] text-[11px] text-[#78716C]">
        <span class="truncate max-w-[65%]">Catatan: ${o.catatan}</span>
        <span class="font-bold text-[#A85334] text-xs">${formatRupiah(o.total)}</span>
      </div>
    </div>
  `).join('');
  refreshIcons();
}

window.addEventListener('storage', function(e) {
  if (e.key === DB_KEYS.RESERVATIONS) checkApprovedTableAccess();
  if (e.key === DB_KEYS.ORDERS) renderMyOrders();
});

checkApprovedTableAccess();
renderUserMenuCards();
renderCart();
renderMyOrders();
refreshIcons();

// Jika user klik tombol "+" pada menu di index.html
const urlParams = new URLSearchParams(window.location.search);
const preselectedMenu = urlParams.get('menu');
if (preselectedMenu) {
  const foundMenu = getData(DB_KEYS.MENUS).find(m => m.nama === preselectedMenu);
  const hasApproved = getData(DB_KEYS.RESERVATIONS).some(r => r.pemesan === currentUser.nama && r.status === 'Disetujui');
  if (foundMenu && hasApproved) {
    addMenuToCart(foundMenu.id);
  }
}