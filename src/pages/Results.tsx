import { useEffect, useState } from 'react';
import { resultsApi } from '../services/api';
import { formatNumber } from '../utils/ahp';
import type { ResultsPayload } from '../types';

export default function Results() {
  const [data, setData] = useState<ResultsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await resultsApi.get();
      setData(res);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) return <div className="card">Memuat hasil...</div>;
  if (error) return <div className="card alert alert-warning">{error}</div>;
  if (!data) return null;

  const { criteria, criteriaResult, alternativeResults, rankings } = data;
  const criteriaWeights = criteriaResult.priorityVector;
  const allConsistent =
    criteriaResult.consistent &&
    alternativeResults.every((ar) => ar.consistent);

  const handleExport = () => {
    const headers = [
      'Rank',
      'Kode',
      'Nama Peserta',
      'Asal',
      ...criteria.map((c) => `${c.code}-${c.name}`),
      'Skor Akhir',
    ];
    const rows = rankings.map((r) => [
      r.rank,
      r.alternative.code,
      `"${r.alternative.name}"`,
      `"${r.alternative.asal_sekolah ?? '-'}"`,
      ...criteria.map((c) =>
        formatNumber(r.scoresPerCriterion[String(c.id)] ?? 0)
      ),
      formatNumber(r.score),
    ]);
    const csv = [headers, ...rows].map((row) => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `hasil-ahp-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Hasil & Ranking Peserta</h2>
          <p>
            Hasil perhitungan dengan metode AHP berdasarkan bobot kriteria dan
            perbandingan alternatif.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-secondary" onClick={load}>
            ↻ Refresh
          </button>
          <button className="btn btn-primary" onClick={handleExport}>
            ⬇ Export CSV
          </button>
        </div>
      </div>

      {!allConsistent && (
        <div className="alert alert-warning">
          ⚠️ Terdapat matriks perbandingan yang tidak konsisten (CR ≥ 0.1).
          Silakan periksa kembali nilai perbandingan.
        </div>
      )}

      <div className="card">
        <h3>1. Bobot Kriteria</h3>
        <div className="status-row">
          <span>
            CR Kriteria:{' '}
            <strong style={{ color: criteriaResult.consistent ? '#059669' : '#dc2626' }}>
              {formatNumber(criteriaResult.cr)}
            </strong>
          </span>
          <span
            className={
              criteriaResult.consistent
                ? 'consistency-badge ok'
                : 'consistency-badge bad'
            }
          >
            {criteriaResult.consistent ? '✓ Konsisten' : '✗ Tidak Konsisten'}
          </span>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Kode</th>
              <th>Nama Kriteria</th>
              <th>Bobot</th>
              <th>Persentase</th>
            </tr>
          </thead>
          <tbody>
            {criteria.map((c, i) => (
              <tr key={c.id}>
                <td>
                  <span className="badge">{c.code}</span>
                </td>
                <td>{c.name}</td>
                <td>{formatNumber(criteriaWeights[i] ?? 0)}</td>
                <td>{((criteriaWeights[i] ?? 0) * 100).toFixed(2)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h3>2. Konsistensi per Kriteria (Matriks Alternatif)</h3>
        <table className="data-table">
          <thead>
            <tr>
              <th>Kriteria</th>
              <th>λ max</th>
              <th>CI</th>
              <th>RI</th>
              <th>CR</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {alternativeResults.map((ar) => (
              <tr key={ar.criterion.id}>
                <td>
                  <span className="badge">{ar.criterion.code}</span>{' '}
                  {ar.criterion.name}
                </td>
                <td>{formatNumber(ar.lambdaMax)}</td>
                <td>{formatNumber(ar.ci)}</td>
                <td>{formatNumber(ar.ri, 2)}</td>
                <td
                  style={{
                    color: ar.consistent ? '#059669' : '#dc2626',
                    fontWeight: 600,
                  }}
                >
                  {formatNumber(ar.cr)}
                </td>
                <td>
                  <span
                    className={
                      ar.consistent
                        ? 'consistency-badge ok'
                        : 'consistency-badge bad'
                    }
                  >
                    {ar.consistent ? '✓ Konsisten' : '✗ Tidak'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h3>3. Skor Alternatif per Kriteria</h3>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Peserta</th>
                {criteria.map((c, i) => (
                  <th key={c.id} title={c.name}>
                    {c.code}
                    <div className="th-sub">
                      ({((criteriaWeights[i] ?? 0) * 100).toFixed(1)}%)
                    </div>
                  </th>
                ))}
                <th>Skor Akhir</th>
              </tr>
            </thead>
            <tbody>
              {rankings.map((r) => (
                <tr key={r.alternative.id}>
                  <td>
                    <strong>{r.alternative.code}</strong> - {r.alternative.name}
                  </td>
                  {criteria.map((c) => (
                    <td key={c.id}>
                      {formatNumber(r.scoresPerCriterion[String(c.id)] ?? 0)}
                    </td>
                  ))}
                  <td>
                    <strong>{formatNumber(r.score)}</strong>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card highlight-card">
        <h3>🏆 Ranking Peserta</h3>
        <table className="data-table ranking-table">
          <thead>
            <tr>
              <th style={{ width: 80 }}>Ranking</th>
              <th style={{ width: 80 }}>Kode</th>
              <th>Nama Peserta</th>
              <th>Asal Sekolah</th>
              <th style={{ width: 150 }}>Skor</th>
              <th>Visualisasi</th>
            </tr>
          </thead>
          <tbody>
            {rankings.map((r) => {
              const max = rankings[0]?.score ?? 1;
              const widthPct = max > 0 ? (r.score / max) * 100 : 0;
              const cls =
                r.rank === 1
                  ? 'rank-1'
                  : r.rank === 2
                  ? 'rank-2'
                  : r.rank === 3
                  ? 'rank-3'
                  : '';
              return (
                <tr key={r.alternative.id} className={cls}>
                  <td>
                    <div className="rank-badge">
                      {r.rank === 1 && '🥇'}
                      {r.rank === 2 && '🥈'}
                      {r.rank === 3 && '🥉'}
                      {r.rank > 3 && `#${r.rank}`}
                    </div>
                  </td>
                  <td>
                    <span className="badge badge-alt">
                      {r.alternative.code}
                    </span>
                  </td>
                  <td>
                    <strong>{r.alternative.name}</strong>
                  </td>
                  <td>{r.alternative.asal_sekolah ?? '-'}</td>
                  <td>
                    <strong>{formatNumber(r.score)}</strong>
                    <div className="text-muted">
                      ({(r.score * 100).toFixed(2)}%)
                    </div>
                  </td>
                  <td>
                    <div className="bar-container">
                      <div
                        className="bar-fill bar-fill-rank"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {rankings.length > 0 && (
          <div className="alert alert-success">
            <strong>Rekomendasi:</strong> Peserta dengan ranking tertinggi adalah{' '}
            <strong>{rankings[0].alternative.name}</strong> dengan skor{' '}
            <strong>{formatNumber(rankings[0].score)}</strong> (
            {(rankings[0].score * 100).toFixed(2)}%). Hasil ini merupakan
            rekomendasi sistem; keputusan akhir tetap berada pada pihak
            pengambil kebijakan Dispora Provinsi Kalimantan Tengah.
          </div>
        )}
      </div>
    </div>
  );
}
