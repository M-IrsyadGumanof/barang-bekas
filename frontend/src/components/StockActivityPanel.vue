<template>
  <div class="glass-surface rounded-3xl p-5 sm:p-6 flex flex-col">
    <div class="flex items-start justify-between gap-3 mb-4">
      <div class="flex items-center gap-2.5 min-w-0">
        <div class="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
          <Activity class="w-4 h-4" />
        </div>
        <div class="min-w-0">
          <h3 class="font-extrabold text-slate-900 text-sm">Aktivitas Stok Terbaru</h3>
          <p class="text-[11px] text-slate-400">Perubahan stok dari pembelian, penjualan, dan pengolahan</p>
        </div>
      </div>
      <router-link
        to="/stok"
        class="text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-xl transition shrink-0"
      >
        Lihat Stok &rarr;
      </router-link>
    </div>

    <div v-if="loading && !activities.length" class="py-12 flex flex-col items-center justify-center gap-2 text-slate-400">
      <Loader2 class="w-5 h-5 animate-spin text-emerald-600" />
      <span class="text-xs">Memuat aktivitas stok...</span>
    </div>

    <div v-else-if="activities.length" class="divide-y divide-slate-100/80 max-h-[430px] overflow-y-auto pr-1">
      <router-link
        v-for="(activity, idx) in activities"
        :key="`${activity.tipe}-${activity.nomor_transaksi}-${activity.id_barang}-${activity.arah}-${idx}`"
        :to="{ path: '/stok', query: { barang: activity.id_barang } }"
        class="py-3 flex items-start gap-3 hover:bg-emerald-50/40 px-2 -mx-2 rounded-xl transition-colors"
      >
        <div
          class="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
          :class="activity.arah === 'masuk' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-600'"
        >
          <component :is="iconFor(activity)" class="w-4 h-4" />
        </div>

        <div class="min-w-0 flex-1">
          <div class="flex items-start justify-between gap-2">
            <p class="text-xs font-bold text-slate-800 truncate">{{ activity.nama_barang }}</p>
            <span
              class="font-mono text-xs font-extrabold shrink-0"
              :class="activity.arah === 'masuk' ? 'text-emerald-700' : 'text-rose-600'"
            >
              {{ activity.arah === 'masuk' ? '+' : '-' }}{{ formatQty(activity.jumlah) }} {{ activity.satuan }}
            </span>
          </div>
          <p class="text-[10px] text-slate-400 mt-0.5 truncate">
            {{ activity.tipe }} &middot; <span class="font-mono">{{ activity.nomor_transaksi }}</span>
            <span v-if="activity.nama_pihak"> &middot; {{ activity.nama_pihak }}</span>
          </p>
          <p class="text-[10px] text-slate-400 mt-0.5">{{ formatDateTime(activity.waktu) }}</p>
        </div>
      </router-link>
    </div>

    <div v-else class="py-12 text-center">
      <Activity class="w-9 h-9 text-slate-300 mx-auto mb-2" />
      <p class="text-xs font-semibold text-slate-600">Belum ada aktivitas stok.</p>
      <p class="text-[11px] text-slate-400 mt-1">Aktivitas akan muncul setelah ada transaksi atau pengolahan selesai.</p>
    </div>
  </div>
</template>

<script setup>
import { Activity, Loader2, Recycle, Scale, Truck } from 'lucide-vue-next';

defineProps({
  activities: {
    type: Array,
    default: () => []
  },
  loading: Boolean
});

const iconFor = (activity) => {
  if (activity.tipe === 'Pembelian') return Scale;
  if (activity.tipe === 'Penjualan') return Truck;
  if (activity.tipe === 'Pengolahan') return Recycle;
  return Activity;
};

const formatQty = (value) => Number(value || 0).toLocaleString('id-ID', {
  maximumFractionDigits: 2
});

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
</script>
