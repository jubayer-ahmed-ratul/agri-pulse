import React, { useMemo } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Bot,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  Database,
  Flag,
  LineChart,
  ShieldCheck,
  ShoppingBasket,
  Snowflake,
  Store,
  Tractor,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PublicNavbar } from '../components/PublicNavbar';
import { PublicFooter } from '../components/PublicFooter';

interface LandingPageProps {
  onOpenSignIn: () => void;
  onOpenDirectory: () => void;
  onOpenProcess: () => void;
}

const HERO_IMG =
  'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1800&q=80';
const PROBLEM_IMG =
  'https://images.unsplash.com/photo-1488459716781-31db52582fe9?auto=format&fit=crop&w=1200&q=80';
const VISION_IMG =
  'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1800&q=80';

export const LandingPage: React.FC<LandingPageProps> = ({
  onOpenSignIn,
  onOpenDirectory,
  onOpenProcess,
}) => {
  const {
    language,
    markets,
    commodities,
    priceRecords,
    latestRecords,
    dataSource,
    loginAs,
    setActiveNav,
  } = useApp();

  const isBn = language === 'bn';

  const marketMap = useMemo(() => new Map(markets.map((m) => [m.id, m])), [markets]);

  // Live Pulse Data computed strictly from priceRecords & latestRecords
  const livePulse = useMemo(() => {
    const latestDate =
      latestRecords[0]?.recordedDate ??
      (priceRecords.length > 0 ? priceRecords[priceRecords.length - 1].recordedDate : '—');

    const previewRows = commodities.slice(0, 5).map((c) => {
      const recs = latestRecords.filter((r) => r.commodityId === c.id);
      const lowestRetail = recs.reduce(
        (min, cur) => (!min || cur.retailPrice < min.retailPrice ? cur : min),
        recs[0]
      );
      const highestWholesale = recs.reduce(
        (max, cur) => (!max || cur.wholesalePrice > max.wholesalePrice ? cur : max),
        recs[0]
      );
      const avgGapPct = recs.length
        ? Math.round(
            recs.reduce(
              (s, r) =>
                s + ((r.retailPrice - r.wholesalePrice) / Math.max(1, r.wholesalePrice)) * 100,
              0
            ) / recs.length
          )
        : 0;

      return {
        commodity: c,
        wholesalePrice: highestWholesale?.wholesalePrice ?? 0,
        wholesaleMarket: highestWholesale ? marketMap.get(highestWholesale.marketId) : undefined,
        retailPrice: lowestRetail?.retailPrice ?? 0,
        retailMarket: lowestRetail ? marketMap.get(lowestRetail.marketId) : undefined,
        avgGapPct,
      };
    });

    // Live >25% threshold monitoring count
    const baselineSums = new Map<string, { sum: number; count: number }>();
    priceRecords.forEach((r) => {
      const key = `${r.marketId}_${r.commodityId}`;
      const cur = baselineSums.get(key) ?? { sum: 0, count: 0 };
      cur.sum += r.retailPrice;
      cur.count += 1;
      baselineSums.set(key, cur);
    });

    const flaggedAnomalies = latestRecords.filter((rec) => {
      const stats = baselineSums.get(`${rec.marketId}_${rec.commodityId}`);
      const avg14 = stats && stats.count > 0 ? stats.sum / stats.count : rec.retailPrice;
      const spikePct = avg14 > 0 ? ((rec.retailPrice - avg14) / avg14) * 100 : 0;
      return Boolean(rec.isAnomaly || spikePct > 25);
    });

    return { latestDate, previewRows, flaggedCount: flaggedAnomalies.length };
  }, [priceRecords, latestRecords, commodities, marketMap]);

  const handleOpenRoleDashboard = (role: 'farmer' | 'consumer' | 'agent' | 'admin') => {
    loginAs(role);
    setActiveNav('overview');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] dark:bg-[#0B1120] dark:text-[#F8FAFC]">
      <PublicNavbar />

      <main id="top" className="space-y-24 pb-20 pt-6">
        {/* Section 02 — Hero Section */}
        <section className="mx-auto w-11/12 max-w-11/12">
          <div className="relative overflow-hidden rounded-3xl border border-slate-200/40 shadow-xl dark:border-slate-800">
            <img
              src={HERO_IMG}
              alt="Bangladeshi agricultural harvest market"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#071617]/95 via-[#0B2D2A]/85 to-[#0F5C51]/70" />

            <div className="relative z-10 px-7 py-14 sm:px-12 sm:py-20 lg:px-16 lg:py-24">
              <div className="animate-fade-in-up max-w-3xl">
                <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-[1.12]">
                  {isBn
                    ? 'কৃষকের ন্যায্যমূল্য এবং ভোক্তার সাশ্রয়ী বাজার নিশ্চিত করতে তথ্যনির্ভর, স্বচ্ছ ও স্মার্ট কৃষি বাজার ব্যবস্থা গড়ে তোলাই AgriPulse-এর লক্ষ্য।'
                    : 'Empowering Farmers. Connecting Markets. Ensuring Fair Prices.'}
                </h1>
                <p className="mt-5 max-w-2xl text-sm leading-relaxed text-emerald-50/90 sm:text-lg">
                  {isBn
                    ? 'রিয়েল-টাইম বাজার মূল্য তথ্য এবং বুদ্ধিমান বিশ্লেষণের মাধ্যমে আমরা বাংলাদেশের কৃষক, ভোক্তা এবং বাজার ব্যবস্থাকে একসাথে সংযুক্ত করছি।'
                    : 'AgriPulse is building a smarter and more transparent agricultural marketplace for Bangladesh. We connect farmers, consumers, and market insights through real-time price information and intelligent tools.'}
                </p>

                <div className="mt-8 flex flex-wrap gap-3.5">
                  <button
                    onClick={onOpenDirectory}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#059669] px-6 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-[#047857]"
                  >
                    <span>{isBn ? 'লাইভ বাজার দেখুন' : 'Explore Live Market'}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  <a
                    href="#mission"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
                  >
                    <span>{isBn ? 'আমাদের লক্ষ্য জানুন' : 'Discover Our Mission'}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 03 — The Problem (Asymmetric Split + 3 Editorial Blocks) */}
        <section className="mx-auto w-11/12 max-w-11/12">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-3xl border border-slate-200 shadow-sm dark:border-slate-800">
                <img
                  src={PROBLEM_IMG}
                  alt="Agricultural wholesale supply chain"
                  className="h-80 w-full object-cover sm:h-[440px]"
                />
              </div>
            </div>

            <div className="space-y-6 lg:col-span-7">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] sm:text-3xl">
                  {isBn
                    ? 'প্রতিটি বাজার দরের পেছনের বাস্তব চ্যালেঞ্জ'
                    : 'The Challenge Behind Every Market Price'}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#475569] dark:text-slate-300 sm:text-base">
                  {isBn
                    ? 'প্রতিটি সবজি, শস্য ও নিত্যপ্রয়োজনীয় খাদ্যের পেছনে রয়েছে একটি জটিল সরবরাহ শৃঙ্খল। কৃষকরা প্রায়ই তাদের কঠোর পরিশ্রমের ন্যায্য দাম পান না, আর ভোক্তারা নির্ভরযোগ্য তথ্যের অভাবে অপ্রত্যাশিত খুচরা মূল্যের মুখোমুখি হন।'
                    : 'Behind every vegetable, grain, and essential food item lies a complex supply chain. Farmers often struggle to receive fair prices for their hard work, while consumers face unpredictable retail prices and limited access to reliable market information.'}
                </p>
              </div>

              <div className="space-y-5 border-t border-slate-200 pt-5 dark:border-slate-800">
                <div className="flex gap-4 border-l-2 border-[#059669] pl-4">
                  <span className="tabular-nums text-sm font-bold text-[#059669]">01</span>
                  <div>
                    <h3 className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                      {isBn ? 'ন্যায্য মূল্যের জন্য কৃষকের সংগ্রাম' : 'Farmers Struggle for Fair Prices'}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#475569] dark:text-slate-400">
                      {isBn
                        ? 'বাজার তথ্যের সীমিত সুযোগ লাভজনক বিক্রির সিদ্ধান্তকে বাধাগ্রস্ত করে।'
                        : 'Limited market visibility restricts profitable selling choices across regional hubs.'}
                    </p>
                  </div>
                </div>

                <div className="flex gap-4 border-l-2 border-[#D97706] pl-4">
                  <span className="tabular-nums text-sm font-bold text-[#D97706]">02</span>
                  <div>
                    <h3 className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                      {isBn ? 'মূল্য তথ্যের ব্যবধান' : 'Price Information Gaps'}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#475569] dark:text-slate-400">
                      {isBn
                        ? 'পাইকারি থেকে খুচরা দরের অস্বচ্ছ ব্যবধান প্রকৃত বাজার পরিস্থিতিকে আড়াল করে।'
                        : 'Wholesale-to-retail gaps obscure real market conditions between farm-gate and city.'}
                    </p>
                  </div>
                </div>

                <div className="flex gap-4 border-l-2 border-[#DC2626] pl-4">
                  <span className="tabular-nums text-sm font-bold text-[#DC2626]">03</span>
                  <div>
                    <h3 className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                      {isBn ? 'ভোক্তাদের ক্রমবর্ধমান ব্যয়' : 'Consumers Face Rising Costs'}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#475569] dark:text-slate-400">
                      {isBn
                        ? 'স্বচ্ছ তুলনার অভাবে পরিবারের মাসিক বাজেট পরিকল্পনা কঠিন হয়ে পড়ে।'
                        : 'Lack of transparent cross-market comparison makes household budget planning difficult.'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 04 — Why Market Transparency Matters (#mission) */}
        <section id="mission" className="mx-auto w-11/12 max-w-11/12">
          <div className="rounded-3xl border border-emerald-200/70 bg-emerald-50/60 p-8 dark:border-emerald-900/50 dark:bg-emerald-950/20 sm:p-12">
            <div className="max-w-3xl">
              <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] sm:text-3xl">
                {isBn ? 'স্বচ্ছ বাজার সবার জন্যই কল্যাণকর' : 'A Transparent Market Benefits Everyone'}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#475569] dark:text-slate-300 sm:text-base">
                {isBn
                  ? 'যখন সঠিক বাজার তথ্য সবার জন্য সহজলভ্য হয়, তখন কৃষকরা বুদ্ধিমান বিক্রয় সিদ্ধান্ত নিতে পারেন, ভোক্তারা কেনাকাটার আগে দাম তুলনা করতে পারেন এবং সবাই কৃষি সরবরাহ শৃঙ্খল সম্পর্কে স্পষ্ট ধারণা পান।'
                  : 'When accurate market information becomes accessible, farmers can make smarter selling decisions, consumers can compare prices before shopping, and everyone gains a clearer understanding of the agricultural supply chain.'}
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  en: 'Fairer Selling Opportunities',
                  bn: 'ন্যায্য বিক্রয়ের সুযোগ',
                },
                {
                  en: 'Smarter Buying Decisions',
                  bn: 'সাশ্রয়ী ক্রয় সিদ্ধান্ত',
                },
                {
                  en: 'Better Price Awareness',
                  bn: 'সঠিক মূল্য সচেতনতা',
                },
                {
                  en: 'Data-Driven Market Insights',
                  bn: 'তথ্যনির্ভর বাজার বিশ্লেষণ',
                },
              ].map((pillar) => (
                <div
                  key={pillar.en}
                  className="flex items-center gap-3 rounded-2xl border border-emerald-200/80 bg-white p-4 shadow-sm dark:border-emerald-900/60 dark:bg-[#111827]"
                >
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-[#059669]" />
                  <span className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                    {isBn ? pillar.bn : pillar.en}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 05 — Meet AgriPulse */}
        <section className="mx-auto w-11/12 max-w-11/12">
          <div className="grid items-center gap-8 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-[#111827] lg:grid-cols-12 lg:p-12">
            <div className="space-y-4 lg:col-span-7">
              <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] sm:text-3xl">
                {isBn ? 'পরিচিত হোন AgriPulse-এর সাথে' : 'Introducing AgriPulse'}
              </h2>
              <p className="text-sm leading-relaxed text-[#475569] dark:text-slate-300 sm:text-base">
                {isBn
                  ? 'AgriPulse হলো একটি তথ্যনির্ভর কৃষি বাজার বিশ্লেষণ প্ল্যাটফর্ম, যা কৃষক ও ভোক্তাদের মধ্যকার তথ্যের দূরত্ব কমাতে তৈরি। বাজার দর, বিশ্লেষণ টুলস, অসঙ্গতি পর্যবেক্ষণ এবং এআই পরামর্শ এক প্ল্যাটফর্মে এনে এটি সঠিক সিদ্ধান্ত নিতে সাহায্য করে।'
                  : 'AgriPulse is a data-driven agricultural market intelligence platform designed to bridge the information gap between farmers and consumers. By bringing market prices, analytical tools, price anomaly monitoring, and AI-powered insights into one platform, AgriPulse helps users make more informed agricultural and purchasing decisions.'}
              </p>
              <button
                onClick={onOpenSignIn}
                className="inline-flex items-center gap-2 rounded-xl bg-[#059669] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#047857]"
              >
                <span>{isBn ? 'প্ল্যাটফর্ম ঘুরে দেখুন' : 'Explore the Platform'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-3 lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 dark:border-slate-800 dark:bg-slate-900">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  {isBn ? 'বিচ্ছিন্ন তথ্য ব্যবস্থা' : 'Fragmented Traditional Info'}
                </div>
                <div className="mt-1 text-sm text-[#475569] dark:text-slate-300">
                  {isBn
                    ? 'মৌখিক দর, বিলম্বিত খবর এবং পরিবহন খরচের কোনো সমন্বিত হিসাব নেই।'
                    : 'Word-of-mouth rates, delayed news, and zero visibility into corridor transport costs.'}
                </div>
              </div>

              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/30">
                <div className="text-xs font-bold uppercase tracking-wider text-[#059669] dark:text-emerald-400">
                  {isBn ? 'AgriPulse সমন্বিত ইঞ্জিন' : 'AgriPulse Unified Intelligence'}
                </div>
                <div className="mt-1 text-sm font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                  {isBn
                    ? 'লাইভ পাইকারি ও খুচরা তুলনা, নেট লাভ হিসাব, স্পাইক সতর্কতা এবং দ্বিভাষিক এআই সহকারী।'
                    : 'Live wholesale & retail comparison, net profit math, spike monitoring, and bilingual AI.'}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 06 — Live Market Pulse (100% Real Supabase Data) */}
        <section className="mx-auto w-11/12 max-w-11/12">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] sm:text-3xl">
                {isBn ? 'আপনার বাজার জানুন। সঠিক দাম জানুন।' : 'Know Your Market. Know Your Price.'}
              </h2>
              <p className="mt-2 text-sm text-[#475569] dark:text-slate-400">
                {isBn
                  ? 'বাংলাদেশের বিভিন্ন পাইকারি ও খুচরা বাজারের তথ্য জানুন, পণ্যের দাম তুলনা করুন এবং বাজারভেদে দামের পার্থক্য বুঝুন।'
                  : 'Stay informed with market price information from different wholesale and retail markets across Bangladesh. Compare commodity prices, explore market trends, and understand how prices vary from one location to another.'}
              </p>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-[#059669] dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-400">
              <span className="h-2 w-2 rounded-full bg-[#059669]" />
              {dataSource === 'supabase'
                ? isBn
                  ? 'লাইভ সুপাবেস ফিড'
                  : 'Live Supabase Feed'
                : isBn
                  ? 'সর্বশেষ উপলব্ধ তথ্য'
                  : 'Latest Available Data'}
            </span>
          </div>

          {/* 4 Live Database Metrics */}
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
              <div className="text-xs font-medium text-[#475569] dark:text-slate-400">
                {isBn ? 'মোট বাজার রেকর্ড' : 'Total Market Records'}
              </div>
              <div className="tabular-nums mt-1 text-2xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                {priceRecords.length}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
              <div className="text-xs font-medium text-[#475569] dark:text-slate-400">
                {isBn ? 'পর্যবেক্ষণকৃত বাজার' : 'Tracked Markets'}
              </div>
              <div className="tabular-nums mt-1 text-2xl font-bold text-[#059669] dark:text-emerald-400">
                {markets.length}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
              <div className="text-xs font-medium text-[#475569] dark:text-slate-400">
                {isBn ? 'উপলব্ধ পণ্য' : 'Available Commodities'}
              </div>
              <div className="tabular-nums mt-1 text-2xl font-bold text-[#D97706] dark:text-amber-400">
                {commodities.length}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
              <div className="text-xs font-medium text-[#475569] dark:text-slate-400">
                {isBn ? 'সর্বশেষ মূল্য আপডেট' : 'Latest Price Updates'}
              </div>
              <div className="tabular-nums mt-1 text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                {livePulse.latestDate}
              </div>
            </div>
          </div>

          {/* Interactive Wholesale vs Retail Comparison Table */}
          <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#111827]">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-[#475569] dark:bg-slate-900 dark:text-slate-400">
                  <tr>
                    <th className="px-5 py-3.5">{isBn ? 'পণ্য' : 'Commodity'}</th>
                    <th className="px-5 py-3.5 text-right">{isBn ? 'সেরা পাইকারি' : 'Top Wholesale'}</th>
                    <th className="px-5 py-3.5 text-right">{isBn ? 'সর্বনিম্ন খুচরা' : 'Lowest Retail'}</th>
                    <th className="px-5 py-3.5 text-right">{isBn ? 'গড় ব্যবধান' : 'Avg Gap'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {livePulse.previewRows.map((row) => (
                    <tr key={row.commodity.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="px-5 py-3.5 font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                        {isBn ? row.commodity.nameBn : row.commodity.nameEn}
                        <span className="ml-1.5 text-xs font-normal text-[#475569] dark:text-slate-400">
                          /{isBn ? row.commodity.unitBn : row.commodity.unit}
                        </span>
                      </td>
                      <td className="tabular-nums px-5 py-3.5 text-right">
                        <span className="font-bold text-[#059669] dark:text-emerald-400">
                          ৳{row.wholesalePrice}
                        </span>
                        <span className="ml-1.5 text-xs text-[#475569] dark:text-slate-400">
                          ({isBn ? row.wholesaleMarket?.nameBn : row.wholesaleMarket?.nameEn})
                        </span>
                      </td>
                      <td className="tabular-nums px-5 py-3.5 text-right">
                        <span className="font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                          ৳{row.retailPrice}
                        </span>
                        <span className="ml-1.5 text-xs text-[#475569] dark:text-slate-400">
                          ({isBn ? row.retailMarket?.nameBn : row.retailMarket?.nameEn})
                        </span>
                      </td>
                      <td className="tabular-nums px-5 py-3.5 text-right font-semibold text-[#D97706] dark:text-amber-400">
                        {row.avgGapPct}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex justify-end border-t border-slate-200 bg-slate-50/70 px-5 py-3 dark:border-slate-800 dark:bg-slate-900/50">
              <button
                onClick={onOpenDirectory}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#059669] hover:underline dark:text-emerald-400 sm:text-sm"
              >
                <span>{isBn ? 'সব বাজারের দাম দেখুন' : 'View All Market Prices'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>

        {/* Section 07 — Who Benefits from AgriPulse? */}
        <section className="mx-auto w-11/12 max-w-11/12">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] sm:text-3xl">
              {isBn
                ? 'একটি প্ল্যাটফর্ম। পরিবর্তনের চারটি মাধ্যম।'
                : 'One Platform. Four Ways to Make a Difference.'}
            </h2>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {/* Card 01: Farmers */}
            <div className="flex flex-col justify-between rounded-2xl border-t-4 border-t-[#059669] border-x border-b border-slate-200 bg-white p-6 shadow-sm dark:border-x-slate-800 dark:border-b-slate-800 dark:bg-[#111827]">
              <div>
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-400">
                    <Tractor className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-bold text-[#059669]">01</span>
                </div>
                <h3 className="mt-4 text-lg font-bold">{isBn ? 'কৃষকদের জন্য' : 'For Farmers'}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#475569] dark:text-slate-400">
                  {isBn
                    ? 'বাজার তুলনা, পরিবহন খরচ হিসাব, নিট লাভ বিশ্লেষণ এবং কোল্ড স্টোরেজ সিমুলেশন।'
                    : 'Market comparisons, transport cost calculations, net profit analysis, and cold storage simulations.'}
                </p>
              </div>
              <button
                onClick={() => handleOpenRoleDashboard('farmer')}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#059669] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#047857]"
              >
                <span>{isBn ? 'কৃষক টুলস দেখুন' : 'Explore Farmer Tools'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            {/* Card 02: Consumers */}
            <div className="flex flex-col justify-between rounded-2xl border-t-4 border-t-[#D97706] border-x border-b border-slate-200 bg-white p-6 shadow-sm dark:border-x-slate-800 dark:border-b-slate-800 dark:bg-[#111827]">
              <div>
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-[#D97706] dark:bg-amber-950/60 dark:text-amber-400">
                    <ShoppingBasket className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-bold text-[#D97706]">02</span>
                </div>
                <h3 className="mt-4 text-lg font-bold">{isBn ? 'ভোক্তাদের জন্য' : 'For Consumers'}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#475569] dark:text-slate-400">
                  {isBn
                    ? 'বাজার পরিকল্পনা, দামের তুলনা, সাশ্রয়ী বাজার খোঁজা এবং অতিরিক্ত মূল্যের বিরুদ্ধে রিপোর্ট।'
                    : 'Grocery planning, price comparisons, affordable market discovery, and overcharge reporting.'}
                </p>
              </div>
              <button
                onClick={() => handleOpenRoleDashboard('consumer')}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#D97706] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-700"
              >
                <span>{isBn ? 'ভোক্তা টুলস দেখুন' : 'Explore Consumer Tools'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            {/* Card 03: Market Agents */}
            <div className="flex flex-col justify-between rounded-2xl border-t-4 border-t-cyan-600 border-x border-b border-slate-200 bg-white p-6 shadow-sm dark:border-x-slate-800 dark:border-b-slate-800 dark:bg-[#111827]">
              <div>
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600 dark:bg-cyan-950/60 dark:text-cyan-400">
                    <ClipboardCheck className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-bold text-cyan-600">03</span>
                </div>
                <h3 className="mt-4 text-lg font-bold">
                  {isBn ? 'মার্কেট এজেন্টদের জন্য' : 'For Market Agents'}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#475569] dark:text-slate-400">
                  {isBn
                    ? 'মাঠ পর্যায় থেকে দৈনিক বাজার মূল্য জমা দিন এবং নতুন বাজার হাব নিবন্ধন করুন।'
                    : 'Submit daily commodity prices from the field, upload CSVs, and register new market hubs.'}
                </p>
              </div>
              <button
                onClick={() => handleOpenRoleDashboard('agent')}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-700"
              >
                <span>{isBn ? 'এজেন্ট পোর্টাল দেখুন' : 'Explore Agent Portal'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            {/* Card 04: Market Administrators */}
            <div className="flex flex-col justify-between rounded-2xl border-t-4 border-t-[#DC2626] border-x border-b border-slate-200 bg-white p-6 shadow-sm dark:border-x-slate-800 dark:border-b-slate-800 dark:bg-[#111827]">
              <div>
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-[#DC2626] dark:bg-red-950/60 dark:text-red-400">
                    <ShieldCheck className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-bold text-[#DC2626]">04</span>
                </div>
                <h3 className="mt-4 text-lg font-bold">
                  {isBn ? 'বাজার প্রশাসকদের জন্য' : 'For Market Administrators'}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#475569] dark:text-slate-400">
                  {isBn
                    ? 'মূল্য রেকর্ড পরিচালনা, অস্বাভাবিক মূল্যবৃদ্ধি পর্যবেক্ষণ এবং অভিযোগ বিশ্লেষণ।'
                    : 'Manage price records, monitor unusual price movements, and analyze submitted reports.'}
                </p>
              </div>
              <button
                onClick={() => handleOpenRoleDashboard('admin')}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600"
              >
                <span>{isBn ? 'অ্যাডমিন পোর্টাল দেখুন' : 'Explore Admin Portal'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>

        {/* Section 08 — Smart Tools & Features (6-Item Bento Matrix + AI Sample Bubble) */}
        <section className="mx-auto w-11/12 max-w-11/12">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] sm:text-3xl">
                {isBn
                  ? 'স্মার্ট কৃষি সিদ্ধান্তের জন্য আধুনিক টুলস'
                  : 'Smart Tools for Smarter Agricultural Decisions'}
              </h2>
            </div>
            <button
              onClick={onOpenProcess}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#059669] hover:underline dark:text-emerald-400 sm:text-sm"
            >
              <span>{isBn ? 'সব ফিচার ও সূত্র দেখুন' : 'Discover All Features'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                titleEn: 'Net Profit Calculator',
                titleBn: 'নিট লাভ ক্যালকুলেটর',
                descEn: 'Deducts origin-to-hub transport cost/kg to rank best selling markets.',
                descBn: 'উৎপাদন জেলা থেকে পরিবহন খরচ বাদ দিয়ে সেরা বাজার নির্ণয় করে।',
                icon: Calculator,
              },
              {
                titleEn: 'Smart Bazar Optimizer',
                titleBn: 'স্মার্ট বাজার অপটিমাইজার',
                descEn: 'Evaluates your multi-item grocery basket to uncover maximum Taka savings.',
                descBn: 'আপনার বাজার তালিকা অনুযায়ী সবচেয়ে সাশ্রয়ী বাজার খুঁজে দেয়।',
                icon: ShoppingBasket,
              },
              {
                titleEn: 'Cold Storage Simulator',
                titleBn: 'কোল্ড স্টোরেজ সিমুলেটর',
                descEn: 'Compares selling today vs. multi-week storage net returns after shrinkage.',
                descBn: 'আজ বিক্রি বনাম কোল্ড স্টোরেজে সংরক্ষণের লাভ-ক্ষতির তুলনা করে।',
                icon: Snowflake,
              },
              {
                titleEn: 'Market Analytics',
                titleBn: 'বাজার বিশ্লেষণ',
                descEn: '14-day multi-market price charts and 3-day moving trend signals.',
                descBn: '১৪-দিনের বাজারভিত্তিক মূল্য চার্ট ও ৩-দিনের ট্রেন্ড সংকেত।',
                icon: LineChart,
              },
              {
                titleEn: 'Price Anomaly Detection',
                titleBn: 'মূল্য অসঙ্গতি শনাক্তকরণ',
                descEn: 'Statistical >25% threshold flagging unusual retail or wholesale spikes.',
                descBn: '২৫%-এর বেশি অস্বাভাবিক মূল্যবৃদ্ধি স্বয়ংক্রিয়ভাবে চিহ্নিত করে।',
                icon: AlertTriangle,
              },
            ].map((tool) => {
              const Icon = tool.icon;
              return (
                <div
                  key={tool.titleEn}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-400">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-3.5 text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    {isBn ? tool.titleBn : tool.titleEn}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#475569] dark:text-slate-400">
                    {isBn ? tool.descBn : tool.descEn}
                  </p>
                </div>
              );
            })}

            {/* 6th Bento Card: AI Market Assistant with Sample Q&A Bubble */}
            <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-[#071617] to-[#0F5C51] p-5 text-white shadow-sm">
              <div className="flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-emerald-200">
                  <Bot className="h-5 w-5" />
                </span>
                <span className="text-[11px] font-semibold text-emerald-200">Gemini 2.5 Flash</span>
              </div>
              <h3 className="mt-3.5 text-base font-bold">
                {isBn ? 'এআই বাজার সহকারী' : 'AI Market Assistant'}
              </h3>
              <div className="mt-2.5 space-y-1.5 rounded-xl bg-black/25 p-3 text-[11px]">
                <div className="font-semibold text-emerald-200">
                  {isBn
                    ? 'প্রশ্ন: "আজ কোন বাজারে পেঁয়াজের দাম সবচেয়ে কম?"'
                    : 'Q: "Which market has the cheapest onion today?"'}
                </div>
                <div className="text-emerald-50/90">
                  {isBn
                    ? 'উত্তর: লাইভ ডাটাবেজ অনুযায়ী সর্বনিম্ন খুচরা বাজার ও সঠিক দাম তাৎক্ষণিক দেখায়।'
                    : 'A: Queries live market records and responds accurately in English or বাংলা.'}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 09 — How AgriPulse Works (#how-it-works) */}
        <section id="how-it-works" className="mx-auto w-11/12 max-w-11/12">
          <div className="text-center">
            <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] sm:text-3xl">
              {isBn ? 'বাজার তথ্য থেকে বুদ্ধিমান সিদ্ধান্ত' : 'From Market Data to Smarter Decisions'}
            </h2>
          </div>

          <div className="relative mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="hidden md:block md:absolute md:left-[18%] md:right-[18%] md:top-10 md:h-0.5 md:bg-gradient-to-r md:from-[#059669]/30 md:via-[#D97706]/40 md:to-[#059669]/30" />

            {[
              {
                num: '01',
                titleEn: 'Collect Market Data',
                titleBn: 'বাজার তথ্য সংগ্রহ',
                descEn:
                  'Gather agricultural commodity prices and market information from available market records.',
                descBn: 'উপলব্ধ বাজার রেকর্ড থেকে কৃষি পণ্যের দাম ও তথ্য সংগ্রহ করা।',
                icon: Database,
              },
              {
                num: '02',
                titleEn: 'Analyze & Understand',
                titleBn: 'বিশ্লেষণ ও অনুধাবন',
                descEn:
                  'Process price information through analytics, comparisons, anomaly detection, and intelligent insights.',
                descBn: 'বিশ্লেষণ, তুলনা, অসঙ্গতি শনাক্তকরণ এবং এআই ইনসাইটের মাধ্যমে তথ্য প্রক্রিয়াকরণ।',
                icon: BarChart3,
              },
              {
                num: '03',
                titleEn: 'Make Better Decisions',
                titleBn: 'সঠিক সিদ্ধান্ত গ্রহণ',
                descEn:
                  'Help farmers, consumers, and administrators make more informed market decisions.',
                descBn: 'কৃষক, ভোক্তা ও প্রশাসকদের তথ্যনির্ভর বাজার সিদ্ধান্ত নিতে সহায়তা করা।',
                icon: Store,
              },
            ].map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.num}
                  className="relative rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm dark:border-slate-800 dark:bg-[#111827]"
                >
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#059669] text-white shadow-md">
                    <Icon className="h-6 w-6" />
                  </div>
                  <div className="mt-3 text-xs font-bold uppercase tracking-widest text-[#D97706]">
                    {step.num}
                  </div>
                  <h3 className="mt-1 text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    {isBn ? step.titleBn : step.titleEn}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#475569] dark:text-slate-400">
                    {isBn ? step.descBn : step.descEn}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Section 10 — Market Awareness & Price Anomaly Detection */}
        <section className="mx-auto w-11/12 max-w-11/12">
          <div className="grid items-center gap-8 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-[#111827] lg:grid-cols-12 lg:p-12">
            <div className="space-y-4 lg:col-span-7">
              <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] sm:text-3xl">
                {isBn
                  ? 'অস্বাভাবিক মূল্য ওঠানামা বুঝুন'
                  : 'Understand Unusual Price Movements'}
              </h2>
              <p className="text-sm leading-relaxed text-[#475569] dark:text-slate-300">
                {isBn
                  ? 'সরবরাহ, চাহিদা, পরিবহন, আবহাওয়া ও বাজার পরিস্থিতির কারণে কৃষি পণ্যের দাম পরিবর্তিত হতে পারে। AgriPulse ঐতিহাসিক বা রেফারেন্স দরের সাথে তুলনা করে অস্বাভাবিক মূল্য পরিবর্তন পর্যবেক্ষণ করে।'
                  : 'Agricultural prices can fluctuate due to supply, demand, transportation, weather, and other market conditions. AgriPulse helps monitor unusual price movements by comparing available price records against historical or reference prices.'}
              </p>
              <p className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs leading-relaxed text-[#475569] dark:border-amber-900/50 dark:bg-amber-950/20 dark:text-slate-300">
                {isBn
                  ? 'পরিসংখ্যানগত পর্যবেক্ষণ: চলমান গড় মূল্যের চেয়ে >২৫% বৃদ্ধিকে একটি কনফিগারযোগ্য প্রাথমিক সতর্কতা থ্রেশহোল্ড হিসেবে চিহ্নিত করা হয়।'
                  : 'Objective Detection Threshold: Movements exceeding >25% above rolling historical baselines are flagged via a configurable statistical threshold for early market awareness.'}
              </p>

              <div className="grid grid-cols-1 gap-2.5 pt-1 sm:grid-cols-2">
                {[
                  {
                    en: 'Unusual Price Movement Monitoring',
                    bn: 'অস্বাভাবিক মূল্য পরিবর্তন পর্যবেক্ষণ',
                    icon: Activity,
                  },
                  {
                    en: 'Historical Price Comparison',
                    bn: 'ঐতিহাসিক মূল্যের সাথে তুলনা',
                    icon: LineChart,
                  },
                  {
                    en: 'Market Trend Analysis',
                    bn: 'বাজার প্রবণতা বিশ্লেষণ',
                    icon: BarChart3,
                  },
                  {
                    en: 'Consumer Overcharge Reporting',
                    bn: 'ভোক্তা অতিরিক্ত মূল্য রিপোর্টিং',
                    icon: Flag,
                  },
                ].map((h) => {
                  const Icon = h.icon;
                  return (
                    <div key={h.en} className="flex items-center gap-2 text-xs font-semibold">
                      <Icon className="h-4 w-4 shrink-0 text-[#059669]" />
                      <span>{isBn ? h.bn : h.en}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-red-200 bg-red-50/60 p-6 dark:border-red-900/60 dark:bg-red-950/25 lg:col-span-5">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#DC2626]">
                    {isBn ? 'সক্রিয় >২৫% থ্রেশহোল্ড ফ্ল্যাগ' : 'Active >25% Threshold Flags'}
                  </span>
                  <AlertTriangle className="h-5 w-5 text-[#DC2626]" />
                </div>
                <div className="tabular-nums mt-3 text-4xl font-extrabold text-[#DC2626] dark:text-red-400">
                  {livePulse.flaggedCount}
                </div>
                <p className="mt-2 text-xs text-[#475569] dark:text-slate-300">
                  {isBn
                    ? `সর্বশেষ ${priceRecords.length}টি বাজার রেকর্ড বিশ্লেষণ করে চিহ্নিত।`
                    : `Computed live across ${priceRecords.length} tracked market price records.`}
                </p>
              </div>
              <button
                onClick={onOpenDirectory}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#DC2626] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-red-700 sm:text-sm"
              >
                <span>{isBn ? 'মূল্য বিশ্লেষণ দেখুন' : 'Explore Price Insights'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>

        {/* Section 11 — Our Vision */}
        <section className="mx-auto w-11/12 max-w-11/12">
          <div className="relative overflow-hidden rounded-3xl border border-slate-200 shadow-lg dark:border-slate-800">
            <img
              src={VISION_IMG}
              alt="Bangladeshi agricultural community vision"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0F172A]/95 via-[#0B2D2A]/85 to-[#059669]/80" />
            <div className="relative z-10 p-8 text-white sm:p-12 lg:p-16">
              <div className="max-w-3xl">
                <h2 className="text-2xl font-bold tracking-tight sm:text-4xl">
                  {isBn
                    ? 'স্বচ্ছতার মাধ্যমেই শুরু হয় উন্নত কৃষি ভবিষ্যৎ।'
                    : 'A Better Agricultural Future Starts with Transparency.'}
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-emerald-50/90 sm:text-base">
                  {isBn
                    ? 'আমরা এমন একটি ভবিষ্যতের স্বপ্ন দেখি যেখানে প্রতিটি কৃষক বাজার তথ্য সহজে পাবেন, প্রতিটি ভোক্তা সচেতনভাবে কেনাকাটা করবেন এবং সহজলভ্য প্রযুক্তির মাধ্যমে কৃষি বাজার আরও স্বচ্ছ হবে।'
                    : 'We envision a future where every farmer has better access to market information, every consumer can make informed purchasing decisions, and agricultural markets become more transparent through accessible technology. AgriPulse believes that information is not just data — it is an opportunity to create a fairer and more informed agricultural ecosystem for Bangladesh.'}
                </p>
                <button
                  onClick={onOpenSignIn}
                  className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-[#0F172A] shadow-md transition hover:bg-emerald-50"
                >
                  <span>{isBn ? 'পরিবর্তনের অংশ হোন' : 'Be Part of the Change'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Section 12 — Final CTA Block */}
        <section id="contact" className="mx-auto w-11/12 max-w-11/12">
          <div className="rounded-3xl bg-gradient-to-r from-[#071617] via-[#0B2D2A] to-[#0F5C51] p-8 text-center text-white shadow-xl sm:p-12">
            <h2 className="mx-auto max-w-2xl text-2xl font-bold tracking-tight sm:text-3xl">
              {isBn
                ? 'চলুন আরও স্বচ্ছ কৃষি বাজার গড়ে তুলি। সঠিক তথ্য, বুদ্ধিমান সিদ্ধান্ত, শক্তিশালী কৃষি ভবিষ্যৎ।'
                : "Let's Build a More Transparent Agricultural Market. Better information. Smarter decisions. A stronger agricultural future."}
            </h2>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                onClick={onOpenSignIn}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-[#0F172A] shadow-md transition hover:bg-emerald-50"
              >
                <span>{isBn ? 'আজই AgriPulse ব্যবহার করুন' : 'Explore AgriPulse Today'}</span>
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
