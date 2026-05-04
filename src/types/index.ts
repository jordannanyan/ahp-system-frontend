export type Role = 'admin' | 'penilai' | 'pimpinan';

export interface User {
  id: number;
  username: string;
  full_name: string;
  email: string | null;
  role: Role;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Criterion {
  id: number;
  code: string;
  name: string;
  description: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface Alternative {
  id: number;
  code: string;
  name: string;
  nik?: string | null;
  asal_sekolah?: string | null;
  umur?: number | null;
  jenis_kelamin?: 'L' | 'P' | null;
  created_at?: string;
  updated_at?: string;
}

export type Matrix = number[][];

export interface ComparisonCell {
  row_id: number;
  col_id: number;
  value: number;
}

export interface AHPResult {
  matrix: Matrix;
  normalized: Matrix;
  priorityVector: number[];
  lambdaMax: number;
  ci: number;
  ri: number;
  cr: number;
  consistent: boolean;
  n: number;
}

export interface AlternativeResult {
  criterion: Criterion;
  matrix: Matrix;
  priorityVector: number[];
  lambdaMax: number;
  ci: number;
  ri: number;
  cr: number;
  consistent: boolean;
}

export interface AlternativeRanking {
  alternative: Alternative;
  scoresPerCriterion: Record<string, number>;
  score: number;
  rank: number;
}

export interface ResultsPayload {
  criteria: Criterion[];
  alternatives: Alternative[];
  criteriaResult: Omit<AHPResult, 'n'>;
  alternativeResults: AlternativeResult[];
  rankings: AlternativeRanking[];
}
