import axios from 'axios';

const STORAGE_TOKEN_KEY = 'sdm_roadmap_token';
const SESSION_EXPIRED_KEY = 'naikelas_session_expired_msg';

function csrfToken() {
  return document.querySelector('meta[name="csrf-token"]')?.content ?? '';
}

function redirectToLoginOnExpiredSession() {
  localStorage.removeItem(STORAGE_TOKEN_KEY);
  try {
    sessionStorage.setItem(
      SESSION_EXPIRED_KEY,
      'Sesi login kamu sudah habis. Silakan masuk kembali untuk melanjutkan.'
    );
  } catch {
    // Abaikan jika sessionStorage tidak tersedia
  }

  if (
    typeof window !== 'undefined' &&
    !window.location.pathname.startsWith('/login') &&
    !window.location.pathname.startsWith('/register')
  ) {
    window.location.assign('/login?reason=session_expired');
  }
}

/**
 * Konfigurasi Axios terpusat untuk /api/* (Laravel Sanctum Stateful SPA + Bearer fallback).
 * Mengirim cookie sesi same-origin (withCredentials: true) dan CSRF token pada request non-GET.
 * TIDAK ADA API key atau secret yang disimpan di frontend.
 */
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 150000,
  withCredentials: true,
  xsrfCookieName: 'XSRF-TOKEN',
  xsrfHeaderName: 'X-XSRF-TOKEN',
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(STORAGE_TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  const method = (config.method || 'get').toUpperCase();
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const csrf = csrfToken();
    if (csrf) {
      config.headers['X-CSRF-TOKEN'] = csrf;
    }
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;

    // Jika CSRF kedaluwarsa (419), ambil token CSRF baru sekali lalu ulangi request
    if (error.response?.status === 419 && original && !original._csrfRetried) {
      original._csrfRetried = true;
      try {
        const { data } = await axios.get('/auth/csrf', { withCredentials: true });
        if (data?.token) {
          original.headers['X-CSRF-TOKEN'] = data.token;
          const meta = document.querySelector('meta[name="csrf-token"]');
          if (meta) meta.setAttribute('content', data.token);
        }
        return apiClient(original);
      } catch {
        // Lanjut ke handler error di bawah
      }
    }

    // Jika 401 Unauthenticated, arahkan user ke halaman login dengan pesan jelas
    if (error.response?.status === 401) {
      redirectToLoginOnExpiredSession();
      const authErr = new Error('Sesi login kamu sudah habis. Mengarahkan ke halaman masuk...');
      authErr.code = 'UNAUTHENTICATED';
      authErr.status = 401;
      return Promise.reject(authErr);
    }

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
 */
export const sessionClient = axios.create({
  baseURL: '',
  timeout: 15000,
  withCredentials: true,
  xsrfCookieName: 'XSRF-TOKEN',
  xsrfHeaderName: 'X-XSRF-TOKEN',
  headers: {
    Accept: 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
});

sessionClient.interceptors.request.use((config) => {
  const method = (config.method || 'get').toUpperCase();
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    config.headers['X-CSRF-TOKEN'] = csrfToken();
  }
  return config;
});

sessionClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 419 && original && !original._csrfRetried) {
      original._csrfRetried = true;
      const { data } = await axios.get('/auth/csrf', { withCredentials: true });
      original.headers['X-CSRF-TOKEN'] = data.token;
      const meta = document.querySelector('meta[name="csrf-token"]');
      if (meta) meta.setAttribute('content', data.token);
      return sessionClient(original);
    }

    return Promise.reject(error);
  },
);

export function consumeSessionExpiredMessage() {
  try {
    const msg = sessionStorage.getItem(SESSION_EXPIRED_KEY);
    if (msg) {
      sessionStorage.removeItem(SESSION_EXPIRED_KEY);
      return msg;
    }
  } catch {
    // Abaikan
  }
  return '';
}

export function simulateNetworkDelay(minMs = 500, maxMs = 800) {
  const delay = Math.floor(Math.random() * (maxMs - minMs + 1)) + minMs;
  return new Promise((resolve) => setTimeout(resolve, delay));
}
