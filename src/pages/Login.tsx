import { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { user, login, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return (
      <div className="full-loader">
        <div className="spinner" />
      </div>
    );
  }

  if (user) {
    const from = (location.state as { from?: Location })?.from?.pathname ?? '/';
    return <Navigate to={from} replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(username.trim(), password);
      navigate('/', { replace: true });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (u: string, p: string) => {
    setUsername(u);
    setPassword(p);
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo">AHP</div>
          <h1>SPK AHP</h1>
          <p>Sistem Pendukung Keputusan</p>
          <p className="login-subtitle">
            Seleksi Peserta Program Pertukaran Pemuda
            <br />
            Dispora Provinsi Kalimantan Tengah
          </p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {error && <div className="alert alert-warning">{error}</div>}

          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoFocus
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-block"
            disabled={submitting}
          >
            {submitting ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        <div className="login-demo">
          <p className="login-demo-title">Akun Demo (klik untuk isi otomatis):</p>
          <div className="demo-accounts">
            <button type="button" onClick={() => fillDemo('admin', 'password')}>
              <strong>admin</strong>
              <span>Full Access</span>
            </button>
            <button
              type="button"
              onClick={() => fillDemo('penilai', 'password')}
            >
              <strong>penilai</strong>
              <span>Tim Penilai</span>
            </button>
            <button
              type="button"
              onClick={() => fillDemo('pimpinan', 'password')}
            >
              <strong>pimpinan</strong>
              <span>Lihat Hasil</span>
            </button>
          </div>
        </div>
      </div>

      <div className="login-footer">
        <p>© 2026 Muhammad Ferdy Ridwan Syahbana — Universitas Palangka Raya</p>
      </div>
    </div>
  );
}
