import React, { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Calculator,
  ClipboardCheck,
  MapPin,
  ShieldCheck,
  ShoppingBasket,
  Sprout,
  Store,
  Tractor,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PublicNavbar } from '../components/PublicNavbar';
import { PublicFooter } from '../components/PublicFooter';

interface LandingPageProps {
  onOpenSignIn: () => void;
  onOpenDirectory: () => void;
  onOpenProcess?: () => void;
}

const HERO_IMG =
  'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1800&q=80';
const PROBLEM_IMG =
  'https://images.unsplash.com/photo-1488459716781-31db52582fe9?auto=format&fit=crop&w=1200&q=80';

export const LandingPage: React.FC<LandingPageProps> = ({
  onOpenSignIn,
  onOpenDirectory,
}) => {
  const {
    language,
    markets,
    commodities,
    priceRecords,
    latestRecords,
    isAuthenticated,
    navigate,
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
    if (!isAuthenticated) {
      navigate(`/login?role=${role}`);
      return;
    }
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
                    href="#about-us"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
                  >
                    <span>{isBn ? 'আমাদের লক্ষ্য জানুন' : 'Discover Our Mission'}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 02.5 — Storytelling About Us (Mobile Mockup + Narrative) */}
        <section id="about-us" className="mx-auto w-11/12 max-w-11/12">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Left Column — Realistic Mobile Mockup with Hand-Tap Interaction */}
            <div className="relative flex justify-center lg:col-span-5">
              {/* Subtle Emerald Ambient Glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 rounded-full bg-emerald-500/15 blur-3xl dark:bg-emerald-500/20"
              />

              {/* Floating Micro-Card Top-Left */}
              <div className="pointer-events-none absolute -left-2 top-8 z-20 hidden rounded-2xl border border-emerald-200/80 bg-white/95 px-3.5 py-2.5 shadow-lg backdrop-blur dark:border-emerald-900/60 dark:bg-[#111827]/95 sm:flex sm:items-center sm:gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-[#059669] dark:bg-emerald-950/70 dark:text-emerald-400">
                  <MapPin className="h-4 w-4" />
                </span>
                <div>
                  <div className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    {isBn ? '৬৪ জেলা সংযুক্ত' : '64 Districts Connected'}
                  </div>
                  <div className="text-[10px] text-[#475569] dark:text-slate-400">
                    {isBn ? '৮টি বিভাগীয় কভারেজ' : 'All 8 BD Divisions'}
                  </div>
                </div>
              </div>

              {/* Floating Micro-Card Bottom-Left */}
              <div className="pointer-events-none absolute -left-3 bottom-14 z-20 hidden rounded-2xl border border-slate-200/90 bg-white/95 px-3.5 py-2.5 shadow-lg backdrop-blur dark:border-slate-700 dark:bg-[#111827]/95 sm:flex sm:items-center sm:gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-[#D97706] dark:bg-amber-950/60 dark:text-amber-400">
                  <TrendingUp className="h-4 w-4" />
                </span>
                <div>
                  <div className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    {isBn ? 'খামার-টু-বাজার সিঙ্ক' : 'Real-Time Farm-to-Market Sync'}
                  </div>
                  <div className="text-[10px] text-[#475569] dark:text-slate-400">
                    {isBn ? 'যাচাইকৃত দৈনিক মূল্য' : 'Verified Daily Wholesale & Retail'}
                  </div>
                </div>
              </div>

              {/* Smartphone Frame */}
              <div className="relative z-10 w-[285px] rounded-[2.5rem] bg-slate-950 p-2.5 shadow-[0_24px_60px_-15px_rgba(5,150,105,0.28)] ring-1 ring-slate-800 sm:w-[305px]">
                {/* Speaker Notch / Dynamic Island */}
                <div className="mx-auto mb-2 flex h-5 w-24 items-center justify-center rounded-full bg-slate-900 ring-1 ring-slate-800">
                  <span className="h-1.5 w-10 rounded-full bg-slate-700" />
                </div>

                {/* Phone Screen — Strict Single-Language Mini-Dashboard */}
                <div className="relative overflow-hidden rounded-[2rem] bg-[#F8FAFC] text-[#0F172A] dark:bg-[#0B1120] dark:text-[#F8FAFC]">
                  <div className="space-y-3 p-4">
                    {/* App Top Bar */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#059669] text-white">
                          <Sprout className="h-3.5 w-3.5" />
                        </span>
                        <span className="text-xs font-extrabold tracking-tight">
                          {isBn ? 'অ্যাগ্রিপালস' : 'AgriPulse'}
                        </span>
                      </div>
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[9px] font-bold text-[#059669] dark:bg-emerald-950/70 dark:text-emerald-300">
                        {isBn ? '৬৪ জেলা' : '64 Districts'}
                      </span>
                    </div>

                    {/* Net Profit Highlight Card */}
                    <div className="rounded-2xl bg-gradient-to-br from-[#071617] via-[#0B2D2A] to-[#0F5C51] p-3.5 text-white shadow-sm">
                      <div className="flex items-center justify-between text-[10px] text-emerald-200">
                        <span>{isBn ? 'নিট মুনাফা (৫০০ কেজি)' : 'Net Profit (500 kg)'}</span>
                        <span className="rounded bg-white/15 px-1.5 py-0.5 font-bold tabular-nums text-white">
                          {isBn ? '+৳১৪,২০০' : '+৳14,200'}
                        </span>
                      </div>
                      <div className="mt-1.5 text-lg font-extrabold tabular-nums">
                        {isBn ? '৳৪২,৫০০ নিট আয়' : '৳42,500 Net Return'}
                      </div>
                      <div className="mt-1 text-[10px] text-emerald-100/80">
                        {isBn
                          ? 'মহাস্থানগড় বনাম কারওয়ান বাজার'
                          : 'Mahasthangarh vs. Karwan Bazar'}
                      </div>
                    </div>

                    {/* Today's Top Market Rates */}
                    <div>
                      <div className="mb-1.5 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[#475569] dark:text-slate-400">
                        <span>{isBn ? 'আজকের শীর্ষ বাজারদর' : "Today's Top Market Rates"}</span>
                        <span className="text-[#059669]">{isBn ? 'লাইভ' : 'LIVE'}</span>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-sm dark:border-slate-800 dark:bg-[#111827]">
                          <div>
                            <div className="font-bold">
                              {isBn ? 'কারওয়ান বাজার' : 'Karwan Bazar'}
                            </div>
                            <div className="text-[10px] text-[#475569] dark:text-slate-400">
                              {isBn ? 'পেঁয়াজ · ঢাকা' : 'Onion · Dhaka'}
                            </div>
                          </div>
                          <div className="text-right tabular-nums">
                            <div className="font-bold text-[#059669]">
                              {isBn ? '৳৭৮/কেজি' : '৳78/kg'}
                            </div>
                            <div className="text-[9px] text-[#475569] dark:text-slate-400">
                              {isBn ? 'পাইকারি' : 'Wholesale'}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-sm dark:border-slate-800 dark:bg-[#111827]">
                          <div>
                            <div className="font-bold">
                              {isBn ? 'খাতুনগঞ্জ' : 'Khatunganj'}
                            </div>
                            <div className="text-[10px] text-[#475569] dark:text-slate-400">
                              {isBn ? 'আলু · চট্টগ্রাম' : 'Potato · Chattogram'}
                            </div>
                          </div>
                          <div className="text-right tabular-nums">
                            <div className="font-bold text-[#059669]">
                              {isBn ? '৳৪২/কেজি' : '৳42/kg'}
                            </div>
                            <div className="text-[9px] text-[#475569] dark:text-slate-400">
                              {isBn ? 'সর্বনিম্ন খুচরা' : 'Lowest Retail'}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-sm dark:border-slate-800 dark:bg-[#111827]">
                          <div>
                            <div className="font-bold">
                              {isBn ? 'দিনাজপুর বাহাদুর' : 'Dinajpur Bahadur'}
                            </div>
                            <div className="text-[10px] text-[#475569] dark:text-slate-400">
                              {isBn ? 'মিনিকেট চাল · রংপুর' : 'Miniket Rice · Rangpur'}
                            </div>
                          </div>
                          <div className="text-right tabular-nums">
                            <div className="font-bold text-[#D97706]">
                              {isBn ? '৳৬৬/কেজি' : '৳66/kg'}
                            </div>
                            <div className="text-[9px] text-[#475569] dark:text-slate-400">
                              {isBn ? 'উৎপাদন মোকাম' : 'Origin Hub'}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Active CTA Button */}
                    <div className="flex items-center justify-center rounded-xl bg-[#059669] px-3 py-2.5 text-[11px] font-bold text-white shadow-md">
                      <span>{isBn ? 'সেরা বাজার তুলনা করুন' : 'Compare Best Market'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column — Storytelling Narrative ("About Us" / Our Mission) */}
            <div className="lg:col-span-7">
              <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#059669] dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-400">
                {isBn ? 'আমাদের গল্প' : 'ABOUT AGRIPULSE'}
              </span>

              <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] sm:text-4xl sm:leading-tight">
                {isBn
                  ? 'বাংলাদেশের মাঠের ফসল আর বাজারের দামের মাঝে তথ্যের সেতুবন্ধন'
                  : "Bridging the Information Gap Between Bangladesh's Fields and Markets"}
              </h2>

              <div className="mt-5 space-y-4 text-sm leading-relaxed text-[#475569] dark:text-slate-300 sm:text-base">
                <p>
                  {isBn
                    ? 'প্রতিদিন বাংলাদেশের লাখো ক্ষুদ্র কৃষক পাশের জেলার আসল পাইকারি দর না জেনেই ফসল বিক্রি করতে বাধ্য হন। অন্যদিকে, তথ্যের অস্পষ্টতা এবং মধ্যস্বত্বভোগীদের অতিরিক্ত মুনাফার কারণে শহরের সাধারণ ক্রেতাদের নিত্যপণ্যের জন্য বেশি দাম গুনতে হয়।'
                    : 'Every day across Bangladesh, smallholder farmers harvest their crops without knowing real wholesale prices in neighboring districts—forcing them to accept unfair farm-gate offers. Meanwhile, everyday buyers in cities pay inflated retail prices driven by opaque middleman markups.'}
                </p>
                <p>
                  {isBn
                    ? 'AgriPulse এই চিত্র বদলে দিতে তৈরি হয়েছে। স্ক্রিনে মাত্র একটি ট্যাপেই কৃষক গাড়িভাড়া বাদ দিয়ে কোন বাজারে বিক্রি করলে নিট লাভ সবচেয়ে বেশি হবে তা দেখতে পারেন, আর ক্রেতারা ৬৪ জেলার মধ্যে নিজেদের নিকটতম ও সবচেয়ে সাশ্রয়ী বাজার খুঁজে নিতে পারেন।'
                    : 'AgriPulse exists to put market power back into their hands. With a single tap, farmers can compare verified wholesale rates and transport-adjusted net profits across districts, while buyers can locate their nearest market, track fair retail prices, and save on every basket.'}
                </p>
              </div>

              {/* 3 Concise Impact Pillars */}
              <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-400">
                    <Tractor className="h-4 w-4" />
                  </span>
                  <h3 className="mt-3 text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    {isBn ? 'কৃষকের সরাসরি ক্ষমতায়ন' : 'Direct Farmer Empowerment'}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#475569] dark:text-slate-400">
                    {isBn
                      ? 'পরিবহন খরচ বাদে সঠিক নিট লাভ হিসাব করে সেরা বাজার নির্বাচন।'
                      : 'Transport-adjusted net profit insights before leaving the farm.'}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-400">
                    <ShieldCheck className="h-4 w-4" />
                  </span>
                  <h3 className="mt-3 text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    {isBn ? 'যাচাইকৃত মাঠ পর্যায়ের তথ্য' : 'Verified Field Data'}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#475569] dark:text-slate-400">
                    {isBn
                      ? 'বাজার এজেন্টদের দৈনিক রিপোর্ট ও >২৫% স্পাইক সতর্কতা।'
                      : 'Daily agent-verified rates with >25% price spike monitoring.'}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-400">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <h3 className="mt-3 text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    {isBn ? '৬৪ জেলার বাজার স্বচ্ছতা' : '64-District Transparency'}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#475569] dark:text-slate-400">
                    {isBn
                      ? 'রংপুর থেকে চট্টগ্রাম—সব জেলার ক্রেতা ও বিক্রেতার জন্য উন্মুক্ত তথ্য।'
                      : 'Nationwide district filtering and nearest-market retail discovery.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 03 — The Challenge Behind Every Market Price (Zig-Zag: Text Left, Image Right) */}
        <section id="challenge" className="mx-auto w-11/12 max-w-11/12">
          <div className="grid items-center gap-10 lg:grid-cols-12">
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
                  <span className="tabular-nums text-sm font-bold text-[#059669]">
                    {isBn ? '০১' : '01'}
                  </span>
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
                  <span className="tabular-nums text-sm font-bold text-[#D97706]">
                    {isBn ? '০২' : '02'}
                  </span>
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
                  <span className="tabular-nums text-sm font-bold text-[#DC2626]">
                    {isBn ? '০৩' : '03'}
                  </span>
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

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-3xl border border-slate-200 shadow-sm dark:border-slate-800">
                <img
                  src={PROBLEM_IMG}
                  alt={
                    isBn
                      ? 'কৃষি পাইকারি সরবরাহ শৃঙ্খল'
                      : 'Agricultural wholesale supply chain'
                  }
                  className="h-80 w-full object-cover sm:h-[440px]"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Section 04 — How Our System Works (3-Step Visual Workflow) */}
        <section id="how-it-works" className="mx-auto w-11/12 max-w-11/12">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-[#059669] dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-400">
              {isBn ? 'আমাদের সিস্টেম কীভাবে কাজ করে' : 'HOW OUR SYSTEM WORKS'}
            </span>
            <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] sm:text-4xl sm:leading-tight">
              {isBn
                ? 'আমাদের সিস্টেম কীভাবে কাজ করে — ফসল তোলা থেকে স্বচ্ছ বাজারদর পর্যন্ত'
                : 'How Our System Works — From Harvest to Transparent Market Price'}
            </h2>
          </div>

          <div className="relative mt-12">
            {/* Desktop Connecting Progress Line */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-[16%] right-[16%] top-12 hidden h-0.5 bg-gradient-to-r from-emerald-200 via-[#059669] to-emerald-200 dark:from-emerald-900/60 dark:via-emerald-500/70 dark:to-emerald-900/60 lg:block"
            />

            <div className="relative z-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
              {/* Step 01 */}
              <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md dark:border-slate-800 dark:bg-[#111827] dark:hover:border-emerald-800">
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-[#059669] ring-4 ring-white dark:bg-emerald-950/70 dark:text-emerald-400 dark:ring-[#111827]">
                    <ClipboardCheck className="h-6 w-6" />
                  </span>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-300">
                    {isBn ? 'ধাপ ০১' : 'Step 01'}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  {isBn
                    ? '৬৪ জেলা থেকে যাচাইকৃত মাঠ পর্যায়ের তথ্য'
                    : 'Verified 64-District Field Capture'}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#475569] dark:text-slate-300">
                  {isBn
                    ? 'বাজার এজেন্টরা দেশের ৬৪ জেলার স্থানীয় মোকাম থেকে দৈনিক পাইকারি ও খুচরা দর সরাসরি জমা দেন, আর স্বয়ংক্রিয় যাচাই ব্যবস্থা ভুয়া মূল্য স্পাইক ছাঁটাই করে।'
                    : 'Market agents log daily wholesale and retail rates directly from local hubs across all 64 districts while automated anomaly checks filter out fake price spikes.'}
                </p>
              </div>

              {/* Step 02 */}
              <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md dark:border-slate-800 dark:bg-[#111827] dark:hover:border-emerald-800">
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-[#059669] ring-4 ring-white dark:bg-emerald-950/70 dark:text-emerald-400 dark:ring-[#111827]">
                    <Calculator className="h-6 w-6" />
                  </span>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-300">
                    {isBn ? 'ধাপ ০২' : 'Step 02'}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  {isBn
                    ? 'পরিবহন খরচ বাদে কৃষকের নিট মুনাফা'
                    : 'Transport-Adjusted Farmer Profit'}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#475569] dark:text-slate-300">
                  {isBn
                    ? 'কৃষকরা নিজের জেলা এবং প্রতি কেজিতে পরিবহন খরচ বসিয়ে আশেপাশের বাজার তুলনা করেন—ফলে খামার ছাড়ার আগেই সর্বোচ্চ নিট লাভের বাজার বেছে নিতে পারেন।'
                    : 'Farmers enter their location and transport cost per kg to compare neighboring hubs and select the highest net-profit market before leaving the farm.'}
                </p>
              </div>

              {/* Step 03 */}
              <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md dark:border-slate-800 dark:bg-[#111827] dark:hover:border-emerald-800">
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-[#059669] ring-4 ring-white dark:bg-emerald-950/70 dark:text-emerald-400 dark:ring-[#111827]">
                    <Store className="h-6 w-6" />
                  </span>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-300">
                    {isBn ? 'ধাপ ০৩' : 'Step 03'}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  {isBn
                    ? 'নিকটতম ও ন্যায্য মূল্যের বাজার আবিষ্কার'
                    : 'Nearest & Fairest Buyer Discovery'}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#475569] dark:text-slate-300">
                  {isBn
                    ? 'ক্রেতারা জেলা অনুযায়ী স্বয়ংক্রিয়ভাবে নিজেদের নিকটতম বাজার খুঁজে পান এবং তাৎক্ষণিক খুচরা দর তুলনা করে মধ্যস্বত্বভোগীর বাড়তি দাম এড়িয়ে অর্থ সাশ্রয় করেন।'
                    : 'Consumers automatically find their nearest market by district and compare real-time retail prices to save money and avoid middleman markups.'}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 05 — Live Market Pulse (Commodity Market Monitor Display) */}
        <section id="live-pulse" className="mx-auto w-11/12 max-w-11/12">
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

          {/* Desktop Market Monitor / Command Display Frame */}
          <div className="mt-8">
            <div className="overflow-hidden rounded-2xl border-[6px] border-slate-900 bg-slate-900 shadow-2xl dark:border-slate-800 dark:bg-slate-950">
              {/* Monitor Top Bezel / Window Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-t-xl bg-[#064E3B] px-4 py-3 text-white">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-white/30" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-300/60" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-200/80" />
                </div>

                <div className="text-[11px] font-bold uppercase tracking-widest text-emerald-50 sm:text-xs">
                  {isBn
                    ? 'এগ্রিপালস — জাতীয় বাজার মনিটর'
                    : 'AGRIPULSE — NATIONAL COMMODITY MONITOR'}
                </div>

                <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-950/60 px-3 py-1 text-[11px] font-semibold text-emerald-100">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                  </span>
                  <span>{isBn ? 'লাইভ বাজার দর' : 'Live Market Feed'}</span>
                </span>
              </div>

              {/* Monitor Screen Body */}
              <div className="overflow-hidden rounded-b-xl bg-white dark:bg-[#111827]">
                {/* Digital KPI Strip Inside Screen */}
                <div className="grid grid-cols-2 divide-y divide-slate-200 border-b border-slate-200 bg-[#F8FAFC] dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900/60 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
                  <div className="px-5 py-4">
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-[#475569] dark:text-slate-400">
                      {isBn ? 'মোট বাজার রেকর্ড' : 'Total Market Records'}
                    </div>
                    <div className="tabular-nums mt-1 text-2xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                      {priceRecords.length}
                    </div>
                  </div>
                  <div className="px-5 py-4">
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-[#475569] dark:text-slate-400">
                      {isBn ? 'পর্যবেক্ষণকৃত বাজার' : 'Tracked Markets'}
                    </div>
                    <div className="tabular-nums mt-1 text-2xl font-extrabold text-[#059669] dark:text-emerald-400">
                      {markets.length}
                    </div>
                  </div>
                  <div className="px-5 py-4">
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-[#475569] dark:text-slate-400">
                      {isBn ? 'উপলব্ধ পণ্য' : 'Available Commodities'}
                    </div>
                    <div className="tabular-nums mt-1 text-2xl font-extrabold text-[#047857] dark:text-emerald-300">
                      {commodities.length}
                    </div>
                  </div>
                  <div className="px-5 py-4">
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-[#475569] dark:text-slate-400">
                      {isBn ? 'সর্বশেষ মূল্য আপডেট' : 'Latest Price Updates'}
                    </div>
                    <div className="tabular-nums mt-1 text-xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                      {livePulse.latestDate}
                    </div>
                  </div>
                </div>

                {/* Clean Price Board Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-[#475569] dark:bg-slate-900/40 dark:text-slate-400">
                      <tr>
                        <th className="px-5 py-3.5">{isBn ? 'পণ্য' : 'Commodity'}</th>
                        <th className="px-5 py-3.5 text-right">{isBn ? 'সেরা পাইকারি' : 'Top Wholesale'}</th>
                        <th className="px-5 py-3.5 text-right">{isBn ? 'সর্বনিম্ন খুচরা' : 'Lowest Retail'}</th>
                        <th className="px-5 py-3.5 text-right">{isBn ? 'গড় ব্যবধান' : 'Avg Gap'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {livePulse.previewRows.map((row) => (
                        <tr
                          key={row.commodity.id}
                          className="transition hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20"
                        >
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
                            <span className="ml-2 inline-block rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-[#475569] dark:bg-slate-800 dark:text-slate-300">
                              {isBn ? row.wholesaleMarket?.nameBn : row.wholesaleMarket?.nameEn}
                            </span>
                          </td>
                          <td className="tabular-nums px-5 py-3.5 text-right">
                            <span className="font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                              ৳{row.retailPrice}
                            </span>
                            <span className="ml-2 inline-block rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-[#047857] dark:bg-emerald-950/50 dark:text-emerald-300">
                              {isBn ? row.retailMarket?.nameBn : row.retailMarket?.nameEn}
                            </span>
                          </td>
                          <td className="tabular-nums px-5 py-3.5 text-right font-bold text-[#0F766E] dark:text-teal-300">
                            {row.avgGapPct}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Monitor Bottom Status Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-[#F8FAFC] px-5 py-3.5 dark:border-slate-800 dark:bg-slate-900/60">
                  <div className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-[#DC2626] dark:border-red-900/60 dark:bg-red-950/35 dark:text-red-300">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      {isBn
                        ? `মূল্য অসঙ্গতি পর্যবেক্ষণ (>২৫% স্পাইক): ${livePulse.flaggedCount}টি সক্রিয় সতর্কতা`
                        : `Price Anomaly Watch (>25% Spike Detection): ${livePulse.flaggedCount} Active Flags`}
                    </span>
                  </div>
                  <button
                    onClick={onOpenDirectory}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#059669] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#047857] sm:text-sm"
                  >
                    <span>{isBn ? 'সব বাজারের দাম দেখুন' : 'View All Market Prices'}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Subtle Monitor Neck & Stand Base */}
            <div aria-hidden="true" className="hidden flex-col items-center sm:flex">
              <div className="h-5 w-24 bg-gradient-to-b from-slate-700 to-slate-800 dark:from-slate-800 dark:to-slate-900" />
              <div className="h-2.5 w-48 rounded-full bg-gradient-to-r from-slate-300 via-slate-400 to-slate-300 shadow-md dark:from-slate-700 dark:via-slate-600 dark:to-slate-700" />
            </div>
          </div>
        </section>

        {/* Section 06 — Who Benefits from AgriPulse? (#roles) */}
        <section id="roles" className="mx-auto w-11/12 max-w-11/12">
          <div>
            <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#059669] dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-400">
              {isBn ? 'ভূমিকাভিত্তিক ড্যাশবোর্ড' : 'ROLE-BASED ECOSYSTEM'}
            </span>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] sm:text-3xl">
              {isBn
                ? 'একটি প্ল্যাটফর্ম। পরিবর্তনের চারটি মাধ্যম।'
                : 'One Platform. Four Ways to Make a Difference.'}
            </h2>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {/* Card 01: Farmers */}
            <div className="flex flex-col justify-between rounded-2xl border-x border-b border-t-4 border-slate-200 border-t-[#059669] bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg dark:border-x-slate-800 dark:border-b-slate-800 dark:bg-[#111827] dark:hover:border-emerald-800">
              <div>
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-400">
                    <Tractor className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-300">
                    {isBn ? '০১' : '01'}
                  </span>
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
            <div className="flex flex-col justify-between rounded-2xl border-x border-b border-t-4 border-slate-200 border-t-[#047857] bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg dark:border-x-slate-800 dark:border-b-slate-800 dark:bg-[#111827] dark:hover:border-emerald-800">
              <div>
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50/90 text-[#047857] dark:bg-emerald-950/60 dark:text-emerald-400">
                    <ShoppingBasket className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-emerald-50/90 px-2.5 py-0.5 text-xs font-bold text-[#047857] dark:bg-emerald-950/60 dark:text-emerald-300">
                    {isBn ? '০২' : '02'}
                  </span>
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
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#047857] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#065F46]"
              >
                <span>{isBn ? 'ভোক্তা টুলস দেখুন' : 'Explore Consumer Tools'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            {/* Card 03: Market Agents */}
            <div className="flex flex-col justify-between rounded-2xl border-x border-b border-t-4 border-slate-200 border-t-[#0F766E] bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg dark:border-x-slate-800 dark:border-b-slate-800 dark:bg-[#111827] dark:hover:border-emerald-800">
              <div>
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-[#0F766E] dark:bg-teal-950/60 dark:text-teal-300">
                    <ClipboardCheck className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-bold text-[#0F766E] dark:bg-teal-950/60 dark:text-teal-300">
                    {isBn ? '০৩' : '03'}
                  </span>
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
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#115E59]"
              >
                <span>{isBn ? 'এজেন্ট পোর্টাল দেখুন' : 'Explore Agent Portal'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            {/* Card 04: Market Administrators */}
            <div className="flex flex-col justify-between rounded-2xl border-x border-b border-t-4 border-slate-200 border-t-[#064E3B] bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg dark:border-x-slate-800 dark:border-b-slate-800 dark:bg-[#111827] dark:hover:border-emerald-800">
              <div>
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-950/10 text-[#064E3B] dark:bg-emerald-950/80 dark:text-emerald-300">
                    <ShieldCheck className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-emerald-950/10 px-2.5 py-0.5 text-xs font-bold text-[#064E3B] dark:bg-emerald-950/80 dark:text-emerald-300">
                    {isBn ? '০৪' : '04'}
                  </span>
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
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#064E3B] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#022C22]"
              >
                <span>{isBn ? 'অ্যাডমিন পোর্টাল দেখুন' : 'Explore Admin Portal'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>

        {/* Section 07 — Final CTA Block */}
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
