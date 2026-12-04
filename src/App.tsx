import React, { useEffect } from 'react';
import { AppProvider, NavSectionId, PATH_TO_NAV, useApp } from './context/AppContext';
import { UserRole } from './data/marketData';
import { Layout } from './components/Layout';
import { FloatingAiWidget } from './components/FloatingAiWidget';
import { LandingPage } from './pages/LandingPage';
import { PublicDirectory } from './pages/PublicDirectory';
import { AboutMethodology } from './pages/AboutMethodology';
import { LoginScreen } from './pages/LoginScreen';
import { DashboardOverview } from './pages/DashboardOverview';
import { FarmerTools } from './pages/FarmerTools';
import { ConsumerTools } from './pages/ConsumerTools';
import { CommodityAnalytics } from './pages/CommodityAnalytics';
import { HarvestLedger } from './pages/HarvestLedger';
import { PriceReportPortal } from './pages/PriceReportPortal';
import { AiInsights } from './pages/AiInsights';
import { AdminPanel } from './pages/AdminPanel';

const ALLOWED_NAVS: Record<UserRole, NavSectionId[]> = {
  farmer: [
    'overview',
    'live-markets',
    'profit-calc',
    'commodity-analytics',
    'harvest-ledger',
    'ai-assistant',
  ],
  consumer: [
    'overview',
    'cart-optimizer',
    'commodity-analytics',
    'anomalies',
    'price-reports',
    'ai-assistant',
  ],
  admin: [
    'overview',
    'admin-prices',
    'commodity-analytics',
    'anomalies',
    'price-reports',
    'ai-assistant',
    'settings',
  ],
};

const AppRouter: React.FC = () => {
  const { currentPath, navigate, isAuthenticated, role } = useApp();

  const isDashboardPath = currentPath === '/dashboard' || currentPath.startsWith('/dashboard/');
  const matchedNav = PATH_TO_NAV[currentPath];
  const isAllowedNav = matchedNav ? ALLOWED_NAVS[role].includes(matchedNav) : false;

  useEffect(() => {
    if (!isAuthenticated && isDashboardPath) {
      navigate('/login', true);
      return;
    }

    if (isAuthenticated && currentPath === '/login') {
      navigate('/dashboard', true);
      return;
    }

    if (isAuthenticated && isDashboardPath && !isAllowedNav) {
      navigate('/dashboard', true);
    }
  }, [isAuthenticated, isDashboardPath, currentPath, isAllowedNav, navigate]);

  // Public Routes
  if (currentPath === '/') {
    return (
      <LandingPage
        onOpenSignIn={() => navigate(isAuthenticated ? '/dashboard' : '/login')}
        onOpenDirectory={() => navigate('/markets')}
        onOpenAbout={() => navigate('/about')}
      />
    );
  }

  if (currentPath === '/markets') {
    return (
      <PublicDirectory
        onBack={() => navigate('/')}
        onOpenSignIn={() => navigate(isAuthenticated ? '/dashboard' : '/login')}
      />
    );
  }

  if (currentPath === '/about') {
    return (
      <AboutMethodology
        onBack={() => navigate('/')}
        onOpenSignIn={() => navigate(isAuthenticated ? '/dashboard' : '/login')}
      />
    );
  }

  if (currentPath === '/login') {
    return <LoginScreen onBack={() => navigate('/')} />;
  }

  // Protected Dashboard Routes
  if (!isAuthenticated) {
    return <LoginScreen onBack={() => navigate('/')} />;
  }

  if (isDashboardPath && isAllowedNav && matchedNav) {
    const renderDashboardPage = () => {
      switch (matchedNav) {
        case 'live-markets':
        case 'profit-calc':
          return <FarmerTools />;
        case 'cart-optimizer':
          return <ConsumerTools />;
        case 'commodity-analytics':
          return <CommodityAnalytics />;
        case 'harvest-ledger':
          return <HarvestLedger />;
        case 'price-reports':
          return <PriceReportPortal />;
        case 'ai-assistant':
        case 'anomalies':
          return <AiInsights />;
        case 'admin-prices':
        case 'settings':
          return <AdminPanel />;
        case 'overview':
        default:
          return <DashboardOverview />;
      }
    };

    return <Layout>{renderDashboardPage()}</Layout>;
  }

  // Fallback for unknown routes -> LandingPage
  return (
    <LandingPage
      onOpenSignIn={() => navigate(isAuthenticated ? '/dashboard' : '/login')}
      onOpenDirectory={() => navigate('/markets')}
      onOpenAbout={() => navigate('/about')}
    />
  );
};

export function App() {
  return (
    <AppProvider>
      <AppRouter />
      <FloatingAiWidget />
    </AppProvider>
  );
}

export default App;
