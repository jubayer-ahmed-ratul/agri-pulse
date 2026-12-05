import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Calculator,
  Database,
  ShieldCheck,
  ShoppingBasket,
  Snowflake,
  Tractor,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PublicNavbar } from '../components/PublicNavbar';
import { PublicFooter } from '../components/PublicFooter';

export const ProcessPage: React.FC = () => {
  const { navigate, language, loginAs } = useApp();
  const isBn = language === 'bn';

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] dark:bg-[#0B1120] dark:text-[#F8FAFC]">
      <PublicNavbar />

      <main className="space-y-20 pb-20 pt-6">
        {/* Section 1: Process Hero */}
        <section className="mx-auto w-11/12 max-w-11/12">
          <div className="rounded-3xl bg-gradient-to-r from-[#071617] via-[#0B2D2A] to-[#0F5C51] p-8 text-white shadow-xl sm:p-12 lg:p-16">
            <div className="max-w-3xl">
              <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl sm:leading-tight">
                {isBn
                  ? 'কাঁচা বাজার তথ্য থেকে কার্যকর সিদ্ধান্ত পর্যন্ত'
                  : 'From Raw Market Prices to Actionable Decisions'}
              </h1>
              <p className="mt-4 text-sm leading-relaxed text-emerald-50/90 sm:text-lg">
                {isBn
                  ? 'AgriPulse কিভাবে একাধিক বাজার থেকে তথ্য সংগ্রহ, যাচাই, বিশ্লেষণ এবং কৃষক ও ভোক্তাদের জন্য সহজবোধ্য পরামর্শ তৈরি করে তা জানুন।'
                  : 'See how AgriPulse ingests multi-hub prices, validates anomalies with configurable statistical thresholds, and computes real-time profit and savings.'}
              </p>
            </div>
          </div>
        </section>

        {/* Section 2: 4-Stage Intelligence Pipeline */}
        <section className="mx-auto w-11/12 max-w-11/12">
          <div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {isBn ? '৪-ধাপের ইন্টেলিজেন্স পাইপলাইন' : '4-Stage Intelligence Pipeline'}
            </h2>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: '01',
                titleEn: 'Multi-Hub Price Collection',
                titleBn: 'মাল্টি-হাব মূল্য সংগ্রহ',
                descEn:
                  'Daily wholesale, retail, and transport cost records are synced from Supabase PostgreSQL and validated CSV imports.',
                descBn: 'সুপাবেস ও সিএসভি আপলোড থেকে দৈনিক পাইকারি, খুচরা এবং পরিবহন খরচ সংগ্রহ।',
                icon: Database,
              },
              {
                step: '02',
                titleEn: 'Configurable >25% Anomaly Check',
                titleBn: '>২৫% অসঙ্গতি থ্রেশহোল্ড যাচাই',
                descEn:
                  'Compares current prices against 14-day rolling baselines to flag unusual >25% movements for early awareness.',
                descBn: '১৪-দিনের গড় মূল্যের তুলনায় ২৫%-এর বেশি বৃদ্ধি প্রাথমিক সতর্কতার জন্য চিহ্নিত হয়।',
                icon: AlertTriangle,
              },
              {
                step: '03',
                titleEn: 'Transport & Storage Net-Profit Engine',
                titleBn: 'পরিবহন ও স্টোরেজ নিট লাভ ইঞ্জিন',
                descEn:
                  'Deducts origin-to-hub transport cost/kg, storage fees, and shrinkage to rank true net returns.',
                descBn: 'পরিবহন খরচ, কোল্ড স্টোরেজ ফি ও ওজন হ্রাস বাদ দিয়ে প্রকৃত নিট লাভ হিসাব।',
                icon: Calculator,
              },
              {
                step: '04',
                titleEn: 'Gemini 2.5 Flash Bilingual Insights',
                titleBn: 'জেমিনি ২.৫ ফ্ল্যাশ দ্বিভাষিক পরামর্শ',
                descEn:
                  'Grounded in live market snapshots to answer EN/বাংলা questions, with an automatic statistical fallback.',
                descBn: 'লাইভ বাজার তথ্যের ভিত্তিতে বাংলা ও ইংরেজিতে তাৎক্ষণিক প্রশ্নোত্তর।',
                icon: Bot,
              },
            ].map((stage) => {
              const Icon = stage.icon;
              return (
                <div
                  key={stage.step}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#111827]"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-400">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="text-xs font-bold text-[#D97706]">{stage.step}</span>
                  </div>
                  <h3 className="mt-4 text-base font-bold">
                    {isBn ? stage.titleBn : stage.titleEn}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#475569] dark:text-slate-400">
                    {isBn ? stage.descBn : stage.descEn}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Section 3: Transparent Calculation Formulas */}
        <section className="mx-auto w-11/12 max-w-11/12">
          <div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {isBn ? 'স্বচ্ছ গাণিতিক সূত্রসমূহ' : 'Transparent Calculation Formulas'}
            </h2>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
              <Calculator className="h-5 w-5 text-[#059669]" />
              <h3 className="mt-3 text-base font-bold">
                {isBn ? 'কৃষকের নিট লাভ' : 'Farmer Net Profit'}
              </h3>
              <div className="mt-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-3 font-mono text-xs text-[#059669] dark:border-slate-800 dark:bg-slate-900 dark:text-emerald-400">
                (Wholesale Price × Qty) − (Transport/kg × Qty)
              </div>
              <p className="mt-3 text-xs text-[#475569] dark:text-slate-400">
                {isBn
                  ? 'প্রতি কেজি পরিবহন খরচ বাদ দিয়ে সর্বোচ্চ লাভজনক গন্তব্য নির্ণয় করে।'
                  : 'Ranks all 6 markets from highest to lowest net return after corridor transport.'}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
              <Snowflake className="h-5 w-5 text-[#D97706]" />
              <h3 className="mt-3 text-base font-bold">
                {isBn ? 'কোল্ড স্টোরেজ নিট লাভ' : 'Cold Storage Net Gain'}
              </h3>
              <div className="mt-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-3 font-mono text-xs text-[#D97706] dark:border-slate-800 dark:bg-slate-900 dark:text-amber-400">
                (Remaining Qty × Future Price) − Storage Fee − Transport
              </div>
              <p className="mt-3 text-xs text-[#475569] dark:text-slate-400">
                {isBn
                  ? 'ওজন হ্রাস (%) ও সাপ্তাহিক স্টোরেজ ফি বাদ দিয়ে সংরক্ষণের লাভ তুলনা করে।'
                  : 'Accounts for weekly cold storage fees and weight shrinkage vs. selling today.'}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
              <ShoppingBasket className="h-5 w-5 text-[#059669]" />
              <h3 className="mt-3 text-base font-bold">
                {isBn ? 'ভোক্তার বাজার সাশ্রয়' : 'Consumer Bazar Savings'}
              </h3>
              <div className="mt-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-3 font-mono text-xs text-[#059669] dark:border-slate-800 dark:bg-slate-900 dark:text-emerald-400">
                Max(Market Basket) − Min(Market Basket)
              </div>
              <p className="mt-3 text-xs text-[#475569] dark:text-slate-400">
                {isBn
                  ? 'আপনার বাজারের সব পণ্যের মোট খরচ তুলনা করে সঠিক সাশ্রয় দেখায়।'
                  : 'Evaluates your multi-item grocery list across all markets to surface exact Taka savings.'}
              </p>
            </div>
          </div>
        </section>

        {/* Section 4: Interactive Role Journey */}
        <section className="mx-auto w-11/12 max-w-11/12">
          <div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {isBn ? 'ভূমিকাভিত্তিক কাজের ধাপ' : 'Interactive Role Journey'}
            </h2>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
              <div>
                <Tractor className="h-6 w-6 text-[#059669]" />
                <h3 className="mt-3 text-lg font-bold">{isBn ? 'কৃষকের যাত্রা' : 'Farmer Workflow'}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#475569] dark:text-slate-400">
                  {isBn
                    ? 'পণ্য ও পরিমাণ নির্বাচন → পরিবহন বাদে সেরা বাজার দেখা → কোল্ড স্টোরেজ তুলনা → ফসল খাতায় সংরক্ষণ।'
                    : 'Select crop & quantity → Compare net profit across 6 markets → Simulate cold storage → Log sales in Harvest Ledger.'}
                </p>
              </div>
              <button
                onClick={() => loginAs('farmer')}
                className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#059669] hover:underline"
              >
                <span>{isBn ? 'কৃষক হিসেবে দেখুন →' : 'Try Farmer Portal →'}</span>
              </button>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
              <div>
                <ShoppingBasket className="h-6 w-6 text-[#D97706]" />
                <h3 className="mt-3 text-lg font-bold">{isBn ? 'ভোক্তার যাত্রা' : 'Consumer Workflow'}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#475569] dark:text-slate-400">
                  {isBn
                    ? 'বাজার তালিকা তৈরি → সবচেয়ে সস্তা বাজার ও সাশ্রয় দেখা → টার্গেট মূল্য সতর্কতা → অতিরিক্ত মূল্য রিপোর্ট।'
                    : 'Build bazar cart → Find cheapest market & savings → Set target price alerts → Report retail overcharges.'}
                </p>
              </div>
              <button
                onClick={() => loginAs('consumer')}
                className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#D97706] hover:underline"
              >
                <span>{isBn ? 'ভোক্তা হিসেবে দেখুন →' : 'Try Consumer Portal →'}</span>
              </button>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
              <div>
                <ShieldCheck className="h-6 w-6 text-[#DC2626]" />
                <h3 className="mt-3 text-lg font-bold">{isBn ? 'অ্যাডমিনের যাত্রা' : 'Admin Workflow'}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#475569] dark:text-slate-400">
                  {isBn
                    ? 'দৈনিক মূল্য আপডেট/সিএসভি ইমপোর্ট → >২৫% স্পাইক পর্যালোচনা → ভোক্তা অভিযোগ যাচাই ও সমাধান।'
                    : 'Publish prices or upload validated CSVs → Monitor >25% threshold flags → Review & resolve consumer reports.'}
                </p>
              </div>
              <button
                onClick={() => loginAs('admin')}
                className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#DC2626] hover:underline"
              >
                <span>{isBn ? 'অ্যাডমিন হিসেবে দেখুন →' : 'Try Admin Portal →'}</span>
              </button>
            </div>
          </div>
        </section>

        {/* Section 5: Closing CTA */}
        <section className="mx-auto w-11/12 max-w-11/12">
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-[#111827] sm:flex-row sm:items-center sm:p-10">
            <div>
              <h2 className="text-xl font-bold sm:text-2xl">
                {isBn ? 'লাইভ টুলস পরীক্ষা করতে প্রস্তুত?' : 'Ready to Test the Live Intelligence Tools?'}
              </h2>
              <p className="mt-1 text-sm text-[#475569] dark:text-slate-400">
                {isBn
                  ? 'এক-ক্লিকে সাইন ইন করুন অথবা পাবলিক বাজার ডিরেক্টরি দেখুন।'
                  : 'Sign in with one click at /login or browse live market rates at /markets.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => navigate('/markets')}
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                {isBn ? 'লাইভ বাজার' : 'Browse /markets'}
              </button>
              <button
                onClick={() => navigate('/login')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#059669] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#047857]"
              >
                <span>{isBn ? 'সাইন ইন করুন' : 'Sign In'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
};
