import React, { useMemo } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Bot,
  Calculator,
  ClipboardCheck,
  Database,
  Flag,
  Info,
  LayoutDashboard,
  LineChart,
  LogOut,
  ShoppingBasket,
  Sprout,
  Store,
  Users,
  X,
} from 'lucide-react';
import { NavSectionId, useApp } from '../context/AppContext';
import { UserRole } from '../data/marketData';

interface NavItem {
  id: NavSectionId;
  labelEn: string;
  labelBn: string;
  icon: React.FC<{ className?: string }>;
  badgeCount?: number;
}

export const ROLE_PROFILE_META: Record<
  UserRole,
  { initials: string; nameEn: string; nameBn: string; labelEn: string; labelBn: string }
> = {
  farmer: {
    initials: 'AK',
    nameEn: 'Abdul Karim',
    nameBn: 'আব্দুল করিম',
    labelEn: 'Farmer',
    labelBn: 'কৃষক',
  },
  consumer: {
    initials: 'NJ',
    nameEn: 'Nusrat Jahan',
    nameBn: 'নুসরাত জাহান',
    labelEn: 'Consumer',
    labelBn: 'ভোক্তা',
  },
  agent: {
    initials: 'FA',
    nameEn: 'Farhana Akter',
    nameBn: 'ফারহানা আক্তার',
    labelEn: 'Market Agent',
    labelBn: 'মার্কেট এজেন্ট',
  },
  admin: {
    initials: 'MA',
    nameEn: 'Market Admin',
    nameBn: 'বাজার অ্যাডমিন',
    labelEn: 'Admin',
    labelBn: 'অ্যাডমিন',
  },
};

interface SidebarProps {
  collapsed: boolean;
  onCloseMobile: () => void;
  onOpenDemoModal: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  onCloseMobile,
  onOpenDemoModal,
}) => {
  const { role, setRole, logout, activeNav, setActiveNav, navigate, language, latestRecords } = useApp();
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

  const roleMenuItems: NavItem[] = useMemo(() => {
    if (role === 'farmer') {
      return [
        { id: 'overview', labelEn: 'Farmer Dashboard', labelBn: 'কৃষক ড্যাশবোর্ড', icon: LayoutDashboard },
        { id: 'live-markets', labelEn: 'Live Markets', labelBn: 'লাইভ বাজার', icon: Store },
        { id: 'profit-calc', labelEn: 'Net Profit Calc', labelBn: 'নিট লাভ হিসাব', icon: Calculator },
        { id: 'commodity-analytics', labelEn: 'Commodity Analytics', labelBn: 'পণ্য বিশ্লেষণ', icon: LineChart },
        { id: 'harvest-ledger', labelEn: 'Harvest Ledger', labelBn: 'ফসল খাতা ও স্টোরেজ', icon: BookOpen },
        { id: 'ai-assistant', labelEn: 'AI Assistant', labelBn: 'এআই সহকারী', icon: Bot },
      ];
    }

    if (role === 'consumer') {
      return [
        { id: 'overview', labelEn: 'User Bazar Dashboard', labelBn: 'ভোক্তা বাজার ড্যাশবোর্ড', icon: LayoutDashboard },
        { id: 'cart-optimizer', labelEn: 'Bazar Optimizer', labelBn: 'বাজার অপটিমাইজার', icon: ShoppingBasket },
        { id: 'commodity-analytics', labelEn: 'Commodity Analytics', labelBn: 'পণ্য বিশ্লেষণ', icon: LineChart },
        {
          id: 'anomalies',
          labelEn: 'Price Anomalies',
          labelBn: 'মূল্য অসঙ্গতি',
          icon: AlertTriangle,
          badgeCount: anomalyCount,
        },
        { id: 'price-reports', labelEn: 'Report Overcharge', labelBn: 'অতিরিক্ত মূল্য অভিযোগ', icon: Flag },
        { id: 'ai-assistant', labelEn: 'AI Assistant', labelBn: 'এআই সহকারী', icon: Bot },
      ];
    }

    if (role === 'agent') {
      return [
        { id: 'overview', labelEn: 'Agent Overview', labelBn: 'এজেন্ট ড্যাশবোর্ড', icon: LayoutDashboard },
        { id: 'agent-portal', labelEn: 'Submit Market & Prices', labelBn: 'বাজার ও মূল্য জমা', icon: ClipboardCheck },
        { id: 'live-markets', labelEn: 'Live Market Directory', labelBn: 'লাইভ বাজার', icon: Store },
        {
          id: 'anomalies',
          labelEn: 'Price Spike Monitor',
          labelBn: 'মূল্য স্পাইক মনিটর',
          icon: AlertTriangle,
          badgeCount: anomalyCount,
        },
        { id: 'ai-assistant', labelEn: 'AI Assistant', labelBn: 'এআই সহকারী', icon: Bot },
      ];
    }

    return [
      { id: 'overview', labelEn: 'Admin Command Dashboard', labelBn: 'অ্যাডমিন কমান্ড ড্যাশবোর্ড', icon: LayoutDashboard },
      { id: 'admin-prices', labelEn: 'Price Manager', labelBn: 'মূল্য ব্যবস্থাপনা', icon: Database },
      { id: 'commodity-analytics', labelEn: 'Commodity Analytics', labelBn: 'পণ্য বিশ্লেষণ', icon: LineChart },
      {
        id: 'anomalies',
        labelEn: 'Price Anomalies',
        labelBn: 'মূল্য অসঙ্গতি',
        icon: AlertTriangle,
        badgeCount: anomalyCount,
      },
      { id: 'price-reports', labelEn: 'Overcharge Reports', labelBn: 'অভিযোগ পর্যালোচনা', icon: Flag },
      { id: 'ai-assistant', labelEn: 'AI Assistant', labelBn: 'এআই সহকারী', icon: Bot },
      { id: 'settings', labelEn: 'User Management', labelBn: 'ইউজার ম্যানেজমেন্ট', icon: Users },
    ];
  }, [role, anomalyCount]);

  const handleNavClick = (id: NavSectionId) => {
    setActiveNav(id);
    onCloseMobile();
  };

  return (
    <div className="flex h-full flex-col justify-between bg-gradient-to-b from-[#071617] via-[#0B2D2A] to-[#0F5C51] p-4 text-white select-none">
      <div>
        {/* Brand Header */}
        <div className="flex items-center justify-between gap-2 pb-6">
          <button
            onClick={() => {
              navigate('/');
              onCloseMobile();
            }}
            className="flex items-center gap-2.5 text-left"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#059669] shadow-sm">
              <Sprout className="h-5 w-5" />
            </span>
            {!collapsed && (
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold tracking-tight text-white">AgriPulse</span>
                <span className="rounded bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-100">
                  {isBn ? meta.labelBn : meta.labelEn}
                </span>
              </div>
            )}
          </button>
          <button
            onClick={onCloseMobile}
            className="rounded-lg p-1 text-white/70 hover:bg-white/10 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Role-Specific Menu */}
        <div className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider text-emerald-200/60">
          {!collapsed && (isBn ? `${meta.labelBn} মেনু` : `${meta.labelEn} Portal`)}
        </div>
        <nav className="space-y-1.5" aria-label="Role sidebar navigation">
          {roleMenuItems.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                title={collapsed ? (isBn ? item.labelBn : item.labelEn) : undefined}
                className={`flex w-full min-w-0 items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm font-medium transition ${
                  active
                    ? 'border border-white/25 bg-white/10 text-white shadow-sm'
                    : 'border border-transparent text-emerald-100/80 hover:bg-white/5 hover:text-white'
                }`}
              >
                <span className="flex min-w-0 flex-1 items-center gap-2.5 text-left">
                  <Icon className="h-4 w-4 shrink-0" />
                  {!collapsed && (
                    <span className="min-w-0 flex-1 truncate whitespace-nowrap">
                      {isBn ? item.labelBn : item.labelEn}
                    </span>
                  )}
                </span>
                {!collapsed && item.badgeCount !== undefined && item.badgeCount > 0 && (
                  <span className="tabular-nums flex h-5 min-w-[20px] shrink-0 items-center justify-center rounded-full bg-white/20 px-1.5 text-[11px] font-semibold text-white">
                    {item.badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Profile + Quick Switch + Logout */}
      <div className="mt-6 space-y-2.5">
        {!collapsed && (
          <div className="rounded-xl border border-white/15 bg-white/10 p-3 backdrop-blur-sm">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-xs font-bold text-[#059669]">
                {meta.initials}
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-white">
                  {isBn ? meta.nameBn : meta.nameEn}
                </div>
                <span className="inline-block rounded bg-emerald-400/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-100">
                  {isBn ? meta.labelBn : meta.labelEn}
                </span>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-1 rounded-lg bg-black/20 p-1">
              {(['farmer', 'consumer', 'agent', 'admin'] as UserRole[]).map((r) => (
                <button
                  key={r}
                  onClick={() => setRole(r)}
                  className={`rounded-md py-1 text-[10px] font-semibold capitalize transition ${
                    role === r
                      ? r === 'agent'
                        ? 'bg-cyan-600 text-white shadow-sm'
                        : 'bg-[#059669] text-white shadow-sm'
                      : 'text-emerald-100/75 hover:text-white'
                  }`}
                >
                  {isBn ? ROLE_PROFILE_META[r].labelBn : ROLE_PROFILE_META[r].labelEn}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-2">
          <button
            onClick={onOpenDemoModal}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
          >
            <Info className="h-4 w-4 shrink-0" />
            {!collapsed && <span>{isBn ? 'ডেমো স্কোপ' : 'Demo Scope'}</span>}
          </button>

          <button
            onClick={logout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-black/20 px-3 py-2 text-xs font-semibold text-emerald-100 transition hover:bg-black/35 hover:text-white"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && <span>{isBn ? 'লগআউট / অ্যাকাউন্ট বদল' : 'Logout / Switch Account'}</span>}
          </button>
        </div>
      </div>
    </div>
  );
};
