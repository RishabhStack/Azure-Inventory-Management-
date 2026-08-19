import { useState, type ReactNode } from 'react';
import { useAuth } from '@/context/AuthContext';
import type { PageId } from '@/App';
import type { Role } from '@/types';
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  MinusCircle,
  ArrowLeftRight,
  FileBarChart,
  Users,
  Cloud,
  UserCircle,
  LogOut,
  Menu,
  X,
  Factory,
  Info,
  ChevronDown,
} from 'lucide-react';

interface NavItem {
  id: PageId;
  label: string;
  icon: ReactNode;
  roles: Role[];
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-[18px] w-[18px]" />, roles: ['ADMIN', 'STAFF', 'GUEST'] },
  { id: 'inventory', label: 'Inventory', icon: <Package className="h-[18px] w-[18px]" />, roles: ['ADMIN', 'STAFF', 'GUEST'] },
  { id: 'add-stock', label: 'Add Stock', icon: <PlusCircle className="h-[18px] w-[18px]" />, roles: ['ADMIN', 'STAFF'] },
  { id: 'subtract-stock', label: 'Subtract Stock', icon: <MinusCircle className="h-[18px] w-[18px]" />, roles: ['ADMIN', 'STAFF'] },
  { id: 'transactions', label: 'Transactions', icon: <ArrowLeftRight className="h-[18px] w-[18px]" />, roles: ['ADMIN', 'STAFF'] },
  { id: 'reports', label: 'Reports', icon: <FileBarChart className="h-[18px] w-[18px]" />, roles: ['ADMIN'] },
  { id: 'users', label: 'Users', icon: <Users className="h-[18px] w-[18px]" />, roles: ['ADMIN'] },
  { id: 'cloud', label: 'Cloud Status', icon: <Cloud className="h-[18px] w-[18px]" />, roles: ['ADMIN', 'STAFF', 'GUEST'] },
  { id: 'overview', label: 'Project Overview', icon: <Info className="h-[18px] w-[18px]" />, roles: ['ADMIN', 'STAFF', 'GUEST'] },
  { id: 'profile', label: 'Profile', icon: <UserCircle className="h-[18px] w-[18px]" />, roles: ['ADMIN', 'STAFF', 'GUEST'] },
];

const ROLE_BADGES: Record<Role, string> = {
  ADMIN: 'badge-admin',
  STAFF: 'badge-staff',
  GUEST: 'badge-guest',
};

interface AppLayoutProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  children: ReactNode;
}

export default function AppLayout({ currentPage, onNavigate, children }: AppLayoutProps) {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  if (!user) return null;

  const visibleItems = NAV_ITEMS.filter((item) => item.roles.includes(user.role));
  const isGuest = user.role === 'GUEST';

  const handleNav = (page: PageId) => {
    onNavigate(page);
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 h-screen w-64 bg-navy-950 text-navy-100 flex flex-col z-50 transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-5 py-5 border-b border-navy-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-accent-500 flex items-center justify-center shadow-md flex-shrink-0">
              <Factory className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-white tracking-tight">ROOPAM STEELS</h1>
              <p className="text-[10px] text-navy-400 leading-tight">Cloud Inventory System</p>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-navy-400 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5">
          {visibleItems.map((item) => {
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  active
                    ? 'bg-navy-800 text-white shadow-sm'
                    : 'text-navy-300 hover:bg-navy-900 hover:text-white'
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Guest badge */}
        {isGuest && (
          <div className="px-3 pb-3">
            <div className="rounded-lg bg-amber-500/10 border border-amber-500/30 px-3 py-2.5">
              <p className="text-xs font-semibold text-amber-300">Guest Mode</p>
              <p className="text-[11px] text-amber-400/70 mt-0.5">Read-only access</p>
            </div>
          </div>
        )}

        {/* Logout */}
        <div className="p-3 border-t border-navy-800">
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-navy-300 hover:bg-red-500/10 hover:text-red-400 transition-all"
          >
            <LogOut className="h-[18px] w-[18px]" />
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 lg:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden text-slate-600 hover:text-slate-900"
            >
              <Menu className="h-6 w-6" />
            </button>
            <div>
              <h2 className="text-base lg:text-lg font-bold text-slate-900 capitalize">
                {currentPage.replace(/-/g, ' ')}
              </h2>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="flex items-center gap-1.5 text-xs text-emerald-600 font-medium">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse-dot" />
                  System Online
                </span>
                <span className="text-slate-300">|</span>
                <span className="text-xs text-slate-500 font-medium">
                  Development Environment
                </span>
              </div>
            </div>
          </div>

          {/* User menu */}
          <div className="relative">
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <div className="w-9 h-9 rounded-full bg-navy-900 flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
                {user.full_name.charAt(0)}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-sm font-semibold text-slate-800 leading-tight">{user.full_name}</p>
                <span className={`text-[10px] ${ROLE_BADGES[user.role]}`}>{user.role}</span>
              </div>
              <ChevronDown className="h-4 w-4 text-slate-400 hidden sm:block" />
            </button>

            {userMenuOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} />
                <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl border border-slate-200 shadow-xl z-50 animate-scale-in overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-100">
                    <p className="text-sm font-semibold text-slate-800">{user.full_name}</p>
                    <p className="text-xs text-slate-500">{user.email}</p>
                    <span className={`mt-1.5 inline-block ${ROLE_BADGES[user.role]}`}>{user.role}</span>
                  </div>
                  <button
                    onClick={() => { onNavigate('profile'); setUserMenuOpen(false); }}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    <UserCircle className="h-4 w-4" />
                    My Profile
                  </button>
                  <button
                    onClick={logout}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors border-t border-slate-100"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              </>
            )}
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 lg:p-6 animate-fade-in">{children}</main>

        {/* Footer */}
        <footer className="px-4 lg:px-6 py-3 border-t border-slate-200 bg-white">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
            <p>Roopam Steels — Cloud Inventory Management System | 15-Day Azure Internship Project</p>
            <p>Demo Environment — Sample Inventory Data</p>
          </div>
        </footer>
      </div>
    </div>
  );
}
