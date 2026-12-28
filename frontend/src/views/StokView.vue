<template>
  <div class="space-y-5">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <h2 class="text-xl font-bold text-slate-900">Kelola Stok Gudang</h2>
        <p class="text-xs text-slate-500">Monitoring ketersediaan fisik barang bekas siap jual</p>
      </div>
      <button 
        @click="openAdjustModal"
        class="glass-btn-primary text-xs px-4 py-2.5 self-start"
      >
        <Sliders class="w-4 h-4" />
        Koreksi Stok Fisik (Opname)
      </button>
    </div>

    <!-- KPI Ringkasan Stok & Nilai Aset -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div class="glass-surface p-5 rounded-2xl">
        <span class="text-xs font-medium text-slate-500 uppercase tracking-wider">Total Muatan Fisik</span>
        <div class="text-2xl font-black text-slate-800 mt-2 font-mono">
          {{ Number(summary.total_stok_kg || 0).toLocaleString('id-ID') }} kg
        </div>
        <p class="text-xs text-slate-400 mt-1">Akumulasi seluruh barang di gudang</p>
      </div>

      <div class="glass-surface p-5 rounded-2xl">
        <span class="text-xs font-medium text-slate-500 uppercase tracking-wider">Estimasi Nilai Aset Stok</span>
        <div class="text-2xl font-black text-emerald-700 mt-2 font-mono">
          Rp {{ Number(summary.total_nilai_aset || 0).toLocaleString('id-ID') }}
        </div>
        <p class="text-xs text-slate-400 mt-1">Berdasarkan harga beli acuan terkini</p>
      </div>

      <div class="glass-surface p-5 rounded-2xl">
        <span class="text-xs font-medium text-slate-500 uppercase tracking-wider">Jenis Barang Siap Jual</span>
        <div class="text-2xl font-black text-teal-700 mt-2 font-mono">
          {{ summary.total_item_barang || 0 }} Komoditas
        </div>
        <p class="text-xs text-slate-400 mt-1">Siap dikirim ke mitra pabrik</p>
      </div>
    </div>

    <!-- Tabel Monitoring Stok -->
    <div class="glass-surface rounded-2xl overflow-hidden">
      <div class="px-5 py-4 border-b border-emerald-500/10 flex items-center justify-between gap-3 flex-wrap">
        <h3 class="font-bold text-slate-800 text-sm">Status Rincian Stok per Barang</h3>
        <span class="text-xs text-slate-400">Status dihitung otomatis dari stok dan batas yang tersimpan</span>
      </div>

      <div class="overflow-x-auto">
        <table class="glass-table text-left text-xs">
          <thead class="text-[10px]">
            <tr>
              <th class="py-3 px-4">Kode</th>
              <th class="py-3 px-4">Nama Barang</th>
              <th class="py-3 px-4">Kategori</th>
              <th class="py-3 px-4">Stok Fisik Tersedia</th>
              <th class="py-3 px-4">Status</th>
              <th class="py-3 px-4">Batas Stok</th>
              <th class="py-3 px-4">Harga Beli Lapak</th>
              <th class="py-3 px-4">Harga Jual Pabrik</th>
              <th class="py-3 px-4">Estimasi Nilai Barang</th>
              <th class="py-3 px-4">Terakhir Diperbarui</th>
              <th class="py-3 px-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="item in stokList"
              :key="item.id_barang"
              :id="`stok-row-${item.id_barang}`"
              class="hover:bg-emerald-50/40 transition-colors"
              :class="highlightId === item.id_barang ? 'bg-emerald-50/90 ring-1 ring-inset ring-emerald-300' : ''"
            >
              <td class="py-3 px-4 font-mono font-medium text-slate-700">{{ item.kode_barang }}</td>
              <td class="py-3 px-4 font-semibold text-slate-800">{{ item.nama_barang }}</td>
              <td class="py-3 px-4 text-slate-500">{{ item.nama_kategori }}</td>
              <td class="py-3 px-4">
                <div class="flex flex-col items-start gap-1">
                  <span
                    class="glass-badge text-xs font-mono font-extrabold px-2.5 py-1"
                    :class="item.jumlah_stok > 0 ? 'glass-badge-emerald' : 'glass-badge-slate'"
                  >
                    {{ formatQty(item.jumlah_stok) }} {{ item.satuan }}
                  </span>
                  <span v-if="item.persentase_pemakaian !== null" class="text-[10px] text-slate-400 font-mono">
                    {{ formatPercent(item.persentase_pemakaian) }} dari maks
                  </span>
                </div>
              </td>
              <td class="py-3 px-4">
                <StockStatusBadge :status="item.status_stok" />
              </td>
              <td class="py-3 px-4">
                <div v-if="item.batas_maksimum !== null" class="text-[10px] font-mono leading-relaxed whitespace-nowrap">
                  <span class="block text-amber-700">Peringatan: {{ formatQty(item.batas_peringatan) }}</span>
                  <span class="block text-rose-700">Maks: {{ formatQty(item.batas_maksimum) }}</span>
                </div>
                <span v-else class="text-[10px] text-slate-400">Belum diatur</span>
              </td>
              <td class="py-3 px-4 text-slate-600 font-mono">Rp {{ Number(item.harga_beli_aktif || 0).toLocaleString('id-ID') }}</td>
              <td class="py-3 px-4 text-teal-700 font-mono font-medium">Rp {{ Number(item.harga_jual_aktif || 0).toLocaleString('id-ID') }}</td>
              <td class="py-3 px-4 font-bold text-slate-900 font-mono">Rp {{ Number(item.nilai_aset_stok || 0).toLocaleString('id-ID') }}</td>
              <td class="py-3 px-4 text-slate-400 font-mono text-[11px]">{{ formatDateTime(item.updated_at) }}</td>
              <td class="py-3 px-4 text-right">
                <button
                  @click="openBatasModal(item)"
                  class="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:text-emerald-900 bg-white/60 border border-emerald-500/20 rounded-lg px-2.5 py-1.5 transition hover:bg-emerald-50 cursor-pointer whitespace-nowrap"
                >
                  <Settings2 class="w-3.5 h-3.5" />
                  <span>Atur Batas</span>
                </button>
              </td>
            </tr>
            <tr v-if="!stokList.length">
              <td colspan="11" class="py-8 text-center text-slate-400">Belum ada data stok barang.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal Koreksi Stok (Opname) -->
    <Modal :is-open="adjustModalOpen" title="Koreksi / Penyesuaian Stok Gudang" size="sm" @close="adjustModalOpen = false">
      <form @submit.prevent="submitAdjust" class="space-y-3.5 text-xs">
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Pilih Barang *</label>
          <select 
            v-model="adjustForm.id_barang" 
            required 
            class="glass-select w-full px-3 py-2 text-xs"
          >
            <option disabled value="">Pilih barang...</option>
            <option v-for="b in stokList" :key="b.id_barang" :value="b.id_barang">
              {{ b.nama_barang }} (Saat ini: {{ b.jumlah_stok }} {{ b.satuan }})
            </option>
          </select>
        </div>

        <div>
          <label class="block font-semibold text-slate-700 mb-1">Jumlah Stok Fisik Riil Terbaru (kg) *</label>
          <input 
            v-model.number="adjustForm.jumlah_stok_baru" 
            type="number" 
            step="0.01" 
            min="0" 
            required
            placeholder="cth: 200.5"
            class="glass-input px-3 py-2 text-xs"
          />
        </div>

        <div>
          <label class="block font-semibold text-slate-700 mb-1">Alasan Penyesuaian</label>
          <textarea 
            v-model="adjustForm.keterangan" 
            rows="2" 
            placeholder="Hasil timbang opname bulanan, penyusutan susut air, dll..."
            class="glass-input px-3 py-2 text-xs"
          ></textarea>
        </div>

        <div class="flex justify-end gap-2 pt-3">
          <button 
            type="button" 
            @click="adjustModalOpen = false" 
            class="glass-btn-ghost px-3.5 py-2 text-xs"
          >
            Batal
          </button>
          <button 
            type="submit" 
            class="glass-btn-primary px-4 py-2 text-xs"
          >
            Simpan Koreksi
          </button>
        </div>
      </form>
    </Modal>

    <!-- Modal Batas Stok -->
    <Modal :is-open="batasModalOpen" title="Atur Batas Stok" size="sm" @close="closeBatasModal">
      <form @submit.prevent="submitBatas" class="space-y-3.5 text-xs">
        <div class="rounded-xl bg-emerald-50/60 border border-emerald-500/15 p-3">
          <p class="font-bold text-slate-800">{{ batasForm.nama_barang }}</p>
          <p class="text-[11px] text-slate-500 mt-0.5">
            Stok saat ini:
            <b class="font-mono text-slate-800">{{ formatQty(batasForm.jumlah_stok) }} {{ batasForm.satuan }}</b>
          </p>
        </div>

        <div v-if="batasError" class="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[11px]">
          {{ batasError }}
        </div>

        <div>
          <label class="block font-semibold text-slate-700 mb-1">Batas Peringatan ({{ batasForm.satuan }}) *</label>
          <input
            v-model.number="batasForm.batas_peringatan"
            type="number"
            step="0.01"
            min="0.01"
            required
            placeholder="cth: 4000"
            class="glass-input px-3 py-2 text-xs"
          />
          <p class="text-[10px] text-slate-400 mt-1">Stok pada atau di atas nilai ini berstatus Peringatan.</p>
        </div>

        <div>
          <label class="block font-semibold text-slate-700 mb-1">Batas Maksimum ({{ batasForm.satuan }}) *</label>
          <input
            v-model.number="batasForm.batas_maksimum"
            type="number"
            step="0.01"
            min="0.02"
            required
            placeholder="cth: 5000"
            class="glass-input px-3 py-2 text-xs"
          />
          <p class="text-[10px] text-slate-400 mt-1">Stok pada atau di atas nilai ini berstatus Kritis. Harus lebih besar dari batas peringatan.</p>
        </div>

        <div class="rounded-xl bg-white/55 border border-emerald-500/15 p-3 flex items-center justify-between gap-2">
          <span class="text-[11px] text-slate-500">Status setelah disimpan akan dihitung ulang otomatis.</span>
          <StockStatusBadge :status="batasPreviewStatus" />
        </div>

        <div class="flex justify-end gap-2 pt-3">
          <button
            type="button"
            @click="closeBatasModal"
            class="glass-btn-ghost px-3.5 py-2 text-xs"
            :disabled="batasSaving"
          >
            Batal
          </button>
          <button
            type="submit"
            class="glass-btn-primary px-4 py-2 text-xs"
            :disabled="batasSaving"
          >
            {{ batasSaving ? 'Menyimpan...' : 'Simpan Batas' }}
          </button>
        </div>
      </form>
    </Modal>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import { transaksiService } from '../services/transaksiService';
import { useStockAlertStore } from '../stores/stockAlert';
import { useToastStore } from '../stores/toast';
import Modal from '../components/Modal.vue';
import StockStatusBadge from '../components/StockStatusBadge.vue';
import { Sliders, Settings2 } from 'lucide-vue-next';

const route = useRoute();
const stockAlertStore = useStockAlertStore();
const toast = useToastStore();

const stokList = ref([]);
const summary = ref({});
const adjustModalOpen = ref(false);

const adjustForm = ref({
  id_barang: '',
  jumlah_stok_baru: null,
  keterangan: ''
});

const batasModalOpen = ref(false);
const batasSaving = ref(false);
const batasError = ref('');
const batasForm = ref({
  id_barang: '',
  nama_barang: '',
  satuan: 'kg',
  jumlah_stok: 0,
  batas_peringatan: null,
  batas_maksimum: null
});

const highlightId = computed(() => {
  const id = Number(route.query.barang);
  return Number.isInteger(id) && id > 0 ? id : null;
});

const batasPreviewStatus = computed(() => {
  const stok = Number(batasForm.value.jumlah_stok) || 0;
  const peringatan = Number(batasForm.value.batas_peringatan);
  const maksimum = Number(batasForm.value.batas_maksimum);
  if (!Number.isFinite(peringatan) || !Number.isFinite(maksimum) || maksimum <= 0 || peringatan <= 0 || peringatan >= maksimum) {
    return 'Belum Diatur';
  }
  if (stok >= maksimum) return 'Kritis';
  if (stok >= peringatan) return 'Peringatan';
  return 'Aman';
});

const formatQty = (value) => Number(value || 0).toLocaleString('id-ID', {
  maximumFractionDigits: 2
});

const formatPercent = (value) => {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '-';
  return `${Number(value).toLocaleString('id-ID', { maximumFractionDigits: 1 })}%`;
};

const formatDateTime = (str) => {
  if (!str) return '-';
  return new Date(str).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const scrollToHighlight = () => {
  if (!highlightId.value) return;
  nextTick(() => {
    document.getElementById(`stok-row-${highlightId.value}`)?.scrollIntoView({
      behavior: 'smooth',
      block: 'center'
    });
  });
};

const fetchStok = async () => {
  try {
    const res = await transaksiService.getStok();
    stokList.value = res.data.data;
    summary.value = res.data.summary;
  } catch (err) {
    console.error('Gagal memuat stok:', err);
  }
};

const openAdjustModal = () => {
  adjustForm.value = {
    id_barang: stokList.value[0]?.id_barang || '',
    jumlah_stok_baru: null,
    keterangan: ''
  };
  adjustModalOpen.value = true;
};

const submitAdjust = async () => {
  try {
    await transaksiService.adjustStok(adjustForm.value);
    toast.success('Stok barang berhasil diperbarui.');
    adjustModalOpen.value = false;
    await fetchStok();
    stockAlertStore.fetchRingkasan({ force: true });
  } catch (err) {
    toast.error(err.response?.data?.message || 'Gagal menyesuaikan stok.');
  }
};

const openBatasModal = (item) => {
  batasError.value = '';
  batasForm.value = {
    id_barang: item.id_barang,
    nama_barang: item.nama_barang,
    satuan: item.satuan,
    jumlah_stok: item.jumlah_stok,
    batas_peringatan: item.batas_peringatan,
    batas_maksimum: item.batas_maksimum
  };
  batasModalOpen.value = true;
};

const closeBatasModal = () => {
  if (batasSaving.value) return;
  batasModalOpen.value = false;
  batasError.value = '';
};

const submitBatas = async () => {
  batasError.value = '';
  const peringatan = Number(batasForm.value.batas_peringatan);
  const maksimum = Number(batasForm.value.batas_maksimum);

  if (!Number.isFinite(peringatan) || !Number.isFinite(maksimum) || peringatan <= 0 || maksimum <= 0) {
    batasError.value = 'Batas peringatan dan batas maksimum harus berupa angka lebih besar dari 0.';
    return;
  }
  if (peringatan >= maksimum) {
    batasError.value = 'Batas peringatan harus lebih kecil dari batas maksimum.';
    return;
  }

  batasSaving.value = true;
  try {
    const res = await transaksiService.updateBatasStok(batasForm.value.id_barang, {
      batas_peringatan: peringatan,
      batas_maksimum: maksimum
    });
    batasModalOpen.value = false;
    toast.success(res.data?.message || 'Batas stok berhasil disimpan.');
    await fetchStok();
    stockAlertStore.fetchRingkasan({ force: true });
  } catch (err) {
    const message = err.response?.data?.message || 'Gagal menyimpan batas stok.';
    batasError.value = message;
    toast.error(message);
  } finally {
    batasSaving.value = false;
  }
};

watch(() => route.query.barang, () => {
  scrollToHighlight();
});

onMounted(async () => {
  await fetchStok();
  scrollToHighlight();
});
</script>
