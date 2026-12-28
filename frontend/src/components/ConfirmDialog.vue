<template>
  <Modal
    :is-open="confirmState.open"
    :title="confirmState.title"
    size="sm"
    @close="cancel"
  >
    <div class="flex items-start gap-3">
      <div
        class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
        :class="confirmState.variant === 'danger' ? 'bg-rose-100 text-rose-600' : 'bg-emerald-100 text-emerald-700'"
      >
        <AlertTriangle v-if="confirmState.variant === 'danger'" class="w-4 h-4" />
        <HelpCircle v-else class="w-4 h-4" />
      </div>
      <p class="text-xs text-slate-600 leading-relaxed whitespace-pre-line pt-1">
        {{ confirmState.message }}
      </p>
    </div>

    <template #footer>
      <button
        type="button"
        @click="cancel"
        class="glass-btn-ghost px-4 py-2 text-xs cursor-pointer"
      >
        {{ confirmState.cancelText }}
      </button>
      <button
        type="button"
        @click="accept"
        class="px-4 py-2 text-xs cursor-pointer"
        :class="confirmState.variant === 'danger' ? 'glass-btn-danger' : 'glass-btn-primary'"
      >
        {{ confirmState.confirmText }}
      </button>
    </template>
  </Modal>
</template>

<script setup>
import Modal from './Modal.vue';
import { AlertTriangle, HelpCircle } from 'lucide-vue-next';
import { confirmState, resolveConfirm } from '../services/confirm';

const cancel = () => resolveConfirm(false);
const accept = () => resolveConfirm(true);
</script>
