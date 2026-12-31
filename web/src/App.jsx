import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ThemeProvider } from './context/ThemeContext';
import Layout from './components/Layout';
import { PageTransition } from './components/PageTransition';
import LandingPage from './pages/LandingPage';
import GalleryPage from './pages/GalleryPage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import SeniorsPage from './pages/SeniorsPage';
import ShiftsPage from './pages/ShiftsPage';
import RequestsPage from './pages/RequestsPage';
import LogsPage from './pages/LogsPage';
import ReportsPage from './pages/ReportsPage';
import UsersPage from './pages/UsersPage';

function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="empty-state">Đang kiểm tra phiên đăng nhập...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return children;
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <BrowserRouter>
            <PageTransition>
              <Routes>
                {/* Public editorial homepage & full photo library */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/welcome" element={<LandingPage />} />
                <Route path="/gallery" element={<GalleryPage />} />
                <Route path="/login" element={<LoginPage />} />

                {/* Authenticated management & family portal */}
                <Route
                  element={
                    <ProtectedRoute>
                      <Layout />
                    </ProtectedRoute>
                  }
                >
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/seniors" element={<SeniorsPage />} />
                  <Route path="/shifts" element={<ShiftsPage />} />
                  <Route path="/requests" element={<RequestsPage />} />
                  <Route path="/logs" element={<LogsPage />} />
                  <Route path="/reports" element={<ReportsPage />} />
                  <Route
                    path="/users"
                    element={
                      <ProtectedRoute roles={['admin']}>
                        <UsersPage />
                      </ProtectedRoute>
                    }
                  />
                </Route>
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </PageTransition>
          </BrowserRouter>
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
