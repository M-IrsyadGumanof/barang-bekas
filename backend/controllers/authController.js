const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretjwtkey_kag_pengepul_2026';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

/**
 * Login Controller (FR-01, FR-02)
 */
exports.login = async (req, res) => {
  try {
    const { username, password, expected_role } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username/Email dan Password wajib diisi.'
      });
    }

    // Cari user berdasarkan username atau email
    const [users] = await pool.query(
      `SELECT u.*, p.id_pemasok, p.nama_pemasok, p.kode_pemasok 
       FROM users u 
       LEFT JOIN pemasok p ON u.id_user = p.id_user 
       WHERE u.username = ? OR u.email = ? LIMIT 1`,
      [username, username]
    );

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Kredensial tidak valid. Username/Email tidak ditemukan.'
      });
    }

    const user = users[0];

    if (user.status_akun !== 'Aktif') {
      return res.status(403).json({
        success: false,
        message: 'Akun Anda dinonaktifkan. Silakan hubungi pemilik usaha.'
      });
    }

    // Verifikasi password hash (FR-03, NFR-SEC-1)
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Kredensial tidak valid. Password salah.'
      });
    }

    // Validasi kecocokan role yang dipilih di halaman login
    if (expected_role && expected_role !== user.role) {
      const actualLabel = user.role === 'Pemilik/Pengepul' ? 'Pemilik / Admin' : 'Pemasok / Mitra';
      return res.status(403).json({
        success: false,
        message: `Akun ini terdaftar sebagai ${actualLabel}. Silakan pilih tab ${actualLabel} untuk masuk.`
      });
    }

    // Buat JWT Token (NFR-SEC-2)
    const payload = {
      id_user: user.id_user,
      username: user.username,
      email: user.email,
      role: user.role,
      id_pemasok: user.id_pemasok || null,
      nama_pemasok: user.nama_pemasok || null
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

    return res.json({
      success: true,
      message: 'Login berhasil.',
      token,
      user: {
        id_user: user.id_user,
        username: user.username,
        email: user.email,
        role: user.role,
        id_pemasok: user.id_pemasok,
        nama_pemasok: user.nama_pemasok
      }
    });

  } catch (error) {
    console.error('Error saat login:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan pada server saat login.'
    });
  }
};

/**
 * Get Current User Profile (FR-12)
 */
exports.getProfile = async (req, res) => {
  try {
    const id_user = req.user.id_user;

    const [users] = await pool.query(
      `SELECT u.id_user, u.username, u.email, u.role, u.status_akun, u.created_at,
              p.id_pemasok, p.kode_pemasok, p.nama_pemasok, p.nomor_telepon, p.alamat
       FROM users u
       LEFT JOIN pemasok p ON u.id_user = p.id_user
       WHERE u.id_user = ?`,
      [id_user]
    );

    if (users.length === 0) {
      return res.status(404).json({ success: false, message: 'User tidak ditemukan.' });
    }

    return res.json({ success: true, user: users[0] });
  } catch (error) {
    console.error('Error getProfile:', error);
    return res.status(500).json({ success: false, message: 'Gagal memuat profil pengguna.' });
  }
};

/**
 * Update Current User Profile (Pemilik & Pemasok)
 */
exports.updateProfile = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const id_user = req.user.id_user;
    const {
      username,
      email,
      current_password,
      new_password,
      nama_pemasok,
      nomor_telepon,
      alamat
    } = req.body;

    const [userRows] = await connection.query('SELECT * FROM users WHERE id_user = ?', [id_user]);
    if (userRows.length === 0) {
      return res.status(404).json({ success: false, message: 'User tidak ditemukan.' });
    }
    const user = userRows[0];

    const cleanUsername = String(username ?? user.username).trim();
    const cleanEmail = String(email ?? user.email).trim();

    if (!cleanUsername || !cleanEmail) {
      return res.status(400).json({ success: false, message: 'Username dan email wajib diisi.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ success: false, message: 'Format email tidak valid.' });
    }

    const [duplicate] = await connection.query(
      'SELECT id_user FROM users WHERE (username = ? OR email = ?) AND id_user <> ? LIMIT 1',
      [cleanUsername, cleanEmail, id_user]
    );
    if (duplicate.length > 0) {
      return res.status(400).json({ success: false, message: 'Username atau email sudah digunakan akun lain.' });
    }

    let passwordHash = user.password_hash;
    if (new_password) {
      if (!current_password) {
        return res.status(400).json({ success: false, message: 'Password saat ini wajib diisi untuk mengganti password.' });
      }
      if (String(new_password).length < 6) {
        return res.status(400).json({ success: false, message: 'Password baru minimal 6 karakter.' });
      }
      const isMatch = await bcrypt.compare(String(current_password), user.password_hash);
      if (!isMatch) {
        return res.status(400).json({ success: false, message: 'Password saat ini salah.' });
      }
      passwordHash = await bcrypt.hash(String(new_password), 10);
    }

    let pemasokUpdate = null;
    if (user.role === 'Pemasok') {
      const [pemasokRows] = await connection.query('SELECT * FROM pemasok WHERE id_user = ?', [id_user]);
      if (pemasokRows.length > 0) {
        const p = pemasokRows[0];
        const cleanNama = String(nama_pemasok ?? p.nama_pemasok ?? '').trim();
        const cleanTelp = String(nomor_telepon ?? p.nomor_telepon ?? '').trim();
        const cleanAlamat = alamat !== undefined ? String(alamat ?? '').trim() : p.alamat;
        if (!cleanNama || !cleanTelp) {
          return res.status(400).json({ success: false, message: 'Nama pemasok dan nomor telepon wajib diisi.' });
        }
        pemasokUpdate = {
          id_pemasok: p.id_pemasok,
          nama_pemasok: cleanNama,
          nomor_telepon: cleanTelp,
          alamat: cleanAlamat
        };
      }
    }

    await connection.beginTransaction();
    await connection.query(
      'UPDATE users SET username = ?, email = ?, password_hash = ? WHERE id_user = ?',
      [cleanUsername, cleanEmail, passwordHash, id_user]
    );
    if (pemasokUpdate) {
      await connection.query(
        'UPDATE pemasok SET nama_pemasok = ?, nomor_telepon = ?, alamat = ? WHERE id_pemasok = ?',
        [pemasokUpdate.nama_pemasok, pemasokUpdate.nomor_telepon, pemasokUpdate.alamat, pemasokUpdate.id_pemasok]
      );
    }
    await connection.commit();

    const [updatedRows] = await pool.query(
      `SELECT u.id_user, u.username, u.email, u.role, u.status_akun, u.created_at,
              p.id_pemasok, p.kode_pemasok, p.nama_pemasok, p.nomor_telepon, p.alamat
       FROM users u
       LEFT JOIN pemasok p ON u.id_user = p.id_user
       WHERE u.id_user = ?`,
      [id_user]
    );
    const updated = updatedRows[0];

    const payload = {
      id_user: updated.id_user,
      username: updated.username,
      email: updated.email,
      role: updated.role,
      id_pemasok: updated.id_pemasok || null,
      nama_pemasok: updated.nama_pemasok || null
    };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

    return res.json({
      success: true,
      message: 'Profil berhasil diperbarui.',
      token,
      user: payload,
      profile: updated
    });
  } catch (error) {
    try { await connection.rollback(); } catch (_) { /* ignore */ }
    console.error('Error updateProfile:', error);
    return res.status(500).json({ success: false, message: 'Gagal memperbarui profil pengguna.' });
  } finally {
    connection.release();
  }
};

