const { pool } = require('../config/db');
const { getRingkasanStok } = require('../services/stokStatusService');

const formatRupiahNotif = (val) => 'Rp ' + (Number(val) || 0).toLocaleString('id-ID');

/**
 * Dashboard Pemilik/Pengepul (FR-05, FR-51)
 */
exports.getPemilikDashboard = async (req, res) => {
  try {
    // 1. Jumlah Pemasok
    const [[{ total_pemasok }]] = await pool.query('SELECT COUNT(*) as total_pemasok FROM pemasok');

    // 2. Jumlah Pembeli
    const [[{ total_pembeli }]] = await pool.query('SELECT COUNT(*) as total_pembeli FROM pembeli');

    // 3. Jumlah Jenis Barang
    const [[{ total_barang }]] = await pool.query("SELECT COUNT(*) as total_barang FROM barang WHERE status = 'Aktif'");

    // 4. Total Stok Barang (kg)
    const [[{ total_stok_kg }]] = await pool.query('SELECT COALESCE(SUM(jumlah_stok), 0) as total_stok_kg FROM stok');

    // 5. Total Transaksi Pembelian & Nilai Pembelian (Pengeluaran)
    const [[pembelianStats]] = await pool.query(`
      SELECT COUNT(*) as total_transaksi_pembelian, 
             COALESCE(SUM(total_pembelian), 0) as total_nilai_pembelian
      FROM transaksi_pembelian 
      WHERE status_transaksi = 'Selesai'
    `);

    // 6. Total Transaksi Penjualan & Nilai Penjualan (Pendapatan)
    const [[penjualanStats]] = await pool.query(`
      SELECT COUNT(*) as total_transaksi_penjualan, 
             COALESCE(SUM(total_penjualan), 0) as total_nilai_penjualan
      FROM transaksi_penjualan 
      WHERE status_transaksi = 'Selesai'
    `);

    // 7. Perkiraan Keuntungan Kotor (FR-51: Penjualan - Pembelian)
    const total_nilai_penjualan = parseFloat(penjualanStats.total_nilai_penjualan);
    const total_nilai_pembelian = parseFloat(pembelianStats.total_nilai_pembelian);
    const perkiraan_keuntungan = total_nilai_penjualan - total_nilai_pembelian;

    // 8. Transaksi Pembelian Terbaru (5 transaksi)
    const [pembelianTerbaru] = await pool.query(`
      SELECT tp.id_pembelian, tp.nomor_transaksi, tp.tanggal_transaksi, 
             tp.total_pembelian, tp.status_pembayaran, p.nama_pemasok
      FROM transaksi_pembelian tp
      JOIN pemasok p ON tp.id_pemasok = p.id_pemasok
      ORDER BY tp.tanggal_transaksi DESC LIMIT 5
    `);

    // 9. Transaksi Penjualan Terbaru (5 transaksi)
    const [penjualanTerbaru] = await pool.query(`
      SELECT tp.id_penjualan, tp.nomor_transaksi, tp.tanggal_transaksi, 
             tp.total_penjualan, tp.status_pembayaran, pb.nama_pembeli
      FROM transaksi_penjualan tp
      JOIN pembeli pb ON tp.id_pembeli = pb.id_pembeli
      ORDER BY tp.tanggal_transaksi DESC LIMIT 5
    `);

    // 10. Ringkasan Stok per Barang
    const [stokBarang] = await pool.query(`
      SELECT b.id_barang, b.nama_barang, b.satuan, s.jumlah_stok, kb.nama_kategori,
             h.harga_beli, h.harga_jual
      FROM stok s
      JOIN barang b ON s.id_barang = b.id_barang
      JOIN kategori_barang kb ON b.id_kategori = kb.id_kategori
      LEFT JOIN harga h ON b.id_barang = h.id_barang AND h.status_harga = 'Aktif'
      ORDER BY s.jumlah_stok DESC
    `);

    // 11. Ringkasan status stok (sumber perhitungan yang sama dengan navbar & halaman stok)
    const { ringkasan, peringatan } = await getRingkasanStok(pool);

    // 12. Aktivitas stok terbaru dari transaksi & pengolahan nyata
    const [aktivitasRows] = await pool.query(`
      SELECT * FROM (
        SELECT 'Pembelian' AS tipe, tp.tanggal_transaksi AS waktu, tp.nomor_transaksi,
               p.nama_pemasok AS nama_pihak, b.id_barang, b.nama_barang, b.satuan,
               dtp.jumlah_berat AS jumlah, 'masuk' AS arah
        FROM detail_transaksi_pembelian dtp
        JOIN transaksi_pembelian tp ON dtp.id_pembelian = tp.id_pembelian
        JOIN pemasok p ON tp.id_pemasok = p.id_pemasok
        JOIN barang b ON dtp.id_barang = b.id_barang
        WHERE tp.status_transaksi = 'Selesai'

        UNION ALL

        SELECT 'Penjualan' AS tipe, tp.tanggal_transaksi AS waktu, tp.nomor_transaksi,
               pb.nama_pembeli AS nama_pihak, b.id_barang, b.nama_barang, b.satuan,
               dtj.jumlah_berat AS jumlah, 'keluar' AS arah
        FROM detail_transaksi_penjualan dtj
        JOIN transaksi_penjualan tp ON dtj.id_penjualan = tp.id_penjualan
        JOIN pembeli pb ON tp.id_pembeli = pb.id_pembeli
        JOIN barang b ON dtj.id_barang = b.id_barang
        WHERE tp.status_transaksi = 'Selesai'

        UNION ALL

        SELECT 'Pengolahan' AS tipe, COALESCE(p.confirmed_at, p.tanggal_pengolahan) AS waktu,
               p.nomor_pengolahan, 'Proses Sortir' AS nama_pihak, b.id_barang, b.nama_barang,
               b.satuan, p.berat_input AS jumlah, 'keluar' AS arah
        FROM pengolahan p
        JOIN barang b ON p.id_barang_input = b.id_barang
        WHERE p.status_pengolahan = 'Selesai'

        UNION ALL

        SELECT 'Pengolahan' AS tipe, COALESCE(p.confirmed_at, p.tanggal_pengolahan) AS waktu,
               p.nomor_pengolahan, 'Hasil Sortir' AS nama_pihak, b.id_barang, b.nama_barang,
               b.satuan, dp.berat AS jumlah, 'masuk' AS arah
        FROM detail_pengolahan dp
        JOIN pengolahan p ON dp.id_pengolahan = p.id_pengolahan
        JOIN barang b ON dp.id_barang = b.id_barang
        WHERE p.status_pengolahan = 'Selesai' AND dp.kategori_hasil = 'Barang Jual'
      ) aktivitas
      ORDER BY aktivitas.waktu DESC, aktivitas.nomor_transaksi DESC
      LIMIT 10
    `);

    const aktivitasStokTerbaru = aktivitasRows.map(row => ({
      ...row,
      jumlah: parseFloat(row.jumlah) || 0
    }));

    return res.json({
      success: true,
      data: {
        total_pemasok,
        total_pembeli,
        total_barang,
        total_stok_kg: parseFloat(total_stok_kg),
        total_transaksi_pembelian: pembelianStats.total_transaksi_pembelian,
        total_nilai_pembelian,
        total_transaksi_penjualan: penjualanStats.total_transaksi_penjualan,
        total_nilai_penjualan,
        perkiraan_keuntungan,
        pembelian_terbaru: pembelianTerbaru,
        penjualan_terbaru: penjualanTerbaru,
        stok_barang: stokBarang,
        ringkasan_stok: ringkasan,
        peringatan_stok: peringatan,
        aktivitas_stok_terbaru: aktivitasStokTerbaru
      }
    });

  } catch (error) {
    console.error('Error getPemilikDashboard:', error);
    return res.status(500).json({ success: false, message: 'Gagal memuat ringkasan dashboard.' });
  }
};

/**
 * Dashboard Pemasok (FR-06)
 */
exports.getPemasokDashboard = async (req, res) => {
  try {
    const idPemasok = req.user.id_pemasok;
    if (!idPemasok) {
      return res.status(403).json({ success: false, message: 'Akun ini tidak terikat pada data pemasok.' });
    }

    // 1. Data Pemasok
    const [[pemasokInfo]] = await pool.query('SELECT * FROM pemasok WHERE id_pemasok = ?', [idPemasok]);

    // 2. Statistik Transaksi Pemasok
    const [[stats]] = await pool.query(`
      SELECT 
        COUNT(tp.id_pembelian) as total_transaksi,
        COALESCE(SUM(tp.total_pembelian), 0) as total_nilai_transaksi
      FROM transaksi_pembelian tp
      WHERE tp.id_pemasok = ? AND tp.status_transaksi = 'Selesai'
    `, [idPemasok]);

    // 3. Total Berat Barang (kg) yang telah disetor
    const [[beratStats]] = await pool.query(`
      SELECT COALESCE(SUM(dtp.jumlah_berat), 0) as total_berat_kg
      FROM detail_transaksi_pembelian dtp
      JOIN transaksi_pembelian tp ON dtp.id_pembelian = tp.id_pembelian
      WHERE tp.id_pemasok = ? AND tp.status_transaksi = 'Selesai'
    `, [idPemasok]);

    // 4. Riwayat Transaksi Terbaru Pemasok (FR-33)
    const [transaksiTerbaru] = await pool.query(`
      SELECT id_pembelian, nomor_transaksi, tanggal_transaksi, total_pembelian, 
             status_transaksi, status_pembayaran, qr_token
      FROM transaksi_pembelian
      WHERE id_pemasok = ?
      ORDER BY tanggal_transaksi DESC
      LIMIT 10
    `, [idPemasok]);

    // 5. Grafik Pendapatan Bulanan (6 bulan terakhir termasuk bulan berjalan)
    const now = new Date();
    const monthBuckets = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      monthBuckets.push({ key, label: d.toLocaleDateString('id-ID', { month: 'short' }) });
    }
    const startMonth = new Date(now.getFullYear(), now.getMonth() - 5, 1);
    const startDate = `${startMonth.getFullYear()}-${String(startMonth.getMonth() + 1).padStart(2, '0')}-01`;

    const [pendapatanRows] = await pool.query(`
      SELECT DATE_FORMAT(tanggal_transaksi, '%Y-%m') as bulan,
             COALESCE(SUM(total_pembelian), 0) as total
      FROM transaksi_pembelian
      WHERE id_pemasok = ? AND status_transaksi = 'Selesai'
        AND tanggal_transaksi >= ?
      GROUP BY DATE_FORMAT(tanggal_transaksi, '%Y-%m')
    `, [idPemasok, startDate]);

    const pendapatanMap = {};
    pendapatanRows.forEach(row => {
      pendapatanMap[row.bulan] = parseFloat(row.total) || 0;
    });
    const pendapatanBulanan = monthBuckets.map(m => ({
      key: m.key,
      label: m.label,
      total: pendapatanMap[m.key] || 0
    }));

    // 6. Statistik Jenis Barang yang disetor
    const [statistikBarang] = await pool.query(`
      SELECT b.id_barang, b.nama_barang, b.satuan, kb.nama_kategori,
             COALESCE(SUM(dtp.jumlah_berat), 0) as total_berat,
             COUNT(DISTINCT tp.id_pembelian) as total_transaksi,
             COALESCE(SUM(dtp.subtotal), 0) as total_nilai
      FROM detail_transaksi_pembelian dtp
      JOIN transaksi_pembelian tp ON dtp.id_pembelian = tp.id_pembelian
      JOIN barang b ON dtp.id_barang = b.id_barang
      JOIN kategori_barang kb ON b.id_kategori = kb.id_kategori
      WHERE tp.id_pemasok = ? AND tp.status_transaksi = 'Selesai'
      GROUP BY b.id_barang, b.nama_barang, b.satuan, kb.nama_kategori
      ORDER BY total_berat DESC
      LIMIT 6
    `, [idPemasok]);

    const statistikBarangFormatted = statistikBarang.map(row => ({
      ...row,
      total_berat: parseFloat(row.total_berat),
      total_nilai: parseFloat(row.total_nilai),
      total_transaksi: Number(row.total_transaksi)
    }));

    // 7. Ringkasan Transaksi (status pembayaran & transaksi terakhir)
    const [[statusCounts]] = await pool.query(`
      SELECT
        COUNT(*) as total_semua,
        SUM(CASE WHEN status_transaksi = 'Dibatalkan' THEN 1 ELSE 0 END) as total_dibatalkan,
        SUM(CASE WHEN status_transaksi = 'Selesai' AND status_pembayaran = 'Lunas' THEN 1 ELSE 0 END) as total_lunas,
        SUM(CASE WHEN status_transaksi = 'Selesai' AND status_pembayaran = 'Sebagian' THEN 1 ELSE 0 END) as total_sebagian,
        SUM(CASE WHEN status_transaksi = 'Selesai' AND status_pembayaran = 'Belum Lunas' THEN 1 ELSE 0 END) as total_belum_lunas
      FROM transaksi_pembelian
      WHERE id_pemasok = ?
    `, [idPemasok]);

    const totalTransaksiSelesai = Number(stats.total_transaksi) || 0;
    const totalNilaiSelesai = parseFloat(stats.total_nilai_transaksi) || 0;
    const ringkasan = {
      total_semua: Number(statusCounts.total_semua) || 0,
      total_lunas: Number(statusCounts.total_lunas) || 0,
      total_sebagian: Number(statusCounts.total_sebagian) || 0,
      total_belum_lunas: Number(statusCounts.total_belum_lunas) || 0,
      total_dibatalkan: Number(statusCounts.total_dibatalkan) || 0,
      rata_rata: totalTransaksiSelesai > 0 ? totalNilaiSelesai / totalTransaksiSelesai : 0,
      transaksi_terakhir: transaksiTerbaru.length > 0 ? transaksiTerbaru[0] : null
    };

    // 8. Informasi dan Notifikasi (diturunkan dari transaksi terbaru)
    const notifikasi = [];
    const nowMs = Date.now();
    const statusLabel = {
      'Belum Lunas': 'belum lunas',
      'Sebagian': 'dibayar sebagian'
    };

    transaksiTerbaru.forEach(t => {
      const nominal = formatRupiahNotif(t.total_pembelian);
      const tanggal = t.tanggal_transaksi;
      const createdMs = new Date(tanggal).getTime();
      const isRecent = !Number.isNaN(createdMs) && (nowMs - createdMs) <= 3 * 24 * 60 * 60 * 1000;

      if (t.status_transaksi === 'Dibatalkan') {
        notifikasi.push({
          tipe: 'warning',
          judul: 'Transaksi dibatalkan',
          pesan: `Transaksi ${t.nomor_transaksi} senilai ${nominal} telah dibatalkan.`,
          tanggal,
          nomor_transaksi: t.nomor_transaksi,
          id_pembelian: t.id_pembelian
        });
        return;
      }

      if (t.status_pembayaran === 'Belum Lunas' || t.status_pembayaran === 'Sebagian') {
        notifikasi.push({
          tipe: 'warning',
          judul: t.status_pembayaran === 'Belum Lunas' ? 'Pembayaran belum lunas' : 'Pembayaran sebagian',
          pesan: `Transaksi ${t.nomor_transaksi} senilai ${nominal} masih ${statusLabel[t.status_pembayaran]}.`,
          tanggal,
          nomor_transaksi: t.nomor_transaksi,
          id_pembelian: t.id_pembelian
        });
        return;
      }

      if (isRecent) {
        notifikasi.push({
          tipe: 'info',
          judul: 'Transaksi baru tercatat',
          pesan: `Setoran ${t.nomor_transaksi} senilai ${nominal} telah dicatat.`,
          tanggal,
          nomor_transaksi: t.nomor_transaksi,
          id_pembelian: t.id_pembelian
        });
        return;
      }

      notifikasi.push({
        tipe: 'success',
        judul: 'Pembayaran lunas diterima',
        pesan: `Transaksi ${t.nomor_transaksi} senilai ${nominal} telah lunas.`,
        tanggal,
        nomor_transaksi: t.nomor_transaksi,
        id_pembelian: t.id_pembelian
      });
    });

    notifikasi.sort((a, b) => new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime());

    return res.json({
      success: true,
      data: {
        pemasok: pemasokInfo,
        total_transaksi: stats.total_transaksi,
        total_nilai_transaksi: parseFloat(stats.total_nilai_transaksi),
        total_berat_kg: parseFloat(beratStats.total_berat_kg),
        transaksi_terbaru: transaksiTerbaru,
        pendapatan_bulanan: pendapatanBulanan,
        statistik_barang: statistikBarangFormatted,
        ringkasan,
        notifikasi: notifikasi.slice(0, 6)
      }
    });

  } catch (error) {
    console.error('Error getPemasokDashboard:', error);
    return res.status(500).json({ success: false, message: 'Gagal memuat dashboard pemasok.' });
  }
};

