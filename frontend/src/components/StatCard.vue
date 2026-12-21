<template>
  <div class="glass-surface rounded-2xl p-5 hover:bg-white/75 hover:shadow-lg hover:ring-1 hover:ring-emerald-200/80 hover:-translate-y-0.5 transition-all duration-200 relative overflow-hidden group">
    <!-- Top subtle accent -->
    <div class="absolute top-0 inset-x-0 h-1 opacity-85 group-hover:opacity-100 transition-opacity" :class="topBarClass"></div>

    <div class="flex items-start justify-between gap-3">
      <div>
        <span class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">{{ title }}</span>
        <div class="text-2xl sm:text-[26px] font-extrabold font-display text-emerald-950 mt-1.5 tracking-tight font-mono">
          {{ value }}
        </div>
      </div>

      <div 
        class="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-300 shadow-sm"
        :class="colorClass"
      >
        <component :is="icon" class="w-5 h-5" />
      </div>
    </div>

    <div class="mt-3 pt-2.5 border-t border-emerald-500/10 flex items-center justify-between gap-2">
      <p v-if="subtitle" class="text-[11px] text-slate-500 font-medium">{{ subtitle }}</p>
      <span 
        v-if="badge" 
        class="text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0"
        :class="badgeClass"
      >
        {{ badge }}
      </span>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  title: String,
  value: [String, Number],
  subtitle: String,
  badge: String,
  icon: Object,
  color: {
    type: String,
    default: 'emerald' // emerald, blue, amber, teal, rose
  }
});

const colorClass = computed(() => {
  switch (props.color) {
    case 'blue': return 'bg-sky-100 text-sky-600';
    case 'amber': return 'bg-amber-100 text-amber-600';
    case 'teal': return 'bg-teal-100 text-teal-600';
    case 'rose': return 'bg-rose-100 text-rose-600';
    default: return 'bg-emerald-100 text-emerald-600';
  }
});

const topBarClass = computed(() => {
  switch (props.color) {
    case 'blue': return 'bg-gradient-to-r from-sky-400 to-blue-500';
    case 'amber': return 'bg-gradient-to-r from-amber-400 to-orange-400';
    case 'teal': return 'bg-gradient-to-r from-teal-400 to-emerald-500';
    case 'rose': return 'bg-gradient-to-r from-rose-400 to-pink-500';
    default: return 'bg-gradient-to-r from-emerald-400 to-teal-500';
  }
});

const badgeClass = computed(() => {
  switch (props.color) {
    case 'blue': return 'bg-sky-50 text-sky-700';
    case 'amber': return 'bg-amber-50 text-amber-700';
    case 'teal': return 'bg-teal-50 text-teal-700';
    case 'rose': return 'bg-rose-50 text-rose-700';
    default: return 'bg-emerald-50 text-emerald-700';
  }
});
</script>
