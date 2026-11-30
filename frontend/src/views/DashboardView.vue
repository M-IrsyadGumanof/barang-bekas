<template>
  <div class="space-y-6 max-w-7xl mx-auto">
    <!-- ========================================== -->
    <!-- HEADER BANNER SAMBUTAN (Cerah & Modern)    -->
    <!-- ========================================== -->
    <div class="bg-gradient-to-r from-white via-emerald-50/70 to-teal-50/70 rounded-3xl border border-emerald-100 p-5 sm:p-7 shadow-sm relative overflow-hidden animate-fade-in-up">
      <div class="absolute -right-16 -top-16 w-52 h-52 bg-emerald-200/35 rounded-full blur-3xl pointer-events-none"></div>
      <div class="absolute right-24 -bottom-16 w-40 h-40 bg-teal-200/30 rounded-full blur-2xl pointer-events-none"></div>

      <div class="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div class="inline-flex items-center gap-2 text-[11px] font-bold text-emerald-700 bg-white px-3 py-1 rounded-full border border-emerald-200/70 shadow-xs mb-2">
            <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>{{ todayFormatted }}</span>
          </div>
          <h2 class="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Selamat Datang, {{ authStore.currentUser?.nama_pemasok || authStore.currentUser?.username }}!
          </h2>
          <p class="text-xs sm:text-sm text-slate-500 mt-0.5">
            {{ authStore.isPemilik 
              ? 'Pantau ringkasan operasional, stok gudang, dan arus transaksi usaha K.A.G secara real-time.' 
              : 'Pantau riwayat setoran timbang dan total pendapatan Anda bersama K.A.G.' }}
          </p>
        </div>

        <div v-if="authStore.isPemilik" class="flex flex-wrap items-center gap-2.5">
          <button 
            @click="fetchDashboard" 
            :disabled="loading"
            class="p-2.5 rounded-xl bg-white border border-emerald-200 text-emerald-700 hover:bg-emerald-50 transition shadow-xs cursor-pointer"
            title="Perbarui Data"
          >
            <RefreshCw class="w-4 h-4" :class="loading ? 'animate-spin' : ''" />
          </button>

          <router-link 
            to="/pembelian/buat" 
            class="btn-shimmer bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all hover:-translate-y-0.5 shadow-md shadow-emerald-500/20 flex items-center gap-1.5"
          >
            <Scale class="w-4 h-4" />
            <span>Catat Timbang Masuk</span>
          </router-link>

          <router-link 
            to="/penjualan/buat" 
            class="bg-white hover:bg-sky-50 text-sky-700 border border-sky-200 text-xs font-bold px-4 py-2.5 rounded-xl transition-all hover:-translate-y-0.5 shadow-xs flex items-center gap-1.5"
          >
            <Truck class="w-4 h-4 text-sky-600" />
            <span>Jual ke Pabrik</span>
          </router-link>
        </div>
      </div>
    </div>

    <!-- Alert Koneksi Server (jika backend belum nyala) -->
    <div v-if="offlineWarning" class="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center justify-between gap-3">
      <div class="flex items-center gap-2">
        <AlertCircle class="w-4 h-4 text-amber-600 shrink-0" />
        <span>Server backend / MySQL belum terhubung. Menampilkan nilai awal 0 hingga server aktif.</span>
      </div>
      <button @click="fetchDashboard" class="font-bold text-amber-900 underline shrink-0 cursor-pointer">Coba Lagi</button>
    </div>

    <!-- ========================================== -->
    <!-- TAMPILAN DASHBOARD PEMILIK / ADMIN         -->
    <!-- ========================================== -->
    <template v-if="authStore.isPemilik">
      <!-- 4 KPI Stat Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-in-up" style="animation-delay: 60ms;">
        <StatCard 
          title="Total Pemasok" 
          :value="pemilikData.total_pemasok || 0" 
          subtitle="Pemasok terdaftar aktif"
          badge="Mitra Setor"
          :icon="Users"
          color="emerald"
        />

        <StatCard 
          title="Mitra Pembeli" 
          :value="pemilikData.total_pembeli || 0" 
          subtitle="Pabrik & pengepul besar"
          badge="Tujuan Jual"
          :icon="Building2"
          color="blue"
        />

        <StatCard 
          title="Total Pembelian" 
          :value="formatCompactRupiah(pemilikData.total_nilai_pembelian)" 
          :subtitle="`${pemilikData.total_transaksi_pembelian || 0} transaksi masuk`"
          badge="Pengeluaran"
          :icon="Scale"
          color="amber"
        />

        <StatCard 
          title="Total Penjualan" 
          :value="formatCompactRupiah(pemilikData.total_nilai_penjualan)" 
          :subtitle="`${pemilikData.total_transaksi_penjualan || 0} transaksi pabrik`"
          badge="Pemasukan"
          :icon="Truck"
          color="teal"
        />
      </div>

      <!-- Baris Grafik Interaktif & Keuntungan -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 animate-fade-in-up" style="animation-delay: 120ms;">
        
        <!-- Grafik 1: Stok Gudang per Barang (kg) -->
        <div class="lg:col-span-7 bg-white rounded-3xl border border-emerald-100 p-5 sm:p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between mb-5">
              <div>
                <h3 class="font-extrabold text-slate-900 text-sm sm:text-base">Stok Gudang per Barang (kg)</h3>
                <p class="text-xs text-slate-400">Arahkan kursor pada batang grafik untuk melihat detail stok &amp; harga</p>
              </div>
              <router-link 
                to="/stok" 
                class="text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-xl transition"
              >
                Kelola Stok &rarr;
              </router-link>
            </div>

            <!-- Bar Chart Interaktif -->
            <div v-if="stokItems.length > 0" class="space-y-3.5">
              <div 
                v-for="(item, idx) in stokItems" 
                :key="item.id_barang"
                @mouseenter="hoveredBar = item.id_barang"
                @mouseleave="hoveredBar = null"
                class="group cursor-pointer"
              >
                <div class="flex items-center justify-between text-xs mb-1">
                  <div class="flex items-center gap-2">
                    <span class="font-bold text-slate-700 group-hover:text-emerald-700 transition-colors">
                      {{ item.nama_barang }}
                    </span>
                    <span class="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 font-medium">
                      {{ item.nama_kategori }}
                    </span>
                  </div>
                  <div class="font-mono font-extrabold text-slate-800 group-hover:text-emerald-600 transition-colors">
                    {{ Number(item.jumlah_stok).toLocaleString('id-ID') }} {{ item.satuan }}
                  </div>
                </div>

                <!-- Animated Progress Bar -->
                <div class="h-3.5 w-full bg-emerald-50/80 rounded-full overflow-hidden p-0.5 border border-emerald-100/60">
                  <div 
                    class="h-full rounded-full transition-all duration-700 ease-out"
                    :class="hoveredBar === item.id_barang 
                      ? 'bg-gradient-to-r from-emerald-600 to-teal-400 shadow-sm' 
                      : barColor(idx)"
                    :style="{ width: `${getBarWidth(item.jumlah_stok)}%` }"
                  ></div>
                </div>

                <!-- Hover Tooltip Detail -->
                <div 
                  v-if="hoveredBar === item.id_barang" 
                  class="mt-1 flex items-center justify-between text-[10px] text-emerald-700 bg-emerald-50/70 px-2.5 py-1 rounded-lg animate-fade-in-up"
                >
                  <span>Harga Beli: <b>Rp {{ Number(item.harga_beli || 0).toLocaleString('id-ID') }}/{{ item.satuan }}</b></span>
                  <span>Harga Jual: <b>Rp {{ Number(item.harga_jual || 0).toLocaleString('id-ID') }}/{{ item.satuan }}</b></span>
                </div>
              </div>
            </div>

            <div v-else class="py-12 text-center text-xs text-slate-400 bg-slate-50/70 rounded-2xl border border-dashed border-slate-200">
              <Boxes class="w-10 h-10 text-slate-300 mx-auto mb-2" />
              Belum ada data stok barang. Silakan tambahkan data barang terlebih dahulu.
            </div>
          </div>

          <!-- Quick Action Footer -->
          <div class="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span class="text-slate-500">Total muatan fisik di gudang:</span>
            <span class="font-mono font-black text-emerald-700 text-sm bg-emerald-50 px-3 py-1 rounded-xl border border-emerald-100">
              {{ Number(pemilikData.total_stok_kg || 0).toLocaleString('id-ID') }} kg
            </span>
          </div>
        </div>

        <!-- Grafik 2: Proporsi Stok & Estimasi Laba Kotor -->
        <div class="lg:col-span-5 flex flex-col gap-5">
          <!-- Card Estimasi Laba Kotor -->
          <div class="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-3xl p-6 text-white shadow-lg shadow-emerald-500/20 relative overflow-hidden">
            <div class="absolute -right-10 -bottom-10 w-36 h-36 bg-white/15 rounded-full blur-2xl pointer-events-none"></div>
            <div class="flex items-start justify-between relative z-10">
              <div>
                <span class="text-[11px] font-bold uppercase tracking-wider text-emerald-100">
                  Estimasi Keuntungan Kotor
                </span>
                <div class="text-2xl sm:text-3xl font-black mt-1.5 font-mono">
                  {{ formatRupiah(pemilikData.perkiraan_keuntungan) }}
                </div>
                <p class="text-[11px] text-emerald-50/90 mt-1">
                  Selisih Total Penjualan Pabrik dikurangi Total Pembelian
                </p>
              </div>
              <div class="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shrink-0">
                <TrendingUp class="w-6 h-6 text-white" />
              </div>
            </div>
            <div class="mt-4 pt-3 border-t border-white/20 flex items-center justify-between text-xs relative z-10">
              <span class="text-emerald-50">Lihat rincian per periode</span>
              <router-link to="/laporan" class="font-bold bg-white text-emerald-700 px-3 py-1 rounded-lg hover:bg-emerald-50 transition">
                Buka Laporan &rarr;
              </router-link>
            </div>
          </div>

          <!-- SVG Interactive Donut Chart Proporsi Kategori -->
          <div class="bg-white rounded-3xl border border-emerald-100 p-5 sm:p-6 shadow-sm flex-1 flex flex-col justify-between">
            <div class="flex items-center justify-between mb-3">
              <h3 class="font-extrabold text-slate-900 text-sm">Proporsi Stok per Kategori</h3>
              <span class="text-[11px] font-mono text-slate-400">
                {{ categoryDistribution.length }} Kategori
              </span>
            </div>

            <div v-if="categoryDistribution.length > 0" class="flex flex-col sm:flex-row items-center gap-5 my-auto">
              <!-- Donut SVG -->
              <div class="relative w-36 h-36 shrink-0">
                <svg viewBox="0 0 120 120" class="w-full h-full -rotate-90">
                  <circle 
                    cx="60" cy="60" r="44" 
                    fill="none" 
                    stroke="#f1f5f9" 
                    stroke-width="14" 
                  />
                  <circle 
                    v-for="(seg, i) in donutSegments" 
                    :key="seg.name"
                    cx="60" cy="60" r="44"
                    fill="none"
                    :stroke="seg.color"
                    :stroke-width="hoveredCat === seg.name ? 17 : 14"
                    :stroke-dasharray="`${seg.dashLength} ${circumference}`"
                    :stroke-dashoffset="-seg.dashOffset"
                    stroke-linecap="round"
                    class="transition-all duration-500 cursor-pointer"
                    @mouseenter="hoveredCat = seg.name"
                    @mouseleave="hoveredCat = null"
                  />
                </svg>
                <div class="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                  <span class="text-sm font-black text-slate-900 font-mono">
                    {{ Number(pemilikData.total_stok_kg || 0).toLocaleString('id-ID') }}
                  </span>
                  <span class="text-[10px] text-slate-400 font-semibold">Total Kg</span>
                </div>
              </div>

              <!-- Interactive Legend -->
              <div class="flex-1 w-full space-y-2 text-xs">
                <div 
                  v-for="seg in donutSegments" 
                  :key="seg.name"
                  @mouseenter="hoveredCat = seg.name"
                  @mouseleave="hoveredCat = null"
                  class="flex items-center justify-between p-1.5 rounded-lg transition cursor-pointer"
                  :class="hoveredCat === seg.name ? 'bg-emerald-50' : ''"
                >
                  <div class="flex items-center gap-2 min-w-0">
                    <span class="w-2.5 h-2.5 rounded-full shrink-0" :style="{ backgroundColor: seg.color }"></span>
                    <span class="font-semibold text-slate-700 truncate">{{ seg.name }}</span>
                  </div>
                  <span class="font-mono font-bold text-slate-800 ml-2 shrink-0">
                    {{ seg.percent }}%
                  </span>
                </div>
              </div>
            </div>

            <div v-else class="py-8 text-center text-xs text-slate-400">
              Belum ada proporsi stok untuk ditampilkan.
            </div>
          </div>
        </div>
      </div>

      <!-- Baris Aktivitas Transaksi Terbaru (2 Kolom) -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-5 animate-fade-in-up" style="animation-delay: 180ms;">
        <!-- Transaksi Pembelian Terbaru -->
        <div class="bg-white rounded-3xl border border-emerald-100 p-5 sm:p-6 shadow-sm">
          <div class="flex items-center justify-between mb-4">
            <div class="flex items-center gap-2.5">
              <div class="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Scale class="w-4 h-4" />
              </div>
              <div>
                <h4 class="font-extrabold text-slate-900 text-sm">Transaksi Pembelian Terbaru</h4>
                <p class="text-[11px] text-slate-400">Setoran barang masuk dari pemasok</p>
              </div>
            </div>
            <router-link to="/pembelian" class="text-xs text-emerald-700 font-bold hover:underline">
              Lihat Semua &rarr;
            </router-link>
          </div>

          <div class="divide-y divide-slate-100 text-xs">
            <div 
              v-for="beli in pemilikData.pembelian_terbaru" 
              :key="beli.id_pembelian"
              class="py-3 flex items-center justify-between hover:bg-emerald-50/40 px-2 rounded-xl transition-colors"
            >
              <div>
                <p class="font-bold text-slate-800">{{ beli.nama_pemasok }}</p>
                <p class="text-[11px] text-slate-400 font-mono mt-0.5">
                  {{ beli.nomor_transaksi }} &bull; {{ formatDate(beli.tanggal_transaksi) }}
                </p>
              </div>
              <div class="text-right">
                <p class="font-extrabold text-emerald-700 font-mono">{{ formatRupiah(beli.total_pembelian) }}</p>
                <span 
                  class="text-[10px] px-2 py-0.5 rounded-full font-semibold inline-block mt-0.5"
                  :class="beli.status_pembayaran === 'Lunas' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'"
                >
                  {{ beli.status_pembayaran }}
                </span>
              </div>
            </div>
            <div v-if="!pemilikData.pembelian_terbaru?.length" class="py-8 text-center text-slate-400">
              Belum ada aktivitas transaksi pembelian.
            </div>
          </div>
        </div>

        <!-- Transaksi Penjualan Terbaru -->
        <div class="bg-white rounded-3xl border border-emerald-100 p-5 sm:p-6 shadow-sm">
          <div class="flex items-center justify-between mb-4">
            <div class="flex items-center gap-2.5">
              <div class="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                <Truck class="w-4 h-4" />
              </div>
              <div>
                <h4 class="font-extrabold text-slate-900 text-sm">Transaksi Penjualan Terbaru</h4>
                <p class="text-[11px] text-slate-400">Pengiriman barang ke pabrik &amp; pembeli</p>
              </div>
            </div>
            <router-link to="/penjualan" class="text-xs text-sky-700 font-bold hover:underline">
              Lihat Semua &rarr;
            </router-link>
          </div>

          <div class="divide-y divide-slate-100 text-xs">
            <div 
              v-for="jual in pemilikData.penjualan_terbaru" 
              :key="jual.id_penjualan"
              class="py-3 flex items-center justify-between hover:bg-sky-50/40 px-2 rounded-xl transition-colors"
            >
              <div>
                <p class="font-bold text-slate-800">{{ jual.nama_pembeli }}</p>
                <p class="text-[11px] text-slate-400 font-mono mt-0.5">
                  {{ jual.nomor_transaksi }} &bull; {{ formatDate(jual.tanggal_transaksi) }}
                </p>
              </div>
              <div class="text-right">
                <p class="font-extrabold text-sky-700 font-mono">{{ formatRupiah(jual.total_penjualan) }}</p>
                <span 
                  class="text-[10px] px-2 py-0.5 rounded-full font-semibold inline-block mt-0.5"
                  :class="jual.status_pembayaran === 'Lunas' ? 'bg-sky-100 text-sky-700' : 'bg-amber-100 text-amber-700'"
                >
                  {{ jual.status_pembayaran }}
                </span>
              </div>
            </div>
            <div v-if="!pemilikData.penjualan_terbaru?.length" class="py-8 text-center text-slate-400">
              Belum ada aktivitas transaksi penjualan.
            </div>
          </div>
        </div>
      </div>

      <!-- Akses Cepat Menu Master -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 animate-fade-in-up" style="animation-delay: 240ms;">
        <router-link to="/pemasok" class="bg-white hover:bg-emerald-50/60 border border-emerald-100 rounded-2xl p-4 flex items-center gap-3 transition group">
          <div class="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Users class="w-4 h-4" />
          </div>
          <div class="text-xs">
            <span class="font-bold text-slate-800 block">Data Pemasok</span>
            <span class="text-[10px] text-slate-400">Kelola penyetor</span>
          </div>
        </router-link>

        <router-link to="/barang" class="bg-white hover:bg-emerald-50/60 border border-emerald-100 rounded-2xl p-4 flex items-center gap-3 transition group">
          <div class="w-9 h-9 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Package class="w-4 h-4" />
          </div>
          <div class="text-xs">
            <span class="font-bold text-slate-800 block">Data Barang</span>
            <span class="text-[10px] text-slate-400">Komoditas &amp; satuan</span>
          </div>
        </router-link>

        <router-link to="/harga" class="bg-white hover:bg-emerald-50/60 border border-emerald-100 rounded-2xl p-4 flex items-center gap-3 transition group">
          <div class="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Coins class="w-4 h-4" />
          </div>
          <div class="text-xs">
            <span class="font-bold text-slate-800 block">Kelola Harga</span>
            <span class="text-[10px] text-slate-400">Atur harga beli/jual</span>
          </div>
        </router-link>

        <router-link to="/laporan" class="bg-white hover:bg-emerald-50/60 border border-emerald-100 rounded-2xl p-4 flex items-center gap-3 transition group">
          <div class="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center group-hover:scale-110 transition-transform">
            <TrendingUp class="w-4 h-4" />
          </div>
          <div class="text-xs">
            <span class="font-bold text-slate-800 block">Laporan Usaha</span>
            <span class="text-[10px] text-slate-400">Rekap &amp; keuntungan</span>
          </div>
        </router-link>
      </div>
    </template>

    <!-- ========================================== -->
    <!-- TAMPILAN DASHBOARD PEMASOK (Akses Terbatas)-->
    <!-- ========================================== -->
    <template v-else-if="authStore.isPemasok">
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard 
          title="Total Uang Diterima" 
          :value="formatRupiah(pemasokData.total_nilai_transaksi)" 
          subtitle="Pendapatan dari setor barang"
          :icon="Receipt"
          color="emerald"
        />

        <StatCard 
          title="Total Barang Disetor" 
          :value="`${pemasokData.total_berat_kg || 0} kg`" 
          subtitle="Akumulasi berat timbangan"
          :icon="Scale"
          color="blue"
        />

        <StatCard 
          title="Jumlah Transaksi" 
          :value="pemasokData.total_transaksi || 0" 
          subtitle="Riwayat penimbangan"
          :icon="Receipt"
          color="teal"
        />
      </div>

      <div class="bg-white rounded-3xl border border-emerald-100 p-6 shadow-sm">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h3 class="font-extrabold text-slate-900 text-sm">Riwayat Setoran Timbang Terbaru</h3>
            <p class="text-xs text-slate-500">Data transaksi penimbangan barang milik Anda</p>
          </div>
          <router-link to="/riwayat-saya" class="text-xs text-emerald-700 font-bold hover:underline">
            Lihat Semua &rarr;
          </router-link>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead>
              <tr class="border-b border-slate-200 text-slate-400 font-semibold uppercase text-[10px]">
                <th class="pb-2.5">No. Transaksi</th>
                <th class="pb-2.5">Tanggal</th>
                <th class="pb-2.5">Total Pembayaran</th>
                <th class="pb-2.5">Status</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="t in pemasokData.transaksi_terbaru" :key="t.id_pembelian" class="hover:bg-emerald-50/40">
                <td class="py-3 font-mono font-bold text-emerald-700">{{ t.nomor_transaksi }}</td>
                <td class="py-3 text-slate-600">{{ formatDate(t.tanggal_transaksi) }}</td>
                <td class="py-3 font-bold text-slate-800 font-mono">{{ formatRupiah(t.total_pembelian) }}</td>
                <td class="py-3">
                  <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                    {{ t.status_pembayaran }}
                  </span>
                </td>
              </tr>
              <tr v-if="!pemasokData.transaksi_terbaru?.length">
                <td colspan="4" class="py-8 text-center text-slate-400">Belum ada riwayat transaksi.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { transaksiService } from '@/services/transaksiService';
import StatCard from '@/components/StatCard.vue';
import { 
  Scale, Truck, TrendingUp, Boxes, Receipt, Users, Building2, 
  Package, Coins, RefreshCw, AlertCircle 
} from 'lucide-vue-next';

const authStore = useAuthStore();
const pemilikData = ref({});
const pemasokData = ref({});
const loading = ref(false);
const offlineWarning = ref(false);

const hoveredBar = ref(null);
const hoveredCat = ref(null);

const todayFormatted = computed(() => {
  return new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
});

const formatRupiah = (val) => {
  return 'Rp ' + Number(val || 0).toLocaleString('id-ID');
};

const formatCompactRupiah = (val) => {
  const num = Number(val || 0);
  if (num >= 1_000_000_000) return `Rp ${(num / 1_000_000_000).toFixed(2)} M`;
  if (num >= 1_000_000) return `Rp ${(num / 1_000_000).toFixed(2)} Jt`;
  return 'Rp ' + num.toLocaleString('id-ID');
};

const formatDate = (dateStr) => {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
};

// Data bar stok gudang
const stokItems = computed(() => {
  return (pemilikData.value.stok_barang || []).slice(0, 6);
});

const maxStok = computed(() => {
  const max = Math.max(...stokItems.value.map(i => Number(i.jumlah_stok || 0)), 1);
  return max;
});

const getBarWidth = (qty) => {
  const val = Number(qty || 0);
  if (val <= 0) return 0;
  return Math.max(6, Math.round((val / maxStok.value) * 100));
};

const barColor = (idx) => {
  const colors = [
    'bg-gradient-to-r from-emerald-500 to-teal-400',
    'bg-gradient-to-r from-teal-500 to-cyan-400',
    'bg-gradient-to-r from-sky-500 to-blue-400',
    'bg-gradient-to-r from-amber-500 to-orange-400',
    'bg-gradient-to-r from-emerald-400 to-lime-400',
    'bg-gradient-to-r from-indigo-400 to-sky-400',
  ];
  return colors[idx % colors.length];
};

// Distribusi Kategori untuk SVG Donut Chart
const categoryDistribution = computed(() => {
  const items = pemilikData.value.stok_barang || [];
  const map = {};
  let total = 0;

  items.forEach(item => {
    const qty = Number(item.jumlah_stok || 0);
    if (qty > 0) {
      map[item.nama_kategori] = (map[item.nama_kategori] || 0) + qty;
      total += qty;
    }
  });

  if (total === 0) return [];

  return Object.entries(map).map(([name, qty]) => ({
    name,
    qty,
    percent: Math.round((qty / total) * 100)
  }));
});

const circumference = 2 * Math.PI * 44; // r = 44
const palette = ['#10b981', '#0ea5e9', '#f59e0b', '#14b8a6', '#8b5cf6', '#ec4899'];

const donutSegments = computed(() => {
  let offset = 0;
  return categoryDistribution.value.map((cat, idx) => {
    const length = (cat.percent / 100) * circumference;
    const seg = {
      ...cat,
      color: palette[idx % palette.length],
      dashLength: Math.max(0, length - 4),
      dashOffset: offset
    };
    offset += length;
    return seg;
  });
});

const fetchDashboard = async () => {
  loading.value = true;
  offlineWarning.value = false;
  try {
    if (authStore.isPemilik) {
      const res = await transaksiService.getPemilikDashboard();
      pemilikData.value = res.data.data || {};
    } else if (authStore.isPemasok) {
      const res = await transaksiService.getPemasokDashboard();
      pemasokData.value = res.data.data || {};
    }
  } catch (err) {
    offlineWarning.value = true;
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  fetchDashboard();
});
</script>
