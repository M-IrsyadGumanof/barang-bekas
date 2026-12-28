const { pool } = require('../config/db');
const fs = require('fs');
const path = require('path');

const deleteImageFile = (gambarPath) => {
  if (!gambarPath) return;
  const fullPath = path.join(__dirname, '..', gambarPath.replace(/^\//, ''));
  if (fs.existsSync(fullPath)) {
    fs.unlink(fullPath, (err) => {
      if (err) console.error('Gagal menghapus file gambar:', err.message);
    });
  }
};

// FR-19, FR-22: Lihat & Cari Barang (beserta harga aktif & stok)
exports.getAll = async (req, res) => {
  try {
    const { q, kategori } = req.query;
    let sql = `
      SELECT b.*, kb.nama_kategori, 
             COALESCE(s.jumlah_stok, 0) as stok_tersedia,
             COALESCE(h.harga_beli, 0) as harga_beli,
             COALESCE(h.harga_jual, 0) as harga_jual,
             h.tanggal_mulai_berlaku as harga_berlaku_sejak
      FROM barang b
      JOIN kategori_barang kb ON b.id_kategori = kb.id_kategori
      LEFT JOIN stok s ON b.id_barang = s.id_barang
      LEFT JOIN harga h ON h.id_harga = (
        SELECT h2.id_harga
        FROM harga h2
        WHERE h2.id_barang = b.id_barang AND h2.status_harga = 'Aktif'
        ORDER BY h2.tanggal_mulai_berlaku DESC, h2.id_harga DESC
        LIMIT 1
      )
    `;
    const params = [];
    const conditions = [];

    if (q) {
      conditions.push('(b.nama_barang LIKE ? OR b.kode_barang LIKE ?)');
      params.push(`%${q}%`, `%${q}%`);
    }

    if (kategori) {
      conditions.push('b.id_kategori = ?');
      params.push(kategori);
    }

    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }

    sql += ' ORDER BY b.id_barang ASC';

    const [rows] = await pool.query(sql, params);
    return res.json({ success: true, data: rows });
  } catch (error) {
    console.error('Error getAll barang:', error);
    return res.status(500).json({ success: false, message: 'Gagal memuat data barang.' });
  }
};

// Tambah Barang baru + harga awal + stok 0
exports.create = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const { id_kategori, nama_barang, satuan, deskripsi, status, harga_beli, harga_jual } = req.body;
    const gambar = req.file ? `/uploads/barang/${req.file.filename}` : null;

    if (!id_kategori || !nama_barang) {
      if (gambar) deleteImageFile(gambar);
      return res.status(400).json({ success: false, message: 'Kategori dan nama barang wajib diisi.' });
    }

    await connection.beginTransaction();

    // Generate kode barang (BRG-XXX)
    const [[{ maxId }]] = await connection.query('SELECT COALESCE(MAX(id_barang), 0) + 1 as maxId FROM barang');
    const kode_barang = `BRG-${String(maxId).padStart(3, '0')}`;

    const [barangResult] = await connection.query(`
      INSERT INTO barang (id_kategori, kode_barang, nama_barang, satuan, deskripsi, gambar, status)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [id_kategori, kode_barang, nama_barang, satuan || 'kg', deskripsi || '', gambar, status || 'Aktif']);

    const id_barang = barangResult.insertId;

    // Inisialisasi stok = 0
    await connection.query('INSERT INTO stok (id_barang, jumlah_stok) VALUES (?, 0)', [id_barang]);

    // Jika harga beli & jual disertakan, buat riwayat harga master aktif
    if (harga_beli !== undefined || harga_jual !== undefined) {
      const today = new Date().toISOString().split('T')[0];
      await connection.query(`
        INSERT INTO harga (id_barang, harga_beli, harga_jual, tanggal_mulai_berlaku, status_harga)
        VALUES (?, ?, ?, ?, 'Aktif')
      `, [id_barang, Math.max(0, Number(harga_beli) || 0), Math.max(0, Number(harga_jual) || 0), today]);
    }

    await connection.commit();

    return res.status(201).json({
      success: true,
      message: 'Barang berhasil ditambahkan.',
      data: { id_barang, kode_barang, nama_barang, gambar }
    });

  } catch (error) {
    await connection.rollback();
    if (req.file) deleteImageFile(`/uploads/barang/${req.file.filename}`);
    console.error('Error create barang:', error);
    return res.status(500).json({ success: false, message: 'Gagal menambahkan barang: ' + error.message });
  } finally {
    connection.release();
  }
};

// Ubah Barang
exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const { id_kategori, nama_barang, satuan, deskripsi, status, hapus_gambar } = req.body;
    const newGambar = req.file ? `/uploads/barang/${req.file.filename}` : null;

    if (!id_kategori || !nama_barang) {
      if (newGambar) deleteImageFile(newGambar);
      return res.status(400).json({ success: false, message: 'Kategori dan nama barang wajib diisi.' });
    }

    const [existingRows] = await pool.query('SELECT gambar FROM barang WHERE id_barang = ?', [id]);
    if (existingRows.length === 0) {
      if (newGambar) deleteImageFile(newGambar);
      return res.status(404).json({ success: false, message: 'Barang tidak ditemukan.' });
    }

    const oldGambar = existingRows[0].gambar;
    let finalGambar = oldGambar;

    if (newGambar) {
      finalGambar = newGambar;
    } else if (hapus_gambar === 'true' || hapus_gambar === true) {
      finalGambar = null;
    }

    await pool.query(`
      UPDATE barang
      SET id_kategori = ?, nama_barang = ?, satuan = ?, deskripsi = ?, gambar = ?, status = ?
      WHERE id_barang = ?
    `, [id_kategori, nama_barang, satuan || 'kg', deskripsi || '', finalGambar, status || 'Aktif', id]);

    if (oldGambar && (newGambar || hapus_gambar === 'true' || hapus_gambar === true)) {
      deleteImageFile(oldGambar);
    }

    return res.json({ success: true, message: 'Data barang berhasil diperbarui.', data: { gambar: finalGambar } });
  } catch (error) {
    if (req.file) deleteImageFile(`/uploads/barang/${req.file.filename}`);
    console.error('Error update barang:', error);
    return res.status(500).json({ success: false, message: 'Gagal memperbarui barang.' });
  }
};

// Hapus Barang jika belum pernah ada transaksi
exports.remove = async (req, res) => {
  try {
    const { id } = req.params;

    const [[{ inBeli }]] = await pool.query(
      'SELECT COUNT(*) as inBeli FROM detail_transaksi_pembelian WHERE id_barang = ?',
      [id]
    );
    const [[{ inJual }]] = await pool.query(
      'SELECT COUNT(*) as inJual FROM detail_transaksi_penjualan WHERE id_barang = ?',
      [id]
    );
    const [[{ inPengolahan }]] = await pool.query(
      'SELECT COUNT(*) as inPengolahan FROM detail_pengolahan WHERE id_barang = ?',
      [id]
    );
    const [[{ inPengolahanInput }]] = await pool.query(
      'SELECT COUNT(*) as inPengolahanInput FROM pengolahan WHERE id_barang_input = ?',
      [id]
    );

    if (inBeli > 0 || inJual > 0 || inPengolahan > 0 || inPengolahanInput > 0) {
      return res.status(400).json({
        success: false,
        message: 'Barang tidak dapat dihapus karena sudah memiliki histori transaksi atau pengolahan.'
      });
    }

    const [existingRows] = await pool.query('SELECT gambar FROM barang WHERE id_barang = ?', [id]);
    const oldGambar = existingRows[0]?.gambar;

    await pool.query('DELETE FROM harga WHERE id_barang = ?', [id]);
    await pool.query('DELETE FROM stok WHERE id_barang = ?', [id]);
    await pool.query('DELETE FROM barang WHERE id_barang = ?', [id]);

    if (oldGambar) deleteImageFile(oldGambar);

    return res.json({ success: true, message: 'Barang berhasil dihapus.' });
  } catch (error) {
    console.error('Error delete barang:', error);
    return res.status(500).json({ success: false, message: 'Gagal menghapus barang.' });
  }
};

