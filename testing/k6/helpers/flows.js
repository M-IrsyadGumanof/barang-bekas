import http from 'k6/http';
import { ENDPOINTS, TAGS } from '../config/environment.js';
import { authHeaders, login } from './auth.js';
import {
  checkObjectResponse,
  checkListResponse,
  checkVerifyResponse,
  checkHealthResponse,
  parseJson,
} from './checks.js';

// ------------------------------------------------------------------
// Endpoint publik
// ------------------------------------------------------------------

export function hitHealth() {
  const res = http.get(ENDPOINTS.health, { tags: { name: TAGS.health } });
  checkHealthResponse(res);
  return res;
}

export function hitPublicPrices() {
  const res = http.get(ENDPOINTS.publicPrices, { tags: { name: TAGS.publicPrices } });
  checkListResponse(res);
  return res;
}

// ------------------------------------------------------------------
// Endpoint terautentikasi (Pemasok)
// ------------------------------------------------------------------

export function hitProfile() {
  const res = http.get(ENDPOINTS.profile, {
    headers: authHeaders(),
    tags: { name: TAGS.profile },
  });
  checkObjectResponse(res);
  return res;
}

export function hitDashboardPemasok() {
  const res = http.get(ENDPOINTS.dashboardPemasok, {
    headers: authHeaders(),
    tags: { name: TAGS.dashboardPemasok },
  });
  const body = checkObjectResponse(res);
  return body;
}

export function hitRiwayatPemasok() {
  const res = http.get(ENDPOINTS.riwayatPemasok, {
    headers: authHeaders(),
    tags: { name: TAGS.riwayatPemasok },
  });
  return checkListResponse(res);
}

export function hitBarang() {
  const res = http.get(ENDPOINTS.barang, {
    headers: authHeaders(),
    tags: { name: TAGS.barang },
  });
  checkListResponse(res);
  return res;
}

export function hitKategori() {
  const res = http.get(ENDPOINTS.kategori, {
    headers: authHeaders(),
    tags: { name: TAGS.kategori },
  });
  checkListResponse(res);
  return res;
}

// ------------------------------------------------------------------
// Alur dinamis: ambil riwayat lalu buka detail / verifikasi nota
// ------------------------------------------------------------------

function pickRandomRow(body) {
  if (!body || !Array.isArray(body.data) || body.data.length === 0) return null;
  return body.data[Math.floor(Math.random() * body.data.length)];
}

export function hitDetailPembelian() {
  const riwayat = hitRiwayatPemasok();
  const row = pickRandomRow(riwayat);
  if (!row || !row.id_pembelian) return null;

  const res = http.get(ENDPOINTS.detailPembelian(row.id_pembelian), {
    headers: authHeaders(),
    tags: { name: TAGS.detailPembelian },
  });
  checkObjectResponse(res);
  return res;
}

export function hitVerifyNota() {
  const riwayat = hitRiwayatPemasok();
  const row = pickRandomRow(riwayat);
  if (!row || !row.nomor_transaksi) return null;

  const res = http.get(ENDPOINTS.publicVerify(row.nomor_transaksi), {
    tags: { name: TAGS.publicVerify },
  });
  checkVerifyResponse(res);
  return res;
}

// ------------------------------------------------------------------
// Kumpulan alur dengan bobot, meniru perilaku user yang menjelajah
// ------------------------------------------------------------------

const JOURNEY_FLOWS = [
  { weight: 25, fn: hitDashboardPemasok },
  { weight: 20, fn: hitRiwayatPemasok },
  { weight: 15, fn: hitPublicPrices },
  { weight: 10, fn: hitProfile },
  { weight: 10, fn: hitDetailPembelian },
  { weight: 10, fn: hitBarang },
  { weight: 5, fn: hitVerifyNota },
  { weight: 5, fn: hitKategori },
];

export function runUserJourney() {
  login();
  const totalWeight = JOURNEY_FLOWS.reduce((sum, item) => sum + item.weight, 0);
  let pick = Math.random() * totalWeight;
  for (const item of JOURNEY_FLOWS) {
    pick -= item.weight;
    if (pick <= 0) {
      item.fn();
      return;
    }
  }
  JOURNEY_FLOWS[0].fn();
}

/**
 * Pemeriksaan menyeluruh untuk smoke test: semua endpoint diakses berurutan.
 */
export function runFullCheck() {
  hitHealth();
  login();
  hitProfile();
  hitDashboardPemasok();
  hitRiwayatPemasok();
  hitDetailPembelian();
  hitVerifyNota();
  hitPublicPrices();
  hitBarang();
  hitKategori();
}

export { parseJson };
