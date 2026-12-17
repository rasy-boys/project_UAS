# ☕ Kopi Nusantara & Bistro

Aplikasi web reservasi meja, pemesanan menu, dan manajemen operasional back-office untuk **Kopi Nusantara & Bistro**. Dibangun dengan antarmuka pelanggan berbasis **Tailwind CSS** serta dashboard admin berbasis **AdminLTE 3.2**, **DataTables**, dan **Chart.js** dengan penyimpanan data lokal (`localStorage`).

🌐 **Live Demo:** [https://rasy-boys.github.io/project_UAS/](https://rasy-boys.github.io/project_UAS/)

---

## ✨ Fitur Utama

### 👤 Portal Pelanggan (Tailwind CSS)
- **Autentikasi Terpisah:** Halaman `login.html` dan `register.html` yang bersih dan fokus untuk pelanggan.
- **Reservasi Meja:** Pengajuan jadwal kedatangan dan pemilihan meja dengan status real-time (`Menunggu ACC`, `Disetujui`, `Selesai`, `Ditolak`).
- **Pemesanan Menu (`order-menu.html`):** Akses pemesanan terbuka setelah meja di-ACC admin. Dilengkapi pencarian, filter kategori, keranjang belanja interaktif, dan modal pop-up riwayat **Pesanan Terkirim**.

### 🛠️ Back-Office Admin (AdminLTE 3.2)
- **Login Pengelola Terpisah:** Halaman khusus `admin-login.html` dengan tema *split-screen*.
- **Dashboard Operasional (`admin-dashboard.html`):** Sapaan dinamis & jam real-time WIB, 4 kartu KPI utama, progress bar kapasitas meja, grafik **Chart.js** (status operasional & komposisi menu), serta tabel ringkasan terbaru.
- **Reservasi Meja (`admin-meja.html`):** Verifikasi pengajuan (`ACC` / `Tolak`), tombol **Pulang / Tersedia Lagi** untuk mengosongkan meja, CRUD reservasi, filter status, dan **DataTables**.
- **Pesanan Dapur (`admin-pesanan.html`):** Pantau antrean pesanan makanan/minuman, ubah status (`Diproses` / `Selesai`), filter status, dan **DataTables**.
- **Kelola Data Menu (`admin-menu.html`):** Tambah, ubah, dan hapus menu lengkap dengan foto, harga, deskripsi, filter kategori/stok, dan **DataTables**.
- **Kelola Data User (`admin-member.html`):** Manajemen akun pelanggan (CRUD) yang terhubung langsung dengan sistem login & registrasi.
- **Notifikasi Real-Time:** Badge angka otomatis di sidebar untuk meja yang menunggu ACC dan pesanan dapur yang sedang diproses.

---

## 🧰 Teknologi yang Digunakan

- **Frontend Pelanggan:** HTML5, Tailwind CSS (`./dist/output.css`), Lucide Icons, JavaScript (Vanilla)
- **Frontend Admin:** AdminLTE 3.2 (Bootstrap 4.6), Font Awesome 5, DataTables 1.13, Chart.js 3.9, CSS Kustom (`css/admin-bistro.css`)
- **Penyimpanan Data:** Browser `localStorage` (`js/db.js`)

---

## 📁 Struktur File

```text
├── css/
│   └── admin-bistro.css      # Tema warna Bistro & styling sidebar/DataTables AdminLTE
├── dist/
│   └── output.css            # Hasil build Tailwind CSS untuk halaman pelanggan
├── js/
│   ├── db.js                 # Helper & penyimpanan data localStorage
│   ├── auth.js               # Logika login/register pelanggan & login admin
│   ├── order-menu.js         # Logika keranjang & modal pesanan terkirim
│   ├── admin-common.js       # Proteksi auth admin, toast, DataTables, & badge sidebar
│   ├── admin-menu.js         # CRUD Data Menu
│   ├── admin-meja.js         # CRUD & ACC Reservasi Meja
│   ├── admin-pesanan.js      # Manajemen antrean Pesanan Dapur
│   └── admin-member.js       # CRUD Akun User
├── index.html                # Halaman utama pelanggan
├── login.html                # Halaman masuk pelanggan
├── register.html             # Halaman daftar akun pelanggan baru
├── reservasi.html            # Halaman reservasi meja
├── order-menu.html           # Halaman pemesanan menu
├── admin-login.html          # Halaman masuk khusus pengelola/admin
├── admin-dashboard.html      # Ringkasan operasional & grafik admin
├── admin-menu.html           # Manajemen katalog menu
├── admin-meja.html           # Manajemen reservasi & status meja
├── admin-pesanan.html        # Manajemen pesanan dapur
├── admin-member.html         # Manajemen akun user
└── README.md