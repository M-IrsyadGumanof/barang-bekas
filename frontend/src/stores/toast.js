import { defineStore } from 'pinia';
import { ref } from 'vue';

const labels = {
  success: 'Berhasil',
  error: 'Gagal',
  info: 'Informasi',
  warning: 'Perhatian'
};

const timers = new Map();
let nextId = 1;

export const useToastStore = defineStore('toast', () => {
  const toasts = ref([]);

  const remove = (id) => {
    const timer = timers.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.delete(id);
    }
    toasts.value = toasts.value.filter(toast => toast.id !== id);
  };

  const push = ({ type = 'info', title, message, duration }) => {
    if (!message) return null;

    const id = nextId++;
    const resolvedDuration = duration ?? (type === 'error' ? 6000 : 4000);

    toasts.value.push({
      id,
      type,
      title: title || labels[type] || labels.info,
      message
    });

    while (toasts.value.length > 5) {
      const oldest = toasts.value[0];
      if (oldest) remove(oldest.id);
    }

    if (resolvedDuration > 0) {
      timers.set(id, setTimeout(() => remove(id), resolvedDuration));
    }

    return id;
  };

  const success = (message, title) => push({ type: 'success', title, message });
  const error = (message, title) => push({ type: 'error', title, message });
  const info = (message, title) => push({ type: 'info', title, message });
  const warning = (message, title) => push({ type: 'warning', title, message });

  const clear = () => {
    timers.forEach(timer => clearTimeout(timer));
    timers.clear();
    toasts.value = [];
  };

  return {
    toasts,
    push,
    success,
    error,
    info,
    warning,
    remove,
    clear
  };
});
