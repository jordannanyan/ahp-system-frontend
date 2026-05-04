import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import { AHPProvider } from './context/AHPContext';
import { AuthProvider } from './context/AuthContext';
import About from './pages/About';
import Alternatives from './pages/Alternatives';
import AlternativesComparison from './pages/AlternativesComparison';
import Criteria from './pages/Criteria';
import CriteriaComparison from './pages/CriteriaComparison';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Results from './pages/Results';
import Users from './pages/Users';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AHPProvider>
          <Routes>
            <Route path="/login" element={<Login />} />

            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Dashboard />} />

              <Route
                path="kriteria"
                element={
                  <ProtectedRoute roles={['admin', 'penilai']}>
                    <Criteria />
                  </ProtectedRoute>
                }
              />
              <Route
                path="alternatif"
                element={
                  <ProtectedRoute roles={['admin', 'penilai']}>
                    <Alternatives />
                  </ProtectedRoute>
                }
              />
              <Route
                path="perbandingan-kriteria"
                element={
                  <ProtectedRoute roles={['admin', 'penilai']}>
                    <CriteriaComparison />
                  </ProtectedRoute>
                }
              />
              <Route
                path="perbandingan-alternatif"
                element={
                  <ProtectedRoute roles={['admin', 'penilai']}>
                    <AlternativesComparison />
                  </ProtectedRoute>
                }
              />

              <Route path="hasil" element={<Results />} />

              <Route
                path="users"
                element={
                  <ProtectedRoute roles={['admin']}>
                    <Users />
                  </ProtectedRoute>
                }
              />

              <Route path="tentang" element={<About />} />
            </Route>
          </Routes>
        </AHPProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
