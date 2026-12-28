<template>
  <div class="glass-surface rounded-3xl p-5 sm:p-6 flex flex-col">
    <div class="flex items-start justify-between gap-3 mb-4">
      <div class="flex items-center gap-2.5 min-w-0">
        <div class="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
          <AlertTriangle class="w-4 h-4" />
        </div>
        <div class="min-w-0">
          <div class="flex items-center gap-2">
            <h3 class="font-extrabold text-slate-900 text-sm">Peringatan Stok</h3>
            <span v-if="alerts.length" class="glass-badge glass-badge-rose text-[10px]">{{ alerts.length }} item</span>
          </div>
          <p class="text-[11px] text-slate-400">Barang yang mencapai batas peringatan atau maksimum</p>
        </div>
      </div>
      <router-link
        to="/stok"
        class="text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-xl transition shrink-0"
      >
        Lihat Semua &rarr;
      </router-link>
    </div>

    <div v-if="loading && !alerts.length" class="py-12 flex flex-col items-center justify-center gap-2 text-slate-400">
      <Loader2 class="w-5 h-5 animate-spin text-emerald-600" />
      <span class="text-xs">Memuat status stok...</span>
    </div>

    <div v-else-if="alerts.length" class="space-y-3 max-h-[430px] overflow-y-auto pr-1">
      <router-link
        v-for="item in alerts"
        :key="item.id_barang"
        :to="{ path: '/stok', query: { barang: item.id_barang } }"
        class="block rounded-2xl border p-3.5 transition hover:-translate-y-0.5 hover:shadow-sm"
        :class="item.status_stok === 'Kritis'
          ? 'border-rose-200/80 bg-rose-50/45 hover:bg-rose-50/70'
          : 'border-amber-200/80 bg-amber-50/40 hover:bg-amber-50/65'"
      >
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <p class="text-xs font-bold text-slate-800 truncate">{{ item.nama_barang }}</p>
            <p class="text-[10px] text-slate-400 font-mono mt-0.5">
              {{ item.kode_barang }} &middot; {{ item.nama_kategori }}
            </p>
          </div>
          <StockStatusBadge :status="item.status_stok" />
        </div>

        <div class="mt-3 flex flex-wrap items-end justify-between gap-2 text-[11px]">
          <div class="font-mono">
            <span class="font-black text-slate-800 text-sm">{{ formatQty(item.jumlah_stok) }} {{ item.satuan }}</span>
            <span class="text-slate-400"> / maks {{ formatQty(item.batas_maksimum) }} {{ item.satuan }}</span>
          </div>
          <span
            class="font-mono font-bold"
            :class="item.status_stok === 'Kritis' ? 'text-rose-700' : 'text-amber-700'"
          >
            {{ formatPercent(item.persentase_pemakaian) }}
          </span>
        </div>

        <div class="mt-2 h-2.5 w-full rounded-full bg-white/75 overflow-hidden border border-white/80">
          <div
            class="h-full rounded-full transition-all duration-700"
            :class="item.status_stok === 'Kritis'
              ? 'bg-gradient-to-r from-rose-500 to-red-400'
              : 'bg-gradient-to-r from-amber-500 to-orange-400'"
            :style="{ width: barWidth(item.persentase_pemakaian) + '%' }"
          ></div>
        </div>

        <div class="mt-2 flex flex-wrap items-center justify-between gap-1 text-[10px] text-slate-500">
          <span>Batas peringatan: <b class="font-mono text-slate-700">{{ formatQty(item.batas_peringatan) }} {{ item.satuan }}</b></span>
          <span class="inline-flex items-center gap-1 font-semibold text-slate-600">
            Atur stok <ChevronRight class="w-3 h-3" />
          </span>
        </div>
      </router-link>
    </div>

    <div v-else class="py-12 text-center">
      <CheckCircle2 class="w-9 h-9 text-emerald-400 mx-auto mb-2" />
      <p class="text-xs font-semibold text-slate-600">Tidak ada peringatan stok saat ini.</p>
      <p class="text-[11px] text-slate-400 mt-1">Seluruh barang yang memiliki batas stok berada di kondisi aman.</p>
    </div>
  </div>
</template>

<script setup>
import { AlertTriangle, CheckCircle2, ChevronRight, Loader2 } from 'lucide-vue-next';
import StockStatusBadge from './StockStatusBadge.vue';

defineProps({
  alerts: {
    type: Array,
    default: () => []
  },
  loading: Boolean
});

const formatQty = (value) => Number(value || 0).toLocaleString('id-ID', {
  maximumFractionDigits: 2
});

const formatPercent = (value) => {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '-';
  return `${Number(value).toLocaleString('id-ID', { maximumFractionDigits: 1 })}%`;
};

const barWidth = (value) => {
  const num = Number(value || 0);
  if (!Number.isFinite(num) || num <= 0) return 0;
  return Math.min(100, num);
};
</script>
