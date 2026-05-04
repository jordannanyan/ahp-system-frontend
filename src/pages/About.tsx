import { useState, type FormEvent } from 'react';
import { authApi } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function About() {
  const { user } = useAuth();
  const [oldPwd, setOldPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );
  const [submitting, setSubmitting] = useState(false);

  const handleChangePwd = async (e: FormEvent) => {
    e.preventDefault();
    setMsg(null);
    if (newPwd !== confirmPwd) {
      setMsg({ type: 'err', text: 'Konfirmasi password tidak cocok.' });
      return;
    }
    if (newPwd.length < 6) {
      setMsg({ type: 'err', text: 'Password baru minimal 6 karakter.' });
      return;
    }
    setSubmitting(true);
    try {
      await authApi.changePassword(oldPwd, newPwd);
      setMsg({ type: 'ok', text: 'Password berhasil diubah.' });
      setOldPwd('');
      setNewPwd('');
      setConfirmPwd('');
    } catch (err) {
      setMsg({ type: 'err', text: (err as Error).message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h2>Tentang Sistem</h2>
      </div>

      <div className="card">
        <h3>Pengembangan Sistem Pendukung Keputusan</h3>
        <h4>
          Metode Analytical Hierarchy Process (AHP) untuk Seleksi Peserta
          Program Pertukaran Pemuda pada Dinas Pemuda dan Olahraga Provinsi
          Kalimantan Tengah
        </h4>
        <p>
          Aplikasi ini merupakan implementasi Sistem Pendukung Keputusan (SPK)
          berbasis web dengan metode <strong>Analytical Hierarchy Process
          (AHP)</strong>. Dikembangkan untuk membantu proses seleksi peserta
          program pertukaran pemuda agar lebih objektif, transparan,
          sistematis, dan dapat dipertanggungjawabkan.
        </p>
      </div>

      <div className="card">
        <h3>Penyusun</h3>
        <p>
          <strong>Muhammad Ferdy Ridwan Syahbana</strong>
          <br />
          NIM: 193130503079
          <br />
          Jurusan Teknik Informatika
          <br />
          Fakultas Teknik
          <br />
          Universitas Palangka Raya
        </p>
      </div>

      <div className="card">
        <h3>Teknologi yang Digunakan</h3>
        <h4>Frontend</h4>
        <ul>
          <li><strong>React 18</strong> + <strong>TypeScript</strong> + <strong>Vite</strong></li>
          <li><strong>React Router</strong> untuk routing SPA</li>
        </ul>
        <h4>Backend</h4>
        <ul>
          <li><strong>Node.js</strong> + <strong>Express</strong> + <strong>TypeScript</strong></li>
          <li><strong>MySQL</strong> via XAMPP (mysql2)</li>
          <li><strong>JWT</strong> untuk autentikasi</li>
          <li><strong>bcryptjs</strong> untuk hashing password</li>
        </ul>
      </div>

      <div className="card">
        <h3>Pembagian Role</h3>
        <table className="data-table">
          <thead>
            <tr>
              <th>Role</th>
              <th>Hak Akses</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><span className="role-badge role-admin">admin</span></td>
              <td>Full access — kelola users, kriteria, peserta, perbandingan, hasil</td>
            </tr>
            <tr>
              <td><span className="role-badge role-penilai">penilai</span></td>
              <td>Kelola kriteria, peserta, perbandingan, lihat hasil</td>
            </tr>
            <tr>
              <td><span className="role-badge role-pimpinan">pimpinan</span></td>
              <td>Hanya melihat hasil ranking peserta (read-only)</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="card">
        <h3>Tahapan Metode AHP</h3>
        <ol>
          <li>Menentukan tujuan keputusan.</li>
          <li>Menyusun struktur hierarki (tujuan → kriteria → alternatif).</li>
          <li>Menyusun matriks perbandingan berpasangan antar kriteria.</li>
          <li>Normalisasi matriks → bobot prioritas (eigenvector).</li>
          <li>Menghitung Consistency Index (CI) dan Consistency Ratio (CR).</li>
          <li>Menghitung skor & ranking alternatif.</li>
        </ol>
      </div>

      <div className="card">
        <h3>Ganti Password — {user?.username}</h3>
        <form onSubmit={handleChangePwd} className="form" style={{ maxWidth: 400 }}>
          {msg && (
            <div
              className={msg.type === 'ok' ? 'alert alert-success' : 'alert alert-warning'}
            >
              {msg.text}
            </div>
          )}
          <div className="form-group">
            <label>Password Lama *</label>
            <input
              type="password"
              value={oldPwd}
              onChange={(e) => setOldPwd(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>Password Baru *</label>
            <input
              type="password"
              value={newPwd}
              onChange={(e) => setNewPwd(e.target.value)}
              minLength={6}
              required
            />
          </div>
          <div className="form-group">
            <label>Konfirmasi Password Baru *</label>
            <input
              type="password"
              value={confirmPwd}
              onChange={(e) => setConfirmPwd(e.target.value)}
              minLength={6}
              required
            />
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Menyimpan...' : 'Ubah Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
