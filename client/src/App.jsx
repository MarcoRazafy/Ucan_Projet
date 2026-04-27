import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AOS from 'aos';
import 'aos/dist/aos.css';
import { userApi, removeToken } from './services/api';
import { GoogleOAuthProvider } from '@react-oauth/google';


import { AuthProvider } from './contexts/AuthContext';
import { UserRoute, AdminRoute } from './routes/ProtectedRoute';
import UserLayout from './layouts/UserLayout';
import AdminLayout from './layouts/AdminLayout';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import AdminLoginPage from './pages/auth/AdminLoginPage';
import UserDashboard from './pages/user/UserDashboard';
import PublicationsPage from './pages/user/PublicationsPage';
import OpportunitesPage from './pages/user/Opportunités';
import NotificationsPage from './pages/user/NotificationsPage';
import WebinairePage from './pages/user/webinaire';
import MessagesPage from './pages/user/MessagesPage';
import AiAssistantPage from './pages/user/AiAssistantPage';
import About from './pages/user/about';
import AccountPage from './pages/user/AccountPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminPublicationsPage from './pages/admin/AdminPublicationsPage';
import AdminMessagesPage from './pages/admin/AdminMessagesPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';

export default function App() {
  // AOS
  useEffect(() => {
    AOS.init({
      duration: 1000,
      once: true,
    });

    window.addEventListener('load', AOS.refresh);

    return () => {
      window.removeEventListener('load', AOS.refresh);
    };
  }, []);

  // Vérification automatique du compte user
  useEffect(() => {
    const checkUserAccount = async () => {
      const isAdminPage = window.location.pathname.startsWith('/admin');
      if (isAdminPage) return;

      const token = localStorage.getItem('user_token');
      if (!token) return;

      try {
        const res = await userApi.me();

        if (!res.ok && (res.status === 401 || res.status === 403)) {
          removeToken('user');

          if (window.location.pathname !== '/login') {
            window.location.replace('/login');
          }
        }
      } catch (error) {
        console.error('Erreur de vérification du compte utilisateur :', error);
      }
    };

    checkUserAccount();

    const interval = setInterval(checkUserAccount, 5000);

    const handleForcedLogout = () => {
      removeToken('user');

      if (window.location.pathname !== '/login') {
        window.location.replace('/login');
      }
    };

    window.addEventListener('ucan:user-forced-logout', handleForcedLogout);

    return () => {
      clearInterval(interval);
      window.removeEventListener('ucan:user-forced-logout', handleForcedLogout);
    };
  }, []);

  
  return (
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/ucanlogin/login" element={<AdminLoginPage />} />
  
            <Route path="/" element={<Navigate to="/register" replace />} />
  
            <Route path="/user" element={<UserRoute><UserLayout /></UserRoute>}>
              <Route index element={<Navigate to="/dashboard" replace />} />
            </Route>
  
            <Route path="/" element={<UserRoute><UserLayout /></UserRoute>}>
              <Route path="dashboard" element={<UserDashboard />} />
              <Route path="publications" element={<PublicationsPage />} />
              <Route path="Opportunités" element={<OpportunitesPage />} />
              <Route path="notifications" element={<NotificationsPage />} />
              <Route path="messages/admin" element={<MessagesPage />} />
              <Route path="messages/ai" element={<AiAssistantPage />} />
              <Route path="about" element={<About />} />
              <Route path="account" element={<AccountPage />} />
              <Route path="webinaire" element={<WebinairePage />} />
            </Route>
  
            <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="users" element={<AdminUsersPage />} />
              <Route path="publications" element={<AdminPublicationsPage />} />
              <Route path="messages" element={<AdminMessagesPage />} />
              <Route path="settings" element={<AdminSettingsPage />} />
            </Route>
  
            <Route path="*" element={<Navigate to="/register" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </GoogleOAuthProvider>
  );
}



