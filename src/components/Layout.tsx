import React, { useMemo, useState } from 'react';
import {
  Bell,
  Globe,
  LogOut,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Sun,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DemoScopeModal } from './DemoScopeModal';
import { ROLE_PROFILE_META, Sidebar } from './Sidebar';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    role,
    logout,
    setActiveNav,
    searchQuery,
    setSearchQuery,
    language,
    toggleLanguage,
    theme,
    toggleTheme,
    latestRecords,
  } = useApp();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isDemoOpen, setIsDemoOpen] = useState(false);

  const isBn = language === 'bn';
  const meta = ROLE_PROFILE_META[role];

  const anomalyCount = useMemo(() => {
    return latestRecords.filter((r) => {
      const gapPct =
        r.wholesalePrice > 0
          ? ((r.retailPrice - r.wholesalePrice) / r.wholesalePrice) * 100
          : 0;
      return Boolean(r.isAnomaly || gapPct >= 38);
    }).length;
  }, [latestRecords]);

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] text-[#0F172A] dark:bg-[#0B1120] dark:text-[#F8FAFC]">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden shrink-0 transition-all duration-200 lg:block ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className="sticky top-0 h-screen overflow-y-auto">
          <Sidebar
            collapsed={collapsed}
            onCloseMobile={() => setMobileOpen(false)}
            onOpenDemoModal={() => setIsDemoOpen(true)}
          />
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-64">
            <Sidebar
              collapsed={false}
              onCloseMobile={() => setMobileOpen(false)}
              onOpenDemoModal={() => setIsDemoOpen(true)}
            />
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Utility Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-slate-200/80 bg-[#F8FAFC]/90 px-4 py-3 backdrop-blur dark:border-slate-800 dark:bg-[#0B1120]/90 sm:px-6">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-slate-200 bg-white p-2 text-[#475569] hover:bg-slate-50 dark:border-slate-800 dark:bg-[#111827] dark:text-slate-300 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <button
              onClick={() => setCollapsed((prev) => !prev)}
              className="hidden rounded-lg border border-slate-200 bg-white p-2 text-[#475569] transition hover:bg-slate-50 dark:border-slate-800 dark:bg-[#111827] dark:text-slate-300 dark:hover:bg-slate-800 lg:inline-flex"
              aria-label="Toggle sidebar"
              title="Toggle Sidebar"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Global Search */}
            <div className="relative hidden sm:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value.replace(/[<>]/g, ''))}
                placeholder={isBn ? 'পণ্য বা বাজার খুঁজুন...' : 'Search commodities or markets...'}
                className="w-52 rounded-full border border-slate-200 bg-white py-1.5 pl-9 pr-4 text-xs text-[#0F172A] shadow-sm focus:border-[#059669] focus:outline-none dark:border-slate-800 dark:bg-[#111827] dark:text-[#F8FAFC] md:w-64"
              />
            </div>

            {/* EN / বাংলা Toggle */}
            <button
              onClick={toggleLanguage}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] shadow-sm transition hover:bg-slate-50 dark:border-slate-800 dark:bg-[#111827] dark:text-[#F8FAFC] dark:hover:bg-slate-800"
            >
              <Globe className="h-3.5 w-3.5 text-[#059669]" />
              <span>{isBn ? 'EN' : 'বাংলা'}</span>
            </button>

            {/* Dark Mode Toggle */}
            <button
              onClick={toggleTheme}
              className="rounded-full border border-slate-200 bg-white p-2 text-[#475569] shadow-sm transition hover:bg-slate-50 dark:border-slate-800 dark:bg-[#111827] dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label="Toggle dark mode"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-[#D97706]" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            {/* Anomaly Notification Bell (for consumer & admin, or AI for farmer) */}
            <button
              onClick={() => setActiveNav(role === 'farmer' ? 'ai-assistant' : 'anomalies')}
              className="relative rounded-full border border-slate-200 bg-white p-2 text-[#475569] shadow-sm transition hover:bg-slate-50 dark:border-slate-800 dark:bg-[#111827] dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label="Price anomaly alerts"
            >
              <Bell className="h-4 w-4" />
              {anomalyCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#DC2626] text-[10px] font-bold text-white">
                  {anomalyCount}
                </span>
              )}
            </button>

            {/* Logout / Switch Account */}
            <button
              onClick={logout}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#475569] shadow-sm transition hover:border-red-200 hover:bg-red-50 hover:text-[#DC2626] dark:border-slate-800 dark:bg-[#111827] dark:text-slate-300 dark:hover:bg-red-950/30 dark:hover:text-red-400"
              title={isBn ? 'লগআউট / অ্যাকাউন্ট বদল' : 'Logout / Switch Account'}
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden md:inline">{isBn ? 'লগআউট' : 'Switch Role'}</span>
            </button>

            {/* User Avatar */}
            <button
              onClick={() => setIsDemoOpen(true)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#059669] text-xs font-bold text-white shadow-sm ring-2 ring-emerald-100 dark:ring-emerald-900/40"
              title={isBn ? meta.nameBn : meta.nameEn}
            >
              {meta.initials}
            </button>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>

      <DemoScopeModal isOpen={isDemoOpen} onClose={() => setIsDemoOpen(false)} />
    </div>
  );
};
