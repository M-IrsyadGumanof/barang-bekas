import { reactive } from 'vue';

const defaults = {
  title: 'Konfirmasi',
  message: '',
  confirmText: 'Ya, Lanjutkan',
  cancelText: 'Batal',
  variant: 'primary'
};

export const confirmState = reactive({
  ...defaults,
  open: false
});

let resolver = null;

export const confirmDialog = (options = {}) => {
  if (resolver) {
    resolver(false);
    resolver = null;
  }

  Object.assign(confirmState, defaults, options, { open: true });

  return new Promise(resolve => {
    resolver = resolve;
  });
};

export const resolveConfirm = (result) => {
  const current = resolver;
  resolver = null;
  confirmState.open = false;
  if (current) current(result);
};
