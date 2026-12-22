import { apiClient } from './apiClient';

const STORAGE_USER_KEY = 'sdm_roadmap_user';
const STORAGE_TOKEN_KEY = 'sdm_roadmap_token';

export const authService = {
  async login({ email, password }) {
    const { data } = await apiClient.post('/login', { email, password });

    localStorage.setItem(STORAGE_TOKEN_KEY, data.token);
    localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(data.user));
    return data;
  },

  async register({ name, email, password, password_confirmation }) {
    const { data } = await apiClient.post('/register', {
      name,
      email,
      password,
      password_confirmation: password_confirmation || password,
    });

    localStorage.setItem(STORAGE_TOKEN_KEY, data.token);
    localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(data.user));
    return data;
  },

  async logout() {
    try {
      await apiClient.post('/logout');
    } finally {
      localStorage.removeItem(STORAGE_TOKEN_KEY);
      localStorage.removeItem(STORAGE_USER_KEY);
    }
    return { success: true };
  },

  async getUser() {
    const token = localStorage.getItem(STORAGE_TOKEN_KEY);
    if (!token) return null;

    try {
      const { data } = await apiClient.get('/me');
      localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(data));
      return data;
    } catch {
      localStorage.removeItem(STORAGE_TOKEN_KEY);
      localStorage.removeItem(STORAGE_USER_KEY);
      return null;
    }
  },

  getCurrentUser() {
    const token = localStorage.getItem(STORAGE_TOKEN_KEY);
    if (!token) return null;
    try {
      return JSON.parse(localStorage.getItem(STORAGE_USER_KEY) || 'null');
    } catch {
      return null;
    }
  },
};
