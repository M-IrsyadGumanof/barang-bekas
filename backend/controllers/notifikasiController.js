const { pool } = require('../config/db');
const { STATUS_ALERT, hitungStatusStok, toNumber } = require('../services/stokStatusService');

const SELECT_NOTIFIKASI = `
  SELECT n.id_notifikasi, n.id_barang, n.status_stok, n.is_active, n.is_read,
         n.dibaca_pada, n.created_at, n.resolved_at,
         n.jumlah_stok AS jumlah_stok_saat_notifikasi,
         n.batas_peringatan AS batas_peringatan_saat_notifikasi,
         n.batas_maksimum AS batas_maksimum_saat_notifikasi,
         b.kode_barang, b.nama_barang, b.satuan, kb.nama_kategori,
         COALESCE(s.jumlah_stok, 0) AS jumlah_stok,
         bs.batas_peringatan, bs.batas_maksimum,
         s.updated_at AS stok_updated_at
  FROM notifikasi_stok n
  JOIN barang b ON n.id_barang = b.id_barang
  LEFT JOIN kategori_barang kb ON b.id_kategori = kb.id_kategori
  LEFT JOIN stok s ON b.id_barang = s.id_barang
  LEFT JOIN batas_stok bs ON b.id_barang = bs.id_barang
`;

function mapNotifikasi(row) {
  const statusSaatIni = hitungStatusStok(
    row.jumlah_stok,
    row.batas_peringatan,
    row.batas_maksimum
  );

  return {
    ...row,
    jumlah_stok: toNumber(row.jumlah_stok),
    jumlah_stok_saat_notifikasi: toNumber(row.jumlah_stok_saat_notifikasi),
    batas_peringatan: row.batas_peringatan === null || row.batas_peringatan === undefined
      ? null
      : Number(row.batas_peringatan),
    batas_maksimum: row.batas_maksimum === null || row.batas_maksimum === undefined
      ? null
      : Number(row.batas_maksimum),
    batas_peringatan_saat_notifikasi: Number(row.batas_peringatan_saat_notifikasi),
    batas_maksimum_saat_notifikasi: Number(row.batas_maksimum_saat_notifikasi),
    is_active: Boolean(Number(row.is_active)),
    is_read: Boolean(Number(row.is_read)),
    status_saat_ini: statusSaatIni.status_stok,
    persentase_pemakaian: statusSaatIni.persentase_pemakaian
  };
}

function buildFilterQuery(query) {
  const conditions = [];
  const params = [];

  if (query.q) {
    conditions.push('(b.nama_barang LIKE ? OR b.kode_barang LIKE ?)');
    const pattern = `%${String(query.q).trim()}%`;
    params.push(pattern, pattern);
  }

  if (query.status && STATUS_ALERT.includes(query.status)) {
    conditions.push('n.status_stok = ?');
    params.push(query.status);
  }

  if (query.aktif === '1' || query.aktif === 'true') {
    conditions.push('n.is_active = 1');
  } else if (query.aktif === '0' || query.aktif === 'false' || query.riwayat === '1') {
    conditions.push('n.is_active = 0');
  }

  return {
    whereSql: conditions.length ? ` WHERE ${conditions.join(' AND ')}` : '',
    params
  };
}

// GET /api/notifikasi
exports.getAll = async (req, res) => {
  try {
    const { whereSql, params } = buildFilterQuery(req.query);
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 50));
    const offset = (page - 1) * limit;

    const [rows] = await pool.query(`
      ${SELECT_NOTIFIKASI}
      ${whereSql}
      ORDER BY n.is_active DESC, (n.status_stok = 'Kritis') DESC, n.created_at DESC, n.id_notifikasi DESC
      LIMIT ? OFFSET ?
    `, [...params, limit, offset]);

    const [[totalRow]] = await pool.query(`
      SELECT COUNT(*) AS total
      FROM notifikasi_stok n
      JOIN barang b ON n.id_barang = b.id_barang
      ${whereSql}
    `, params);

    const [[summaryRow]] = await pool.query(`
      SELECT
        SUM(CASE WHEN is_active = 1 THEN 1 ELSE 0 END) AS aktif,
        SUM(CASE WHEN is_active = 1 AND status_stok = 'Peringatan' THEN 1 ELSE 0 END) AS peringatan_aktif,
        SUM(CASE WHEN is_active = 1 AND status_stok = 'Kritis' THEN 1 ELSE 0 END) AS kritis_aktif,
        SUM(CASE WHEN is_active = 0 THEN 1 ELSE 0 END) AS riwayat,
        SUM(CASE WHEN is_read = 0 AND is_active = 1 THEN 1 ELSE 0 END) AS belum_dibaca
      FROM notifikasi_stok
    `);

    return res.json({
      success: true,
      data: rows.map(mapNotifikasi),
      total: Number(totalRow?.total) || 0,
      page,
      limit,
      summary: {
        aktif: Number(summaryRow?.aktif) || 0,
        peringatan_aktif: Number(summaryRow?.peringatan_aktif) || 0,
        kritis_aktif: Number(summaryRow?.kritis_aktif) || 0,
        riwayat: Number(summaryRow?.riwayat) || 0,
        belum_dibaca: Number(summaryRow?.belum_dibaca) || 0
      }
    });
  } catch (error) {
    console.error('Error getAll notifikasi stok:', error);
    return res.status(500).json({ success: false, message: 'Gagal memuat notifikasi stok.' });
  }
};

// GET /api/notifikasi/:id
exports.getById = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ success: false, message: 'ID notifikasi tidak valid.' });
    }

    const [rows] = await pool.query(`${SELECT_NOTIFIKASI} WHERE n.id_notifikasi = ?`, [id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Notifikasi tidak ditemukan.' });
    }

    return res.json({ success: true, data: mapNotifikasi(rows[0]) });
  } catch (error) {
    console.error('Error getById notifikasi stok:', error);
    return res.status(500).json({ success: false, message: 'Gagal memuat detail notifikasi.' });
  }
};

// PATCH /api/notifikasi/:id/baca
exports.tandaiDibaca = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ success: false, message: 'ID notifikasi tidak valid.' });
    }

    const [result] = await pool.query(`
      UPDATE notifikasi_stok
      SET is_read = 1, dibaca_pada = COALESCE(dibaca_pada, NOW())
      WHERE id_notifikasi = ?
    `, [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Notifikasi tidak ditemukan.' });
    }

    const [rows] = await pool.query(`${SELECT_NOTIFIKASI} WHERE n.id_notifikasi = ?`, [id]);
    return res.json({
      success: true,
      message: 'Notifikasi ditandai sudah dibaca.',
      data: mapNotifikasi(rows[0])
    });
  } catch (error) {
    console.error('Error tandaiDibaca notifikasi stok:', error);
    return res.status(500).json({ success: false, message: 'Gagal menandai notifikasi.' });
  }
};
