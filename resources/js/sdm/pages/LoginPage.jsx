import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import PixelWindow from '../components/PixelWindow';
import Button from '../components/Button';
import Mascot from '../components/Mascot';
import { ComputerIcon } from '../components/OfficeIcons';

export default function LoginPage() {
  const { login } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  const [email, setEmail] = useState('budi.smk@example.com');
  const [password, setPassword] = useState('123456');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login({ email, password });
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Gagal masuk. Periksa kembali data kamu.');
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
            style={{ color: 'var(--stapler-ink)' }}
          >
            <ComputerIcon className="w-5 h-5" />
            <span>SDM Roadmap</span>
          </Link>
        </div>

        <PixelWindow
          title="login_meja_kerja.exe"
          tone="blue"
          icon={<ComputerIcon className="w-4 h-4" />}
          statusLeft="Mode simulasi lokal"
          statusRight="Akun Demo Siap"
          bodyClassName="p-5 sm:p-6"
        >
          <div className="y2k-panel flex items-center gap-3 mb-5 p-3.5">
            <Mascot mood="greeting" size={52} />
            <div className="text-xs sm:text-sm" style={{ color: 'var(--graphite-secondary)' }}>
              <strong className="block" style={{ color: 'var(--stapler-ink)' }}>
                Masuk ke meja kerjamu
              </strong>
              Akun demo sudah terisi otomatis agar kamu bisa langsung mencoba seluruh tahap.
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

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-sm font-semibold mb-1.5"
                style={{ color: 'var(--stapler-ink)' }}
              >
                Email
              </label>
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="y2k-input"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-sm font-semibold mb-1.5"
                style={{ color: 'var(--stapler-ink)' }}
              >
                Kata Sandi
              </label>
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 4 karakter"
                className="y2k-input"
              />
            </div>

            <Button type="submit" variant="primary" fullWidth loading={loading}>
              Masuk ke Dashboard
            </Button>
          </form>

          <p className="text-center text-xs sm:text-sm mt-5 mb-0" style={{ color: 'var(--graphite-secondary)' }}>
            Belum punya akun?{' '}
            <Link to="/register" className="font-semibold underline" style={{ color: 'var(--folder-sky-ink)' }}>
              Daftar sekarang
            </Link>
          </p>
        </PixelWindow>
      </div>
    </div>
  );
}
