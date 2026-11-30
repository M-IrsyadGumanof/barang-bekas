<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 animate-fade-in-up">
      <div>
        <h2 class="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Data Barang Bekas</h2>
        <p class="text-xs sm:text-sm text-slate-500 mt-0.5">
          Kelola daftar barang bekas, kategori, harga awal, dan unggah foto barang
        </p>
      </div>
      <button 
        @click="openCreateModal"
        class="bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-700 hover:to-teal-600 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all duration-200 shadow-md shadow-emerald-500/20 hover:-translate-y-0.5 flex items-center gap-2 self-start cursor-pointer"
      >
        <PackagePlus class="w-4 h-4" />
        Tambah Barang Baru
      </button>
    </div>

    <!-- Filter & Search -->
    <div class="bg-white p-4 rounded-2xl border border-emerald-100 shadow-sm flex flex-wrap items-center justify-between gap-3 animate-fade-in-up" style="animation-delay: 50ms;">
      <div class="flex flex-wrap items-center gap-3 flex-1">
        <div class="relative min-w-[220px] max-w-sm flex-1">
          <Search class="w-4 h-4 absolute left-3.5 top-2.5 text-slate-400" />
          <input 
            v-model="search" 
            @input="fetchData"
            type="text" 
            placeholder="Cari nama barang atau kode..." 
            class="w-full pl-10 pr-3.5 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-400 transition"
          />
        </div>

        <select 
          v-model="selectedKategori" 
          @change="fetchData"
          class="text-xs border border-slate-200 rounded-xl px-3.5 py-2 bg-slate-50/50 text-slate-700 font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-400 transition cursor-pointer"
        >
          <option value="">Semua Kategori</option>
          <option v-for="kat in kategoriOptions" :key="kat.id_kategori" :value="kat.id_kategori">
            {{ kat.nama_kategori }}
          </option>
        </select>
      </div>

      <span class="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-3 py-1.5 rounded-full">
        Total: {{ barangList.length }} Barang
      </span>
    </div>

    <!-- Alert -->
    <transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 -translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-2"
    >
      <div v-if="alertMessage" class="p-3.5 rounded-xl text-xs font-medium flex items-center gap-2 border" :class="alertSuccess ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-red-50 text-red-800 border-red-200'">
        <CheckCircle2 v-if="alertSuccess" class="w-4 h-4 text-emerald-600 shrink-0" />
        <AlertCircle v-else class="w-4 h-4 text-red-600 shrink-0" />
        <span>{{ alertMessage }}</span>
      </div>
    </transition>

    <!-- Tabel Data Barang -->
    <div class="bg-white rounded-2xl border border-emerald-100 overflow-hidden shadow-sm animate-fade-in-up" style="animation-delay: 100ms;">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-gradient-to-r from-emerald-50/80 to-teal-50/50 border-b border-emerald-100 text-slate-600 font-bold uppercase text-[10px] tracking-wider">
            <tr>
              <th class="py-3.5 px-4">Foto</th>
              <th class="py-3.5 px-4">Kode</th>
              <th class="py-3.5 px-4">Nama Barang</th>
              <th class="py-3.5 px-4">Kategori</th>
              <th class="py-3.5 px-4">Harga Beli</th>
              <th class="py-3.5 px-4">Harga Jual</th>
              <th class="py-3.5 px-4">Stok</th>
              <th class="py-3.5 px-4">Status</th>
              <th class="py-3.5 px-4 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="item in barangList" :key="item.id_barang" class="hover:bg-emerald-50/30 transition-colors">
              <td class="py-3 px-4">
                <div class="w-11 h-11 rounded-xl border border-slate-200 bg-slate-50 overflow-hidden flex items-center justify-center shrink-0">
                  <img 
                    v-if="item.gambar" 
                    :src="getImageUrl(item.gambar)" 
                    :alt="item.nama_barang" 
                    class="w-full h-full object-cover"
                  />
                  <ImageIcon v-else class="w-4 h-4 text-slate-300" />
                </div>
              </td>
              <td class="py-3 px-4 font-mono font-semibold text-emerald-700">{{ item.kode_barang }}</td>
              <td class="py-3 px-4">
                <p class="font-bold text-slate-800">{{ item.nama_barang }}</p>
                <p v-if="item.deskripsi" class="text-[11px] text-slate-400 line-clamp-1 max-w-[220px]">{{ item.deskripsi }}</p>
              </td>
              <td class="py-3 px-4">
                <span class="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                  {{ item.nama_kategori }}
                </span>
              </td>
              <td class="py-3 px-4 font-bold text-slate-800 font-mono">
                Rp {{ Number(item.harga_beli).toLocaleString('id-ID') }}
                <span class="text-[10px] font-normal text-slate-400">/{{ item.satuan }}</span>
              </td>
              <td class="py-3 px-4 font-bold font-mono" :class="Number(item.harga_jual) > 0 ? 'text-emerald-600' : 'text-slate-400'">
                {{ Number(item.harga_jual) > 0 ? `Rp ${Number(item.harga_jual).toLocaleString('id-ID')}` : 'Belum diatur' }}
              </td>
              <td class="py-3 px-4">
                <span class="font-bold px-2.5 py-1 rounded-lg text-xs bg-emerald-50 text-emerald-800 border border-emerald-100">
                  {{ Number(item.stok_tersedia).toLocaleString('id-ID') }} {{ item.satuan }}
                </span>
              </td>
              <td class="py-3 px-4">
                <span 
                  class="text-[10px] font-bold px-2.5 py-1 rounded-full"
                  :class="item.status === 'Aktif' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'"
                >
                  {{ item.status }}
                </span>
              </td>
              <td class="py-3 px-4 text-center">
                <div class="flex items-center justify-center gap-1.5">
                  <button 
                    @click="openEditModal(item)" 
                    class="p-2 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition cursor-pointer"
                    title="Ubah & Upload Gambar"
                  >
                    <Edit2 class="w-3.5 h-3.5" />
                  </button>
                  <button 
                    @click="confirmDelete(item)" 
                    class="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                    title="Hapus"
                  >
                    <Trash2 class="w-3.5 h-3.5" />
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="barangList.length === 0">
              <td colspan="9" class="py-12 text-center text-slate-400">
                Tidak ada data barang ditemukan.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal Form Tambah / Edit -->
    <Modal 
      :is-open="modalOpen" 
      :title="isEdit ? 'Ubah Data & Foto Barang' : 'Tambah Barang Baru'" 
      size="md"
      @close="modalOpen = false"
    >
      <form @submit.prevent="saveBarang" class="space-y-4 text-xs">
        <!-- Upload Gambar Barang -->
        <div>
          <label class="block font-bold text-slate-700 mb-1.5">Foto Barang (Opsional)</label>
          <div class="flex items-center gap-4 p-3 rounded-xl border border-dashed border-emerald-200 bg-emerald-50/30">
            <div class="w-20 h-20 rounded-xl border border-slate-200 bg-white overflow-hidden flex items-center justify-center shrink-0 shadow-sm">
              <img 
                v-if="imagePreview" 
                :src="imagePreview" 
                alt="Preview barang" 
                class="w-full h-full object-cover"
              />
              <ImageIcon v-else class="w-7 h-7 text-slate-300" />
            </div>

            <div class="flex-1 space-y-2">
              <div class="flex flex-wrap items-center gap-2">
                <label class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-emerald-200 text-emerald-700 font-semibold hover:bg-emerald-50 transition cursor-pointer shadow-xs">
                  <Upload class="w-3.5 h-3.5" />
                  <span>{{ imagePreview ? 'Ganti Foto' : 'Pilih Foto' }}</span>
                  <input 
                    ref="fileInputRef"
                    type="file" 
                    accept="image/jpeg,image/png,image/webp,image/gif" 
                    class="hidden" 
                    @change="handleFileChange"
                  />
                </label>

                <button 
                  v-if="imagePreview" 
                  type="button" 
                  @click="clearImage"
                  class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-red-600 hover:bg-red-50 font-semibold transition cursor-pointer"
                >
                  <X class="w-3.5 h-3.5" />
                  Hapus Foto
                </button>
              </div>
              <p class="text-[11px] text-slate-400">
                Format JPG, PNG, WEBP, atau GIF. Maksimal 3 MB.
              </p>
            </div>
          </div>
        </div>

        <div>
          <label class="block font-bold text-slate-700 mb-1">Nama Barang *</label>
          <input 
            v-model="form.nama_barang" 
            type="text" 
            required 
            placeholder="Contoh: Kardus"
            class="w-full px-3.5 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-400"
          />
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-bold text-slate-700 mb-1">Kategori *</label>
            <select 
              v-model="form.id_kategori" 
              required 
              class="w-full px-3.5 py-2 border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-400"
            >
              <option disabled value="">Pilih Kategori</option>
              <option v-for="kat in kategoriOptions" :key="kat.id_kategori" :value="kat.id_kategori">
                {{ kat.nama_kategori }}
              </option>
            </select>
          </div>

          <div>
            <label class="block font-bold text-slate-700 mb-1">Satuan</label>
            <input 
              v-model="form.satuan" 
              type="text" 
              required 
              placeholder="kg"
              class="w-full px-3.5 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-400"
            />
          </div>
        </div>

        <!-- Harga Master Awal (Hanya saat tambah baru) -->
        <div v-if="!isEdit" class="grid grid-cols-2 gap-3 p-3.5 bg-emerald-50/60 rounded-xl border border-emerald-100">
          <div>
            <label class="block font-bold text-slate-700 mb-1">Harga Beli Awal (Rp)</label>
            <input 
              v-model.number="form.harga_beli" 
              type="number" 
              min="0"
              placeholder="cth: 2000"
              class="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white text-xs"
            />
          </div>
          <div>
            <label class="block font-bold text-slate-700 mb-1">Harga Jual Pabrik (Rp)</label>
            <input 
              v-model.number="form.harga_jual" 
              type="number" 
              min="0"
              placeholder="cth: 2800"
              class="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white text-xs"
            />
          </div>
        </div>

        <div>
          <label class="block font-bold text-slate-700 mb-1">Deskripsi &amp; Syarat Kondisi</label>
          <textarea 
            v-model="form.deskripsi" 
            rows="2" 
            placeholder="Kardus tebal bebas air, botol bersih tanpa tutup, dsb..."
            class="w-full px-3.5 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-400"
          ></textarea>
        </div>

        <div v-if="isEdit">
          <label class="block font-bold text-slate-700 mb-1">Status Barang</label>
          <select v-model="form.status" class="w-full px-3.5 py-2 border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/40">
            <option value="Aktif">Aktif (Dapat ditransaksikan)</option>
            <option value="Nonaktif">Nonaktif</option>
          </select>
        </div>

        <div class="flex justify-end gap-2 pt-3 border-t border-slate-100">
          <button 
            type="button" 
            @click="modalOpen = false" 
            class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold transition cursor-pointer"
          >
            Batal
          </button>
          <button 
            type="submit" 
            :disabled="saving"
            class="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-700 hover:to-teal-600 text-white font-bold transition shadow-sm disabled:opacity-60 cursor-pointer"
          >
            {{ saving ? 'Menyimpan...' : (isEdit ? 'Simpan Perubahan' : 'Tambah Barang') }}
          </button>
        </div>
      </form>
    </Modal>

    <!-- Modal Konfirmasi Hapus -->
    <Modal
      :is-open="deleteModalOpen"
      title="Konfirmasi Hapus Barang"
      size="sm"
      @close="deleteModalOpen = false"
    >
      <p class="text-xs text-slate-600 leading-relaxed">
        Apakah Anda yakin ingin menghapus barang <strong class="text-slate-900">{{ itemToDelete?.nama_barang }}</strong>? Tindakan ini tidak dapat dibatalkan.
      </p>
      <template #footer>
        <div class="flex justify-end gap-2">
          <button 
            type="button" 
            @click="deleteModalOpen = false" 
            class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
          >
            Batal
          </button>
          <button 
            type="button" 
            @click="executeDelete" 
            class="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition cursor-pointer"
          >
            Ya, Hapus
          </button>
        </div>
      </template>
    </Modal>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { masterService } from '@/services/masterService';
import { getImageUrl } from '@/services/api';
import Modal from '@/components/Modal.vue';
import { PackagePlus, Search, Edit2, Trash2, Upload, Image as ImageIcon, X, CheckCircle2, AlertCircle } from 'lucide-vue-next';

const barangList = ref([]);
const kategoriOptions = ref([]);
const search = ref('');
const selectedKategori = ref('');

const modalOpen = ref(false);
const isEdit = ref(false);
const editId = ref(null);
const saving = ref(false);

const deleteModalOpen = ref(false);
const itemToDelete = ref(null);

const selectedFile = ref(null);
const imagePreview = ref('');
const removeImageFlag = ref(false);
const fileInputRef = ref(null);

const alertMessage = ref('');
const alertSuccess = ref(true);

const form = ref({
  nama_barang: '',
  id_kategori: '',
  satuan: 'kg',
  deskripsi: '',
  status: 'Aktif',
  harga_beli: 0,
  harga_jual: 0
});

const showAlert = (msg, success = true) => {
  alertMessage.value = msg;
  alertSuccess.value = success;
  setTimeout(() => { alertMessage.value = ''; }, 4000);
};

const fetchData = async () => {
  try {
    const res = await masterService.getBarang({
      q: search.value,
      kategori: selectedKategori.value
    });
    barangList.value = res.data.data;
  } catch (err) {
    console.error('Gagal memuat barang:', err);
  }
};

const loadKategori = async () => {
  try {
    const res = await masterService.getKategori();
    kategoriOptions.value = res.data.data;
  } catch (err) {
    console.error('Gagal memuat kategori:', err);
  }
};

const resetFileState = (existingGambar = '') => {
  selectedFile.value = null;
  removeImageFlag.value = false;
  imagePreview.value = existingGambar ? getImageUrl(existingGambar) : '';
  if (fileInputRef.value) fileInputRef.value.value = '';
};

const handleFileChange = (event) => {
  const file = event.target.files?.[0];
  if (!file) return;

  if (file.size > 3 * 1024 * 1024) {
    showAlert('Ukuran gambar maksimal 3 MB.', false);
    if (fileInputRef.value) fileInputRef.value.value = '';
    return;
  }

  selectedFile.value = file;
  removeImageFlag.value = false;
  imagePreview.value = URL.createObjectURL(file);
};

const clearImage = () => {
  selectedFile.value = null;
  imagePreview.value = '';
  removeImageFlag.value = true;
  if (fileInputRef.value) fileInputRef.value.value = '';
};

const openCreateModal = () => {
  isEdit.value = false;
  editId.value = null;
  form.value = {
    nama_barang: '',
    id_kategori: kategoriOptions.value[0]?.id_kategori || '',
    satuan: 'kg',
    deskripsi: '',
    status: 'Aktif',
    harga_beli: 0,
    harga_jual: 0
  };
  resetFileState('');
  modalOpen.value = true;
};

const openEditModal = (item) => {
  isEdit.value = true;
  editId.value = item.id_barang;
  form.value = {
    nama_barang: item.nama_barang,
    id_kategori: item.id_kategori,
    satuan: item.satuan,
    deskripsi: item.deskripsi || '',
    status: item.status
  };
  resetFileState(item.gambar || '');
  modalOpen.value = true;
};

const saveBarang = async () => {
  saving.value = true;
  try {
    const formData = new FormData();
    formData.append('nama_barang', form.value.nama_barang);
    formData.append('id_kategori', form.value.id_kategori);
    formData.append('satuan', form.value.satuan || 'kg');
    formData.append('deskripsi', form.value.deskripsi || '');
    formData.append('status', form.value.status || 'Aktif');

    if (!isEdit.value) {
      formData.append('harga_beli', form.value.harga_beli ?? 0);
      formData.append('harga_jual', form.value.harga_jual ?? 0);
    }

    if (selectedFile.value) {
      formData.append('gambar', selectedFile.value);
    } else if (isEdit.value && removeImageFlag.value) {
      formData.append('hapus_gambar', 'true');
    }

    if (isEdit.value) {
      await masterService.updateBarang(editId.value, formData);
      showAlert('Data barang berhasil diperbarui!');
    } else {
      await masterService.createBarang(formData);
      showAlert('Barang baru berhasil ditambahkan!');
    }
    modalOpen.value = false;
    fetchData();
  } catch (err) {
    showAlert(err.response?.data?.message || 'Gagal menyimpan barang.', false);
  } finally {
    saving.value = false;
  }
};

const confirmDelete = (item) => {
  itemToDelete.value = item;
  deleteModalOpen.value = true;
};

const executeDelete = async () => {
  if (!itemToDelete.value) return;
  try {
    await masterService.deleteBarang(itemToDelete.value.id_barang);
    showAlert('Barang berhasil dihapus.');
    deleteModalOpen.value = false;
    itemToDelete.value = null;
    fetchData();
  } catch (err) {
    deleteModalOpen.value = false;
    showAlert(err.response?.data?.message || 'Gagal menghapus barang.', false);
  }
};

onMounted(() => {
  loadKategori();
  fetchData();
});
</script>
