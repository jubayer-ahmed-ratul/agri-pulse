import React from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bot,
  Calculator,
  Database,
  Globe,
  Moon,
  ShoppingBasket,
  Sprout,
  Sun,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface AboutMethodologyProps {
  onBack: () => void;
  onOpenSignIn: () => void;
}

export const AboutMethodology: React.FC<AboutMethodologyProps> = ({ onBack, onOpenSignIn }) => {
  const {
    language,
    toggleLanguage,
    theme,
    toggleTheme,
    markets,
    commodities,
    priceRecords,
    dataSource,
  } = useApp();

  const isBn = language === 'bn';

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] dark:bg-[#0B1120] dark:text-[#F8FAFC]">
      {/* Floating Rounded Navbar */}
      <header className="sticky top-4 z-40 mx-auto mt-4 w-11/12 max-w-11/12 px-2">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-full border border-slate-200/80 bg-white/85 px-5 py-2.5 shadow-lg backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/85 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#475569] transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{isBn ? 'হোমে ফিরুন' : 'Back to Home'}</span>
            </button>

            <div className="hidden items-center gap-2 sm:flex">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#059669] text-white">
                <Sprout className="h-4 w-4" />
              </span>
              <span className="text-base font-bold tracking-tight">AgriPulse</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleLanguage}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800"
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
              onClick={onOpenSignIn}
              className="rounded-full bg-[#059669] px-5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#047857] sm:text-sm"
            >
              {isBn ? 'সাইন ইন' : 'Sign In'}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-11/12 max-w-11/12 space-y-8 px-2 py-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {isBn ? 'পদ্ধতি, গাণিতিক সূত্র ও স্বচ্ছতা' : 'Methodology & Supply Chain Transparency'}
          </h1>
          <p className="mt-1.5 max-w-3xl text-sm text-[#475569] dark:text-slate-400">
            {isBn
              ? 'AgriPulse কিভাবে কৃষকের নিট লাভ, ভোক্তার সাশ্রয় এবং সিন্ডিকেট মূল্য স্পাইক নির্ণয় করে।'
              : 'Transparent mathematical models powering Farmer Net Profit, Consumer Basket Savings, and Syndicate Anomaly Detection.'}
          </p>
        </div>

        {/* Formula Cards */}
        <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-400">
              <Calculator className="h-5 w-5" />
            </span>
            <h2 className="mt-4 text-lg font-bold">
              {isBn ? 'কৃষকের নিট লাভ সূত্র' : 'Farmer Net Profit'}
            </h2>
            <div className="mt-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-3 font-mono text-xs text-[#059669] dark:border-slate-800 dark:bg-slate-900 dark:text-emerald-400">
              Net Profit = (Wholesale Price × Qty) - (Transport Cost/kg × Qty)
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[#475569] dark:text-slate-400">
              {isBn
                ? 'উৎপাদন জেলা থেকে গন্তব্য বাজারের দূরত্ব ও প্রতি কেজি পরিবহন খরচ বাদ দিয়ে প্রকৃত নিট আয় নির্ণয় করা হয়।'
                : 'Adjusts corridor transport cost per kg from the farmer’s origin district to each destination hub to rank markets by true net return.'}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-[#D97706] dark:bg-amber-950/60 dark:text-amber-400">
              <ShoppingBasket className="h-5 w-5" />
            </span>
            <h2 className="mt-4 text-lg font-bold">
              {isBn ? 'ভোক্তা বাজার সাশ্রয়' : 'Consumer Basket Savings'}
            </h2>
            <div className="mt-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-3 font-mono text-xs text-[#D97706] dark:border-slate-800 dark:bg-slate-900 dark:text-amber-400">
              Savings = Max(Market Basket) - Min(Market Basket)
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[#475569] dark:text-slate-400">
              {isBn
                ? 'আপনার বাজারের সব পণ্যের মোট খুচরা মূল্য প্রতিটি বাজারে হিসাব করে সবচেয়ে সাশ্রয়ী বাজার ও মোট সাশ্রয় দেখায়।'
                : 'Sums retail prices across every item and quantity in your grocery list across all tracked markets to surface exact Taka savings.'}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-[#DC2626] dark:bg-red-950/60 dark:text-red-400">
              <AlertTriangle className="h-5 w-5" />
            </span>
            <h2 className="mt-4 text-lg font-bold">
              {isBn ? 'সিন্ডিকেট স্পাইক শনাক্তকরণ' : 'Syndicate Anomaly Detection'}
            </h2>
            <div className="mt-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-3 font-mono text-xs text-[#DC2626] dark:border-slate-800 dark:bg-slate-900 dark:text-red-400">
              Spike % = ((Today - Rolling Avg) / Rolling Avg) &gt; 25%
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[#475569] dark:text-slate-400">
              {isBn
                ? 'চলমান গড় মূল্যের চেয়ে ২৫%-এর বেশি আকস্মিক উল্লম্ফন হলে সিস্টেম স্বয়ংক্রিয়ভাবে তা মূল্য বিকৃতি হিসেবে চিহ্নিত করে।'
                : 'Automatically flags any market-commodity pair exceeding 25% above its rolling baseline average as a potential supply distortion.'}
            </p>
          </div>
        </section>

        {/* Live System Health & AI Architecture */}
        <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#111827] lg:col-span-7">
            <div className="flex items-center gap-2.5">
              <Database className="h-5 w-5 text-[#059669]" />
              <h2 className="text-lg font-bold">
                {isBn ? 'লাইভ সিস্টেম ও ডাটাবেস স্বাস্থ্য' : 'Live System Health Overview'}
              </h2>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 dark:border-slate-800 dark:bg-slate-900">
                <div className="tabular-nums text-2xl font-bold text-[#059669]">
                  {priceRecords.length}
                </div>
                <div className="mt-1 text-xs text-[#475569] dark:text-slate-400">
                  {isBn ? 'সিঙ্ককৃত রেকর্ড' : 'Synced Records'}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 dark:border-slate-800 dark:bg-slate-900">
                <div className="tabular-nums text-2xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  {markets.length}
                </div>
                <div className="mt-1 text-xs text-[#475569] dark:text-slate-400">
                  {isBn ? 'সক্রিয় বাজার' : 'Active Markets'}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 dark:border-slate-800 dark:bg-slate-900">
                <div className="tabular-nums text-2xl font-bold text-[#D97706]">
                  {commodities.length}
                </div>
                <div className="mt-1 text-xs text-[#475569] dark:text-slate-400">
                  {isBn ? 'পণ্য তালিকা' : 'Commodities'}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 dark:border-slate-800 dark:bg-slate-900">
                <div className="text-sm font-bold text-[#059669]">
                  {dataSource === 'supabase' ? 'Supabase' : 'Local Feed'}
                </div>
                <div className="mt-1 text-xs text-[#475569] dark:text-slate-400">
                  {isBn ? 'ডাটাবেস মোড' : 'Storage Engine'}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-gradient-to-br from-[#071617] via-[#0B2D2A] to-[#0F5C51] p-6 text-white shadow-sm lg:col-span-5">
            <div className="flex items-center gap-2.5">
              <Bot className="h-5 w-5 text-emerald-300" />
              <h2 className="text-lg font-bold">
                {isBn ? 'জেমিনি ২.৫ ফ্ল্যাশ এআই আর্কিটেকচার' : 'Gemini 2.5 Flash AI Architecture'}
              </h2>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-emerald-100/85">
              {isBn
                ? 'AgriPulse লাইভ ডাটাবেস স্ন্যাপশটসহ Google Gemini 2.5 Flash ব্যবহার করে এবং সংযোগ না থাকলে স্বয়ংক্রিয়ভাবে লোকাল স্ট্যাটিসটিক্যাল ইঞ্জিনে ফলব্যাক করে।'
                : 'AgriPulse grounds Google Gemini 2.5 Flash with live market snapshots, enforces strict agricultural-domain guardrails, and falls back seamlessly to a deterministic statistical engine offline.'}
            </p>
          </div>
        </section>
      </main>
    </div>
  );
};
