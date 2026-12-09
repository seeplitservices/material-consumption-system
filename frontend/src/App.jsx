import React, { useState, useEffect, useRef } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import WeightCalculator from './components/WeightCalculator';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import DailyEntry from './pages/DailyEntry';
import MaterialStock from './pages/MaterialStock';
import MaterialMaster from './pages/MaterialMaster';
import ScrapAnalysis from './pages/ScrapAnalysis';
import ProductionSummary from './pages/ProductionSummary';
import HistoricalRecords from './pages/HistoricalRecords';
import Reports from './pages/Reports';
import UserManagement from './pages/UserManagement';
import Settings from './pages/Settings';

const VALID_PAGES = new Set([
  'dashboard',
  'daily-entry',
  'material-stock',
  'material-master',
  'scrap-analysis',
  'production-summary',
  'historical-records',
  'reports',
  'user-management',
  'settings'
]);

function getUrlRouteIntent() {
  if (typeof window === 'undefined') return { isAdminPath: false, page: null };
  const raw = `${window.location.pathname || ''}${window.location.hash || ''}`.toLowerCase().replace(/^\/+|\/+$/g, '');
  const slug = raw.replace(/^#/, '');
  if (slug === 'admin' || slug === 'director' || slug.startsWith('admin/') || slug.startsWith('director/')) {
    if (slug.includes('user')) return { isAdminPath: true, page: 'user-management' };
    if (slug.includes('setting')) return { isAdminPath: true, page: 'settings' };
    return { isAdminPath: true, page: 'dashboard' };
  }
  if (slug === 'users' || slug === 'user-management') {
    return { isAdminPath: true, page: 'user-management' };
  }
  if (VALID_PAGES.has(slug)) {
    return { isAdminPath: slug !== 'daily-entry' && slug !== 'historical-records', page: slug };
  }
  return { isAdminPath: false, page: null };
}

class PageErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Page render error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[60vh] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-2xl border border-rose-200 p-6 shadow-sm text-center space-y-3">
            <h2 className="text-base font-bold text-slate-900">Something went wrong loading this page</h2>
            <p className="text-xs text-slate-500">
              {this.state.error?.message || 'An unexpected rendering error occurred.'}
            </p>
            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  this.setState({ hasError: false, error: null });
                  if (this.props.onRecover) this.props.onRecover();
                }}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
              >
                Return to Home
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer"
              >
                Reload Page
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function AppContent() {
  const { user, loading, isDirector, logout } = useAuth();
  const routeIntent = getUrlRouteIntent();
  const [currentPage, setCurrentPage] = useState(() => {
    if (isDirector) return routeIntent.page || 'dashboard';
    return routeIntent.page === 'historical-records' ? 'historical-records' : 'daily-entry';
  });
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isCalcOpen, setIsCalcOpen] = useState(false);
  const [isRareModalOpen, setIsRareModalOpen] = useState(false);
  const [showAdminPrompt, setShowAdminPrompt] = useState(() => routeIntent.isAdminPath);
  const wasDirectorRef = useRef(isDirector);

  // Sync landing page when role changes (e.g. logging in as Director/Admin or Operator)
  useEffect(() => {
    if (!loading && user) {
      if (isDirector && !wasDirectorRef.current) {
        const intent = getUrlRouteIntent();
        setCurrentPage(intent.page || 'dashboard');
        setShowAdminPrompt(false);
      } else if (!isDirector && currentPage !== 'daily-entry' && currentPage !== 'historical-records') {
        setCurrentPage('daily-entry');
      }
      wasDirectorRef.current = isDirector;
    } else if (!loading && !user) {
      wasDirectorRef.current = false;
    }
  }, [isDirector, currentPage, user, loading]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center text-slate-800">
        <div className="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-xs font-semibold text-slate-500">Loading Material Control System...</p>
      </div>
    );
  }

  if (!user) {
    return <Login initialTab={routeIntent.isAdminPath ? 'director' : 'operator'} />;
  }

  if (!isDirector && showAdminPrompt) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-6 shadow-lg text-center space-y-4">
          <h2 className="text-base font-bold text-slate-900">Director / Admin Access Required</h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            You are currently signed in as <span className="font-semibold">{user.name || 'Data Entry Operator'}</span>. Sign in with Director / Admin credentials to open the Admin Portal.
          </p>
          <div className="flex flex-col sm:flex-row gap-2 pt-2">
            <button
              type="button"
              onClick={async () => {
                await logout();
                setShowAdminPrompt(false);
              }}
              className="flex-1 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
            >
              Switch to Director / Admin Login
            </button>
            <button
              type="button"
              onClick={() => {
                setShowAdminPrompt(false);
                if (window.location.pathname !== '/') {
                  window.history.replaceState({}, '', '/');
                }
              }}
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer"
            >
              Continue as Operator
            </button>
          </div>
        </div>
      </div>
    );
  }

  const PAGE_TITLES = {
    'dashboard': 'Manufacturing Executive Dashboard',
    'daily-entry': 'Daily Material Punching & Scrap Entry',
    'material-stock': 'Material Inventory Stock Ledger',
    'material-master': 'Material Master Specifications',
    'scrap-analysis': 'Scrap Generation & Wastage Analytics',
    'production-summary': 'Daily Punching & Cutbit Production Summary',
    'historical-records': 'Historical Transaction Archive',
    'reports': 'Management Reports & Multi-Format Exports',
    'user-management': 'User Roles & Access Control',
    'settings': 'System Settings & Google Sheets Connectivity'
  };

  const activePage = VALID_PAGES.has(currentPage)
    ? currentPage
    : (isDirector ? 'dashboard' : 'daily-entry');
  const currentTitle = PAGE_TITLES[activePage] || 'Material Control System';

  const renderPage = () => {
    if (!isDirector) {
      if (activePage === 'historical-records') return <HistoricalRecords />;
      return <DailyEntry onSaved={() => {}} />;
    }

    switch (activePage) {
      case 'dashboard':
        return <Dashboard onNavigateToEntry={() => setCurrentPage('daily-entry')} />;
      case 'daily-entry':
        return <DailyEntry onSaved={() => {}} />;
      case 'material-stock':
        return <MaterialStock />;
      case 'material-master':
        return (
          <MaterialMaster
            isRareModalOpen={isRareModalOpen}
            onToggleRareModal={setIsRareModalOpen}
          />
        );
      case 'scrap-analysis':
        return <ScrapAnalysis />;
      case 'production-summary':
        return <ProductionSummary />;
      case 'historical-records':
        return <HistoricalRecords />;
      case 'reports':
        return <Reports />;
      case 'user-management':
        return <UserManagement />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard onNavigateToEntry={() => setCurrentPage('daily-entry')} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex transition-colors">
      {/* Sidebar Navigation (with Mobile Drawer support) */}
      <Sidebar
        currentPage={activePage}
        onNavigate={(page) => {
          if (!isDirector && page !== 'daily-entry' && page !== 'historical-records') return;
          setCurrentPage(page);
        }}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        isDirector={isDirector}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      {/* Main Content Area: pl-0 on mobile, md:pl-20 / md:pl-64 on desktop */}
      <div
        className={`w-full flex-1 flex flex-col min-h-screen transition-all duration-300 pl-0 ${
          sidebarCollapsed ? 'md:pl-20' : 'md:pl-64'
        }`}
      >
        <Header
          pageTitle={currentTitle}
          onOpenCalculator={() => setIsCalcOpen(true)}
          onToggleMobileSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)}
        />

        <main className="flex-1 p-3 sm:p-4 md:p-6 max-w-7xl w-full mx-auto overflow-x-hidden">
          <PageErrorBoundary
            key={activePage}
            onRecover={() => setCurrentPage(isDirector ? 'dashboard' : 'daily-entry')}
          >
            {renderPage()}
          </PageErrorBoundary>
        </main>
      </div>

      {/* Global Interactive Sheet Weight Calculator Engine Modal */}
      <WeightCalculator
        isOpen={isCalcOpen}
        onClose={() => setIsCalcOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <PageErrorBoundary>
          <AppContent />
        </PageErrorBoundary>
      </AuthProvider>
    </ThemeProvider>
  );
}
