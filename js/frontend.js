// 1. Carousel Logic
let currentSlide = 0;
const totalSlides = 3;

function updateCarousel() {
  const track = document.getElementById('carousel-track');
  track.style.transform = `translateX(-${currentSlide * 100}%)`;
}

function nextSlide() {
  currentSlide = (currentSlide + 1) % totalSlides;
  updateCarousel();
}

function prevSlide() {
  currentSlide = (currentSlide - 1 + totalSlides) % totalSlides;
  updateCarousel();
}

setInterval(nextSlide, 5000);

// 2. Render Katalog Menu & Filter
let activeCategory = 'Semua';

function renderMenuGrid() {
  const menus = getData(DB_KEYS.MENUS);
  const grid = document.getElementById('menu-grid');
  const filtered = activeCategory === 'Semua'
    ? menus
    : menus.filter(m => m.kategori === activeCategory);

  if (filtered.length === 0) {
    grid.innerHTML = `<p class="col-span-3 text-center text-stone-500 py-8">Belum ada menu pada kategori ini.</p>`;
    return;
  }

  grid.innerHTML = filtered.map(item => `
    <div class="bg-white rounded-2xl overflow-hidden border border-stone-200 shadow-sm hover:shadow-md transition flex flex-col">
      <img src="${item.gambar || 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=600&q=80'}" alt="${item.nama}" class="w-full h-44 object-cover" />
      <div class="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div class="flex justify-between items-start gap-2 mb-2">
            <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">${item.kategori}</span>
            <span class="text-xs font-medium ${item.stok === 'Tersedia' ? 'text-emerald-600' : 'text-red-500'}">● ${item.stok}</span>
          </div>
          <h3 class="font-bold text-lg text-stone-900 mb-1">${item.nama}</h3>
          <p class="text-xs text-stone-500 mb-4">${item.deskripsi || 'Sajian spesial Kopi Nusantara & Bistro.'}</p>
        </div>
        <div class="flex items-center justify-between pt-3 border-t border-stone-100">
          <span class="font-bold text-amber-800">${formatRupiah(item.harga)}</span>
          <button onclick="pilihMenuForm('${item.nama}')" ${item.stok !== 'Tersedia' ? 'disabled' : ''} class="text-xs font-semibold px-3 py-1.5 rounded-lg ${item.stok === 'Tersedia' ? 'bg-stone-900 text-white hover:bg-amber-800' : 'bg-stone-200 text-stone-400 cursor-not-allowed'} transition">
            + Pesan
          </button>
        </div>
      </div>
    </div>
  `).join('');
}

function filterMenu(category) {
  activeCategory = category;
  document.querySelectorAll('.filter-btn').forEach(btn => {
    if (btn.textContent === category) {
      btn.className = 'filter-btn bg-amber-800 text-white px-4 py-1.5 rounded-full text-sm font-medium';
    } else {
      btn.className = 'filter-btn bg-white border border-stone-300 text-stone-700 px-4 py-1.5 rounded-full text-sm font-medium hover:bg-stone-100';
    }
  });
  renderMenuGrid();
}

// 3. Form Pemesanan Pelanggan
function populateMenuSelect() {
  const menus = getData(DB_KEYS.MENUS).filter(m => m.stok === 'Tersedia');
  const select = document.getElementById('order-menu');
  select.innerHTML = menus.map(m => `<option value="${m.nama}" data-harga="${m.harga}">${m.nama} (${formatRupiah(m.harga)})</option>`).join('');
  updateOrderTotal();
}

function updateOrderTotal() {
  const select = document.getElementById('order-menu');
  const selectedOption = select.options[select.selectedIndex];
  const harga = selectedOption ? Number(selectedOption.getAttribute('data-harga')) : 0;
  const qty = Number(document.getElementById('order-qty').value) || 1;
  document.getElementById('order-total-preview').textContent = formatRupiah(harga * qty);
}

function pilihMenuForm(namaMenu) {
  const select = document.getElementById('order-menu');
  select.value = namaMenu;
  updateOrderTotal();
  document.getElementById('pesan').scrollIntoView({ behavior: 'smooth' });
}

document.getElementById('order-menu').addEventListener('change', updateOrderTotal);
document.getElementById('order-qty').addEventListener('input', updateOrderTotal);

document.getElementById('order-form').addEventListener('submit', function(e) {
  e.preventDefault();
  const select = document.getElementById('order-menu');
  const selectedOption = select.options[select.selectedIndex];
  const harga = Number(selectedOption.getAttribute('data-harga'));
  const qty = Number(document.getElementById('order-qty').value);

  const orders = getData(DB_KEYS.ORDERS);
  const newOrder = {
    id: 'ORD-' + Math.floor(100 + Math.random() * 900),
    pemesan: document.getElementById('order-name').value.trim(),
    meja: document.getElementById('order-table').value,
    menu: select.value,
    jumlah: qty,
    total: harga * qty,
    status: 'Diproses',
    catatan: document.getElementById('order-note').value.trim() || '-'
  };

  orders.unshift(newOrder);
  saveData(DB_KEYS.ORDERS, orders);

  alert(`Pesanan berhasil dikirim!\nKode Pesanan: ${newOrder.id}\nTotal: ${formatRupiah(newOrder.total)}`);
  this.reset();
  updateOrderTotal();
});

// 4. Login Modal Logic
function openLoginModal() {
  const modal = document.getElementById('login-modal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeLoginModal() {
  const modal = document.getElementById('login-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

document.getElementById('login-form').addEventListener('submit', function(e) {
  e.preventDefault();
  const user = document.getElementById('login-username').value.trim();
  const pass = document.getElementById('login-password').value.trim();

  if (user === 'admin' && pass === 'admin123') {
    localStorage.setItem(DB_KEYS.AUTH, 'true');
    window.location.href = 'admin.html';
  } else {
    document.getElementById('login-error').classList.remove('hidden');
  }
});

// Inisialisasi tampilan awal
renderMenuGrid();
populateMenuSelect();