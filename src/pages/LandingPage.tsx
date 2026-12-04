import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Calculator,
  CheckCircle2,
  Database,
  Globe,
  Mail,
  MapPin,
  Moon,
  ShieldCheck,
  ShoppingBasket,
  Sprout,
  Store,
  Sun,
  Tractor,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface LandingPageProps {
  onOpenSignIn: () => void;
  onOpenDirectory: () => void;
  onOpenAbout: () => void;
}

const HERO_IMG =
  'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1800&q=80';
const SUPPLY_IMG =
  'https://images.unsplash.com/photo-1488459716781-31db52582fe9?auto=format&fit=crop&w=1200&q=80';
const CTA_IMG =
  'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1800&q=80';

export const LandingPage: React.FC<LandingPageProps> = ({
  onOpenSignIn,
  onOpenDirectory,
  onOpenAbout,
}) => {
  const {
    isAuthenticated,
    language,
    toggleLanguage,
    theme,
    toggleTheme,
    markets,
    commodities,
    priceRecords,
    latestRecords,
    dataSource,
    loginAs,
    setActiveNav,
  } = useApp();

  const isBn = language === 'bn';
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [digestEmail, setDigestEmail] = useState('');
  const [digestSubscribed, setDigestSubscribed] = useState(false);

  const marketMap = useMemo(() => new Map(markets.map((m) => [m.id, m])), [markets]);
  const commodityMap = useMemo(() => new Map(commodities.map((c) => [c.id, c])), [commodities]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(commodities.map((c) => c.categoryEn)));
    return ['all', ...unique];
  }, [commodities]);

  // Live Market Pulse Cards (100% from latestRecords)
  const commoditySnapshot = useMemo(() => {
    const filteredCommodities =
      selectedCategory === 'all'
        ? commodities
        : commodities.filter((c) => c.categoryEn === selectedCategory);

    return filteredCommodities.slice(0, 6).map((c) => {
      const recs = latestRecords.filter((r) => r.commodityId === c.id);
      const lowestRetail = recs.reduce(
        (min, cur) => (!min || cur.retailPrice < min.retailPrice ? cur : min),
        recs[0]
      );
      const highestWholesale = recs.reduce(
        (max, cur) => (!max || cur.wholesalePrice > max.wholesalePrice ? cur : max),
        recs[0]
      );
      const lowestMarket = lowestRetail ? marketMap.get(lowestRetail.marketId) : undefined;
      const bestWholesaleMarket = highestWholesale
        ? marketMap.get(highestWholesale.marketId)
        : undefined;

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
        lowestRetailPrice: lowestRetail?.retailPrice ?? 0,
        lowestMarket,
        bestWholesalePrice: highestWholesale?.wholesalePrice ?? 0,
        bestWholesaleMarket,
        avgGapPct,
      };
    });
  }, [commodities, selectedCategory, latestRecords, marketMap]);

  // Live Avg Gap % & Anomalies (>25% above 14-day rolling baseline)
  const liveInsights = useMemo(() => {
    const baselineSums = new Map<string, { sum: number; count: number }>();
    priceRecords.forEach((r) => {
      const key = `${r.marketId}_${r.commodityId}`;
      const cur = baselineSums.get(key) ?? { sum: 0, count: 0 };
      cur.sum += r.retailPrice;
      cur.count += 1;
      baselineSums.set(key, cur);
    });

    const anomalies = latestRecords
      .map((rec) => {
        const key = `${rec.marketId}_${rec.commodityId}`;
        const stats = baselineSums.get(key);
        const avg14 = stats && stats.count > 0 ? stats.sum / stats.count : rec.retailPrice;
        const spikePct = avg14 > 0 ? Math.round(((rec.retailPrice - avg14) / avg14) * 100) : 0;
        return {
          rec,
          market: marketMap.get(rec.marketId),
          commodity: commodityMap.get(rec.commodityId),
          spikePct,
          isSpike: Boolean(rec.isAnomaly || spikePct > 25),
        };
      })
      .filter((x) => x.isSpike)
      .sort((a, b) => b.spikePct - a.spikePct);

    const avgGapPct = latestRecords.length
      ? Math.round(
          (latestRecords.reduce(
            (s, r) =>
              s + ((r.retailPrice - r.wholesalePrice) / Math.max(1, r.wholesalePrice)) * 100,
            0
          ) /
            latestRecords.length) *
            10
        ) / 10
      : 0;

    return { anomalies, avgGapPct };
  }, [priceRecords, latestRecords, marketMap, commodityMap]);

  const handleLaunchNav = (role: 'farmer' | 'consumer' | 'admin', nav: 'overview' | 'commodity-analytics' | 'ai-assistant') => {
    loginAs(role);
    setActiveNav(nav);
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!digestEmail.trim() || !digestEmail.includes('@')) return;
    setDigestSubscribed(true);
    setDigestEmail('');
    setTimeout(() => setDigestSubscribed(false), 4000);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] dark:bg-[#0B1120] dark:text-[#F8FAFC]">
      {/* Floating Rounded Glassmorphism Navbar */}
      <header className="sticky top-4 z-40 mx-auto mt-4 w-11/12 max-w-11/12 px-2">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-full border border-slate-200/80 bg-white/85 px-6 py-3 shadow-lg backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/85">
          <a href="#top" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#059669] text-white shadow-sm">
              <Sprout className="h-5 w-5" />
            </span>
            <span className="text-lg font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
              AgriPulse
            </span>
          </a>

          <nav className="hidden items-center gap-6 text-sm font-medium text-[#475569] dark:text-slate-300 lg:flex">
            <button onClick={onOpenDirectory} className="transition hover:text-[#059669]">
              {isBn ? 'লাইভ বাজার' : 'Live Markets'}
            </button>
            <a href="#how-it-works" className="transition hover:text-[#059669]">
              {isBn ? 'কিভাবে কাজ করে' : 'How It Works'}
            </a>
            <a href="#solutions" className="transition hover:text-[#059669]">
              {isBn ? 'পোর্টালসমূহ' : 'Solutions'}
            </a>
            <button onClick={onOpenAbout} className="transition hover:text-[#059669]">
              {isBn ? 'পদ্ধতি ও তথ্য' : 'Methodology'}
            </button>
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
              onClick={onOpenSignIn}
              className="rounded-full bg-[#059669] px-5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#047857] sm:text-sm"
            >
              {isAuthenticated
                ? isBn
                  ? 'ড্যাশবোর্ড'
                  : 'Dashboard'
                : isBn
                  ? 'সাইন ইন'
                  : 'Sign In'}
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="space-y-20 pb-20 pt-6">
        {/* Section 1 — Full-Bleed Image Hero Section */}
        <section className="mx-auto w-11/12 max-w-11/12 px-2">
          <div className="relative overflow-hidden rounded-3xl border border-slate-200/40 shadow-xl dark:border-slate-800">
            <img
              src={HERO_IMG}
              alt="Fresh Bangladeshi agricultural produce market"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#071617]/95 via-[#0B2D2A]/85 to-[#0F5C51]/70" />

            <div className="relative z-10 grid gap-10 p-8 sm:p-12 lg:grid-cols-12 lg:items-center lg:p-16">
              <div className="animate-fade-in-up lg:col-span-8">
                <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-[1.12]">
                  {isBn
                    ? 'কৃষকের ন্যায্যমূল্য, প্রতিটি পরিবারের সাশ্রয়ী বাজার।'
                    : 'Fair Prices for Farmers. Honest Markets for Every Family.'}
                </h1>
                <p className="mt-5 max-w-2xl text-sm leading-relaxed text-emerald-50/90 sm:text-lg">
                  {isBn
                    ? 'বাংলাদেশের প্রধান বাজারগুলোতে রিয়েল-টাইম পাইকারি ও খুচরা তথ্যের মাধ্যমে কৃষকের নিট লাভ নিশ্চিত করুন এবং সিন্ডিকেটের আকস্মিক মূল্যবৃদ্ধি থেকে পরিবারকে সুরক্ষিত রাখুন।'
                    : "Real-time wholesale & retail intelligence across Bangladesh's major hubs—helping farmers maximize net profit after transport and protecting households from sudden price syndicates."}
                </p>

                <div className="mt-8 flex flex-wrap gap-3.5">
                  <button
                    onClick={onOpenDirectory}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#059669] px-6 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-[#047857]"
                  >
                    <span>{isBn ? 'লাইভ বাজার দর দেখুন' : 'Explore Live Market Rates'}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  <button
                    onClick={onOpenSignIn}
                    className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
                  >
                    <span>{isBn ? 'পোর্টালে সাইন ইন করুন' : 'Sign In to Portal'}</span>
                  </button>
                </div>
              </div>

              {/* Floating Glass Live Database Counters */}
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3 lg:col-span-4 lg:grid-cols-1">
                <div className="rounded-2xl border border-white/20 bg-white/10 p-4 text-white backdrop-blur-md transition hover:-translate-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-emerald-100">
                      {isBn ? 'পর্যবেক্ষণকৃত বাজার' : 'Tracked Wholesale & Retail Hubs'}
                    </span>
                    <Store className="h-4 w-4 text-emerald-300" />
                  </div>
                  <div className="tabular-nums mt-1 text-3xl font-bold">{markets.length}</div>
                </div>

                <div className="rounded-2xl border border-white/20 bg-white/10 p-4 text-white backdrop-blur-md transition hover:-translate-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-emerald-100">
                      {isBn ? 'নিত্যপ্রয়োজনীয় পণ্য' : 'Tracked Daily Staples'}
                    </span>
                    <ShoppingBasket className="h-4 w-4 text-amber-300" />
                  </div>
                  <div className="tabular-nums mt-1 text-3xl font-bold">{commodities.length}</div>
                </div>

                <div className="rounded-2xl border border-white/20 bg-white/10 p-4 text-white backdrop-blur-md transition hover:-translate-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-emerald-100">
                      {isBn ? 'লাইভ ডাটাবেস রেকর্ড' : 'Live Synced Records'}
                    </span>
                    <Database className="h-4 w-4 text-emerald-300" />
                  </div>
                  <div className="tabular-nums mt-1 text-3xl font-bold">{priceRecords.length}</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2 — Live Market Pulse (Interactive Filterable Preview) */}
        <section id="live-prices" className="mx-auto w-11/12 max-w-11/12 px-2">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] sm:text-3xl">
                {isBn ? 'আজকের লাইভ বাজার পালস' : 'Live Market Pulse'}
              </h2>
              <p className="mt-1 text-sm text-[#475569] dark:text-slate-400">
                {isBn
                  ? 'প্রতিটি পণ্যের আজকের সর্বনিম্ন খুচরা এবং সর্বোচ্চ পাইকারি দর — সরাসরি ডাটাবেজ থেকে।'
                  : 'Today’s lowest retail & highest wholesale prices across markets, computed live.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                    selectedCategory === cat
                      ? 'bg-[#059669] text-white shadow-sm'
                      : 'border border-slate-200 bg-white text-[#475569] hover:border-[#059669] dark:border-slate-800 dark:bg-[#111827] dark:text-slate-300'
                  }`}
                >
                  {cat === 'all' ? (isBn ? 'সব পণ্য' : 'All') : cat}
                </button>
              ))}
              <button
                onClick={onOpenDirectory}
                className="ml-1 inline-flex items-center gap-1 text-xs font-bold text-[#059669] hover:underline dark:text-emerald-400"
              >
                <span>{isBn ? 'পূর্ণ ডিরেক্টরি →' : 'Full Directory →'}</span>
              </button>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {commoditySnapshot.map(
              ({
                commodity,
                lowestRetailPrice,
                lowestMarket,
                bestWholesalePrice,
                bestWholesaleMarket,
                avgGapPct,
              }) => (
                <div
                  key={commodity.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md dark:border-slate-800 dark:bg-[#111827]"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                        {isBn ? commodity.nameBn : commodity.nameEn}
                      </h3>
                      <span className="text-xs text-[#475569] dark:text-slate-400">
                        {isBn ? commodity.categoryBn : commodity.categoryEn} · /
                        {isBn ? commodity.unitBn : commodity.unit}
                      </span>
                    </div>
                    <span className="tabular-nums rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-semibold text-[#D97706] dark:bg-amber-950/60 dark:text-amber-400">
                      {avgGapPct}% {isBn ? 'ব্যবধান' : 'Gap'}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                    <div>
                      <div className="text-[11px] font-medium text-[#475569] dark:text-slate-400">
                        {isBn ? 'সর্বনিম্ন খুচরা' : 'Lowest Retail'}
                      </div>
                      <div className="tabular-nums mt-0.5 text-xl font-bold text-[#059669] dark:text-emerald-400">
                        ৳{lowestRetailPrice}
                      </div>
                      <div className="truncate text-[11px] text-[#475569] dark:text-slate-400">
                        {isBn ? lowestMarket?.nameBn : lowestMarket?.nameEn}
                      </div>
                    </div>

                    <div>
                      <div className="text-[11px] font-medium text-[#475569] dark:text-slate-400">
                        {isBn ? 'সেরা পাইকারি' : 'Top Wholesale'}
                      </div>
                      <div className="tabular-nums mt-0.5 text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                        ৳{bestWholesalePrice}
                      </div>
                      <div className="truncate text-[11px] text-[#475569] dark:text-slate-400">
                        {isBn ? bestWholesaleMarket?.nameBn : bestWholesaleMarket?.nameEn}
                      </div>
                    </div>
                  </div>
                </div>
              )
            )}
          </div>
        </section>

        {/* Section 3 — The Problem We Solve (Visual Split Showcase) */}
        <section className="mx-auto w-11/12 max-w-11/12 px-2">
          <div className="grid items-center gap-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#111827] lg:grid-cols-12 lg:p-10">
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl">
                <img
                  src={SUPPLY_IMG}
                  alt="Agricultural supply chain produce logistics"
                  className="h-72 w-full object-cover transition duration-500 hover:scale-105 sm:h-96"
                />
              </div>
            </div>

            <div className="space-y-5 lg:col-span-6">
              <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] sm:text-3xl">
                {isBn
                  ? 'খামার থেকে রান্নাঘর: তথ্য-অন্ধকার দূর করার সমাধান'
                  : 'From Blind Selling to Transparent Profit Optimization'}
              </h2>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-red-200/80 bg-red-50/50 p-4 dark:border-red-900/50 dark:bg-red-950/20">
                  <div className="text-xs font-bold uppercase tracking-wide text-[#DC2626]">
                    {isBn ? 'পুরনো সমস্যা' : 'The Old Reality'}
                  </div>
                  <h3 className="mt-1 text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    {isBn
                      ? 'গোপন মধ্যস্বত্বভোগী মার্জিন ও অন্ধ বিক্রি'
                      : 'Hidden Middleman Markups & Blind Selling'}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#475569] dark:text-slate-400">
                    {isBn
                      ? 'কৃষক খামার-গেটে কম দামে বিক্রি করতে বাধ্য হন, আর শহুরে পরিবারকে হঠাৎ সিন্ডিকেট মূল্যে বাজার করতে হয়।'
                      : 'Farmers undersell at the farm-gate without hub visibility while families absorb sudden retail markups.'}
                  </p>
                </div>

                <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/50 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/20">
                  <div className="text-xs font-bold uppercase tracking-wide text-[#059669]">
                    {isBn ? 'AgriPulse সমাধান' : 'With AgriPulse'}
                  </div>
                  <h3 className="mt-1 text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    {isBn
                      ? 'স্বচ্ছ ডেটা ও সরাসরি নিট লাভ অপটিমাইজেশন'
                      : 'Transparent Data & Direct Profit Optimization'}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#475569] dark:text-slate-400">
                    {isBn
                      ? 'পরিবহন খরচ বাদে নিট লাভ, সস্তা বাজার কার্ট এবং ২৫%+ মূল্যবৃদ্ধির তাৎক্ষণিক সতর্কতা।'
                      : 'Corridor transport profit math, multi-item bazar optimization, and automated >25% spike alerts.'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 dark:border-slate-800 dark:bg-slate-900">
                  <div className="tabular-nums text-2xl font-bold text-[#D97706]">
                    {liveInsights.avgGapPct}%
                  </div>
                  <div className="mt-1 text-xs text-[#475569] dark:text-slate-400">
                    {isBn ? 'বর্তমান গড় পাইকারি-খুচরা ব্যবধান' : 'Current Avg. Wholesale-Retail Gap'}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 dark:border-slate-800 dark:bg-slate-900">
                  <div className="tabular-nums text-2xl font-bold text-[#DC2626]">
                    {liveInsights.anomalies.length}
                  </div>
                  <div className="mt-1 text-xs text-[#475569] dark:text-slate-400">
                    {isBn ? 'আজকের সক্রিয় স্পাইক সতর্কতা' : 'Active >25% Spike Alerts Today'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 4 — How AgriPulse Works (3 Animated Steps) */}
        <section id="how-it-works" className="mx-auto w-11/12 max-w-11/12 px-2">
          <div className="text-center">
            <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] sm:text-3xl">
              {isBn ? 'কিভাবে AgriPulse কাজ করে' : 'How AgriPulse Works'}
            </h2>
            <p className="mt-1.5 text-sm text-[#475569] dark:text-slate-400">
              {isBn
                ? 'দৈনিক বাজার সংগ্রহ থেকে এআই বিশ্লেষণ ও কার্যকর সিদ্ধান্ত—মাত্র ৩ ধাপে'
                : 'Three connected steps turning raw wholesale hub rates into farm profit and family savings'}
            </p>
          </div>

          <div className="relative mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="hidden md:block md:absolute md:left-[18%] md:right-[18%] md:top-10 md:h-0.5 md:bg-gradient-to-r md:from-[#059669]/30 md:via-[#D97706]/40 md:to-[#059669]/30" />

            {[
              {
                step: '01',
                titleEn: 'Daily Hub Price Tracking',
                titleBn: 'দৈনিক বাজার দর সংগ্রহ',
                descEn:
                  'Wholesale, retail, and corridor transport rates are synced from Supabase PostgreSQL and validated CSV imports.',
                descBn:
                  'সুপাবেস ডাটাবেস ও যাচাইকৃত সিএসভি আপলোডের মাধ্যমে পাইকারি, খুচরা এবং পরিবহন খরচ সংগ্রহ করা হয়।',
                icon: Database,
              },
              {
                step: '02',
                titleEn: 'AI Anomaly & Profit Engine',
                titleBn: 'এআই অসঙ্গতি ও লাভ ইঞ্জিন',
                descEn:
                  '14-day baselines flag >25% syndicate spikes while Gemini 2.5 Flash powers bilingual EN/বাংলা market insights.',
                descBn:
                  '১৪-দিনের গড় থেকে ২৫%+ স্পাইক শনাক্ত হয় এবং জেমিনি এআই বাংলা-ইংরেজিতে বাজার পরামর্শ দেয়।',
                icon: Bot,
              },
              {
                step: '03',
                titleEn: 'Actionable Farm & Bazar Decisions',
                titleBn: 'খামার ও বাজারের সঠিক সিদ্ধান্ত',
                descEn:
                  'Farmers route harvests to the highest net-profit market; households optimize weekly bazar budgets in seconds.',
                descBn:
                  'কৃষকরা সর্বোচ্চ নিট লাভের বাজার বেছে নেন এবং পরিবারগুলো সবচেয়ে সাশ্রয়ী বাজারে কেনাকাটা করে।',
                icon: TrendingUp,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="relative rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-md dark:border-slate-800 dark:bg-[#111827]"
                >
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#059669] text-white shadow-md">
                    <Icon className="h-6 w-6" />
                  </div>
                  <div className="mt-3 text-xs font-bold uppercase tracking-widest text-[#D97706]">
                    {isBn ? `ধাপ ${item.step}` : `Step ${item.step}`}
                  </div>
                  <h3 className="mt-1 text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    {isBn ? item.titleBn : item.titleEn}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#475569] dark:text-slate-400">
                    {isBn ? item.descBn : item.descEn}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Section 5 — Built for Every Stakeholder (3 Role Portals) */}
        <section id="solutions" className="mx-auto w-11/12 max-w-11/12 px-2">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] sm:text-3xl">
              {isBn ? 'প্রতিটি অংশীজনের জন্য নিবেদিত পোর্টাল' : 'Built for Every Stakeholder'}
            </h2>
            <p className="mt-1 text-sm text-[#475569] dark:text-slate-400">
              {isBn
                ? 'এক-ক্লিকে যেকোনো ভূমিকায় প্রবেশ করে লাইভ টুলস ব্যবহার করুন'
                : 'Select a portal below for instant one-click access to role-specific tools'}
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 dark:border-slate-800 dark:bg-[#111827]">
              <div>
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-400">
                  <Tractor className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  {isBn ? 'কৃষক (Farmers)' : 'Farmers'}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#475569] dark:text-slate-400">
                  {isBn
                    ? 'পরিবহন খরচ বাদে নিট লাভ ক্যালকুলেটর, কোল্ড স্টোরেজ সিমুলেটর, ফসল খাতা ও ৭-দিনের পূর্বাভাস।'
                    : 'Net Profit & Transport Calculator, Cold Storage Simulator, Harvest Ledger, and 7-day selling signals.'}
                </p>
              </div>
              <button
                onClick={() => loginAs('farmer')}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#059669] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#047857]"
              >
                <Calculator className="h-4 w-4" />
                <span>{isBn ? 'কৃষক হিসেবে লগইন' : 'Login as Farmer'}</span>
              </button>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 dark:border-slate-800 dark:bg-[#111827]">
              <div>
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-[#D97706] dark:bg-amber-950/60 dark:text-amber-400">
                  <ShoppingBasket className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  {isBn ? 'ভোক্তা (Consumers / Users)' : 'Consumers / Users'}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#475569] dark:text-slate-400">
                  {isBn
                    ? 'স্মার্ট বাজার কার্ট অপটিমাইজার, টার্গেট মূল্য সতর্কতা এবং অতিরিক্ত মূল্য অভিযোগ পোর্টাল।'
                    : 'Smart Bazar Cart Optimizer with exact Taka savings, target price alerts, and overcharge reporting.'}
                </p>
              </div>
              <button
                onClick={() => loginAs('consumer')}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#D97706] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-700"
              >
                <ShoppingBasket className="h-4 w-4" />
                <span>{isBn ? 'ভোক্তা হিসেবে লগইন' : 'Login as User'}</span>
              </button>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 dark:border-slate-800 dark:bg-[#111827]">
              <div>
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-[#DC2626] dark:bg-red-950/60 dark:text-red-400">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  {isBn ? 'অ্যাডমিন (Admins)' : 'Admins'}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#475569] dark:text-slate-400">
                  {isBn
                    ? 'সরবরাহ শৃঙ্খল নিয়ন্ত্রণ, বাল্ক সিএসভি সিঙ্ক, সিন্ডিকেট অভিযোগ পর্যালোচনা ও মূল্য ব্যবস্থাপনা।'
                    : 'Supply Chain Governance, validated bulk CSV sync, overcharge review queue, and Supabase controls.'}
                </p>
              </div>
              <button
                onClick={() => loginAs('admin')}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>{isBn ? 'অ্যাডমিন হিসেবে লগইন' : 'Login as Admin'}</span>
              </button>
            </div>
          </div>
        </section>

        {/* Section 6 — Gemini 2.5 Flash AI & Syndicate Alert Spotlight */}
        <section id="ai-alerts" className="mx-auto w-11/12 max-w-11/12 px-2">
          <div className="grid gap-8 rounded-3xl bg-gradient-to-br from-[#071617] via-[#0B2D2A] to-[#0F5C51] p-8 text-white shadow-xl lg:grid-cols-12 lg:items-center lg:p-12">
            <div className="space-y-4 lg:col-span-7">
              <div className="flex items-center gap-2.5">
                <Bot className="h-6 w-6 text-emerald-300" />
                <span className="text-sm font-semibold text-emerald-200">
                  Gemini 2.5 Flash · Bilingual EN / বাংলা
                </span>
              </div>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                {isBn
                  ? 'এআই বাজার সহকারী ও সিন্ডিকেট স্পাইক সুরক্ষা'
                  : 'AI Market Assistant & Syndicate Alert Spotlight'}
              </h2>
              <p className="text-sm leading-relaxed text-emerald-100/85">
                {isBn
                  ? 'বাংলা বা ইংরেজিতে বাজার প্রশ্ন করুন এবং ১৪-দিনের গড় থেকে ২৫%-এর বেশি মূল্যবৃদ্ধি তাৎক্ষণিক শনাক্ত করুন।'
                  : 'Ask natural-language market questions in Bangla or English alongside real-time >25% price spike alerts computed directly from live market records.'}
              </p>
              <button
                onClick={() => handleLaunchNav('consumer', 'ai-assistant')}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#0F172A] shadow-sm transition hover:bg-emerald-50"
              >
                <span>{isBn ? 'এআই সহকারী চালু করুন' : 'Launch AI Assistant'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-md lg:col-span-5">
              <div className="flex items-center justify-between text-xs font-semibold text-emerald-100">
                <span>{isBn ? 'লাইভ অসঙ্গতি সতর্কতা (>২৫%)' : 'Live >25% Spike Alerts'}</span>
                <span className="tabular-nums rounded-full bg-[#DC2626] px-2.5 py-0.5 text-[11px] font-bold text-white">
                  {liveInsights.anomalies.length} {isBn ? 'টি' : 'Flagged'}
                </span>
              </div>

              {liveInsights.anomalies.slice(0, 2).map(({ rec, market, commodity, spikePct }) => (
                <div
                  key={rec.id}
                  className="flex items-center justify-between rounded-xl border border-red-400/30 bg-red-950/40 p-3 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <AlertTriangle className="h-4 w-4 shrink-0 text-red-400" />
                    <div>
                      <div className="font-semibold text-white">
                        {isBn ? commodity?.nameBn : commodity?.nameEn} —{' '}
                        {isBn ? market?.nameBn : market?.nameEn}
                      </div>
                      <div className="tabular-nums text-emerald-100/75">
                        ৳{rec.wholesalePrice} → ৳{rec.retailPrice}
                      </div>
                    </div>
                  </div>
                  <span className="tabular-nums font-bold text-red-300">+{spikePct}%</span>
                </div>
              ))}

              <div className="rounded-xl border border-white/15 bg-black/20 p-3 text-xs text-emerald-100/90">
                {isBn
                  ? 'নমুনা প্রশ্ন: "আজ কোন বাজারে পেঁয়াজের দাম সবচেয়ে কম?"'
                  : 'Sample Prompt: "Where should a Bogra farmer sell potatoes for max profit?"'}
              </div>
            </div>
          </div>
        </section>

        {/* Section 7 — High-Impact Closing CTA Banner */}
        <section className="mx-auto w-11/12 max-w-11/12 px-2">
          <div className="relative overflow-hidden rounded-3xl border border-slate-200 shadow-lg dark:border-slate-800">
            <img
              src={CTA_IMG}
              alt="Bangladeshi agricultural landscape"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0F172A]/95 to-[#059669]/85" />
            <div className="relative z-10 flex flex-col items-start justify-between gap-6 p-8 text-white sm:flex-row sm:items-center sm:p-12">
              <div className="max-w-2xl">
                <h2 className="text-2xl font-bold sm:text-3xl">
                  {isBn
                    ? 'স্বচ্ছ কৃষি বাণিজ্যের নতুন যুগে প্রবেশ করুন'
                    : 'Start Making Data-Backed Farm & Bazar Decisions Today'}
                </h2>
                <p className="mt-2 text-sm text-emerald-50/90">
                  {isBn
                    ? 'লাইভ বাজার ডিরেক্টরি দেখুন অথবা এক-ক্লিকে আপনার পছন্দের পোর্টালে সাইন ইন করুন।'
                    : 'Browse the public live market directory or sign in to unlock personalized profit and budget tools.'}
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={onOpenDirectory}
                  className="rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
                >
                  {isBn ? 'লাইভ ডিরেক্টরি' : 'Live Directory'}
                </button>
                <button
                  onClick={onOpenSignIn}
                  className="rounded-xl bg-white px-6 py-3 text-sm font-bold text-[#0F172A] shadow-md transition hover:bg-emerald-50"
                >
                  {isBn ? 'সাইন ইন করুন' : 'Sign In Now'}
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Large Comprehensive 4-Column Enterprise Footer */}
      <footer className="border-t border-slate-200 bg-white pt-16 pb-10 dark:border-slate-800 dark:bg-[#111827]">
        <div className="mx-auto w-11/12 max-w-11/12 px-2">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
            {/* Column 1: Brand & Mission */}
            <div className="space-y-4 lg:col-span-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#059669] text-white">
                  <Sprout className="h-5 w-5" />
                </span>
                <span className="text-xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
                  AgriPulse
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[#475569] dark:text-slate-400">
                {isBn
                  ? 'বাংলাদেশের কৃষি অর্থনীতিতে স্বচ্ছতা, কৃষকের ন্যায্য নিট লাভ এবং প্রতিটি পরিবারের জন্য সাশ্রয়ী বাজার নিশ্চিত করার লক্ষ্যে নির্মিত আধুনিক এগ্রি-ফিনটেক প্ল্যাটফর্ম।'
                  : 'Empowering Bangladesh’s agricultural economy with transparent wholesale-to-retail intelligence, corridor profit routing, and AI-powered syndicate protection.'}
              </p>

              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-[#059669] dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-400">
                <span className="h-2 w-2 rounded-full bg-[#059669]" />
                <span>
                  {dataSource === 'supabase' ? 'Supabase Synced' : 'Live Feed'} ·{' '}
                  {priceRecords.length} {isBn ? 'টি রেকর্ড' : 'live records'}
                </span>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={toggleLanguage}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-slate-50 dark:border-slate-700 dark:text-[#F8FAFC] dark:hover:bg-slate-800"
                >
                  <Globe className="h-3.5 w-3.5 text-[#059669]" />
                  <span>{isBn ? 'English' : 'বাংলা'}</span>
                </button>
                <button
                  onClick={toggleTheme}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-slate-50 dark:border-slate-700 dark:text-[#F8FAFC] dark:hover:bg-slate-800"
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

            {/* Column 2: Platform & Public Tools */}
            <div className="space-y-3 lg:col-span-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F172A] dark:text-[#F8FAFC]">
                {isBn ? 'প্ল্যাটফর্ম ও টুলস' : 'Platform & Tools'}
              </h3>
              <ul className="space-y-2.5 text-xs text-[#475569] dark:text-slate-400">
                <li>
                  <button onClick={onOpenDirectory} className="hover:text-[#059669]">
                    {isBn ? 'লাইভ বাজার ডিরেক্টরি' : 'Live Market Directory'}
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleLaunchNav('farmer', 'commodity-analytics')}
                    className="hover:text-[#059669]"
                  >
                    {isBn ? '১৪-দিনের পণ্য বিশ্লেষণ' : '14-Day Commodity Analytics'}
                  </button>
                </li>
                <li>
                  <button onClick={onOpenAbout} className="hover:text-[#059669]">
                    {isBn ? 'পদ্ধতি ও গাণিতিক সূত্র' : 'Methodology & Formulas'}
                  </button>
                </li>
                <li>
                  <a href="#ai-alerts" className="hover:text-[#059669]">
                    {isBn ? 'সিন্ডিকেট সতর্কতা ফিড' : 'Syndicate Alert Feed'}
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 3: Role Portals */}
            <div className="space-y-3 lg:col-span-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F172A] dark:text-[#F8FAFC]">
                {isBn ? 'ভূমিকাভিত্তিক পোর্টাল' : 'Role Portals'}
              </h3>
              <ul className="space-y-2.5 text-xs text-[#475569] dark:text-slate-400">
                <li>
                  <button onClick={() => loginAs('farmer')} className="hover:text-[#059669]">
                    {isBn ? 'কৃষক নিট লাভ পোর্টাল' : 'Farmer Profit Portal'}
                  </button>
                </li>
                <li>
                  <button onClick={() => loginAs('consumer')} className="hover:text-[#059669]">
                    {isBn ? 'ভোক্তা বাজার অপটিমাইজার' : 'Consumer Bazar Optimizer'}
                  </button>
                </li>
                <li>
                  <button onClick={() => loginAs('admin')} className="hover:text-[#059669]">
                    {isBn ? 'অ্যাডমিন কমান্ড সেন্টার' : 'Admin Command Center'}
                  </button>
                </li>
                <li>
                  <button onClick={onOpenSignIn} className="font-semibold text-[#059669]">
                    {isBn ? 'সাইন ইন / পোর্টাল প্রবেশ' : 'Sign In / Portal Entry'}
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 4: Market Coverage & Daily Digest */}
            <div className="space-y-3 lg:col-span-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F172A] dark:text-[#F8FAFC]">
                {isBn ? 'বাজার কভারেজ ও দৈনিক আপডেট' : 'Market Coverage & Daily Digest'}
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {markets.map((m) => (
                  <span
                    key={m.id}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-[#F8FAFC] px-2 py-1 text-[11px] text-[#475569] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                  >
                    <MapPin className="h-3 w-3 text-[#059669]" />
                    {isBn ? m.nameBn : m.nameEn}
                  </span>
                ))}
              </div>

              <form onSubmit={handleSubscribe} className="pt-2">
                <label className="block text-xs font-medium text-[#475569] dark:text-slate-400">
                  {isBn ? 'দৈনিক বাজার দর ডাইজেস্ট সাবস্ক্রাইব করুন' : 'Subscribe to Daily Price Digest'}
                </label>
                <div className="mt-1.5 flex gap-2">
                  <div className="relative flex-1">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={digestEmail}
                      onChange={(e) => setDigestEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] py-2 pl-8 pr-3 text-xs text-[#0F172A] focus:border-[#059669] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-xl bg-[#059669] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#047857]"
                  >
                    {isBn ? 'সাবস্ক্রাইব' : 'Subscribe'}
                  </button>
                </div>
                {digestSubscribed && (
                  <div className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-[#059669] dark:text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>
                      {isBn
                        ? 'সফলভাবে সাবস্ক্রাইব করা হয়েছে!'
                        : 'Subscribed to daily market price updates!'}
                    </span>
                  </div>
                )}
              </form>
            </div>
          </div>

          {/* Bottom Copyright Bar */}
          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-[#475569] dark:border-slate-800 dark:text-slate-400">
            <div>© 2026 AgriPulse Bangladesh. {isBn ? 'সর্বস্বত্ব সংরক্ষিত।' : 'All rights reserved.'}</div>
            <div>React · Supabase PostgreSQL · Gemini 2.5 Flash · Open Agricultural Data</div>
          </div>
        </div>
      </footer>
    </div>
  );
};
