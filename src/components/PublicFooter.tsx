import React from 'react';
import { Globe, Moon, Sprout, Sun } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const PublicFooter: React.FC = () => {
  const { navigate, loginAs, language, toggleLanguage, theme, toggleTheme, priceRecords, dataSource } =
    useApp();
  const isBn = language === 'bn';

  return (
    <footer className="border-t border-slate-200 bg-white py-12 dark:border-slate-800 dark:bg-[#111827]">
      <div className="mx-auto w-11/12 max-w-11/12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* Col 1: Brand Mission */}
          <div className="space-y-3">
            <button onClick={() => navigate('/')} className="flex items-center gap-2 text-left">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#059669] text-white">
                <Sprout className="h-4 w-4" />
              </span>
              <span className="text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                AgriPulse
              </span>
            </button>
            <p className="text-xs leading-relaxed text-[#475569] dark:text-slate-400">
              {isBn
                ? 'বাজার স্বচ্ছতা এবং বুদ্ধিমান প্রযুক্তির মাধ্যমে বাংলাদেশের কৃষি ব্যবস্থাকে শক্তিশালী করা।'
                : "Empowering Bangladesh's agricultural ecosystem through market transparency and intelligent technology."}
            </p>
          </div>

          {/* Col 2: Platform */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F172A] dark:text-[#F8FAFC]">
              {isBn ? 'প্ল্যাটফর্ম' : 'Platform'}
            </h3>
            <ul className="space-y-2 text-xs text-[#475569] dark:text-slate-400">
              <li>
                <button onClick={() => navigate('/markets')} className="hover:text-[#059669]">
                  {isBn ? 'লাইভ বাজার' : 'Live Market'}
                </button>
              </li>
              <li>
                <button onClick={() => loginAs('farmer')} className="hover:text-[#059669]">
                  {isBn ? 'কৃষক পোর্টাল' : 'Farmer Portal'}
                </button>
              </li>
              <li>
                <button onClick={() => loginAs('consumer')} className="hover:text-[#059669]">
                  {isBn ? 'ভোক্তা টুলস' : 'Consumer Tools'}
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Company */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F172A] dark:text-[#F8FAFC]">
              {isBn ? 'প্রতিষ্ঠান' : 'Company'}
            </h3>
            <ul className="space-y-2 text-xs text-[#475569] dark:text-slate-400">
              <li>
                <button onClick={() => navigate('/process')} className="hover:text-[#059669]">
                  {isBn ? 'প্রক্রিয়া ও পদ্ধতি' : 'Process & Methodology'}
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/about')} className="hover:text-[#059669]">
                  {isBn ? 'আমাদের সম্পর্কে' : 'About Us'}
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/login')} className="hover:text-[#059669]">
                  {isBn ? 'সাইন ইন' : 'Sign In'}
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: System & Language */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F172A] dark:text-[#F8FAFC]">
              {isBn ? 'সিস্টেম ও ভাষা' : 'System & Language'}
            </h3>
            <div className="text-xs text-[#059669] dark:text-emerald-400">
              {dataSource === 'supabase' ? 'Live Supabase Feed' : 'Latest Available Data'} ·{' '}
              {priceRecords.length} {isBn ? 'টি রেকর্ড' : 'records'}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={toggleLanguage}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                <Globe className="h-3.5 w-3.5 text-[#059669]" />
                <span>{isBn ? 'English' : 'বাংলা'}</span>
              </button>
              <button
                onClick={toggleTheme}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                {theme === 'dark' ? (
                  <Sun className="h-3.5 w-3.5 text-[#D97706]" />
                ) : (
                  <Moon className="h-3.5 w-3.5" />
                )}
                <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-200 pt-6 text-center text-xs text-[#475569] dark:border-slate-800 dark:text-slate-400 sm:text-left">
          © 2026 AgriPulse. All rights reserved.
        </div>
      </div>
    </footer>
  );
};
