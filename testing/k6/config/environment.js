// Konfigurasi pusat pengujian k6.
// Semua nilai dapat diubah lewat environment variable (lihat README).
//
// Contoh PowerShell:
//   $env:K6_BASE_URL="http://localhost:5000"
//   $env:K6_PEMASOK_USERNAME="andi_pemasok"
//   $env:K6_PEMASOK_PASSWORD="pemasok123"

const toNumber = (value, fallback) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

export const BASE_URL = (__ENV.K6_BASE_URL || 'http://localhost:5000').replace(/\/+$/, '');
export const API_BASE_URL = `${BASE_URL}/api`;

// Kredensial hanya dibaca dari environment variable, tidak pernah ditulis di kode.
export const CREDENTIALS = {
  username: __ENV.K6_PEMASOK_USERNAME || '',
  password: __ENV.K6_PEMASOK_PASSWORD || '',
};

// Daftar endpoint yang diuji (alur Pemasok / user).
export const ENDPOINTS = {
  login: `${API_BASE_URL}/auth/login`,
  profile: `${API_BASE_URL}/auth/profile`,
  dashboardPemasok: `${API_BASE_URL}/dashboard/pemasok`,
  riwayatPemasok: `${API_BASE_URL}/pembelian/riwayat-saya`,
  detailPembelian: (id) => `${API_BASE_URL}/pembelian/${id}`,
  publicPrices: `${API_BASE_URL}/public/prices`,
  publicVerify: (token) => `${API_BASE_URL}/public/verify/${encodeURIComponent(token)}`,
  barang: `${API_BASE_URL}/barang`,
  kategori: `${API_BASE_URL}/kategori`,
  health: `${API_BASE_URL}/health`,
};

// Tag nama request agar ringkasan k6 menampilkan metrik per endpoint.
export const TAGS = {
  login: 'POST /api/auth/login',
  profile: 'GET /api/auth/profile',
  dashboardPemasok: 'GET /api/dashboard/pemasok',
  riwayatPemasok: 'GET /api/pembelian/riwayat-saya',
  detailPembelian: 'GET /api/pembelian/:id',
  publicPrices: 'GET /api/public/prices',
  publicVerify: 'GET /api/public/verify/:token',
  barang: 'GET /api/barang',
  kategori: 'GET /api/kategori',
  health: 'GET /api/health',
};

// Threshold default (bisa dioverride lewat env).
const P95_MS = toNumber(__ENV.K6_P95_MS, 1000);
const ERROR_RATE = toNumber(__ENV.K6_ERROR_RATE, 0.01);
const CHECKS_RATE = toNumber(__ENV.K6_CHECKS_RATE, 0.99);

export const THRESHOLDS = {
  http_req_duration: [`p(95)<${P95_MS}`],
  http_req_failed: [`rate<${ERROR_RATE}`],
  checks: [`rate>${CHECKS_RATE}`],
};

// Statistik ringkasan agar laporan menampilkan avg/median/P90/P95/P99.
export const SUMMARY_TREND_STATS = ['avg', 'min', 'med', 'max', 'p(90)', 'p(95)', 'p(99)'];

// Jeda antar iterasi (detik) supaya mirip perilaku user, bukan hammering tanpa jeda.
export const THINK_TIME_MIN = toNumber(__ENV.K6_THINK_TIME_MIN, 0.5);
export const THINK_TIME_MAX = toNumber(__ENV.K6_THINK_TIME_MAX, 1.5);

// ------------------------------------------------------------------
// Konfigurasi tahapan per jenis pengujian
// ------------------------------------------------------------------

export const SMOKE = {
  vus: toNumber(__ENV.K6_SMOKE_VUS, 1),
  duration: __ENV.K6_SMOKE_DURATION || '30s',
};

export const LOAD_MAX_VUS = toNumber(__ENV.K6_LOAD_MAX_VUS, 20);

export const LOAD_STAGES = [
  { duration: __ENV.K6_LOAD_RAMP || '1m', target: Math.round(LOAD_MAX_VUS * 0.25) },
  { duration: __ENV.K6_LOAD_HOLD || '2m', target: Math.round(LOAD_MAX_VUS * 0.25) },
  { duration: __ENV.K6_LOAD_RAMP || '1m', target: Math.round(LOAD_MAX_VUS * 0.5) },
  { duration: __ENV.K6_LOAD_HOLD || '2m', target: Math.round(LOAD_MAX_VUS * 0.5) },
  { duration: __ENV.K6_LOAD_RAMP || '1m', target: LOAD_MAX_VUS },
  { duration: __ENV.K6_LOAD_HOLD || '2m', target: LOAD_MAX_VUS },
  { duration: '30s', target: 0 },
];

export const STRESS_MAX_VUS = toNumber(__ENV.K6_STRESS_MAX_VUS, 50);
export const STRESS_STEP = toNumber(__ENV.K6_STRESS_STEP, 10);

// Naik bertahap 5 -> 10 -> 20 -> 30 -> 50 (disesuaikan dengan STEP).
export const STRESS_STAGES = (() => {
  const steps = [5];
  let current = 5;
  while (current < STRESS_MAX_VUS) {
    current = Math.min(current + STRESS_STEP, STRESS_MAX_VUS);
    steps.push(current);
  }
  const stages = [];
  steps.forEach((target) => {
    stages.push({ duration: __ENV.K6_STRESS_RAMP || '1m', target });
    stages.push({ duration: __ENV.K6_STRESS_HOLD || '1m', target });
  });
  stages.push({ duration: '30s', target: 0 });
  return stages;
})();

export const SPIKE_NORMAL_VUS = toNumber(__ENV.K6_SPIKE_NORMAL_VUS, 5);
export const SPIKE_PEAK_VUS = toNumber(__ENV.K6_SPIKE_PEAK_VUS, 50);

export const SPIKE_STAGES = [
  { duration: __ENV.K6_SPIKE_BASE_DURATION || '1m', target: SPIKE_NORMAL_VUS },
  { duration: __ENV.K6_SPIKE_RAMP || '10s', target: SPIKE_PEAK_VUS },
  { duration: __ENV.K6_SPIKE_HOLD || '1m', target: SPIKE_PEAK_VUS },
  { duration: __ENV.K6_SPIKE_RAMP || '10s', target: SPIKE_NORMAL_VUS },
  { duration: __ENV.K6_SPIKE_RECOVERY || '2m', target: SPIKE_NORMAL_VUS },
  { duration: '15s', target: 0 },
];

export const SOAK_VUS = toNumber(__ENV.K6_SOAK_VUS, 10);
export const SOAK_STAGES = [
  { duration: __ENV.K6_SOAK_RAMP || '2m', target: SOAK_VUS },
  { duration: __ENV.K6_SOAK_DURATION || '10m', target: SOAK_VUS },
  { duration: '30s', target: 0 },
];
