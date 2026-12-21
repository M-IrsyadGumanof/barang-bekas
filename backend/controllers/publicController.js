const { pool } = require('../config/db');

// Halaman Publik: Daftar Harga Beli Transparan Terkini (BPMN To-Be)
exports.getPublicPriceList = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT b.id_barang, b.kode_barang, b.nama_barang, b.satuan, b.deskripsi, b.gambar,
             kb.nama_kategori,
             h.harga_beli, h.harga_jual, h.tanggal_mulai_berlaku
      FROM barang b
      JOIN kategori_barang kb ON b.id_kategori = kb.id_kategori
      JOIN harga h ON b.id_barang = h.id_barang AND h.status_harga = 'Aktif'
      WHERE b.status = 'Aktif'
      ORDER BY kb.nama_kategori ASC, b.nama_barang ASC
    `);

    return res.json({
      success: true,
      data: rows,
      info_usaha: {
        nama_usaha: 'K.A.G (Gudang Pengepul Barang Bekas)',
        pemilik: 'Muhammad Irsyad Gumanof',
        alamat: 'Pasaman Barat, Sumatera Barat',
        telepon: '0812-3456-7890',
        jam_operasional: 'Senin - Sabtu: 08:00 - 22:00 WIB'
      }
    });
  } catch (error) {
    console.error('Error getPublicPriceList:', error);
    return res.status(500).json({ success: false, message: 'Gagal memuat daftar harga publik.' });
  }
};

// Verifikasi Bukti Transaksi via QR Token atau Nomor Transaksi (Pembelian & Penjualan)
exports.verifyTransaction = async (req, res) => {
  try {
    let { token } = req.params;
    if (token && token.includes('/verifikasi/')) {
      token = token.split('/verifikasi/').pop();
    }
    token = decodeURIComponent(token || '').trim();

    // 1. Cari di transaksi_pembelian
    const [beliRows] = await pool.query(`
      SELECT tp.id_pembelian, tp.nomor_transaksi, tp.tanggal_transaksi,
             tp.total_pembelian AS total_transaksi, tp.total_pembelian,
             tp.status_pembayaran, tp.catatan,
             p.nama_pemasok, p.kode_pemasok, 'Pembelian' as jenis_transaksi
      FROM transaksi_pembelian tp
      JOIN pemasok p ON tp.id_pemasok = p.id_pemasok
      WHERE tp.qr_token = ? OR tp.nomor_transaksi = ?
    `, [token, token]);

    if (beliRows.length > 0) {
      const transaksi = beliRows[0];
      const [items] = await pool.query(`
        SELECT dtp.jumlah_berat, dtp.harga_beli_satuan as harga_satuan, dtp.subtotal,
               b.nama_barang, b.satuan, kb.nama_kategori
        FROM detail_transaksi_pembelian dtp
        JOIN barang b ON dtp.id_barang = b.id_barang
        JOIN kategori_barang kb ON b.id_kategori = kb.id_kategori
        WHERE dtp.id_pembelian = ?
      `, [transaksi.id_pembelian]);

      return res.json({
        success: true,
        valid: true,
        data: { ...transaksi, items }
      });
    }

    // 2. Cari di transaksi_penjualan
    const [jualRows] = await pool.query(`
      SELECT tj.id_penjualan, tj.nomor_transaksi, tj.tanggal_transaksi,
             tj.total_penjualan AS total_transaksi, tj.total_penjualan,
             tj.status_pembayaran, tj.catatan,
             pb.nama_pembeli, pb.kode_pembeli, 'Penjualan' as jenis_transaksi
      FROM transaksi_penjualan tj
      JOIN pembeli pb ON tj.id_pembeli = pb.id_pembeli
      WHERE tj.qr_token = ? OR tj.nomor_transaksi = ?
    `, [token, token]);

    if (jualRows.length > 0) {
      const transaksi = jualRows[0];
      const [items] = await pool.query(`
        SELECT dtj.jumlah_berat, dtj.harga_jual_satuan as harga_satuan, dtj.subtotal,
               b.nama_barang, b.satuan, kb.nama_kategori
        FROM detail_transaksi_penjualan dtj
        JOIN barang b ON dtj.id_barang = b.id_barang
        JOIN kategori_barang kb ON b.id_kategori = kb.id_kategori
        WHERE dtj.id_penjualan = ?
      `, [transaksi.id_penjualan]);

      return res.json({
        success: true,
        valid: true,
        data: { ...transaksi, items }
      });
    }

    return res.status(404).json({
      success: false,
      valid: false,
      message: 'Bukti transaksi dengan QR Token / Nomor tersebut tidak ditemukan atau tidak valid.'
    });

  } catch (error) {
    console.error('Error verifyTransaction:', error);
    return res.status(500).json({ success: false, message: 'Gagal memverifikasi transaksi.' });
  }
};

