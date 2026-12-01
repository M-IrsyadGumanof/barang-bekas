<template>
  <div class="min-h-screen bg-gradient-to-br from-emerald-50/70 via-white to-teal-50/50 flex flex-col justify-between">
    <!-- Header -->
    <header class="bg-white/90 backdrop-blur-md border-b border-emerald-100 py-3.5 px-4 sm:px-6 sticky top-0 z-20">
      <div class="max-w-4xl mx-auto flex items-center justify-between">
        <router-link to="/" class="flex items-center gap-2.5">
          <div class="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 text-white flex items-center justify-center font-bold text-sm shadow-sm">
            <Recycle class="w-4 h-4" />
          </div>
          <div>
            <span class="font-extrabold text-slate-800 text-sm block leading-none">Verifikasi Nota QR</span>
            <span class="text-[10px] text-emerald-600 font-semibold">K.A.G Gudang Barang Bekas</span>
          </div>
        </router-link>
        <div class="flex items-center gap-3">
          <router-link 
            v-if="authStore.isAuthenticated" 
            to="/dashboard" 
            class="text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-xl transition"
          >
            Dashboard Saya
          </router-link>
          <router-link to="/" class="text-xs text-slate-500 hover:text-emerald-600 font-semibold">
            &larr; Beranda
          </router-link>
        </div>
      </div>
    </header>

    <main class="max-w-xl mx-auto p-4 sm:p-6 w-full flex-1 flex flex-col justify-center">
      <div class="bg-white rounded-3xl shadow-lg shadow-emerald-950/5 border border-emerald-100 p-5 sm:p-8 space-y-5">
        <div class="text-center">
          <div class="w-12 h-12 bg-gradient-to-tr from-emerald-500 to-teal-400 text-white rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-md shadow-emerald-500/20">
            <QrCode class="w-6 h-6" />
          </div>
          <h2 class="text-lg sm:text-xl font-black text-slate-900">Verifikasi Bukti Transaksi</h2>
          <p class="text-xs text-slate-500 mt-1">
            Scan QR Code dengan kamera HP/laptop atau masukkan Nomor Transaksi untuk melihat detail nota.
          </p>
        </div>

        <!-- Tombol Scan Kamera & Input Manual -->
        <div class="space-y-3">
          <div class="flex flex-col sm:flex-row gap-2">
            <button 
              type="button"
              @click="toggleScanner"
              class="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer"
              :class="scannerActive 
                ? 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100' 
                : 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'"
            >
              <Camera v-if="!scannerActive" class="w-4 h-4" />
              <X v-else class="w-4 h-4" />
              <span>{{ scannerActive ? 'Tutup Kamera' : 'Scan QR Kamera' }}</span>
            </button>

            <form @submit.prevent="verify()" class="flex-1 flex gap-2">
              <input 
                v-model="tokenInput"
                type="text" 
                placeholder="No. Transaksi atau Token QR..."
                required
                class="flex-1 min-w-0 px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-400"
              />
              <button 
                type="submit" 
                :disabled="loading"
                class="bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-700 hover:to-teal-600 text-white font-bold px-4 py-2.5 rounded-xl text-xs transition flex items-center gap-1.5 disabled:opacity-60 cursor-pointer shadow-sm"
              >
                <Search class="w-3.5 h-3.5" />
                <span>Cek</span>
              </button>
            </form>
          </div>

          <!-- Area Kamera QR Scanner -->
          <div v-if="scannerActive" class="rounded-2xl overflow-hidden border border-emerald-200 bg-slate-50 p-3 space-y-2">
            <div id="qr-reader" class="w-full rounded-xl overflow-hidden"></div>
            <p class="text-[11px] text-center text-slate-500">
              Arahkan kamera ke QR Code yang tertera pada nota transaksi.
            </p>
          </div>
          <div v-if="scannerError" class="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800">
            {{ scannerError }}
          </div>
        </div>

        <div v-if="loading" class="py-8 text-center text-xs text-slate-500">
          Memeriksa keaslian transaksi...
        </div>

        <div v-else-if="errorMsg" class="p-3.5 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 font-medium">
          {{ errorMsg }}
        </div>

        <!-- Detail Hasil Verifikasi -->
        <div v-if="transaksi" class="border border-emerald-200 bg-gradient-to-br from-emerald-50/60 to-white rounded-2xl p-5 space-y-4">
          <div class="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-emerald-100">
            <div>
              <span class="inline-flex items-center gap-1 text-[10px] font-extrabold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-full">
                <CheckCircle2 class="w-3.5 h-3.5 text-emerald-600" />
                TRANSAKSI {{ transaksi.jenis_transaksi?.toUpperCase() }} TERVERIFIKASI
              </span>
              <h4 class="text-base font-black text-slate-900 mt-1.5 font-mono">
                {{ transaksi.nomor_transaksi }}
              </h4>
            </div>
            <span 
              class="text-[11px] font-bold px-2.5 py-1 rounded-full border"
              :class="transaksi.status_pembayaran === 'Lunas' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'"
            >
              {{ transaksi.status_pembayaran }}
            </span>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600">
            <div>
              <span class="text-slate-400 block text-[11px]">Tanggal &amp; Waktu:</span>
              <span class="font-bold text-slate-800">{{ new Date(transaksi.tanggal_transaksi).toLocaleString('id-ID') }}</span>
            </div>
            <div>
              <span class="text-slate-400 block text-[11px]">
                {{ transaksi.jenis_transaksi === 'Penjualan' ? 'Pembeli / Pabrik:' : 'Pemasok / Penyetor:' }}
              </span>
              <span class="font-bold text-slate-800">
                {{ transaksi.nama_pemasok || transaksi.nama_pembeli }}
                <span class="font-mono text-slate-400 font-normal">({{ transaksi.kode_pemasok || transaksi.kode_pembeli }})</span>
              </span>
            </div>
          </div>

          <!-- Rincian Item -->
          <div>
            <span class="text-xs font-bold text-slate-700 block mb-2">Rincian Barang:</span>
            <div class="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100 text-xs overflow-hidden">
              <div 
                v-for="(item, idx) in transaksi.items" 
                :key="idx" 
                class="p-3 flex items-center justify-between gap-3"
              >
                <div>
                  <span class="font-bold text-slate-800">{{ item.nama_barang }}</span>
                  <span v-if="item.nama_kategori" class="text-[10px] text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded ml-1.5 font-semibold">
                    {{ item.nama_kategori }}
                  </span>
                  <span class="text-slate-500 block text-[11px] mt-0.5 font-mono">
                    {{ Number(item.jumlah_berat).toLocaleString('id-ID') }} {{ item.satuan }} &times; Rp {{ Number(item.harga_satuan).toLocaleString('id-ID') }}
                  </span>
                </div>
                <span class="font-extrabold text-slate-900 font-mono shrink-0">
                  Rp {{ Number(item.subtotal).toLocaleString('id-ID') }}
                </span>
              </div>
            </div>
          </div>

          <div v-if="transaksi.catatan" class="p-3 rounded-xl bg-slate-50 border border-slate-100 text-[11px] text-slate-600">
            <strong class="text-slate-700">Catatan:</strong> {{ transaksi.catatan }}
          </div>

          <div class="flex items-center justify-between pt-3 border-t border-emerald-200">
            <span class="text-xs sm:text-sm font-bold text-slate-800">Total Transaksi:</span>
            <span class="text-xl font-black text-emerald-700 font-mono">
              Rp {{ Number(transaksi.total_transaksi || transaksi.total_pembelian || transaksi.total_penjualan || 0).toLocaleString('id-ID') }}
            </span>
          </div>

          <!-- Aksi Cepat ke Akun User -->
          <div class="pt-3 border-t border-emerald-100 flex flex-wrap items-center justify-between gap-2">
            <router-link 
              v-if="authStore.isAuthenticated"
              :to="accountTargetRoute"
              class="w-full sm:w-auto flex-1 text-center bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-700 hover:to-teal-600 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition shadow-sm flex items-center justify-center gap-1.5"
            >
              <LayoutDashboard class="w-3.5 h-3.5" />
              <span>{{ authStore.isPemasok ? 'Buka di Riwayat Akun Saya' : 'Lihat di Daftar Transaksi' }}</span>
            </router-link>

            <router-link 
              v-else
              :to="{ path: '/login', query: { redirect: currentAccountRedirect } }"
              class="w-full sm:w-auto flex-1 text-center bg-white hover:bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold px-4 py-2.5 rounded-xl transition flex items-center justify-center gap-1.5"
            >
              <LogIn class="w-3.5 h-3.5" />
              <span>Masuk ke Akun Saya</span>
            </router-link>
          </div>
        </div>
      </div>
    </main>

    <footer class="text-center py-4 text-xs text-slate-400">
      K.A.G Gudang Barang Bekas &copy; 2026
    </footer>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Html5Qrcode } from 'html5-qrcode';
import { useAuthStore } from '@/stores/auth';
import { transaksiService } from '@/services/transaksiService';
import { QrCode, Search, Camera, X, CheckCircle2, Recycle, LayoutDashboard, LogIn } from 'lucide-vue-next';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

const tokenInput = ref('');
const loading = ref(false);
const errorMsg = ref('');
const transaksi = ref(null);

const scannerActive = ref(false);
const scannerError = ref('');
let html5QrCode = null;

const accountTargetRoute = computed(() => {
  if (authStore.isPemasok) return '/riwayat-saya';
  return transaksi.value?.jenis_transaksi === 'Penjualan' ? '/penjualan' : '/pembelian';
});

const currentAccountRedirect = computed(() => {
  return route.fullPath || '/dashboard';
});

const extractToken = (raw) => {
  const text = (raw || '').trim();
  if (text.includes('/verifikasi/')) {
    return decodeURIComponent(text.split('/verifikasi/').pop().split('?')[0]);
  }
  return text;
};

const stopScanner = async () => {
  if (html5QrCode) {
    try {
      if (html5QrCode.isScanning) {
        await html5QrCode.stop();
      }
      html5QrCode.clear();
    } catch {
      // Abaikan jika sudah berhenti
    }
    html5QrCode = null;
  }
  scannerActive.value = false;
};

const toggleScanner = async () => {
  scannerError.value = '';
  if (scannerActive.value) {
    await stopScanner();
    return;
  }

  scannerActive.value = true;
  await nextTick();

  try {
    html5QrCode = new Html5Qrcode('qr-reader');
    await html5QrCode.start(
      { facingMode: 'environment' },
      { fps: 10, qrbox: { width: 220, height: 220 } },
      async (decodedText) => {
        const cleanToken = extractToken(decodedText);
        tokenInput.value = cleanToken;
        await stopScanner();
        router.replace(`/verifikasi/${encodeURIComponent(cleanToken)}`);
        verify(cleanToken);
      },
      () => {
        // Frame tanpa QR, lanjutkan scan
      }
    );
  } catch (err) {
    scannerError.value = 'Kamera tidak dapat diakses. Pastikan izin kamera aktif atau gunakan HTTPS/localhost.';
    await stopScanner();
  }
};

const verify = async (overrideToken) => {
  const tokenToVerify = extractToken(overrideToken ?? tokenInput.value);
  if (!tokenToVerify) return;

  tokenInput.value = tokenToVerify;
  loading.value = true;
  errorMsg.value = '';
  transaksi.value = null;

  try {
    const res = await transaksiService.verifyQr(tokenToVerify);
    transaksi.value = res.data.data;
  } catch (err) {
    errorMsg.value = err.response?.data?.message || 'Transaksi tidak ditemukan atau kode tidak valid.';
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  if (route.params.token) {
    tokenInput.value = route.params.token;
    verify(route.params.token);
  }
});

onBeforeUnmount(() => {
  stopScanner();
});
</script>
