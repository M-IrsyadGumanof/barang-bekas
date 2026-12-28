import api from './api';

export const authService = {
  async login(username, password, expectedRole) {
    const response = await api.post('/auth/login', {
      username,
      password,
      expected_role: expectedRole
    });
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

