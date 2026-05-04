import { useState } from 'react';
import { useAHP } from '../context/AHPContext';
import type { Criterion } from '../types';

export default function CriteriaPage() {
  const {
    criteria,
    addCriterion,
    updateCriterion,
    deleteCriterion,
    loading,
    error,
  } = useAHP();
  const [editing, setEditing] = useState<Criterion | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const openAdd = () => {
    setEditing(null);
    setName('');
    setDescription('');
    setShowForm(true);
    setFormError(null);
  };

  const openEdit = (c: Criterion) => {
    setEditing(c);
    setName(c.name);
    setDescription(c.description ?? '');
    setShowForm(true);
    setFormError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    setFormError(null);
    try {
      if (editing) {
        await updateCriterion(editing.id, {
          name: name.trim(),
          description: description.trim(),
        });
      } else {
        await addCriterion({
          name: name.trim(),
          description: description.trim(),
        });
      }
      setShowForm(false);
      setEditing(null);
      setName('');
      setDescription('');
    } catch (err) {
      setFormError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (c: Criterion) => {
    if (
      !confirm(
        `Hapus kriteria "${c.name}"? Semua data perbandingan terkait akan ikut dihapus.`
      )
    )
      return;
    try {
      await deleteCriterion(c.id);
    } catch (err) {
      alert((err as Error).message);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Data Kriteria</h2>
          <p>
            Kelola kriteria yang digunakan dalam proses seleksi peserta program
            pertukaran pemuda.
          </p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>
          + Tambah Kriteria
        </button>
      </div>

      {error && <div className="alert alert-warning">{error}</div>}

      {showForm && (
        <div className="card">
          <h3>{editing ? 'Edit Kriteria' : 'Tambah Kriteria Baru'}</h3>
          <form onSubmit={handleSubmit} className="form">
            {formError && <div className="alert alert-warning">{formError}</div>}
            <div className="form-group">
              <label>Nama Kriteria *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Deskripsi</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
              />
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
        <h3>Daftar Kriteria ({criteria.length})</h3>
        {loading && <p>Memuat...</p>}
        <table className="data-table">
          <thead>
            <tr>
              <th style={{ width: 70 }}>Kode</th>
              <th>Nama Kriteria</th>
              <th>Deskripsi</th>
              <th style={{ width: 180 }}>Aksi</th>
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
                <td>
                  <button className="btn-sm btn-edit" onClick={() => openEdit(c)}>
                    Edit
                  </button>
                  <button
                    className="btn-sm btn-delete"
                    onClick={() => handleDelete(c)}
                  >
                    Hapus
                  </button>
                </td>
              </tr>
            ))}
            {criteria.length === 0 && !loading && (
              <tr>
                <td colSpan={4} className="empty">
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
