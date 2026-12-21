import http from 'k6/http';
import { check, fail } from 'k6';
import { API_BASE_URL, CREDENTIALS, TAGS } from '../config/environment.js';
import { parseJson } from './checks.js';

// Token disimpan per VU (setiap VU punya konteks JS sendiri).
// Tujuannya: login hanya sekali per user virtual, bukan di setiap iterasi.
let token = null;

/**
 * Login sebagai Pemasok dan simpan token di runtime.
 * Kredensial diambil dari environment variable, tidak pernah dicetak.
 */
export function login() {
  if (token) return token;

  if (!CREDENTIALS.username || !CREDENTIALS.password) {
    fail('K6_PEMASOK_USERNAME / K6_PEMASOK_PASSWORD belum diatur. Lihat README.');
  }

  const res = http.post(
    `${API_BASE_URL}/auth/login`,
    JSON.stringify({ username: CREDENTIALS.username, password: CREDENTIALS.password }),
    {
      headers: { 'Content-Type': 'application/json' },
      tags: { name: TAGS.login },
    }
  );

  const body = parseJson(res);
  check(res, {
    'login status 200': (r) => r.status === 200,
    'login JSON valid': () => body !== null,
    'login success true': () => body !== null && body.success === true,
    'token tersedia': () => body !== null && typeof body.token === 'string' && body.token.length > 0,
    'role adalah Pemasok': () => body !== null && body.user && body.user.role === 'Pemasok',
  });

  if (!body || !body.token) {
    fail('Login gagal: periksa akun uji dan pastikan backend berjalan.');
  }

  token = body.token;
  return token;
}

/**
 * Header Authorization untuk endpoint yang butuh JWT.
 */
export function authHeaders(extra = {}) {
  return {
    ...extra,
    Authorization: `Bearer ${login()}`,
  };
}
