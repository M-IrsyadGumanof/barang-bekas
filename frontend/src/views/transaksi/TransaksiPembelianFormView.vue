<template>
  <div class="max-w-5xl mx-auto space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 animate-fade-in-up">
      <div>
        <h2 class="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Form Transaksi Pembelian (Timbang)</h2>
        <p class="text-xs sm:text-sm text-slate-500 mt-0.5">
          Pilih beberapa barang lintas kategori sekaligus (besi, kardus, tembaga, dll) dalam satu transaksi timbang
        </p>
      </div>
      <router-link 
        to="/pembelian" 
        class="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-emerald-700 bg-white border border-slate-200 hover:border-emerald-200 px-3.5 py-2 rounded-xl transition self-start"
      >
        &larr; Batal &amp; Kembali
      </router-link>
    </div>

    <!-- Error Alert -->
    <div v-if="errorMessage" class="p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs font-medium rounded-xl flex items-center gap-2">
      <AlertCircle class="w-4 h-4 shrink-0 text-red-500" />
      <span>{{ errorMessage }}</span>
    </div>

    <form @submit.prevent="submitTransaksi" class="space-y-6">
      <!-- 1. Pilih Pemasok & Pembayaran -->
      <div class="bg-white rounded-2xl border border-emerald-100 p-5 sm:p-6 shadow-sm grid grid-cols-1 sm:grid-cols-2 gap-4 animate-fade-in-up">
        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1.5">Pilih Pemasok / Penyetor *</label>
          <select 
            v-model="form.id_pemasok" 
            required
            class="w-full px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-400 transition"
          >
            <option disabled value="">-- Pilih Pemasok Terdaftar --</option>
            <option v-for="p in pemasokList" :key="p.id_pemasok" :value="p.id_pemasok">
              {{ p.nama_pemasok }} ({{ p.kode_pemasok }}) - {{ p.nomor_telepon }}
            </option>
          </select>
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1.5">Status Pembayaran Kasir *</label>
          <select 
            v-model="form.status_pembayaran" 
            required
            class="w-full px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-400 transition"
          >
            <option value="Lunas">Lunas (Tunai Langsung Dibayar)</option>
            <option value="Sebagian">Sebagian</option>
            <option value="Belum Lunas">Belum Lunas (Bon/Hutang Usaha)</option>
          </select>
        </div>
      </div>

      <!-- 2. Pilih Cepat Banyak Barang Lintas Kategori -->
      <div class="bg-white rounded-2xl border border-emerald-100 p-5 sm:p-6 shadow-sm space-y-4 animate-fade-in-up" style="animation-delay: 50ms;">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 class="text-xs font-extrabold uppercase tracking-wider text-emerald-700 flex items-center gap-1.5">
              <Layers class="w-4 h-4" />
              Pilih Cepat Barang (Sekali Banyak Lintas Kategori)
            </h3>
            <p class="text-[11px] text-slate-500 mt-0.5">
              Klik barang di bawah untuk langsung menambahkannya ke daftar timbangan
            </p>
          </div>

          <div class="relative w-full sm:w-56">
            <Search class="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
            <input 
              v-model="quickSearch" 
              type="text" 
              placeholder="Cari cepat barang..." 
              class="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
            />
          </div>
        </div>

        <!-- Filter Kategori -->
        <div class="flex flex-wrap gap-1.5">
          <button 
            type="button"
            @click="selectedQuickCategory = 'Semua'"
            class="px-3 py-1.5 rounded-full text-[11px] font-bold transition cursor-pointer"
            :class="selectedQuickCategory === 'Semua' 
              ? 'bg-gradient-to-r from-emerald-600 to-teal-500 text-white shadow-xs' 
              : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'"
          >
            Semua Kategori
          </button>
          <button 
            v-for="kat in kategoriNames" 
            :key="kat"
            type="button"
            @click="selectedQuickCategory = kat"
            class="px-3 py-1.5 rounded-full text-[11px] font-bold transition cursor-pointer"
            :class="selectedQuickCategory === kat 
              ? 'bg-gradient-to-r from-emerald-600 to-teal-500 text-white shadow-xs' 
              : 'bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700'"
          >
            {{ kat }}
          </button>
        </div>

        <!-- Grid Chip Barang -->
        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-56 overflow-y-auto pr-1">
          <button
            v-for="b in filteredQuickBarang"
            :key="b.id_barang"
            type="button"
            @click="quickAddBarang(b)"
            class="p-2.5 rounded-xl border text-left transition-all duration-150 flex items-center justify-between gap-2 cursor-pointer group"
            :class="isBarangInList(b.id_barang)
              ? 'bg-emerald-50 border-emerald-400 shadow-xs'
              : 'bg-slate-50/60 border-slate-200 hover:bg-white hover:border-emerald-300 hover:shadow-xs'"
          >
            <div class="min-w-0">
              <p class="text-xs font-bold text-slate-800 truncate group-hover:text-emerald-700">{{ b.nama_barang }}</p>
              <p class="text-[10px] text-slate-500 truncate">{{ b.nama_kategori }}</p>
              <p class="text-[11px] font-mono font-bold text-emerald-600 mt-0.5">
                Rp {{ Number(b.harga_beli).toLocaleString('id-ID') }}/{{ b.satuan }}
              </p>
            </div>
            <div 
              class="w-6 h-6 rounded-lg flex items-center justify-center shrink-0 transition"
              :class="isBarangInList(b.id_barang) ? 'bg-emerald-600 text-white' : 'bg-white border border-slate-200 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white'"
            >
              <Check v-if="isBarangInList(b.id_barang)" class="w-3.5 h-3.5" />
              <Plus v-else class="w-3.5 h-3.5" />
            </div>
          </button>
        </div>
      </div>

      <!-- 3. Daftar Barang Timbang (Multi-Item) -->
      <div class="bg-white rounded-2xl border border-emerald-100 p-5 sm:p-6 shadow-sm space-y-4 animate-fade-in-up" style="animation-delay: 100ms;">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <h3 class="text-xs font-extrabold uppercase tracking-wider text-slate-600">
              Daftar Barang Timbang
            </h3>
            <span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
              {{ activeItemCount }} Barang Dipilih
            </span>
          </div>
          <button 
            type="button" 
            @click="addItemRow"
            class="text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/70 px-3 py-1.5 rounded-xl transition flex items-center gap-1 cursor-pointer"
          >
            <Plus class="w-3.5 h-3.5" />
            Tambah Baris Manual
          </button>
        </div>

        <div class="space-y-3">
          <div 
            v-for="(row, idx) in form.items" 
            :key="idx"
            class="p-3.5 bg-slate-50/80 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end hover:border-emerald-200 transition"
          >
            <!-- Pilih Barang -->
            <div class="sm:col-span-5">
              <label class="block text-[11px] font-bold text-slate-600 mb-1">
                Barang #{{ idx + 1 }} *
                <span v-if="getKategoriLabel(row.id_barang)" class="text-emerald-600 font-semibold ml-1">
                  ({{ getKategoriLabel(row.id_barang) }})
                </span>
              </label>
              <select 
                v-model="row.id_barang" 
                @change="onBarangChange(idx)"
                required
                class="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-400"
              >
                <option disabled value="">Pilih Jenis Barang...</option>
                <optgroup v-for="kat in kategoriNames" :key="kat" :label="kat">
                  <option 
                    v-for="b in barangByCategory(kat)" 
                    :key="b.id_barang" 
                    :value="b.id_barang"
                  >
                    {{ b.nama_barang }} — Rp {{ Number(b.harga_beli).toLocaleString('id-ID') }}/{{ b.satuan }}
                  </option>
                </optgroup>
              </select>
            </div>

            <!-- Berat kg -->
            <div class="sm:col-span-3">
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Berat Timbang (kg) *</label>
              <input 
                v-model.number="row.jumlah_berat" 
                type="number" 
                step="0.01" 
                min="0.01" 
                required
                placeholder="cth: 15.5"
                class="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-400"
              />
            </div>

            <!-- Harga Beli per kg -->
            <div class="sm:col-span-3">
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Harga Beli Satuan (Rp/kg)</label>
              <input 
                v-model.number="row.harga_beli_satuan" 
                type="number" 
                min="0"
                class="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
              />
            </div>

            <!-- Tombol Hapus Baris -->
            <div class="sm:col-span-1 flex justify-center pb-1">
              <button 
                type="button" 
                @click="removeItemRow(idx)"
                :disabled="form.items.length === 1"
                class="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg disabled:opacity-30 transition cursor-pointer"
                title="Hapus baris"
              >
                <Trash2 class="w-4 h-4" />
              </button>
            </div>

            <!-- Subtotal Baris -->
            <div class="sm:col-span-12 pt-1.5 border-t border-slate-200/70 flex items-center justify-between text-[11px]">
              <span class="text-slate-400 font-mono">Subtotal Baris #{{ idx + 1 }}:</span>
              <span class="font-extrabold text-slate-800 font-mono">
                Rp {{ Number((row.jumlah_berat || 0) * (row.harga_beli_satuan || 0)).toLocaleString('id-ID') }}
              </span>
            </div>
          </div>
        </div>

        <!-- Catatan -->
        <div class="pt-2">
          <label class="block text-xs font-bold text-slate-700 mb-1.5">Catatan Transaksi</label>
          <textarea 
            v-model="form.catatan" 
            rows="2" 
            placeholder="Kondisi barang basah/kotor, potongan timbangan, dsb..."
            class="w-full px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-400"
          ></textarea>
        </div>

        <!-- Ringkasan Total Pembayaran -->
        <div class="p-4 sm:p-5 bg-gradient-to-r from-emerald-50 to-teal-50/70 border border-emerald-200 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div class="space-y-1">
            <div class="flex flex-wrap items-center gap-3 text-xs text-slate-600">
              <span><strong>{{ activeItemCount }}</strong> jenis barang</span>
              <span class="text-slate-300">&bull;</span>
              <span>Total Berat: <strong class="font-mono text-slate-800">{{ totalBerat.toLocaleString('id-ID') }} kg</strong></span>
            </div>
            <div>
              <span class="text-xs text-slate-500 block">Total Pembayaran ke Pemasok:</span>
              <span class="text-2xl font-black text-emerald-700 font-mono">
                Rp {{ Number(calculatedTotal).toLocaleString('id-ID') }}
              </span>
            </div>
          </div>

          <button 
            type="submit" 
            :disabled="submitting"
            class="w-full sm:w-auto bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-700 hover:to-teal-600 text-white font-bold text-xs px-6 py-3.5 rounded-xl transition shadow-md shadow-emerald-500/20 flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
          >
            <Save class="w-4 h-4" />
            <span>{{ submitting ? 'Menyimpan...' : 'Simpan & Cetak Bukti Nota QR' }}</span>
          </button>
        </div>
      </div>
    </form>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { transaksiService } from '@/services/transaksiService';
import { masterService } from '@/services/masterService';
import { Plus, Trash2, Save, AlertCircle, Search, Layers, Check } from 'lucide-vue-next';

const router = useRouter();
const pemasokList = ref([]);
const barangList = ref([]);
const submitting = ref(false);
const errorMessage = ref('');
const quickSearch = ref('');
const selectedQuickCategory = ref('Semua');

const form = ref({
  id_pemasok: '',
  status_pembayaran: 'Lunas',
  catatan: '',
  items: [
    { id_barang: '', jumlah_berat: null, harga_beli_satuan: 0 }
  ]
});

const kategoriNames = computed(() => {
  return [...new Set(barangList.value.map(b => b.nama_kategori))];
});

const filteredQuickBarang = computed(() => {
  return barangList.value.filter(b => {
    const matchKat = selectedQuickCategory.value === 'Semua' || b.nama_kategori === selectedQuickCategory.value;
    const q = quickSearch.value.trim().toLowerCase();
    const matchQuery = !q || b.nama_barang.toLowerCase().includes(q) || b.nama_kategori.toLowerCase().includes(q);
    return matchKat && matchQuery;
  });
});

const barangByCategory = (katName) => {
  return barangList.value.filter(b => b.nama_kategori === katName);
};

const getKategoriLabel = (idBarang) => {
  if (!idBarang) return '';
  return barangList.value.find(b => b.id_barang === idBarang)?.nama_kategori || '';
};

const isBarangInList = (idBarang) => {
  return form.value.items.some(row => row.id_barang === idBarang);
};

const activeItemCount = computed(() => {
  return form.value.items.filter(row => row.id_barang).length;
});

const totalBerat = computed(() => {
  return form.value.items.reduce((acc, row) => acc + (parseFloat(row.jumlah_berat) || 0), 0);
});

const calculatedTotal = computed(() => {
  return form.value.items.reduce((acc, row) => {
    const sub = (parseFloat(row.jumlah_berat) || 0) * (parseFloat(row.harga_beli_satuan) || 0);
    return acc + sub;
  }, 0);
});

const loadInitialData = async () => {
  try {
    const [pRes, bRes] = await Promise.all([
      masterService.getPemasok(),
      masterService.getBarang()
    ]);
    pemasokList.value = pRes.data.data;
    barangList.value = bRes.data.data.filter(b => b.status === 'Aktif');
  } catch (err) {
    console.error('Gagal memuat master data transaksi:', err);
  }
};

const quickAddBarang = (barang) => {
  const existingIdx = form.value.items.findIndex(row => row.id_barang === barang.id_barang);
  if (existingIdx !== -1) {
    // Jika sudah ada di daftar, hapus jika hanya ingin toggle (selama masih ada baris lain)
    if (form.value.items.length > 1) {
      form.value.items.splice(existingIdx, 1);
    } else {
      form.value.items[0] = { id_barang: '', jumlah_berat: null, harga_beli_satuan: 0 };
    }
    return;
  }

  const emptyIdx = form.value.items.findIndex(row => !row.id_barang);
  const newRow = {
    id_barang: barang.id_barang,
    jumlah_berat: null,
    harga_beli_satuan: parseFloat(barang.harga_beli) || 0
  };

  if (emptyIdx !== -1) {
    form.value.items[emptyIdx] = newRow;
  } else {
    form.value.items.push(newRow);
  }
};

const onBarangChange = (idx) => {
  const selectedId = form.value.items[idx].id_barang;
  const barang = barangList.value.find(b => b.id_barang === selectedId);
  if (barang) {
    form.value.items[idx].harga_beli_satuan = parseFloat(barang.harga_beli) || 0;
  }
};

const addItemRow = () => {
  form.value.items.push({ id_barang: '', jumlah_berat: null, harga_beli_satuan: 0 });
};

const removeItemRow = (idx) => {
  if (form.value.items.length > 1) {
    form.value.items.splice(idx, 1);
  }
};

const submitTransaksi = async () => {
  errorMessage.value = '';
  submitting.value = true;
  try {
    await transaksiService.createPembelian(form.value);
    router.push('/pembelian');
  } catch (err) {
    errorMessage.value = err.response?.data?.message || 'Gagal menyimpan transaksi pembelian.';
  } finally {
    submitting.value = false;
  }
};

onMounted(() => {
  loadInitialData();
});
</script>
