import axios from 'axios';

/**
 * Konfigurasi Axios terpusat.
 * Saat backend Laravel sudah siap, aktifkan baseURL ini dan ganti pemanggilan mock
 * di dalam folder src/services/* menjadi apiClient.get / apiClient.post.
 */
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('sdm_roadmap_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Helper simulasi delay jaringan (500 - 800 ms) agar state loading selalu teruji.
 */
export function simulateNetworkDelay(minMs = 500, maxMs = 800) {
  const delay = Math.floor(Math.random() * (maxMs - minMs + 1)) + minMs;
  return new Promise((resolve) => setTimeout(resolve, delay));
}
