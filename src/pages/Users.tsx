import { useEffect, useState } from 'react';
import { usersApi } from '../services/api';
import type { Role, User } from '../types';
import { useAuth } from '../context/AuthContext';

interface FormData {
  username: string;
  password: string;
  full_name: string;
  email: string;
  role: Role;
  is_active: boolean;
}

const emptyForm: FormData = {
  username: '',
  password: '',
  full_name: '',
  email: '',
  role: 'penilai',
  is_active: true,
};

const ROLE_LABELS: Record<Role, string> = {
  admin: 'Administrator',
  penilai: 'Tim Penilai',
  pimpinan: 'Pimpinan (View Only)',
};

export default function UsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [form, setForm] = useState<FormData>(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await usersApi.list();
      setUsers(res.data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setShowForm(true);
    setFormError(null);
  };

  const openEdit = (u: User) => {
    setEditing(u);
    setForm({
      username: u.username,
      password: '',
      full_name: u.full_name,
      email: u.email ?? '',
      role: u.role,
      is_active: u.is_active ?? true,
    });
    setShowForm(true);
    setFormError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFormError(null);
    try {
      if (editing) {
        const body: Parameters<typeof usersApi.update>[1] = {
          full_name: form.full_name,
          email: form.email,
          role: form.role,
          is_active: form.is_active,
        };
        if (form.password) body.password = form.password;
        await usersApi.update(editing.id, body);
      } else {
        if (!form.password) {
          setFormError('Password wajib diisi.');
          setSubmitting(false);
          return;
        }
        await usersApi.create({
          username: form.username,
          password: form.password,
          full_name: form.full_name,
          email: form.email || undefined,
          role: form.role,
        });
      }
      await load();
      setShowForm(false);
      setEditing(null);
    } catch (err) {
      setFormError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (u: User) => {
    if (!confirm(`Hapus user "${u.username}"?`)) return;
    try {
      await usersApi.remove(u.id);
      await load();
    } catch (err) {
      alert((err as Error).message);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Manajemen User</h2>
          <p>Kelola akun pengguna sistem dan role-nya.</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>
          + Tambah User
        </button>
      </div>

      {error && <div className="alert alert-warning">{error}</div>}

      {showForm && (
        <div className="card">
          <h3>{editing ? `Edit User: ${editing.username}` : 'Tambah User Baru'}</h3>
          <form onSubmit={handleSubmit} className="form">
            {formError && <div className="alert alert-warning">{formError}</div>}
            <div className="form-grid">
              <div className="form-group">
                <label>Username *</label>
                <input
                  type="text"
                  value={form.username}
                  onChange={(e) =>
                    setForm({ ...form, username: e.target.value })
                  }
                  disabled={!!editing}
                  required
                />
                {editing && (
                  <small className="text-muted">
                    Username tidak dapat diubah.
                  </small>
                )}
              </div>
              <div className="form-group">
                <label>
                  Password {editing ? '(kosongkan jika tidak diubah)' : '*'}
                </label>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  required={!editing}
                  minLength={6}
                  placeholder={editing ? '(tidak diubah)' : 'Minimal 6 karakter'}
                />
              </div>
              <div className="form-group">
                <label>Nama Lengkap *</label>
                <input
                  type="text"
                  value={form.full_name}
                  onChange={(e) =>
                    setForm({ ...form, full_name: e.target.value })
                  }
                  required
                />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Role *</label>
                <select
                  value={form.role}
                  onChange={(e) =>
                    setForm({ ...form, role: e.target.value as Role })
                  }
                  required
                >
                  <option value="admin">Administrator</option>
                  <option value="penilai">Tim Penilai</option>
                  <option value="pimpinan">Pimpinan (View Only)</option>
                </select>
              </div>
              {editing && (
                <div className="form-group">
                  <label>Status</label>
                  <select
                    value={form.is_active ? '1' : '0'}
                    onChange={(e) =>
                      setForm({ ...form, is_active: e.target.value === '1' })
                    }
                  >
                    <option value="1">Aktif</option>
                    <option value="0">Nonaktif</option>
                  </select>
                </div>
              )}
            </div>
            <div className="form-actions">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
              >
                {submitting ? 'Menyimpan...' : editing ? 'Simpan' : 'Tambah'}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setShowForm(false);
                  setEditing(null);
                }}
              >
                Batal
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="card">
        <h3>Daftar User ({users.length})</h3>
        {loading && <p>Memuat...</p>}
        <table className="data-table">
          <thead>
            <tr>
              <th>Username</th>
              <th>Nama Lengkap</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th style={{ width: 180 }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>
                  <strong>{u.username}</strong>
                  {currentUser?.id === u.id && (
                    <span className="text-muted"> (Anda)</span>
                  )}
                </td>
                <td>{u.full_name}</td>
                <td>{u.email ?? '-'}</td>
                <td>
                  <span className={`role-badge role-${u.role}`}>
                    {ROLE_LABELS[u.role]}
                  </span>
                </td>
                <td>
                  {u.is_active ? (
                    <span className="consistency-badge ok">Aktif</span>
                  ) : (
                    <span className="consistency-badge bad">Nonaktif</span>
                  )}
                </td>
                <td>
                  <button className="btn-sm btn-edit" onClick={() => openEdit(u)}>
                    Edit
                  </button>
                  {currentUser?.id !== u.id && (
                    <button
                      className="btn-sm btn-delete"
                      onClick={() => handleDelete(u)}
                    >
                      Hapus
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {users.length === 0 && !loading && (
              <tr>
                <td colSpan={6} className="empty">
                  Belum ada user.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
