function refreshIcons() {
  if (window.lucide) lucide.createIcons();
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  const bg = type === 'warning' ? 'bg-[#7A351E] border-[#B85D3B]' : 'bg-[#1F1A17] border-white/15';
  const iconName = type === 'warning' ? 'lock' : 'coffee';

  toast.className = `${bg} border text-[#FAF7F2] text-xs font-medium px-4 py-3 rounded-full shadow-xl flex items-center gap-2.5 transition-all duration-300`;
  toast.innerHTML = `<i data-lucide="${iconName}" class="w-4 h-4 text-[#E59A7E] shrink-0"></i><span>${message}</span>`;
  container.appendChild(toast);
  refreshIcons();

  setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-2');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// Carousel + Dots
let currentSlide = 0;
const totalSlides = 3;

function updateCarousel() {
  document.getElementById('carousel-track').style.transform = `translateX(-${currentSlide * 100}%)`;
  const dots = document.querySelectorAll('#carousel-dots button');
  dots.forEach((dot, idx) => {
    dot.className = idx === currentSlide ? 'w-6 h-1.5 rounded-full bg-white transition-all' : 'w-2 h-1.5 rounded-full bg-white/40 transition-all';
  });
}
function goToSlide(index) { currentSlide = index; updateCarousel(); }
function nextSlide() { currentSlide = (currentSlide + 1) % totalSlides; updateCarousel(); }
function prevSlide() { currentSlide = (currentSlide - 1 + totalSlides) % totalSlides; updateCarousel(); }
setInterval(nextSlide, 5000);

// Ganti bagian renderNavbarAuth() & goToOrderPage() di js/landing.js
function renderNavbarAuth() {
  const currentUser = JSON.parse(localStorage.getItem(DB_KEYS.CURRENT_USER));
  const orderSlot = document.getElementById('nav-order-link-slot');
  const authArea = document.getElementById('nav-auth-area');

  if (currentUser) {
    orderSlot.innerHTML = `
      <div class="inline-flex items-center gap-2">
        <a href="reservasi.html" class="inline-flex items-center gap-1.5 bg-[#FAF7F2] hover:bg-[#EFECE6] text-[#1F1A17] border border-[#DFD7CC] font-semibold px-3.5 py-1.5 rounded-full transition">
          <i data-lucide="armchair" class="w-3.5 h-3.5 text-[#B85D3B]"></i>
          <span>Reservasi Meja</span>
        </a>
        <a href="order-menu.html" class="inline-flex items-center gap-1.5 bg-[#B85D3B]/15 hover:bg-[#B85D3B]/25 text-[#B85D3B] font-semibold px-3.5 py-1.5 rounded-full transition">
          <i data-lucide="shopping-bag" class="w-3.5 h-3.5"></i>
          <span>Pesan Menu</span>
        </a>
      </div>
    `;
    authArea.innerHTML = `
      <span class="text-xs font-semibold text-[#5C5349] hidden sm:inline-flex items-center gap-1.5">
        <i data-lucide="user" class="w-3.5 h-3.5 text-[#B85D3B]"></i>
        ${currentUser.nama.split(' ')[0]}
      </span>
      <a href="reservasi.html" class="md:hidden bg-[#B85D3B] text-white text-xs font-semibold px-3 py-1.5 rounded-full">Reservasi</a>
      <button onclick="logoutUser()" class="text-xs text-[#9E2A2B] font-semibold hover:underline cursor-pointer flex items-center gap-1">
        <i data-lucide="log-out" class="w-3.5 h-3.5"></i>
        <span>Keluar</span>
      </button>
    `;
  } else {
    orderSlot.innerHTML = `
      <div class="inline-flex items-center gap-2">
        <button onclick="goToProtectedPage('reservasi.html')" title="Masuk akun untuk reservasi meja" class="inline-flex items-center gap-1.5 bg-[#EFECE6] hover:bg-[#E6DFD5] text-[#8C8175] border border-[#DFD7CC] font-semibold px-3.5 py-1.5 rounded-full cursor-pointer transition">
          <i data-lucide="lock" class="w-3.5 h-3.5"></i>
          <span>Reservasi Meja</span>
        </button>
        <button onclick="goToProtectedPage('order-menu.html')" title="Masuk akun untuk memesan menu" class="inline-flex items-center gap-1.5 bg-[#EFECE6] hover:bg-[#E6DFD5] text-[#8C8175] border border-[#DFD7CC] font-semibold px-3.5 py-1.5 rounded-full cursor-pointer transition">
          <i data-lucide="lock" class="w-3.5 h-3.5"></i>
          <span>Pesan Menu</span>
        </button>
      </div>
    `;
    authArea.innerHTML = `
      <button onclick="goToProtectedPage('reservasi.html')" class="md:hidden inline-flex items-center gap-1 bg-[#EFECE6] text-[#7A6F64] text-xs font-semibold px-3 py-1.5 rounded-full">
        <i data-lucide="lock" class="w-3 h-3"></i> Reservasi
      </button>
      <a href="login.html" class="bg-[#1F1A17] hover:bg-[#B85D3B] text-[#FAF7F2] text-xs font-semibold px-5 py-2.5 rounded-full transition">
        Masuk / Daftar
      </a>
    `;
  }
  refreshIcons();
}

function logoutUser() {
  localStorage.removeItem(DB_KEYS.CURRENT_USER);
  renderNavbarAuth();
  showToast('Anda telah keluar dari sesi pelanggan.');
}

function goToProtectedPage(targetPage) {
  const currentUser = JSON.parse(localStorage.getItem(DB_KEYS.CURRENT_USER));
  if (!currentUser) {
    showToast('Akses terkunci. Silakan masuk ke akun pelanggan terlebih dahulu.', 'warning');
    setTimeout(() => {
      window.location.href = 'login.html';
    }, 950);
    return;
  }
  window.location.href = targetPage;
}

function goToOrderPage(selectedMenu = '') {
  const currentUser = JSON.parse(localStorage.getItem(DB_KEYS.CURRENT_USER));
  if (!currentUser) {
    goToProtectedPage('reservasi.html');
    return;
  }
  const url = selectedMenu ? `order-menu.html?menu=${encodeURIComponent(selectedMenu)}` : 'reservasi.html';
  window.location.href = url;
}

// Katalog Ala Buku Menu Restoran (2 Kolom Bersih)
let activeCategory = 'Semua';

function renderMenuGrid() {
  const keyword = (document.getElementById('public-search-menu')?.value || '').toLowerCase();
  const menus = getData(DB_KEYS.MENUS);
  const grid = document.getElementById('menu-grid');

  const filtered = menus.filter(m => {
    const matchCat = activeCategory === 'Semua' || m.kategori === activeCategory;
    const matchKey = m.nama.toLowerCase().includes(keyword) || (m.deskripsi || '').toLowerCase().includes(keyword);
    return matchCat && matchKey;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="col-span-2 text-center py-12 text-[#78716C] text-sm">Menu yang dicari tidak tersedia.</div>`;
    return;
  }

  grid.innerHTML = filtered.map(item => `
    <div class="py-5 border-b border-[#E7E0D6] flex items-center gap-4 group">
      <img src="${item.gambar || 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=300&q=80'}" alt="${item.nama}" class="w-20 h-20 rounded-2xl object-cover shrink-0 bg-[#EFECE6]" />
      
      <div class="flex-1 min-w-0">
        <div class="flex items-center gap-2 mb-0.5">
          <span class="text-[10px] uppercase tracking-wider font-bold text-[#A85334]">${item.kategori}</span>
          ${item.stok !== 'Tersedia' ? '<span class="text-[10px] font-semibold text-[#9E2A2B]">• Habis</span>' : ''}
        </div>
        <div class="flex items-baseline justify-between gap-2">
          <h3 class="font-serif text-xl font-bold text-[#1C1917] truncate">${item.nama}</h3>
          <span class="font-bold text-sm text-[#1C1917] shrink-0">${formatRupiah(item.harga)}</span>
        </div>
        <p class="text-xs text-[#78716C] line-clamp-1 mt-0.5">${item.deskripsi || 'Racikan spesial Kopi Nusantara & Bistro.'}</p>
      </div>

      <button onclick="goToOrderPage('${item.nama}')" ${item.stok !== 'Tersedia' ? 'disabled' : ''} title="Pesan menu ini" class="w-9 h-9 rounded-full shrink-0 flex items-center justify-center transition ${item.stok === 'Tersedia' ? 'border border-[#D6CEC2] text-[#1C1917] hover:bg-[#1C1917] hover:text-white hover:border-[#1C1917] cursor-pointer' : 'bg-[#EFECE6] text-[#A8A29E] cursor-not-allowed'}">
        <i data-lucide="plus" class="w-4 h-4"></i>
      </button>
    </div>
  `).join('');
  refreshIcons();
}

function filterMenu(category) {
  activeCategory = category;
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.className = btn.textContent === category
      ? 'filter-btn bg-[#1C1917] text-[#F9F6F0] px-4 py-2 rounded-full text-xs font-semibold cursor-pointer'
      : 'filter-btn bg-transparent border border-[#D6CEC2] text-[#57534E] px-4 py-2 rounded-full text-xs font-semibold hover:border-[#1C1917] cursor-pointer';
  });
  renderMenuGrid();
}

renderNavbarAuth();
renderMenuGrid();
refreshIcons();