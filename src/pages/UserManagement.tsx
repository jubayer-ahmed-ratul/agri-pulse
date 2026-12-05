import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  MapPin,
  RefreshCw,
  Search,
  Shield,
  ShieldAlert,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UserRole } from '../data/marketData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export interface ManagedUser {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  district: string;
  marketName?: string;
  joinedDate: string;
  lastActive: string;
  isActiveToday: boolean;
  submissionsCount: number;
  isSelf?: boolean;
}

const USERS_STORAGE_KEY = 'agripulse_admin_users_v1';

const SEEDED_USERS: ManagedUser[] = [
  {
    id: 'admin-self-1',
    fullName: 'Tariqul Islam',
    email: 'admin@agripulse.bd',
    phone: '+880 1711-000101',
    role: 'admin',
    district: 'Dhaka',
    marketName: 'Karwan Bazar',
    joinedDate: '2026-01-12',
    lastActive: 'Just now',
    isActiveToday: true,
    submissionsCount: 142,
    isSelf: true,
  },
  {
    id: 'farmer-1',
    fullName: 'Abdur Rahim',
    email: 'rahim.farmer@agripulse.bd',
    phone: '+880 1712-345601',
    role: 'farmer',
    district: 'Dinajpur',
    marketName: 'Dinajpur Bahadur Bazar',
    joinedDate: '2026-02-04',
    lastActive: '18 mins ago',
    isActiveToday: true,
    submissionsCount: 38,
  },
  {
    id: 'farmer-2',
    fullName: 'Mizanur Rahman',
    email: 'mizan.bogura@agripulse.bd',
    phone: '+880 1819-224410',
    role: 'farmer',
    district: 'Bogura',
    marketName: 'Mahasthangarh Bazar',
    joinedDate: '2026-02-19',
    lastActive: '2 hours ago',
    isActiveToday: true,
    submissionsCount: 27,
  },
  {
    id: 'agent-1',
    fullName: 'Kamrul Hasan',
    email: 'kamrul.agent@agripulse.bd',
    phone: '+880 1911-887722',
    role: 'agent',
    district: 'Dhaka',
    marketName: 'Karwan Bazar',
    joinedDate: '2026-01-25',
    lastActive: '5 mins ago',
    isActiveToday: true,
    submissionsCount: 214,
  },
  {
    id: 'agent-2',
    fullName: 'Sadia Afrin',
    email: 'sadia.ctg@agripulse.bd',
    phone: '+880 1675-990112',
    role: 'agent',
    district: 'Chattogram',
    marketName: 'Khatunganj',
    joinedDate: '2026-02-10',
    lastActive: '1 hour ago',
    isActiveToday: true,
    submissionsCount: 165,
  },
  {
    id: 'consumer-1',
    fullName: 'Nusrat Jahan',
    email: 'nusrat.buyer@agripulse.bd',
    phone: '+880 1755-443321',
    role: 'consumer',
    district: 'Dhaka',
    joinedDate: '2026-03-02',
    lastActive: '35 mins ago',
    isActiveToday: true,
    submissionsCount: 12,
  },
  {
    id: 'consumer-2',
    fullName: 'Tanvir Ahmed',
    email: 'tanvir.khulna@agripulse.bd',
    phone: '+880 1822-667788',
    role: 'consumer',
    district: 'Jashore',
    joinedDate: '2026-03-14',
    lastActive: '2 days ago',
    isActiveToday: false,
    submissionsCount: 5,
  },
  {
    id: 'farmer-3',
    fullName: 'Solaiman Mia',
    email: 'solaiman.rangpur@agripulse.bd',
    phone: '+880 1798-112233',
    role: 'farmer',
    district: 'Rangpur',
    joinedDate: '2026-03-21',
    lastActive: 'Yesterday',
    isActiveToday: false,
    submissionsCount: 19,
  },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

function normalizeRoleValue(raw: string | undefined | null): UserRole {
  const v = (raw ?? '').toLowerCase();
  if (v === 'farmer' || v === 'agent' || v === 'admin') return v;
  return 'consumer';
}

export const UserManagement: React.FC = () => {
  const { language, role: currentSessionRole } = useApp();
  const isBn = language === 'bn';

  const [users, setUsers] = useState<ManagedUser[]>(() => {
    try {
      const raw = localStorage.getItem(USERS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ManagedUser[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore storage error
    }
    return SEEDED_USERS;
  });

  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [toastMsg, setToastMsg] = useState<string>('');
  const [pendingDelete, setPendingDelete] = useState<ManagedUser | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
    } catch {
      // Ignore storage quota errors
    }
  }, [users]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3500);
  };

  const loadUsersFromSupabase = async () => {
    if (!isSupabaseConfigured || !supabase) return;
    setIsRefreshing(true);
    try {
      // Try user_profiles first (schema.sql), then fallback to profiles
      let rows: Record<string, unknown>[] | null = null;
      const res1 = await supabase.from('user_profiles').select('*');
      if (!res1.error && Array.isArray(res1.data) && res1.data.length > 0) {
        rows = res1.data as Record<string, unknown>[];
      } else {
        const res2 = await supabase.from('profiles').select('*');
        if (!res2.error && Array.isArray(res2.data) && res2.data.length > 0) {
          rows = res2.data as Record<string, unknown>[];
        }
      }

      if (rows && rows.length > 0) {
        const mapped: ManagedUser[] = rows.map((r) => ({
          id: String(r.id ?? `u-${Math.random()}`),
          fullName: String(r.full_name ?? r.name ?? 'AgriPulse User'),
          email: String(r.email ?? 'member@agripulse.bd'),
          phone: String(r.phone ?? '+880 1700-000000'),
          role: normalizeRoleValue(String(r.role ?? 'consumer')),
          district: String(r.district ?? 'Dhaka'),
          marketName: r.market_name ? String(r.market_name) : undefined,
          joinedDate: String(r.created_at ?? new Date().toISOString()).slice(0, 10),
          lastActive: r.last_active ? String(r.last_active) : isBn ? 'আজ' : 'Today',
          isActiveToday: Boolean(r.is_active_today ?? true),
          submissionsCount: Number(r.submissions_count ?? 0),
        }));
        setUsers((prev) => {
          const existingIds = new Set(mapped.map((m) => m.id));
          return [...mapped, ...prev.filter((p) => !existingIds.has(p.id))];
        });
      }
    } catch {
      // Gracefully keep local state if Supabase profiles table is restricted
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    void loadUsersFromSupabase();
  }, []);

  const kpis = useMemo(() => {
    const total = users.length;
    const consumers = users.filter((u) => u.role === 'consumer').length;
    const farmers = users.filter((u) => u.role === 'farmer').length;
    const agents = users.filter((u) => u.role === 'agent').length;
    const activeToday = users.filter((u) => u.isActiveToday).length;
    return { total, consumers, farmers, agents, activeToday };
  }, [users]);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (!q) return true;
      return (
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.phone.toLowerCase().includes(q) ||
        u.district.toLowerCase().includes(q) ||
        (u.marketName ?? '').toLowerCase().includes(q)
      );
    });
  }, [users, roleFilter, searchQuery]);

  const handleRoleChange = async (user: ManagedUser, nextRole: UserRole) => {
    if (user.isSelf && currentSessionRole === 'admin') {
      showToast(
        isBn
          ? 'নিজের অ্যাডমিন রোল পরিবর্তন করা যাবে না।'
          : 'You cannot demote your own active Admin account.'
      );
      return;
    }

    setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, role: nextRole } : u)));

    if (isSupabaseConfigured && supabase) {
      await supabase.from('user_profiles').update({ role: nextRole }).eq('id', user.id);
      await supabase.from('profiles').update({ role: nextRole }).eq('id', user.id);
    }

    showToast(
      isBn
        ? `${user.fullName}-এর রোল "${nextRole}"-এ আপডেট করা হয়েছে।`
        : `Updated ${user.fullName}'s role to ${nextRole}.`
    );
  };

  const confirmDeleteUser = async () => {
    if (!pendingDelete) return;
    const target = pendingDelete;
    if (target.isSelf && currentSessionRole === 'admin') {
      setPendingDelete(null);
      showToast(
        isBn
          ? 'নিজের অ্যাডমিন অ্যাকাউন্ট মুছে ফেলা যাবে না।'
          : 'You cannot delete your own active Admin account.'
      );
      return;
    }

    setUsers((prev) => prev.filter((u) => u.id !== target.id));
    setPendingDelete(null);

    if (isSupabaseConfigured && supabase) {
      await supabase.from('user_profiles').delete().eq('id', target.id);
      await supabase.from('profiles').delete().eq('id', target.id);
    }

    showToast(
      isBn
        ? `${target.fullName}-এর অ্যাকাউন্ট মুছে ফেলা হয়েছে।`
        : `Deleted user profile for ${target.fullName}.`
    );
  };

  const roleBadgeStyle = (r: UserRole) => {
    if (r === 'admin')
      return 'bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300';
    if (r === 'agent')
      return 'bg-cyan-100 text-cyan-700 dark:bg-cyan-950/60 dark:text-cyan-300';
    if (r === 'farmer')
      return 'bg-emerald-100 text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-300';
    return 'bg-amber-100 text-[#D97706] dark:bg-amber-950/60 dark:text-amber-300';
  };

  const roleLabel = (r: UserRole) => {
    if (!isBn) {
      return r === 'consumer'
        ? 'Customer'
        : r === 'farmer'
          ? 'Farmer'
          : r === 'agent'
            ? 'Agent'
            : 'Admin';
    }
    return r === 'consumer'
      ? 'ক্রেতা'
      : r === 'farmer'
        ? 'কৃষক'
        : r === 'agent'
          ? 'এজেন্ট'
          : 'অ্যাডমিন';
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
            {isBn ? 'ইউজার, কৃষক ও এজেন্ট ম্যানেজমেন্ট' : 'User Management & Activity Tracking'}
          </h1>
          <p className="mt-1 text-sm text-[#475569] dark:text-slate-400">
            {isBn
              ? 'সকল ব্যবহারকারী, কৃষক এবং বাজার এজেন্টের রোল, জেলা, ও কার্যক্রমের হিসাব পরিচালনা করুন।'
              : 'Manage registered buyers, farmers, and field agents—track activity and update roles in real time.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadUsersFromSupabase()}
          disabled={isRefreshing}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] shadow-sm transition hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-[#111827] dark:text-[#F8FAFC] dark:hover:bg-slate-800 sm:self-auto"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
          <span>{isBn ? 'তালিকা রিফ্রেশ' : 'Sync Profiles'}</span>
        </button>
      </div>

      {/* Toast Notification */}
      {toastMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-[#059669] dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* 5 Summary KPI Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
          <div className="flex items-center justify-between text-xs font-semibold text-[#475569] dark:text-slate-400">
            <span>{isBn ? 'মোট ইউজার' : 'Total Users'}</span>
            <Users className="h-4 w-4 text-[#059669]" />
          </div>
          <div className="tabular-nums mt-2 text-2xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
            {kpis.total}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
          <div className="flex items-center justify-between text-xs font-semibold text-[#475569] dark:text-slate-400">
            <span>{isBn ? 'ক্রেতা / ভোক্তা' : 'Customers'}</span>
            <UserCheck className="h-4 w-4 text-[#D97706]" />
          </div>
          <div className="tabular-nums mt-2 text-2xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
            {kpis.consumers}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
          <div className="flex items-center justify-between text-xs font-semibold text-[#475569] dark:text-slate-400">
            <span>{isBn ? 'কৃষক' : 'Farmers'}</span>
            <Users className="h-4 w-4 text-[#059669]" />
          </div>
          <div className="tabular-nums mt-2 text-2xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
            {kpis.farmers}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
          <div className="flex items-center justify-between text-xs font-semibold text-[#475569] dark:text-slate-400">
            <span>{isBn ? 'বাজার এজেন্ট' : 'Market Agents'}</span>
            <Shield className="h-4 w-4 text-cyan-600" />
          </div>
          <div className="tabular-nums mt-2 text-2xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
            {kpis.agents}
          </div>
        </div>

        <div className="col-span-2 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 shadow-sm dark:border-emerald-900/60 dark:bg-emerald-950/25 sm:col-span-1">
          <div className="flex items-center justify-between text-xs font-semibold text-[#059669] dark:text-emerald-400">
            <span>{isBn ? 'আজ সক্রিয়' : 'Active Today'}</span>
            <Activity className="h-4 w-4" />
          </div>
          <div className="tabular-nums mt-2 text-2xl font-bold text-[#059669] dark:text-emerald-300">
            {kpis.activeToday}
          </div>
        </div>
      </div>

      {/* Filter Tabs + Search Bar */}
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#111827] md:flex-row md:items-center">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'all', en: 'All', bn: 'সকল' },
              { id: 'consumer', en: 'Customer / User', bn: 'ক্রেতা' },
              { id: 'farmer', en: 'Farmer', bn: 'কৃষক' },
              { id: 'agent', en: 'Agent', bn: 'এজেন্ট' },
              { id: 'admin', en: 'Admin', bn: 'অ্যাডমিন' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setRoleFilter(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                roleFilter === tab.id
                  ? 'bg-[#059669] text-white shadow-sm'
                  : 'bg-[#F8FAFC] text-[#475569] hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {isBn ? tab.bn : tab.en}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              isBn ? 'নাম, ইমেইল, ফোন বা জেলা খুঁজুন...' : 'Search name, email, phone, or district...'
            }
            className="w-full rounded-lg border border-slate-200 bg-[#F8FAFC] py-2 pl-9 pr-3 text-xs text-[#0F172A] focus:border-[#059669] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
          />
        </div>
      </div>

      {/* User Information & Activity Tracking Table */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#111827]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-[#F8FAFC] text-[11px] uppercase tracking-wider text-[#475569] dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-400">
                <th className="py-3 pl-5 pr-3">{isBn ? 'ব্যবহারকারী' : 'User'}</th>
                <th className="py-3 px-3">{isBn ? 'জেলা ও বাজার' : 'District / Market'}</th>
                <th className="py-3 px-3">{isBn ? 'বর্তমান রোল' : 'Role'}</th>
                <th className="py-3 px-3">{isBn ? 'কার্যক্রম ও এন্ট্রি' : 'Activity & Entries'}</th>
                <th className="py-3 px-3">{isBn ? 'অবস্থা' : 'Status'}</th>
                <th className="py-3 pl-3 pr-5 text-right">{isBn ? 'রোল পরিবর্তন ও অ্যাকশন' : 'Manage'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredUsers.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-900/40">
                  <td className="py-3.5 pl-5 pr-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-[#059669] dark:bg-emerald-950/70 dark:text-emerald-300">
                        {getInitials(u.fullName)}
                      </span>
                      <div>
                        <div className="flex items-center gap-1.5 font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                          <span>{u.fullName}</span>
                          {u.isSelf && (
                            <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[9px] font-bold text-[#0F172A] dark:bg-slate-700 dark:text-slate-200">
                              {isBn ? 'আপনি' : 'YOU'}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[#475569] dark:text-slate-400">
                          {u.email} · {u.phone}
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="py-3.5 px-3 text-[#475569] dark:text-slate-300">
                    <div className="flex items-center gap-1 font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                      <MapPin className="h-3.5 w-3.5 text-[#059669]" />
                      <span>{u.district}</span>
                    </div>
                    {u.marketName && (
                      <div className="mt-0.5 text-[11px] text-[#475569] dark:text-slate-400">
                        {u.marketName}
                      </div>
                    )}
                  </td>

                  <td className="py-3.5 px-3">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${roleBadgeStyle(u.role)}`}
                    >
                      {roleLabel(u.role)}
                    </span>
                  </td>

                  <td className="py-3.5 px-3">
                    <div className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                      {u.submissionsCount} {isBn ? 'টি এন্ট্রি' : 'entries logged'}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#475569] dark:text-slate-400">
                      {isBn ? `যোগদান: ${u.joinedDate}` : `Joined ${u.joinedDate}`} · {u.lastActive}
                    </div>
                  </td>

                  <td className="py-3.5 px-3">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        u.isActiveToday
                          ? 'bg-emerald-50 text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-400'
                          : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          u.isActiveToday ? 'bg-[#059669]' : 'bg-slate-400'
                        }`}
                      />
                      {u.isActiveToday ? (isBn ? 'সক্রিয়' : 'Active') : isBn ? 'নিষ্ক্রিয়' : 'Idle'}
                    </span>
                  </td>

                  <td className="py-3.5 pl-3 pr-5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <select
                        value={u.role}
                        disabled={Boolean(u.isSelf && currentSessionRole === 'admin')}
                        onChange={(e) => void handleRoleChange(u, e.target.value as UserRole)}
                        aria-label={`Change role for ${u.fullName}`}
                        className="rounded-lg border border-slate-200 bg-[#F8FAFC] px-2 py-1 text-xs font-semibold text-[#0F172A] focus:border-[#059669] focus:outline-none disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
                      >
                        <option value="consumer">{isBn ? 'ক্রেতা' : 'Customer'}</option>
                        <option value="farmer">{isBn ? 'কৃষক' : 'Farmer'}</option>
                        <option value="agent">{isBn ? 'এজেন্ট' : 'Agent'}</option>
                        <option value="admin">{isBn ? 'অ্যাডমিন' : 'Admin'}</option>
                      </select>

                      <button
                        type="button"
                        disabled={Boolean(u.isSelf && currentSessionRole === 'admin')}
                        onClick={() => setPendingDelete(u)}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-[#DC2626] disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-red-950/40"
                        title={isBn ? 'ইউজার মুছুন' : 'Delete user'}
                        aria-label={`Delete ${u.fullName}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-xs text-[#475569] dark:text-slate-400">
                    {isBn ? 'কোনো ব্যবহারকারী পাওয়া যায়নি।' : 'No matching users found.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Delete Confirmation Dialog */}
      {pendingDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-[#111827]">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-[#DC2626] dark:bg-red-950/50">
                <ShieldAlert className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  {isBn ? 'ব্যবহারকারী মুছে ফেলবেন?' : 'Delete User Account?'}
                </h3>
                <p className="text-xs text-[#475569] dark:text-slate-400">
                  {pendingDelete.fullName} ({pendingDelete.email})
                </p>
              </div>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-[#475569] dark:text-slate-300">
              {isBn
                ? 'এই ব্যবহারকারীর প্রোফাইল স্থায়ীভাবে মুছে যাবে। আপনি কি নিশ্চিত?'
                : 'This will permanently remove the user profile from the directory and Supabase. This action cannot be undone.'}
            </p>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-[#475569] hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                {isBn ? 'বাতিল' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => void confirmDeleteUser()}
                className="rounded-lg bg-[#DC2626] px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
              >
                {isBn ? 'হ্যাঁ, মুছে ফেলুন' : 'Delete User'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
