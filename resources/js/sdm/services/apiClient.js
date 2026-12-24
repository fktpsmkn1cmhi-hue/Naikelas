import axios from 'axios';

const STORAGE_TOKEN_KEY = 'sdm_roadmap_token';

/**
 * Konfigurasi Axios terpusat.
 * Menggunakan jalur relatif '/api' secara default agar bebas masalah CORS
 * baik saat diakses via http://localhost:8000 maupun http://127.0.0.1:8000.
 * TIDAK ADA API key atau secret yang disimpan di frontend.
 */
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 35000,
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
 * Client untuk rute sesi Laravel (/auth/*) yang hidup di routes/web.php.
 * Memakai cookie sesi same-origin dan token CSRF untuk permintaan
 * non-GET, sehingga login/logout tidak butuh token JWT di frontend.
 */
export const sessionClient = axios.create({
  baseURL: '',
  timeout: 15000,
  withCredentials: true,
  headers: {
    Accept: 'application/json',
  },
});

function csrfToken() {
  return document.querySelector('meta[name="csrf-token"]')?.content ?? '';
}

sessionClient.interceptors.request.use((config) => {
  const method = (config.method || 'get').toUpperCase();
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    config.headers['X-CSRF-TOKEN'] = csrfToken();
  }
  return config;
});

/**
 * Jika CSRF kedaluwarsa (mis. setelah logout atau sesi baru),
 * ambil token baru sekali, lalu ulangi permintaan yang gagal.
 */
sessionClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 419 && original && !original._csrfRetried) {
      original._csrfRetried = true;
      const { data } = await axios.get('/auth/csrf', { withCredentials: true });
      original.headers['X-CSRF-TOKEN'] = data.token;
      return sessionClient(original);
    }

    return Promise.reject(error);
  },
);

/**
 * Helper simulasi delay jaringan (500 - 800 ms) untuk layanan mock lainnya.
 */
export function simulateNetworkDelay(minMs = 500, maxMs = 800) {
  const delay = Math.floor(Math.random() * (maxMs - minMs + 1)) + minMs;
  return new Promise((resolve) => setTimeout(resolve, delay));
}
