import { Link } from 'react-router-dom';
import { useAHP } from '../context/AHPContext';
import { useAuth } from '../context/AuthContext';
import { calculateAHP } from '../utils/ahp';

export default function Dashboard() {
  const { criteria, alternatives, criteriaMatrix, loading } = useAHP();
  const { user, canEdit } = useAuth();

  const criteriaResult = calculateAHP(criteriaMatrix);

  const stats = [
    { label: 'Jumlah Kriteria', value: criteria.length, icon: '📋', color: '#1e40af' },
    { label: 'Jumlah Peserta', value: alternatives.length, icon: '👥', color: '#0891b2' },
    {
      label: 'CR Kriteria',
      value: criteriaMatrix.length > 0 ? criteriaResult.cr.toFixed(4) : '-',
      icon: '⚖️',
      color: criteriaResult.consistent ? '#059669' : '#dc2626',
    },
    {
      label: 'Status Konsistensi',
      value: criteriaMatrix.length > 0 && criteriaResult.consistent ? 'Konsisten' : criteriaMatrix.length > 0 ? 'Tidak Konsisten' : '-',
      icon: criteriaResult.consistent ? '✅' : '⚠️',
      color: criteriaResult.consistent ? '#059669' : '#dc2626',
    },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Dashboard</h2>
          <p>
            Selamat datang, <strong>{user?.full_name}</strong>{' '}
            <span className={`role-badge role-${user?.role}`}>{user?.role}</span>
          </p>
          <p>
            Sistem Pendukung Keputusan untuk seleksi peserta Program Pertukaran
            Pemuda — Dispora Provinsi Kalimantan Tengah, dengan metode{' '}
            <strong>Analytical Hierarchy Process (AHP)</strong>.
          </p>
        </div>
      </div>

      {loading && <div className="card">Memuat data...</div>}

      <div className="stats-grid">
        {stats.map((s) => (
          <div className="stat-card" key={s.label}>
            <div className="stat-icon" style={{ background: s.color }}>
              {s.icon}
            </div>
            <div>
              <div className="stat-label">{s.label}</div>
              <div className="stat-value" style={{ color: s.color }}>
                {s.value}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        <h3>Alur Penggunaan Sistem</h3>
        <ol className="steps-list">
          {canEdit && (
            <>
              <li>
                <strong>Kelola Data Kriteria</strong> —{' '}
                <Link to="/kriteria">Kelola Kriteria →</Link>
              </li>
              <li>
                <strong>Kelola Data Peserta</strong> —{' '}
                <Link to="/alternatif">Kelola Peserta →</Link>
              </li>
              <li>
                <strong>Perbandingan Berpasangan Kriteria</strong> —{' '}
                <Link to="/perbandingan-kriteria">Mulai Perbandingan →</Link>
              </li>
              <li>
                <strong>Perbandingan Alternatif per Kriteria</strong> —{' '}
                <Link to="/perbandingan-alternatif">Mulai Perbandingan →</Link>
              </li>
            </>
          )}
          <li>
            <strong>Lihat Hasil Ranking</strong> —{' '}
            <Link to="/hasil">Lihat Hasil →</Link>
          </li>
        </ol>
        {!canEdit && (
          <div className="alert alert-info">
            Akun Anda dengan role <strong>{user?.role}</strong> hanya memiliki
            akses untuk melihat hasil ranking peserta.
          </div>
        )}
      </div>

      <div className="card">
        <h3>Daftar Kriteria Seleksi</h3>
        <table className="data-table">
          <thead>
            <tr>
              <th style={{ width: 70 }}>Kode</th>
              <th>Nama Kriteria</th>
              <th>Deskripsi</th>
            </tr>
          </thead>
          <tbody>
            {criteria.map((c) => (
              <tr key={c.id}>
                <td>
                  <span className="badge">{c.code}</span>
                </td>
                <td>
                  <strong>{c.name}</strong>
                </td>
                <td>{c.description}</td>
              </tr>
            ))}
            {criteria.length === 0 && !loading && (
              <tr>
                <td colSpan={3} className="empty">
                  Belum ada kriteria.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
