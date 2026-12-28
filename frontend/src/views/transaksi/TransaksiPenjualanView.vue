<template>
  <div class="space-y-5">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <h2 class="text-xl font-bold text-slate-900">Transaksi Penjualan (Kirim ke Pabrik)</h2>
        <p class="text-xs text-slate-500">Pencatatan penjualan akumulasi barang bekas ke pabrik daur ulang / pengepul besar</p>
      </div>
      <router-link 
        to="/penjualan/buat" 
        class="glass-btn-primary text-xs px-4 py-2.5 self-start"
      >
        <PlusCircle class="w-4 h-4" />
        Catat Penjualan Pabrik
      </router-link>
    </div>

    <!-- Filter Bar -->
    <div class="glass-surface p-3.5 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs">
      <div class="flex flex-wrap items-center gap-2 flex-1">
        <div>
          <label class="text-[10px] text-slate-400 block mb-0.5">Mulai Tanggal</label>
          <input v-model="filter.startDate" type="date" class="glass-input px-2 py-1 text-xs" />
        </div>
        <div>
          <label class="text-[10px] text-slate-400 block mb-0.5">Sampai Tanggal</label>
          <input v-model="filter.endDate" type="date" class="glass-input px-2 py-1 text-xs" />
        </div>
        <div>
          <label class="text-[10px] text-slate-400 block mb-0.5">Filter Pembeli</label>
          <select v-model="filter.idPembeli" class="glass-select px-2 py-1 text-xs">
            <option value="">Semua Pembeli</option>
            <option v-for="p in pembeliOptions" :key="p.id_pembeli" :value="p.id_pembeli">
              {{ p.nama_pembeli }}
            </option>
          </select>
        </div>
        <button 
          @click="fetchData" 
          class="glass-btn-ghost self-end px-3 py-1.5 text-xs"
        >
          Terapkan
        </button>
      </div>

      <span class="text-slate-400 font-medium self-end">Total: {{ list.length }} Penjualan</span>
    </div>

    <!-- Tabel Transaksi Penjualan -->
    <div class="glass-surface rounded-2xl overflow-hidden">
      <div class="overflow-x-auto">
        <table class="glass-table text-left text-xs">
          <thead class="text-[10px]">
            <tr>
              <th class="py-3 px-4">No. Transaksi</th>
              <th class="py-3 px-4">Waktu</th>
              <th class="py-3 px-4">Pembeli / Pabrik</th>
              <th class="py-3 px-4">Pencatat</th>
              <th class="py-3 px-4">Total Penjualan</th>
              <th class="py-3 px-4">Status Bayar</th>
              <th class="py-3 px-4 text-center">Aksi / Nota</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in list" :key="item.id_penjualan" class="hover:bg-emerald-50/40">
              <td class="py-3 px-4 font-mono font-semibold text-emerald-700">{{ item.nomor_transaksi }}</td>
              <td class="py-3 px-4 text-slate-600">{{ formatDateTime(item.tanggal_transaksi) }}</td>
              <td class="py-3 px-4">
                <span class="font-medium text-slate-800">{{ item.nama_pembeli }}</span>
                <span class="text-[10px] text-slate-400 block font-mono">{{ item.kode_pembeli }} &bull; {{ item.jenis_pembeli }}</span>
              </td>
              <td class="py-3 px-4 text-slate-500">{{ item.nama_pencatat }}</td>
              <td class="py-3 px-4 font-bold text-slate-900">Rp {{ Number(item.total_penjualan).toLocaleString('id-ID') }}</td>
              <td class="py-3 px-4">
                <span 
                  class="glass-badge text-[10px]"
                  :class="item.status_pembayaran === 'Lunas' ? 'glass-badge-emerald' : 'glass-badge-amber'"
                >
                  {{ item.status_pembayaran }}
                </span>
              </td>
              <td class="py-3 px-4 text-center">
                <button 
                  @click="openDetail(item.id_penjualan)" 
                  class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/60 border border-emerald-500/15 hover:bg-emerald-50 hover:text-emerald-700 text-slate-600 font-medium transition"
                >
                  <Receipt class="w-3.5 h-3.5" />
                  Lihat Detail
                </button>
              </td>
            </tr>
            <tr v-if="list.length === 0">
              <td colspan="7" class="py-8 text-center text-slate-400">Belum ada transaksi penjualan pabrik.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal Detail Nota Penjualan -->
    <Modal :is-open="detailModalOpen" title="Detail Pengiriman & Penjualan Pabrik" size="lg" @close="detailModalOpen = false">
      <div v-if="selectedDetail" class="space-y-4 text-xs text-slate-700 p-2">
        <div class="border-b border-emerald-500/15 pb-3 flex justify-between items-start">
          <div>
            <h4 class="font-extrabold text-slate-900 text-base">NOTA PENJUALAN KE PABRIK</h4>
            <p class="text-[11px] text-slate-500">K.A.G Gudang Barang Bekas - Pengiriman Barang</p>
          </div>
          <div class="text-right">
            <span class="font-mono font-bold text-xs bg-white/60 px-2 py-1 rounded block">
              {{ selectedDetail.nomor_transaksi }}
            </span>
            <span class="text-[10px] text-slate-400 block mt-1">
              {{ formatDateTime(selectedDetail.tanggal_transaksi) }}
            </span>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-2 bg-white/50 p-2.5 rounded-lg border border-emerald-500/15">
          <div>
            <span class="text-slate-400 block text-[10px]">Pabrik Tujuan:</span>
            <span class="font-bold text-slate-800">{{ selectedDetail.nama_pembeli }} ({{ selectedDetail.jenis_pembeli }})</span>
            <p class="text-[10px] text-slate-500">{{ selectedDetail.alamat_pembeli }}</p>
          </div>
          <div class="text-right">
            <span class="text-slate-400 block text-[10px]">Pencatat:</span>
            <span class="font-semibold text-slate-800">{{ selectedDetail.nama_pencatat }}</span>
            <span class="text-[10px] block font-medium text-emerald-700">
              Status: {{ selectedDetail.status_pembayaran }}
            </span>
          </div>
        </div>

        <div>
          <table class="glass-table w-full text-left text-xs">
            <thead class="text-[11px]">
              <tr>
                <th class="p-2">Barang</th>
                <th class="p-2 text-right">Berat Dikirim</th>
                <th class="p-2 text-right">Harga Jual Pabrik</th>
                <th class="p-2 text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="it in selectedDetail.items" :key="it.id_detail_penjualan">
                <td class="p-2 font-medium">{{ it.nama_barang }}</td>
                <td class="p-2 text-right font-mono">{{ it.jumlah_berat }} {{ it.satuan }}</td>
                <td class="p-2 text-right font-mono">Rp {{ Number(it.harga_jual_satuan).toLocaleString('id-ID') }}</td>
                <td class="p-2 text-right font-bold font-mono">Rp {{ Number(it.subtotal).toLocaleString('id-ID') }}</td>
              </tr>
            </tbody>
            <tfoot>
              <tr class="bg-emerald-50/70 font-bold border-t border-emerald-500/15 text-sm">
                <td colspan="3" class="p-2 text-right">TOTAL PENJUALAN:</td>
                <td class="p-2 text-right text-emerald-700 font-mono">
                  Rp {{ Number(selectedDetail.total_penjualan).toLocaleString('id-ID') }}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </Modal>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { transaksiService } from '@/services/transaksiService';
import { masterService } from '@/services/masterService';
import { useToastStore } from '@/stores/toast';
import Modal from '@/components/Modal.vue';
import { PlusCircle, Receipt } from 'lucide-vue-next';

const toast = useToastStore();
const list = ref([]);
const pembeliOptions = ref([]);
const filter = ref({
  startDate: '',
  endDate: '',
  idPembeli: ''
});

const detailModalOpen = ref(false);
const selectedDetail = ref(null);

const formatDateTime = (str) => {
  if (!str) return '-';
  return new Date(str).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const fetchData = async () => {
  try {
    const res = await transaksiService.getAllPenjualan({
      startDate: filter.value.startDate,
      endDate: filter.value.endDate,
      id_pembeli: filter.value.idPembeli
    });
    list.value = res.data.data;
  } catch (err) {
    console.error('Gagal memuat penjualan:', err);
  }
};

const loadPembeli = async () => {
  try {
    const res = await masterService.getPembeli();
    pembeliOptions.value = res.data.data;
  } catch (err) {
    console.error('Gagal memuat pembeli:', err);
  }
};

const openDetail = async (id) => {
  try {
    const res = await transaksiService.getPenjualanById(id);
    selectedDetail.value = res.data.data;
    detailModalOpen.value = true;
  } catch (err) {
    toast.error('Gagal memuat detail penjualan.');
  }
};

onMounted(() => {
  loadPembeli();
  fetchData();
});
</script>

