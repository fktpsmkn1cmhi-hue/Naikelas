import { simulateNetworkDelay } from './apiClient';

const STORAGE_USER_KEY = 'sdm_roadmap_user';
const STORAGE_TOKEN_KEY = 'sdm_roadmap_token';

export const authService = {
  async login({ email, password }) {
    await simulateNetworkDelay(550, 780);
    if (!email || !password || password.length < 4) {
      throw new Error('Email dan kata sandi minimal 4 karakter wajib diisi.');
    }

    const existing = JSON.parse(localStorage.getItem(STORAGE_USER_KEY) || 'null');
    const nameFromEmail = email.split('@')[0].replace(/[._-]/g, ' ');
    const formattedName = nameFromEmail
      .split(' ')
      .filter(Boolean)
      .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
      .join(' ');

    const user =
      existing && existing.email === email
        ? existing
        : {
            id: 'usr-101',
            name: formattedName || 'Peserta SDM',
            email,
            role: 'Peserta Siap Kerja',
            joinedAt: new Date().toISOString(),
          };

    localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(user));
    localStorage.setItem(STORAGE_TOKEN_KEY, 'mock-jwt-token-sdm-roadmap');
    return { user, token: 'mock-jwt-token-sdm-roadmap' };
  },

  async register({ name, email, password, status }) {
    await simulateNetworkDelay(600, 800);
    if (!name || !email || !password || password.length < 4) {
      throw new Error('Lengkapi nama, email valid, dan kata sandi minimal 4 karakter.');
    }

    const user = {
      id: `usr-${Date.now()}`,
      name: name.trim(),
      email: email.trim(),
      status: status || 'Siswa SMK/SMA',
      role: 'Peserta Siap Kerja',
      joinedAt: new Date().toISOString(),
    };

    localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(user));
    localStorage.setItem(STORAGE_TOKEN_KEY, 'mock-jwt-token-sdm-roadmap');
    return { user, token: 'mock-jwt-token-sdm-roadmap' };
  },

  async logout() {
    await simulateNetworkDelay(300, 450);
    localStorage.removeItem(STORAGE_TOKEN_KEY);
    return { success: true };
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
