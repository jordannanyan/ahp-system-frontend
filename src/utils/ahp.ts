import type { Matrix, AHPResult } from '../types';

export const RI_TABLE: Record<number, number> = {
  1: 0,
  2: 0,
  3: 0.58,
  4: 0.9,
  5: 1.12,
  6: 1.24,
  7: 1.32,
  8: 1.41,
  9: 1.45,
  10: 1.49,
  11: 1.51,
  12: 1.48,
  13: 1.56,
  14: 1.57,
  15: 1.59,
};

export const SAATY_SCALE: { value: number; label: string }[] = [
  { value: 1, label: '1 - Sama Penting' },
  { value: 2, label: '2 - Antara Sama dan Sedikit Lebih Penting' },
  { value: 3, label: '3 - Sedikit Lebih Penting' },
  { value: 4, label: '4 - Antara Sedikit dan Lebih Penting' },
  { value: 5, label: '5 - Lebih Penting' },
  { value: 6, label: '6 - Antara Lebih dan Sangat Penting' },
  { value: 7, label: '7 - Sangat Lebih Penting' },
  { value: 8, label: '8 - Antara Sangat dan Mutlak Penting' },
  { value: 9, label: '9 - Mutlak Lebih Penting' },
];

export function createIdentityMatrix(n: number): Matrix {
  const matrix: Matrix = [];
  for (let i = 0; i < n; i++) {
    const row: number[] = [];
    for (let j = 0; j < n; j++) {
      row.push(i === j ? 1 : 1);
    }
    matrix.push(row);
  }
  return matrix;
}

export function setMatrixValue(
  matrix: Matrix,
  i: number,
  j: number,
  value: number
): Matrix {
  const newMatrix = matrix.map((row) => [...row]);
  if (i === j) {
    newMatrix[i][j] = 1;
    return newMatrix;
  }
  newMatrix[i][j] = value;
  newMatrix[j][i] = value === 0 ? 0 : 1 / value;
  return newMatrix;
}

export function resizeMatrix(matrix: Matrix, newSize: number): Matrix {
  const oldSize = matrix.length;
  if (oldSize === newSize) return matrix;

  const newMatrix: Matrix = [];
  for (let i = 0; i < newSize; i++) {
    const row: number[] = [];
    for (let j = 0; j < newSize; j++) {
      if (i < oldSize && j < oldSize) {
        row.push(matrix[i][j]);
      } else {
        row.push(i === j ? 1 : 1);
      }
    }
    newMatrix.push(row);
  }
  return newMatrix;
}

export function calculateAHP(matrix: Matrix): AHPResult {
  const n = matrix.length;

  if (n === 0) {
    return {
      matrix: [],
      normalized: [],
      priorityVector: [],
      lambdaMax: 0,
      ci: 0,
      ri: 0,
      cr: 0,
      consistent: true,
      n: 0,
    };
  }

  const columnSums: number[] = new Array(n).fill(0);
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      columnSums[j] += matrix[i][j];
    }
  }

  const normalized: Matrix = [];
  for (let i = 0; i < n; i++) {
    const row: number[] = [];
    for (let j = 0; j < n; j++) {
      row.push(columnSums[j] === 0 ? 0 : matrix[i][j] / columnSums[j]);
    }
    normalized.push(row);
  }

  const priorityVector: number[] = [];
  for (let i = 0; i < n; i++) {
    let sum = 0;
    for (let j = 0; j < n; j++) {
      sum += normalized[i][j];
    }
    priorityVector.push(sum / n);
  }

  let lambdaMax = 0;
  for (let j = 0; j < n; j++) {
    lambdaMax += columnSums[j] * priorityVector[j];
  }

  const ci = n > 1 ? (lambdaMax - n) / (n - 1) : 0;
  const ri = RI_TABLE[n] ?? 1.49;
  const cr = ri === 0 ? 0 : ci / ri;
  const consistent = cr < 0.1;

  return {
    matrix,
    normalized,
    priorityVector,
    lambdaMax,
    ci,
    ri,
    cr,
    consistent,
    n,
  };
}

export function formatNumber(value: number, decimals = 4): string {
  if (!isFinite(value)) return '-';
  return value.toFixed(decimals);
}

export function formatFraction(value: number): string {
  if (value >= 1) return formatNumber(value, 3);
  if (value === 0) return '0';
  const reciprocal = 1 / value;
  if (Math.abs(reciprocal - Math.round(reciprocal)) < 0.001) {
    return `1/${Math.round(reciprocal)}`;
  }
  return formatNumber(value, 3);
}
