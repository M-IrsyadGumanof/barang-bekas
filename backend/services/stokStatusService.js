const STATUS_STOK = {
  AMAN: 'Aman',
  PERINGATAN: 'Peringatan',
  KRITIS: 'Kritis',
  BELUM_DIATUR: 'Belum Diatur'
};

const STATUS_ALERT = [STATUS_STOK.PERINGATAN, STATUS_STOK.KRITIS];

const BASE_SELECT = `
  SELECT b.id_barang, b.kode_barang, b.nama_barang, b.satuan, b.status AS status_barang,
         kb.nama_kategori, s.id_stok, s.jumlah_stok, s.updated_at,
         bs.batas_peringatan, bs.batas_maksimum, bs.updated_at AS batas_updated_at
  FROM barang b
  LEFT JOIN stok s ON s.id_barang = b.id_barang
  LEFT JOIN batas_stok bs ON bs.id_barang = b.id_barang
  LEFT JOIN kategori_barang kb ON b.id_kategori = kb.id_kategori
`;

function toNumber(value, fallback = 0) {
  if (value === null || value === undefined || value === '') return fallback;
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function hitungStatusStok(jumlahStok, batasPeringatan, batasMaksimum) {
  const stok = toNumber(jumlahStok);
  const adaBatas = batasPeringatan !== null && batasPeringatan !== undefined
    && batasMaksimum !== null && batasMaksimum !== undefined
    && Number.isFinite(Number(batasPeringatan))
    && Number.isFinite(Number(batasMaksimum))
    && Number(batasMaksimum) > 0
    && Number(batasPeringatan) < Number(batasMaksimum);

  if (!adaBatas) {
    return {
      status_stok: STATUS_STOK.BELUM_DIATUR,
      persentase_pemakaian: null
    };
  }

  const peringatan = Number(batasPeringatan);
  const maksimum = Number(batasMaksimum);
  const persentase = Math.round((Math.max(0, stok) / maksimum) * 10000) / 100;

  if (stok >= maksimum) {
    return { status_stok: STATUS_STOK.KRITIS, persentase_pemakaian: persentase };
  }
  if (stok >= peringatan) {
    return { status_stok: STATUS_STOK.PERINGATAN, persentase_pemakaian: persentase };
  }
  return { status_stok: STATUS_STOK.AMAN, persentase_pemakaian: persentase };
}

function lengkapiStatusStok(row) {
  const jumlahStok = toNumber(row.jumlah_stok);
  const batasPeringatan = row.batas_peringatan === null || row.batas_peringatan === undefined
    ? null
    : Number(row.batas_peringatan);
  const batasMaksimum = row.batas_maksimum === null || row.batas_maksimum === undefined
    ? null
    : Number(row.batas_maksimum);

  return {
    ...row,
    jumlah_stok: jumlahStok,
    batas_peringatan: batasPeringatan,
    batas_maksimum: batasMaksimum,
    ...hitungStatusStok(jumlahStok, batasPeringatan, batasMaksimum)
  };
}

async function ambilItemStok(executor, { idBarang = null, hanyaAktif = true } = {}) {
  const conditions = [];
  const params = [];

  if (hanyaAktif) conditions.push("b.status = 'Aktif'");
  if (idBarang !== null) {
    conditions.push('b.id_barang = ?');
    params.push(Number(idBarang));
  }

  const sql = `${BASE_SELECT}${conditions.length ? ' WHERE ' + conditions.join(' AND ') : ''}
    ORDER BY b.nama_barang ASC`;
  const [rows] = await executor.query(sql, params);
  return rows.map(lengkapiStatusStok);
}

function urutkanPeringatan(items) {
  const bobot = { [STATUS_STOK.KRITIS]: 0, [STATUS_STOK.PERINGATAN]: 1 };
  return items
    .filter(item => STATUS_ALERT.includes(item.status_stok))
    .sort((a, b) => {
      const selisihBobot = bobot[a.status_stok] - bobot[b.status_stok];
      if (selisihBobot !== 0) return selisihBobot;
      const selisihPersen = toNumber(b.persentase_pemakaian) - toNumber(a.persentase_pemakaian);
      if (selisihPersen !== 0) return selisihPersen;
      return String(a.nama_barang).localeCompare(String(b.nama_barang), 'id');
    });
}

async function getRingkasanStok(executor) {
  const items = await ambilItemStok(executor, { hanyaAktif: true });
  const totalStok = items.reduce((sum, item) => sum + toNumber(item.jumlah_stok), 0);
  const ringkasan = {
    total_jenis_barang: items.length,
    total_stok_kg: Math.round((totalStok + Number.EPSILON) * 100) / 100,
    stok_aman: items.filter(item => item.status_stok === STATUS_STOK.AMAN).length,
    peringatan: items.filter(item => item.status_stok === STATUS_STOK.PERINGATAN).length,
    kritis: items.filter(item => item.status_stok === STATUS_STOK.KRITIS).length,
    belum_diatur: items.filter(item => item.status_stok === STATUS_STOK.BELUM_DIATUR).length
  };

  return {
    ringkasan,
    peringatan: urutkanPeringatan(items),
    semua_item: items
  };
}

async function sinkronisasiNotifikasiBarang(connection, idBarang) {
  const id = Number(idBarang);
  if (!Number.isInteger(id) || id <= 0) return null;

  // Kunci baris barang agar sinkronisasi per barang berjalan berurutan dalam transaksi.
  await connection.query('SELECT id_barang FROM barang WHERE id_barang = ? FOR UPDATE', [id]);

  const items = await ambilItemStok(connection, { idBarang: id, hanyaAktif: false });
  if (items.length === 0) return null;
  const item = items[0];

  const [activeRows] = await connection.query(
    'SELECT * FROM notifikasi_stok WHERE id_barang = ? AND is_active = 1 ORDER BY id_notifikasi DESC FOR UPDATE',
    [id]
  );

  const perluNotifikasi = STATUS_ALERT.includes(item.status_stok);

  if (!perluNotifikasi) {
    if (activeRows.length > 0) {
      const ids = activeRows.map(row => row.id_notifikasi);
      await connection.query(
        'UPDATE notifikasi_stok SET is_active = 0, resolved_at = NOW() WHERE id_notifikasi IN (?)',
        [ids]
      );
    }
    return item;
  }

  const active = activeRows[0];
  if (active && active.status_stok === item.status_stok) {
    return item;
  }

  // Tutup notifikasi lama jika status berubah (mis. Peringatan -> Kritis).
  if (activeRows.length > 0) {
    const ids = activeRows.map(row => row.id_notifikasi);
    await connection.query(
      'UPDATE notifikasi_stok SET is_active = 0, resolved_at = NOW() WHERE id_notifikasi IN (?)',
      [ids]
    );
  }

  await connection.query(`
    INSERT INTO notifikasi_stok
      (id_barang, status_stok, jumlah_stok, batas_peringatan, batas_maksimum, is_active, is_read)
    VALUES (?, ?, ?, ?, ?, 1, 0)
  `, [id, item.status_stok, item.jumlah_stok, item.batas_peringatan, item.batas_maksimum]);

  return item;
}

async function sinkronisasiSemuaNotifikasi(connection) {
  const [rows] = await connection.query("SELECT id_barang FROM barang WHERE status = 'Aktif' ORDER BY id_barang ASC");
  for (const row of rows) {
    await sinkronisasiNotifikasiBarang(connection, row.id_barang);
  }
  return rows.length;
}

module.exports = {
  STATUS_STOK,
  STATUS_ALERT,
  toNumber,
  hitungStatusStok,
  lengkapiStatusStok,
  ambilItemStok,
  urutkanPeringatan,
  getRingkasanStok,
  sinkronisasiNotifikasiBarang,
  sinkronisasiSemuaNotifikasi
};
