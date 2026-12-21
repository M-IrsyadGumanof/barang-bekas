# Laporan Hasil Performance Testing

> Template ini diisi dari hasil eksekusi **nyata**. Jangan menulis angka perkiraan.

## 1. Identitas Pengujian

| Item | Keterangan |
|---|---|
| Nama aplikasi | Sistem Informasi Manajemen Transaksi dan Keuangan Pengepul Barang Bekas Berbasis Web (K.A.G) |
| Tanggal pengujian | |
| Lingkungan | Lokal (Windows 11) |
| Versi k6 | |
| Spesifikasi perangkat | CPU: ; RAM: ; Storage: |
| Backend | Node.js versi ; Express.js ; port |
| Database | MySQL/MariaDB versi ; nama database |
| Akun uji | Pemasok (kredensial tidak ditulis di laporan) |
| Endpoint yang diuji | Login, profil, dashboard pemasok, riwayat, detail, harga publik, verifikasi, barang, kategori, health |

## 2. Hasil Pengujian

| Jenis Testing | VU | Durasi | Average (ms) | P95 (ms) | Error Rate | Status |
|---|---:|---|---:|---:|---:|---|
| Smoke | 1 | 30s | | | | |
| Load | 20 | | | | | |
| Stress | 50 | | | | | |
| Spike | 5 → 50 → 5 | | | | | |
| Soak | 10 | | | | | |

Status mengikuti threshold:

- P95 < 1000 ms (dashboard pemasok < 1500 ms)
- Error rate < 1%
- Checks > 99%

## 3. Metrik per Endpoint

| Endpoint | P95 (ms) | Error Rate | Jumlah Request |
|---|---:|---:|---:|
| POST /api/auth/login | | | |
| GET /api/auth/profile | | | |
| GET /api/dashboard/pemasok | | | |
| GET /api/pembelian/riwayat-saya | | | |
| GET /api/pembelian/:id | | | |
| GET /api/public/prices | | | |
| GET /api/public/verify/:token | | | |
| GET /api/barang | | | |
| GET /api/kategori | | | |
| GET /api/health | | | |

## 4. Analisis

- Endpoint dengan response time tertinggi:
- Endpoint dengan error rate tertinggi:
- Pengaruh peningkatan virtual users:
- Kemampuan sistem menangani beban:
- Kemungkinan bottleneck (backend/database):
- Recovery setelah spike:
- Indikasi penurunan performa pada soak test:

## 5. Rekomendasi Optimasi

1.
2.
3.

## 6. Lampiran

- Berkas ringkasan JSON: `reports/<nama-file>.json`
- Perintah eksekusi:
  ```powershell
  k6 run scenarios/load-test.js
  ```
- Catatan: seluruh pengujian bersifat read-only (hanya login yang POST) dan tidak mengubah data aplikasi.
