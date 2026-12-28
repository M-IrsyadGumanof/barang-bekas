import api from './api';

export const notifikasiService = {
  getAll: (params) => api.get('/notifikasi', { params }),
  getById: (id) => api.get(`/notifikasi/${id}`),
  tandaiDibaca: (id) => api.patch(`/notifikasi/${id}/baca`),
};
