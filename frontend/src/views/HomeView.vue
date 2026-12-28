<template>
  <div class="min-h-screen bg-gradient-to-b from-emerald-50/40 via-white/30 to-teal-50/40 text-slate-800 flex flex-col scroll-smooth">
    <!-- ========================================== -->
    <!-- NAVBAR PUBLIK (Cerah & Sticky Glass)       -->
    <!-- ========================================== -->
    <header class="sticky top-0 z-40 bg-white/55 backdrop-blur-xl backdrop-saturate-150 border-b border-white/70 shadow-[0_4px_24px_rgba(6,78,59,0.05)] transition-all duration-300">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <!-- Brand -->
        <a href="#beranda" class="flex items-center gap-2.5 group">
          <div class="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-white flex items-center justify-center shadow-md shadow-emerald-500/25 group-hover:scale-105 group-hover:rotate-6 transition-all duration-300">
            <Recycle class="w-5 h-5" />
          </div>
          <div>
            <span class="font-extrabold text-slate-800 text-sm sm:text-base tracking-tight block leading-none">
              K.A.G PENGEPUL
            </span>
            <span class="text-[10px] text-emerald-600 font-semibold tracking-wide">
              Gudang Barang Bekas
            </span>
          </div>
        </a>

        <!-- Desktop Navigation -->
        <nav class="hidden md:flex items-center gap-1 text-xs font-semibold text-slate-600">
          <a href="#beranda" class="px-3 py-2 rounded-lg hover:text-emerald-700 hover:bg-emerald-50 transition-colors">Beranda</a>
          <a href="#tentang" class="px-3 py-2 rounded-lg hover:text-emerald-700 hover:bg-emerald-50 transition-colors">Tentang Web</a>
          <a href="#katalog" class="px-3 py-2 rounded-lg hover:text-emerald-700 hover:bg-emerald-50 transition-colors">Katalog Harga</a>
          <a href="#kontak" class="px-3 py-2 rounded-lg hover:text-emerald-700 hover:bg-emerald-50 transition-colors">Kontak</a>
        </nav>

        <!-- Action Buttons -->
        <div class="flex items-center gap-2">
          <router-link 
            to="/verifikasi" 
            class="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/70 px-3 py-2 rounded-xl transition-colors"
          >
            <QrCode class="w-3.5 h-3.5 text-emerald-600" />
            <span>Cek Nota QR</span>
          </router-link>

          <router-link 
            v-if="!authStore.isAuthenticated"
            to="/login" 
            class="btn-shimmer inline-flex items-center gap-1.5 text-xs font-bold bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white px-4 py-2 rounded-xl shadow-md shadow-emerald-500/25 transition-all active:scale-95"
          >
            <LogIn class="w-3.5 h-3.5" />
            <span>Masuk Sistem</span>
          </router-link>
          <router-link 
            v-else
            to="/dashboard" 
            class="btn-shimmer inline-flex items-center gap-1.5 text-xs font-bold bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-700 hover:to-teal-600 text-white px-4 py-2 rounded-xl shadow-md shadow-emerald-500/25 transition-all active:scale-95"
          >
            <LayoutDashboard class="w-3.5 h-3.5" />
            <span>Dashboard</span>
          </router-link>

          <!-- Mobile Menu Button -->
          <button 
            @click="mobileMenuOpen = !mobileMenuOpen" 
            class="md:hidden p-2 rounded-lg text-slate-600 hover:bg-emerald-50 transition"
            aria-label="Toggle Menu"
          >
            <X v-if="mobileMenuOpen" class="w-5 h-5" />
            <Menu v-else class="w-5 h-5" />
          </button>
        </div>
      </div>

      <!-- Mobile Dropdown Menu -->
      <transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0 -translate-y-2"
        enter-to-class="opacity-100 translate-y-0"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100 translate-y-0"
        leave-to-class="opacity-0 -translate-y-2"
      >
        <div v-if="mobileMenuOpen" class="md:hidden bg-white/85 backdrop-blur-xl border-b border-emerald-500/15 px-4 py-3 space-y-1 text-xs font-semibold text-slate-700">
          <a @click="mobileMenuOpen = false" href="#beranda" class="block px-3 py-2 rounded-lg hover:bg-emerald-50 hover:text-emerald-700">Beranda</a>
          <a @click="mobileMenuOpen = false" href="#tentang" class="block px-3 py-2 rounded-lg hover:bg-emerald-50 hover:text-emerald-700">Tentang Web</a>
          <a @click="mobileMenuOpen = false" href="#katalog" class="block px-3 py-2 rounded-lg hover:bg-emerald-50 hover:text-emerald-700">Katalog Harga</a>
          <a @click="mobileMenuOpen = false" href="#kontak" class="block px-3 py-2 rounded-lg hover:bg-emerald-50 hover:text-emerald-700">Kontak</a>
          <router-link @click="mobileMenuOpen = false" to="/verifikasi" class="block px-3 py-2 rounded-lg text-emerald-700 bg-emerald-50">
            Cek Nota QR Code
          </router-link>
        </div>
      </transition>
    </header>

    <!-- ========================================== -->
    <!-- 3D HERO SECTION (Cerah, Tanpa Harga Dummy) -->
    <!-- ========================================== -->
    <section 
      id="beranda" 
      class="relative bg-gradient-to-br from-white via-emerald-50/70 to-teal-50/80 overflow-hidden pt-12 pb-16 sm:pt-16 sm:pb-24 border-b border-emerald-100/80"
    >
      <!-- Cerah Pastel Ambient Orbs (GPU-Accelerated) -->
      <div class="absolute -top-28 -left-28 w-[460px] h-[460px] bg-emerald-200/45 rounded-full blur-[100px] pointer-events-none animate-float-slow"></div>
      <div class="absolute -bottom-32 -right-20 w-[480px] h-[480px] bg-teal-200/45 rounded-full blur-[100px] pointer-events-none animate-float-reverse"></div>
      <div class="absolute top-1/4 right-1/3 w-[320px] h-[320px] bg-amber-100/60 rounded-full blur-[90px] pointer-events-none"></div>
      <div class="absolute inset-0 opacity-30 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none"></div>

      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <!-- Left Hero Copy -->
          <div class="lg:col-span-6 space-y-6 animate-fade-in-up">
            <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-white/70 backdrop-blur-md text-emerald-700 border border-emerald-200/70 shadow-sm">
              <span class="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
              <span>Portal Publik Interaktif &bull; Tanpa Login</span>
            </div>

            <h1 class="text-3xl sm:text-5xl font-black tracking-tight leading-[1.15] text-slate-900">
              Digitalisasi Pengelolaan Usaha 
              <span class="bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-500 bg-clip-text text-transparent">
                Barang Bekas K.A.G
              </span>
            </h1>

            <p class="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
              Platform terpadu untuk mencatat transaksi penimbangan barang bekas, memantau stok gudang secara real-time, memverifikasi nota melalui QR Code, dan menyusun laporan usaha secara akurat.
            </p>

            <div class="flex flex-wrap items-center gap-3 pt-1">
              <a 
                href="#tentang" 
                class="btn-shimmer bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-xs sm:text-sm px-6 py-3.5 rounded-2xl shadow-lg shadow-emerald-500/25 transition-all hover:-translate-y-0.5 flex items-center gap-2"
              >
                <Info class="w-4 h-4" />
                <span>Tentang Web Ini</span>
              </a>
              <router-link 
                to="/verifikasi" 
                class="glass-btn-ghost font-bold text-xs sm:text-sm px-5 py-3.5 rounded-2xl transition-all hover:-translate-y-0.5 gap-2"
              >
                <QrCode class="w-4 h-4 text-emerald-600" />
                <span>Cek Nota QR Code</span>
              </router-link>
            </div>

            <!-- Mini Stats Row -->
            <div class="grid grid-cols-3 gap-3 pt-4 border-t border-emerald-200/60 max-w-lg">
              <div>
                <div class="text-2xl font-black text-emerald-600 font-mono">2 Peran</div>
                <div class="text-[11px] font-semibold text-slate-500">Pemilik &amp; Pemasok</div>
              </div>
              <div>
                <div class="text-2xl font-black text-teal-600 font-mono">QR Nota</div>
                <div class="text-[11px] font-semibold text-slate-500">Verifikasi Transaksi</div>
              </div>
              <div>
                <div class="text-2xl font-black text-amber-500 font-mono">100%</div>
                <div class="text-[11px] font-semibold text-slate-500">Transparansi Data</div>
              </div>
            </div>
          </div>

          <!-- Right Hero: Logo Timbangan 3D Interaktif -->
          <div class="lg:col-span-6 flex items-center justify-center py-6">
            <div class="w-full flex items-center justify-center">
              <div ref="logoStageRef" class="logo-stage cube-stage relative select-none touch-none"
                :class="isDraggingLogo ? 'cursor-grabbing' : 'cursor-grab'"
                @pointerdown="startLogoDrag"
                @pointermove="onLogoDragMove"
                @pointerup="endLogoDrag"
                @pointercancel="endLogoDrag"
                aria-label="Kubus timbangan 3D, seret untuk memutar"
              >
                <div class="animate-float-slow w-full h-full flex items-center justify-center">
                  <div class="logo-body cube" :style="logoTransformStyle">
                    <div class="cube-face cube-front"><Scale class="cube-icon" /></div>
                    <div class="cube-face cube-back"><Scale class="cube-icon" /></div>
                    <div class="cube-face cube-right"><Scale class="cube-icon" /></div>
                    <div class="cube-face cube-left"><Scale class="cube-icon" /></div>
                    <div class="cube-face cube-top"><Scale class="cube-icon" /></div>
                    <div class="cube-face cube-bottom"><Scale class="cube-icon" /></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>

    <!-- ========================================== -->
    <!-- TENTANG WEB & ALUR SISTEM (Interaktif Tab) -->
    <!-- ========================================== -->
    <section id="tentang" class="py-14 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
      <div class="text-center max-w-2xl mx-auto mb-10">
        <span class="text-xs font-bold uppercase tracking-widest text-emerald-600">Tentang Web</span>
        <h2 class="text-2xl sm:text-3xl font-black text-slate-900 mt-1.5">
          Mengenal Sistem Pengelolaan K.A.G
        </h2>
        <p class="text-xs sm:text-sm text-slate-500 mt-2">
          Menggantikan pencatatan buku manual menjadi sistem informasi berbasis web yang cerah, cepat, akurat, dan transparan bagi semua pihak.
        </p>
      </div>

      <!-- Interactive Pill Tab Switcher -->
      <div class="flex justify-center mb-8">
        <div class="inline-flex flex-wrap justify-center gap-1.5 p-1.5 bg-white/50 backdrop-blur-md rounded-2xl border border-white/80">
          <button 
            @click="activeAboutTab = 'profil'"
            class="px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-1.5 cursor-pointer"
            :class="activeAboutTab === 'profil' ? 'bg-white/90 text-emerald-700 shadow-sm' : 'text-slate-600 hover:text-emerald-700'"
          >
            <Info class="w-3.5 h-3.5" />
            Tentang Platform
          </button>
          <button 
            @click="activeAboutTab = 'alur'"
            class="px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-1.5 cursor-pointer"
            :class="activeAboutTab === 'alur' ? 'bg-white/90 text-emerald-700 shadow-sm' : 'text-slate-600 hover:text-emerald-700'"
          >
            <GitMerge class="w-3.5 h-3.5" />
            Alur Setor Barang
          </button>
          <button 
            @click="activeAboutTab = 'keunggulan'"
            class="px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-1.5 cursor-pointer"
            :class="activeAboutTab === 'keunggulan' ? 'bg-white/90 text-emerald-700 shadow-sm' : 'text-slate-600 hover:text-emerald-700'"
          >
            <Sparkles class="w-3.5 h-3.5" />
            Keunggulan &amp; Peran
          </button>
        </div>
      </div>

      <!-- Tab Content with Smooth Transition -->
      <transition
        mode="out-in"
        enter-active-class="transition duration-250 ease-out"
        enter-from-class="opacity-0 translate-y-3"
        enter-to-class="opacity-100 translate-y-0"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100 translate-y-0"
        leave-to-class="opacity-0 -translate-y-2"
      >
        <!-- Tab 1: Tentang Platform -->
        <div v-if="activeAboutTab === 'profil'" key="profil" class="glass-surface rounded-3xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div class="lg:col-span-7 space-y-4">
            <div class="inline-flex items-center gap-2 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200/60">
              <Building2 class="w-3.5 h-3.5" />
              Mitra Lapangan: K.A.G (Gudang Barang Bekas)
            </div>
            <h3 class="text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug">
              Solusi Digitalisasi Pencatatan Transaksi, Stok Gudang, dan Laporan Usaha
            </h3>
            <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Sebelumnya, usaha pengepul barang bekas menghadapi kendala keterbukaan informasi harga bagi pemasok serta pencatatan timbangan dan keuangan yang masih dilakukan secara manual di buku tulis, yang rawan hilang, rusak, dan sulit direkap.
            </p>
            <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Website ini hadir menjembatani <strong>Pemilik/Pengepul</strong> dan <strong>Pemasok</strong> dalam satu sistem terpusat. Setiap transaksi timbang tercatat rapi lengkap dengan bukti QR Code yang dapat diverifikasi secara mandiri.
            </p>
          </div>

          <div class="lg:col-span-5 grid grid-cols-1 gap-3">
            <div class="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100 flex items-start gap-3 hover:bg-white/70 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
              <div class="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <Scale class="w-4 h-4" />
              </div>
              <div>
                <h4 class="font-bold text-slate-800 text-xs sm:text-sm">Perhitungan Otomatis</h4>
                <p class="text-xs text-slate-500 mt-0.5">Berat timbangan dikalikan harga master aktif secara otomatis tanpa salah hitung.</p>
              </div>
            </div>
            <div class="p-4 rounded-2xl bg-teal-50/50 border border-teal-100 flex items-start gap-3 hover:bg-white/70 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
              <div class="w-9 h-9 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center shrink-0">
                <Boxes class="w-4 h-4" />
              </div>
              <div>
                <h4 class="font-bold text-slate-800 text-xs sm:text-sm">Kontrol Stok Gudang Akurat</h4>
                <p class="text-xs text-slate-500 mt-0.5">Stok bertambah otomatis saat pembelian dan berkurang saat pengiriman ke pabrik.</p>
              </div>
            </div>
            <div class="p-4 rounded-2xl bg-sky-50/50 border border-sky-100 flex items-start gap-3 hover:bg-white/70 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
              <div class="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center shrink-0">
                <TrendingUp class="w-4 h-4" />
              </div>
              <div>
                <h4 class="font-bold text-slate-800 text-xs sm:text-sm">Estimasi Laba Kotor</h4>
                <p class="text-xs text-slate-500 mt-0.5">Rekap harian/bulanan memantau selisih penjualan pabrik dan pembelian pemasok.</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Tab 2: Alur Setor Barang (4-Step 3D Cards) -->
        <div v-else-if="activeAboutTab === 'alur'" key="alur" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div 
            v-for="(step, idx) in flowSteps" 
            :key="idx"
            class="card-3d glass-surface rounded-2xl p-5 hover:bg-white/75 hover:shadow-xl hover:shadow-emerald-500/10 hover:-translate-y-1.5 transition-all duration-300 relative overflow-hidden group"
          >
            <div class="flex items-center justify-between mb-4">
              <div class="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:bg-gradient-to-tr group-hover:from-emerald-500 group-hover:to-teal-400 group-hover:text-white transition-all duration-300">
                <component :is="step.icon" class="w-5 h-5" />
              </div>
              <span class="text-2xl font-black text-emerald-100 group-hover:text-emerald-200 transition-colors font-mono">
                0{{ idx + 1 }}
              </span>
            </div>
            <h4 class="font-bold text-slate-900 text-sm">{{ step.title }}</h4>
            <p class="text-xs text-slate-500 mt-1.5 leading-relaxed">{{ step.desc }}</p>
          </div>
        </div>

        <!-- Tab 3: Keunggulan & Hak Akses Dua Peran -->
        <div v-else key="keunggulan" class="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div class="glass-surface rounded-2xl p-6 hover:bg-white/75 hover:shadow-lg transition-all">
            <div class="flex items-center gap-3 mb-4">
              <div class="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <ShieldCheck class="w-5 h-5" />
              </div>
              <div>
                <h4 class="font-bold text-slate-900 text-sm">Peran Pemilik / Pengepul</h4>
                <span class="text-[11px] text-emerald-700 font-semibold">Akses Manajemen Penuh</span>
              </div>
            </div>
            <ul class="space-y-2 text-xs text-slate-600">
              <li class="flex items-center gap-2"><CheckCircle2 class="w-4 h-4 text-emerald-500 shrink-0" /> Kelola data master pemasok, pembeli/pabrik, barang &amp; kategori.</li>
              <li class="flex items-center gap-2"><CheckCircle2 class="w-4 h-4 text-emerald-500 shrink-0" /> Perbarui harga beli &amp; jual kapan saja tanpa merusak histori lama.</li>
              <li class="flex items-center gap-2"><CheckCircle2 class="w-4 h-4 text-emerald-500 shrink-0" /> Catat penimbangan masuk multi-item dan cetak bukti QR Code.</li>
              <li class="flex items-center gap-2"><CheckCircle2 class="w-4 h-4 text-emerald-500 shrink-0" /> Pantau stok gudang real-time dan laporan keuntungan usaha.</li>
            </ul>
          </div>

          <div class="glass-surface rounded-2xl p-6 hover:bg-white/75 hover:shadow-lg transition-all">
            <div class="flex items-center gap-3 mb-4">
              <div class="w-10 h-10 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center">
                <Users class="w-5 h-5" />
              </div>
              <div>
                <h4 class="font-bold text-slate-900 text-sm">Peran Pemasok / Mitra Setor</h4>
                <span class="text-[11px] text-teal-700 font-semibold">Akses Transparansi Pribadi</span>
              </div>
            </div>
            <ul class="space-y-2 text-xs text-slate-600">
              <li class="flex items-center gap-2"><CheckCircle2 class="w-4 h-4 text-teal-500 shrink-0" /> Lihat harga beli terkini di halaman publik sebelum berangkat ke lapak.</li>
              <li class="flex items-center gap-2"><CheckCircle2 class="w-4 h-4 text-teal-500 shrink-0" /> Dashboard pribadi: pantau total berat barang &amp; pendapatan diterima.</li>
              <li class="flex items-center gap-2"><CheckCircle2 class="w-4 h-4 text-teal-500 shrink-0" /> Riwayat transaksi terisolasi aman (hanya melihat data milik sendiri).</li>
              <li class="flex items-center gap-2"><CheckCircle2 class="w-4 h-4 text-teal-500 shrink-0" /> Verifikasi keaslian nota penimbangan melalui pemindaian QR Code.</li>
            </ul>
          </div>
        </div>
      </transition>
    </section>

    <!-- ========================================== -->
    <!-- KATALOG HARGA PUBLIK (Dinamis dari DB)     -->
    <!-- ========================================== -->
    <section id="katalog" class="py-14 bg-white/35 backdrop-blur-sm border-y border-white/60">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span class="text-xs font-bold uppercase tracking-widest text-emerald-600">Katalog Harga Beli</span>
            <h2 class="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
              Daftar Harga Penerimaan Barang Bekas
            </h2>
            <p class="text-xs sm:text-sm text-slate-500 mt-1">
              Harga per kilogram akan tampil otomatis setelah data barang &amp; harga dimasukkan oleh Pemilik.
            </p>
          </div>

          <!-- Search Input (hanya muncul jika ada data harga) -->
          <div v-if="prices.length > 0" class="relative w-full md:w-72">
            <Search class="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
            <input 
              v-model="searchQuery" 
              type="text" 
              placeholder="Cari barang..."
              class="glass-input pl-10 pr-4 py-2.5 text-xs"
            />
          </div>
        </div>

        <!-- Loading -->
        <div v-if="loadingPrices" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div v-for="n in 3" :key="n" class="h-36 bg-emerald-50 rounded-2xl animate-pulse"></div>
        </div>

        <!-- Empty State saat harga belum dimasukkan -->
        <div v-else-if="prices.length === 0" class="text-center py-12 px-6 bg-gradient-to-br from-emerald-50/60 to-teal-50/40 rounded-3xl border border-dashed border-emerald-200">
          <div class="w-14 h-14 rounded-2xl bg-white/70 text-emerald-600 flex items-center justify-center mx-auto mb-3 shadow-sm border border-white/80">
            <Tag class="w-6 h-6" />
          </div>
          <h3 class="text-base font-bold text-slate-800">Daftar Harga Belum Tersedia</h3>
          <p class="text-xs text-slate-500 mt-1 max-w-md mx-auto leading-relaxed">
            Saat ini belum ada data harga barang yang dipublikasikan. Pemilik dapat masuk ke sistem untuk menambahkan jenis barang dan menetapkan harga terbaru.
          </p>
          <router-link 
            to="/login" 
            class="glass-btn-primary gap-1.5 mt-4 text-xs px-4 py-2.5 hover:-translate-y-0.5 transition-all"
          >
            <LogIn class="w-3.5 h-3.5" />
            Masuk untuk Kelola Harga
          </router-link>
        </div>

        <!-- Data Harga Real dari Database (Jika sudah ada) -->
        <template v-else>
          <div class="flex flex-wrap items-center gap-2 mb-6">
            <button 
              v-for="cat in categories" 
              :key="cat"
              @click="selectedCategory = cat"
              class="px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 cursor-pointer"
              :class="selectedCategory === cat 
                ? 'bg-gradient-to-r from-emerald-600 to-teal-500 text-white shadow-sm shadow-emerald-500/25' 
                : 'bg-white/50 text-emerald-800 border border-emerald-500/15 hover:bg-emerald-50/80'"
            >
              {{ cat }}
            </button>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <div 
              v-for="item in filteredPrices" 
              :key="item.id_barang"
              class="card-3d glass-surface rounded-2xl p-5 hover:bg-white/75 hover:shadow-xl hover:shadow-emerald-500/10 hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between group"
            >
              <div>
                <div v-if="item.gambar" class="mb-3.5 rounded-2xl overflow-hidden border border-white/70 bg-emerald-50/50 aspect-[4/3]">
                  <img 
                    :src="getImageUrl(item.gambar)" 
                    :alt="item.nama_barang" 
                    class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div class="flex items-center justify-between">
                  <span class="text-[11px] font-bold text-emerald-700 bg-emerald-100/80 px-2.5 py-0.5 rounded-full">
                    {{ item.nama_kategori }}
                  </span>
                  <span class="text-[10px] font-mono text-slate-400">{{ item.kode_barang }}</span>
                </div>
                <h3 class="font-extrabold text-slate-900 text-base mt-3 group-hover:text-emerald-700 transition-colors">
                  {{ item.nama_barang }}
                </h3>
                <p class="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                  {{ item.deskripsi || 'Barang bekas bersih dan layak timbang sesuai standar gudang.' }}
                </p>
              </div>

              <div class="mt-5 pt-3.5 border-t border-emerald-500/15 flex items-baseline justify-between">
                <span class="text-[10px] text-slate-400 uppercase font-semibold">Harga Beli</span>
                <div>
                  <span class="text-lg font-black text-emerald-600 font-mono">
                    Rp {{ Number(item.harga_beli).toLocaleString('id-ID') }}
                  </span>
                  <span class="text-xs text-slate-500 font-medium"> / {{ item.satuan }}</span>
                </div>
              </div>
            </div>
          </div>
        </template>
      </div>
    </section>

    <!-- ========================================== -->
    <!-- VISUALISASI 3D KOMODITAS (Canvas 2D Murni) -->
    <!-- ========================================== -->
    <section id="visualisasi-3d" class="py-10 sm:py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
      <Commodity3DCanvas
        :items="prices"
        :selected-category="selectedCategory"
        @select-category="(cat) => selectedCategory = cat"
      />
    </section>

    <!-- ========================================== -->
    <!-- KONTAK & LOKASI (Cerah & Bersih)           -->
    <!-- ========================================== -->
    <section id="kontak" class="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="glass-surface rounded-2xl p-5 hover:bg-white/90 transition-all flex items-start gap-3.5">
          <div class="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <MapPin class="w-5 h-5" />
          </div>
          <div>
            <h4 class="font-bold text-slate-900 text-sm">Lokasi Gudang K.A.G</h4>
            <p class="text-xs text-slate-500 mt-1 leading-relaxed">
              {{ infoUsaha.alamat }}<br />
              Akses mudah untuk kendaraan pengangkut &amp; pemasok.
            </p>
          </div>
        </div>

        <div class="glass-surface rounded-2xl p-5 hover:bg-white/90 transition-all flex items-start gap-3.5">
          <div class="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
            <Clock class="w-5 h-5" />
          </div>
          <div>
            <h4 class="font-bold text-slate-900 text-sm">Jam Operasional</h4>
            <p class="text-xs text-slate-500 mt-1 leading-relaxed">
              {{ infoUsaha.jam_operasional }}<br />
              Melayani penimbangan rutin setiap hari kerja.
            </p>
          </div>
        </div>

        <div class="glass-surface rounded-2xl p-5 hover:bg-white/90 transition-all flex items-start gap-3.5">
          <div class="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
            <Phone class="w-5 h-5" />
          </div>
          <div>
            <h4 class="font-bold text-slate-900 text-sm">Kontak Pemilik</h4>
            <p class="text-xs text-slate-500 mt-1 leading-relaxed">
              Telp / WA: <strong class="text-slate-800">{{ infoUsaha.telepon }}</strong><br />
              Pengelola: {{ infoUsaha.pemilik }}
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- ========================================== -->
    <!-- FOOTER CERAH                               -->
    <!-- ========================================== -->
    <footer class="bg-white/45 backdrop-blur-xl text-slate-500 py-8 border-t border-white/70 text-xs mt-auto">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div class="flex items-center gap-2">
          <div class="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center">
            <Recycle class="w-3.5 h-3.5" />
          </div>
          <span class="font-bold text-slate-800">K.A.G Gudang Barang Bekas</span>
          <span>&copy; 2026</span>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { transaksiService } from '@/services/transaksiService';
import { getImageUrl } from '@/services/api';
import Commodity3DCanvas from '@/components/Commodity3DCanvas.vue';
import { 
  Recycle, QrCode, LogIn, LayoutDashboard, Menu, X, Tag,
  ShieldCheck, Info, GitMerge, Sparkles, Building2,
  Scale, Boxes, TrendingUp, Users, CheckCircle2, Search,
  MapPin, Clock, Phone, Receipt
} from 'lucide-vue-next';

const authStore = useAuthStore();
const mobileMenuOpen = ref(false);
const activeAboutTab = ref('profil');

// ==========================================
// Logo Timbangan 3D Interaktif (drag untuk memutar)
// ==========================================
const logoRotX = ref(-18);
const logoRotY = ref(-32);
const isDraggingLogo = ref(false);
const logoStageRef = ref(null);

const logoTransformStyle = computed(() => ({
  transform: `rotateX(${logoRotX.value}deg) rotateY(${logoRotY.value}deg)`
}));

let logoDragging = false;
let logoLastX = 0;
let logoLastY = 0;
let logoVelX = 0;
let logoVelY = 0;
let logoInertiaFrame = null;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const clampLogoRotX = (v) => Math.max(-70, Math.min(70, v));

const stopLogoInertia = () => {
  if (logoInertiaFrame) {
    cancelAnimationFrame(logoInertiaFrame);
    logoInertiaFrame = null;
  }
};

const startLogoInertia = () => {
  if (prefersReducedMotion()) return;
  const step = () => {
    logoVelX *= 0.94;
    logoVelY *= 0.94;
    if (Math.abs(logoVelX) < 0.03 && Math.abs(logoVelY) < 0.03) {
      logoInertiaFrame = null;
      return;
    }
    logoRotY.value += logoVelX;
    logoRotX.value = clampLogoRotX(logoRotX.value + logoVelY);
    logoInertiaFrame = requestAnimationFrame(step);
  };
  logoInertiaFrame = requestAnimationFrame(step);
};

const startLogoDrag = (e) => {
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  stopLogoInertia();
  logoDragging = true;
  isDraggingLogo.value = true;
  logoLastX = e.clientX;
  logoLastY = e.clientY;
  logoVelX = 0;
  logoVelY = 0;
  e.currentTarget.setPointerCapture?.(e.pointerId);
};

const onLogoDragMove = (e) => {
  if (!logoDragging) return;
  const dx = e.clientX - logoLastX;
  const dy = e.clientY - logoLastY;
  logoLastX = e.clientX;
  logoLastY = e.clientY;
  const deltaY = dx * 0.55;
  const deltaX = -dy * 0.45;
  logoRotY.value += deltaY;
  logoRotX.value = clampLogoRotX(logoRotX.value + deltaX);
  logoVelX = Math.max(-14, Math.min(14, deltaY * 0.45));
  logoVelY = Math.max(-10, Math.min(10, deltaX * 0.45));
};

const endLogoDrag = (e) => {
  if (!logoDragging) return;
  logoDragging = false;
  isDraggingLogo.value = false;
  if (e?.pointerId !== undefined) {
    e.currentTarget?.releasePointerCapture?.(e.pointerId);
  }
  if (prefersReducedMotion()) {
    logoVelX = 0;
    logoVelY = 0;
    return;
  }
  startLogoInertia();
};

onBeforeUnmount(() => stopLogoInertia());


const prices = ref([]);
const loadingPrices = ref(true);
const searchQuery = ref('');
const selectedCategory = ref('Semua');

const infoUsaha = ref({
  nama_usaha: 'K.A.G (Gudang Pengepul Barang Bekas)',
  pemilik: 'Muhammad Irsyad Gumanof',
  alamat: 'Pasaman Barat, Sumatera Barat',
  telepon: '0812-3456-7890',
  jam_operasional: 'Senin - Sabtu: 08:00 - 22:00 WIB'
});

const flowSteps = [
  { icon: Tag, title: 'Cek Harga Online', desc: 'Pemasok mengecek harga beli per kg terbaru secara transparan langsung melalui website.' },
  { icon: Scale, title: 'Datang & Timbang', desc: 'Bawa barang bekas ke lapak K.A.G untuk proses penimbangan fisik yang akurat.' },
  { icon: QrCode, title: 'Nota Bukti QR Code', desc: 'Sistem mencatat transaksi dan menerbitkan bukti penimbangan lengkap dengan QR Code.' },
  { icon: Receipt, title: 'Pantau Riwayat', desc: 'Pemasok dapat login untuk melihat riwayat setoran dan total uang yang diterima.' },
];

const categories = computed(() => {
  const unique = new Set(prices.value.map(p => p.nama_kategori));
  return ['Semua', ...Array.from(unique)];
});

const filteredPrices = computed(() => {
  return prices.value.filter(item => {
    const matchCat = selectedCategory.value === 'Semua' || item.nama_kategori === selectedCategory.value;
    const q = searchQuery.value.toLowerCase();
    const matchSearch = !q || 
      item.nama_barang.toLowerCase().includes(q) || 
      item.kode_barang.toLowerCase().includes(q) ||
      item.nama_kategori.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });
});

const loadPublicData = async () => {
  loadingPrices.value = true;
  try {
    const res = await transaksiService.getPublicPrices();
    if (res.data?.data) {
      prices.value = res.data.data;
    }
    if (res.data?.info_usaha) {
      infoUsaha.value = res.data.info_usaha;
    }
  } catch (err) {
    prices.value = [];
  } finally {
    loadingPrices.value = false;
  }
};

onMounted(() => {
  loadPublicData();
});
</script>

<style scoped>
.perspective-stage {
  perspective: 1200px;
}

.scene-3d {
  transform-style: preserve-3d;
  will-change: transform;
}

.card-3d {
  transform-style: preserve-3d;
  will-change: transform;
}

.logo-stage {
  perspective: 1200px;
}

.logo-body {
  position: relative;
  transform-style: preserve-3d;
  will-change: transform;
}

.cube-stage {
  --cube-size: 170px;
  width: var(--cube-size);
  height: var(--cube-size);
  margin: 2rem auto;
}

@media (min-width: 640px) {
  .cube-stage { --cube-size: 220px; }
}

@media (min-width: 1024px) {
  .cube-stage { --cube-size: 270px; }
}

.cube {
  width: var(--cube-size);
  height: var(--cube-size);
}

.cube-face {
  position: absolute;
  inset: 0;
  border-radius: 22px;
  border: 1.5px solid rgba(255, 255, 255, 0.55);
  background:
    radial-gradient(circle at 28% 22%, rgba(255, 255, 255, 0.35), transparent 55%),
    linear-gradient(135deg, rgba(52, 211, 153, 0.95), rgba(13, 148, 136, 0.95));
  box-shadow:
    inset 0 2px 0 rgba(255, 255, 255, 0.4),
    inset 0 -6px 14px rgba(4, 120, 87, 0.45),
    0 18px 40px -12px rgba(16, 185, 129, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  backface-visibility: visible;
}

.cube-icon {
  width: 46%;
  height: 46%;
  color: #ffffff;
  filter: drop-shadow(0 4px 5px rgba(0, 0, 0, 0.28));
}

.cube-front  { transform: rotateY(0deg) translateZ(calc(var(--cube-size) / 2)); }
.cube-back   { transform: rotateY(180deg) translateZ(calc(var(--cube-size) / 2)); }
.cube-right  { transform: rotateY(90deg) translateZ(calc(var(--cube-size) / 2)); }
.cube-left   { transform: rotateY(-90deg) translateZ(calc(var(--cube-size) / 2)); }
.cube-top    { transform: rotateX(90deg) translateZ(calc(var(--cube-size) / 2)); background: linear-gradient(160deg, rgba(110, 231, 183, 0.95), rgba(16, 185, 129, 0.95)); }
.cube-bottom { transform: rotateX(-90deg) translateZ(calc(var(--cube-size) / 2)); background: linear-gradient(160deg, rgba(13, 148, 136, 0.95), rgba(4, 120, 87, 0.95)); }
.cube-left   { background: linear-gradient(155deg, rgba(52, 211, 153, 0.95), rgba(15, 118, 110, 0.95)); }
.cube-right  { background: linear-gradient(155deg, rgba(16, 185, 129, 0.95), rgba(13, 148, 136, 0.95)); }

@media (prefers-reduced-motion: reduce) {
  .animate-float-slow {
    animation: none;
  }
}
</style>
