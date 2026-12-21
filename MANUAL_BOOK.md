# Buku Panduan Pengguna (Manual Book)
## Sistem Informasi Pengelolaan Usaha Pengepul Barang Bekas — K.A.G

**Mitra Lapangan:** K.A.G (Gudang Barang Bekas), Padang, Sumatera Barat  
**Pengembang:** Muhammad Irsyad Gumanof (NIM: 2411082031)  
**Program Studi:** D4 Teknologi Rekayasa Perangkat Lunak — Politeknik Negeri Padang  

---

## Daftar Isi

1. [Pendahuluan](#1-pendahuluan)
2. [Spesifikasi & Cara Menjalankan Sistem](#2-spesifikasi--cara-menjalankan-sistem)
3. [Akun Default & Peran Pengguna](#3-akun-default--peran-pengguna)
4. [Panduan Halaman Publik (Tanpa Login)](#4-panduan-halaman-publik-tanpa-login)
5. [Panduan Login & Keluar (Logout)](#5-panduan-login--keluar-logout)
6. [Panduan Pemilik / Admin Gudang](#6-panduan-pemilik--admin-gudang)
7. [Panduan Pemasok (Penyetor Barang)](#7-panduan-pemasok-penyetor-barang)
8. [Pemecahan Masalah (Troubleshooting)](#8-pemecahan-masalah-troubleshooting)

---

## 1. Pendahuluan

**Sistem Informasi Pengelolaan Usaha Pengepul Barang Bekas (K.A.G)** adalah aplikasi web yang mendigitalisasi pencatatan transaksi timbang masuk (pembelian dari pemasok), transaksi keluar (penjualan ke pabrik), pemantauan stok gudang, pengelolaan harga master, laporan keuangan/laba kotor, serta verifikasi nota menggunakan QR Code.

### Teknologi yang Digunakan
- **Frontend:** Vue 3, Vite, Tailwind CSS, Pinia, Vue Router, Axios, Lucide Icons, `html5-qrcode`, `qrcode.vue`
- **Backend:** Node.js, Express.js, JWT (`jsonwebtoken`), `bcryptjs`, `multer`, `qrcode`
- **Basis Data:** MySQL (`db_pengepul_barang_bekas`)

---

## 2. Spesifikasi & Cara Menjalankan Sistem

### Prasyarat
- **Node.js** versi 18 atau lebih baru
- **MySQL Server** (melalui XAMPP, Laragon, atau MySQL lokal pada port `3306`)
- **Web Browser** modern (Chrome, Edge, atau Firefox)

### Langkah Menjalankan di Komputer Lokal

1. **Nyalakan MySQL** melalui XAMPP / Laragon.
2. **Konfigurasi Environment Backend** (buat file `backend/.env` dari `backend/.env.example`):
   ```env
   PORT=5000
   NODE_ENV=development
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=db_pengepul_barang_bekas
   JWT_SECRET=supersecretjwtkey_kag_pengepul_2026
   JWT_EXPIRES_IN=7d
   ```
3. **Inisialisasi Database & Data Awal (Seeder):**
   ```bash
   cd backend
   npm install
   npm run db:seed
   ```
   Perintah `npm run db:seed` otomatis membuat database `db_pengepul_barang_bekas`, seluruh tabel, akun default, serta 25 jenis barang beserta harga beli dan harga jual pabrik.
4. **Jalankan Server Backend (Port 5000):**
   ```bash
   cd backend
   npm run dev
   ```
5. **Jalankan Server Frontend (Port 3000):**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
6. Buka browser dan akses **`http://localhost:3000`**.

---

## 3. Akun Default & Peran Pengguna

| Peran | Username | Password | Hak Akses |
| :--- | :--- | :--- | :--- |
| **Pemilik / Pengepul (Admin)** | `admin` | `admin123` | Akses penuh: Dashboard, Pembelian, Penjualan, Stok, Data Master (Barang, Kategori, Harga, Pemasok, Pembeli), dan Laporan |
| **Pemasok (Penyetor)** | `andi_pemasok` | `pemasok123` | Akses terbatas: Dashboard Pemasok, Riwayat Setoran Saya, Nota & QR Code pribadi, dan Profil |
| **Pemasok (Penyetor)** | `budi_pemasok` | `pemasok123` | Sama seperti pemasok di atas |

> **Catatan Keamanan:** Segera ganti password default setelah sistem digunakan secara operasional.

---

## 4. Panduan Halaman Publik (Tanpa Login)

### 4.1 Beranda & Katalog Harga Transparan (`/`)
Halaman ini dapat diakses siapa saja tanpa perlu login.
- **Informasi Platform & Alur Setor:** Menampilkan informasi usaha K.A.G, tab interaktif (*Tentang Platform*, *Alur Setor Barang*, *Keunggulan & Peran*), jam operasional, lokasi, dan kontak pemilik.
- **Katalog Harga Barang Bekas:** Menampilkan daftar harga beli terbaru per kg langsung dari database. Pengguna dapat:
  - Mencari nama barang melalui kotak pencarian (contoh: mengetik `"Besi"`).
  - Menyaring barang berdasarkan tombol kategori (*Logam & Besi*, *Kertas & Kardus*, *Botol & Kaca*, *Tembaga & Aluminium*, *Aki & Elektronik*, *Plastik*).

*Referensi tampilan:* [01-home.png](screenshots/01-home.png) dan [17-home-search.png](screenshots/17-home-search.png).

### 4.2 Verifikasi Nota QR Code (`/verifikasi`)
Digunakan untuk mengecek keaslian nota penimbangan maupun nota penjualan:
1. Buka menu **Verifikasi QR** di header halaman utama, atau langsung pindai QR Code pada nota memakai kamera HP (tautan `/verifikasi/<token>` akan terbuka otomatis).
2. Di halaman `/verifikasi`, Anda dapat:
   - Klik **Scan QR Kamera** untuk memindai QR Code secara langsung melalui kamera HP/laptop.
   - Atau ketik **Nomor Transaksi** / **Token QR** secara manual lalu klik **Cek**.
3. Sistem akan menampilkan status keaslian transaksi, tanggal, nama pemasok/pembeli, rincian item barang, catatan, dan total nilai transaksi.
4. Jika pengguna ingin membuka rincian di akunnya, tersedia tombol **Masuk ke Akun Saya** atau **Buka di Riwayat Akun Saya**.

*Referensi tampilan:* [02-verifikasi-qr.png](screenshots/02-verifikasi-qr.png).

---

## 5. Panduan Login & Keluar (Logout)

### 5.1 Masuk ke Sistem (`/login`)
1. Klik tombol **Masuk Sistem** pada halaman beranda atau buka `/login`.
2. Pilih peran pada sakelar (*Pemilik/Pengepul* atau *Pemasok*), masukkan **Username** dan **Password**, lalu klik **Masuk Sekarang**.
3. Untuk pengujian cepat, tersedia tombol isi otomatis akun demo di bagian bawah formulir.

*Referensi tampilan:* [03-login.png](screenshots/03-login.png).

### 5.2 Keluar dari Sistem (Logout)
1. Klik ikon **Keluar (Logout)** di pojok kanan atas bilah navigasi (Navbar).
2. Modal konfirmasi **Konfirmasi Keluar** akan muncul di tengah layar.
3. Klik **Ya, Keluar** untuk mengakhiri sesi dan kembali ke halaman login, atau **Batal** untuk membatalkan.

*Referensi tampilan:* [33-logout-modal.png](screenshots/33-logout-modal.png).

---

## 6. Panduan Pemilik / Admin Gudang

### 6.1 Dashboard Utama (`/dashboard`)
Menampilkan ringkasan operasional gudang secara real-time:
- **4 Kartu KPI:** Total Pemasok, Mitra Pembeli, Total Nilai Pembelian, dan Total Penjualan.
- **Grafik Batang Stok Gudang:** Menampilkan jumlah stok per barang (kg); arahkan kursor ke batang grafik untuk melihat detail harga beli dan harga jual.
- **Grafik Donat Proporsi Kategori:** Menampilkan distribusi stok per kategori barang.
- **Kartu Estimasi Keuntungan Kotor** dan daftar **Transaksi Pembelian & Penjualan Terbaru** serta **Akses Cepat Menu Master**.

*Referensi tampilan:* [04-dashboard.png](screenshots/04-dashboard.png).

### 6.2 Transaksi Pembelian / Timbang Masuk (`/pembelian` & `/pembelian/buat`)
Digunakan saat pengepul membeli dan menimbang barang bekas dari pemasok.

**Melihat Daftar & Nota Pembelian (`/pembelian`):**
1. Gunakan filter **Mulai Tanggal**, **Sampai Tanggal**, dan **Filter Pemasok**, lalu klik **Terapkan**.
2. Klik **Lihat Nota** pada baris transaksi untuk membuka rincian nota pembelian (nomor transaksi, pemasok, daftar barang, berat, harga satuan, total pembayaran) serta tombol **Cetak Nota**.

*Referensi tampilan:* [05-pembelian-list.png](screenshots/05-pembelian-list.png) dan [18-pembelian-nota-modal.png](screenshots/18-pembelian-nota-modal.png).

**Mencatat Transaksi Timbang Baru (`/pembelian/buat`):**
1. Klik **Catat Timbang Baru**.
2. Pilih **Pemasok / Penyetor** dan **Status Pembayaran Kasir** (*Lunas*, *Sebagian*, atau *Belum Lunas*).
3. Pada panel **Pilih Cepat Barang (Sekali Banyak Lintas Kategori)**, klik beberapa jenis barang sekaligus (misalnya *Besi*, *Kardus*, *Tembaga*) dari berbagai kategori, atau gunakan dropdown manual (**+ Tambah Baris Manual**).
4. Masukkan **Berat Timbang (kg)** pada masing-masing baris barang (harga beli satuan terisi otomatis dari harga master aktif dan dapat disesuaikan jika perlu).
5. Isi **Catatan Transaksi** bila ada (misal kondisi basah/potongan timbangan), periksa **Total Pembayaran**, lalu klik **Simpan & Cetak Bukti Nota QR**. Stok gudang bertambah otomatis.

*Referensi tampilan:* [06-pembelian-form.png](screenshots/06-pembelian-form.png).

### 6.3 Transaksi Penjualan ke Pabrik (`/penjualan` & `/penjualan/buat`)
Digunakan saat pengepul menjual dan mengirim barang stok gudang ke pabrik atau pengepul besar.
1. Buka menu **Penjualan (Pabrik)** (`/penjualan`) untuk melihat riwayat pengiriman dan nota penjualan.
2. Klik **Buat Penjualan Baru** (`/penjualan/buat`), pilih **Pembeli / Pabrik** dan status pembayaran, pilih barang yang tersedia stoknya, isi berat jual (kg), lalu simpan. Stok gudang akan berkurang otomatis sesuai berat yang terjual.

*Referensi tampilan:* [07-penjualan-list.png](screenshots/07-penjualan-list.png) dan [08-penjualan-form.png](screenshots/08-penjualan-form.png).

### 6.4 Kelola Stok Gudang (`/stok`)
1. Menampilkan total muatan fisik (kg), estimasi nilai aset stok, jumlah komoditas siap jual, serta tabel rincian stok per barang.
2. Jika diperlukan koreksi fisik (misal barang menyusut/rusak), klik tombol **Sesuaikan** pada barang terkait, masukkan **Jumlah Stok Baru (kg)** dan keterangan penyesuaian, lalu simpan.

*Referensi tampilan:* [09-stok.png](screenshots/09-stok.png) dan [20-stok-sesuaikan-modal.png](screenshots/20-stok-sesuaikan-modal.png).

### 6.5 Data Master Barang (`/barang`)
Mengelola daftar komoditas barang bekas beserta fotonya:
- **Cari & Filter:** Gunakan kotak pencarian nama/kode barang dan dropdown filter kategori.
- **Tambah Barang Baru:** Klik **Tambah Barang Baru**, isi nama barang, kategori, satuan (`kg`), harga beli/jual awal, deskripsi, dan unggah foto barang (opsional, JPG/PNG/WEBP/GIF maks. 3 MB).
- **Edit & Upload Foto Barang:** Klik ikon pensil (**Ubah & Upload Gambar**) pada baris barang untuk memperbarui data, status (*Aktif* / *Nonaktif*), atau mengganti/menghapus foto barang.
- **Hapus Barang:** Klik ikon tempat sampah lalu konfirmasi pada modal hapus (barang yang sudah pernah masuk transaksi tidak dapat dihapus demi menjaga integritas riwayat).

*Referensi tampilan:* [10-barang.png](screenshots/10-barang.png), [21-barang-search.png](screenshots/21-barang-search.png), [22-barang-tambah-modal.png](screenshots/22-barang-tambah-modal.png), [23-barang-edit-modal.png](screenshots/23-barang-edit-modal.png), dan [24-barang-hapus-modal.png](screenshots/24-barang-hapus-modal.png).

### 6.6 Kategori Barang (`/kategori`)
Menampilkan kartu kategori barang beserta jumlah komoditas di dalamnya. Admin dapat menambah kategori baru (**Tambah Kategori**), mengubah nama/deskripsi kategori melalui ikon edit, atau menghapus kategori yang belum memiliki barang.

*Referensi tampilan:* [11-kategori.png](screenshots/11-kategori.png), [25-kategori-tambah-modal.png](screenshots/25-kategori-tambah-modal.png), dan [26-kategori-edit-modal.png](screenshots/26-kategori-edit-modal.png).

### 6.7 Kelola Harga Master (`/harga`)
Mengatur harga beli (dari pemasok) dan harga jual (ke pabrik) dengan riwayat perubahan harga:
1. Klik **Perbarui Harga Barang**.
2. Pilih barang, masukkan **Harga Beli Baru** dan **Harga Jual Baru**, pilih tanggal mulai berlaku, lalu simpan.
3. Harga lama otomatis dinonaktifkan (`Tidak Aktif`) dan harga terbaru menjadi `Aktif` untuk transaksi berikutnya serta tampil di katalog publik.

*Referensi tampilan:* [12-harga.png](screenshots/12-harga.png) dan [27-harga-ubah-modal.png](screenshots/27-harga-ubah-modal.png).

### 6.8 Data Pemasok (`/pemasok`) & Data Pembeli / Pabrik (`/pembeli`)
- **Data Pemasok (`/pemasok`):** Mengelola data penyetor barang bekas (nama, telepon, alamat) serta dapat membuatkan akun login (`username` & `password`) agar pemasok bisa memantau riwayat setorannya sendiri.
- **Data Pembeli / Pabrik (`/pembeli`):** Mengelola data mitra pembeli (Pabrik Pengolahan / Pengepul Besar), nomor telepon, dan alamat pengiriman.

*Referensi tampilan:* [13-pemasok.png](screenshots/13-pemasok.png), [28-pemasok-search.png](screenshots/28-pemasok-search.png), [29-pemasok-tambah-modal.png](screenshots/29-pemasok-tambah-modal.png), [30-pemasok-edit-modal.png](screenshots/30-pemasok-edit-modal.png), [14-pembeli.png](screenshots/14-pembeli.png), [31-pembeli-tambah-modal.png](screenshots/31-pembeli-tambah-modal.png), dan [32-pembeli-edit-modal.png](screenshots/32-pembeli-edit-modal.png).

### 6.9 Laporan & Keuntungan (`/laporan`)
1. Pilih **Mulai Tanggal**, **Sampai Tanggal**, dan **Pilih Barang** (opsional), lalu klik **Tampilkan Laporan**.
2. Sistem menampilkan ringkasan **Total Pembelian (Pengeluaran)**, **Total Penjualan Pabrik (Pemasukan)**, dan **Estimasi Laba Kotor** (Selisih Penjualan dikurangi Pembelian), lengkap dengan tab **Rincian Pembelian** dan **Rincian Penjualan**.

*Referensi tampilan:* [15-laporan.png](screenshots/15-laporan.png).

### 6.10 Profil Akun (`/profil`)
Menampilkan informasi akun yang sedang login (nama, username, peran, dan status akun).

*Referensi tampilan:* [16-profil.png](screenshots/16-profil.png).

---

## 7. Panduan Pemasok (Penyetor Barang)

### 7.1 Dashboard Pemasok (`/dashboard`)
Menampilkan ringkasan pribadi pemasok: **Total Uang Diterima**, **Total Barang Disetor (kg)**, **Jumlah Transaksi**, serta daftar setoran timbang terbaru.

*Referensi tampilan:* [34-pemasok-dashboard.png](screenshots/34-pemasok-dashboard.png).

### 7.2 Riwayat Setoran & Nota QR Code (`/riwayat-saya`)
1. Buka menu **Riwayat Setoran Saya** di sidebar.
2. Klik **Lihat Nota** pada salah satu transaksi untuk melihat rincian barang yang disetor, total pembayaran, dan **QR Code verifikasi** yang dapat dipindai atau dicetak.

*Referensi tampilan:* [35-pemasok-riwayat.png](screenshots/35-pemasok-riwayat.png) dan [36-pemasok-nota-qr.png](screenshots/36-pemasok-nota-qr.png).

---

## 8. Pemecahan Masalah (Troubleshooting)

| Kendala | Penyebab Umum | Solusi |
| :--- | :--- | :--- |
| **Gagal terhubung ke server / database** | Layanan MySQL atau backend belum berjalan | Pastikan MySQL aktif di port `3306` dan jalankan `npm run dev` di folder `backend/` |
| **Scan QR dari HP tidak terbuka** | HP dan laptop berbeda jaringan Wi-Fi atau firewall memblokir port `3000`/`5000` | Hubungkan HP dan laptop ke Wi-Fi yang sama, lalu izinkan akses port `3000` & `5000` di Windows Firewall |
| **Kamera scanner QR tidak aktif** | Browser memblokir kamera pada akses non-HTTPS selain `localhost` | Gunakan fitur kamera HP bawaan / Google Lens untuk memindai QR Code, atau jalankan lewat `localhost`/HTTPS |
| **Foto barang tidak tampil** | File gambar lebih dari 3 MB atau format bukan JPG/PNG/WEBP/GIF | Kompres gambar di bawah 3 MB dan unggah ulang melalui menu **Data Barang** &rarr; tombol **Edit** |

