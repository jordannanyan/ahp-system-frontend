import type {
  Alternative,
  ComparisonCell,
  Criterion,
  ResultsPayload,
  Role,
  User,
} from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
const TOKEN_KEY = 'spk-ahp-token';

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null): void {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

interface ApiOptions extends RequestInit {
  body?: any;
}

async function request<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  let data: any = null;
  const text = await res.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }

  if (!res.ok) {
    if (res.status === 401) {
      setToken(null);
    }
    throw new Error(data?.message || `HTTP ${res.status}`);
  }

  return data as T;
}

// ===== Auth =====
export const authApi = {
  login: (username: string, password: string) =>
    request<{ token: string; user: User }>('/auth/login', {
      method: 'POST',
      body: { username, password },
    }),
  me: () => request<{ user: User }>('/auth/me'),
  changePassword: (oldPassword: string, newPassword: string) =>
    request<{ message: string }>('/auth/change-password', {
      method: 'POST',
      body: { oldPassword, newPassword },
    }),
};

// ===== Users =====
export const usersApi = {
  list: () => request<{ data: User[] }>('/users'),
  create: (body: {
    username: string;
    password: string;
    full_name: string;
    email?: string;
    role: Role;
  }) =>
    request<{ id: number; message: string }>('/users', {
      method: 'POST',
      body,
    }),
  update: (
    id: number,
    body: Partial<{
      full_name: string;
      email: string;
      role: Role;
      is_active: boolean;
      password: string;
    }>
  ) => request<{ message: string }>(`/users/${id}`, { method: 'PUT', body }),
  remove: (id: number) =>
    request<{ message: string }>(`/users/${id}`, { method: 'DELETE' }),
};

// ===== Criteria =====
export const criteriaApi = {
  list: () => request<{ data: Criterion[] }>('/criteria'),
  create: (body: { name: string; description?: string }) =>
    request<{ id: number; code: string; message: string }>('/criteria', {
      method: 'POST',
      body,
    }),
  update: (id: number, body: { name?: string; description?: string }) =>
    request<{ message: string }>(`/criteria/${id}`, { method: 'PUT', body }),
  remove: (id: number) =>
    request<{ message: string }>(`/criteria/${id}`, { method: 'DELETE' }),
};

// ===== Alternatives =====
export const alternativesApi = {
  list: () => request<{ data: Alternative[] }>('/alternatives'),
  create: (body: {
    name: string;
    nik?: string;
    asal_sekolah?: string;
    umur?: number;
    jenis_kelamin?: 'L' | 'P';
  }) =>
    request<{ id: number; code: string; message: string }>('/alternatives', {
      method: 'POST',
      body,
    }),
  update: (
    id: number,
    body: Partial<{
      name: string;
      nik: string;
      asal_sekolah: string;
      umur: number;
      jenis_kelamin: 'L' | 'P';
    }>
  ) =>
    request<{ message: string }>(`/alternatives/${id}`, {
      method: 'PUT',
      body,
    }),
  remove: (id: number) =>
    request<{ message: string }>(`/alternatives/${id}`, { method: 'DELETE' }),
};

// ===== Comparisons =====
export const comparisonsApi = {
  getCriteriaMatrix: () =>
    request<{ data: ComparisonCell[] }>('/comparisons/criteria'),
  setCriteriaCell: (row_id: number, col_id: number, value: number) =>
    request<{ message: string }>('/comparisons/criteria', {
      method: 'PUT',
      body: { row_id, col_id, value },
    }),
  getAlternativeMatrix: (criterionId: number) =>
    request<{ data: ComparisonCell[] }>(
      `/comparisons/alternatives/${criterionId}`
    ),
  setAlternativeCell: (
    criterionId: number,
    row_id: number,
    col_id: number,
    value: number
  ) =>
    request<{ message: string }>(
      `/comparisons/alternatives/${criterionId}`,
      {
        method: 'PUT',
        body: { row_id, col_id, value },
      }
    ),
  resetAll: () =>
    request<{ message: string }>('/comparisons/reset', { method: 'POST' }),
};

// ===== Results =====
export const resultsApi = {
  get: () => request<ResultsPayload>('/results'),
};
