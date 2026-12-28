<template>
  <aside 
    class="fixed inset-y-0 left-0 z-40 w-64 bg-white/55 backdrop-blur-xl backdrop-saturate-150 border-r border-white/85 shadow-[6px_0_28px_rgba(6,78,59,0.06),inset_-1px_0_0_rgba(255,255,255,0.7)] text-slate-600 transform transition-transform duration-200 ease-in-out lg:translate-x-0 lg:static lg:h-full shrink-0 flex flex-col justify-between"
    :class="isOpen ? 'translate-x-0' : '-translate-x-full'"
  >
    <div class="overflow-y-auto flex-1">
      <!-- Brand Sidebar Header -->
      <div class="px-5 py-4 border-b border-emerald-500/10 flex items-center justify-between">
        <router-link to="/dashboard" class="flex items-center gap-2.5 group">
          <div class="w-9 h-9 rounded-lg bg-gradient-to-br from-emerald-600 to-teal-500 text-white font-bold flex items-center justify-center text-sm shadow-sm shadow-emerald-600/25 group-hover:brightness-105 transition">
            <Recycle class="w-5 h-5" />
          </div>
          <div>
            <h1 class="text-sm font-extrabold font-display text-emerald-950 tracking-tight leading-none">K.A.G SISTEM</h1>
            <p class="text-[11px] text-emerald-700 font-semibold mt-0.5">Pengepul Barang Bekas</p>
          </div>
        </router-link>
        <button @click="$emit('close')" class="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-emerald-50 hover:text-emerald-800">
          <X class="w-4 h-4" />
        </button>
      </div>

      <!-- Navigation Links -->
      <nav class="px-3.5 py-4 space-y-1 text-xs font-semibold">
        <!-- Common Route -->
        <router-link 
          to="/dashboard" 
          @click="$emit('close')"
          class="flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-200"
          :class="$route.path === '/dashboard' 
            ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md shadow-emerald-500/20' 
            : 'text-slate-600 hover:bg-emerald-50/80 hover:text-emerald-700'"
        >
          <LayoutDashboard class="w-4 h-4" />
          <span>Dashboard</span>
        </router-link>

        <!-- Menu Khusus Pemilik/Pengepul -->
        <template v-if="authStore.isPemilik">
          <div class="pt-4 pb-1 px-3.5 text-[10px] uppercase font-extrabold text-emerald-700/60 tracking-wider">
            Operasional
          </div>

          <router-link 
            to="/pembelian" 
            @click="$emit('close')"
            class="flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-200"
            :class="$route.path.startsWith('/pembelian') 
              ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md shadow-emerald-500/20' 
              : 'text-slate-600 hover:bg-emerald-50/80 hover:text-emerald-700'"
          >
            <Scale class="w-4 h-4" />
            <span>Pembelian (Timbang)</span>
          </router-link>

          <router-link 
            to="/penjualan" 
            @click="$emit('close')"
            class="flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-200"
            :class="$route.path.startsWith('/penjualan') 
              ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md shadow-emerald-500/20' 
              : 'text-slate-600 hover:bg-emerald-50/80 hover:text-emerald-700'"
          >
            <Truck class="w-4 h-4" />
            <span>Penjualan (Pabrik)</span>
          </router-link>

          <router-link
            to="/pengolahan"
            @click="$emit('close')"
            class="flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-200"
            :class="$route.path.startsWith('/pengolahan')
              ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md shadow-emerald-500/20'
              : 'text-slate-600 hover:bg-emerald-50/80 hover:text-emerald-700'"
          >
            <Recycle class="w-4 h-4" />
            <span>Pengolahan Barang</span>
          </router-link>

          <router-link
            to="/stok"
            @click="$emit('close')"
            class="flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-200"
            :class="$route.path === '/stok'
              ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md shadow-emerald-500/20'
              : 'text-slate-600 hover:bg-emerald-50/80 hover:text-emerald-700'"
          >
            <Boxes class="w-4 h-4" />
            <span>Kelola Stok Gudang</span>
          </router-link>

          <router-link
            to="/notifikasi"
            @click="$emit('close')"
            class="flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-200"
            :class="$route.path === '/notifikasi'
              ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md shadow-emerald-500/20'
              : 'text-slate-600 hover:bg-emerald-50/80 hover:text-emerald-700'"
          >
            <Bell class="w-4 h-4" />
            <span>Notifikasi Stok</span>
          </router-link>

          <div class="pt-4 pb-1 px-3.5 text-[10px] uppercase font-extrabold text-emerald-700/60 tracking-wider">
            Data Master
          </div>

          <router-link 
            to="/barang" 
            @click="$emit('close')"
            class="flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-200"
            :class="$route.path === '/barang' 
              ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md shadow-emerald-500/20' 
              : 'text-slate-600 hover:bg-emerald-50/80 hover:text-emerald-700'"
          >
            <Package class="w-4 h-4" />
            <span>Data Barang</span>
          </router-link>

          <router-link 
            to="/kategori" 
            @click="$emit('close')"
            class="flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-200"
            :class="$route.path === '/kategori' 
              ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md shadow-emerald-500/20' 
              : 'text-slate-600 hover:bg-emerald-50/80 hover:text-emerald-700'"
          >
            <Layers class="w-4 h-4" />
            <span>Kategori Barang</span>
          </router-link>

          <router-link 
            to="/harga" 
            @click="$emit('close')"
            class="flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-200"
            :class="$route.path === '/harga' 
              ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md shadow-emerald-500/20' 
              : 'text-slate-600 hover:bg-emerald-50/80 hover:text-emerald-700'"
          >
            <Coins class="w-4 h-4" />
            <span>Kelola Harga Master</span>
          </router-link>

          <router-link 
            to="/pemasok" 
            @click="$emit('close')"
            class="flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-200"
            :class="$route.path === '/pemasok' 
              ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md shadow-emerald-500/20' 
              : 'text-slate-600 hover:bg-emerald-50/80 hover:text-emerald-700'"
          >
            <Users class="w-4 h-4" />
            <span>Data Pemasok</span>
          </router-link>

          <router-link 
            to="/pembeli" 
            @click="$emit('close')"
            class="flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-200"
            :class="$route.path === '/pembeli' 
              ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md shadow-emerald-500/20' 
              : 'text-slate-600 hover:bg-emerald-50/80 hover:text-emerald-700'"
          >
            <Building2 class="w-4 h-4" />
            <span>Data Pembeli / Pabrik</span>
          </router-link>

          <div class="pt-4 pb-1 px-3.5 text-[10px] uppercase font-extrabold text-emerald-700/60 tracking-wider">
            Analisis &amp; Laporan
          </div>

          <router-link 
            to="/laporan" 
            @click="$emit('close')"
            class="flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-200"
            :class="$route.path === '/laporan' 
              ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md shadow-emerald-500/20' 
              : 'text-slate-600 hover:bg-emerald-50/80 hover:text-emerald-700'"
          >
            <TrendingUp class="w-4 h-4" />
            <span>Laporan &amp; Keuntungan</span>
          </router-link>
        </template>

        <!-- Menu Khusus Pemasok -->
        <template v-if="authStore.isPemasok">
          <div class="pt-4 pb-1 px-3.5 text-[10px] uppercase font-extrabold text-emerald-700/60 tracking-wider">
            Area Pemasok
          </div>

          <router-link 
            to="/riwayat-saya" 
            @click="$emit('close')"
            class="flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-200"
            :class="$route.path === '/riwayat-saya' 
              ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md shadow-emerald-500/20' 
              : 'text-slate-600 hover:bg-emerald-50/80 hover:text-emerald-700'"
          >
            <Receipt class="w-4 h-4" />
            <span>Riwayat Setoran Timbang</span>
          </router-link>

          <router-link 
            to="/profil" 
            @click="$emit('close')"
            class="flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-200"
            :class="$route.path === '/profil' 
              ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md shadow-emerald-500/20' 
              : 'text-slate-600 hover:bg-emerald-50/80 hover:text-emerald-700'"
          >
            <UserCircle class="w-4 h-4" />
            <span>Profil Saya</span>
          </router-link>
        </template>
      </nav>
    </div>

    <!-- Footer Sidebar -->
    <div class="p-4 border-t border-emerald-500/10 bg-emerald-50/40 text-[11px] text-slate-500">
      <div class="flex items-center justify-between">
        <span class="font-semibold text-slate-700">K.A.G Pengepul Web</span>
        <span class="text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded font-mono font-bold text-[10px]">v1.0</span>
      </div>
    </div>
  </aside>
</template>

<script setup>
import { useAuthStore } from '../stores/auth';
import { 
  LayoutDashboard, Scale, Truck, Boxes, Package, Layers,
  Coins, Users, Building2, TrendingUp, Receipt, UserCircle, X, Recycle, Bell
} from 'lucide-vue-next';

defineProps({
  isOpen: Boolean
});

defineEmits(['close']);

const authStore = useAuthStore();
</script>
