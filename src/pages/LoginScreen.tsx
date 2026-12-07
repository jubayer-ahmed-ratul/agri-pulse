import React, { useState } from 'react';
import {
  ArrowLeft,
  ClipboardCheck,
  Eye,
  EyeOff,
  Globe,
  Lock,
  Mail,
  Moon,
  ShieldCheck,
  ShoppingBasket,
  Sprout,
  Sun,
  Tractor,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UserRole } from '../data/marketData';

const EMAIL_ROLE_MAP: Record<string, UserRole> = {
  'farmer@agripulse.bd': 'farmer',
  'user@agripulse.bd': 'consumer',
  'consumer@agripulse.bd': 'consumer',
  'agent@agripulse.bd': 'agent',
  'admin@agripulse.bd': 'admin',
};

const ROLE_DEFAULT_EMAIL: Record<UserRole, string> = {
  farmer: 'farmer@agripulse.bd',
  consumer: 'user@agripulse.bd',
  agent: 'agent@agripulse.bd',
  admin: 'admin@agripulse.bd',
};

function getPreselectedRoleFromUrl(): UserRole | null {
  try {
    const r = new URLSearchParams(window.location.search).get('role');
    if (r === 'farmer' || r === 'consumer' || r === 'agent' || r === 'admin') {
      return r;
    }
  } catch {
    // Ignore URL parse error
  }
  return null;
}

interface LoginScreenProps {
  onBack?: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onBack }) => {
  const { loginAs, language, toggleLanguage, theme, toggleTheme } = useApp();
  const isBn = language === 'bn';
  const preselectedRole = getPreselectedRoleFromUrl();

  const [email, setEmail] = useState(
    preselectedRole ? ROLE_DEFAULT_EMAIL[preselectedRole] : 'farmer@agripulse.bd'
  );
  const [password, setPassword] = useState('demo1234');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password.trim()) {
      setError(
        isBn
          ? 'অনুগ্রহ করে ইমেইল এবং পাসওয়ার্ড লিখুন।'
          : 'Please enter both email address and password.'
      );
      return;
    }

    const mappedRole = EMAIL_ROLE_MAP[normalizedEmail];
    if (!mappedRole) {
      setError(
        isBn
          ? 'অচেনা ইমেইল। farmer@agripulse.bd, user@agripulse.bd, agent@agripulse.bd বা admin@agripulse.bd ব্যবহার করুন।'
          : 'Unrecognized demo email. Use farmer@agripulse.bd, user@agripulse.bd, agent@agripulse.bd, or admin@agripulse.bd.'
      );
      return;
    }

    loginAs(mappedRole);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#0F172A] dark:bg-[#0B1120] dark:text-[#F8FAFC]">
      {/* Top Utility Controls */}
      <header className="flex items-center justify-between gap-2.5 px-4 py-4 sm:px-6">
        <div>
          {onBack && (
            <button
              onClick={onBack}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#475569] shadow-sm transition hover:bg-slate-50 dark:border-slate-800 dark:bg-[#111827] dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{isBn ? 'হোমে ফিরুন' : 'Back to Home'}</span>
            </button>
          )}
        </div>
        <div className="flex items-center gap-2.5">
        <button
          onClick={toggleLanguage}
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold shadow-sm transition hover:bg-slate-50 dark:border-slate-800 dark:bg-[#111827] dark:hover:bg-slate-800"
        >
          <Globe className="h-3.5 w-3.5 text-[#059669]" />
          <span>{isBn ? 'EN' : 'বাংলা'}</span>
        </button>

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
        </div>
      </header>

      {/* Centered Classic SaaS Login Card */}
      <main className="flex flex-1 items-center justify-center px-4 pb-10">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-sm dark:border-slate-800 dark:bg-[#111827] sm:p-8">
          {/* Logo & Title */}
          <div className="text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#059669] text-white shadow-sm">
              <Sprout className="h-6 w-6" />
            </div>
            <div className="mt-2 text-xs font-bold uppercase tracking-wider text-[#059669] dark:text-emerald-400">
              AgriPulse
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
              {isBn ? 'স্বাগতম' : 'Welcome back'}
            </h1>
            <p className="mt-1 text-sm text-[#475569] dark:text-slate-400">
              {isBn
                ? 'আপনার কৃষি বাজার তথ্য অ্যাকাউন্টে সাইন ইন করুন'
                : 'Sign in to your agricultural market intelligence account'}
            </p>
          </div>

          {/* Standard Login Form */}
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200"
              >
                {isBn ? 'ইমেইল ঠিকানা' : 'Email Address'}
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="farmer@agripulse.bd"
                  className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] py-2.5 pl-9 pr-3 text-sm text-[#0F172A] focus:border-[#059669] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200"
              >
                {isBn ? 'পাসওয়ার্ড' : 'Password'}
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] py-2.5 pl-9 pr-10 text-sm text-[#0F172A] focus:border-[#059669] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-[#DC2626] dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-400">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-xl bg-[#059669] py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#047857]"
            >
              {isBn ? 'সাইন ইন করুন' : 'Sign In'}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200 dark:border-slate-800" />
            </div>
            <div className="relative flex justify-center text-[11px] font-semibold uppercase tracking-wider">
              <span className="bg-white px-2.5 text-[#475569] dark:bg-[#111827] dark:text-slate-400">
                {isBn ? 'অথবা দ্রুত ডেমো লগইন' : 'OR QUICK DEMO LOGIN'}
              </span>
            </div>
          </div>

          {/* 4 Compact Quick Demo Buttons */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {(
              [
                {
                  role: 'farmer' as UserRole,
                  labelEn: 'Login as Farmer',
                  labelBn: 'কৃষক হিসেবে প্রবেশ',
                  icon: Tractor,
                },
                {
                  role: 'consumer' as UserRole,
                  labelEn: 'Login as Buyer',
                  labelBn: 'ক্রেতা হিসেবে প্রবেশ',
                  icon: ShoppingBasket,
                },
                {
                  role: 'agent' as UserRole,
                  labelEn: 'Login as Agent',
                  labelBn: 'এজেন্ট হিসেবে প্রবেশ',
                  icon: ClipboardCheck,
                },
                {
                  role: 'admin' as UserRole,
                  labelEn: 'Login as Admin',
                  labelBn: 'অ্যাডমিন হিসেবে প্রবেশ',
                  icon: ShieldCheck,
                },
              ] as const
            ).map((btn) => {
              const Icon = btn.icon;
              const isSelected = preselectedRole === btn.role;
              return (
                <button
                  key={btn.role}
                  type="button"
                  onClick={() => loginAs(btn.role)}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                    isSelected
                      ? 'border-[#059669] bg-emerald-50 text-[#059669] ring-2 ring-[#059669]/25 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-300'
                      : 'border-slate-200 bg-[#F8FAFC] text-[#0F172A] hover:border-[#059669] hover:bg-emerald-50/60 hover:text-[#059669] dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC] dark:hover:border-emerald-500'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 text-[#059669] dark:text-emerald-400" />
                  <span>{isBn ? btn.labelBn : btn.labelEn}</span>
                </button>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
};
