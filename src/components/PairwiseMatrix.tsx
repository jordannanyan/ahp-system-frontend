import {
  SAATY_SCALE,
  calculateAHP,
  formatFraction,
  formatNumber,
} from '../utils/ahp';
import type { Matrix } from '../types';

interface Item {
  id: number | string;
  code: string;
  name: string;
}

interface Props {
  items: Item[];
  matrix: Matrix;
  onChange: (i: number, j: number, value: number) => void | Promise<void>;
  title?: string;
  readOnly?: boolean;
}

export default function PairwiseMatrix({
  items,
  matrix,
  onChange,
  title,
  readOnly,
}: Props) {
  const n = items.length;

  if (n < 2) {
    return (
      <div className="alert alert-warning">
        Minimal harus ada 2 item untuk melakukan perbandingan berpasangan.
      </div>
    );
  }
  if (matrix.length !== n) {
    return (
      <div className="alert alert-warning">
        Memuat matriks...
      </div>
    );
  }

  const result = calculateAHP(matrix);

  const handleSelectChange = (i: number, j: number, raw: string) => {
    const value = Number(raw);
    if (!isFinite(value) || value <= 0) return;
    onChange(i, j, value);
  };

  return (
    <div className="pairwise-wrapper">
      {title && <h3>{title}</h3>}

      <div className="table-scroll">
        <table className="matrix-table">
          <thead>
            <tr>
              <th></th>
              {items.map((it) => (
                <th key={String(it.id)} title={it.name}>
                  {it.code}
                </th>
              ))}
              <th className="priority-col">Prioritas</th>
            </tr>
          </thead>
          <tbody>
            {items.map((rowItem, i) => (
              <tr key={String(rowItem.id)}>
                <th title={rowItem.name}>{rowItem.code}</th>
                {items.map((colItem, j) => {
                  const value = matrix[i]?.[j] ?? 1;
                  if (i === j) {
                    return (
                      <td key={String(colItem.id)} className="diagonal-cell">
                        1
                      </td>
                    );
                  }
                  if (i < j) {
                    if (readOnly) {
                      return (
                        <td key={String(colItem.id)}>
                          {formatFraction(value)}
                        </td>
                      );
                    }
                    return (
                      <td key={String(colItem.id)}>
                        <select
                          value={String(value)}
                          onChange={(e) =>
                            handleSelectChange(i, j, e.target.value)
                          }
                          className="matrix-select"
                        >
                          {SAATY_SCALE.map((s) => (
                            <option key={s.value} value={s.value}>
                              {s.value}
                            </option>
                          ))}
                          {SAATY_SCALE.filter((s) => s.value > 1).map((s) => (
                            <option key={`r${s.value}`} value={1 / s.value}>
                              1/{s.value}
                            </option>
                          ))}
                        </select>
                      </td>
                    );
                  }
                  return (
                    <td key={String(colItem.id)} className="reciprocal-cell">
                      {formatFraction(value)}
                    </td>
                  );
                })}
                <td className="priority-cell">
                  {formatNumber(result.priorityVector[i] ?? 0, 4)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="result-grid">
        <div className="result-item">
          <div className="result-label">λ max</div>
          <div className="result-value">{formatNumber(result.lambdaMax)}</div>
        </div>
        <div className="result-item">
          <div className="result-label">CI</div>
          <div className="result-value">{formatNumber(result.ci)}</div>
        </div>
        <div className="result-item">
          <div className="result-label">RI</div>
          <div className="result-value">{formatNumber(result.ri, 2)}</div>
        </div>
        <div className="result-item">
          <div className="result-label">CR</div>
          <div
            className="result-value"
            style={{ color: result.consistent ? '#059669' : '#dc2626' }}
          >
            {formatNumber(result.cr)}
          </div>
        </div>
        <div
          className={
            result.consistent ? 'consistency-badge ok' : 'consistency-badge bad'
          }
        >
          {result.consistent
            ? '✓ Konsisten (CR < 0.1)'
            : '✗ Tidak Konsisten (CR ≥ 0.1)'}
        </div>
      </div>

      <details className="details">
        <summary>Lihat Matriks Normalisasi</summary>
        <div className="table-scroll">
          <table className="matrix-table">
            <thead>
              <tr>
                <th></th>
                {items.map((it) => (
                  <th key={String(it.id)}>{it.code}</th>
                ))}
                <th className="priority-col">Bobot</th>
              </tr>
            </thead>
            <tbody>
              {items.map((rowItem, i) => (
                <tr key={String(rowItem.id)}>
                  <th>{rowItem.code}</th>
                  {result.normalized[i].map((val, j) => (
                    <td key={j}>{formatNumber(val)}</td>
                  ))}
                  <td className="priority-cell">
                    {formatNumber(result.priorityVector[i] ?? 0)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
