import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { ToastProvider } from '@/context/ToastContext';
import AppLayout from '@/components/AppLayout';
import LoginPage from '@/pages/LoginPage';
import Dashboard from '@/pages/Dashboard';
import Inventory from '@/pages/Inventory';
import StockOperation from '@/pages/StockOperation';
import Transactions from '@/pages/Transactions';
import Users from '@/pages/Users';
import Reports from '@/pages/Reports';
import CloudStatus from '@/pages/CloudStatus';
import Profile from '@/pages/Profile';
import ProjectOverview from '@/pages/ProjectOverview';
import type { Role } from '@/types';
import { Loader2 } from 'lucide-react';

export type PageId =
  | 'dashboard'
  | 'inventory'
  | 'add-stock'
  | 'subtract-stock'
  | 'transactions'
  | 'reports'
  | 'users'
  | 'cloud'
  | 'overview'
  | 'profile';

const PAGE_ROLES: Record<PageId, Role[]> = {
  dashboard: ['ADMIN', 'STAFF', 'GUEST'],
  inventory: ['ADMIN', 'STAFF', 'GUEST'],
  'add-stock': ['ADMIN', 'STAFF'],
  'subtract-stock': ['ADMIN', 'STAFF'],
  transactions: ['ADMIN', 'STAFF'],
  reports: ['ADMIN'],
  users: ['ADMIN'],
  cloud: ['ADMIN', 'STAFF', 'GUEST'],
  overview: ['ADMIN', 'STAFF', 'GUEST'],
  profile: ['ADMIN', 'STAFF', 'GUEST'],
};

function AppContent() {
  const { user, loading } = useAuth();
  const [page, setPage] = useState<PageId>('dashboard');

  useEffect(() => {
    if (user) {
      if (!PAGE_ROLES[page].includes(user.role)) {
        setPage('dashboard');
      }
    }
  }, [user, page]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-navy-500 mx-auto" />
          <p className="text-sm text-slate-400 mt-3">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  if (!PAGE_ROLES[page].includes(user.role)) {
    setPage('dashboard');
  }

  const renderPage = () => {
    switch (page) {
      case 'dashboard':
        return <Dashboard onNavigate={setPage} />;
      case 'inventory':
        return <Inventory onNavigate={setPage} />;
      case 'add-stock':
        return <StockOperation mode="add" />;
      case 'subtract-stock':
        return <StockOperation mode="subtract" />;
      case 'transactions':
        return <Transactions />;
      case 'reports':
        return <Reports />;
      case 'users':
        return <Users />;
      case 'cloud':
        return <CloudStatus />;
      case 'overview':
        return <ProjectOverview />;
      case 'profile':
        return <Profile />;
      default:
        return <Dashboard onNavigate={setPage} />;
    }
  };

  return (
    <AppLayout currentPage={page} onNavigate={setPage}>
      {renderPage()}
    </AppLayout>
  );
}

function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
