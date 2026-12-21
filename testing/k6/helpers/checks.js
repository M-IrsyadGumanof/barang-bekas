import { check } from 'k6';

/**
 * Parse JSON tanpa melempar error saat body bukan JSON valid.
 */
export function parseJson(res) {
  try {
    return res.json();
  } catch (err) {
    return null;
  }
}

/**
 * Validasi standar untuk endpoint yang mengembalikan objek:
 * status sesuai, body JSON valid, dan field success === true.
 */
export function checkObjectResponse(res, expectedStatus = 200) {
  const body = parseJson(res);
  check(res, {
    [`status ${expectedStatus}`]: (r) => r.status === expectedStatus,
    'response berformat JSON': () => body !== null,
    'success bernilai true': () => body !== null && body.success === true,
  });
  return body;
}

/**
 * Validasi standar untuk endpoint list: data harus berupa array.
 * Tidak mewajibkan data berisi baris, karena database bisa masih kosong.
 */
export function checkListResponse(res, expectedStatus = 200) {
  const body = parseJson(res);
  check(res, {
    [`status ${expectedStatus}`]: (r) => r.status === expectedStatus,
    'response berformat JSON': () => body !== null,
    'success bernilai true': () => body !== null && body.success === true,
    'data berupa array': () => body !== null && Array.isArray(body.data),
  });
  return body;
}

/**
 * Validasi endpoint verifikasi QR publik.
 */
export function checkVerifyResponse(res) {
  const body = parseJson(res);
  check(res, {
    'status 200': (r) => r.status === 200,
    'response berformat JSON': () => body !== null,
    'transaksi valid': () => body !== null && body.success === true && body.valid === true,
  });
  return body;
}

/**
 * Validasi health check. Endpoint ini tidak memakai field `success`,
 * sehingga strukturnya diperiksa secara khusus.
 */
export function checkHealthResponse(res) {
  const body = parseJson(res);
  check(res, {
    'status 200': (r) => r.status === 200,
    'response berformat JSON': () => body !== null,
    'status server ok': () => body !== null && body.status === 'ok',
    'database terhubung': () => body !== null && body.database_connected === true,
  });
  return body;
}
