<template>
  <div class="glass-surface rounded-3xl p-5 sm:p-6 space-y-4">
    <!-- Header & Controls -->
    <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2">
          <span class="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 rounded-full">
            Visualisasi 3D Interaktif
          </span>
          <span
            v-if="usingFallback"
            class="text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full"
          >
            Mode Pratinjau
          </span>
          <span
            v-else
            class="text-[11px] font-semibold text-teal-800 bg-teal-50 border border-teal-200 px-2.5 py-0.5 rounded-full"
          >
            Data Live ({{ rawItems.length }} Barang)
          </span>
        </div>
        <h3 class="text-lg sm:text-xl font-extrabold font-display text-slate-900 mt-1.5">
          Peta Sebaran Harga Beli Komoditas (3D)
        </h3>
        <p class="text-xs text-slate-500 mt-0.5">
          Sumbu X: Harga Beli, Sumbu Y: Kelompok Kategori, Sumbu Z: Peringkat Nilai. Geser untuk memutar, scroll untuk zoom.
        </p>
      </div>

      <!-- Tombol Kontrol Orbit & Zoom -->
      <div class="flex flex-wrap items-center gap-1.5 self-start md:self-auto">
        <button
          type="button"
          @click="toggleAutoOrbit"
          class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer"
          :class="autoOrbit
            ? 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700'
            : 'bg-white/80 text-slate-700 border-slate-200 hover:bg-white'"
          :aria-label="autoOrbit ? 'Jeda rotasi otomatis' : 'Putar otomatis'"
        >
          <Pause v-if="autoOrbit" class="w-3.5 h-3.5" />
          <Play v-else class="w-3.5 h-3.5" />
          <span>{{ autoOrbit ? 'Pause' : 'Play' }}</span>
        </button>

        <button
          type="button"
          @click="adjustZoom(0.18)"
          class="p-2 rounded-xl bg-white/80 hover:bg-white text-slate-700 border border-slate-200 transition cursor-pointer"
          aria-label="Perbesar zoom"
          title="Zoom In"
        >
          <ZoomIn class="w-4 h-4" />
        </button>

        <button
          type="button"
          @click="adjustZoom(-0.18)"
          class="p-2 rounded-xl bg-white/80 hover:bg-white text-slate-700 border border-slate-200 transition cursor-pointer"
          aria-label="Perkecil zoom"
          title="Zoom Out"
        >
          <ZoomOut class="w-4 h-4" />
        </button>

        <button
          type="button"
          @click="resetView"
          class="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white/80 hover:bg-white text-slate-700 border border-slate-200 text-xs font-semibold transition cursor-pointer"
          title="Reset sudut pandang 3D"
        >
          <RotateCcw class="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>
    </div>

    <!-- Stage Canvas 2D dengan Proyeksi Perspektif 3D -->
    <div
      ref="containerRef"
      class="relative w-full h-[340px] sm:h-[420px] rounded-2xl border border-white/90 bg-gradient-to-br from-white/70 via-emerald-50/35 to-teal-50/35 overflow-hidden select-none touch-none"
    >
      <canvas
        ref="canvasRef"
        class="w-full h-full block"
        :class="isDragging ? 'cursor-grabbing' : (hoveredPoint ? 'cursor-pointer' : 'cursor-grab')"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="onPointerUp"
        @pointercancel="onPointerUp"
        @pointerleave="onPointerLeave"
        @wheel.prevent="onWheel"
        @click="onCanvasClick"
      ></canvas>

      <!-- Hint kecil di pojok kiri bawah -->
      <div class="pointer-events-none absolute left-3 bottom-3 hidden sm:flex items-center gap-2 text-[11px] text-slate-500 bg-white/75 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/90">
        <span>Drag: Putar</span>
        <span class="text-slate-300">|</span>
        <span>Wheel: Zoom ({{ Math.round(zoom * 100) }}%)</span>
        <span class="text-slate-300">|</span>
        <span>Klik titik: Filter kategori</span>
      </div>

      <!-- Hover Tooltip mengikuti kursor -->
      <div
        v-if="hoveredPoint"
        class="pointer-events-none absolute z-20 w-56 rounded-2xl bg-white/92 backdrop-blur-xl border border-white shadow-lg ring-1 ring-slate-200/70 p-3 text-xs transition-opacity duration-100"
        :style="tooltipStyle"
      >
        <div class="flex items-center justify-between gap-2 mb-1">
          <span
            class="inline-flex items-center gap-1.5 text-[10px] font-bold px-2 py-0.5 rounded-full"
            :style="{
              backgroundColor: `${hoveredPoint.color}1A`,
              color: hoveredPoint.color
            }"
          >
            <span class="w-2 h-2 rounded-full" :style="{ backgroundColor: hoveredPoint.color }"></span>
            {{ hoveredPoint.item.nama_kategori }}
          </span>
          <span class="text-[10px] font-mono text-slate-500">{{ hoveredPoint.item.kode_barang }}</span>
        </div>

        <p class="font-bold text-slate-900 text-sm leading-snug">{{ hoveredPoint.item.nama_barang }}</p>

        <div class="mt-2 pt-2 border-t border-slate-100 space-y-1 font-mono text-[11px]">
          <div class="flex justify-between">
            <span class="text-slate-500 font-sans">Harga Beli</span>
            <span class="font-bold text-emerald-700">Rp {{ formatNumber(hoveredPoint.item.harga_beli) }}/{{ hoveredPoint.item.satuan || 'kg' }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-slate-500 font-sans">Tier Nilai</span>
            <span class="font-bold text-slate-700 font-sans">{{ hoveredPoint.tierLabel }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Legenda Kategori Interaktif -->
    <div class="flex flex-wrap items-center justify-between gap-3 pt-1">
      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          @click="handleLegendClick('Semua')"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer"
          :class="activeCategory === 'Semua'
            ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
            : 'bg-white/75 text-slate-700 border-slate-200 hover:bg-white'"
        >
          Semua Kategori
        </button>

        <button
          v-for="cat in categoryLegend"
          :key="cat.name"
          type="button"
          @click="handleLegendClick(cat.name)"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer"
          :class="activeCategory === cat.name
            ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-300'
            : (activeCategory !== 'Semua' ? 'bg-white/45 text-slate-400 border-slate-200/70 hover:bg-white/80' : 'bg-white/75 text-slate-700 border-slate-200 hover:bg-white')"
        >
          <span class="w-2.5 h-2.5 rounded-full shrink-0" :style="{ backgroundColor: cat.color }"></span>
          <span>{{ cat.name }}</span>
          <span class="text-[10px] font-mono text-slate-500">({{ cat.count }})</span>
        </button>
      </div>

      <p v-if="activeCategory !== 'Semua'" class="text-[11px] font-medium text-emerald-700">
        Menyorot: <strong>{{ activeCategory }}</strong>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue';
import { Play, Pause, ZoomIn, ZoomOut, RotateCcw } from 'lucide-vue-next';

const props = defineProps({
  items: {
    type: Array,
    default: () => []
  },
  selectedCategory: {
    type: String,
    default: 'Semua'
  }
});

const emit = defineEmits(['select-category', 'select-item']);

// Palet warna kategori yang harmonis dengan tema terang K.A.G
const CATEGORY_COLORS = {
  'Logam & Besi': '#15803d',
  'Kertas & Kardus': '#d97706',
  'Tembaga & Aluminium': '#0d9488',
  'Aki & Elektronik': '#2563eb',
  'Botol & Kaca': '#7c3aed',
  'Plastik': '#e11d48'
};
const FALLBACK_PALETTE = ['#15803d', '#0d9488', '#d97706', '#2563eb', '#7c3aed', '#e11d48'];

// Fallback data terstruktur jika API belum tersedia / kosong (tanpa harga jual/margin)
const PLACEHOLDER_ITEMS = [
  { id_barang: 'p-1', kode_barang: 'BRG-001', nama_barang: 'Besi', nama_kategori: 'Logam & Besi', harga_beli: 5300, satuan: 'kg' },
  { id_barang: 'p-2', kode_barang: 'BRG-002', nama_barang: 'Kropos', nama_kategori: 'Logam & Besi', harga_beli: 3000, satuan: 'kg' },
  { id_barang: 'p-3', kode_barang: 'BRG-003', nama_barang: 'Filter Oli', nama_kategori: 'Logam & Besi', harga_beli: 2000, satuan: 'kg' },
  { id_barang: 'p-4', kode_barang: 'BRG-004', nama_barang: 'Kaleng', nama_kategori: 'Logam & Besi', harga_beli: 2500, satuan: 'kg' },
  { id_barang: 'p-5', kode_barang: 'BRG-006', nama_barang: 'Kardus', nama_kategori: 'Kertas & Kardus', harga_beli: 1300, satuan: 'kg' },
  { id_barang: 'p-6', kode_barang: 'BRG-008', nama_barang: 'Kertas Putih/HVS', nama_kategori: 'Kertas & Kardus', harga_beli: 1400, satuan: 'kg' },
  { id_barang: 'p-7', kode_barang: 'BRG-009', nama_barang: 'Kertas Buram', nama_kategori: 'Kertas & Kardus', harga_beli: 1000, satuan: 'kg' },
  { id_barang: 'p-8', kode_barang: 'BRG-012', nama_barang: 'Tembaga', nama_kategori: 'Tembaga & Aluminium', harga_beli: 130000, satuan: 'kg' },
  { id_barang: 'p-9', kode_barang: 'BRG-013', nama_barang: 'Kuningan', nama_kategori: 'Tembaga & Aluminium', harga_beli: 105000, satuan: 'kg' },
  { id_barang: 'p-10', kode_barang: 'BRG-016', nama_barang: 'Alumunium Lunak', nama_kategori: 'Tembaga & Aluminium', harga_beli: 29000, satuan: 'kg' },
  { id_barang: 'p-11', kode_barang: 'BRG-017', nama_barang: 'Alumunium Mesin', nama_kategori: 'Tembaga & Aluminium', harga_beli: 28000, satuan: 'kg' },
  { id_barang: 'p-12', kode_barang: 'BRG-014', nama_barang: 'Aki', nama_kategori: 'Aki & Elektronik', harga_beli: 15000, satuan: 'kg' },
  { id_barang: 'p-13', kode_barang: 'BRG-015', nama_barang: 'Aki Motor', nama_kategori: 'Aki & Elektronik', harga_beli: 14500, satuan: 'kg' },
  { id_barang: 'p-14', kode_barang: 'BRG-019', nama_barang: 'Elemen', nama_kategori: 'Aki & Elektronik', harga_beli: 11000, satuan: 'kg' },
  { id_barang: 'p-15', kode_barang: 'BRG-007', nama_barang: 'Botol Bir', nama_kategori: 'Botol & Kaca', harga_beli: 500, satuan: 'kg' },
  { id_barang: 'p-16', kode_barang: 'BRG-023', nama_barang: 'Karah/Plastik', nama_kategori: 'Plastik', harga_beli: 1000, satuan: 'kg' },
  { id_barang: 'p-17', kode_barang: 'BRG-024', nama_barang: 'Karah Hitam', nama_kategori: 'Plastik', harga_beli: 500, satuan: 'kg' }
];

const containerRef = ref(null);
const canvasRef = ref(null);

const localCategory = ref(props.selectedCategory || 'Semua');
watch(() => props.selectedCategory, (val) => {
  localCategory.value = val || 'Semua';
});
const activeCategory = computed(() => localCategory.value);

const usingFallback = computed(() => !props.items || props.items.length === 0);
const rawItems = computed(() => (usingFallback.value ? PLACEHOLDER_ITEMS : props.items));

const getCategoryColor = (category, idx = 0) => {
  return CATEGORY_COLORS[category] || FALLBACK_PALETTE[idx % FALLBACK_PALETTE.length];
};

// State kamera & interaksi
const INITIAL_ANGLE_X = 0.38;
const INITIAL_ANGLE_Y = -0.58;
const angleX = ref(INITIAL_ANGLE_X);
const angleY = ref(INITIAL_ANGLE_Y);
const zoom = ref(1.0);
const autoOrbit = ref(true);
const isDragging = ref(false);

let velX = 0;
let velY = 0;
let lastPointerX = 0;
let lastPointerY = 0;
let pointerMoved = false;
let pointerX = -999;
let pointerY = -999;

const hoveredPoint = ref(null);
const canvasWidth = ref(640);
const canvasHeight = ref(380);
let dpr = 1;
let rafId = null;
let resizeObserver = null;
let lastProjected = [];

const prefersReducedMotion = () => {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
};

const formatNumber = (val) => Number(val || 0).toLocaleString('id-ID');

// Normalisasi data ke ruang 3D simetris [-0.875, 0.875] menggunakan skala log/akar agar item murah & mahal tetap tersebar rapi
const normalizeSym = (value, minVal, maxVal) => {
  const span = maxVal - minVal;
  if (span <= 0) return 0;
  const ratio = (value - minVal) / span; // [0, 1]
  return (ratio * 2 - 1) * 0.875; // [-0.875, 0.875]
};

const normalizedData = computed(() => {
  const uniqueCats = [...new Set(rawItems.value.map(item => item.nama_kategori))];
  const catColorIndex = Object.fromEntries(uniqueCats.map((c, i) => [c, i]));

  // Urutkan berdasarkan harga beli untuk menentukan peringkat nilai (Sumbu Z)
  const sortedByPrice = [...rawItems.value].sort((a, b) => (Number(a.harga_beli) || 0) - (Number(b.harga_beli) || 0));
  const rankMap = new Map(sortedByPrice.map((it, idx) => [it.id_barang ?? it.kode_barang ?? idx, idx]));

  const list = rawItems.value.map((item, idx) => {
    const beli = Math.max(0, Number(item.harga_beli) || 0);
    const catIdx = catColorIndex[item.nama_kategori] ?? 0;
    const rank = rankMap.get(item.id_barang ?? item.kode_barang ?? idx) ?? idx;
    return {
      item,
      beli,
      tx: Math.sqrt(beli),
      ty: catIdx,
      tz: rank
    };
  });

  const minX = Math.min(...list.map(d => d.tx), 0);
  const maxX = Math.max(...list.map(d => d.tx), 1);
  const minY = 0;
  const maxY = Math.max(uniqueCats.length - 1, 1);
  const minZ = 0;
  const maxZ = Math.max(list.length - 1, 1);
  const maxBeli = Math.max(...list.map(d => d.beli), 1);

  const points = list.map((d) => {
    const color = getCategoryColor(d.item.nama_kategori, catColorIndex[d.item.nama_kategori]);
    const radius = 5.5 + (Math.sqrt(d.beli) / Math.sqrt(maxBeli)) * 11.5;
    const tierLabel = d.beli >= 20000 ? 'Nilai Tinggi' : (d.beli >= 3000 ? 'Nilai Menengah' : 'Nilai Ekonomis');
    return {
      id: d.item.id_barang ?? d.item.kode_barang,
      item: d.item,
      tierLabel,
      x: normalizeSym(d.tx, minX, maxX),
      y: normalizeSym(d.ty, minY, maxY),
      z: normalizeSym(d.tz, minZ, maxZ),
      radius,
      color,
      category: d.item.nama_kategori
    };
  });

  // Hitung centroid tiap kategori untuk garis penghubung kelompok
  const centroids = {};
  for (const cat of uniqueCats) {
    const group = points.filter(p => p.category === cat);
    const n = group.length || 1;
    centroids[cat] = {
      x: group.reduce((s, p) => s + p.x, 0) / n,
      y: group.reduce((s, p) => s + p.y, 0) / n,
      z: group.reduce((s, p) => s + p.z, 0) / n,
      color: getCategoryColor(cat, catColorIndex[cat])
    };
  }

  return { points, centroids, uniqueCats, catColorIndex };
});

const categoryLegend = computed(() => {
  const { points, uniqueCats, catColorIndex } = normalizedData.value;
  return uniqueCats.map(name => ({
    name,
    color: getCategoryColor(name, catColorIndex[name]),
    count: points.filter(p => p.category === name).length
  }));
});

const tooltipStyle = computed(() => {
  if (!hoveredPoint.value) return {};
  const pad = 16;
  const tw = 224;
  const th = 148;
  let left = hoveredPoint.value.sx + pad;
  let top = hoveredPoint.value.sy - th / 2;

  if (left + tw > canvasWidth.value - 8) {
    left = hoveredPoint.value.sx - tw - pad;
  }
  if (top < 8) top = 8;
  if (top + th > canvasHeight.value - 8) {
    top = canvasHeight.value - th - 8;
  }
  return {
    left: `${left}px`,
    top: `${top}px`
  };
});

// Proyeksi 3D -> 2D (rotasi angleX, angleY + perspektif scale = fov / (fov + z))
const project3D = (x, y, z, cx, cy, baseScale) => {
  const cosY = Math.cos(angleY.value);
  const sinY = Math.sin(angleY.value);
  const cosX = Math.cos(angleX.value);
  const sinX = Math.sin(angleX.value);

  // Rotasi sumbu Y
  const x1 = x * cosY - z * sinY;
  const z1 = x * sinY + z * cosY;

  // Rotasi sumbu X
  const y2 = y * cosX - z1 * sinX;
  const z2 = y * sinX + z1 * cosX;

  const fov = 3.2;
  const perspective = fov / (fov + z2 + 1.5);
  const sx = cx + x1 * baseScale * perspective * zoom.value;
  // Invert Y karena koordinat canvas Y mengarah ke bawah
  const sy = cy - y2 * baseScale * perspective * zoom.value;

  return { sx, sy, z: z2, scale: perspective };
};

const drawLine3D = (ctx, p1, p2, cx, cy, baseScale, strokeStyle, lineWidth = 1, dashed = false) => {
  const a = project3D(p1.x, p1.y, p1.z, cx, cy, baseScale);
  const b = project3D(p2.x, p2.y, p2.z, cx, cy, baseScale);
  ctx.save();
  ctx.beginPath();
  if (dashed) ctx.setLineDash([4, 4]);
  ctx.moveTo(a.sx, a.sy);
  ctx.lineTo(b.sx, b.sy);
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = lineWidth;
  ctx.stroke();
  ctx.restore();
};

const renderScene = () => {
  const canvas = canvasRef.value;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvasWidth.value;
  const h = canvasHeight.value;
  const cx = w / 2;
  const cy = h / 2 + 6;
  const baseScale = Math.min(w, h) * 0.56;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  // 1. Gambar grid bidang bawah (y = -0.875) secara halus
  const bound = 0.875;
  const steps = [-bound, -bound / 2, 0, bound / 2, bound];
  for (const s of steps) {
    drawLine3D(ctx, { x: s, y: -bound, z: -bound }, { x: s, y: -bound, z: bound }, cx, cy, baseScale, 'rgba(15, 23, 42, 0.08)', 1);
    drawLine3D(ctx, { x: -bound, y: -bound, z: s }, { x: bound, y: -bound, z: s }, cx, cy, baseScale, 'rgba(15, 23, 42, 0.08)', 1);
  }

  // 2. Gambar 3 sumbu utama (X, Y, Z) dari titik sudut (-bound, -bound, -bound) atau pusat (0,0,0)
  const axes = [
    { from: { x: -bound, y: 0, z: 0 }, to: { x: bound, y: 0, z: 0 }, label: 'X: Harga Beli', color: 'rgba(21, 128, 61, 0.45)' },
    { from: { x: 0, y: -bound, z: 0 }, to: { x: 0, y: bound, z: 0 }, label: 'Y: Kategori', color: 'rgba(13, 148, 136, 0.45)' },
    { from: { x: 0, y: 0, z: -bound }, to: { x: 0, y: 0, z: bound }, label: 'Z: Peringkat Nilai', color: 'rgba(217, 119, 6, 0.45)' }
  ];
  ctx.font = '600 10px Inter, sans-serif';
  ctx.textBaseline = 'middle';
  for (const axis of axes) {
    drawLine3D(ctx, axis.from, axis.to, cx, cy, baseScale, axis.color, 1.4, true);
    const tip = project3D(axis.to.x * 1.12, axis.to.y * 1.12, axis.to.z * 1.12, cx, cy, baseScale);
    ctx.fillStyle = '#475569';
    ctx.textAlign = 'center';
    ctx.fillText(axis.label, tip.sx, tip.sy);
  }

  // 3. Gambar garis penghubung halus dari tiap titik ke pusat (centroid) kategorinya
  const { points, centroids } = normalizedData.value;
  for (const pt of points) {
    const isHighlighted = activeCategory.value === 'Semua' || pt.category === activeCategory.value;
    if (!isHighlighted) continue;
    const centroid = centroids[pt.category];
    if (centroid) {
      drawLine3D(ctx, pt, centroid, cx, cy, baseScale, `${pt.color}38`, 1.1);
    }
  }

  // 4. Proyeksikan titik lalu urutkan menggunakan Painter's Algorithm (z terjauh -> terdekat)
  const projected = points.map((pt) => {
    const proj = project3D(pt.x, pt.y, pt.z, cx, cy, baseScale);
    const drawRadius = Math.max(3.5, pt.radius * proj.scale * Math.min(1.45, Math.max(0.7, zoom.value)));
    return { ...pt, ...proj, drawRadius };
  });
  projected.sort((a, b) => b.z - a.z);
  lastProjected = projected;

  // Hit-testing jarak ke titik 2D terdekat saat hover
  let closest = null;
  if (!isDragging.value && pointerX >= 0 && pointerY >= 0) {
    let minDist = Infinity;
    for (let i = projected.length - 1; i >= 0; i--) {
      const p = projected[i];
      const d = Math.hypot(pointerX - p.sx, pointerY - p.sy);
      const hitRadius = p.drawRadius + 8;
      if (d <= hitRadius && d < minDist) {
        minDist = d;
        closest = p;
      }
    }
  }
  hoveredPoint.value = closest;

  // 5. Render tiap titik 3D dengan efek depth shading
  for (const p of projected) {
    const isMatch = activeCategory.value === 'Semua' || p.category === activeCategory.value;
    const isHovered = closest && closest.id === p.id;
    const alpha = isMatch ? (isHovered ? 1 : 0.88) : 0.16;

    ctx.save();
    ctx.globalAlpha = alpha;

    // Halo halus saat hover
    if (isHovered) {
      ctx.beginPath();
      ctx.arc(p.sx, p.sy, p.drawRadius + 6, 0, Math.PI * 2);
      ctx.fillStyle = `${p.color}28`;
      ctx.fill();
    }

    // Spherical shading gradient agar terlihat 3D
    const grad = ctx.createRadialGradient(
      p.sx - p.drawRadius * 0.32,
      p.sy - p.drawRadius * 0.32,
      p.drawRadius * 0.12,
      p.sx,
      p.sy,
      p.drawRadius
    );
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.28, p.color);
    grad.addColorStop(1, p.color);

    ctx.beginPath();
    ctx.arc(p.sx, p.sy, p.drawRadius, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    // Border putih crisp
    ctx.lineWidth = isHovered ? 2 : 1.25;
    ctx.strokeStyle = isHovered ? '#ffffff' : 'rgba(255,255,255,0.85)';
    ctx.stroke();

    // Label nama barang kecil untuk titik yang di-highlight atau di-hover
    if (isHovered || (isMatch && p.drawRadius >= 9.5)) {
      ctx.font = isHovered ? '700 11px Inter, sans-serif' : '600 10px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillStyle = isHovered ? '#0f172a' : 'rgba(15, 23, 42, 0.78)';
      ctx.fillText(p.item.nama_barang, p.sx, p.sy - p.drawRadius - 4);
    }

    ctx.restore();
  }
};

const animate = () => {
  if (!isDragging.value) {
    if (Math.abs(velX) > 0.0001 || Math.abs(velY) > 0.0001) {
      angleY.value += velX;
      angleX.value = Math.max(-1.2, Math.min(1.2, angleX.value + velY));
      velX *= 0.92;
      velY *= 0.92;
    } else if (autoOrbit.value && !prefersReducedMotion()) {
      angleY.value += 0.0032;
    }
  }
  renderScene();
  rafId = requestAnimationFrame(animate);
};

const updateCanvasSize = () => {
  const container = containerRef.value;
  const canvas = canvasRef.value;
  if (!container || !canvas) return;
  const rect = container.getBoundingClientRect();
  canvasWidth.value = Math.max(240, Math.floor(rect.width));
  canvasHeight.value = Math.max(240, Math.floor(rect.height));
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(canvasWidth.value * dpr);
  canvas.height = Math.floor(canvasHeight.value * dpr);
  renderScene();
};

// Pointer drag-to-rotate + inersia
const onPointerDown = (e) => {
  isDragging.value = true;
  pointerMoved = false;
  lastPointerX = e.clientX;
  lastPointerY = e.clientY;
  velX = 0;
  velY = 0;
  e.currentTarget?.setPointerCapture?.(e.pointerId);
};

const onPointerMove = (e) => {
  const rect = canvasRef.value?.getBoundingClientRect();
  if (rect) {
    pointerX = e.clientX - rect.left;
    pointerY = e.clientY - rect.top;
  }
  if (!isDragging.value) return;
  const dx = e.clientX - lastPointerX;
  const dy = e.clientY - lastPointerY;
  if (Math.abs(dx) > 2 || Math.abs(dy) > 2) pointerMoved = true;
  lastPointerX = e.clientX;
  lastPointerY = e.clientY;

  const dAngleY = dx * 0.0075;
  const dAngleX = dy * 0.0065;
  angleY.value += dAngleY;
  angleX.value = Math.max(-1.2, Math.min(1.2, angleX.value + dAngleX));
  velX = dAngleY * 0.55;
  velY = dAngleX * 0.55;
};

const onPointerUp = (e) => {
  if (!isDragging.value) return;
  isDragging.value = false;
  if (e?.pointerId !== undefined) {
    e.currentTarget?.releasePointerCapture?.(e.pointerId);
  }
};

const onPointerLeave = () => {
  pointerX = -999;
  pointerY = -999;
  hoveredPoint.value = null;
};

const onCanvasClick = () => {
  if (pointerMoved) return;
  if (hoveredPoint.value) {
    const clickedCat = hoveredPoint.value.category;
    const nextCat = activeCategory.value === clickedCat ? 'Semua' : clickedCat;
    localCategory.value = nextCat;
    emit('select-category', nextCat);
    emit('select-item', hoveredPoint.value.item);
  }
};

const handleLegendClick = (catName) => {
  const nextCat = activeCategory.value === catName && catName !== 'Semua' ? 'Semua' : catName;
  localCategory.value = nextCat;
  emit('select-category', nextCat);
};

const onWheel = (e) => {
  const delta = e.deltaY < 0 ? 0.1 : -0.1;
  zoom.value = Math.max(0.55, Math.min(2.1, +(zoom.value + delta).toFixed(2)));
};

const adjustZoom = (delta) => {
  zoom.value = Math.max(0.55, Math.min(2.1, +(zoom.value + delta).toFixed(2)));
};

const resetView = () => {
  angleX.value = INITIAL_ANGLE_X;
  angleY.value = INITIAL_ANGLE_Y;
  zoom.value = 1.0;
  velX = 0;
  velY = 0;
};

const toggleAutoOrbit = () => {
  autoOrbit.value = !autoOrbit.value;
};

onMounted(() => {
  if (prefersReducedMotion()) {
    autoOrbit.value = false;
  }
  updateCanvasSize();
  if (typeof ResizeObserver !== 'undefined' && containerRef.value) {
    resizeObserver = new ResizeObserver(updateCanvasSize);
    resizeObserver.observe(containerRef.value);
  }
  rafId = requestAnimationFrame(animate);
});

onBeforeUnmount(() => {
  if (rafId) cancelAnimationFrame(rafId);
  resizeObserver?.disconnect();
});
</script>

