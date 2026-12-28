const { pool } = require('../config/db');
const { sinkronisasiNotifikasiBarang } = require('../services/stokStatusService');

// Mapping barang input -> hasil sortir yang diizinkan (memakai ID master yang sudah ada).
// Limbah tidak memiliki id_barang dan tidak menambah stok barang jual.
const SORTIR_MAP = {
  20: {
    hasil: [
      { id_barang: 17, kategori_hasil: 'Barang Jual' },
      { id_barang: 1, kategori_hasil: 'Barang Jual' },
      { id_barang: null, nama_limbah: 'Plastik', kategori_hasil: 'Limbah' }
    ]
  },
  11: {
    hasil: [
      { id_barang: 10, kategori_hasil: 'Barang Jual' },
      { id_barang: 8, kategori_hasil: 'Barang Jual' },
      { id_barang: 9, kategori_hasil: 'Barang Jual' },
      { id_barang: null, nama_limbah: 'Plastik', kategori_hasil: 'Limbah' }
    ]
  }
};

const INPUT_IDS = Object.keys(SORTIR_MAP).map(Number);

function toNumber(value) {
  if (value === null || value === undefined || value === '') return NaN;
  const n = Number(value);
  return Number.isFinite(n) ? n : NaN;
}

function round2(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

async function buildOpsi(connection) {
  const ids = new Set(INPUT_IDS);
  Object.values(SORTIR_MAP).forEach(def => {
    def.hasil.forEach(h => {
      if (h.id_barang) ids.add(h.id_barang);
    });
  });

  const [rows] = await connection.query(`
    SELECT b.id_barang, b.kode_barang, b.nama_barang, b.satuan,
           COALESCE(s.jumlah_stok, 0) as stok_tersedia
    FROM barang b
    LEFT JOIN stok s ON s.id_barang = b.id_barang
    WHERE b.id_barang IN (?)
  `, [[...ids]]);

  const barangMap = new Map(rows.map(r => [Number(r.id_barang), r]));

  return INPUT_IDS.map(inputId => {
    const inputRow = barangMap.get(inputId);
    if (!inputRow) return null;

    const def = SORTIR_MAP[inputId];
    const hasil = def.hasil.map(h => {
      if (h.id_barang) {
        const outRow = barangMap.get(h.id_barang);
        if (!outRow) return null;
        return {
          id_barang: Number(outRow.id_barang),
          nama_hasil: outRow.nama_barang,
          kategori_hasil: h.kategori_hasil
        };
      }
      return {
        id_barang: null,
        nama_hasil: h.nama_limbah,
        kategori_hasil: h.kategori_hasil
      };
    }).filter(Boolean);

    return {
      id_barang: Number(inputRow.id_barang),
      kode_barang: inputRow.kode_barang,
      nama_barang: inputRow.nama_barang,
      satuan: inputRow.satuan,
      stok_tersedia: Number(inputRow.stok_tersedia),
      hasil
    };
  }).filter(Boolean);
}

async function generateNoPengolahan(connection) {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  const prefix = `TRX-PL-${yyyy}${mm}${dd}-`;

  const [rows] = await connection.query(
    'SELECT nomor_pengolahan FROM pengolahan WHERE nomor_pengolahan LIKE ? ORDER BY nomor_pengolahan DESC LIMIT 1',
    [`${prefix}%`]
  );

  let sequence = 1;
  if (rows.length > 0) {
    const last = parseInt(rows[0].nomor_pengolahan.slice(prefix.length), 10);
    if (Number.isFinite(last)) sequence = last + 1;
  }

  return `${prefix}${String(sequence).padStart(4, '0')}`;
}

async function resolveHasil(inputId, hasilInput) {
  if (!Array.isArray(hasilInput) || hasilInput.length === 0) {
    return { error: 'Minimal 1 hasil sortir wajib diisi.' };
  }

  const def = SORTIR_MAP[inputId];
  if (!def) {
    return { error: 'Barang input tidak didukung untuk proses pengolahan.' };
  }

  const outputIds = def.hasil.filter(h => h.id_barang).map(h => h.id_barang);
  const [barangRows] = await pool.query(
    'SELECT id_barang, nama_barang FROM barang WHERE id_barang IN (?)',
    [outputIds]
  );
  const namaMap = new Map(barangRows.map(r => [Number(r.id_barang), r.nama_barang]));

  const allowed = new Map();
  def.hasil.forEach(h => {
    if (h.id_barang) {
      const nama = namaMap.get(Number(h.id_barang));
      if (!nama) return;
      allowed.set(`jual:${h.id_barang}`, {
        id_barang: Number(h.id_barang),
        nama_hasil: nama,
        kategori_hasil: h.kategori_hasil
      });
    } else {
      allowed.set(`limbah:${h.nama_limbah.toLowerCase()}`, {
        id_barang: null,
        nama_hasil: h.nama_limbah,
        kategori_hasil: h.kategori_hasil
      });
    }
  });

  const usedKeys = new Set();
  const hasil = [];
  let totalJual = 0;
  let totalLimbah = 0;

  for (const item of hasilInput) {
    if (!item || typeof item !== 'object') {
      return { error: 'Format hasil sortir tidak valid.' };
    }

    const hasId = item.id_barang !== null && item.id_barang !== undefined && item.id_barang !== '';
    let key;
    if (hasId) {
      const idBarang = Number(item.id_barang);
      if (!Number.isInteger(idBarang)) {
        return { error: 'Jenis hasil sortir tidak valid.' };
      }
      key = `jual:${idBarang}`;
    } else {
      const nama = String(item.nama_hasil || '').trim().toLowerCase();
      if (!nama) {
        return { error: 'Jenis limbah wajib dipilih.' };
      }
      key = `limbah:${nama}`;
    }

    const canonical = allowed.get(key);
    if (!canonical) {
      return { error: 'Jenis hasil sortir tidak sesuai dengan barang input yang dipilih.' };
    }

    if (usedKeys.has(key)) {
      return { error: `Hasil sortir "${canonical.nama_hasil}" tidak boleh dicatat lebih dari satu kali.` };
    }
    usedKeys.add(key);

    const berat = toNumber(item.berat);
    if (!Number.isFinite(berat) || berat <= 0) {
      return { error: `Berat hasil sortir "${canonical.nama_hasil}" harus berupa angka lebih besar dari 0.` };
    }
    if (berat > 99999999.99) {
      return { error: `Berat hasil sortir "${canonical.nama_hasil}" terlalu besar.` };
    }

    const keterangan = item.keterangan !== undefined && item.keterangan !== null
      ? String(item.keterangan).trim()
      : '';
    if (keterangan.length > 255) {
      return { error: 'Keterangan hasil sortir maksimal 255 karakter.' };
    }

    const beratBulat = round2(berat);
    if (canonical.kategori_hasil === 'Barang Jual') {
      totalJual += beratBulat;
    } else {
      totalLimbah += beratBulat;
    }

    hasil.push({
      id_barang: canonical.id_barang,
      nama_hasil: canonical.nama_hasil,
      kategori_hasil: canonical.kategori_hasil,
      berat: beratBulat,
      keterangan
    });
  }

  return {
    hasil,
    totalJual: round2(totalJual),
    totalLimbah: round2(totalLimbah)
  };
}

// GET /api/pengolahan/opsi
exports.getOpsi = async (req, res) => {
  try {
    const data = await buildOpsi(pool);
    return res.json({ success: true, data });
  } catch (error) {
    console.error('Error getOpsi pengolahan:', error);
    return res.status(500).json({ success: false, message: 'Gagal memuat opsi pengolahan.' });
  }
};

// POST /api/pengolahan  (membuat Draft, belum mengubah stok)
exports.create = async (req, res) => {
  const connection = await pool.getConnection();
  let inTransaction = false;
  try {
    const { id_barang_input, berat_input, hasil: hasilInput, catatan } = req.body;
    const idUser = req.user.id_user;

    const inputId = Number(id_barang_input);
    if (!Number.isInteger(inputId) || !SORTIR_MAP[inputId]) {
      return res.status(400).json({
        success: false,
        message: 'Barang input tidak valid atau tidak didukung untuk pengolahan.'
      });
    }

    const beratInput = toNumber(berat_input);
    if (!Number.isFinite(beratInput) || beratInput <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Berat awal barang input harus berupa angka lebih besar dari 0.'
      });
    }
    if (beratInput > 99999999.99) {
      return res.status(400).json({ success: false, message: 'Berat awal barang input terlalu besar.' });
    }
    const beratInputBulat = round2(beratInput);

    const resolved = await resolveHasil(inputId, hasilInput);
    if (resolved.error) {
      return res.status(400).json({ success: false, message: resolved.error });
    }

    const totalHasil = round2(resolved.totalJual + resolved.totalLimbah);
    if (totalHasil > beratInputBulat) {
      return res.status(400).json({
        success: false,
        message: `Total berat hasil sortir (${totalHasil} kg) melebihi berat input (${beratInputBulat} kg).`
      });
    }

    const selisih = round2(beratInputBulat - totalHasil);
    const catatanBersih = catatan !== undefined && catatan !== null ? String(catatan).trim() : '';
    if (selisih > 0 && !catatanBersih) {
      return res.status(400).json({
        success: false,
        message: 'Masih terdapat selisih berat. Berikan catatan keterangan selisih terlebih dahulu.'
      });
    }

    await connection.beginTransaction();
    inTransaction = true;

    const [stokRows] = await connection.query(
      'SELECT jumlah_stok FROM stok WHERE id_barang = ?',
      [inputId]
    );
    const stokTersedia = stokRows.length > 0 ? Number(stokRows[0].jumlah_stok) : 0;
    if (stokTersedia < beratInputBulat) {
      await connection.rollback();
      inTransaction = false;
      return res.status(400).json({
        success: false,
        message: `Stok barang input tidak mencukupi. Tersedia: ${stokTersedia} kg, dibutuhkan: ${beratInputBulat} kg.`
      });
    }

    let nomor_pengolahan = null;
    let id_pengolahan = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      nomor_pengolahan = await generateNoPengolahan(connection);
      try {
        const [result] = await connection.query(`
          INSERT INTO pengolahan
          (nomor_pengolahan, id_barang_input, berat_input, id_user,
           total_barang_jual, total_limbah, selisih_berat, status_pengolahan, catatan)
          VALUES (?, ?, ?, ?, ?, ?, ?, 'Draft', ?)
        `, [
          nomor_pengolahan,
          inputId,
          beratInputBulat,
          idUser,
          resolved.totalJual,
          resolved.totalLimbah,
          selisih,
          catatanBersih || null
        ]);
        id_pengolahan = result.insertId;
        break;
      } catch (insertError) {
        if (insertError.code === 'ER_DUP_ENTRY' && attempt < 2) continue;
        throw insertError;
      }
    }

    for (const item of resolved.hasil) {
      await connection.query(`
        INSERT INTO detail_pengolahan
        (id_pengolahan, id_barang, nama_hasil, kategori_hasil, berat, keterangan)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [
        id_pengolahan,
        item.id_barang,
        item.nama_hasil,
        item.kategori_hasil,
        item.berat,
        item.keterangan || null
      ]);
    }

    await connection.commit();
    inTransaction = false;

    return res.status(201).json({
      success: true,
      message: 'Draft pengolahan berhasil disimpan. Stok belum berubah sampai dikonfirmasi.',
      data: {
        id_pengolahan,
        nomor_pengolahan,
        berat_input: beratInputBulat,
        total_barang_jual: resolved.totalJual,
        total_limbah: resolved.totalLimbah,
        selisih_berat: selisih,
        status_pengolahan: 'Draft'
      }
    });
  } catch (error) {
    if (inTransaction) {
      try { await connection.rollback(); } catch (rollbackError) {
        console.error('Rollback gagal create pengolahan:', rollbackError);
      }
    }
    console.error('Error create pengolahan:', error);
    return res.status(500).json({ success: false, message: 'Gagal menyimpan pengolahan: ' + error.message });
  } finally {
    connection.release();
  }
};

// PUT /api/pengolahan/:id/konfirmasi
exports.konfirmasi = async (req, res) => {
  const connection = await pool.getConnection();
  let inTransaction = false;
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ success: false, message: 'ID pengolahan tidak valid.' });
    }

    await connection.beginTransaction();
    inTransaction = true;

    const [headers] = await connection.query(
      'SELECT * FROM pengolahan WHERE id_pengolahan = ? FOR UPDATE',
      [id]
    );
    if (headers.length === 0) {
      await connection.rollback();
      inTransaction = false;
      return res.status(404).json({ success: false, message: 'Pengolahan tidak ditemukan.' });
    }

    const header = headers[0];
    if (header.status_pengolahan === 'Selesai') {
      await connection.rollback();
      inTransaction = false;
      return res.status(409).json({
        success: false,
        message: 'Pengolahan ini sudah dikonfirmasi sebelumnya. Stok tidak diubah lagi.'
      });
    }
    if (header.status_pengolahan !== 'Draft') {
      await connection.rollback();
      inTransaction = false;
      return res.status(400).json({ success: false, message: 'Status pengolahan tidak dapat dikonfirmasi.' });
    }

    const inputId = Number(header.id_barang_input);
    if (!SORTIR_MAP[inputId]) {
      await connection.rollback();
      inTransaction = false;
      return res.status(400).json({ success: false, message: 'Barang input tidak didukung untuk pengolahan.' });
    }

    const [details] = await connection.query(
      'SELECT * FROM detail_pengolahan WHERE id_pengolahan = ? ORDER BY id_detail_pengolahan ASC',
      [id]
    );
    if (details.length === 0) {
      await connection.rollback();
      inTransaction = false;
      return res.status(400).json({ success: false, message: 'Rincian hasil sortir tidak ditemukan.' });
    }

    let totalJual = 0;
    let totalLimbah = 0;
    for (const d of details) {
      const berat = round2(Number(d.berat));
      if (!Number.isFinite(berat) || berat <= 0) {
        await connection.rollback();
        inTransaction = false;
        return res.status(400).json({ success: false, message: 'Terdapat berat hasil sortir yang tidak valid.' });
      }
      if (d.kategori_hasil === 'Barang Jual') {
        if (!d.id_barang) {
          await connection.rollback();
          inTransaction = false;
          return res.status(400).json({ success: false, message: 'Hasil barang jual harus memiliki barang master.' });
        }
        totalJual += berat;
      } else if (d.kategori_hasil === 'Limbah') {
        totalLimbah += berat;
      } else {
        await connection.rollback();
        inTransaction = false;
        return res.status(400).json({ success: false, message: 'Kategori hasil sortir tidak valid.' });
      }
    }
    totalJual = round2(totalJual);
    totalLimbah = round2(totalLimbah);

    const beratInput = round2(Number(header.berat_input));
    const totalHasil = round2(totalJual + totalLimbah);
    if (totalHasil > beratInput) {
      await connection.rollback();
      inTransaction = false;
      return res.status(400).json({
        success: false,
        message: `Total berat hasil sortir (${totalHasil} kg) melebihi berat input (${beratInput} kg).`
      });
    }

    const selisih = round2(beratInput - totalHasil);
    if (selisih > 0 && !String(header.catatan || '').trim()) {
      await connection.rollback();
      inTransaction = false;
      return res.status(400).json({
        success: false,
        message: 'Masih terdapat selisih berat. Catatan keterangan selisih wajib diisi.'
      });
    }

    // Kunci baris stok input dan pastikan cukup.
    const [stokRows] = await connection.query(
      'SELECT jumlah_stok FROM stok WHERE id_barang = ? FOR UPDATE',
      [inputId]
    );
    const stokTersedia = stokRows.length > 0 ? Number(stokRows[0].jumlah_stok) : 0;
    if (stokTersedia < beratInput) {
      await connection.rollback();
      inTransaction = false;
      return res.status(400).json({
        success: false,
        message: `Stok barang input tidak mencukupi. Tersedia: ${stokTersedia} kg, dibutuhkan: ${beratInput} kg.`
      });
    }

    // Kurangi stok input dengan guard agar tidak pernah negatif.
    const [updInput] = await connection.query(
      'UPDATE stok SET jumlah_stok = jumlah_stok - ? WHERE id_barang = ? AND jumlah_stok >= ?',
      [beratInput, inputId, beratInput]
    );
    if (updInput.affectedRows === 0) {
      await connection.rollback();
      inTransaction = false;
      return res.status(400).json({ success: false, message: 'Stok barang input tidak mencukupi.' });
    }

    // Tambah stok hanya untuk hasil kategori Barang Jual.
    const barangTerdampak = new Set([inputId]);
    for (const d of details) {
      if (d.kategori_hasil !== 'Barang Jual') continue;
      const berat = round2(Number(d.berat));
      await connection.query(`
        INSERT INTO stok (id_barang, jumlah_stok)
        VALUES (?, ?)
        ON DUPLICATE KEY UPDATE jumlah_stok = jumlah_stok + ?
      `, [d.id_barang, berat, berat]);
      barangTerdampak.add(Number(d.id_barang));
    }

    for (const idBarangTerdampak of barangTerdampak) {
      await sinkronisasiNotifikasiBarang(connection, idBarangTerdampak);
    }

    await connection.query(`
      UPDATE pengolahan
      SET total_barang_jual = ?, total_limbah = ?, selisih_berat = ?,
          status_pengolahan = 'Selesai', confirmed_at = NOW()
      WHERE id_pengolahan = ?
    `, [totalJual, totalLimbah, selisih, id]);

    await connection.commit();
    inTransaction = false;

    return res.json({
      success: true,
      message: 'Pengolahan berhasil dikonfirmasi. Stok barang telah diperbarui.',
      data: {
        id_pengolahan: id,
        nomor_pengolahan: header.nomor_pengolahan,
        total_barang_jual: totalJual,
        total_limbah: totalLimbah,
        selisih_berat: selisih,
        status_pengolahan: 'Selesai'
      }
    });
  } catch (error) {
    if (inTransaction) {
      try { await connection.rollback(); } catch (rollbackError) {
        console.error('Rollback gagal konfirmasi pengolahan:', rollbackError);
      }
    }
    console.error('Error konfirmasi pengolahan:', error);
    return res.status(500).json({ success: false, message: 'Gagal mengonfirmasi pengolahan: ' + error.message });
  } finally {
    connection.release();
  }
};

// GET /api/pengolahan
exports.getAll = async (req, res) => {
  try {
    const { q, startDate, endDate, id_barang_input, status } = req.query;
    let sql = `
      SELECT p.*, b.kode_barang as kode_barang_input, b.nama_barang as nama_barang_input,
             b.satuan, u.username as nama_pengguna
      FROM pengolahan p
      JOIN barang b ON p.id_barang_input = b.id_barang
      JOIN users u ON p.id_user = u.id_user
    `;
    const params = [];
    const conditions = [];

    if (q) {
      conditions.push('(p.nomor_pengolahan LIKE ? OR b.nama_barang LIKE ?)');
      params.push(`%${q}%`, `%${q}%`);
    }
    if (startDate) {
      conditions.push('DATE(p.tanggal_pengolahan) >= ?');
      params.push(startDate);
    }
    if (endDate) {
      conditions.push('DATE(p.tanggal_pengolahan) <= ?');
      params.push(endDate);
    }
    if (id_barang_input) {
      conditions.push('p.id_barang_input = ?');
      params.push(id_barang_input);
    }
    if (status && ['Draft', 'Selesai'].includes(status)) {
      conditions.push('p.status_pengolahan = ?');
      params.push(status);
    }

    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }
    sql += ' ORDER BY p.tanggal_pengolahan DESC, p.id_pengolahan DESC';

    const [rows] = await pool.query(sql, params);
    const data = rows.map(r => ({
      ...r,
      status_keseimbangan: Number(r.selisih_berat) > 0 ? 'Ada Selisih' : 'Seimbang'
    }));
    return res.json({ success: true, data });
  } catch (error) {
    console.error('Error getAll pengolahan:', error);
    return res.status(500).json({ success: false, message: 'Gagal memuat riwayat pengolahan.' });
  }
};

// GET /api/pengolahan/:id
exports.getById = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ success: false, message: 'ID pengolahan tidak valid.' });
    }

    const [headers] = await pool.query(`
      SELECT p.*, b.kode_barang as kode_barang_input, b.nama_barang as nama_barang_input,
             b.satuan, u.username as nama_pengguna
      FROM pengolahan p
      JOIN barang b ON p.id_barang_input = b.id_barang
      JOIN users u ON p.id_user = u.id_user
      WHERE p.id_pengolahan = ?
    `, [id]);

    if (headers.length === 0) {
      return res.status(404).json({ success: false, message: 'Pengolahan tidak ditemukan.' });
    }

    const [hasil] = await pool.query(`
      SELECT dp.*, b.kode_barang, b.nama_barang
      FROM detail_pengolahan dp
      LEFT JOIN barang b ON dp.id_barang = b.id_barang
      WHERE dp.id_pengolahan = ?
      ORDER BY dp.kategori_hasil DESC, dp.id_detail_pengolahan ASC
    `, [id]);

    const header = headers[0];
    return res.json({
      success: true,
      data: {
        ...header,
        status_keseimbangan: Number(header.selisih_berat) > 0 ? 'Ada Selisih' : 'Seimbang',
        hasil
      }
    });
  } catch (error) {
    console.error('Error getById pengolahan:', error);
    return res.status(500).json({ success: false, message: 'Gagal memuat detail pengolahan.' });
  }
};
