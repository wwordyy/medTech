import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage from './components/auth/LoginPage';
import RegisterPage from './components/auth/RegisterPage';
import Layout from './components/layout/Layout';
import DashboardPage from './pages/DashboardPage';
import EquipmentPage from './pages/EquipmentPage';
import ClientsPage from './pages/ClientsPage';
import OrdersPage from './pages/OrdersPage';
import ServicePage from './pages/ServicePage';
import ReportsPage from './pages/ReportsPage';
import SettingsPage from './pages/SettingsPage';
import './index.css';

const views = {
  dashboard: DashboardPage,
  equipment: EquipmentPage,
  clients: ClientsPage,
  orders: OrdersPage,
  service: ServicePage,
  reports: ReportsPage,
  settings: SettingsPage,
};

const DEFAULT_VIEW_BY_ROLE = {
  'Администратор': 'dashboard',
  'Инженер': 'service',
  'Руководитель': 'reports',
};

function AppContent() {
  const { user } = useAuth();
  const [view, setView] = useState('dashboard');
  const [authScreen, setAuthScreen] = useState('login');

  useEffect(() => {
    if (user?.roleName) {
      const defaultView = DEFAULT_VIEW_BY_ROLE[user.roleName] || 'dashboard';
      setView(defaultView);
    }
  }, [user?.roleName]);

  if (!user) {
    if (authScreen === 'register') {
      return <RegisterPage onBack={() => setAuthScreen('login')} />;
    }
    return <LoginPage onShowRegister={() => setAuthScreen('register')} />;
  }

  const Page = views[view] || DashboardPage;
  return (
    <Layout view={view} onViewChange={setView}>
      {view === 'dashboard' ? <Page setView={setView} /> : <Page />}
    </Layout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
