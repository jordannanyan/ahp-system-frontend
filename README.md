# SPK AHP — Frontend

Aplikasi web Sistem Pendukung Keputusan menggunakan metode **Analytical Hierarchy Process (AHP)** untuk seleksi peserta Program Pertukaran Pemuda — Dispora Provinsi Kalimantan Tengah.

**Penyusun:** Muhammad Ferdy Ridwan Syahbana (193130503079)

## Stack
- React 18 + TypeScript + Vite
- React Router (SPA + protected routes)
- JWT-based auth + role-based access control
- Backend REST API: lihat folder [`../spk-ahp-backend`](../spk-ahp-backend)

## Setup

### Prasyarat
1. **XAMPP** dengan MySQL aktif
2. **Node.js** v18+ dan npm
3. Backend sudah dijalankan (lihat `../spk-ahp-backend/README.md`)

### Install & Jalankan
```powershell
npm install
npm run dev      # development di http://localhost:5173
npm run build    # production build
```

### Konfigurasi
File `.env` (sudah dibuat):
```
VITE_API_URL=http://localhost:4000/api
```

## Akun Default

| Username | Password | Role | Akses |
|----------|----------|------|-------|
| `admin` | `admin123` | admin | Full — kelola users + semua data |
| `penilai` | `penilai123` | penilai | Kelola kriteria, peserta, perbandingan, lihat hasil |
| `pimpinan` | `pimpinan123` | pimpinan | Hanya lihat hasil ranking |

Pada halaman login, klik salah satu akun demo untuk auto-fill.

## Halaman & Role Access

| Halaman | admin | penilai | pimpinan |
|---------|:-----:|:-------:|:--------:|
| Login | ✓ | ✓ | ✓ |
| Dashboard | ✓ | ✓ | ✓ |
| Data Kriteria | ✓ | ✓ | — |
| Data Peserta | ✓ | ✓ | — |
| Perbandingan Kriteria | ✓ | ✓ | — |
| Perbandingan Alternatif | ✓ | ✓ | — |
| Hasil & Ranking | ✓ | ✓ | ✓ |
| Manajemen User | ✓ | — | — |

Sidebar otomatis menyembunyikan menu yang tidak sesuai role; route langsung juga diproteksi dengan `ProtectedRoute`.

## Fitur

- **Autentikasi** JWT, token disimpan di `localStorage`, otomatis logout saat token expire/invalid.
- **CRUD Kriteria & Peserta** dengan validasi backend.
- **Pairwise Comparison** dengan dropdown Skala Saaty 1-9 + reciprocal otomatis (server menyimpan kedua sisi sel).
- Perhitungan **bobot prioritas (eigenvector)**, **λmax**, **CI**, **RI**, **CR** otomatis.
- Pengujian konsistensi (CR < 0.1).
- **Ranking peserta** lengkap dengan visualisasi & export CSV.
- **Manajemen User** dengan CRUD lengkap (admin only).
- **Ganti password** sendiri di halaman Tentang.

## Struktur

```
src/
├── components/
│   ├── Layout.tsx           # Shell aplikasi (sidebar + topbar)
│   ├── PairwiseMatrix.tsx   # Komponen matriks reusable
│   └── ProtectedRoute.tsx   # Route guard berbasis role
├── context/
│   ├── AuthContext.tsx      # User state + login/logout
│   └── AHPContext.tsx       # Data kriteria/peserta/matriks
├── pages/
│   ├── Login.tsx
│   ├── Dashboard.tsx
│   ├── Criteria.tsx
│   ├── Alternatives.tsx
│   ├── CriteriaComparison.tsx
│   ├── AlternativesComparison.tsx
│   ├── Results.tsx
│   ├── Users.tsx            # Admin only
│   └── About.tsx
├── services/
│   └── api.ts               # HTTP client + endpoint definitions
├── utils/
│   └── ahp.ts               # AHP calculations (mirror backend)
└── types/
    └── index.ts
```
