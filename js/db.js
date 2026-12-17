const DB_KEYS = {
  MENUS: 'cafe_menus_v3',
  RESERVATIONS: 'cafe_reservations_v3',
  ORDERS: 'cafe_orders_v3',
  MEMBERS: 'cafe_members_v3',
  USERS: 'cafe_users_v3',
  CURRENT_USER: 'cafe_current_user_v3',
  ADMIN_AUTH: 'cafe_admin_auth_v3'
};

const defaultMenus = [
  { id: 'MN-01', nama: 'Kopi Susu Gula Aren', kategori: 'Kopi', harga: 22000, stok: 'Tersedia', gambar: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=600&q=80', deskripsi: 'Espresso house blend dengan susu segar dan gula aren organik.' },
  { id: 'MN-02', nama: 'Caramel Macchiato', kategori: 'Kopi', harga: 28000, stok: 'Tersedia', gambar: 'https://images.unsplash.com/photo-1485808191679-5f86510681a2?auto=format&fit=crop&w=600&q=80', deskripsi: 'Perpaduan espresso, steamed milk, dan saus karamel manis.' },
  { id: 'MN-03', nama: 'Matcha Latte Premium', kategori: 'Non-Kopi', harga: 26000, stok: 'Tersedia', gambar: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=600&q=80', deskripsi: 'Bubuk matcha Uji Jepang murni berpadu dengan susu creamy.' },
  { id: 'MN-04', nama: 'Nasi Goreng Spesial Kafe', kategori: 'Makanan', harga: 35000, stok: 'Tersedia', gambar: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=600&q=80', deskripsi: 'Nasi goreng rempah dengan ayam suwir, telur mata sapi, dan acar.' },
  { id: 'MN-05', nama: 'Croissant Butter Almond', kategori: 'Makanan', harga: 24000, stok: 'Tersedia', gambar: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&q=80', deskripsi: 'Pastry renyah berlapis mentega Prancis dengan taburan almond panggang.' },
  { id: 'MN-06', nama: 'Es Krim Vanilla Choco', kategori: 'Non-Kopi', harga: 18000, stok: 'Tersedia', gambar: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=600&q=80', deskripsi: 'Dua scoop es krim vanilla lembut dengan saus cokelat dan remah oreo.' }
];

const defaultUsers = [
  { id: 'USR-01', nama: 'Rasya Fattah', username: 'rasya', password: 'user123' }
];

const defaultReservations = [
  { id: 'RSV-01', pemesan: 'Andi Pratama', meja: 'Meja 01 (Indoor - 2 Orang)', waktu: '2026-12-16 15:00', jumlahOrang: 2, status: 'Disetujui' }
];

const defaultOrders = [
  {
    id: 'ORD-101',
    rsvId: 'RSV-01',
    pemesan: 'Andi Pratama',
    meja: 'Meja 01 (Indoor - 2 Orang)',
    detailMenu: 'Kopi Susu Gula Aren (1x), Nasi Goreng Spesial Kafe (2x), Es Krim Vanilla Choco (1x)',
    total: 110000,
    status: 'Selesai',
    catatan: 'Es krim keluar belakangan'
  }
];

const defaultMembers = [
  { id: 'MBR-01', nama: 'Andi Pratama', telepon: '081234567890', poin: 120, level: 'Gold' },
  { id: 'MBR-02', nama: 'Nadia Putri', telepon: '085678901234', poin: 45, level: 'Silver' }
];

function initDB() {
  if (!localStorage.getItem(DB_KEYS.MENUS)) localStorage.setItem(DB_KEYS.MENUS, JSON.stringify(defaultMenus));
  if (!localStorage.getItem(DB_KEYS.RESERVATIONS)) localStorage.setItem(DB_KEYS.RESERVATIONS, JSON.stringify(defaultReservations));
  if (!localStorage.getItem(DB_KEYS.ORDERS)) localStorage.setItem(DB_KEYS.ORDERS, JSON.stringify(defaultOrders));
  if (!localStorage.getItem(DB_KEYS.MEMBERS)) localStorage.setItem(DB_KEYS.MEMBERS, JSON.stringify(defaultMembers));
  if (!localStorage.getItem(DB_KEYS.USERS)) localStorage.setItem(DB_KEYS.USERS, JSON.stringify(defaultUsers));
}

function getData(key) {
  return JSON.parse(localStorage.getItem(key)) || [];
}

function saveData(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function formatRupiah(angka) {
  return 'Rp ' + Number(angka).toLocaleString('id-ID');
}

initDB();