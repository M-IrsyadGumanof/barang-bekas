const { pool } = require('../config/db');
const {
  getRingkasanStok,
  lengkapiStatusStok,
  sinkronisasiNotifikasiBarang,
  toNumber
} = require('../services/stokStatusService');

// FR-36, FR-37, FR-38: Kelola dan Pantau Stok Barang
exports.getAllStok = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT s.id_stok, s.id_barang, COALESCE(s.jumlah_stok, 0) AS jumlah_stok, s.updated_at,
             b.kode_barang, b.nama_barang, b.satuan, b.status as status_barang,
             kb.nama_kategori,
             h.harga_beli as harga_beli_aktif,
             h.harga_jual as harga_jual_aktif,
             (COALESCE(s.jumlah_stok, 0) * COALESCE(h.harga_beli, 0)) as nilai_aset_stok,
             bs.batas_peringatan, bs.batas_maksimum, bs.updated_at AS batas_updated_at
      FROM barang b
      LEFT JOIN stok s ON s.id_barang = b.id_barang
      LEFT JOIN batas_stok bs ON bs.id_barang = b.id_barang
      JOIN kategori_barang kb ON b.id_kategori = kb.id_kategori
      LEFT JOIN harga h ON b.id_barang = h.id_barang AND h.status_harga = 'Aktif'
      WHERE b.status = 'Aktif'
      ORDER BY COALESCE(s.jumlah_stok, 0) DESC, b.nama_barang ASC
    `);

    const data = rows.map(lengkapiStatusStok);
    let totalKg = 0;
    let totalAsetNilai = 0;
    data.forEach(r => {
      totalKg += toNumber(r.jumlah_stok);
      totalAsetNilai += toNumber(r.nilai_aset_stok);
    });

    return res.json({
      success: true,
      data,
      summary: {
        total_stok_kg: Math.round((totalKg + Number.EPSILON) * 100) / 100,
        total_nilai_aset: totalAsetNilai,
        total_item_barang: data.length
      }
    });
  } catch (error) {
    console.error('Error getAllStok:', error);
    return res.status(500).json({ success: false, message: 'Gagal memuat data stok.' });
  }
};

// Ringkasan status stok untuk navbar, dashboard, dan halaman notifikasi.
exports.getRingkasan = async (req, res) => {
  try {
    const { ringkasan, peringatan } = await getRingkasanStok(pool);
    return res.json({
      success: true,
      data: {
        ringkasan,
        peringatan
      }
    });
  } catch (error) {
    console.error('Error getRingkasan stok:', error);
    return res.status(500).json({ success: false, message: 'Gagal memuat ringkasan status stok.' });
  }
};

// Penyesuaian stok manual (Opname / Koreksi fisik) jika diperlukan
exports.adjustStok = async (req, res) => {
  const connection = await pool.getConnection();
  let inTransaction = false;
  try {
    const { id_barang, jumlah_stok_baru } = req.body;

    if (!id_barang || jumlah_stok_baru === undefined || jumlah_stok_baru === null || jumlah_stok_baru === '') {
      return res.status(400).json({ success: false, message: 'Barang dan jumlah stok baru wajib diisi.' });
    }

    const idBarang = Number(id_barang);
    const stokBaru = Number(jumlah_stok_baru);
    if (!Number.isInteger(idBarang) || idBarang <= 0) {
      return res.status(400).json({ success: false, message: 'Barang tidak valid.' });
    }
    if (!Number.isFinite(stokBaru)) {
      return res.status(400).json({ success: false, message: 'Jumlah stok baru harus berupa angka.' });
    }
    if (stokBaru < 0) {
      return res.status(400).json({ success: false, message: 'Stok tidak boleh bernilai negatif (FR-38, BR-12).' });
    }
    if (stokBaru > 99999999.99) {
      return res.status(400).json({ success: false, message: 'Jumlah stok baru terlalu besar.' });
    }

    await connection.beginTransaction();
    inTransaction = true;

    const [barangRows] = await connection.query(
      'SELECT id_barang FROM barang WHERE id_barang = ? FOR UPDATE',
      [idBarang]
    );
    if (barangRows.length === 0) {
      await connection.rollback();
      inTransaction = false;
      return res.status(404).json({ success: false, message: 'Barang tidak ditemukan.' });
    }

    const stokBulat = Math.round((stokBaru + Number.EPSILON) * 100) / 100;
    await connection.query(`
      INSERT INTO stok (id_barang, jumlah_stok)
      VALUES (?, ?)
      ON DUPLICATE KEY UPDATE jumlah_stok = VALUES(jumlah_stok)
    `, [idBarang, stokBulat]);

    const item = await sinkronisasiNotifikasiBarang(connection, idBarang);

    await connection.commit();
    inTransaction = false;

    return res.json({
      success: true,
      message: 'Stok barang berhasil disesuaikan.',
      data: {
        id_barang: idBarang,
        jumlah_stok: stokBulat,
        status_stok: item?.status_stok || null,
        persentase_pemakaian: item?.persentase_pemakaian ?? null
      }
    });
  } catch (error) {
    if (inTransaction) {
      try { await connection.rollback(); } catch (rollbackError) {
        console.error('Rollback gagal adjustStok:', rollbackError);
      }
    }
    console.error('Error adjustStok:', error);
    return res.status(500).json({ success: false, message: 'Gagal menyesuaikan stok.' });
  } finally {
    connection.release();
  }
};

// Ubah batas peringatan & maksimum stok per barang (khusus admin/pemilik).
exports.updateBatas = async (req, res) => {
  const connection = await pool.getConnection();
  let inTransaction = false;
  try {
    const idBarang = Number(req.params.id_barang);
    if (!Number.isInteger(idBarang) || idBarang <= 0) {
      return res.status(400).json({ success: false, message: 'ID barang tidak valid.' });
    }

    const { batas_peringatan, batas_maksimum } = req.body;
    const peringatan = Number(batas_peringatan);
    const maksimum = Number(batas_maksimum);

    if (batas_peringatan === undefined || batas_peringatan === null || batas_peringatan === ''
      || batas_maksimum === undefined || batas_maksimum === null || batas_maksimum === '') {
      return res.status(400).json({ success: false, message: 'Batas peringatan dan batas maksimum wajib diisi.' });
    }
    if (!Number.isFinite(peringatan) || !Number.isFinite(maksimum)) {
      return res.status(400).json({ success: false, message: 'Batas stok harus berupa angka.' });
    }
    if (peringatan <= 0 || maksimum <= 0) {
      return res.status(400).json({ success: false, message: 'Batas stok harus lebih besar dari 0.' });
    }
    if (peringatan >= maksimum) {
      return res.status(400).json({ success: false, message: 'Batas peringatan harus lebih kecil dari batas maksimum.' });
    }
    if (maksimum > 99999999.99 || peringatan > 99999999.99) {
      return res.status(400).json({ success: false, message: 'Batas stok terlalu besar.' });
    }

    const peringatanBulat = Math.round((peringatan + Number.EPSILON) * 100) / 100;
    const maksimumBulat = Math.round((maksimum + Number.EPSILON) * 100) / 100;

    await connection.beginTransaction();
    inTransaction = true;

    const [barangRows] = await connection.query(
      'SELECT id_barang FROM barang WHERE id_barang = ? FOR UPDATE',
      [idBarang]
    );
    if (barangRows.length === 0) {
      await connection.rollback();
      inTransaction = false;
      return res.status(404).json({ success: false, message: 'Barang tidak ditemukan.' });
    }

    await connection.query(`
      INSERT INTO batas_stok (id_barang, batas_peringatan, batas_maksimum, updated_by)
      VALUES (?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        batas_peringatan = VALUES(batas_peringatan),
        batas_maksimum = VALUES(batas_maksimum),
        updated_by = VALUES(updated_by)
    `, [idBarang, peringatanBulat, maksimumBulat, req.user.id_user]);

    const item = await sinkronisasiNotifikasiBarang(connection, idBarang);

    await connection.commit();
    inTransaction = false;

    return res.json({
      success: true,
      message: 'Batas stok berhasil disimpan.',
      data: {
        id_barang: idBarang,
        batas_peringatan: peringatanBulat,
        batas_maksimum: maksimumBulat,
        jumlah_stok: item?.jumlah_stok ?? 0,
        status_stok: item?.status_stok || null,
        persentase_pemakaian: item?.persentase_pemakaian ?? null
      }
    });
  } catch (error) {
    if (inTransaction) {
      try { await connection.rollback(); } catch (rollbackError) {
        console.error('Rollback gagal updateBatas:', rollbackError);
      }
    }
    console.error('Error updateBatas stok:', error);
    return res.status(500).json({ success: false, message: 'Gagal menyimpan batas stok.' });
  } finally {
    connection.release();
  }
};
