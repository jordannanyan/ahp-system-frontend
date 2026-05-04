import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  alternativesApi,
  comparisonsApi,
  criteriaApi,
} from '../services/api';
import type {
  Alternative,
  ComparisonCell,
  Criterion,
  Matrix,
} from '../types';
import { useAuth } from './AuthContext';

interface AHPContextValue {
  criteria: Criterion[];
  alternatives: Alternative[];
  criteriaMatrix: Matrix;
  alternativeMatrices: Record<number, Matrix>;
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;

  addCriterion: (data: { name: string; description?: string }) => Promise<void>;
  updateCriterion: (
    id: number,
    data: { name?: string; description?: string }
  ) => Promise<void>;
  deleteCriterion: (id: number) => Promise<void>;

  addAlternative: (data: {
    name: string;
    nik?: string;
    asal_sekolah?: string;
    umur?: number;
    jenis_kelamin?: 'L' | 'P';
  }) => Promise<void>;
  updateAlternative: (
    id: number,
    data: Partial<{
      name: string;
      nik: string;
      asal_sekolah: string;
      umur: number;
      jenis_kelamin: 'L' | 'P';
    }>
  ) => Promise<void>;
  deleteAlternative: (id: number) => Promise<void>;

  setCriteriaCell: (i: number, j: number, value: number) => Promise<void>;
  setAlternativeCell: (
    criterionId: number,
    i: number,
    j: number,
    value: number
  ) => Promise<void>;
  resetMatrices: () => Promise<void>;
}

const AHPContext = createContext<AHPContextValue | null>(null);

function buildMatrix(ids: number[], cells: ComparisonCell[]): Matrix {
  const n = ids.length;
  const idx = new Map<number, number>();
  ids.forEach((id, i) => idx.set(id, i));

  const matrix: Matrix = Array.from({ length: n }, () =>
    Array.from({ length: n }, () => 1)
  );
  for (const cell of cells) {
    const i = idx.get(cell.row_id);
    const j = idx.get(cell.col_id);
    if (i === undefined || j === undefined) continue;
    matrix[i][j] = Number(cell.value);
  }
  return matrix;
}

export function AHPProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [criteria, setCriteria] = useState<Criterion[]>([]);
  const [alternatives, setAlternatives] = useState<Alternative[]>([]);
  const [criteriaMatrix, setCriteriaMatrix] = useState<Matrix>([]);
  const [alternativeMatrices, setAlternativeMatrices] = useState<
    Record<number, Matrix>
  >({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const [crRes, altRes] = await Promise.all([
        criteriaApi.list(),
        alternativesApi.list(),
      ]);
      const crs = crRes.data;
      const alts = altRes.data;
      setCriteria(crs);
      setAlternatives(alts);

      const critIds = crs.map((c) => c.id);
      const altIds = alts.map((a) => a.id);

      const critCellRes = await comparisonsApi.getCriteriaMatrix();
      setCriteriaMatrix(buildMatrix(critIds, critCellRes.data));

      const altMatrices: Record<number, Matrix> = {};
      await Promise.all(
        crs.map(async (c) => {
          const r = await comparisonsApi.getAlternativeMatrix(c.id);
          altMatrices[c.id] = buildMatrix(altIds, r.data);
        })
      );
      setAlternativeMatrices(altMatrices);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) reload();
    else {
      setCriteria([]);
      setAlternatives([]);
      setCriteriaMatrix([]);
      setAlternativeMatrices({});
    }
  }, [user, reload]);

  const value = useMemo<AHPContextValue>(
    () => ({
      criteria,
      alternatives,
      criteriaMatrix,
      alternativeMatrices,
      loading,
      error,
      reload,

      addCriterion: async (data) => {
        await criteriaApi.create(data);
        await reload();
      },
      updateCriterion: async (id, data) => {
        await criteriaApi.update(id, data);
        await reload();
      },
      deleteCriterion: async (id) => {
        await criteriaApi.remove(id);
        await reload();
      },

      addAlternative: async (data) => {
        await alternativesApi.create(data);
        await reload();
      },
      updateAlternative: async (id, data) => {
        await alternativesApi.update(id, data);
        await reload();
      },
      deleteAlternative: async (id) => {
        await alternativesApi.remove(id);
        await reload();
      },

      setCriteriaCell: async (i, j, value) => {
        const rowId = criteria[i]?.id;
        const colId = criteria[j]?.id;
        if (rowId === undefined || colId === undefined) return;
        // Optimistic update
        setCriteriaMatrix((prev) => {
          const m = prev.map((r) => [...r]);
          if (m[i] && m[j]) {
            m[i][j] = value;
            m[j][i] = 1 / value;
          }
          return m;
        });
        await comparisonsApi.setCriteriaCell(rowId, colId, value);
      },
      setAlternativeCell: async (criterionId, i, j, value) => {
        const rowId = alternatives[i]?.id;
        const colId = alternatives[j]?.id;
        if (rowId === undefined || colId === undefined) return;
        setAlternativeMatrices((prev) => {
          const old = prev[criterionId];
          if (!old) return prev;
          const m = old.map((r) => [...r]);
          if (m[i] && m[j]) {
            m[i][j] = value;
            m[j][i] = 1 / value;
          }
          return { ...prev, [criterionId]: m };
        });
        await comparisonsApi.setAlternativeCell(criterionId, rowId, colId, value);
      },
      resetMatrices: async () => {
        await comparisonsApi.resetAll();
        await reload();
      },
    }),
    [
      criteria,
      alternatives,
      criteriaMatrix,
      alternativeMatrices,
      loading,
      error,
      reload,
    ]
  );

  return <AHPContext.Provider value={value}>{children}</AHPContext.Provider>;
}

export function useAHP(): AHPContextValue {
  const ctx = useContext(AHPContext);
  if (!ctx) throw new Error('useAHP must be used within AHPProvider');
  return ctx;
}
