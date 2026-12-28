import { defineStore } from 'pinia';
import { transaksiService } from '../services/transaksiService';

let inflightRequest = null;

export const useStockAlertStore = defineStore('stockAlert', {
  state: () => ({
    ringkasan: {
      total_jenis_barang: 0,
      total_stok_kg: 0,
      stok_aman: 0,
      peringatan: 0,
      kritis: 0,
      belum_diatur: 0,
    },
    alerts: [],
    loading: false,
    error: null,
    lastFetchedAt: null,
  }),

  getters: {
    activeCount: (state) => (Number(state.ringkasan.peringatan) || 0) + (Number(state.ringkasan.kritis) || 0),
    hasAlerts: (state) => (Number(state.ringkasan.peringatan) || 0) + (Number(state.ringkasan.kritis) || 0) > 0,
    latestAlerts: (state) => state.alerts.slice(0, 5),
  },

  actions: {
    async fetchRingkasan({ force = false } = {}) {
      if (inflightRequest && !force) return inflightRequest;

      this.loading = true;
      this.error = null;

      inflightRequest = transaksiService.getRingkasanStok()
        .then((res) => {
          const data = res.data?.data || {};
          this.ringkasan = { ...this.ringkasan, ...(data.ringkasan || {}) };
          this.alerts = Array.isArray(data.peringatan) ? data.peringatan : [];
          this.lastFetchedAt = Date.now();
          return data;
        })
        .catch((err) => {
          this.error = err.response?.data?.message || 'Gagal memuat status stok.';
          return null;
        })
        .finally(() => {
          this.loading = false;
          inflightRequest = null;
        });

      return inflightRequest;
    },

    reset() {
      this.ringkasan = {
        total_jenis_barang: 0,
        total_stok_kg: 0,
        stok_aman: 0,
        peringatan: 0,
        kritis: 0,
        belum_diatur: 0,
      };
      this.alerts = [];
      this.error = null;
      this.lastFetchedAt = null;
    },
  },
});
