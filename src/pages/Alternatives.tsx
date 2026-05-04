import { useState } from 'react';
import { useAHP } from '../context/AHPContext';
import type { Alternative } from '../types';

interface FormData {
  name: string;
  asal_sekolah: string;
  umur: string;
  jenis_kelamin: 'L' | 'P' | '';
  nik: string;
}

const emptyForm: FormData = {
  name: '',
  asal_sekolah: '',
  umur: '',
  jenis_kelamin: '',
  nik: '',
};

export default function AlternativesPage() {
  const {
    alternatives,
    addAlternative,
    updateAlternative,
    deleteAlternative,
    loading,
    error,
  } = useAHP();
  const [editing, setEditing] = useState<Alternative | null>(null);
  const [form, setForm] = useState<FormData>(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setShowForm(true);
    setFormError(null);
  };

  const openEdit = (a: Alternative) => {
    setEditing(a);
    setForm({
      name: a.name,
      asal_sekolah: a.asal_sekolah ?? '',
      umur: a.umur ? String(a.umur) : '',
      jenis_kelamin: a.jenis_kelamin ?? '',
      nik: a.nik ?? '',
    });
    setShowForm(true);
    setFormError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSubmitting(true);
    setFormError(null);
    try {
      const data = {
        name: form.name.trim(),
        asal_sekolah: form.asal_sekolah.trim() || undefined,
        umur: form.umur ? Number(form.umur) : undefined,
        jenis_kelamin:
          form.jenis_kelamin === 'L' || form.jenis_kelamin === 'P'
            ? form.jenis_kelamin
            : undefined,
        nik: form.nik.trim() || undefined,
      };
      if (editing) {
        await updateAlternative(editing.id, data);
      } else {
        await addAlternative(data);
      }
      setShowForm(false);
      setEditing(null);
      setForm(emptyForm);
    } catch (err) {
      setFormError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (a: Alternative) => {
    if (!confirm(`Hapus peserta "${a.name}"?`)) return;
    try {
      await deleteAlternative(a.id);
    } catch (err) {
      alert((err as Error).message);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Data Peserta (Alternatif)</h2>
          <p>Kelola data calon peserta yang akan dievaluasi menggunakan AHP.</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>
          + Tambah Peserta
        </button>
      </div>

      {error && <div className="alert alert-warning">{error}</div>}

      {showForm && (
        <div className="card">
          <h3>{editing ? 'Edit Peserta' : 'Tambah Peserta Baru'}</h3>
          <form onSubmit={handleSubmit} className="form">
            {formError && <div className="alert alert-warning">{formError}</div>}
            <div className="form-grid">
              <div className="form-group">
                <label>Nama Lengkap *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>NIK</label>
                <input
                  type="text"
                  value={form.nik}
                  onChange={(e) => setForm({ ...form, nik: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Asal Sekolah / Instansi</label>
                <input
                  type="text"
                  value={form.asal_sekolah}
                  onChange={(e) =>
                    setForm({ ...form, asal_sekolah: e.target.value })
                  }
                />
              </div>
              <div className="form-group">
                <label>Umur</label>
                <input
                  type="number"
                  min={15}
                  max={50}
                  value={form.umur}
                  onChange={(e) => setForm({ ...form, umur: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Jenis Kelamin</label>
                <select
                  value={form.jenis_kelamin}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      jenis_kelamin: e.target.value as 'L' | 'P' | '',
                    })
                  }
                >
                  <option value="">- Pilih -</option>
                  <option value="L">Laki-laki</option>
                  <option value="P">Perempuan</option>
                </select>
              </div>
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
        <h3>Daftar Peserta ({alternatives.length})</h3>
        {loading && <p>Memuat...</p>}
        <table className="data-table">
          <thead>
            <tr>
              <th style={{ width: 70 }}>Kode</th>
              <th>Nama</th>
              <th>Asal Sekolah / Instansi</th>
              <th style={{ width: 80 }}>Umur</th>
              <th style={{ width: 60 }}>JK</th>
              <th style={{ width: 180 }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {alternatives.map((a) => (
              <tr key={a.id}>
                <td>
                  <span className="badge badge-alt">{a.code}</span>
                </td>
                <td>
                  <strong>{a.name}</strong>
                  {a.nik && <div className="text-muted">NIK: {a.nik}</div>}
                </td>
                <td>{a.asal_sekolah ?? '-'}</td>
                <td>{a.umur ?? '-'}</td>
                <td>{a.jenis_kelamin ?? '-'}</td>
                <td>
                  <button className="btn-sm btn-edit" onClick={() => openEdit(a)}>
                    Edit
                  </button>
                  <button
                    className="btn-sm btn-delete"
                    onClick={() => handleDelete(a)}
                  >
                    Hapus
                  </button>
                </td>
              </tr>
            ))}
            {alternatives.length === 0 && !loading && (
              <tr>
                <td colSpan={6} className="empty">
                  Belum ada peserta.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
