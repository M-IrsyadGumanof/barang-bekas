<template>
  <div class="min-h-screen bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-950 flex items-stretch justify-center relative overflow-hidden select-none">
    <!-- Ambient Animated Glow in Background (GPU-accelerated) -->
    <div class="absolute -top-40 -left-40 w-[550px] h-[550px] bg-emerald-500/15 rounded-full blur-[120px] pointer-events-none animate-float-slow"></div>
    <div class="absolute -bottom-40 -right-40 w-[550px] h-[550px] bg-teal-500/15 rounded-full blur-[120px] pointer-events-none animate-float-reverse"></div>
    <div class="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-emerald-600/10 rounded-full blur-[150px] pointer-events-none"></div>

    <!-- Main Container: Split-Screen on Desktop, Focused Card on Mobile -->
    <div class="w-full max-w-6xl my-auto p-4 sm:p-6 lg:p-8 relative z-10">
      <div class="grid grid-cols-1 lg:grid-cols-12 glass-panel rounded-3xl shadow-2xl shadow-emerald-950/30 overflow-hidden">
        
        <!-- ========================================== -->
        <!-- SISI KIRI: Branding & Showcase (Visual Hero) -->
        <!-- ========================================== -->
        <div class="lg:col-span-5 bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 p-6 sm:p-8 text-white flex flex-col justify-between relative overflow-hidden border-b lg:border-b-0 lg:border-r border-white/10">
          <!-- Background Pattern Accents -->
          <div class="absolute inset-0 opacity-10 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none"></div>
          <div class="absolute -right-20 -bottom-20 w-64 h-64 bg-emerald-500/20 rounded-full blur-2xl pointer-events-none"></div>

          <!-- Top Brand Identity -->
          <div class="relative z-10">
            <div class="flex items-center gap-3">
              <div class="w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center font-black text-white text-lg shadow-lg shadow-emerald-900/40">
                <Recycle class="w-6 h-6 animate-spin-slow" />
              </div>
              <div>
                <h1 class="text-base sm:text-lg font-black tracking-tight leading-none text-white">
                  K.A.G PENGEPUL
                </h1>
                <p class="text-[11px] text-emerald-400 font-medium tracking-wide mt-1">
                  Gudang Pengelolaan Barang Bekas
                </p>
              </div>
            </div>

            <!-- Hero Copy -->
            <div class="mt-6 sm:mt-8 space-y-3">
              <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                <Sparkles class="w-3.5 h-3.5" />
                Sistem Informasi Terpadu
              </span>
              <h2 class="text-2xl sm:text-3xl font-extrabold tracking-tight leading-snug">
                Pencatatan Transaksi Lebih Akurat & Transparan.
              </h2>
              <p class="text-xs sm:text-sm text-slate-300/90 leading-relaxed">
                Kelola hasil timbangan masuk dari pemasok, pantau ketersediaan stok di gudang, dan monitor pengiriman barang ke pabrik daur ulang secara digital.
              </p>
            </div>
          </div>

          <!-- Feature Highlights Cards (Interactive Hover on Desktop) -->
          <div class="relative z-10 my-6 space-y-2">
            <div class="p-3.5 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm flex items-center gap-3 hover:bg-white/10 transition-colors">
              <div class="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                <Scale class="w-4 h-4" />
              </div>
              <div class="text-xs">
                <span class="font-bold text-white block">Digitalisasi Penimbangan</span>
                <span class="text-slate-400 text-[11px]">Hitung otomatis subtotal & total multi-item per kg.</span>
              </div>
            </div>

            <div class="p-3.5 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm flex items-center gap-3 hover:bg-white/10 transition-colors">
              <div class="w-8 h-8 rounded-lg bg-teal-500/20 text-teal-400 flex items-center justify-center shrink-0">
                <QrCode class="w-4 h-4" />
              </div>
              <div class="text-xs">
                <span class="font-bold text-white block">Nota Bukti QR Code</span>
                <span class="text-slate-400 text-[11px]">Verifikasi keaslian nota secara instan oleh pemasok.</span>
              </div>
            </div>

            <div class="p-3.5 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm flex items-center gap-3 hover:bg-white/10 transition-colors">
              <div class="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                <TrendingUp class="w-4 h-4" />
              </div>
              <div class="text-xs">
                <span class="font-bold text-white block">Laporan Keuntungan Real-time</span>
                <span class="text-slate-400 text-[11px]">Kalkulasi otomatis laba kotor & pergerakan stok.</span>
              </div>
            </div>
          </div>

          <!-- Footer Credit -->
          <div class="relative z-10 pt-4 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400">
            <span class="font-mono text-emerald-400">v1.0</span>
          </div>
        </div>

        <!-- ========================================== -->
        <!-- SISI KANAN: Form Login Interaktif -->
        <!-- ========================================== -->
        <div class="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
          <div class="max-w-md mx-auto w-full">
            
            <!-- Heading Form -->
            <div class="mb-4">
              <h2 class="text-2xl font-black text-emerald-950 tracking-tight">
                Selamat Datang Kembali
              </h2>
              <p class="text-xs sm:text-sm text-slate-500 mt-1">
                Silakan masuk ke akun Anda untuk mengakses sistem
              </p>
            </div>

            <!-- Segmented Role Tab Switcher (Modern Pill Switcher) -->
            <div class="mb-4 p-1 bg-emerald-50/70 rounded-2xl flex items-center gap-1 border border-emerald-500/15">
              <button 
                type="button" 
                @click="switchRole('Pemilik/Pengepul')"
                class="flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
                :class="selectedRole === 'Pemilik/Pengepul' 
                  ? 'bg-white/90 text-emerald-700 shadow-sm shadow-emerald-900/10' 
                  : 'text-slate-500 hover:text-slate-800'"
              >
                <Shield class="w-3.5 h-3.5" :class="selectedRole === 'Pemilik/Pengepul' ? 'text-emerald-600' : 'text-slate-400'" />
                <span>Pemilik / Admin</span>
              </button>

              <button 
                type="button" 
                @click="switchRole('Pemasok')"
                class="flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
                :class="selectedRole === 'Pemasok' 
                  ? 'bg-white/90 text-emerald-700 shadow-sm shadow-emerald-900/10' 
                  : 'text-slate-500 hover:text-slate-800'"
              >
                <Users class="w-3.5 h-3.5" :class="selectedRole === 'Pemasok' ? 'text-emerald-600' : 'text-slate-400'" />
                <span>Pemasok / Mitra</span>
              </button>
            </div>

            <!-- Error Banner -->
            <transition
              enter-active-class="transition duration-200 ease-out"
              enter-from-class="transform -translate-y-2 opacity-0"
              enter-to-class="transform translate-y-0 opacity-100"
              leave-active-class="transition duration-150 ease-in"
              leave-from-class="opacity-100"
              leave-to-class="opacity-0"
            >
              <div 
                v-if="errorMessage" 
                class="mb-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2.5 shadow-sm"
              >
                <AlertCircle class="w-4 h-4 shrink-0 text-rose-500 mt-0.5" />
                <div class="flex-1">
                  <span class="font-bold block">Gagal Masuk</span>
                  <span>{{ errorMessage }}</span>
                </div>
                <button @click="errorMessage = ''" class="text-rose-400 hover:text-rose-600">
                  <X class="w-3.5 h-3.5" />
                </button>
              </div>
            </transition>

            <!-- Form Fields -->
            <form @submit.prevent="handleLogin" class="space-y-4">
              <!-- Field: Username / Email -->
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1.5">
                  Username atau Email
                </label>
                <div class="relative group">
                  <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-emerald-600 transition-colors">
                    <User class="w-4 h-4" />
                  </div>
                  <input 
                    v-model="username" 
                    type="text" 
                    required 
                    autocomplete="username"
                    placeholder="Masukkan username atau email"
                    class="glass-input pl-10 pr-3.5 py-2.5 text-xs sm:text-sm"
                  />
                </div>
              </div>

              <!-- Field: Password -->
              <div>
                <div class="flex items-center justify-between mb-1.5">
                  <label class="block text-xs font-bold text-slate-700">
                    Password
                  </label>
                  <span class="text-[11px] text-slate-400">Minimal 6 karakter</span>
                </div>
                <div class="relative group">
                  <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-emerald-600 transition-colors">
                    <Lock class="w-4 h-4" />
                  </div>
                  <input 
                    v-model="password" 
                    :type="showPassword ? 'text' : 'password'" 
                    required 
                    autocomplete="current-password"
                    placeholder="Masukkan password Anda"
                    class="glass-input pl-10 pr-10 py-2.5 text-xs sm:text-sm"
                  />
                  <button 
                    type="button" 
                    @click="showPassword = !showPassword"
                    tabindex="-1"
                    class="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                    title="Tampilkan / Sembunyikan Password"
                  >
                    <EyeOff v-if="showPassword" class="w-4 h-4" />
                    <Eye v-else class="w-4 h-4" />
                  </button>
                </div>
              </div>

              <!-- Submit Button -->
              <button 
                type="submit" 
                :disabled="loading"
                class="glass-btn-primary w-full btn-shimmer py-3 px-4 text-xs sm:text-sm mt-2 cursor-pointer"
              >
                <Loader2 v-if="loading" class="w-4 h-4 animate-spin text-white" />
                <LogIn v-else class="w-4 h-4" />
                <span>{{ loading ? 'Memproses Masuk...' : 'Masuk ke Sistem' }}</span>
              </button>
            </form>

            <!-- Info Akun, Kontak & Jam Operasional -->
            <div class="mt-4 pt-4 border-t border-emerald-500/10 space-y-2">
              <div class="px-2.5 py-2 rounded-xl bg-emerald-50/70 border border-emerald-500/15 flex items-center gap-2">
                <ShieldCheck class="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <p class="text-[11px] leading-snug text-emerald-800">
                  <span class="font-bold">Akun dibuat Admin/Pengepul</span> — hubungi admin untuk akun atau reset password.
                </p>
              </div>

              <div class="px-2.5 py-1.5 rounded-xl bg-white/40 border border-emerald-500/10 divide-y divide-emerald-500/10">
                <div class="flex items-center gap-2 py-1 text-[11px] text-slate-600">
                  <MapPin class="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Pasaman Barat, Sumatera Barat</span>
                </div>
                <div class="flex items-center gap-2 py-1 text-[11px] text-slate-600">
                  <Clock class="w-3.5 h-3.5 text-teal-600 shrink-0" />
                  <span>Senin – Sabtu: 08.00 – 22.00 WIB</span>
                </div>
                <div class="flex items-center gap-2 py-1 text-[11px] text-slate-600">
                  <Phone class="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <a href="tel:081234567890" class="font-semibold hover:text-emerald-700 transition-colors">
                    0812-3456-7890
                  </a>
                </div>
              </div>
            </div>

            <!-- Link Kembali ke Halaman Publik -->
            <div class="mt-4 text-center">
              <router-link 
                to="/" 
                class="text-xs font-semibold text-slate-500 hover:text-emerald-700 transition-colors inline-flex items-center gap-1.5"
              >
                <ArrowLeft class="w-3.5 h-3.5" />
                Kembali ke Halaman Utama & Katalog Harga
              </router-link>
            </div>
          </div>
        </div>

      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { 
  Recycle, Sparkles, Scale, QrCode, TrendingUp, 
  Shield, Users, User, Lock, Eye, EyeOff, 
  LogIn, Loader2, AlertCircle, X, ShieldCheck, ArrowLeft,
  MapPin, Clock, Phone
} from 'lucide-vue-next';

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();

const username = ref('');
const password = ref('');
const selectedRole = ref('Pemilik/Pengepul');
const showPassword = ref(false);
const loading = ref(false);
const errorMessage = ref('');

const switchRole = (role) => {
  selectedRole.value = role;
  errorMessage.value = '';
};

const handleLogin = async () => {
  errorMessage.value = '';
  loading.value = true;
  try {
    const result = await authStore.login(username.value.trim(), password.value, selectedRole.value);
    if (result.success) {
      const roleHome = authStore.isPemasok ? '/riwayat-saya' : '/dashboard';
      const redirectPath = typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/')
        ? route.query.redirect
        : roleHome;
      router.push(redirectPath);
    } else {
      errorMessage.value = result.message || 'Kredensial tidak valid. Silakan periksa kembali username dan password Anda.';
    }
  } catch (err) {
    errorMessage.value = 'Gagal terhubung ke server backend. Pastikan server aktif di port 5000.';
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
@keyframes spinSlow {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.animate-spin-slow {
  animation: spinSlow 20s linear infinite;
  will-change: transform;
}
</style>
