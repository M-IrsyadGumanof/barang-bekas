const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
const { sinkronisasiSemuaNotifikasi } = require('../services/stokStatusService');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

async function initDatabase() {
  const host = process.env.DB_HOST || 'localhost';
  const port = process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 3306;
  const user = process.env.DB_USER || 'root';
  const password = process.env.DB_PASSWORD || '';
  const dbName = process.env.DB_NAME || 'db_pengepul_barang_bekas';

  console.log(`Menghubungkan ke MySQL di ${host}:${port} sebagai ${user}...`);

  let connection;
  try {
    // Hubungkan tanpa database dulu untuk CREATE DATABASE
    connection = await mysql.createConnection({
      host,
      port,
      user,
      password,
      multipleStatements: true
    });

    console.log(`Membuat database '${dbName}' jika belum ada...`);
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
    await connection.changeUser({ database: dbName });

    console.log('Menjalankan skema DDL (schema.sql)...');
    const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf-8');
    await connection.query(schemaSql);

    // Pastikan kolom gambar ada pada tabel barang jika database sudah dibuat sebelumnya
    const [cols] = await connection.query("SHOW COLUMNS FROM barang LIKE 'gambar'");
    if (cols.length === 0) {
      await connection.query('ALTER TABLE barang ADD COLUMN gambar VARCHAR(255) NULL AFTER deskripsi');
      console.log('✅ Kolom gambar ditambahkan ke tabel barang.');
    }

    console.log('✅ Skema tabel berhasil dibuat / diverifikasi!');

    // Cek apakah data awal sudah ada
    const [existingUsers] = await connection.query('SELECT COUNT(*) as count FROM users');
    if (existingUsers[0].count === 0 || process.argv.includes('--seed')) {
      console.log('Mengisi data awal (seeding)...');

      const passAdmin = await bcrypt.hash('admin123', 10);
      const passPemasok1 = await bcrypt.hash('pemasok123', 10);
      const passPemasok2 = await bcrypt.hash('pemasok123', 10);

      // 1. Insert Users
      await connection.query(`
        INSERT INTO users (id_user, username, email, password_hash, role, status_akun) VALUES
        (1, 'admin', 'admin@kag-pengepul.com', ?, 'Pemilik/Pengepul', 'Aktif'),
        (2, 'andi_pemasok', 'andi@pemasok.com', ?, 'Pemasok', 'Aktif'),
        (3, 'budi_pemasok', 'budi@pemasok.com', ?, 'Pemasok', 'Aktif')
        ON DUPLICATE KEY UPDATE username=VALUES(username)
      `, [passAdmin, passPemasok1, passPemasok2]);

      // 2. Insert Pemasok
      await connection.query(`
        INSERT INTO pemasok (id_pemasok, id_user, kode_pemasok, nama_pemasok, nomor_telepon, alamat) VALUES
        (1, 2, 'PMS-001', 'Andi Pratama', '081234567890', 'Jl. Sawahan No. 12, Padang'),
        (2, 3, 'PMS-002', 'Budi Santoso', '082198765432', 'Jl. Khatib Sulaiman No. 45, Padang')
        ON DUPLICATE KEY UPDATE nama_pemasok=VALUES(nama_pemasok)
      `);

      // 3. Insert Pembeli (Pabrik / Pengepul Besar)
      await connection.query(`
        INSERT INTO pembeli (id_pembeli, kode_pembeli, nama_pembeli, nomor_telepon, alamat, jenis_pembeli) VALUES
        (1, 'PBL-001', 'PT Pabrik Daur Ulang Mandiri', '0751-892341', 'Kawasan Industri By Pass KM 14, Padang', 'Pabrik Pengolahan'),
        (2, 'PBL-002', 'CV Sentosa Logam Perkasa', '0751-678912', 'Jl. Raya Lubuk Begalung No. 88, Padang', 'Pengepul Besar')
        ON DUPLICATE KEY UPDATE nama_pembeli=VALUES(nama_pembeli)
      `);

      // 4. Insert Kategori Barang (aman terhadap kategori yang sudah ada)
      const kategoriList = [
        ['Logam & Besi', 'Besi, kropos, filter oli, kaleng, dan seng'],
        ['Kertas & Kardus', 'Kardus, kertas putih/HVS, kertas buram, kulit buku, dan buku kotor'],
        ['Botol & Kaca', 'Botol bir dan kemasan kaca bekas'],
        ['Tembaga & Aluminium', 'Tembaga, kuningan, aluminium lunak/mesin, babet, ACC, dan periuk'],
        ['Aki & Elektronik', 'Aki mobil, aki motor, dan elemen'],
        ['Plastik', 'Karah/plastik dan karah hitam']
      ];

      for (const [nama, deskripsi] of kategoriList) {
        await connection.query(
          `INSERT INTO kategori_barang (nama_kategori, deskripsi) VALUES (?, ?)
           ON DUPLICATE KEY UPDATE deskripsi = VALUES(deskripsi)`,
          [nama, deskripsi]
        );
      }

      const [katRows] = await connection.query('SELECT id_kategori, nama_kategori FROM kategori_barang');
      const katMap = Object.fromEntries(katRows.map(r => [r.nama_kategori, r.id_kategori]));

      // 5. Insert 24 Barang Bekas (gambar diupload manual melalui halaman Edit Barang)
      const barangList = [
        [1,  katMap['Logam & Besi'],        'BRG-001', 'Besi', 'kg', 'Besi tua padat dan potongan konstruksi'],
        [2,  katMap['Logam & Besi'],        'BRG-002', 'Kropos', 'kg', 'Besi tipis atau berkarat/kropos'],
        [3,  katMap['Logam & Besi'],        'BRG-003', 'Filter Oli', 'kg', 'Filter oli bekas kendaraan'],
        [4,  katMap['Logam & Besi'],        'BRG-004', 'Kaleng', 'kg', 'Kaleng bekas makanan dan minuman'],
        [5,  katMap['Logam & Besi'],        'BRG-005', 'Seng', 'kg', 'Seng atap atau lembaran seng bekas'],
        [6,  katMap['Kertas & Kardus'],     'BRG-006', 'Kardus', 'kg', 'Kardus coklat bekas kemasan'],
        [7,  katMap['Botol & Kaca'],        'BRG-007', 'Botol Bir', 'kg', 'Botol bir kaca bekas utuh'],
        [8,  katMap['Kertas & Kardus'],     'BRG-008', 'Kertas Putih/HVS', 'kg', 'Kertas HVS putih bekas kantor/arsip'],
        [9,  katMap['Kertas & Kardus'],     'BRG-009', 'Kertas Buram', 'kg', 'Kertas buram, koran, atau kertas cetak'],
        [10, katMap['Kertas & Kardus'],     'BRG-010', 'Kulit Buku', 'kg', 'Sampul atau kulit buku bekas terpisah'],
        [11, katMap['Kertas & Kardus'],     'BRG-011', 'Buku Kotor', 'kg', 'Kulit dengan isi belum terpisah'],
        [12, katMap['Tembaga & Aluminium'], 'BRG-012', 'Tembaga', 'kg', 'Kabel tembaga kupas dan tembaga murni'],
        [13, katMap['Tembaga & Aluminium'], 'BRG-013', 'Kuningan', 'kg', 'Logam kuningan, kran, atau komponen bekas'],
        [14, katMap['Aki & Elektronik'],    'BRG-014', 'Aki', 'kg', 'Aki bekas mobil atau kendaraan besar'],
        [15, katMap['Aki & Elektronik'],    'BRG-015', 'Aki Motor', 'kg', 'Aki bekas sepeda motor'],
        [16, katMap['Tembaga & Aluminium'], 'BRG-016', 'Alumunium Lunak', 'kg', 'Aluminium lunak seperti kuali, panci, atau plat tipis'],
        [17, katMap['Tembaga & Aluminium'], 'BRG-017', 'Alumunium Mesin', 'kg', 'Aluminium cor/mesin bersih tanpa besi'],
        [18, katMap['Tembaga & Aluminium'], 'BRG-018', 'Babet', 'kg', 'Logam babet / campuran aluminium keras'],
        [19, katMap['Aki & Elektronik'],    'BRG-019', 'Elemen', 'kg', 'Elemen bekas aki / komponen logam'],
        [20, katMap['Tembaga & Aluminium'], 'BRG-020', 'Alumunium Mesin Kotor', 'kg', 'Aluminium mesin masih tercampur besi/baut'],
        [21, katMap['Tembaga & Aluminium'], 'BRG-021', 'ACC', 'kg', 'Aluminium ACC bekas'],
        [22, katMap['Tembaga & Aluminium'], 'BRG-022', 'Periuk', 'kg', 'Periuk atau wadah aluminium bekas'],
        [23, katMap['Plastik'],             'BRG-023', 'Karah/Plastik', 'kg', 'Plastik karah campur / emberan'],
        [24, katMap['Plastik'],             'BRG-024', 'Karah Hitam', 'kg', 'Plastik karah warna hitam'],
        [25, katMap['Tembaga & Aluminium'], 'BRG-025', 'Velg', 'kg', 'Velg aluminium / motor / mobil bekas']
      ];

      await connection.query(`
        INSERT INTO barang (id_barang, id_kategori, kode_barang, nama_barang, satuan, deskripsi, status)
        VALUES ?
        ON DUPLICATE KEY UPDATE
          id_kategori=VALUES(id_kategori),
          kode_barang=VALUES(kode_barang),
          nama_barang=VALUES(nama_barang),
          satuan=VALUES(satuan),
          deskripsi=VALUES(deskripsi),
          status=VALUES(status)
      `, [barangList.map(([id, katId, kode, nama, satuan, deskripsi]) => [id, katId, kode, nama, satuan, deskripsi, 'Aktif'])]);

      // 6. Insert Harga Master (Harga Beli & Harga Jual Pabrik)
      await connection.query(`
        INSERT INTO harga (id_harga, id_barang, harga_beli, harga_jual, tanggal_mulai_berlaku, status_harga) VALUES
        (1,  1,  5300.00,   5800.00,   CURDATE(), 'Aktif'),
        (2,  2,  3000.00,   4200.00,   CURDATE(), 'Aktif'),
        (3,  3,  2000.00,   4000.00,   CURDATE(), 'Aktif'),
        (4,  4,  2500.00,   3200.00,   CURDATE(), 'Aktif'),
        (5,  5,  1000.00,   1500.00,   CURDATE(), 'Aktif'),
        (6,  6,  1300.00,   2200.00,   CURDATE(), 'Aktif'),
        (7,  7,  500.00,    1000.00,   CURDATE(), 'Aktif'),
        (8,  8,  1400.00,   1600.00,   CURDATE(), 'Aktif'),
        (9,  9,  1000.00,   1400.00,   CURDATE(), 'Aktif'),
        (10, 10, 500.00,    800.00,    CURDATE(), 'Aktif'),
        (11, 11, 800.00,    1000.00,   CURDATE(), 'Aktif'),
        (12, 12, 130000.00, 162000.00, CURDATE(), 'Aktif'),
        (13, 13, 105000.00, 120000.00, CURDATE(), 'Aktif'),
        (14, 14, 15000.00,  16900.00,  CURDATE(), 'Aktif'),
        (15, 15, 14500.00,  16600.00,  CURDATE(), 'Aktif'),
        (16, 16, 29000.00,  33000.00,  CURDATE(), 'Aktif'),
        (17, 17, 28000.00,  32000.00,  CURDATE(), 'Aktif'),
        (18, 18, 15000.00,  17500.00,  CURDATE(), 'Aktif'),
        (19, 19, 11000.00,  16000.00,  CURDATE(), 'Aktif'),
        (20, 20, 10000.00,  15000.00,  CURDATE(), 'Aktif'),
        (21, 21, 20000.00,  29000.00,  CURDATE(), 'Aktif'),
        (22, 22, 18000.00,  27000.00,  CURDATE(), 'Aktif'),
        (23, 23, 1000.00,   1200.00,   CURDATE(), 'Aktif'),
        (24, 24, 500.00,    700.00,    CURDATE(), 'Aktif'),
        (25, 25, 0.00,      37000.00,  CURDATE(), 'Aktif')
        ON DUPLICATE KEY UPDATE
          id_barang=VALUES(id_barang),
          harga_beli=VALUES(harga_beli),
          harga_jual=VALUES(harga_jual),
          status_harga=VALUES(status_harga)
      `);

      // 7. Inisialisasi Stok Awal = 0 untuk semua barang
      await connection.query(`
        INSERT IGNORE INTO stok (id_stok, id_barang, jumlah_stok) VALUES
        (1, 1, 0.00), (2, 2, 0.00), (3, 3, 0.00), (4, 4, 0.00),
        (5, 5, 0.00), (6, 6, 0.00), (7, 7, 0.00), (8, 8, 0.00),
        (9, 9, 0.00), (10, 10, 0.00), (11, 11, 0.00), (12, 12, 0.00),
        (13, 13, 0.00), (14, 14, 0.00), (15, 15, 0.00), (16, 16, 0.00),
        (17, 17, 0.00), (18, 18, 0.00), (19, 19, 0.00), (20, 20, 0.00),
        (21, 21, 0.00), (22, 22, 0.00), (23, 23, 0.00), (24, 24, 0.00),
        (25, 25, 0.00)
      `);

      console.log('✅ Data seeder berhasil dimasukkan!');
      console.log('----------------------------------------------------');
      console.log('Akun Login Default:');
      console.log('1. Pemilik/Admin : username: admin, password: admin123');
      console.log('2. Pemasok       : username: andi_pemasok, password: pemasok123');
      console.log('----------------------------------------------------');
    } else {
      console.log('ℹ️ Data tabel sudah ada. Lewati seeder (gunakan --seed untuk memaksa isi).');
    }

    // 8. Seed rekomendasi batas stok awal (tidak menimpa batas yang sudah diubah admin)
    const batasStokList = [
      [1, 4000, 5000], [2, 1000, 1500], [3, 500, 800], [4, 1000, 1500], [5, 1000, 1500],
      [6, 2000, 3000], [7, 1000, 1500], [8, 1000, 1500], [9, 1000, 1500], [10, 500, 800],
      [11, 1000, 1500], [12, 150, 200], [13, 200, 300], [14, 500, 800], [15, 300, 500],
      [16, 500, 800], [17, 800, 1000], [18, 300, 500], [19, 300, 500], [20, 500, 800],
      [21, 300, 500], [22, 500, 800], [23, 1000, 1500], [24, 500, 800], [25, 500, 800]
    ];
    await connection.query(`
      INSERT IGNORE INTO batas_stok (id_barang, batas_peringatan, batas_maksimum)
      VALUES ?
    `, [batasStokList]);
    console.log('✅ Rekomendasi batas stok awal berhasil diverifikasi.');

    // 9. Sinkronkan notifikasi stok dengan kondisi stok saat ini
    await connection.beginTransaction();
    try {
      const totalBarang = await sinkronisasiSemuaNotifikasi(connection);
      await connection.commit();
      console.log(`✅ Sinkronisasi notifikasi stok selesai untuk ${totalBarang} barang.`);
    } catch (syncError) {
      await connection.rollback();
      throw syncError;
    }

  } catch (error) {
    console.error('❌ Gagal menginisialisasi basis data:', error.message);
  } finally {
    if (connection) await connection.end();
  }
}

initDatabase();

