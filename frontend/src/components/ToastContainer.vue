<template>
  <Teleport to="body">
    <div class="fixed inset-x-4 top-4 sm:inset-x-auto sm:right-6 sm:top-6 z-[100] pointer-events-none">
      <TransitionGroup
        name="toast"
        tag="div"
        class="flex w-full sm:w-[22rem] flex-col gap-2.5"
      >
        <div
          v-for="toast in toastStore.toasts"
          :key="toast.id"
          :role="toast.type === 'error' ? 'alert' : 'status'"
          class="pointer-events-auto w-full rounded-2xl border p-3.5 shadow-xl backdrop-blur-xl flex items-start gap-3"
          :class="toneClass(toast.type)"
        >
          <div
            class="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
            :class="iconWrapClass(toast.type)"
          >
            <component :is="iconFor(toast.type)" class="w-4 h-4" />
          </div>

          <div class="min-w-0 flex-1 pt-0.5">
            <p class="text-xs font-extrabold text-slate-900">{{ toast.title }}</p>
            <p class="text-[11px] leading-relaxed text-slate-600 mt-0.5 break-words whitespace-pre-line">
              {{ toast.message }}
            </p>
          </div>

          <button
            type="button"
            @click="toastStore.remove(toast.id)"
            class="p-1 -mr-1 -mt-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-white/70 transition cursor-pointer"
            aria-label="Tutup notifikasi"
          >
            <X class="w-3.5 h-3.5" />
          </button>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<script setup>
import { useToastStore } from '../stores/toast';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-vue-next';

const toastStore = useToastStore();

const iconFor = (type) => {
  if (type === 'success') return CheckCircle2;
  if (type === 'error') return XCircle;
  if (type === 'warning') return AlertTriangle;
  return Info;
};

const toneClass = (type) => {
  if (type === 'success') return 'border-emerald-200 bg-white/95';
  if (type === 'error') return 'border-rose-200 bg-rose-50/95';
  if (type === 'warning') return 'border-amber-200 bg-amber-50/95';
  return 'border-sky-200 bg-sky-50/95';
};

const iconWrapClass = (type) => {
  if (type === 'success') return 'bg-emerald-100 text-emerald-600';
  if (type === 'error') return 'bg-rose-100 text-rose-600';
  if (type === 'warning') return 'bg-amber-100 text-amber-600';
  return 'bg-sky-100 text-sky-600';
};
</script>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition: all 0.2s ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateX(16px) scale(0.98);
}

.toast-move {
  transition: transform 0.2s ease;
}
</style>
