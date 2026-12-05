import React, { useEffect } from 'react';
import { AppProvider, NavSectionId, PATH_TO_NAV, useApp } from './context/AppContext';
import { UserRole } from './data/marketData';
import { Layout } from './components/Layout';
import { FloatingAiWidget } from './components/FloatingAiWidget';
import { LandingPage } from './pages/LandingPage';
import { PublicDirectory } from './pages/PublicDirectory';
import { ProcessPage } from './pages/ProcessPage';
import { AboutUs } from './pages/AboutUs';
import { LoginScreen } from './pages/LoginScreen';
import { DashboardOverview } from './pages/DashboardOverview';
import { LiveMarkets } from './pages/LiveMarkets';
import { FarmerTools } from './pages/FarmerTools';
import { ConsumerTools } from './pages/ConsumerTools';
import { CommodityAnalytics } from './pages/CommodityAnalytics';
import { HarvestLedger } from './pages/HarvestLedger';
import { PriceReportPortal } from './pages/PriceReportPortal';
import { AgentPortal } from './pages/AgentPortal';
import { AiAssistant } from './pages/AiAssistant';
import { AiInsights } from './pages/AiInsights';
import { AdminPanel } from './pages/AdminPanel';
import { UserManagement } from './pages/UserManagement';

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
  agent: ['overview', 'agent-portal', 'live-markets', 'anomalies', 'ai-assistant'],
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
        onOpenProcess={() => navigate('/process')}
      />
    );
  }

  if (currentPath === '/markets') {
    return <PublicDirectory />;
  }

  if (currentPath === '/process') {
    return <ProcessPage />;
  }

  if (currentPath === '/about') {
    return <AboutUs />;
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
          return <LiveMarkets />;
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
        case 'agent-portal':
          return <AgentPortal />;
        case 'ai-assistant':
          return <AiAssistant />;
        case 'anomalies':
          return <AiInsights />;
        case 'admin-prices':
          return <AdminPanel />;
        case 'settings':
          return <UserManagement />;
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
      onOpenProcess={() => navigate('/process')}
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
