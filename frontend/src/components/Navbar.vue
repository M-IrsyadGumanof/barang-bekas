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
import { ref, computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import Modal from './Modal.vue';
import { Menu, Globe, LogOut, Recycle } from 'lucide-vue-next';

defineEmits(['toggle-sidebar']);

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();
const showLogoutModal = ref(false);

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
    Laporan: 'Laporan & Keuntungan',
    RiwayatPemasok: 'Riwayat Setoran Saya',
    Profil: 'Profil Akun'
  };
  return map[route.name] || 'Sistem Pengepul';
});

const confirmLogout = () => {
  showLogoutModal.value = false;
  authStore.logout();
  router.push('/login');
};
</script>
