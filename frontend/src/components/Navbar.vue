<template>
  <header class="bg-white/55 backdrop-blur-xl backdrop-saturate-150 border-b border-white/80 shadow-[0_4px_24px_rgba(6,78,59,0.06),inset_0_-1px_0_rgba(255,255,255,0.6)] sticky top-0 z-30 px-4 sm:px-6 py-3 flex items-center justify-between">
    <div class="flex items-center gap-3">
      <button 
        @click="$emit('toggle-sidebar')" 
        class="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-emerald-50 hover:text-emerald-800 transition"
        aria-label="Toggle Menu"
      >
        <Menu class="w-5 h-5" />
      </button>

      <router-link to="/dashboard" class="flex items-center gap-2.5 group lg:hidden">
        <div class="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-600 to-teal-500 text-white flex items-center justify-center font-bold text-sm shadow-sm shadow-emerald-600/25">
          <Recycle class="w-4 h-4" />
        </div>
        <span class="font-bold font-display text-emerald-950 text-sm tracking-tight">K.A.G Pengepul</span>
      </router-link>

      <div class="hidden lg:flex items-center gap-2 text-xs text-slate-500">
        <span class="font-semibold text-emerald-800 bg-emerald-50/80 px-2.5 py-1 rounded-md border border-emerald-500/20">
          Panel Manajemen
        </span>
        <span class="text-emerald-500/40">/</span>
        <span class="font-semibold text-emerald-950">{{ pageTitle }}</span>
      </div>
    </div>

    <!-- User Profile & Action -->
    <div class="flex items-center gap-3">
      <div v-if="authStore.isPemilik" ref="notifRef" class="relative">
        <button
          @click="notifOpen = !notifOpen"
          :aria-expanded="notifOpen"
          aria-label="Notifikasi stok"
          class="relative p-2 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50/80 rounded-xl transition cursor-pointer"
        >
          <Bell class="w-4 h-4" />
          <span
            v-if="stockAlertStore.activeCount > 0"
            class="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center leading-none shadow-sm"
          >
            {{ badgeText }}
          </span>
        </button>

        <transition
          enter-active-class="transition duration-150 ease-out"
          enter-from-class="opacity-0 translate-y-1 scale-95"
          enter-to-class="opacity-100 translate-y-0 scale-100"
          leave-active-class="transition duration-100 ease-in"
          leave-from-class="opacity-100"
          leave-to-class="opacity-0"
        >
          <div
            v-if="notifOpen"
            class="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] glass-panel rounded-2xl overflow-hidden z-50 shadow-xl"
          >
            <div class="px-4 py-3 border-b border-emerald-500/15 flex items-center justify-between gap-2">
              <div>
                <p class="text-xs font-extrabold text-emerald-950">Notifikasi Stok</p>
                <p class="text-[10px] text-slate-500">{{ stockAlertStore.activeCount }} peringatan aktif</p>
              </div>
              <span class="w-7 h-7 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
                <Bell class="w-3.5 h-3.5" />
              </span>
            </div>

            <div v-if="stockAlertStore.loading && !stockAlertStore.alerts.length" class="p-4 flex items-center justify-center gap-2 text-[11px] text-slate-500">
              <Loader2 class="w-4 h-4 animate-spin text-emerald-600" />
              <span>Memuat...</span>
            </div>

            <div v-else-if="stockAlertStore.latestAlerts.length" class="max-h-80 overflow-y-auto p-2 space-y-1">
              <router-link
                v-for="alert in stockAlertStore.latestAlerts"
                :key="alert.id_barang"
                :to="{ path: '/stok', query: { barang: alert.id_barang } }"
                @click="notifOpen = false"
                class="block rounded-xl p-2.5 hover:bg-white/80 transition"
              >
                <div class="flex items-start justify-between gap-2">
                  <p class="text-[11px] font-bold text-slate-800 truncate">{{ alert.nama_barang }}</p>
                  <StockStatusBadge :status="alert.status_stok" />
                </div>
                <p class="text-[10px] text-slate-500 font-mono mt-1">
                  {{ formatQty(alert.jumlah_stok) }} / {{ formatQty(alert.batas_maksimum) }} {{ alert.satuan }}
                </p>
                <div class="mt-1.5 h-1.5 rounded-full bg-white/80 overflow-hidden">
                  <div
                    class="h-full rounded-full"
                    :class="alert.status_stok === 'Kritis' ? 'bg-rose-500' : 'bg-amber-500'"
                    :style="{ width: Math.min(100, Number(alert.persentase_pemakaian) || 0) + '%' }"
                  ></div>
                </div>
              </router-link>
              <p
                v-if="stockAlertStore.activeCount > stockAlertStore.latestAlerts.length"
                class="px-2.5 pt-1 text-[10px] text-slate-400"
              >
                +{{ stockAlertStore.activeCount - stockAlertStore.latestAlerts.length }} peringatan lainnya
              </p>
            </div>

            <div v-else class="p-6 text-center">
              <CheckCircle2 class="w-7 h-7 text-emerald-400 mx-auto mb-1.5" />
              <p class="text-[11px] font-semibold text-slate-600">Tidak ada peringatan stok.</p>
              <p class="text-[10px] text-slate-400 mt-0.5">Semua stok dalam batas aman.</p>
            </div>

            <div class="px-3 py-2.5 border-t border-emerald-500/15 bg-emerald-50/35">
              <router-link
                to="/notifikasi"
                @click="notifOpen = false"
                class="flex items-center justify-center gap-1 text-[11px] font-bold text-emerald-700 hover:text-emerald-900"
              >
                Lihat Semua Notifikasi &rarr;
              </router-link>
            </div>
          </div>
        </transition>
      </div>

      <router-link 
        to="/" 
        class="hidden md:inline-flex glass-btn-ghost items-center gap-1.5 text-xs px-3 py-1.5"
      >
        <Globe class="w-3.5 h-3.5 text-emerald-700" />
        Halaman Publik
      </router-link>

      <div class="flex items-center gap-2.5 border-l border-emerald-500/15 pl-3">
        <div class="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-600 to-teal-500 text-white flex items-center justify-center font-bold text-xs shadow-sm shadow-emerald-600/25">
          {{ userInitial }}
        </div>
        <div class="text-left hidden sm:block">
          <p class="text-xs font-bold text-emerald-950 leading-tight">
            {{ authStore.currentUser?.nama_pemasok || authStore.currentUser?.username }}
          </p>
          <span 
            class="text-[10px] px-1.5 py-0.5 rounded font-semibold inline-block mt-0.5"
            :class="authStore.isPemilik ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'"
          >
            {{ authStore.currentUser?.role }}
          </span>
        </div>

        <button 
          @click="showLogoutModal = true" 
          title="Keluar dari akun"
          class="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50/80 rounded-xl transition cursor-pointer"
        >
          <LogOut class="w-4 h-4" />
        </button>
      </div>
    </div>

    <!-- Modal Konfirmasi Logout -->
    <Modal 
      :is-open="showLogoutModal" 
      title="Konfirmasi Keluar" 
      size="sm"
      @close="showLogoutModal = false"
    >
      <div class="py-2 text-center sm:text-left space-y-2">
        <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
          Apakah Anda yakin ingin keluar dari sesi sistem saat ini?
        </p>
      </div>
      <template #footer>
        <button 
          @click="showLogoutModal = false" 
          class="glass-btn-ghost px-3.5 py-2 text-xs"
        >
          Batal
        </button>
        <button 
          @click="confirmLogout" 
          class="glass-btn-danger px-4 py-2 text-xs"
        >
          Ya, Keluar
        </button>
      </template>
    </Modal>
  </header>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { useStockAlertStore } from '../stores/stockAlert';
import Modal from './Modal.vue';
import StockStatusBadge from './StockStatusBadge.vue';
import { Menu, Globe, LogOut, Recycle, Bell, Loader2, CheckCircle2 } from 'lucide-vue-next';

defineEmits(['toggle-sidebar']);

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();
const stockAlertStore = useStockAlertStore();
const showLogoutModal = ref(false);
const notifOpen = ref(false);
const notifRef = ref(null);
let alertTimer = null;

const badgeText = computed(() => {
  const count = stockAlertStore.activeCount;
  return count > 99 ? '99+' : count;
});

const formatQty = (value) => Number(value || 0).toLocaleString('id-ID', {
  maximumFractionDigits: 2
});

const userInitial = computed(() => {
  const name = authStore.currentUser?.nama_pemasok || authStore.currentUser?.username || 'U';
  return name.charAt(0).toUpperCase();
});

const pageTitle = computed(() => {
  const map = {
    Dashboard: 'Dashboard Utama',
    Pemasok: 'Data Pemasok',
    Pembeli: 'Data Pembeli & Pabrik',
    Barang: 'Data Barang Bekas',
    Kategori: 'Kategori Barang',
    Harga: 'Kelola Harga Master',
    TransaksiPembelian: 'Transaksi Pembelian',
    TransaksiPembelianForm: 'Catat Timbang Masuk',
    TransaksiPenjualan: 'Transaksi Penjualan',
    TransaksiPenjualanForm: 'Jual ke Pabrik',
    Stok: 'Monitoring Stok Gudang',
    Notifikasi: 'Notifikasi Stok',
    Laporan: 'Laporan & Keuntungan',
    RiwayatPemasok: 'Riwayat Setoran Saya',
    Profil: 'Profil Akun'
  };
  return map[route.name] || 'Sistem Pengepul';
});

const fetchAlerts = () => {
  if (authStore.isPemilik) {
    stockAlertStore.fetchRingkasan();
  }
};

const handleClickOutside = (event) => {
  if (notifOpen.value && notifRef.value && !notifRef.value.contains(event.target)) {
    notifOpen.value = false;
  }
};

const handleKeydown = (event) => {
  if (event.key === 'Escape') notifOpen.value = false;
};

watch(() => route.fullPath, () => {
  notifOpen.value = false;
  fetchAlerts();
});

onMounted(() => {
  fetchAlerts();
  alertTimer = setInterval(fetchAlerts, 30000);
  document.addEventListener('click', handleClickOutside);
  document.addEventListener('keydown', handleKeydown);
});

onBeforeUnmount(() => {
  if (alertTimer) clearInterval(alertTimer);
  document.removeEventListener('click', handleClickOutside);
  document.removeEventListener('keydown', handleKeydown);
});

const confirmLogout = () => {
  showLogoutModal.value = false;
  notifOpen.value = false;
  stockAlertStore.reset();
  authStore.logout();
  router.push('/login');
};
</script>
