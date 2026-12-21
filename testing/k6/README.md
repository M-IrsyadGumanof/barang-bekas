# Performance Testing K.A.G dengan Grafana k6

Pengujian performa REST API **Sistem Informasi Manajemen Transaksi dan Keuangan Pengepul Barang Bekas Berbasis Web (K.A.G)** menggunakan Grafana k6. Fokus pengujian: **alur Pemasok (user)** ketika banyak pengguna mengakses aplikasi secara bersamaan.

> Pengujian bersifat **read-only**: hanya `POST /api/auth/login` yang mengirim data. Tidak ada transaksi, stok, atau profil yang diubah.

---

## 1. Apa itu Grafana k6?

Grafana k6 adalah alat pengujian beban (load testing) open-source berbasis JavaScript. k6 mengirim request HTTP secara virtual (Virtual Users/VU), lalu mengukur waktu respons, throughput, tingkat kegagalan, dan memvalidasi isi respons.

---

## 2. Tujuan Pengujian

1. Memastikan endpoint utama berjalan normal (smoke).
2. Mengukur performa pada beban normal 5–20 pengguna (load).
3. Mengetahui titik penurunan performa saat beban naik (stress).
4. Menguji ketahanan saat terjadi lonjakan pengguna mendadak (spike).
5. Mengukur kestabilan jangka panjang dan indikasi penurunan performa (soak).
6. Memvalidasi target: **P95 < 1000 ms**, **error < 1%**, **checks > 99%**.

---

## 3. Instalasi k6 di Windows 11

Pilih salah satu:

```powershell
winget install k6 --source winget
```

atau

```powershell
choco install k6
```

Cek instalasi:

```powershell
k6 version
```

Jika `k6` belum dikenali, tutup dan buka ulang terminal, atau tambahkan folder instalasi k6 ke `PATH`.

---

## 4. Persiapan Backend dan Database

1. Aktifkan MySQL/MariaDB (XAMPP/Laragon/service).
2. Siapkan database dan data awal:
   ```powershell
   cd backend
   npm run db:init
   npm run dev
   ```
3. Pastikan health check berhasil:
   ```powershell
   Invoke-RestMethod http://localhost:5000/api/health
   ```
   `database_connected` harus `true`.
4. Akun seed untuk pengujian user:
   - Pemasok: `andi_pemasok` / `pemasok123`

Pengujian menargetkan **backend langsung** (`http://localhost:5000`), bukan frontend Vite, agar waktu respons API dan database terukur tanpa perantara proxy.

---

## 5. Konfigurasi Environment Variables

Kredensial **tidak** ditulis di dalam script. Atur lewat PowerShell:

```powershell
$env:K6_BASE_URL="http://localhost:5000"
$env:K6_PEMASOK_USERNAME="andi_pemasok"
$env:K6_PEMASOK_PASSWORD="pemasok123"
```

Contoh lengkap tersedia di `set-env.example.ps1`.

Variabel opsional:

| Variabel | Default | Keterangan |
|---|---|---|
| `K6_P95_MS` | `1000` | Target P95 seluruh request (ms) |
| `K6_ERROR_RATE` | `0.01` | Batas error rate (0.01 = 1%) |
| `K6_CHECKS_RATE` | `0.99` | Minimal persentase checks lolos |
| `K6_LOAD_MAX_VUS` | `20` | VU puncak load test |
| `K6_STRESS_MAX_VUS` | `50` | VU maksimum stress test |
| `K6_STRESS_STEP` | `10` | Kenaikan VU per tahap stress |
| `K6_SPIKE_PEAK_VUS` | `50` | VU puncak spike |
| `K6_SOAK_VUS` | `10` | VU soak test |
| `K6_SOAK_DURATION` | `10m` | Durasi stabil soak |
| `K6_THINK_TIME_MIN` / `MAX` | `0.5` / `1.5` | Jeda antar iterasi (detik) |

Setiap VU **login sekali** di iterasi pertamanya, lalu memakai token yang sama untuk request berikutnya. Ini mensimulasikan banyak user masuk bersamaan tanpa mengulang biaya bcrypt di setiap iterasi.

---

## 6. Endpoint yang Diuji

| Endpoint | Method | Auth | Peran |
|---|---|---|---|
| `/api/auth/login` | POST | Public | Login VU |
| `/api/auth/profile` | GET | JWT | Pemasok |
| `/api/dashboard/pemasok` | GET | JWT | Pemasok |
| `/api/pembelian/riwayat-saya` | GET | JWT | Pemasok |
| `/api/pembelian/:id` | GET | JWT | Pemasok (id dari riwayat) |
| `/api/public/prices` | GET | Public | Semua |
| `/api/public/verify/:token` | GET | Public | Verifikasi nomor transaksi |
| `/api/barang` | GET | JWT | Semua |
| `/api/kategori` | GET | JWT | Semua |
| `/api/health` | GET | Public | Semua |

Bobot alur per iterasi: dashboard 25%, riwayat 20%, harga publik 15%, profil 10%, detail 10%, barang 10%, verifikasi 5%, kategori 5%.

---

## 7. Cara Menjalankan Setiap Pengujian

Jalankan dari folder `testing/k6`:

```powershell
cd testing\k6

# 1. Smoke (1 VU, 30 detik)
k6 run scenarios/smoke-test.js

# 2. Load (5 -> 10 -> 20 VU)
k6 run scenarios/load-test.js

# 3. Stress (5 -> 10 -> 20 -> 30 -> 50 VU)
k6 run scenarios/stress-test.js

# 4. Spike (5 -> 50 -> 5 VU)
k6 run scenarios/spike-test.js

# 5. Soak (10 VU, ±12 menit)
k6 run scenarios/soak-test.js
```

Atau lewat npm script:

```powershell
npm run smoke
npm run load
```

Contoh menyesuaikan beban:

```powershell
$env:K6_LOAD_MAX_VUS="30"
k6 run scenarios/load-test.js
```

Stress test otomatis berhenti (`abortOnFail`) jika error rate melewati 10% selama 30 detik.

---

## 8. Menyimpan Hasil Pengujian

Gunakan `--summary-export` agar hasil tersimpan sebagai JSON:

```powershell
k6 run --summary-export reports/smoke-2026-12-21.json scenarios/smoke-test.js
```

Contoh untuk load test:

```powershell
k6 run --summary-export reports/load-2026-12-21.json scenarios/load-test.js
```

Nama file disarankan memuat jenis test dan tanggal. Folder `reports/` sudah disediakan.

Opsi tambahan:

- `--out json=reports/load-raw.json` untuk data mentah per request.
- `--out csv=reports/load.csv` untuk diolah di Excel.

---

## 9. Cara Membaca Hasil

Metrik utama pada ringkasan k6:

| Metrik | Arti |
|---|---|
| `http_req_duration` | Waktu respons (avg, med, p90, p95, p99) |
| `http_req_failed` | Persentase request gagal (non-2xx/3xx) |
| `http_reqs` | Total request dan throughput (req/s) |
| `iterations` | Jumlah iterasi alur user selesai |
| `vus` | Virtual Users aktif |
| `checks` | Persentase validasi lolos |
| `data_received` / `data_sent` | Volume data jaringan |

Cara membaca:

1. `✓`/`✗` pada threshold menunjukkan lulus/gagal — jangan dimanipulasi.
2. Lihat P95, bukan hanya rata-rata; P95 menggambarkan pengalaman pengguna.
3. Bandingkan error rate dan P95 antar tahap VU (load/stress) untuk melihat titik jenuh.
4. Perhatikan metrik per endpoint (tag `name`) untuk menemukan endpoint terberat.
5. Pada spike, lihat berapa lama P95 kembali normal setelah lonjakan.
6. Pada soak, bandingkan P95 awal vs akhir; kenaikan terus-menerus dapat mengindikasikan kebocoran memori atau query yang makin lambat.
7. Pantau CPU/RAM proses backend (Task Manager) selama soak; k6 tidak mengukur memori server.

Catatan: `GET /api/health` melakukan ping database setiap request, sehingga kegagalan `database terhubung` menandakan masalah koneksi DB.

---

## 10. Membuat Laporan

1. Jalankan pengujian dan simpan JSON ke `reports/`.
2. Salin `reports/LAPORAN_TEMPLATE.md` menjadi file baru, mis. `reports/LAPORAN-2026-12-21.md`.
3. Isi tabel dengan angka **aktual** dari ringkasan k6.
4. Tulis analisis: endpoint paling lambat, endpoint dengan error tertinggi, pengaruh penambahan VU, dugaan bottleneck, dan rekomendasi.
5. Lampirkan file JSON hasil pengujian.

Jangan menulis angka fiktif. Jika threshold gagal, laporkan apa adanya.

---

## 11. Struktur Folder

```
testing/k6/
├── config/environment.js       # base URL, endpoint, kredensial env, threshold, stages
├── helpers/auth.js             # login per VU + header Bearer
├── helpers/checks.js           # validasi status/JSON/struktur respons
├── helpers/flows.js            # alur pemasok & bobot endpoint
├── scenarios/shared-options.js # opsi & threshold bersama
├── scenarios/smoke-test.js
├── scenarios/load-test.js
├── scenarios/stress-test.js
├── scenarios/spike-test.js
├── scenarios/soak-test.js
├── reports/                    # hasil JSON + template laporan
├── set-env.example.ps1
├── package.json
└── README.md
```

---

## 12. Catatan Keamanan & Integritas Data

- Tidak menguji endpoint DELETE/POST yang mengubah data.
- Tidak menyimpan password/token ke terminal, file, atau laporan.
- Tidak melakukan pengujian ke server produksi tanpa izin.
- Jika database transaksi kosong, alur detail/verifikasi dilewati secara aman; validasi struktur list tetap dijalankan.
