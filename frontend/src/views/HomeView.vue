<template>
  <div class="min-h-screen bg-gradient-to-b from-emerald-50/50 via-white to-teal-50/40 text-slate-800 flex flex-col scroll-smooth">
    <!-- ========================================== -->
    <!-- NAVBAR PUBLIK (Cerah & Sticky Glass)       -->
    <!-- ========================================== -->
    <header class="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-emerald-100/80 shadow-sm shadow-emerald-950/5 transition-all duration-300">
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
        <div v-if="mobileMenuOpen" class="md:hidden bg-white border-b border-emerald-100 px-4 py-3 space-y-1 text-xs font-semibold text-slate-700">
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
      @mousemove="handle3DMouseMove" 
      @mouseleave="reset3D"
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
            <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-white text-emerald-700 border border-emerald-200 shadow-sm">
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
                class="bg-white hover:bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold text-xs sm:text-sm px-5 py-3.5 rounded-2xl shadow-sm transition-all hover:-translate-y-0.5 flex items-center gap-2"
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

          <!-- Right Hero: Interactive 3D Perspective Stage (Showcase Modul Sistem) -->
          <div class="lg:col-span-6 perspective-stage flex items-center justify-center py-6">
            <div 
              class="scene-3d relative w-full max-w-md transition-transform duration-200 ease-out"
              :style="stage3DStyle"
            >
              <!-- 3D Rotating Glass Cube Accent (Top-Left) -->
              <div class="hidden sm:block absolute -top-8 -left-6 z-30 pointer-events-none" style="transform: translateZ(65px);">
                <div class="cube-3d">
                  <div class="cube-face front"><Recycle class="w-5 h-5 text-emerald-600" /></div>
                  <div class="cube-face back"><Scale class="w-5 h-5 text-teal-600" /></div>
                  <div class="cube-face right"><Boxes class="w-5 h-5 text-emerald-600" /></div>
                  <div class="cube-face left"><QrCode class="w-5 h-5 text-teal-600" /></div>
                  <div class="cube-face top"></div>
                  <div class="cube-face bottom"></div>
                </div>
              </div>

              <!-- Main 3D Elevated Glass Card -->
              <div 
                class="bg-white/90 backdrop-blur-xl rounded-3xl p-6 border border-white shadow-[0_30px_70px_-15px_rgba(16,185,129,0.22)] relative z-10"
                style="transform: translateZ(20px);"
              >
                <div class="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div class="flex items-center gap-2.5">
                    <div class="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                      <Layers class="w-5 h-5" />
                    </div>
                    <div>
                      <span class="text-xs font-extrabold text-slate-800 block">Ekosistem Sistem K.A.G</span>
                      <span class="text-[10px] text-emerald-600 font-semibold">Modul Terintegrasi Real-Time</span>
                    </div>
                  </div>
                  <span class="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Siap Pakai
                  </span>
                </div>

                <!-- System Capabilities List (Non-Price) -->
                <div class="my-5 space-y-3">
                  <div 
                    v-for="mod in systemModules" 
                    :key="mod.title" 
                    class="p-2.5 rounded-xl bg-emerald-50/50 border border-emerald-100/80 flex items-center justify-between"
                  >
                    <div class="flex items-center gap-2.5">
                      <div class="w-7 h-7 rounded-lg bg-white text-emerald-600 flex items-center justify-center shadow-sm">
                        <component :is="mod.icon" class="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <span class="text-xs font-bold text-slate-800 block leading-tight">{{ mod.title }}</span>
                        <span class="text-[10px] text-slate-500">{{ mod.desc }}</span>
                      </div>
                    </div>
                    <CheckCircle2 class="w-4 h-4 text-emerald-500 shrink-0" />
                  </div>
                </div>

                <div class="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                  <span>Arahkan kursor untuk efek 3D</span>
                  <span class="font-semibold text-emerald-600 flex items-center gap-1">
                    <Sparkles class="w-3.5 h-3.5" />
                    Interaktif
                  </span>
                </div>
              </div>

              <!-- Floating 3D Layer 2: Nota QR Badge (Bottom-Left) -->
              <div 
                class="hidden sm:flex absolute -bottom-6 -left-6 bg-white/95 backdrop-blur-md rounded-2xl p-3.5 border border-emerald-100 shadow-xl shadow-emerald-900/10 items-center gap-3 z-20 animate-float-slow"
                style="transform: translateZ(55px);"
              >
                <div class="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-500 to-emerald-400 text-white flex items-center justify-center shadow-sm">
                  <QrCode class="w-5 h-5" />
                </div>
                <div>
                  <span class="text-[11px] font-extrabold text-slate-800 block">Bukti Nota QR</span>
                  <span class="text-[10px] text-emerald-600 font-semibold">Terverifikasi Resmi</span>
                </div>
              </div>

              <!-- Floating 3D Layer 3: Timbang Digital Badge (Top-Right) -->
              <div 
                class="hidden sm:flex absolute -top-5 -right-5 bg-white/95 backdrop-blur-md rounded-2xl p-3.5 border border-amber-100 shadow-xl shadow-amber-900/10 items-center gap-2.5 z-20 animate-float-reverse"
                style="transform: translateZ(75px);"
              >
                <div class="w-9 h-9 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
                  <Scale class="w-4 h-4" />
                </div>
                <div>
                  <span class="text-[10px] text-slate-400 block font-semibold">Timbangan Digital</span>
                  <span class="text-xs font-extrabold text-slate-800">Akurat &amp; Transparan</span>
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
        <div class="inline-flex flex-wrap justify-center gap-1.5 p-1.5 bg-emerald-50/90 rounded-2xl border border-emerald-200/70">
          <button 
            @click="activeAboutTab = 'profil'"
            class="px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-1.5 cursor-pointer"
            :class="activeAboutTab === 'profil' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600 hover:text-emerald-700'"
          >
            <Info class="w-3.5 h-3.5" />
            Tentang Platform
          </button>
          <button 
            @click="activeAboutTab = 'alur'"
            class="px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-1.5 cursor-pointer"
            :class="activeAboutTab === 'alur' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600 hover:text-emerald-700'"
          >
            <GitMerge class="w-3.5 h-3.5" />
            Alur Setor Barang
          </button>
          <button 
            @click="activeAboutTab = 'keunggulan'"
            class="px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-1.5 cursor-pointer"
            :class="activeAboutTab === 'keunggulan' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600 hover:text-emerald-700'"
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
        <div v-if="activeAboutTab === 'profil'" key="profil" class="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 shadow-lg shadow-emerald-950/5 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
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
            <div class="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100 flex items-start gap-3 hover:bg-white hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
              <div class="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <Scale class="w-4 h-4" />
              </div>
              <div>
                <h4 class="font-bold text-slate-800 text-xs sm:text-sm">Perhitungan Otomatis</h4>
                <p class="text-xs text-slate-500 mt-0.5">Berat timbangan dikalikan harga master aktif secara otomatis tanpa salah hitung.</p>
              </div>
            </div>
            <div class="p-4 rounded-2xl bg-teal-50/50 border border-teal-100 flex items-start gap-3 hover:bg-white hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
              <div class="w-9 h-9 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center shrink-0">
                <Boxes class="w-4 h-4" />
              </div>
              <div>
                <h4 class="font-bold text-slate-800 text-xs sm:text-sm">Kontrol Stok Gudang Akurat</h4>
                <p class="text-xs text-slate-500 mt-0.5">Stok bertambah otomatis saat pembelian dan berkurang saat pengiriman ke pabrik.</p>
              </div>
            </div>
            <div class="p-4 rounded-2xl bg-sky-50/50 border border-sky-100 flex items-start gap-3 hover:bg-white hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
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
            class="card-3d bg-white rounded-2xl border border-emerald-100 p-5 shadow-sm hover:shadow-xl hover:shadow-emerald-500/10 hover:-translate-y-1.5 transition-all duration-300 relative overflow-hidden group"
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
          <div class="bg-white rounded-2xl border border-emerald-100 p-6 shadow-sm hover:shadow-lg hover:border-emerald-300 transition-all">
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

          <div class="bg-white rounded-2xl border border-teal-100 p-6 shadow-sm hover:shadow-lg hover:border-teal-300 transition-all">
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
    <section id="katalog" class="py-14 bg-white border-y border-emerald-100">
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
              class="w-full pl-10 pr-4 py-2.5 text-xs bg-emerald-50/40 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white transition"
            />
          </div>
        </div>

        <!-- Loading -->
        <div v-if="loadingPrices" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div v-for="n in 3" :key="n" class="h-36 bg-emerald-50 rounded-2xl animate-pulse"></div>
        </div>

        <!-- Empty State saat harga belum dimasukkan -->
        <div v-else-if="prices.length === 0" class="text-center py-12 px-6 bg-gradient-to-br from-emerald-50/60 to-teal-50/40 rounded-3xl border border-dashed border-emerald-200">
          <div class="w-14 h-14 rounded-2xl bg-white text-emerald-600 flex items-center justify-center mx-auto mb-3 shadow-sm border border-emerald-100">
            <Tag class="w-6 h-6" />
          </div>
          <h3 class="text-base font-bold text-slate-800">Daftar Harga Belum Tersedia</h3>
          <p class="text-xs text-slate-500 mt-1 max-w-md mx-auto leading-relaxed">
            Saat ini belum ada data harga barang yang dipublikasikan. Pemilik dapat masuk ke sistem untuk menambahkan jenis barang dan menetapkan harga terbaru.
          </p>
          <router-link 
            to="/login" 
            class="inline-flex items-center gap-1.5 mt-4 text-xs font-bold bg-gradient-to-r from-emerald-600 to-teal-500 text-white px-4 py-2.5 rounded-xl shadow-md shadow-emerald-500/20 hover:-translate-y-0.5 transition-all"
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
                : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'"
            >
              {{ cat }}
            </button>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <div 
              v-for="item in filteredPrices" 
              :key="item.id_barang"
              class="card-3d bg-gradient-to-br from-white to-emerald-50/40 rounded-2xl border border-emerald-100 p-5 hover:shadow-xl hover:shadow-emerald-500/10 hover:-translate-y-1.5 hover:border-emerald-300 transition-all duration-300 flex flex-col justify-between group"
            >
              <div>
                <div v-if="item.gambar" class="mb-3.5 rounded-xl overflow-hidden border border-emerald-100 bg-white h-36">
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

              <div class="mt-5 pt-3.5 border-t border-emerald-100 flex items-baseline justify-between">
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
    <!-- KONTAK & LOKASI (Cerah & Bersih)           -->
    <!-- ========================================== -->
    <section id="kontak" class="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="bg-white rounded-2xl border border-emerald-100 p-5 shadow-sm hover:shadow-md hover:border-emerald-300 transition-all flex items-start gap-3.5">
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

        <div class="bg-white rounded-2xl border border-emerald-100 p-5 shadow-sm hover:shadow-md hover:border-emerald-300 transition-all flex items-start gap-3.5">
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

        <div class="bg-white rounded-2xl border border-emerald-100 p-5 shadow-sm hover:shadow-md hover:border-emerald-300 transition-all flex items-start gap-3.5">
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
    <footer class="bg-white text-slate-500 py-8 border-t border-emerald-100 text-xs mt-auto">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div class="flex items-center gap-2">
          <div class="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center">
            <Recycle class="w-3.5 h-3.5" />
          </div>
          <span class="font-bold text-slate-800">K.A.G Gudang Barang Bekas</span>
          <span>&copy; 2026</span>
        </div>
        <p class="text-slate-400 text-center sm:text-right">
          D4 Teknologi Rekayasa Perangkat Lunak &bull; Politeknik Negeri Padang
        </p>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { transaksiService } from '@/services/transaksiService';
import { getImageUrl } from '@/services/api';
import { 
  Recycle, QrCode, LogIn, LayoutDashboard, Menu, X, Tag,
  Layers, ShieldCheck, Info, GitMerge, Sparkles, Building2,
  Scale, Boxes, TrendingUp, Users, CheckCircle2, Search,
  MapPin, Clock, Phone, Receipt
} from 'lucide-vue-next';

const authStore = useAuthStore();
const mobileMenuOpen = ref(false);
const activeAboutTab = ref('profil');

// ==========================================
// 3D Interactive Perspective State
// ==========================================
const rotateX = ref(4);
const rotateY = ref(-6);

const stage3DStyle = computed(() => ({
  transform: `rotateX(${rotateX.value}deg) rotateY(${rotateY.value}deg)`
}));

const handle3DMouseMove = (e) => {
  const rect = e.currentTarget.getBoundingClientRect();
  const x = (e.clientX - rect.left) / rect.width - 0.5;
  const y = (e.clientY - rect.top) / rect.height - 0.5;
  rotateX.value = Number((-y * 12).toFixed(2));
  rotateY.value = Number((x * 14).toFixed(2));
};

const reset3D = () => {
  rotateX.value = 4;
  rotateY.value = -6;
};

const systemModules = [
  { icon: Scale, title: 'Pencatatan Timbang Masuk', desc: 'Input multi-item transaksi pembelian otomatis' },
  { icon: Boxes, title: 'Manajemen Stok Gudang', desc: 'Pembaruan stok otomatis & cegah stok minus' },
  { icon: QrCode, title: 'Nota Bukti QR Code', desc: 'Verifikasi keaslian transaksi secara instan' },
  { icon: TrendingUp, title: 'Laporan & Keuntungan', desc: 'Rekap pembelian, penjualan, dan laba kotor' },
];

const prices = ref([]);
const loadingPrices = ref(true);
const searchQuery = ref('');
const selectedCategory = ref('Semua');

const infoUsaha = ref({
  nama_usaha: 'K.A.G (Gudang Pengepul Barang Bekas)',
  pemilik: 'Muhammad Irsyad Gumanof',
  alamat: 'Padang, Sumatera Barat',
  telepon: '0812-3456-7890',
  jam_operasional: 'Senin - Sabtu: 08:00 - 17:00 WIB'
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

/* 3D Rotating Glass Cube (GPU-Accelerated) */
.cube-3d {
  width: 56px;
  height: 56px;
  position: relative;
  transform-style: preserve-3d;
  animation: rotateCube 14s linear infinite;
  will-change: transform;
}

.cube-face {
  position: absolute;
  width: 56px;
  height: 56px;
  background: rgba(255, 255, 255, 0.85);
  border: 1.5px solid rgba(16, 185, 129, 0.45);
  border-radius: 12px;
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8px 20px rgba(16, 185, 129, 0.12);
}

.cube-face.front  { transform: rotateY(0deg) translateZ(28px); }
.cube-face.back   { transform: rotateY(180deg) translateZ(28px); }
.cube-face.right  { transform: rotateY(90deg) translateZ(28px); }
.cube-face.left   { transform: rotateY(-90deg) translateZ(28px); }
.cube-face.top    { transform: rotateX(90deg) translateZ(28px); }
.cube-face.bottom { transform: rotateX(-90deg) translateZ(28px); }

@keyframes rotateCube {
  0%   { transform: rotateX(-15deg) rotateY(0deg); }
  100% { transform: rotateX(-15deg) rotateY(360deg); }
}
</style>
