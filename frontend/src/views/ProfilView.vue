<template>
  <div class="max-w-4xl mx-auto space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
      <div>
        <h2 class="text-xl font-bold text-emerald-950">Edit Profil Pengguna</h2>
        <p class="text-xs text-slate-500">Perbarui data akun, keamanan, dan informasi profil Anda</p>
      </div>
      <router-link to="/dashboard" class="text-xs font-bold text-emerald-700 hover:underline">
        &larr; Kembali ke Dashboard
      </router-link>
    </div>

    <div v-if="loadingProfile" class="glass-surface rounded-2xl p-10 flex flex-col items-center justify-center gap-2 text-slate-500">
      <Loader2 class="w-6 h-6 animate-spin text-emerald-600" />
      <span class="text-xs">Memuat data profil...</span>
    </div>

    <template v-else>
      <div class="glass-surface rounded-2xl p-6">
        <div class="flex items-center gap-4">
          <div class="w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-white flex items-center justify-center font-black text-2xl shadow-md shadow-emerald-500/25 shrink-0">
            {{ initials }}
          </div>
          <div class="min-w-0">
            <h3 class="text-base font-bold text-slate-800 truncate">
              {{ authStore.currentUser?.nama_pemasok || authStore.currentUser?.username }}
            </h3>
            <div class="flex flex-wrap items-center gap-2 mt-1">
              <span class="glass-badge glass-badge-emerald text-[11px]">{{ authStore.currentUser?.role }}</span>
              <span v-if="authStore.currentUser?.kode_pemasok" class="text-[11px] font-mono text-slate-500">
                {{ authStore.currentUser.kode_pemasok }}
              </span>
              <span class="glass-badge glass-badge-slate text-[11px]">{{ authStore.currentUser?.status_akun || 'Aktif' }}</span>
            </div>
          </div>
        </div>
      </div>

      <div v-if="successMsg" class="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
        <CheckCircle2 class="w-4 h-4 text-emerald-600 shrink-0" />
        <span>{{ successMsg }}</span>
      </div>
      <div v-if="errorMsg" class="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
        <AlertCircle class="w-4 h-4 text-rose-600 shrink-0" />
        <span>{{ errorMsg }}</span>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-6">
        <!-- Data Akun -->
        <section class="glass-surface rounded-2xl p-6 space-y-4">
          <div class="flex items-center gap-2 pb-3 border-b border-emerald-500/10">
            <User class="w-4 h-4 text-emerald-600" />
            <h3 class="font-extrabold text-slate-900 text-sm">Data Akun</h3>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Username *</label>
              <div class="relative">
                <User class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input v-model.trim="form.username" type="text" required class="glass-input w-full pl-9 pr-3 py-2 text-xs" placeholder="Username" />
              </div>
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Email *</label>
              <div class="relative">
                <Mail class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input v-model.trim="form.email" type="email" required class="glass-input w-full pl-9 pr-3 py-2 text-xs" placeholder="nama@email.com" />
              </div>
            </div>
          </div>
        </section>

        <!-- Data Pemasok -->
        <section v-if="isPemasok" class="glass-surface rounded-2xl p-6 space-y-4">
          <div class="flex items-center gap-2 pb-3 border-b border-emerald-500/10">
            <ShieldCheck class="w-4 h-4 text-emerald-600" />
            <h3 class="font-extrabold text-slate-900 text-sm">Data Pemasok</h3>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Kode Pemasok</label>
              <input :value="authStore.currentUser?.kode_pemasok || '-'" type="text" readonly class="glass-input w-full px-3 py-2 text-xs bg-slate-100/70 text-slate-500 cursor-not-allowed" />
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Nama Pemasok *</label>
              <input v-model.trim="form.nama_pemasok" type="text" required class="glass-input w-full px-3 py-2 text-xs" placeholder="Nama lengkap" />
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Nomor Telepon / WhatsApp *</label>
              <div class="relative">
                <Phone class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input v-model.trim="form.nomor_telepon" type="text" required class="glass-input w-full pl-9 pr-3 py-2 text-xs" placeholder="08xxxxxxxxxx" />
              </div>
            </div>
            <div class="sm:col-span-2">
              <label class="block font-semibold text-slate-700 mb-1">Alamat</label>
              <div class="relative">
                <MapPin class="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <textarea v-model.trim="form.alamat" rows="2" class="glass-input w-full pl-9 pr-3 py-2 text-xs resize-none" placeholder="Alamat domisili"></textarea>
              </div>
            </div>
          </div>
        </section>

        <!-- Ganti Password -->
        <section class="glass-surface rounded-2xl p-6 space-y-4">
          <div class="flex items-center gap-2 pb-3 border-b border-emerald-500/10">
            <Lock class="w-4 h-4 text-emerald-600" />
            <div>
              <h3 class="font-extrabold text-slate-900 text-sm">Ganti Password</h3>
              <p class="text-[11px] text-slate-500">Kosongkan jika tidak ingin mengganti password</p>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Password Saat Ini</label>
              <input v-model="form.current_password" type="password" autocomplete="current-password" class="glass-input w-full px-3 py-2 text-xs" placeholder="Password lama" />
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Password Baru</label>
              <input v-model="form.new_password" type="password" autocomplete="new-password" class="glass-input w-full px-3 py-2 text-xs" placeholder="Minimal 6 karakter" />
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Konfirmasi Password Baru</label>
              <input v-model="form.confirm_password" type="password" autocomplete="new-password" class="glass-input w-full px-3 py-2 text-xs" placeholder="Ulangi password baru" />
            </div>
          </div>
        </section>

        <div class="flex items-center justify-end gap-3">
          <button type="button" @click="resetForm" class="glass-btn-ghost text-xs px-4 py-2.5">
            <RefreshCw class="w-4 h-4" />
            <span>Reset</span>
          </button>
          <button type="submit" :disabled="saving" class="glass-btn-primary text-xs px-5 py-2.5 gap-1.5">
            <Loader2 v-if="saving" class="w-4 h-4 animate-spin" />
            <Save v-else class="w-4 h-4" />
            <span>{{ saving ? 'Menyimpan...' : 'Simpan Perubahan' }}</span>
          </button>
        </div>
      </form>
    </template>
  </div>
</template>

<script setup>
import { reactive, ref, computed, onMounted } from 'vue';
import { useAuthStore } from '../stores/auth';
import {
  User, Mail, Lock, Phone, MapPin, Save, Loader2,
  CheckCircle2, AlertCircle, RefreshCw, ShieldCheck
} from 'lucide-vue-next';

const authStore = useAuthStore();
const loadingProfile = ref(true);
const saving = ref(false);
const successMsg = ref('');
const errorMsg = ref('');

const form = reactive({
  username: '',
  email: '',
  nama_pemasok: '',
  nomor_telepon: '',
  alamat: '',
  current_password: '',
  new_password: '',
  confirm_password: ''
});

const isPemasok = computed(() => authStore.isPemasok);
const initials = computed(() => {
  const name = authStore.currentUser?.nama_pemasok || authStore.currentUser?.username || '?';
  return name.trim().charAt(0).toUpperCase();
});

const fillForm = () => {
  const u = authStore.currentUser || {};
  form.username = u.username || '';
  form.email = u.email || '';
  form.nama_pemasok = u.nama_pemasok || '';
  form.nomor_telepon = u.nomor_telepon || '';
  form.alamat = u.alamat || '';
  form.current_password = '';
  form.new_password = '';
  form.confirm_password = '';
};

const resetForm = () => {
  fillForm();
  successMsg.value = '';
  errorMsg.value = '';
};

const handleSubmit = async () => {
  successMsg.value = '';
  errorMsg.value = '';

  if (!form.username || !form.email) {
    errorMsg.value = 'Username dan email wajib diisi.';
    return;
  }
  if (isPemasok.value && (!form.nama_pemasok || !form.nomor_telepon)) {
    errorMsg.value = 'Nama pemasok dan nomor telepon wajib diisi.';
    return;
  }
  if (form.new_password) {
    if (form.new_password.length < 6) {
      errorMsg.value = 'Password baru minimal 6 karakter.';
      return;
    }
    if (form.new_password !== form.confirm_password) {
      errorMsg.value = 'Konfirmasi password baru tidak cocok.';
      return;
    }
    if (!form.current_password) {
      errorMsg.value = 'Password saat ini wajib diisi untuk mengganti password.';
      return;
    }
  }

  const payload = {
    username: form.username,
    email: form.email
  };
  if (form.new_password) {
    payload.current_password = form.current_password;
    payload.new_password = form.new_password;
  }
  if (isPemasok.value) {
    payload.nama_pemasok = form.nama_pemasok;
    payload.nomor_telepon = form.nomor_telepon;
    payload.alamat = form.alamat;
  }

  saving.value = true;
  const res = await authStore.updateProfile(payload);
  saving.value = false;

  if (res.success) {
    successMsg.value = res.message || 'Profil berhasil diperbarui.';
    fillForm();
  } else {
    errorMsg.value = res.message || 'Gagal memperbarui profil.';
  }
};

onMounted(async () => {
  await authStore.fetchProfile();
  fillForm();
  loadingProfile.value = false;
});
</script>
