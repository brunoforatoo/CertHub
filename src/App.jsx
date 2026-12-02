import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { isFirebaseConfigured } from './firebase/config';
import { AuthProvider } from './contexts/AuthContext';
import { DataProvider } from './contexts/DataContext';
import { ToastProvider } from './contexts/ToastContext';
import { ProtectedRoute, PublicOnlyRoute } from './components/layout/ProtectedRoute';
import AppLayout from './components/layout/AppLayout';
import AuthLayout from './components/layout/AuthLayout';
import Spinner from './components/ui/Spinner';
import ConfigMissingPage from './pages/ConfigMissingPage';
import NotFoundPage from './pages/NotFoundPage';

const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const CertificatesPage = lazy(() => import('./pages/CertificatesPage'));
const CertificateFormPage = lazy(() => import('./pages/CertificateFormPage'));
const CertificateDetailPage = lazy(() => import('./pages/CertificateDetailPage'));
const CategoriesPage = lazy(() => import('./pages/CategoriesPage'));
const SharesPage = lazy(() => import('./pages/SharesPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const PublicSharePage = lazy(() => import('./pages/PublicSharePage'));

function PrivateArea() {
  return (
    <DataProvider>
      <AppLayout />
    </DataProvider>
  );
}

export default function App() {
  if (!isFirebaseConfigured) return <ConfigMissingPage />;

  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Suspense fallback={<Spinner fullScreen />}>
            <Routes>
              <Route path="/s/:shareId" element={<PublicSharePage />} />

              <Route element={<PublicOnlyRoute />}>
                <Route element={<AuthLayout />}>
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/cadastro" element={<RegisterPage />} />
                  <Route path="/recuperar-senha" element={<ForgotPasswordPage />} />
                </Route>
              </Route>

              <Route element={<ProtectedRoute />}>
                <Route element={<PrivateArea />}>
                  <Route index element={<DashboardPage />} />
                  <Route path="/certificados" element={<CertificatesPage />} />
                  <Route path="/certificados/novo" element={<CertificateFormPage />} />
                  <Route path="/certificados/:id" element={<CertificateDetailPage />} />
                  <Route path="/certificados/:id/editar" element={<CertificateFormPage />} />
                  <Route path="/categorias" element={<CategoriesPage />} />
                  <Route path="/compartilhamentos" element={<SharesPage />} />
                  <Route path="/configuracoes" element={<SettingsPage />} />
                </Route>
              </Route>

              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
