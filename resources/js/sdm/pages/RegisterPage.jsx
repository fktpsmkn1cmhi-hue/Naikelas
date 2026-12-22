import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import PixelWindow from '../components/PixelWindow';
import Button from '../components/Button';
import Mascot from '../components/Mascot';
import GoogleButton from '../components/GoogleButton';
import { DocumentIcon } from '../components/OfficeIcons';

export default function RegisterPage() {
  const { register } = useApp();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    status: 'Siswa SMK',
    email: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const googleError = new URLSearchParams(window.location.search).get('error');
  const googlePesan =
    googleError === 'google'
      ? 'Pendaftaran Google gagal. Coba lagi.'
      : googleError === 'google_email'
        ? 'Email Google kamu belum terverifikasi.'
        : '';
  const error = formError || googlePesan;

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setLoading(true);
    try {
      await register(form);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setFormError(err.message || 'Gagal mendaftar. Coba periksa isianmu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8 page-enter">
      <div className="w-full max-w-md space-y-5">
        <div className="text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-2 font-pixel text-xl"
            style={{ color: 'var(--ink-primary)' }}
          >
            <DocumentIcon className="w-5 h-5" />
            <span>Naikelas</span>
          </Link>
        </div>

        <PixelWindow
          title="register_akun_baru.doc"
          tone="mint"
          icon={<DocumentIcon className="w-4 h-4" />}
          bodyClassName="p-5 sm:p-6"
        >
          <div
            className="flex items-center gap-3 mb-5 p-3.5 rounded-[8px]"
            style={{
              backgroundColor: 'var(--manila-tint)',
              boxShadow: '0 0 0 1px var(--hairline-subtle)',
            }}
          >
            <Mascot mood="happy" size={54} floating={false} />
            <div className="text-xs sm:text-sm" style={{ color: 'var(--ink-secondary)' }}>
              <strong className="block" style={{ color: 'var(--ink-primary)' }}>
                Buat meja belajarmu sendiri
              </strong>
              Daftar gratis untuk mulai survei kemampuan dan menyusun roadmap siap kerja.
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 p-3 rounded-[8px] text-xs sm:text-sm"
              style={{
                backgroundColor: 'var(--stamp-blush-bg)',
                color: 'var(--stamp-blush-ink)',
                boxShadow: '0 0 0 1px var(--stamp-blush-border)',
              }}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label
                htmlFor="reg-name"
                className="block text-sm font-semibold mb-1.5"
                style={{ color: 'var(--ink-primary)' }}
              >
                Nama Lengkap
              </label>
              <input
                id="reg-name"
                type="text"
                required
                autoComplete="name"
                value={form.name}
                onChange={handleChange('name')}
                placeholder="Contoh: Siti Rahmawati"
                className="y2k-input"
              />
            </div>

            <div>
              <label
                htmlFor="reg-status"
                className="block text-sm font-semibold mb-1.5"
                style={{ color: 'var(--ink-primary)' }}
              >
                Status Saat Ini
              </label>
              <select
                id="reg-status"
                value={form.status}
                onChange={handleChange('status')}
                className="y2k-input"
              >
                <option value="Siswa SMK">Siswa SMK</option>
                <option value="Siswa SMA">Siswa SMA</option>
                <option value="Fresh Graduate">Fresh Graduate</option>
                <option value="Sedang Mencari Kerja">Sedang Mencari Kerja</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="block text-sm font-semibold mb-1.5"
                style={{ color: 'var(--ink-primary)' }}
              >
                Email
              </label>
              <input
                id="reg-email"
                type="email"
                required
                autoComplete="email"
                value={form.email}
                onChange={handleChange('email')}
                placeholder="nama@email.com"
                className="y2k-input"
              />
            </div>

            <div>
              <label
                htmlFor="reg-password"
                className="block text-sm font-semibold mb-1.5"
                style={{ color: 'var(--ink-primary)' }}
              >
                Kata Sandi
              </label>
              <input
                id="reg-password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={form.password}
                onChange={handleChange('password')}
                placeholder="Minimal 8 karakter"
                className="y2k-input"
              />
            </div>

            <Button type="submit" variant="primary" fullWidth loading={loading} className="mt-1">
              Buat Akun & Mulai
            </Button>
          </form>

          <div className="auth-divider">atau</div>
          <GoogleButton label="Daftar dengan Google" />

          <p className="text-center text-xs sm:text-sm mt-5 mb-0" style={{ color: 'var(--ink-secondary)' }}>
            Sudah punya akun?{' '}
            <Link to="/login" className="font-semibold underline" style={{ color: 'var(--accent-ink)' }}>
              Masuk di sini
            </Link>
          </p>
        </PixelWindow>
      </div>
    </div>
  );
}