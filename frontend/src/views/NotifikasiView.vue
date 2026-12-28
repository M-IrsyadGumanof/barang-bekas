<template>
  <div class="space-y-5 max-w-6xl mx-auto">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <h2 class="text-xl font-bold text-slate-900">Notifikasi Stok</h2>
        <p class="text-xs text-slate-500">Pantau peringatan aktif dan riwayat perubahan status stok gudang</p>
      </div>
      <div class="flex items-center gap-2 self-start">
        <button
          @click="fetchNotifikasi"
          :disabled="loading"
          class="glass-btn-ghost text-xs px-3.5 py-2.5"
          title="Perbarui Data"
        >
          <RefreshCw class="w-4 h-4" :class="loading ? 'animate-spin' : ''" />
          <span>Perbarui</span>
        </button>
        <router-link to="/stok" class="glass-btn-primary text-xs px-4 py-2.5">
          <Boxes class="w-4 h-4" />
          <span>Kelola Stok</span>
        </router-link>
      </div>
    </div>

    <!-- Ringkasan -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
      <div class="glass-surface rounded-2xl p-4">
        <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Peringatan Aktif</span>
        <p class="font-mono font-black text-2xl text-amber-700 mt-1.5">{{ summary.peringatan_aktif || 0 }}</p>
        <p class="text-[10px] text-slate-400 mt-0.5">Mencapai batas peringatan</p>
      </div>
      <div class="glass-surface rounded-2xl p-4">
        <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Stok Kritis</span>
        <p class="font-mono font-black text-2xl text-rose-700 mt-1.5">{{ summary.kritis_aktif || 0 }}</p>
        <p class="text-[10px] text-slate-400 mt-0.5">Mencapai batas maksimum</p>
      </div>
      <div class="glass-surface rounded-2xl p-4">
        <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Aktif</span>
        <p class="font-mono font-black text-2xl text-slate-800 mt-1.5">{{ summary.aktif || 0 }}</p>
        <p class="text-[10px] text-slate-400 mt-0.5">{{ summary.belum_dibaca || 0 }} belum dibaca</p>
      </div>
      <div class="glass-surface rounded-2xl p-4">
        <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Riwayat</span>
        <p class="font-mono font-black text-2xl text-slate-700 mt-1.5">{{ summary.riwayat || 0 }}</p>
        <p class="text-[10px] text-slate-400 mt-0.5">Notifikasi yang sudah pulih</p>
      </div>
    </div>

    <div v-if="errorMessage" class="p-3 rounded-xl text-xs bg-rose-50 text-rose-700 border border-rose-200 flex items-center justify-between gap-3">
      <span>{{ errorMessage }}</span>
      <button @click="fetchNotifikasi" class="font-bold underline shrink-0 cursor-pointer">Coba Lagi</button>
    </div>

    <!-- Filter -->
    <div class="glass-surface rounded-2xl p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center gap-3">
      <div class="inline-flex rounded-xl bg-emerald-50/70 border border-emerald-500/15 p-1 self-start">
        <button
          v-for="tab in tabOptions"
          :key="tab.value"
          @click="activeTab = tab.value"
          class="px-3.5 py-1.5 rounded-lg text-[11px] font-bold transition cursor-pointer"
          :class="activeTab === tab.value
            ? 'bg-white text-emerald-800 shadow-sm'
            : 'text-slate-500 hover:text-emerald-700'"
        >
          {{ tab.label }}
        </button>
      </div>

      <div class="flex flex-1 flex-col sm:flex-row gap-2.5">
        <select v-model="statusFilter" class="glass-select px-3 py-2 text-xs sm:w-44" aria-label="Filter status">
          <option value="">Semua Status</option>
          <option value="Peringatan">Peringatan</option>
          <option value="Kritis">Kritis</option>
        </select>

        <div class="relative flex-1">
          <Search class="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            v-model="searchQuery"
            @input="onSearchInput"
            type="search"
            placeholder="Cari nama atau kode barang..."
            class="glass-input pl-9 pr-3 py-2 text-xs"
            aria-label="Cari notifikasi"
          />
        </div>
      </div>
    </div>

    <!-- Daftar Notifikasi -->
    <div v-if="loading && !notifikasiList.length" class="glass-surface rounded-2xl py-14 flex flex-col items-center justify-center gap-2 text-slate-400">
      <Loader2 class="w-6 h-6 animate-spin text-emerald-600" />
      <span class="text-xs">Memuat notifikasi stok...</span>
    </div>

    <div v-else-if="notifikasiList.length" class="space-y-3">
      <article
        v-for="item in notifikasiList"
        :key="item.id_notifikasi"
        class="glass-surface rounded-2xl p-4 border-l-4 transition hover:bg-white/80"
        :class="cardBorderClass(item)"
      >
        <div class="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div class="flex items-start gap-3 min-w-0 flex-1">
            <div
              class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
              :class="iconClass(item)"
            >
              <component :is="iconFor(item)" class="w-4 h-4" />
            </div>

            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-2">
                <h3 class="text-sm font-extrabold text-slate-900">{{ item.nama_barang }}</h3>
                <StockStatusBadge :status="item.status_stok" />
                <span
                  class="glass-badge text-[10px]"
                  :class="item.is_active ? 'glass-badge-sky' : 'glass-badge-slate'"
                >
                  {{ item.is_active ? 'Aktif' : 'Riwayat' }}
                </span>
                <span v-if="!item.is_read && item.is_active" class="inline-flex items-center gap-1 text-[10px] font-bold text-rose-600">
                  <span class="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                  Belum dibaca
                </span>
              </div>
              <p class="text-[10px] text-slate-400 font-mono mt-1">
                {{ item.kode_barang }} &middot; {{ item.nama_kategori }}
              </p>

              <div class="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-2 mt-3 text-[11px]">
                <div>
                  <p class="text-[10px] text-slate-400">Stok saat ini</p>
                  <p class="font-mono font-bold text-slate-800">{{ formatQty(item.jumlah_stok) }} {{ item.satuan }}</p>
                </div>
                <div>
                  <p class="text-[10px] text-slate-400">Stok saat notifikasi</p>
                  <p class="font-mono font-bold text-slate-700">{{ formatQty(item.jumlah_stok_saat_notifikasi) }} {{ item.satuan }}</p>
                </div>
                <div>
                  <p class="text-[10px] text-slate-400">Batas peringatan / maks</p>
                  <p class="font-mono font-bold text-slate-700">
                    {{ item.batas_peringatan !== null ? formatQty(item.batas_peringatan) : '-' }}
                    /
                    {{ item.batas_maksimum !== null ? formatQty(item.batas_maksimum) : '-' }}
                  </p>
                </div>
                <div>
                  <p class="text-[10px] text-slate-400">Waktu notifikasi</p>
                  <p class="font-semibold text-slate-700">{{ formatDateTime(item.created_at) }}</p>
                </div>
              </div>

              <p v-if="item.status_saat_ini !== item.status_stok" class="text-[10px] text-slate-500 mt-2">
                Status saat ini:
                <StockStatusBadge :status="item.status_saat_ini" />
              </p>
            </div>
          </div>

          <div class="flex items-center gap-2 shrink-0 lg:pl-2 lg:flex-col lg:items-stretch xl:flex-row xl:items-center">
            <button
              @click="openDetail(item)"
              class="glass-btn-ghost px-3 py-2 text-[11px]"
            >
              <FileText class="w-3.5 h-3.5" />
              <span>Detail</span>
            </button>
            <router-link
              :to="{ path: '/stok', query: { barang: item.id_barang } }"
              class="glass-btn-ghost px-3 py-2 text-[11px]"
            >
              <Boxes class="w-3.5 h-3.5" />
              <span>Lihat Stok</span>
            </router-link>
            <button
              v-if="!item.is_read"
              @click="markRead(item)"
              class="glass-btn-primary px-3 py-2 text-[11px]"
            >
              <Check class="w-3.5 h-3.5" />
              <span>Tandai Dibaca</span>
            </button>
          </div>
        </div>
      </article>
    </div>

    <div v-else class="glass-surface rounded-2xl py-14 text-center">
      <Bell class="w-10 h-10 text-slate-300 mx-auto mb-2" />
      <p class="text-sm font-semibold text-slate-600">Tidak ada notifikasi yang sesuai.</p>
      <p class="text-xs text-slate-400 mt-1">Coba ubah filter atau kata kunci pencarian.</p>
      <button
        v-if="hasActiveFilter"
        @click="resetFilter"
        class="glass-btn-ghost px-4 py-2 text-xs mt-4"
      >
        Reset Filter
      </button>
    </div>

    <p v-if="total > notifikasiList.length" class="text-[11px] text-slate-400 text-center">
      Menampilkan {{ notifikasiList.length }} dari {{ total }} notifikasi.
    </p>

    <!-- Modal Detail -->
    <Modal :is-open="detailOpen" title="Detail Notifikasi Stok" size="lg" @close="closeDetail">
      <div v-if="selectedNotif" class="space-y-4 text-xs">
        <div class="flex flex-wrap items-start justify-between gap-3 border-b border-emerald-500/15 pb-3">
          <div>
            <p class="font-extrabold text-slate-900 text-sm">{{ selectedNotif.nama_barang }}</p>
            <p class="text-[10px] text-slate-400 font-mono mt-0.5">
              {{ selectedNotif.kode_barang }} &middot; {{ selectedNotif.nama_kategori }}
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <StockStatusBadge :status="selectedNotif.status_stok" />
            <span
              class="glass-badge text-[10px]"
              :class="selectedNotif.is_active ? 'glass-badge-sky' : 'glass-badge-slate'"
            >
              {{ selectedNotif.is_active ? 'Aktif' : 'Riwayat' }}
            </span>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div class="rounded-xl bg-white/55 border border-emerald-500/15 p-3">
            <p class="text-[10px] font-bold uppercase tracking-wide text-slate-400">Stok Saat Ini</p>
            <p class="font-mono font-black text-lg text-slate-900 mt-1">
              {{ formatQty(selectedNotif.jumlah_stok) }} {{ selectedNotif.satuan }}
            </p>
            <p class="mt-1.5">Status saat ini: <StockStatusBadge :status="selectedNotif.status_saat_ini" /></p>
          </div>

          <div class="rounded-xl bg-white/55 border border-emerald-500/15 p-3">
            <p class="text-[10px] font-bold uppercase tracking-wide text-slate-400">Saat Notifikasi Dibuat</p>
            <p class="font-mono font-black text-lg text-slate-900 mt-1">
              {{ formatQty(selectedNotif.jumlah_stok_saat_notifikasi) }} {{ selectedNotif.satuan }}
            </p>
            <p class="text-[11px] text-slate-500 mt-1.5">
              Status: <b class="text-slate-800">{{ selectedNotif.status_stok }}</b>
            </p>
          </div>

          <div class="rounded-xl bg-white/55 border border-emerald-500/15 p-3 space-y-1.5">
            <p class="text-[10px] font-bold uppercase tracking-wide text-slate-400">Batas Stok Saat Ini</p>
            <p>Peringatan: <b class="font-mono text-amber-700">{{ selectedNotif.batas_peringatan !== null ? formatQty(selectedNotif.batas_peringatan) : '-' }} {{ selectedNotif.satuan }}</b></p>
            <p>Maksimum: <b class="font-mono text-rose-700">{{ selectedNotif.batas_maksimum !== null ? formatQty(selectedNotif.batas_maksimum) : '-' }} {{ selectedNotif.satuan }}</b></p>
            <p v-if="selectedNotif.batas_maksimum !== null" class="text-[11px] text-slate-500">
              Penggunaan: <b class="font-mono text-slate-800">{{ formatPercent(selectedNotif.persentase_pemakaian) }}</b>
            </p>
          </div>

          <div class="rounded-xl bg-white/55 border border-emerald-500/15 p-3 space-y-1.5">
            <p class="text-[10px] font-bold uppercase tracking-wide text-slate-400">Batas Saat Notifikasi</p>
            <p>Peringatan: <b class="font-mono text-amber-700">{{ formatQty(selectedNotif.batas_peringatan_saat_notifikasi) }} {{ selectedNotif.satuan }}</b></p>
            <p>Maksimum: <b class="font-mono text-rose-700">{{ formatQty(selectedNotif.batas_maksimum_saat_notifikasi) }} {{ selectedNotif.satuan }}</b></p>
          </div>
        </div>

        <div class="rounded-xl bg-white/55 border border-emerald-500/15 p-3 grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
          <p><span class="text-slate-400">Dibuat:</span> <b class="text-slate-700">{{ formatDateTime(selectedNotif.created_at) }}</b></p>
          <p><span class="text-slate-400">Pulih:</span> <b class="text-slate-700">{{ selectedNotif.resolved_at ? formatDateTime(selectedNotif.resolved_at) : '-' }}</b></p>
          <p><span class="text-slate-400">Dibaca:</span> <b class="text-slate-700">{{ selectedNotif.dibaca_pada ? formatDateTime(selectedNotif.dibaca_pada) : 'Belum' }}</b></p>
        </div>

        <div class="flex flex-wrap items-center justify-end gap-2 pt-2">
          <button
            v-if="!selectedNotif.is_read"
            @click="markRead(selectedNotif)"
            class="glass-btn-primary px-4 py-2 text-xs"
          >
            <Check class="w-4 h-4" />
            <span>Tandai Sudah Dibaca</span>
          </button>
          <router-link
            :to="{ path: '/stok', query: { barang: selectedNotif.id_barang } }"
            class="glass-btn-ghost px-4 py-2 text-xs"
            @click="closeDetail"
          >
            <Boxes class="w-4 h-4" />
            <span>Lihat Stok</span>
          </router-link>
        </div>
      </div>
    </Modal>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue';
import { notifikasiService } from '../services/notifikasiService';
import { useToastStore } from '../stores/toast';
import Modal from '../components/Modal.vue';
import StockStatusBadge from '../components/StockStatusBadge.vue';
import {
  AlertTriangle, AlertOctagon, Bell, Boxes, Check, FileText,
  History, Loader2, RefreshCw, Search
} from 'lucide-vue-next';

const tabOptions = [
  { value: 'semua', label: 'Semua' },
  { value: 'aktif', label: 'Aktif' },
  { value: 'riwayat', label: 'Riwayat' }
];

const toast = useToastStore();
const notifikasiList = ref([]);
const summary = ref({});
const total = ref(0);
const loading = ref(false);
const errorMessage = ref('');

const activeTab = ref('semua');
const statusFilter = ref('');
const searchQuery = ref('');

const detailOpen = ref(false);
const selectedNotif = ref(null);

let searchTimer = null;

const hasActiveFilter = computed(() => activeTab.value !== 'semua' || Boolean(statusFilter.value) || Boolean(searchQuery.value.trim()));

const formatQty = (value) => Number(value || 0).toLocaleString('id-ID', {
  maximumFractionDigits: 2
});

const formatPercent = (value) => {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '-';
  return `${Number(value).toLocaleString('id-ID', { maximumFractionDigits: 1 })}%`;
};

const formatDateTime = (value) => {
  if (!value) return '-';
  return new Date(value).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const iconFor = (item) => {
  if (item.status_stok === 'Kritis') return AlertOctagon;
  if (item.status_stok === 'Peringatan') return AlertTriangle;
  return History;
};

const iconClass = (item) => {
  if (!item.is_active) return 'bg-slate-100 text-slate-500';
  if (item.status_stok === 'Kritis') return 'bg-rose-100 text-rose-600';
  return 'bg-amber-100 text-amber-600';
};

const cardBorderClass = (item) => {
  if (!item.is_active) return 'border-l-slate-300';
  if (item.status_stok === 'Kritis') return 'border-l-rose-500';
  return 'border-l-amber-500';
};

const fetchNotifikasi = async () => {
  loading.value = true;
  errorMessage.value = '';
  try {
    const params = { limit: 100 };
    if (activeTab.value === 'aktif') params.aktif = '1';
    if (activeTab.value === 'riwayat') params.aktif = '0';
    if (statusFilter.value) params.status = statusFilter.value;
    if (searchQuery.value.trim()) params.q = searchQuery.value.trim();

    const res = await notifikasiService.getAll(params);
    notifikasiList.value = res.data.data || [];
    total.value = Number(res.data.total) || 0;
    summary.value = res.data.summary || {};
  } catch (err) {
    errorMessage.value = err.response?.data?.message || 'Gagal memuat notifikasi stok.';
  } finally {
    loading.value = false;
  }
};

const onSearchInput = () => {
  if (searchTimer) clearTimeout(searchTimer);
  searchTimer = setTimeout(fetchNotifikasi, 350);
};

const resetFilter = () => {
  activeTab.value = 'semua';
  statusFilter.value = '';
  searchQuery.value = '';
  fetchNotifikasi();
};

const openDetail = (item) => {
  selectedNotif.value = item;
  detailOpen.value = true;
};

const closeDetail = () => {
  detailOpen.value = false;
  selectedNotif.value = null;
};

const markRead = async (item) => {
  if (!item || item.is_read) return;
  try {
    const res = await notifikasiService.tandaiDibaca(item.id_notifikasi);
    const updated = res.data.data;
    const idx = notifikasiList.value.findIndex(row => row.id_notifikasi === item.id_notifikasi);
    if (idx >= 0) notifikasiList.value[idx] = updated;
    if (selectedNotif.value?.id_notifikasi === item.id_notifikasi) {
      selectedNotif.value = updated;
    }
    if (item.is_active) {
      summary.value = {
        ...summary.value,
        belum_dibaca: Math.max(0, (Number(summary.value.belum_dibaca) || 0) - 1)
      };
    }
    toast.success('Notifikasi ditandai sudah dibaca.');
  } catch (err) {
    const message = err.response?.data?.message || 'Gagal menandai notifikasi.';
    errorMessage.value = message;
    toast.error(message);
  }
};

watch([activeTab, statusFilter], () => {
  fetchNotifikasi();
});

onMounted(fetchNotifikasi);

onBeforeUnmount(() => {
  if (searchTimer) clearTimeout(searchTimer);
});
</script>
