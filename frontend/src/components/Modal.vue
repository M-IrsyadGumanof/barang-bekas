<template>
  <Teleport to="body">
    <div 
      v-if="isOpen" 
      class="fixed inset-0 z-50 overflow-y-auto bg-emerald-950/35 backdrop-blur-sm flex items-center justify-center p-4"
      @click.self="$emit('close')"
      role="dialog"
      aria-modal="true"
    >
      <div 
        class="glass-panel rounded-2xl w-full overflow-hidden transform transition-all animate-fade-in-up"
        :class="maxWidthClass"
      >
        <!-- Modal Header -->
        <div class="px-6 py-4 border-b border-emerald-500/15 bg-white/30 flex items-center justify-between">
          <h3 class="text-base font-bold font-display text-emerald-950">{{ title }}</h3>
          <button 
            @click="$emit('close')" 
            class="p-1.5 rounded-lg text-slate-500 hover:text-emerald-800 hover:bg-emerald-50/80 transition cursor-pointer"
            aria-label="Tutup"
          >
            <X class="w-4 h-4" />
          </button>
        </div>

        <!-- Modal Body -->
        <div class="px-6 py-4 max-h-[75vh] overflow-y-auto">
          <slot />
        </div>

        <!-- Modal Footer -->
        <div v-if="$slots.footer" class="px-6 py-3.5 bg-emerald-50/45 border-t border-emerald-500/15 flex items-center justify-end gap-2">
          <slot name="footer" />
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { computed } from 'vue';
import { X } from 'lucide-vue-next';

const props = defineProps({
  isOpen: Boolean,
  title: String,
  size: {
    type: String,
    default: 'md' // sm, md, lg, xl
  }
});

defineEmits(['close']);

const maxWidthClass = computed(() => {
  switch (props.size) {
    case 'sm': return 'max-w-sm';
    case 'lg': return 'max-w-2xl';
    case 'xl': return 'max-w-4xl';
    default: return 'max-w-md';
  }
});
</script>

