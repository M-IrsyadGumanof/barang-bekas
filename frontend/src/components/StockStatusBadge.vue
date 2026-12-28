<template>
  <span class="glass-badge text-[10px]" :class="badgeClass">
    <span class="w-1.5 h-1.5 rounded-full" :class="dotClass"></span>
    {{ label }}
  </span>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  status: {
    type: String,
    default: 'Belum Diatur'
  }
});

const label = computed(() => props.status || 'Belum Diatur');

const badgeClass = computed(() => {
  switch (props.status) {
    case 'Aman': return 'glass-badge-emerald';
    case 'Peringatan': return 'glass-badge-amber';
    case 'Kritis': return 'glass-badge-rose';
    default: return 'glass-badge-slate';
  }
});

const dotClass = computed(() => {
  switch (props.status) {
    case 'Aman': return 'bg-emerald-500';
    case 'Peringatan': return 'bg-amber-500';
    case 'Kritis': return 'bg-rose-500';
    default: return 'bg-slate-400';
  }
});
</script>
