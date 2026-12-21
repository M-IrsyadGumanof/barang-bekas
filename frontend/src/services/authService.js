import api from './api';

export const authService = {
  async login(username, password) {
    const response = await api.post('/auth/login', { username, password });
    return response.data;
  },
  async getProfile() {
    const response = await api.get('/auth/profile');
    return response.data;
  },
  async updateProfile(data) {
    const response = await api.put('/auth/profile', data);
    return response.data;
  }
};

