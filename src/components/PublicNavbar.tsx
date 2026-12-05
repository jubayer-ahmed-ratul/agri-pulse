import React from 'react';
import { Globe, Moon, Sprout, Sun } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const PublicNavbar: React.FC = () => {
  const { currentPath, navigate, isAuthenticated, language, toggleLanguage, theme, toggleTheme } =
    useApp();
  const isBn = language === 'bn';

  const navLinks = [
    { path: '/', labelEn: 'Home', labelBn: 'হোম' },
    { path: '/markets', labelEn: 'Live Market', labelBn: 'লাইভ বাজার' },
    { path: '/process', labelEn: 'Process', labelBn: 'প্রক্রিয়া' },
    { path: '/about', labelEn: 'About Us', labelBn: 'আমাদের সম্পর্কে' },
  ];

  return (
    <header className="sticky top-4 z-40 mx-auto mt-4 w-11/12 max-w-11/12">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-full border border-slate-200/80 bg-white/85 px-5 py-2.5 shadow-lg backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/85 sm:px-6">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2.5 text-left"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#059669] text-white shadow-sm">
            <Sprout className="h-5 w-5" />
          </span>
          <span className="text-lg font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
            AgriPulse
          </span>
        </button>

        <nav
          aria-label="Public navigation"
          className="hidden items-center gap-6 text-xs font-semibold lg:flex lg:text-sm"
        >
          {navLinks.map((link) => {
            const active = currentPath === link.path;
            return (
              <button
                key={link.path}
                onClick={() => navigate(link.path)}
                className={`transition ${
                  active
                    ? 'text-[#059669] dark:text-emerald-400'
                    : 'text-[#475569] hover:text-[#059669] dark:text-slate-300 dark:hover:text-emerald-400'
                }`}
              >
                {isBn ? link.labelBn : link.labelEn}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleLanguage}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-[#F8FAFC]"
          >
            <Globe className="h-3.5 w-3.5 text-[#059669]" />
            <span>{isBn ? 'EN' : 'বাংলা'}</span>
          </button>

          <button
            onClick={toggleTheme}
            className="rounded-full border border-slate-200 bg-white p-2 text-[#475569] transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            aria-label="Toggle dark mode"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-[#D97706]" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          <button
            onClick={() => navigate(isAuthenticated ? '/dashboard' : '/login')}
            className="hidden rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-semibold text-[#0F172A] transition hover:border-[#059669] hover:text-[#059669] dark:border-slate-700 dark:bg-slate-800 dark:text-[#F8FAFC] sm:inline-flex"
          >
            {isAuthenticated
              ? isBn
                ? 'ড্যাশবোর্ড'
                : 'Dashboard'
              : isBn
                ? 'শুরু করুন'
                : 'Get Started'}
          </button>

          <button
            onClick={() => navigate('/markets')}
            className="rounded-full bg-[#059669] px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#047857] sm:px-5 sm:py-2"
          >
            {isBn ? 'বাজার দেখুন' : 'Explore Market'}
          </button>
        </div>
      </div>
    </header>
  );
};
