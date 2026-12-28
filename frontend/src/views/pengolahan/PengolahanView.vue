<template>
  <div class="space-y-5">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <h2 class="text-xl font-bold text-slate-900">Pengolahan Barang (Sortir)</h2>
        <p class="text-xs text-slate-500">Riwayat pemisahan barang kotor menjadi barang siap jual dan limbah</p>
      </div>
      <router-link
        to="/pengolahan/buat"
        class="glass-btn-primary text-xs px-4 py-2.5 self-start"
      >
        <PlusCircle class="w-4 h-4" />
        Catat Pengolahan Baru
      </router-link>
    </div>

    <!-- Filter Bar -->
    <div class="glass-surface p-3.5 rounded-2xl flex flex-wrap items-end gap-3 text-xs">
      <div class="flex-1 min-w-[180px]">
        <label class="text-[10px] text-slate-400 block mb-0.5">Cari Nomor / Barang Input</label>
        <input
          v-model="filter.q"
          @keyup.enter="fetchData"
          type="text"
          placeholder="cth: TRX-PL-2026... atau Buku Kotor"
          class="glass-input px-2.5 py-1.5 text-xs w-full"
        />
      </div>
      <div>
        <label class="text-[10px] text-slate-400 block mb-0.5">Mulai Tanggal</label>
        <input v-model="filter.startDate" type="date" class="glass-input px-2 py-1 text-xs" />
      </div>
      <div>
        <label class="text-[10px] text-slate-400 block mb-0.5">Sampai Tanggal</label>
        <input v-model="filter.endDate" type="date" class="glass-input px-2 py-1 text-xs" />
      </div>
      <div>
        <label class="text-[10px] text-slate-400 block mb-0.5">Barang Input</label>
        <select v-model="filter.id_barang_input" class="glass-select px-2 py-1 text-xs">
          <option value="">Semua Barang</option>
          <option v-for="opt in opsiList" :key="opt.id_barang" :value="opt.id_barang">
            {{ opt.nama_barang }}
          </option>
        </select>
      </div>
      <div>
        <label class="text-[10px] text-slate-400 block mb-0.5">Status</label>
        <select v-model="filter.status" class="glass-select px-2 py-1 text-xs">
          <option value="">Semua Status</option>
          <option value="Draft">Draft</option>
          <option value="Selesai">Selesai</option>
        </select>
      </div>
      <button @click="fetchData" class="glass-btn-ghost px-3 py-1.5 text-xs">
        <Search class="w-3.5 h-3.5" />
        Terapkan
      </button>
      <button @click="resetFilter" class="glass-btn-ghost px-3 py-1.5 text-xs">
        Reset
      </button>
      <span class="text-slate-400 font-medium ml-auto pb-1">Total: {{ list.length }} Pengolahan</span>
    </div>

    <!-- Tabel Riwayat -->
    <div class="glass-surface rounded-2xl overflow-hidden">
      <div class="overflow-x-auto">
        <table class="glass-table text-left text-xs">
          <thead class="text-[10px]">
            <tr>
              <th class="py-3 px-4">No. Pengolahan</th>
              <th class="py-3 px-4">Tanggal</th>
              <th class="py-3 px-4">Barang Input</th>
              <th class="py-3 px-4 text-right">Berat Input</th>
              <th class="py-3 px-4 text-right">Total Jual</th>
              <th class="py-3 px-4 text-right">Total Limbah</th>
              <th class="py-3 px-4 text-right">Selisih</th>
              <th class="py-3 px-4">Status</th>
              <th class="py-3 px-4">Pengguna</th>
              <th class="py-3 px-4 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in list" :key="item.id_pengolahan" class="hover:bg-emerald-50/40">
              <td class="py-3 px-4 font-mono font-semibold text-emerald-700">{{ item.nomor_pengolahan }}</td>
              <td class="py-3 px-4 text-slate-600">{{ formatDateTime(item.tanggal_pengolahan) }}</td>
              <td class="py-3 px-4">
                <span class="font-medium text-slate-800">{{ item.nama_barang_input }}</span>
                <span class="text-[10px] text-slate-400 block font-mono">{{ item.kode_barang_input }}</span>
              </td>
              <td class="py-3 px-4 text-right font-mono">{{ formatWeight(item.berat_input) }} kg</td>
              <td class="py-3 px-4 text-right font-mono text-emerald-700 font-semibold">{{ formatWeight(item.total_barang_jual) }} kg</td>
              <td class="py-3 px-4 text-right font-mono text-amber-700 font-semibold">{{ formatWeight(item.total_limbah) }} kg</td>
              <td class="py-3 px-4 text-right font-mono font-semibold" :class="Number(item.selisih_berat) > 0 ? 'text-amber-700' : 'text-emerald-700'">
                {{ formatWeight(item.selisih_berat) }} kg
              </td>
              <td class="py-3 px-4">
                <span
                  class="glass-badge text-[10px]"
                  :class="item.status_pengolahan === 'Selesai' ? 'glass-badge-emerald' : 'glass-badge-amber'"
                >
                  {{ item.status_pengolahan }}
                </span>
              </td>
              <td class="py-3 px-4 text-slate-500">{{ item.nama_pengguna }}</td>
              <td class="py-3 px-4">
                <div class="flex items-center justify-center gap-1.5">
                  <button
                    @click="openDetail(item.id_pengolahan)"
                    class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/60 border border-emerald-500/15 hover:bg-emerald-50 hover:text-emerald-700 text-slate-600 font-medium transition cursor-pointer"
                  >
                    <Eye class="w-3.5 h-3.5" />
                    Detail
                  </button>
                  <button
                    v-if="item.status_pengolahan === 'Draft'"
                    @click="confirmDraft(item)"
                    :disabled="confirmingId === item.id_pengolahan"
                    class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white hover:brightness-105 font-medium transition cursor-pointer disabled:opacity-60"
                  >
                    <CheckCircle2 class="w-3.5 h-3.5" />
                    {{ confirmingId === item.id_pengolahan ? '...' : 'Konfirmasi' }}
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="!loading && list.length === 0">
              <td colspan="10" class="py-8 text-center text-slate-400">Belum ada data pengolahan barang.</td>
            </tr>
            <tr v-if="loading">
              <td colspan="10" class="py-8 text-center text-slate-400">Memuat data pengolahan...</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal Detail Pengolahan -->
    <Modal :is-open="detailOpen" title="Detail Pengolahan Barang" size="lg" @close="detailOpen = false">
      <div v-if="loadingDetail" class="py-8 text-center text-xs text-slate-400">Memuat detail...</div>
      <div v-else-if="selectedDetail" class="space-y-4 text-xs text-slate-700">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white/50 p-3.5 rounded-xl border border-emerald-500/15">
          <div>
            <span class="text-slate-400 block text-[10px]">Nomor Pengolahan</span>
            <span class="font-mono font-bold text-emerald-700">{{ selectedDetail.nomor_pengolahan }}</span>
            <p class="text-[11px] text-slate-500 mt-1">{{ formatDateTime(selectedDetail.tanggal_pengolahan) }}</p>
          </div>
          <div class="sm:text-right">
            <span class="text-slate-400 block text-[10px]">Status &amp; Pengguna</span>
            <span
              class="glass-badge text-[10px] mt-1"
              :class="selectedDetail.status_pengolahan === 'Selesai' ? 'glass-badge-emerald' : 'glass-badge-amber'"
            >
              {{ selectedDetail.status_pengolahan }}
            </span>
            <p class="text-[11px] text-slate-500 mt-1">{{ selectedDetail.nama_pengguna }}</p>
          </div>
          <div>
            <span class="text-slate-400 block text-[10px]">Barang Input</span>
            <span class="font-bold text-slate-800">{{ selectedDetail.nama_barang_input }}</span>
            <span class="text-[10px] text-slate-400 block font-mono">{{ selectedDetail.kode_barang_input }}</span>
          </div>
          <div class="sm:text-right">
            <span class="text-slate-400 block text-[10px]">Berat Awal</span>
            <span class="font-mono font-bold text-slate-800">{{ formatWeight(selectedDetail.berat_input) }} kg</span>
          </div>
          <div v-if="selectedDetail.catatan" class="sm:col-span-2 pt-2 border-t border-emerald-500/10">
            <span class="text-slate-400 block text-[10px]">Catatan</span>
            <span class="text-slate-700">{{ selectedDetail.catatan }}</span>
          </div>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div class="p-3 rounded-xl bg-emerald-50/60 border border-emerald-500/10">
            <span class="text-[10px] uppercase font-bold text-slate-400">Total Barang Jual</span>
            <p class="font-mono font-black text-emerald-700 mt-1">{{ formatWeight(selectedDetail.total_barang_jual) }} kg</p>
          </div>
          <div class="p-3 rounded-xl bg-amber-50/60 border border-amber-500/10">
            <span class="text-[10px] uppercase font-bold text-slate-400">Total Limbah</span>
            <p class="font-mono font-black text-amber-700 mt-1">{{ formatWeight(selectedDetail.total_limbah) }} kg</p>
          </div>
          <div class="p-3 rounded-xl bg-white/50 border border-emerald-500/10">
            <span class="text-[10px] uppercase font-bold text-slate-400">Selisih Berat</span>
            <p class="font-mono font-black mt-1" :class="Number(selectedDetail.selisih_berat) > 0 ? 'text-amber-700' : 'text-emerald-700'">
              {{ formatWeight(selectedDetail.selisih_berat) }} kg
            </p>
          </div>
          <div class="p-3 rounded-xl bg-white/50 border border-emerald-500/10">
            <span class="text-[10px] uppercase font-bold text-slate-400">Keseimbangan</span>
            <p class="font-extrabold mt-1" :class="Number(selectedDetail.selisih_berat) > 0 ? 'text-amber-700' : 'text-emerald-700'">
              {{ selectedDetail.status_keseimbangan }}
            </p>
          </div>
        </div>

        <div>
          <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">Rincian Hasil Sortir</span>
          <div class="overflow-x-auto rounded-xl border border-emerald-500/15">
            <table class="glass-table text-left text-xs">
              <thead class="text-[10px]">
                <tr>
                  <th class="py-2.5 px-3">Jenis Hasil</th>
                  <th class="py-2.5 px-3">Kategori</th>
                  <th class="py-2.5 px-3 text-right">Berat</th>
                  <th class="py-2.5 px-3">Keterangan</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="h in selectedDetail.hasil" :key="h.id_detail_pengolahan">
                  <td class="py-2.5 px-3 font-semibold text-slate-800">{{ h.nama_hasil }}</td>
                  <td class="py-2.5 px-3">
                    <span
                      class="glass-badge text-[10px]"
                      :class="h.kategori_hasil === 'Barang Jual' ? 'glass-badge-emerald' : 'glass-badge-amber'"
                    >
                      {{ h.kategori_hasil }}
                    </span>
                  </td>
                  <td class="py-2.5 px-3 text-right font-mono font-semibold">{{ formatWeight(h.berat) }} kg</td>
                  <td class="py-2.5 px-3 text-slate-500">{{ h.keterangan || '-' }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <template #footer>
        <button
          v-if="selectedDetail?.status_pengolahan === 'Draft'"
          type="button"
          @click="confirmDraft(selectedDetail, true)"
          :disabled="confirmingId === selectedDetail?.id_pengolahan"
          class="glass-btn-primary px-4 py-2 text-xs cursor-pointer disabled:opacity-60"
        >
          <CheckCircle2 class="w-4 h-4" />
          {{ confirmingId === selectedDetail?.id_pengolahan ? 'Mengonfirmasi...' : 'Konfirmasi Pengolahan' }}
        </button>
        <button
          type="button"
          @click="detailOpen = false"
          class="glass-btn-ghost px-4 py-2 text-xs cursor-pointer"
        >
          Tutup
        </button>
      </template>
    </Modal>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { pengolahanService } from '@/services/pengolahanService';
import { useToastStore } from '@/stores/toast';
import { confirmDialog } from '@/services/confirm';
import Modal from '@/components/Modal.vue';
import { PlusCircle, Search, Eye, CheckCircle2 } from 'lucide-vue-next';

const route = useRoute();
const router = useRouter();
const toast = useToastStore();

const list = ref([]);
const opsiList = ref([]);
const loading = ref(true);
const confirmingId = ref(null);

const filter = ref({
  q: '',
  startDate: '',
  endDate: '',
  id_barang_input: '',
  status: ''
});

const detailOpen = ref(false);
const loadingDetail = ref(false);
const selectedDetail = ref(null);

const formatWeight = (value) => {
  const n = Number(value);
  return (Number.isFinite(n) ? n : 0).toLocaleString('id-ID', { maximumFractionDigits: 2 });
};

const formatDateTime = (str) => {
  if (!str) return '-';
  return new Date(str).toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const fetchData = async () => {
  loading.value = true;
  try {
    const params = {};
    if (filter.value.q.trim()) params.q = filter.value.q.trim();
    if (filter.value.startDate) params.startDate = filter.value.startDate;
    if (filter.value.endDate) params.endDate = filter.value.endDate;
    if (filter.value.id_barang_input) params.id_barang_input = filter.value.id_barang_input;
    if (filter.value.status) params.status = filter.value.status;

    const res = await pengolahanService.getAll(params);
    list.value = res.data?.data || [];
  } catch (err) {
    toast.error(err.response?.data?.message || 'Gagal memuat riwayat pengolahan.');
  } finally {
    loading.value = false;
  }
};

const loadOpsi = async () => {
  try {
    const res = await pengolahanService.getOpsi();
    opsiList.value = res.data?.data || [];
  } catch (err) {
    // Opsi hanya untuk filter, tidak menghalangi riwayat.
  }
};

const resetFilter = () => {
  filter.value = { q: '', startDate: '', endDate: '', id_barang_input: '', status: '' };
  fetchData();
};

const openDetail = async (id) => {
  detailOpen.value = true;
  loadingDetail.value = true;
  selectedDetail.value = null;
  try {
    const res = await pengolahanService.getById(id);
    selectedDetail.value = res.data?.data || null;
  } catch (err) {
    detailOpen.value = false;
    toast.error(err.response?.data?.message || 'Gagal memuat detail pengolahan.');
  } finally {
    loadingDetail.value = false;
  }
};

const confirmDraft = async (item, fromDetail = false) => {
  if (!item || confirmingId.value) return;

  const ok = await confirmDialog({
    title: 'Konfirmasi Pengolahan?',
    message: `Konfirmasi pengolahan ${item.nomor_pengolahan}?\n\nStok barang input akan dikurangi dan stok barang jual ditambah. Tindakan ini tidak dapat diulang.`,
    confirmText: 'Ya, Konfirmasi'
  });
  if (!ok) return;

  confirmingId.value = item.id_pengolahan;
  try {
    const res = await pengolahanService.konfirmasi(item.id_pengolahan);
    toast.success(res.data?.message || 'Pengolahan berhasil dikonfirmasi.');
    await fetchData();
    if (fromDetail) {
      detailOpen.value = false;
      selectedDetail.value = null;
    }
  } catch (err) {
    toast.error(err.response?.data?.message || 'Gagal mengonfirmasi pengolahan.');
  } finally {
    confirmingId.value = null;
  }
};

onMounted(async () => {
  if (route.query.success) {
    toast.success(String(route.query.success));
    router.replace({ name: 'Pengolahan' });
  } else if (route.query.error) {
    toast.error(String(route.query.error));
    router.replace({ name: 'Pengolahan' });
  }
  await Promise.all([loadOpsi(), fetchData()]);
});
</script>
