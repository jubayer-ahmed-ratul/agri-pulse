import React from 'react';
import {
  ArrowRight,
  Database,
  Eye,
  HeartHandshake,
  ShoppingBasket,
  Store,
  Tractor,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PublicNavbar } from '../components/PublicNavbar';
import { PublicFooter } from '../components/PublicFooter';

const ABOUT_HERO_IMG =
  'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1800&q=80';

export const AboutUs: React.FC = () => {
  const { navigate, language, markets, commodities, priceRecords } = useApp();
  const isBn = language === 'bn';

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] dark:bg-[#0B1120] dark:text-[#F8FAFC]">
      <PublicNavbar />

      <main className="space-y-20 pb-20 pt-6">
        {/* Section 1: Mission-Led Hero */}
        <section className="mx-auto w-11/12 max-w-11/12">
          <div className="relative overflow-hidden rounded-3xl border border-slate-200/40 shadow-xl dark:border-slate-800">
            <img
              src={ABOUT_HERO_IMG}
              alt="Bangladeshi agricultural community"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#071617]/95 via-[#0B2D2A]/85 to-[#0F5C51]/70" />

            <div className="relative z-10 px-7 py-16 sm:px-12 sm:py-20 lg:px-16">
              <div className="max-w-3xl">
                <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-tight">
                  {isBn
                    ? 'বাংলাদেশের জন্য একটি ন্যায্য কৃষি ভবিষ্যৎ গড়ে তোলা'
                    : 'Building a Fairer Agricultural Future for Bangladesh'}
                </h1>
                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-emerald-50/90 sm:text-lg">
                  {isBn
                    ? 'AgriPulse বিশ্বাস করে যে সঠিক বাজার তথ্য কোনো বিলাসিতা নয়—এটি প্রতিটি কৃষকের ন্যায্য আয় এবং প্রতিটি পরিবারের খাদ্য নিরাপত্তার মৌলিক ভিত্তি।'
                    : 'AgriPulse believes that timely market price information is not a luxury—it is the foundation of fair farmer income and predictable household food budgets across Bangladesh.'}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Why We Built AgriPulse */}
        <section className="mx-auto w-11/12 max-w-11/12">
          <div className="grid gap-8 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-[#111827] lg:grid-cols-12 lg:p-12">
            <div className="space-y-4 lg:col-span-6">
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                {isBn ? 'কেন আমরা AgriPulse তৈরি করেছি' : 'Why We Built AgriPulse'}
              </h2>
              <p className="text-sm leading-relaxed text-[#475569] dark:text-slate-300">
                {isBn
                  ? 'বগুড়া, যশোর বা রংপুরের একজন ক্ষুদ্র কৃষক যখন ফসল তোলেন, তখন ঢাকার পাইকারি বাজারে সেই ফসলের প্রকৃত চাহিদা বা দাম তার অজানা থাকে। অন্যদিকে শহরের পরিবারগুলোও প্রতিদিনের বাজারে দামের অস্থিরতায় বিভ্রান্ত হয়।'
                  : 'When a smallholder farmer in Bogura, Jashore, or Rangpur harvests produce, they rarely have real-time visibility into wholesale rates at major hubs. Meanwhile, urban households navigate daily retail volatility without reliable cross-market benchmarks.'}
              </p>
            </div>

            <div className="space-y-4 border-t border-slate-200 pt-6 dark:border-slate-800 lg:col-span-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
              <h3 className="text-lg font-bold text-[#059669] dark:text-emerald-400">
                {isBn ? 'তথ্যের মাধ্যমে সমতা' : 'Bridging the Gap with Open Transparency'}
              </h3>
              <p className="text-sm leading-relaxed text-[#475569] dark:text-slate-300">
                {isBn
                  ? 'উন্মুক্ত ও যাচাইযোগ্য বাজার তথ্য একত্রিত করে AgriPulse কৃষককে পরিবহন খরচ বাদে সর্বোচ্চ লাভজনক বাজার বেছে নিতে এবং ভোক্তাকে সবচেয়ে সাশ্রয়ী বাজারে কেনাকাটা করতে সক্ষম করে।'
                  : 'By unifying wholesale, retail, and corridor transport data on one bilingual platform, AgriPulse gives farmers the clarity to sell where net returns are highest and gives families the tools to stretch every taka.'}
              </p>
            </div>
          </div>
        </section>

        {/* Section 3: Our 3 Core Values */}
        <section className="mx-auto w-11/12 max-w-11/12">
          <div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {isBn ? 'আমাদের তিনটি মূল মূল্যবোধ' : 'Our 3 Core Values'}
            </h2>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-400">
                <Eye className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-lg font-bold">
                {isBn ? 'উন্মুক্ত মূল্য স্বচ্ছতা' : 'Open Price Transparency'}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#475569] dark:text-slate-400">
                {isBn
                  ? 'পাইকারি ও খুচরা দরের প্রকৃত ব্যবধান সবার জন্য উন্মুক্ত রাখা যাতে কোনো তথ্য লুকানো না থাকে।'
                  : 'Making wholesale-to-retail spreads visible to every citizen so supply chain pricing stays accountable.'}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-[#D97706] dark:bg-amber-950/60 dark:text-amber-400">
                <Tractor className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-lg font-bold">
                {isBn ? 'কৃষক-প্রথম লাভজনকতা' : 'Farmer-First Profitability'}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#475569] dark:text-slate-400">
                {isBn
                  ? 'পরিবহন ও কোল্ড স্টোরেজ খরচ বাদ দিয়ে কৃষকের প্রকৃত নিট আয় সর্বাধিক করা।'
                  : 'Focusing on true net profit after transport and storage fees rather than misleading gross market rates.'}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-[#DC2626] dark:bg-red-950/60 dark:text-red-400">
                <HeartHandshake className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-lg font-bold">
                {isBn ? 'সামাজিক দায়বদ্ধতা' : 'Community Accountability'}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#475569] dark:text-slate-400">
                {isBn
                  ? 'ভোক্তাদের সরাসরি অভিযোগ এবং পরিসংখ্যানগত স্পাইক মনিটরিংয়ের মাধ্যমে ন্যায্য বাজার রক্ষা করা।'
                  : 'Pairing objective statistical threshold monitoring with community overcharge reporting.'}
              </p>
            </div>
          </div>
        </section>

        {/* Section 4: Live Platform Reach */}
        <section className="mx-auto w-11/12 max-w-11/12">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
              <Store className="h-6 w-6 text-[#059669]" />
              <div className="tabular-nums mt-3 text-3xl font-bold">{markets.length}</div>
              <div className="mt-1 text-xs text-[#475569] dark:text-slate-400">
                {isBn ? 'পর্যবেক্ষণকৃত বাজার হাব' : 'Tracked Market Hubs'}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
              <ShoppingBasket className="h-6 w-6 text-[#D97706]" />
              <div className="tabular-nums mt-3 text-3xl font-bold">{commodities.length}</div>
              <div className="mt-1 text-xs text-[#475569] dark:text-slate-400">
                {isBn ? 'পর্যবেক্ষণকৃত নিত্যপণ্য' : 'Monitored Essentials'}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
              <Database className="h-6 w-6 text-[#059669]" />
              <div className="tabular-nums mt-3 text-3xl font-bold">{priceRecords.length}</div>
              <div className="mt-1 text-xs text-[#475569] dark:text-slate-400">
                {isBn ? 'যাচাইকৃত মূল্য রেকর্ড' : 'Verified Price Records'}
              </div>
            </div>
          </div>
        </section>

        {/* Section 5: Closing CTA Banner */}
        <section className="mx-auto w-11/12 max-w-11/12">
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-gradient-to-r from-[#071617] via-[#0B2D2A] to-[#0F5C51] p-8 text-white shadow-xl sm:flex-row sm:items-center sm:p-12">
            <div>
              <h2 className="text-2xl font-bold sm:text-3xl">
                {isBn ? 'আজই AgriPulse-এর সাথে যুক্ত হোন' : 'Explore Live Markets or Launch Your Portal'}
              </h2>
              <p className="mt-2 text-sm text-emerald-100/85">
                {isBn
                  ? 'লাইভ বাজার ডিরেক্টরি দেখুন অথবা এক-ক্লিকে ডেমো পোর্টালে সাইন ইন করুন।'
                  : 'Browse live market prices publicly or sign in for farmer, consumer, and admin tools.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => navigate('/markets')}
                className="rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                {isBn ? 'লাইভ বাজার' : 'Explore /markets'}
              </button>
              <button
                onClick={() => navigate('/login')}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-[#0F172A] transition hover:bg-emerald-50"
              >
                <span>{isBn ? 'সাইন ইন' : 'Sign In'}</span>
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
