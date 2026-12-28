<template>
  <div class="max-w-5xl mx-auto space-y-5">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 animate-fade-in-up">
      <div>
        <h2 class="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Form Pengolahan Barang</h2>
        <p class="text-xs sm:text-sm text-slate-500 mt-0.5">
          Catat hasil sortir barang kotor menjadi barang siap jual dan limbah
        </p>
      </div>
      <router-link to="/pengolahan" class="glass-btn-ghost px-3.5 py-2 text-xs self-start">
        &larr; Kembali
      </router-link>
    </div>

    <!-- Error Alert -->
    <div v-if="errorMessage" class="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium rounded-xl flex items-start gap-2">
      <AlertCircle class="w-4 h-4 shrink-0 text-rose-500 mt-0.5" />
      <span>{{ errorMessage }}</span>
    </div>

    <div v-if="loading" class="glass-surface rounded-2xl p-8 text-center text-sm text-slate-500">
      Memuat data master pengolahan...
    </div>

    <form v-else @submit.prevent="openConfirm" class="space-y-5">
      <!-- Informasi Pengolahan -->
      <div class="glass-surface rounded-2xl p-5 sm:p-6 space-y-4 animate-fade-in-up">
        <h3 class="text-xs font-extrabold uppercase tracking-wider text-emerald-700 flex items-center gap-1.5">
          <Recycle class="w-4 h-4" />
          Informasi Pengolahan
        </h3>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1.5">Barang Input (Barang Kotor) *</label>
            <select
              v-model="form.id_barang_input"
              @change="onInputChange"
              required
              class="glass-select w-full px-3.5 py-2.5 text-xs"
            >
              <option disabled value="">-- Pilih Barang Kotor --</option>
              <option v-for="item in opsiList" :key="item.id_barang" :value="item.id_barang">
                {{ item.nama_barang }} ({{ item.kode_barang }})
              </option>
            </select>
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1.5">Tanggal Pengolahan</label>
            <input
              :value="todayLabel"
              type="text"
              readonly
              class="glass-input px-3.5 py-2.5 text-xs bg-slate-50/70"
            />
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1.5">Berat Awal Barang Input (kg) *</label>
            <input
              v-model.number="form.berat_input"
              type="number"
              step="0.01"
              min="0.01"
              required
              placeholder="cth: 100"
              class="glass-input px-3.5 py-2.5 text-xs font-mono"
            />
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1.5">Pengguna yang Mengolah</label>
            <input
              :value="currentUsername"
              type="text"
              readonly
              class="glass-input px-3.5 py-2.5 text-xs bg-slate-50/70"
            />
          </div>
        </div>

        <div v-if="selectedInput" class="flex flex-wrap items-center gap-2 text-[11px] text-slate-600 bg-emerald-50/60 border border-emerald-500/15 rounded-xl px-3.5 py-2.5">
          <Info class="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span>Stok tersedia saat ini:</span>
          <span class="font-mono font-extrabold" :class="stokKurang ? 'text-rose-600' : 'text-emerald-700'">
            {{ formatWeight(selectedInput.stok_tersedia) }} {{ selectedInput.satuan }}
          </span>
          <span v-if="stokKurang" class="text-rose-600 font-semibold">
            — berat input melebihi stok
          </span>
        </div>
      </div>

      <!-- Hasil Sortir Dinamis -->
      <div class="glass-surface rounded-2xl p-5 sm:p-6 space-y-4 animate-fade-in-up">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-xs font-extrabold uppercase tracking-wider text-emerald-700 flex items-center gap-1.5">
              <Scale class="w-4 h-4" />
              Hasil Sortir
            </h3>
            <p class="text-[11px] text-slate-500 mt-0.5">
              Masukkan hasil penimbangan aktual. Pilihan menyesuaikan barang input.
            </p>
          </div>
          <button
            type="button"
            @click="addRow"
            :disabled="!selectedInput"
            class="glass-btn-ghost px-3 py-1.5 text-xs gap-1 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus class="w-3.5 h-3.5" />
            Tambah Baris
          </button>
        </div>

        <div v-if="!selectedInput" class="p-4 rounded-xl border border-dashed border-emerald-500/25 text-xs text-slate-400 text-center">
          Pilih barang input terlebih dahulu untuk menampilkan pilihan hasil sortir.
        </div>

        <div v-else class="space-y-3">
          <div
            v-for="(row, idx) in form.hasil"
            :key="row.uid"
            class="p-3.5 bg-white/50 rounded-xl border border-emerald-500/15 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
          >
            <div class="sm:col-span-4">
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Jenis Hasil Sortir *</label>
              <select
                v-model="row.pilihan"
                @change="onRowPilihanChange(row)"
                class="glass-select w-full px-3 py-2 text-xs"
              >
                <option disabled value="">Pilih hasil sortir...</option>
                <option
                  v-for="opt in optionsForRow(row)"
                  :key="optionKey(opt)"
                  :value="optionKey(opt)"
                >
                  {{ opt.nama_hasil }} ({{ opt.kategori_hasil }})
                </option>
              </select>
            </div>

            <div class="sm:col-span-2">
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Kategori</label>
              <div class="py-2">
                <span
                  class="glass-badge text-[10px]"
                  :class="rowKategori(row) === 'Barang Jual'
                    ? 'glass-badge-emerald'
                    : rowKategori(row) === 'Limbah'
                      ? 'glass-badge-amber'
                      : 'glass-badge-slate'"
                >
                  {{ rowKategori(row) || '-' }}
                </span>
              </div>
            </div>

            <div class="sm:col-span-3">
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Berat Aktual (kg) *</label>
              <input
                v-model.number="row.berat"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="cth: 75"
                class="glass-input px-3 py-2 text-xs font-mono"
              />
            </div>

            <div class="sm:col-span-2">
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Keterangan</label>
              <input
                v-model="row.keterangan"
                type="text"
                maxlength="255"
                placeholder="Opsional"
                class="glass-input px-3 py-2 text-xs"
              />
            </div>

            <div class="sm:col-span-1 flex justify-center pb-0.5">
              <button
                type="button"
                @click="removeRow(idx)"
                :disabled="form.hasil.length === 1"
                class="p-2 rounded-lg text-rose-500 hover:bg-rose-50 disabled:opacity-30 disabled:cursor-not-allowed transition"
                title="Hapus baris"
              >
                <Trash2 class="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Ringkasan Berat & Catatan -->
      <div class="glass-surface rounded-2xl p-5 sm:p-6 space-y-4 animate-fade-in-up">
        <h3 class="text-xs font-extrabold uppercase tracking-wider text-emerald-700 flex items-center gap-1.5">
          <CheckCircle2 class="w-4 h-4" />
          Ringkasan Keseimbangan Berat
        </h3>

        <div class="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div class="p-3 rounded-xl bg-white/50 border border-emerald-500/10">
            <span class="text-[10px] uppercase font-bold text-slate-400">Berat Awal</span>
            <p class="text-base font-black text-slate-800 font-mono mt-1">{{ formatWeight(beratInput) }} kg</p>
          </div>
          <div class="p-3 rounded-xl bg-emerald-50/60 border border-emerald-500/10">
            <span class="text-[10px] uppercase font-bold text-slate-400">Total Barang Jual</span>
            <p class="text-base font-black text-emerald-700 font-mono mt-1">{{ formatWeight(totalJual) }} kg</p>
          </div>
          <div class="p-3 rounded-xl bg-amber-50/60 border border-amber-500/10">
            <span class="text-[10px] uppercase font-bold text-slate-400">Total Limbah</span>
            <p class="text-base font-black text-amber-700 font-mono mt-1">{{ formatWeight(totalLimbah) }} kg</p>
          </div>
          <div
            class="p-3 rounded-xl border"
            :class="isOver
              ? 'bg-rose-50/70 border-rose-500/15'
              : selisih > 0
                ? 'bg-amber-50/70 border-amber-500/15'
                : 'bg-emerald-50/70 border-emerald-500/15'"
          >
            <span class="text-[10px] uppercase font-bold text-slate-400">Selisih Berat</span>
            <p
              class="text-base font-black font-mono mt-1"
              :class="isOver ? 'text-rose-700' : selisih > 0 ? 'text-amber-700' : 'text-emerald-700'"
            >
              {{ formatWeight(selisih) }} kg
            </p>
          </div>
          <div class="p-3 rounded-xl bg-white/50 border border-emerald-500/10">
            <span class="text-[10px] uppercase font-bold text-slate-400">Status Keseimbangan</span>
            <p
              class="text-xs font-extrabold mt-1.5"
              :class="isOver ? 'text-rose-700' : selisih > 0 ? 'text-amber-700' : 'text-emerald-700'"
            >
              {{ statusKeseimbangan }}
            </p>
          </div>
        </div>

        <div v-if="isOver" class="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
          <AlertCircle class="w-4 h-4 shrink-0 mt-0.5" />
          <span>Total berat hasil sortir melebihi berat input. Kurangi berat hasil sortir terlebih dahulu.</span>
        </div>
        <div v-else-if="selisih > 0" class="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-start gap-2">
          <AlertCircle class="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            Masih terdapat selisih <strong>{{ formatWeight(selisih) }} kg</strong>. Selisih tidak otomatis dianggap limbah —
            isi catatan keterangan atau sesuaikan hasil penimbangan.
          </span>
        </div>
        <div v-else-if="beratInput > 0" class="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-start gap-2">
          <CheckCircle2 class="w-4 h-4 shrink-0 mt-0.5" />
          <span>Berat input dan total hasil sortir sudah seimbang.</span>
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1.5">
            Catatan Tambahan
            <span v-if="selisih > 0 && !isOver" class="text-amber-700">* (wajib karena ada selisih)</span>
            <span v-else class="text-slate-400 font-normal">(opsional)</span>
          </label>
          <textarea
            v-model="form.catatan"
            rows="2"
            placeholder="Contoh: selisih karena kadar air / debu saat pembersihan"
            class="glass-input px-3.5 py-2.5 text-xs"
          ></textarea>
        </div>

        <div class="flex flex-col sm:flex-row sm:justify-end gap-2 pt-2">
          <button
            type="button"
            @click="submitDraft"
            :disabled="submitting"
            class="glass-btn-ghost px-4 py-2.5 text-xs cursor-pointer disabled:opacity-60"
          >
            <Save class="w-4 h-4" />
            {{ submitting ? 'Memproses...' : 'Simpan sebagai Draft' }}
          </button>
          <button
            type="submit"
            :disabled="submitting"
            class="glass-btn-primary px-5 py-2.5 text-xs cursor-pointer disabled:opacity-60"
          >
            <FileCheck2 class="w-4 h-4" />
            {{ submitting ? 'Memproses...' : 'Simpan & Konfirmasi' }}
          </button>
        </div>
      </div>
    </form>

    <!-- Modal Konfirmasi -->
    <Modal :is-open="confirmOpen" title="Konfirmasi Pengolahan Barang" size="md" @close="confirmOpen = false">
      <div class="space-y-4 text-xs text-slate-700">
        <p class="leading-relaxed">
          Pengolahan berikut akan <strong>mengurangi stok barang input</strong> dan <strong>menambah stok barang jual</strong>.
          Limbah tidak menambah stok barang jual. Perubahan stok tidak dapat diulang.
        </p>

        <div class="rounded-xl border border-emerald-500/15 bg-white/50 overflow-hidden">
          <table class="glass-table w-full text-left text-xs">
            <tbody>
              <tr>
                <td class="p-2.5 text-slate-500">Barang Input</td>
                <td class="p-2.5 text-right font-bold text-slate-800">{{ selectedInput?.nama_barang }}</td>
              </tr>
              <tr>
                <td class="p-2.5 text-slate-500">Berat Awal</td>
                <td class="p-2.5 text-right font-mono font-bold">{{ formatWeight(beratInput) }} kg</td>
              </tr>
              <tr>
                <td class="p-2.5 text-slate-500">Total Barang Jual</td>
                <td class="p-2.5 text-right font-mono font-bold text-emerald-700">{{ formatWeight(totalJual) }} kg</td>
              </tr>
              <tr>
                <td class="p-2.5 text-slate-500">Total Limbah</td>
                <td class="p-2.5 text-right font-mono font-bold text-amber-700">{{ formatWeight(totalLimbah) }} kg</td>
              </tr>
              <tr>
                <td class="p-2.5 text-slate-500">Selisih Berat</td>
                <td class="p-2.5 text-right font-mono font-bold" :class="selisih > 0 ? 'text-amber-700' : 'text-emerald-700'">
                  {{ formatWeight(selisih) }} kg
                </td>
              </tr>
              <tr v-if="form.catatan.trim()">
                <td class="p-2.5 text-slate-500 align-top">Catatan</td>
                <td class="p-2.5 text-right">{{ form.catatan.trim() }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="space-y-1.5">
          <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Rincian Hasil Sortir</span>
          <div class="rounded-xl border border-emerald-500/15 bg-white/50 divide-y divide-emerald-500/10">
            <div v-for="row in form.hasil" :key="row.uid" class="flex items-center justify-between gap-2 p-2.5">
              <div>
                <span class="font-semibold text-slate-800">{{ getOption(row)?.nama_hasil || '-' }}</span>
                <span
                  class="glass-badge text-[10px] ml-1.5"
                  :class="rowKategori(row) === 'Barang Jual' ? 'glass-badge-emerald' : 'glass-badge-amber'"
                >
                  {{ rowKategori(row) }}
                </span>
              </div>
              <span class="font-mono font-bold">{{ formatWeight(Number(row.berat) || 0) }} kg</span>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <button
          type="button"
          @click="confirmOpen = false"
          :disabled="submitting"
          class="glass-btn-ghost px-4 py-2 text-xs cursor-pointer"
        >
          Batal
        </button>
        <button
          type="button"
          @click="submitConfirmed"
          :disabled="submitting"
          class="glass-btn-primary px-4 py-2 text-xs cursor-pointer disabled:opacity-60"
        >
          <FileCheck2 class="w-4 h-4" />
          {{ submitting ? 'Mengonfirmasi...' : 'Ya, Konfirmasi' }}
        </button>
      </template>
    </Modal>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useToastStore } from '@/stores/toast';
import { pengolahanService } from '@/services/pengolahanService';
import Modal from '@/components/Modal.vue';
import {
  AlertCircle, Plus, Trash2, Scale, Recycle,
  CheckCircle2, Info, Save, FileCheck2
} from 'lucide-vue-next';

const router = useRouter();
const authStore = useAuthStore();
const toast = useToastStore();

const opsiList = ref([]);
const loading = ref(true);
const submitting = ref(false);
const errorMessage = ref('');
const confirmOpen = ref(false);

let rowSeq = 0;
const makeRow = () => ({ uid: ++rowSeq, pilihan: '', berat: null, keterangan: '' });

const form = ref({
  id_barang_input: '',
  berat_input: null,
  catatan: '',
  hasil: [makeRow()]
});

const todayLabel = new Date().toLocaleDateString('id-ID', {
  weekday: 'long',
  day: '2-digit',
  month: 'long',
  year: 'numeric'
});

const currentUsername = computed(() => authStore.currentUser?.username || '-');

const toNum = (value) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
};

const round2 = (value) => Math.round((Number(value) + Number.EPSILON) * 100) / 100;

const formatWeight = (value) => {
  const n = toNum(value);
  return n.toLocaleString('id-ID', { maximumFractionDigits: 2 });
};

const optionKey = (opt) => {
  return opt.id_barang ? `jual-${opt.id_barang}` : `limbah-${opt.nama_hasil}`;
};

const selectedInput = computed(() => {
  return opsiList.value.find(o => Number(o.id_barang) === Number(form.value.id_barang_input)) || null;
});

const hasilOptions = computed(() => selectedInput.value?.hasil || []);

const getOption = (row) => {
  return hasilOptions.value.find(o => optionKey(o) === row.pilihan) || null;
};

const rowKategori = (row) => getOption(row)?.kategori_hasil || '';

const usedKeys = computed(() => {
  return new Set(form.value.hasil.map(r => r.pilihan).filter(Boolean));
});

const optionsForRow = (row) => {
  return hasilOptions.value.filter(opt => {
    const key = optionKey(opt);
    return key === row.pilihan || !usedKeys.value.has(key);
  });
};

const beratInput = computed(() => Math.max(0, toNum(form.value.berat_input)));
const stokTersedia = computed(() => toNum(selectedInput.value?.stok_tersedia));
const stokKurang = computed(() => !!selectedInput.value && beratInput.value > stokTersedia.value);

const totalJual = computed(() => round2(form.value.hasil.reduce((sum, row) => {
  const opt = getOption(row);
  return opt?.kategori_hasil === 'Barang Jual' ? sum + Math.max(0, toNum(row.berat)) : sum;
}, 0)));

const totalLimbah = computed(() => round2(form.value.hasil.reduce((sum, row) => {
  const opt = getOption(row);
  return opt?.kategori_hasil === 'Limbah' ? sum + Math.max(0, toNum(row.berat)) : sum;
}, 0)));

const totalHasil = computed(() => round2(totalJual.value + totalLimbah.value));
const selisih = computed(() => round2(beratInput.value - totalHasil.value));
const isOver = computed(() => totalHasil.value > beratInput.value + 0.0001);

const statusKeseimbangan = computed(() => {
  if (isOver.value) return 'Melebihi Input';
  if (selisih.value > 0.0001) return 'Ada Selisih';
  return 'Seimbang';
});

const onInputChange = () => {
  form.value.hasil = [makeRow()];
  errorMessage.value = '';
};

const onRowPilihanChange = () => {
  errorMessage.value = '';
};

const addRow = () => {
  if (!selectedInput.value) return;
  form.value.hasil.push(makeRow());
};

const removeRow = (idx) => {
  if (form.value.hasil.length <= 1) return;
  form.value.hasil.splice(idx, 1);
};

const validateForm = () => {
  if (!selectedInput.value) return 'Pilih barang input yang akan diolah.';
  if (beratInput.value <= 0) return 'Berat awal barang input harus lebih besar dari 0.';
  if (beratInput.value > stokTersedia.value) {
    return `Stok barang input tidak mencukupi. Tersedia: ${formatWeight(stokTersedia.value)} kg, dibutuhkan: ${formatWeight(beratInput.value)} kg.`;
  }
  if (form.value.hasil.length === 0) return 'Minimal 1 hasil sortir wajib diisi.';

  const used = new Set();
  for (const row of form.value.hasil) {
    const opt = getOption(row);
    if (!opt) return 'Pilih jenis hasil sortir pada setiap baris.';
    if (used.has(row.pilihan)) return `Hasil sortir "${opt.nama_hasil}" tidak boleh dicatat lebih dari satu kali.`;
    used.add(row.pilihan);
    if (!(toNum(row.berat) > 0)) return `Berat hasil sortir "${opt.nama_hasil}" harus lebih besar dari 0.`;
  }

  if (isOver.value) return 'Total berat hasil sortir melebihi berat input.';
  if (selisih.value > 0.0001 && !form.value.catatan.trim()) {
    return 'Masih terdapat selisih berat. Isi catatan keterangan selisih terlebih dahulu.';
  }
  return '';
};

const errorMessageFrom = (err, fallback) => {
  return err.response?.data?.message || fallback;
};

const buildPayload = () => {
  return {
    id_barang_input: Number(form.value.id_barang_input),
    berat_input: Number(form.value.berat_input),
    catatan: form.value.catatan.trim(),
    hasil: form.value.hasil.map(row => {
      const opt = getOption(row);
      return {
        id_barang: opt.id_barang,
        nama_hasil: opt.nama_hasil,
        kategori_hasil: opt.kategori_hasil,
        berat: Number(row.berat),
        keterangan: (row.keterangan || '').trim()
      };
    })
  };
};

const openConfirm = () => {
  const validation = validateForm();
  if (validation) {
    errorMessage.value = validation;
    return;
  }
  errorMessage.value = '';
  confirmOpen.value = true;
};

const submitDraft = async () => {
  const validation = validateForm();
  if (validation) {
    errorMessage.value = validation;
    return;
  }
  if (submitting.value) return;

  submitting.value = true;
  errorMessage.value = '';
  try {
    const res = await pengolahanService.create(buildPayload());
    const nomor = res.data?.data?.nomor_pengolahan || '';
    router.push({
      name: 'Pengolahan',
      query: { success: `Draft pengolahan ${nomor} berhasil disimpan. Stok belum berubah.` }
    });
  } catch (err) {
    const message = errorMessageFrom(err, 'Gagal menyimpan draft pengolahan.');
    errorMessage.value = message;
    toast.error(message);
  } finally {
    submitting.value = false;
  }
};

const submitConfirmed = async () => {
  if (submitting.value) return;
  submitting.value = true;
  errorMessage.value = '';
  confirmOpen.value = false;

  let created = null;
  try {
    const res = await pengolahanService.create(buildPayload());
    created = res.data?.data;
  } catch (err) {
    const message = errorMessageFrom(err, 'Gagal menyimpan pengolahan.');
    errorMessage.value = message;
    toast.error(message);
    submitting.value = false;
    return;
  }

  try {
    await pengolahanService.konfirmasi(created.id_pengolahan);
    router.push({
      name: 'Pengolahan',
      query: { success: `Pengolahan ${created.nomor_pengolahan} berhasil dikonfirmasi. Stok telah diperbarui.` }
    });
  } catch (err) {
    const reason = errorMessageFrom(err, 'Gagal mengonfirmasi pengolahan.');
    router.push({
      name: 'Pengolahan',
      query: {
        error: `Draft ${created.nomor_pengolahan} tersimpan, tetapi konfirmasi gagal: ${reason} Silakan konfirmasi dari halaman riwayat.`
      }
    });
  } finally {
    submitting.value = false;
  }
};

onMounted(async () => {
  try {
    const res = await pengolahanService.getOpsi();
    opsiList.value = res.data?.data || [];
  } catch (err) {
    errorMessage.value = errorMessageFrom(err, 'Gagal memuat opsi pengolahan.');
  } finally {
    loading.value = false;
  }
});
</script>
