import api from './api';

export const pengolahanService = {
  getOpsi: () => api.get('/pengolahan/opsi'),
  getAll: (params) => api.get('/pengolahan', { params }),
  getById: (id) => api.get(`/pengolahan/${id}`),
  create: (data) => api.post('/pengolahan', data),
  konfirmasi: (id) => api.put(`/pengolahan/${id}/konfirmasi`),
};
