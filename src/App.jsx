import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import MissionVisionPage from './pages/MissionVisionPage';
import ActivitiesPage from './pages/ActivitiesPage';
import SeniorAssistancePage from './pages/SeniorAssistancePage';
import ApplyAssistancePage from './pages/ApplyAssistancePage';
import GalleryPage from './pages/GalleryPage';
import DonationsPage from './pages/DonationsPage';
import TransparencyPage from './pages/TransparencyPage';
import ContactPage from './pages/ContactPage';

import AdminLoginPage from './pages/admin/AdminLoginPage';
import ForgotPasswordPage from './pages/admin/ForgotPasswordPage';
import ResetPasswordPage from './pages/admin/ResetPasswordPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';

function PublicRoute({ children }) {
  return <Layout>{children}</Layout>;
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <Routes>
            {/* Public Website Routes */}
            <Route path="/" element={<PublicRoute><HomePage /></PublicRoute>} />
            <Route path="/about" element={<PublicRoute><AboutPage /></PublicRoute>} />
            <Route path="/mission-vision" element={<PublicRoute><MissionVisionPage /></PublicRoute>} />
            <Route path="/activities" element={<PublicRoute><ActivitiesPage /></PublicRoute>} />
            <Route path="/senior-assistance" element={<PublicRoute><SeniorAssistancePage /></PublicRoute>} />
            <Route path="/apply-assistance" element={<PublicRoute><ApplyAssistancePage /></PublicRoute>} />
            <Route path="/gallery" element={<PublicRoute><GalleryPage /></PublicRoute>} />
            <Route path="/donations" element={<PublicRoute><DonationsPage /></PublicRoute>} />
            <Route path="/transparency" element={<PublicRoute><TransparencyPage /></PublicRoute>} />
            <Route path="/contact" element={<PublicRoute><ContactPage /></PublicRoute>} />

            {/* Admin Auth & Protected Dashboard Routes */}
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/admin/reset-password" element={<ResetPasswordPage />} />
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute>
                  <AdminDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route path="/admin" element={<Navigate to="/admin/login" replace />} />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );
}
