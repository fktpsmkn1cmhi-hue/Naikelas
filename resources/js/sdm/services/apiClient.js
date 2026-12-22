import axios from 'axios';

const STORAGE_TOKEN_KEY = 'sdm_roadmap_token';

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(STORAGE_TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const data = error.response.data || {};
      const apiError = new Error(data.message || 'Terjadi kesalahan pada server.');
      apiError.code = data.code || 'UNKNOWN_ERROR';
      apiError.status = error.response.status;
      apiError.errors = data.errors || {};
      return Promise.reject(apiError);
    }
    if (error.request) {
      const netError = new Error('Tidak dapat terhubung ke server. Periksa koneksi internetmu.');
      netError.code = 'NETWORK_ERROR';
      netError.status = 0;
      return Promise.reject(netError);
    }
    return Promise.reject(error);
  },
);

/**
 * @deprecated Gunakan apiClient langsung. Tersedia untuk backward-compat sementara.
 */
export function simulateNetworkDelay(minMs = 500, maxMs = 800) {
  const delay = Math.floor(Math.random() * (maxMs - minMs + 1)) + minMs;
  return new Promise((resolve) => setTimeout(resolve, delay));
}
