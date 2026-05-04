import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PairwiseMatrix from '../components/PairwiseMatrix';
import { useAHP } from '../context/AHPContext';
import { useAuth } from '../context/AuthContext';

export default function AlternativesComparison() {
  const {
    criteria,
    alternatives,
    alternativeMatrices,
    setAlternativeCell,
    loading,
  } = useAHP();
  const { canEdit } = useAuth();
  const [activeCriterionId, setActiveCriterionId] = useState<number | null>(
    null
  );

  useEffect(() => {
    if (activeCriterionId === null && criteria.length > 0) {
      setActiveCriterionId(criteria[0].id);
    }
  }, [criteria, activeCriterionId]);

  if (loading) {
    return <div className="card">Memuat data...</div>;
  }

  if (criteria.length === 0) {
    return (
      <div className="card alert alert-warning">
        Belum ada kriteria. Silakan tambahkan di{' '}
        <Link to="/kriteria">Data Kriteria</Link>.
      </div>
    );
  }

  if (alternatives.length < 2) {
    return (
      <div className="card alert alert-warning">
        Minimal harus ada 2 peserta. Silakan tambah di{' '}
        <Link to="/alternatif">Data Peserta</Link>.
      </div>
    );
  }

  const activeCriterion =
    criteria.find((c) => c.id === activeCriterionId) ?? criteria[0];
  const matrix =
    alternativeMatrices[activeCriterion.id] ??
    alternatives.map((_, i) =>
      alternatives.map((__, j) => (i === j ? 1 : 1))
    );

  return (
    <div>
      <div className="page-header">
        <h2>Perbandingan Berpasangan Alternatif</h2>
        <p>
          Lakukan perbandingan berpasangan antar peserta untuk setiap kriteria
          seleksi. Pilih kriteria pada tab di bawah.
        </p>
      </div>

      <div className="card">
        <div className="tabs">
          {criteria.map((c) => (
            <button
              key={c.id}
              className={
                c.id === activeCriterion.id ? 'tab tab-active' : 'tab'
              }
              onClick={() => setActiveCriterionId(c.id)}
            >
              <span className="tab-code">{c.code}</span>
              <span>{c.name}</span>
            </button>
          ))}
        </div>

        <div className="tab-content">
          <div className="alert alert-info">
            <strong>Kriteria Aktif: {activeCriterion.name}</strong>
            <p>{activeCriterion.description}</p>
          </div>

          <PairwiseMatrix
            items={alternatives}
            matrix={matrix}
            readOnly={!canEdit}
            onChange={async (i, j, val) => {
              try {
                await setAlternativeCell(activeCriterion.id, i, j, val);
              } catch (err) {
                alert((err as Error).message);
              }
            }}
            title={`Perbandingan Alternatif untuk Kriteria: ${activeCriterion.name}`}
          />
        </div>
      </div>

      <div className="card">
        <div className="navigation-buttons">
          <Link to="/perbandingan-kriteria" className="btn btn-secondary">
            ← Perbandingan Kriteria
          </Link>
          <Link to="/hasil" className="btn btn-primary">
            Lihat Hasil Ranking →
          </Link>
        </div>
      </div>
    </div>
  );
}
