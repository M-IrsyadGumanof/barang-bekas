<template>
  <div class="space-y-6 max-w-7xl mx-auto">
    <!-- ========================================== -->
    <!-- HEADER BANNER SAMBUTAN (Cerah & Modern)    -->
    <!-- ========================================== -->
    <div class="glass-panel rounded-3xl p-5 sm:p-7 relative overflow-hidden animate-fade-in-up">
      <div class="absolute -right-16 -top-16 w-52 h-52 bg-emerald-200/35 rounded-full blur-3xl pointer-events-none"></div>
      <div class="absolute right-24 -bottom-16 w-40 h-40 bg-teal-200/30 rounded-full blur-2xl pointer-events-none"></div>

      <div class="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div class="inline-flex items-center gap-2 text-[11px] font-bold text-emerald-700 bg-white/60 backdrop-blur-sm px-3 py-1 rounded-full border border-emerald-200/70 shadow-sm mb-2">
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
            class="p-2.5 rounded-xl bg-white/60 backdrop-blur-sm border border-emerald-500/20 text-emerald-700 hover:bg-emerald-50/80 transition shadow-sm cursor-pointer"
            title="Perbarui Data"
          >
            <RefreshCw class="w-4 h-4" :class="loading ? 'animate-spin' : ''" />
          </button>

          <router-link 
            to="/pembelian/buat" 
            class="glass-btn-primary btn-shimmer text-xs px-4 py-2.5 gap-1.5 hover:-translate-y-0.5 transition-all"
          >
            <Scale class="w-4 h-4" />
            <span>Catat Timbang Masuk</span>
          </router-link>

          <router-link 
            to="/penjualan/buat" 
            class="glass-btn-ghost text-xs px-4 py-2.5 gap-1.5 hover:-translate-y-0.5 transition-all"
          >
            <Truck class="w-4 h-4 text-emerald-600" />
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
      <!-- Ringkasan Status Stok -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-in-up" style="animation-delay: 40ms;">
        <StatCard
          title="Total Jenis Barang"
          :value="ringkasanStok.total_jenis_barang || 0"
          subtitle="Barang aktif terdaftar"
          badge="Master Barang"
          :icon="Package"
          color="teal"
        />

        <StatCard
          title="Peringatan Stok"
          :value="ringkasanStok.peringatan || 0"
          subtitle="Perlu dipantau segera"
          badge="Perlu Pantau"
          :icon="AlertTriangle"
          color="amber"
        />

        <StatCard
          title="Stok Kritis"
          :value="ringkasanStok.kritis || 0"
          subtitle="Butuh tindakan segera"
          badge="Prioritas"
          :icon="AlertOctagon"
          color="rose"
        />

        <StatCard
          title="Stok Aman"
          :value="ringkasanStok.stok_aman || 0"
          :subtitle="ringkasanStok.belum_diatur ? `${ringkasanStok.belum_diatur} barang belum diatur` : 'Dalam batas aman'"
          badge="Dalam Batas"
          :icon="CheckCircle2"
          color="emerald"
        />
      </div>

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
        <div class="lg:col-span-7 glass-surface rounded-3xl p-5 sm:p-6 flex flex-col justify-between">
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
                    <span class="glass-badge glass-badge-slate text-[10px] font-medium">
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

            <div v-else class="py-12 text-center text-xs text-slate-400 bg-white/40 rounded-2xl border border-dashed border-emerald-500/20">
              <Boxes class="w-10 h-10 text-slate-300 mx-auto mb-2" />
              Belum ada data stok barang. Silakan tambahkan data barang terlebih dahulu.
            </div>
          </div>

          <!-- Quick Action Footer -->
          <div class="mt-5 pt-4 border-t border-emerald-500/10 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span class="text-slate-500">Total muatan fisik di gudang:</span>
            <span class="glass-badge glass-badge-emerald font-mono font-black text-sm px-3 py-1">
              {{ Number(pemilikData.total_stok_kg || 0).toLocaleString('id-ID') }} kg
            </span>
          </div>
        </div>

        <!-- Grafik 2: Proporsi Stok & Estimasi Laba Kotor -->
        <div class="lg:col-span-5 flex flex-col gap-5">
          <!-- Card Estimasi Laba Kotor -->
          <div
            class="rounded-3xl p-6 text-white shadow-lg relative overflow-hidden transition-colors duration-300"
            :class="
              Number(pemilikData.perkiraan_keuntungan) < 0
                ? 'bg-gradient-to-br from-red-500 to-rose-600 shadow-red-500/20'
                : 'bg-gradient-to-br from-emerald-500 to-teal-600 shadow-emerald-500/20'
            "
          >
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
              <router-link to="/laporan" class="font-bold bg-white/90 text-emerald-700 px-3 py-1 rounded-lg hover:bg-white transition">
                Buka Laporan &rarr;
              </router-link>
            </div>
          </div>

          <!-- SVG Interactive Donut Chart Proporsi Kategori -->
          <div class="glass-surface rounded-3xl p-5 sm:p-6 flex-1 flex flex-col justify-between">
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
        <div class="glass-surface rounded-3xl p-5 sm:p-6">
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
        <div class="glass-surface rounded-3xl p-5 sm:p-6">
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
        <router-link to="/pemasok" class="glass-surface hover:bg-white/90 rounded-2xl p-4 flex items-center gap-3 transition group">
          <div class="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Users class="w-4 h-4" />
          </div>
          <div class="text-xs">
            <span class="font-bold text-slate-800 block">Data Pemasok</span>
            <span class="text-[10px] text-slate-400">Kelola penyetor</span>
          </div>
        </router-link>

        <router-link to="/barang" class="glass-surface hover:bg-white/90 rounded-2xl p-4 flex items-center gap-3 transition group">
          <div class="w-9 h-9 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Package class="w-4 h-4" />
          </div>
          <div class="text-xs">
            <span class="font-bold text-slate-800 block">Data Barang</span>
            <span class="text-[10px] text-slate-400">Komoditas &amp; satuan</span>
          </div>
        </router-link>

        <router-link to="/harga" class="glass-surface hover:bg-white/90 rounded-2xl p-4 flex items-center gap-3 transition group">
          <div class="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Coins class="w-4 h-4" />
          </div>
          <div class="text-xs">
            <span class="font-bold text-slate-800 block">Kelola Harga</span>
            <span class="text-[10px] text-slate-400">Atur harga beli/jual</span>
          </div>
        </router-link>

        <router-link to="/laporan" class="glass-surface hover:bg-white/90 rounded-2xl p-4 flex items-center gap-3 transition group">
          <div class="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center group-hover:scale-110 transition-transform">
            <TrendingUp class="w-4 h-4" />
          </div>
          <div class="text-xs">
            <span class="font-bold text-slate-800 block">Laporan Usaha</span>
            <span class="text-[10px] text-slate-400">Rekap &amp; keuntungan</span>
          </div>
        </router-link>
      </div>

      <!-- Panel Peringatan & Aktivitas Stok -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 animate-fade-in-up" style="animation-delay: 280ms;">
        <StockAlertPanel
          v-if="peringatanStok.length"
          class="lg:col-span-7"
          :alerts="peringatanStok"
          :loading="loading"
        />
        <StockActivityPanel
          :class="peringatanStok.length ? 'lg:col-span-5' : 'lg:col-span-12'"
          :activities="aktivitasStok"
          :loading="loading"
        />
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

      <!-- Ringkasan Transaksi -->
      <div class="glass-surface rounded-3xl p-6 animate-fade-in-up">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h3 class="font-extrabold text-slate-900 text-sm">Ringkasan Transaksi</h3>
            <p class="text-xs text-slate-500">Gambaran singkat keuangan dan status pembayaran setoran Anda</p>
          </div>
          <router-link to="/riwayat-saya" class="text-xs text-emerald-700 font-bold hover:underline shrink-0">
            Riwayat Lengkap &rarr;
          </router-link>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div class="rounded-2xl bg-white/55 border border-emerald-500/15 p-4">
            <div class="flex items-center gap-2 text-[11px] font-bold text-emerald-700 mb-2">
              <CalendarClock class="w-3.5 h-3.5" />
              <span>Transaksi Terakhir</span>
            </div>
            <template v-if="pemasokData.ringkasan?.transaksi_terakhir">
              <p class="font-mono font-bold text-slate-900 text-sm truncate">
                {{ pemasokData.ringkasan.transaksi_terakhir.nomor_transaksi }}
              </p>
              <div class="flex items-center justify-between gap-2 mt-1">
                <span class="text-[11px] text-slate-500">{{ formatDate(pemasokData.ringkasan.transaksi_terakhir.tanggal_transaksi) }}</span>
                <span class="font-mono font-bold text-emerald-800 text-xs">{{ formatRupiah(pemasokData.ringkasan.transaksi_terakhir.total_pembelian) }}</span>
              </div>
              <span class="inline-block mt-2 text-[10px]" :class="statusBadgeClass(pemasokData.ringkasan.transaksi_terakhir)">
                {{ pemasokData.ringkasan.transaksi_terakhir.status_transaksi === 'Dibatalkan' ? 'Dibatalkan' : pemasokData.ringkasan.transaksi_terakhir.status_pembayaran }}
              </span>
            </template>
            <p v-else class="text-xs text-slate-400">Belum ada transaksi.</p>
          </div>

          <div class="rounded-2xl bg-white/55 border border-emerald-500/15 p-4">
            <div class="flex items-center gap-2 text-[11px] font-bold text-teal-700 mb-2">
              <Wallet class="w-3.5 h-3.5" />
              <span>Rata-rata per Transaksi</span>
            </div>
            <p class="font-mono font-black text-slate-900 text-lg leading-tight">{{ formatRupiah(pemasokData.ringkasan?.rata_rata) }}</p>
            <p class="text-[11px] text-slate-500 mt-1">dari {{ pemasokData.total_transaksi || 0 }} transaksi selesai</p>
          </div>

          <div class="rounded-2xl bg-emerald-50/60 border border-emerald-500/20 p-4">
            <div class="flex items-center gap-2 text-[11px] font-bold text-emerald-700 mb-2">
              <CheckCircle2 class="w-3.5 h-3.5" />
              <span>Pembayaran Lunas</span>
            </div>
            <p class="font-black text-emerald-800 text-2xl leading-tight">{{ pemasokData.ringkasan?.total_lunas ?? 0 }}</p>
            <p class="text-[11px] text-emerald-700/80 mt-1">transaksi sudah dibayar penuh</p>
          </div>

          <div class="rounded-2xl bg-amber-50/60 border border-amber-500/20 p-4">
            <div class="flex items-center gap-2 text-[11px] font-bold text-amber-700 mb-2">
              <AlertTriangle class="w-3.5 h-3.5" />
              <span>Belum Lunas / Sebagian</span>
            </div>
            <p class="font-black text-amber-800 text-2xl leading-tight">
              {{ (pemasokData.ringkasan?.total_belum_lunas || 0) + (pemasokData.ringkasan?.total_sebagian || 0) }}
            </p>
            <p class="text-[11px] text-amber-700/80 mt-1">
              {{ pemasokData.ringkasan?.total_belum_lunas || 0 }} belum lunas &middot; {{ pemasokData.ringkasan?.total_sebagian || 0 }} sebagian
            </p>
            <p v-if="pemasokData.ringkasan?.total_dibatalkan" class="text-[10px] text-slate-500 mt-1">
              {{ pemasokData.ringkasan.total_dibatalkan }} transaksi dibatalkan
            </p>
          </div>
        </div>
      </div>

      <!-- Grafik Pendapatan & Statistik Jenis Barang -->
      <div class="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <!-- Grafik Pendapatan Bulanan -->
        <div class="glass-surface rounded-3xl p-6 lg:col-span-3 animate-fade-in-up">
          <div class="flex items-start justify-between gap-3 mb-5">
            <div>
              <h3 class="font-extrabold text-slate-900 text-sm">Grafik Pendapatan Bulanan</h3>
              <p class="text-xs text-slate-500">Total uang diterima 6 bulan terakhir</p>
            </div>
            <div class="text-right shrink-0">
              <p class="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">Total 6 Bulan</p>
              <p class="font-mono font-black text-emerald-800 text-sm">{{ formatRupiah(totalPendapatan6Bulan) }}</p>
            </div>
          </div>

          <div v-if="pendapatanBulanan.length" class="relative h-52 flex items-end gap-2 sm:gap-4 pt-8">
            <div class="absolute inset-x-0 top-8 bottom-0 flex flex-col justify-between pointer-events-none">
              <div class="border-t border-dashed border-emerald-500/15"></div>
              <div class="border-t border-dashed border-emerald-500/15"></div>
              <div class="border-t border-dashed border-emerald-500/15"></div>
              <div class="border-t border-emerald-500/20"></div>
            </div>
            <div
              v-for="m in pendapatanBulanan"
              :key="m.key"
              class="relative flex-1 h-full flex flex-col justify-end items-center group"
              @mouseenter="hoveredBar = m.key"
              @mouseleave="hoveredBar = null"
            >
              <div class="absolute -top-8 left-1/2 -translate-x-1/2 z-10 whitespace-nowrap rounded-lg bg-emerald-950 text-white text-[10px] font-mono font-bold px-2 py-1 shadow-lg transition-all duration-200 pointer-events-none" :class="hoveredBar === m.key ? 'opacity-100' : 'opacity-0'">
                {{ formatRupiah(m.total) }}
              </div>
              <div
                class="relative z-[1] w-full max-w-[46px] rounded-t-xl transition-all duration-500"
                :class="m.total > 0 ? 'bg-gradient-to-t from-emerald-600 via-emerald-500 to-teal-300 shadow-[0_-4px_16px_-4px_rgba(16,185,129,0.5)]' : 'bg-slate-200/80'"
                :style="{ height: barHeight(m.total) + '%' }"
              ></div>
            </div>
          </div>
          <div class="flex gap-2 sm:gap-4 mt-2 pl-0">
            <span
              v-for="m in pendapatanBulanan"
              :key="'label-' + m.key"
              class="flex-1 text-center text-[10px] font-bold uppercase tracking-wide transition-colors"
              :class="hoveredBar === m.key ? 'text-emerald-700' : 'text-slate-500'"
            >
              {{ m.label }}
            </span>
          </div>
          <p v-if="!totalPendapatan6Bulan" class="text-[11px] text-slate-400 mt-3 text-center">
            Belum ada pendapatan tercatat dalam 6 bulan terakhir.
          </p>
        </div>

        <!-- Statistik Jenis Barang -->
        <div class="glass-surface rounded-3xl p-6 lg:col-span-2 animate-fade-in-up">
          <div class="mb-4">
            <h3 class="font-extrabold text-slate-900 text-sm">Statistik Jenis Barang</h3>
            <p class="text-xs text-slate-500">Jenis barang yang paling banyak Anda setor</p>
          </div>

          <div v-if="statistikBarang.length" class="space-y-3.5">
            <div v-for="(b, idx) in statistikBarang" :key="b.id_barang" class="group">
              <div class="flex items-center justify-between gap-2 mb-1">
                <div class="flex items-center gap-2 min-w-0">
                  <span class="w-5 h-5 rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-black flex items-center justify-center shrink-0">
                    {{ idx + 1 }}
                  </span>
                  <div class="min-w-0">
                    <p class="text-xs font-bold text-slate-800 truncate">{{ b.nama_barang }}</p>
                    <p class="text-[10px] text-slate-400 truncate">{{ b.nama_kategori }} &middot; {{ b.total_transaksi }} transaksi</p>
                  </div>
                </div>
                <span class="font-mono font-bold text-emerald-800 text-xs shrink-0">
                  {{ Number(b.total_berat).toLocaleString('id-ID') }} {{ b.satuan }}
                </span>
              </div>
              <div class="h-2 rounded-full bg-emerald-100/70 overflow-hidden">
                <div
                  class="h-full rounded-full transition-all duration-700"
                  :class="barColor(idx)"
                  :style="{ width: barangBarWidth(b.total_berat) + '%' }"
                ></div>
              </div>
            </div>
          </div>
          <div v-else class="py-10 text-center text-xs text-slate-400">
            Belum ada data barang yang disetor.
          </div>
        </div>
      </div>

      <!-- Riwayat Terbaru & Notifikasi -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="glass-surface rounded-3xl p-6 lg:col-span-2">
          <div class="flex items-center justify-between mb-4">
            <div>
              <h3 class="font-extrabold text-slate-900 text-sm">Riwayat Setoran Timbang Terbaru</h3>
              <p class="text-xs text-slate-500">Data transaksi penimbangan barang milik Anda</p>
            </div>
            <router-link to="/riwayat-saya" class="text-xs text-emerald-700 font-bold hover:underline shrink-0">
              Lihat Semua &rarr;
            </router-link>
          </div>

          <div class="overflow-x-auto">
            <table class="glass-table text-left text-xs">
              <thead>
                <tr class="text-[10px] font-semibold">
                  <th class="pb-2.5">No. Transaksi</th>
                  <th class="pb-2.5">Tanggal</th>
                  <th class="pb-2.5">Total Pembayaran</th>
                  <th class="pb-2.5">Status</th>
                  <th class="pb-2.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="t in pemasokData.transaksi_terbaru" :key="t.id_pembelian" class="hover:bg-emerald-50/40">
                  <td class="py-3 font-mono font-bold text-emerald-700">{{ t.nomor_transaksi }}</td>
                  <td class="py-3 text-slate-600">{{ formatDate(t.tanggal_transaksi) }}</td>
                  <td class="py-3 font-bold text-slate-800 font-mono">{{ formatRupiah(t.total_pembelian) }}</td>
                  <td class="py-3">
                    <span class="text-[10px]" :class="statusBadgeClass(t)">
                      {{ t.status_transaksi === 'Dibatalkan' ? 'Dibatalkan' : t.status_pembayaran }}
                    </span>
                  </td>
                  <td class="py-3 text-right">
                    <button
                      @click="openDetail(t.id_pembelian)"
                      class="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:text-emerald-900 bg-white/60 border border-emerald-500/20 rounded-lg px-2.5 py-1.5 transition hover:bg-emerald-50 cursor-pointer"
                    >
                      <FileText class="w-3.5 h-3.5" />
                      <span>Detail</span>
                    </button>
                  </td>
                </tr>
                <tr v-if="!pemasokData.transaksi_terbaru?.length">
                  <td colspan="5" class="py-8 text-center text-slate-400">Belum ada riwayat transaksi.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Informasi dan Notifikasi -->
        <div class="glass-surface rounded-3xl p-6">
          <div class="flex items-center gap-2 mb-4">
            <span class="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-500/20 flex items-center justify-center text-emerald-700 shrink-0">
              <Bell class="w-4 h-4" />
            </span>
            <div>
              <h3 class="font-extrabold text-slate-900 text-sm">Informasi &amp; Notifikasi</h3>
              <p class="text-xs text-slate-500">Pemberitahuan dari transaksi Anda</p>
            </div>
          </div>

          <div v-if="notifikasi.length" class="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
            <button
              v-for="(n, idx) in notifikasi"
              :key="n.tipe + '-' + n.nomor_transaksi + '-' + idx"
              @click="openDetail(n.id_pembelian)"
              class="w-full text-left rounded-2xl border p-3 transition hover:-translate-y-0.5 hover:shadow-sm cursor-pointer"
              :class="notifClass(n.tipe)"
            >
              <div class="flex items-start gap-2.5">
                <component :is="notifIcon[n.tipe] || Info" class="w-4 h-4 mt-0.5 shrink-0" />
                <div class="min-w-0 flex-1">
                  <p class="text-xs font-bold leading-snug">{{ n.judul }}</p>
                  <p class="text-[11px] opacity-80 mt-0.5 leading-snug">{{ n.pesan }}</p>
                  <p class="text-[10px] opacity-60 mt-1">{{ formatDate(n.tanggal) }}</p>
                </div>
              </div>
            </button>
          </div>
          <div v-else class="py-10 text-center">
            <Bell class="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p class="text-xs text-slate-400">Belum ada notifikasi untuk Anda.</p>
          </div>
        </div>
      </div>

      <!-- Modal Detail Transaksi -->
      <Modal :is-open="detailOpen" title="Detail Transaksi" size="lg" @close="closeDetail">
        <div v-if="detailLoading" class="py-12 flex flex-col items-center justify-center gap-2 text-slate-500">
          <Loader2 class="w-6 h-6 animate-spin text-emerald-600" />
          <span class="text-xs">Memuat detail transaksi...</span>
        </div>

        <div v-else-if="detailError" class="py-8 text-center">
          <AlertTriangle class="w-8 h-8 text-rose-500 mx-auto mb-2" />
          <p class="text-xs text-rose-700 font-semibold">{{ detailError }}</p>
        </div>

        <div v-else-if="selectedTransaksi" class="space-y-4 text-xs text-slate-700">
          <div class="flex flex-wrap items-start justify-between gap-3 border-b border-emerald-500/15 pb-3">
            <div>
              <p class="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">Nomor Transaksi</p>
              <p class="font-mono font-black text-emerald-800 text-sm">{{ selectedTransaksi.nomor_transaksi }}</p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-[10px]" :class="statusBadgeClass(selectedTransaksi)">
                {{ selectedTransaksi.status_transaksi === 'Dibatalkan' ? 'Dibatalkan' : selectedTransaksi.status_pembayaran }}
              </span>
              <span class="glass-badge glass-badge-emerald text-[10px]">{{ selectedTransaksi.status_transaksi }}</span>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-slate-600">
            <p><span class="text-slate-400">Pemasok:</span> <b class="text-slate-800">{{ selectedTransaksi.nama_pemasok }}</b></p>
            <p><span class="text-slate-400">Waktu Timbang:</span> <span class="text-slate-800">{{ formatDateTime(selectedTransaksi.tanggal_transaksi) }}</span></p>
            <p><span class="text-slate-400">Kode Pemasok:</span> <span class="font-mono text-slate-800">{{ selectedTransaksi.kode_pemasok }}</span></p>
            <p><span class="text-slate-400">Dicatat oleh:</span> <span class="text-slate-800">{{ selectedTransaksi.nama_pencatat }}</span></p>
          </div>

          <div class="border border-emerald-500/15 rounded-xl overflow-hidden">
            <div class="overflow-x-auto">
              <table class="glass-table text-xs w-full">
                <thead class="text-[11px]">
                  <tr>
                    <th class="p-2 text-left">Barang</th>
                    <th class="p-2 text-right">Berat</th>
                    <th class="p-2 text-right">Harga Satuan</th>
                    <th class="p-2 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="it in selectedTransaksi.items || []" :key="it.id_detail_pembelian">
                    <td class="p-2">
                      <span class="font-semibold text-slate-800">{{ it.nama_barang }}</span>
                      <span class="block text-[10px] text-slate-400">{{ it.nama_kategori }}</span>
                    </td>
                    <td class="p-2 text-right font-mono whitespace-nowrap">{{ Number(it.jumlah_berat).toLocaleString('id-ID') }} {{ it.satuan }}</td>
                    <td class="p-2 text-right font-mono whitespace-nowrap">{{ formatRupiah(it.harga_beli_satuan) }}</td>
                    <td class="p-2 text-right font-mono font-bold whitespace-nowrap">{{ formatRupiah(it.subtotal) }}</td>
                  </tr>
                  <tr v-if="!selectedTransaksi.items?.length">
                    <td colspan="4" class="p-4 text-center text-slate-400">Tidak ada rincian barang.</td>
                  </tr>
                </tbody>
                <tfoot>
                  <tr class="bg-emerald-50/70 text-emerald-900 font-bold border-t border-emerald-500/15">
                    <td colspan="3" class="p-2 text-right">TOTAL DITERIMA</td>
                    <td class="p-2 text-right font-mono text-sm whitespace-nowrap">{{ formatRupiah(selectedTransaksi.total_pembelian) }}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
            <div v-if="selectedTransaksi.pembayaran?.length" class="space-y-1.5">
              <p class="text-[11px] font-bold text-slate-800">Riwayat Pembayaran</p>
              <div v-for="p in selectedTransaksi.pembayaran" :key="p.id_pembayaran" class="rounded-xl bg-white/55 border border-emerald-500/15 p-2.5 text-[11px]">
                <div class="flex items-center justify-between gap-2">
                  <span class="font-bold text-slate-800">{{ p.metode_pembayaran }}</span>
                  <span class="font-mono font-bold text-emerald-800">{{ formatRupiah(p.jumlah_dibayar) }}</span>
                </div>
                <p class="text-[10px] text-slate-500 mt-0.5">{{ formatDateTime(p.tanggal_bayar) }}</p>
                <p v-if="p.keterangan" class="text-[10px] text-slate-500">{{ p.keterangan }}</p>
              </div>
            </div>
            <div v-else class="rounded-xl bg-white/55 border border-emerald-500/15 p-3 text-[11px] text-slate-500">
              Belum ada catatan pembayaran. Status: <b class="text-slate-800">{{ selectedTransaksi.status_pembayaran }}</b>
            </div>

            <div v-if="selectedTransaksi.qr_code" class="text-center sm:text-right">
              <img :src="selectedTransaksi.qr_code" alt="QR Nota" class="w-28 h-28 inline-block border border-emerald-500/15 rounded-xl p-1.5 bg-white/80" />
              <span class="block text-[10px] text-slate-400 font-mono mt-1">Kode QR Validasi Keaslian Transaksi</span>
            </div>
          </div>
        </div>
      </Modal>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useStockAlertStore } from '@/stores/stockAlert';
import { transaksiService } from '@/services/transaksiService';
import StatCard from '@/components/StatCard.vue';
import Modal from '@/components/Modal.vue';
import StockAlertPanel from '@/components/StockAlertPanel.vue';
import StockActivityPanel from '@/components/StockActivityPanel.vue';
import { 
  Scale, Truck, TrendingUp, Boxes, Receipt, Users, Building2, 
  Package, Coins, RefreshCw, AlertCircle, Bell, FileText, Info,
  CheckCircle2, AlertTriangle, AlertOctagon, CalendarClock, Wallet, Loader2
} from 'lucide-vue-next';

const authStore = useAuthStore();
const stockAlertStore = useStockAlertStore();
const pemilikData = ref({});
const pemasokData = ref({});
const loading = ref(false);
const offlineWarning = ref(false);

const hoveredBar = ref(null);
const hoveredCat = ref(null);

const detailOpen = ref(false);
const detailLoading = ref(false);
const detailError = ref('');
const selectedTransaksi = ref(null);

const notifIcon = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle
};

const notifClass = (tipe) => {
  if (tipe === 'success') return 'bg-emerald-50/70 border-emerald-500/25 text-emerald-800';
  if (tipe === 'warning') return 'bg-amber-50/70 border-amber-500/25 text-amber-800';
  return 'bg-sky-50/70 border-sky-500/25 text-sky-800';
};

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

const formatDateTime = (dateStr) => {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// Data ringkasan stok pemilik
const ringkasanStok = computed(() => pemilikData.value.ringkasan_stok || {});
const peringatanStok = computed(() => pemilikData.value.peringatan_stok || []);
const aktivitasStok = computed(() => pemilikData.value.aktivitas_stok_terbaru || []);

// Data dashboard pemasok
const pendapatanBulanan = computed(() => pemasokData.value.pendapatan_bulanan || []);
const statistikBarang = computed(() => pemasokData.value.statistik_barang || []);
const notifikasi = computed(() => pemasokData.value.notifikasi || []);

const totalPendapatan6Bulan = computed(() => {
  return pendapatanBulanan.value.reduce((sum, m) => sum + (Number(m.total) || 0), 0);
});

const maxPendapatan = computed(() => {
  return Math.max(...pendapatanBulanan.value.map(m => Number(m.total) || 0), 1);
});

const barHeight = (val) => {
  const num = Number(val || 0);
  if (num <= 0) return 2;
  return Math.max(6, Math.round((num / maxPendapatan.value) * 100));
};

const maxBeratBarang = computed(() => {
  return Math.max(...statistikBarang.value.map(b => Number(b.total_berat) || 0), 1);
});

const barangBarWidth = (val) => {
  const num = Number(val || 0);
  if (num <= 0) return 0;
  return Math.max(6, Math.round((num / maxBeratBarang.value) * 100));
};

const statusBadgeClass = (t) => {
  if (t?.status_transaksi === 'Dibatalkan') return 'glass-badge glass-badge-slate';
  switch (t?.status_pembayaran) {
    case 'Lunas': return 'glass-badge glass-badge-emerald';
    case 'Sebagian': return 'glass-badge glass-badge-amber';
    case 'Belum Lunas': return 'glass-badge glass-badge-rose';
    default: return 'glass-badge glass-badge-slate';
  }
};

const openDetail = async (id) => {
  if (!id) return;
  detailOpen.value = true;
  detailLoading.value = true;
  detailError.value = '';
  selectedTransaksi.value = null;
  try {
    const res = await transaksiService.getPembelianById(id);
    selectedTransaksi.value = res.data.data;
  } catch (err) {
    detailError.value = err.response?.data?.message || 'Gagal memuat detail transaksi.';
  } finally {
    detailLoading.value = false;
  }
};

const closeDetail = () => {
  detailOpen.value = false;
  detailLoading.value = false;
  detailError.value = '';
  selectedTransaksi.value = null;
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
      const [res] = await Promise.all([
        transaksiService.getPemilikDashboard(),
        stockAlertStore.fetchRingkasan({ force: true })
      ]);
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
