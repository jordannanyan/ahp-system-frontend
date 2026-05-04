import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { Role } from '../types';

interface NavItem {
  to: string;
  label: string;
  icon: string;
  roles?: Role[];
}

const allNavItems: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: '🏠' },
  { to: '/kriteria', label: 'Data Kriteria', icon: '📋', roles: ['admin', 'penilai'] },
  { to: '/alternatif', label: 'Data Peserta', icon: '👥', roles: ['admin', 'penilai'] },
  { to: '/perbandingan-kriteria', label: 'Perbandingan Kriteria', icon: '⚖️', roles: ['admin', 'penilai'] },
  { to: '/perbandingan-alternatif', label: 'Perbandingan Alternatif', icon: '🔄', roles: ['admin', 'penilai'] },
  { to: '/hasil', label: 'Hasil & Ranking', icon: '🏆' },
  { to: '/users', label: 'Manajemen User', icon: '🔐', roles: ['admin'] },
  { to: '/tentang', label: 'Tentang', icon: 'ℹ️' },
];

const ROLE_LABELS: Record<Role, string> = {
  admin: 'Administrator',
  penilai: 'Tim Penilai',
  pimpinan: 'Pimpinan',
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    if (confirm('Yakin ingin keluar dari sistem?')) {
      logout();
      navigate('/login', { replace: true });
    }
  };

  const visibleNavItems = allNavItems.filter(
    (it) => !it.roles || (user && it.roles.includes(user.role))
  );

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="logo">AHP</div>
          <div className="sidebar-title">
            <h1>SPK AHP</h1>
            <p>Seleksi Pertukaran Pemuda</p>
          </div>
        </div>

        <nav className="sidebar-nav">
          {visibleNavItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                isActive ? 'nav-link nav-link-active' : 'nav-link'
              }
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-user">
          <div className="user-info">
            <div className="user-avatar">
              {user?.full_name.charAt(0).toUpperCase()}
            </div>
            <div className="user-details">
              <div className="user-name">{user?.full_name}</div>
              <div className="user-role">
                {user ? ROLE_LABELS[user.role] : ''}
              </div>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout} title="Logout">
            ⏻ Keluar
          </button>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <h2>Sistem Pendukung Keputusan</h2>
            <p>Metode Analytical Hierarchy Process (AHP)</p>
          </div>
          <div className="topbar-user">
            <span className={`role-badge role-${user?.role}`}>
              {user ? ROLE_LABELS[user.role] : ''}
            </span>
            <span className="topbar-username">{user?.username}</span>
          </div>
        </header>
        <div className="content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
