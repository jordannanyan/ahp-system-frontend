import { Link } from 'react-router-dom';
import PairwiseMatrix from '../components/PairwiseMatrix';
import { useAHP } from '../context/AHPContext';
import { useAuth } from '../context/AuthContext';
import { calculateAHP, formatNumber } from '../utils/ahp';

export default function CriteriaComparison() {
  const { criteria, criteriaMatrix, setCriteriaCell, resetMatrices, loading } =
    useAHP();
  const { canEdit } = useAuth();
  const result = calculateAHP(criteriaMatrix);

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Perbandingan Berpasangan Kriteria</h2>
          <p>
            Lakukan perbandingan berpasangan antar kriteria menggunakan Skala
            Saaty (1-9). Sistem akan otomatis menghitung bobot dan menguji
            konsistensi.
          </p>
        </div>
        {canEdit && (
          <button
            className="btn btn-secondary"
            onClick={async () => {
              if (
                confirm(
                  'Reset semua matriks perbandingan ke nilai default (1)?'
                )
              ) {
                try {
                  await resetMatrices();
                } catch (err) {
                  alert((err as Error).message);
                }
              }
            }}
          >
            Reset Matriks
          </button>
        )}
      </div>

      {loading && <div className="card">Memuat data...</div>}

      <div className="card info-card">
        <h4>Panduan Skala Saaty</h4>
        <ul className="scale-list">
          <li><strong>1</strong> — Sama penting</li>
          <li><strong>3</strong> — Sedikit lebih penting</li>
          <li><strong>5</strong> — Lebih penting</li>
          <li><strong>7</strong> — Sangat lebih penting</li>
          <li><strong>9</strong> — Mutlak lebih penting</li>
          <li><strong>2, 4, 6, 8</strong> — Nilai kompromi</li>
          <li><strong>1/3, 1/5, ...</strong> — Kebalikan</li>
        </ul>
      </div>

      <div className="card">
        <PairwiseMatrix
          items={criteria}
          matrix={criteriaMatrix}
          onChange={async (i, j, val) => {
            try {
              await setCriteriaCell(i, j, val);
            } catch (err) {
              alert((err as Error).message);
            }
          }}
          readOnly={!canEdit}
          title="Matriks Perbandingan Berpasangan Antar Kriteria"
        />
      </div>

      <div className="card">
        <h3>Bobot Prioritas Kriteria</h3>
        <table className="data-table">
          <thead>
            <tr>
              <th style={{ width: 70 }}>Kode</th>
              <th>Nama Kriteria</th>
              <th style={{ width: 130 }}>Bobot</th>
              <th style={{ width: 110 }}>Persentase</th>
              <th>Visualisasi</th>
            </tr>
          </thead>
          <tbody>
            {criteria.map((c, i) => {
              const bobot = result.priorityVector[i] ?? 0;
              return (
                <tr key={c.id}>
                  <td>
                    <span className="badge">{c.code}</span>
                  </td>
                  <td>
                    <strong>{c.name}</strong>
                  </td>
                  <td>{formatNumber(bobot)}</td>
                  <td>{(bobot * 100).toFixed(2)}%</td>
                  <td>
                    <div className="bar-container">
                      <div
                        className="bar-fill"
                        style={{ width: `${bobot * 100}%` }}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={2}>
                <strong>Total</strong>
              </td>
              <td>
                <strong>
                  {formatNumber(
                    result.priorityVector.reduce((s, v) => s + v, 0)
                  )}
                </strong>
              </td>
              <td colSpan={2}>
                <strong>100%</strong>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="card">
        <div className="navigation-buttons">
          <Link to="/alternatif" className="btn btn-secondary">
            ← Data Peserta
          </Link>
          <Link to="/perbandingan-alternatif" className="btn btn-primary">
            Perbandingan Alternatif →
          </Link>
        </div>
      </div>
    </div>
  );
}
