import React, { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Award,
  BarChart3,
  Bell,
  Calculator,
  ClipboardCheck,
  Database,
  ShoppingBasket,
  Store,
  TrendingUp,
  Upload,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { DashboardSkeleton } from '../components/LoadingSkeleton';
import { EmptyState } from '../components/EmptyState';

interface StoredAlert {
  id: string;
  commodityId: string;
  targetPrice: number;
}

export const DashboardOverview: React.FC = () => {
  const {
    role,
    language,
    theme,
    markets,
    commodities,
    priceRecords,
    latestRecords,
    isLoadingData,
    dataSource,
    resetDemoData,
    setActiveNav,
  } = useApp();

  const isBn = language === 'bn';
  const isDark = theme === 'dark';

  const marketMap = useMemo(() => new Map(markets.map((m) => [m.id, m])), [markets]);
  const commodityMap = useMemo(() => new Map(commodities.map((c) => [c.id, c])), [commodities]);

  const dates = useMemo(
    () => Array.from(new Set(priceRecords.map((r) => r.recordedDate))).sort(),
    [priceRecords]
  );

  // Live Sparklines computed from recent dates in priceRecords
  const liveSparks = useMemo(() => {
    const recentDates = dates.slice(-6);
    if (recentDates.length === 0) {
      return {
        wholesale: [] as { v: number }[],
        retail: [] as { v: number }[],
        gap: [] as { v: number }[],
        records: [] as { v: number }[],
      };
    }

    const wholesale: { v: number }[] = [];
    const retail: { v: number }[] = [];
    const gap: { v: number }[] = [];
    const records: { v: number }[] = [];

    recentDates.forEach((d) => {
      const dayRecs = priceRecords.filter((r) => r.recordedDate === d);
      const count = dayRecs.length || 1;
      const avgW = Math.round(dayRecs.reduce((s, r) => s + r.wholesalePrice, 0) / count);
      const avgR = Math.round(dayRecs.reduce((s, r) => s + r.retailPrice, 0) / count);
      const avgGap = Math.round(
        dayRecs.reduce(
          (s, r) =>
            s + ((r.retailPrice - r.wholesalePrice) / Math.max(1, r.wholesalePrice)) * 100,
          0
        ) / count
      );
      wholesale.push({ v: avgW });
      retail.push({ v: avgR });
      gap.push({ v: avgGap });
      records.push({ v: dayRecs.length });
    });

    return { wholesale, retail, gap, records };
  }, [dates, priceRecords]);

  // Live Anomaly Scanner (>25% above 14-day rolling baseline or flagged)
  const anomalies = useMemo(() => {
    const baselineSums = new Map<string, { sum: number; count: number }>();
    priceRecords.forEach((r) => {
      const key = `${r.marketId}_${r.commodityId}`;
      const cur = baselineSums.get(key) ?? { sum: 0, count: 0 };
      cur.sum += r.retailPrice;
      cur.count += 1;
      baselineSums.set(key, cur);
    });

    return latestRecords
      .map((rec) => {
        const key = `${rec.marketId}_${rec.commodityId}`;
        const stats = baselineSums.get(key);
        const avg14 = stats && stats.count > 0 ? stats.sum / stats.count : rec.retailPrice;
        const spikePct = avg14 > 0 ? Math.round(((rec.retailPrice - avg14) / avg14) * 100) : 0;
        const gapPct =
          rec.wholesalePrice > 0
            ? Math.round(((rec.retailPrice - rec.wholesalePrice) / rec.wholesalePrice) * 100)
            : 0;
        return {
          rec,
          market: marketMap.get(rec.marketId),
          commodity: commodityMap.get(rec.commodityId),
          spikePct,
          gapPct,
          isSpike: Boolean(rec.isAnomaly || spikePct > 25),
        };
      })
      .filter((x) => x.isSpike)
      .sort((a, b) => b.spikePct - a.spikePct);
  }, [priceRecords, latestRecords, marketMap, commodityMap]);

  // 1. FARMER DASHBOARD DATA (100% live from priceRecords)
  const farmerStats = useMemo(() => {
    const marketWholesaleAvg = markets.map((m) => {
      const recs = latestRecords.filter((r) => r.marketId === m.id);
      const avgNet = recs.length
        ? recs.reduce((s, r) => s + (r.wholesalePrice - r.transportCostPerKg), 0) / recs.length
        : 0;
      return { market: m, avgNet: Math.round(avgNet * 10) / 10 };
    });
    const bestMarket = [...marketWholesaleAvg].sort((a, b) => b.avgNet - a.avgNet)[0];

    const topCropRec = [...latestRecords].sort((a, b) => b.wholesalePrice - a.wholesalePrice)[0];
    const topCrop = topCropRec ? commodityMap.get(topCropRec.commodityId) : undefined;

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

    const last7Trend = dates.slice(-7).map((d) => {
      const dayRecs = priceRecords.filter((r) => r.recordedDate === d);
      const avgWholesale = dayRecs.length
        ? Math.round(dayRecs.reduce((s, r) => s + r.wholesalePrice, 0) / dayRecs.length)
        : 0;
      return { date: d.slice(5), wholesale: avgWholesale };
    });

    const topOpportunities = [...latestRecords]
      .sort(
        (a, b) =>
          b.wholesalePrice - b.transportCostPerKg - (a.wholesalePrice - a.transportCostPerKg)
      )
      .slice(0, 4);

    return { bestMarket, topCrop, topCropRec, avgGapPct, last7Trend, topOpportunities };
  }, [markets, latestRecords, commodityMap, dates, priceRecords]);

  // 2. CONSUMER DASHBOARD DATA (100% live from priceRecords & saved alerts)
  const consumerStats = useMemo(() => {
    const basketItems = commodities.slice(0, 4).map((c, idx) => ({
      commodityId: c.id,
      qty: idx === 0 || idx === 2 ? 5 : idx === 1 ? 2 : 1,
    }));

    const marketBaskets = markets
      .map((m) => {
        const total = basketItems.reduce((sum, item) => {
          const rec = latestRecords.find(
            (r) => r.marketId === m.id && r.commodityId === item.commodityId
          );
          return sum + (rec ? rec.retailPrice * item.qty : 0);
        }, 0);
        return { market: m, total: Math.round(total) };
      })
      .sort((a, b) => a.total - b.total);

    const avgBasketCost = marketBaskets.length
      ? Math.round(marketBaskets.reduce((s, x) => s + x.total, 0) / marketBaskets.length)
      : 0;
    const cheapestMarket = marketBaskets[0];

    let alerts: StoredAlert[] = [];
    try {
      const raw = localStorage.getItem('agripulse_price_alerts_v1');
      if (raw) {
        const parsed = JSON.parse(raw) as StoredAlert[];
        if (Array.isArray(parsed)) alerts = parsed;
      }
    } catch {
      alerts = [];
    }

    const evaluatedAlerts = alerts.map((a) => {
      const c = commodityMap.get(a.commodityId);
      const recs = latestRecords.filter((r) => r.commodityId === a.commodityId);
      const lowest = recs.reduce(
        (min, cur) => (!min || cur.retailPrice < min.retailPrice ? cur : min),
        recs[0]
      );
      return {
        ...a,
        commodity: c,
        lowestPrice: lowest?.retailPrice ?? 0,
        met: lowest ? lowest.retailPrice <= a.targetPrice : false,
      };
    });

    const retailTrend14 = dates.slice(-14).map((d) => {
      const dayRecs = priceRecords.filter((r) => r.recordedDate === d);
      const avgRetail = dayRecs.length
        ? Math.round(dayRecs.reduce((s, r) => s + r.retailPrice, 0) / dayRecs.length)
        : 0;
      return { date: d.slice(5), retail: avgRetail };
    });

    const totalBasketKg = basketItems.reduce((s, i) => s + i.qty, 0);

    return { avgBasketCost, totalBasketKg, cheapestMarket, evaluatedAlerts, retailTrend14 };
  }, [markets, commodities, latestRecords, commodityMap, dates, priceRecords]);

  // 3. ADMIN DASHBOARD DATA (100% live from priceRecords)
  const adminMarkupByMarket = useMemo(() => {
    return markets.map((m) => {
      const recs = latestRecords.filter((r) => r.marketId === m.id);
      const avgMarkup = recs.length
        ? Math.round(
            recs.reduce(
              (s, r) =>
                s + ((r.retailPrice - r.wholesalePrice) / Math.max(1, r.wholesalePrice)) * 100,
              0
            ) / recs.length
          )
        : 0;
      return {
        name: isBn ? m.nameBn.split(' ')[0] : m.nameEn.split(' ')[0],
        markupPct: avgMarkup,
      };
    });
  }, [markets, latestRecords, isBn]);

  const tooltipStyle = {
    backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
    borderColor: isDark ? '#1E293B' : '#E2E8F0',
    borderRadius: '0.5rem',
    fontSize: '12px',
  };

  if (isLoadingData) {
    return <DashboardSkeleton />;
  }

  if (priceRecords.length === 0) {
    return (
      <div className="mx-auto max-w-7xl">
        <EmptyState
          actionLabelEn={role === 'admin' ? 'Open Price Manager' : 'Restore Baseline Dataset'}
          actionLabelBn={role === 'admin' ? 'প্রাইস ম্যানেজার খুলুন' : 'বেসলাইন ডেটা রিস্টোর করুন'}
          onAction={() => (role === 'admin' ? setActiveNav('admin-prices') : resetDemoData())}
        />
      </div>
    );
  }

  // ==================== FARMER VIEW ====================
  if (role === 'farmer') {
    return (
      <div className="mx-auto max-w-7xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] sm:text-[28px]">
            {isBn ? 'স্বাগতম, কৃষক!' : 'Hello, Farmer!'}
          </h1>
          <p className="mt-1 text-sm text-[#475569] dark:text-slate-400">
            {isBn
              ? 'খামার-গেট বনাম পাইকারি মার্জিন, আজকের সেরা বাজার এবং ৭ দিনের বিক্রয় প্রবণতা।'
              : 'Live wholesale margins, today’s best selling market, and 7-day wholesale price trends.'}
          </p>
        </div>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
            <div className="flex items-start justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#475569] dark:text-slate-400">
                {isBn ? 'আজকের সেরা বাজার' : 'BEST SELLING MARKET'}
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-400">
                <Award className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-2 truncate text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              {farmerStats.bestMarket
                ? isBn
                  ? farmerStats.bestMarket.market.nameBn
                  : farmerStats.bestMarket.market.nameEn
                : '—'}
            </div>
            <div className="mt-3 flex items-end justify-between">
              <span className="tabular-nums rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-400">
                {isBn
                  ? `গড় নিট ৳${farmerStats.bestMarket?.avgNet ?? 0}`
                  : `Avg Net ৳${farmerStats.bestMarket?.avgNet ?? 0}`}
              </span>
              <div className="h-8 w-20">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={liveSparks.wholesale}>
                    <Line type="monotone" dataKey="v" stroke="#059669" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
            <div className="flex items-start justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#475569] dark:text-slate-400">
                {isBn ? 'সর্বোচ্চ লাভজনক ফসল' : 'TOP PROFITABLE CROP'}
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-400">
                <TrendingUp className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-2 text-2xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              {farmerStats.topCrop
                ? isBn
                  ? farmerStats.topCrop.nameBn
                  : farmerStats.topCrop.nameEn
                : '—'}
            </div>
            <div className="mt-3 flex items-end justify-between">
              <span className="tabular-nums rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-400">
                ৳{farmerStats.topCropRec?.wholesalePrice ?? 0}/{farmerStats.topCrop?.unit ?? 'kg'}
              </span>
              <div className="h-8 w-20">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={liveSparks.wholesale}>
                    <Line type="monotone" dataKey="v" stroke="#059669" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
            <div className="flex items-start justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#475569] dark:text-slate-400">
                {isBn ? 'পাইকারি-খুচরা মার্জিন' : 'WHOLESALE-RETAIL GAP'}
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-[#D97706] dark:bg-amber-950/60 dark:text-amber-400">
                <BarChart3 className="h-4 w-4" />
              </span>
            </div>
            <div className="tabular-nums mt-2 text-3xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              {farmerStats.avgGapPct}%
            </div>
            <div className="mt-3 flex items-end justify-between">
              <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#D97706] dark:bg-amber-950/60 dark:text-amber-400">
                {isBn ? 'মধ্যস্বত্বভোগী স্প্রেড' : 'Middleman Spread'}
              </span>
              <div className="h-8 w-20">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={liveSparks.gap}>
                    <Line type="monotone" dataKey="v" stroke="#D97706" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
            <div className="flex items-start justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#475569] dark:text-slate-400">
                {isBn ? 'সক্রিয় পাইকারি বাজার' : 'TRACKED HUBS'}
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-400">
                <Store className="h-4 w-4" />
              </span>
            </div>
            <div className="tabular-nums mt-2 text-3xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              {markets.length}
            </div>
            <div className="mt-3 flex items-end justify-between">
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-400">
                {dataSource === 'supabase' ? 'Supabase Synced' : isBn ? 'লাইভ বাজার ফিড' : 'Live Market Feed'}
              </span>
              <div className="h-8 w-20">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={liveSparks.records}>
                    <Line type="monotone" dataKey="v" stroke="#059669" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827] lg:col-span-5">
            <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              {isBn ? '৭-দিনের পাইকারি মূল্য প্রবণতা' : '7-Day Wholesale Price Trend'}
            </h2>
            <p className="mt-0.5 text-xs text-[#475569] dark:text-slate-400">
              {isBn ? 'সকল পণ্যের গড় পাইকারি দর (৳/কেজি)' : 'Average wholesale index across tracked hubs (৳/unit)'}
            </p>
            <div className="mt-4 h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={farmerStats.last7Trend} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="farmerArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#059669" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? '#1E293B' : '#E2E8F0'} />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: isDark ? '#94A3B8' : '#475569' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: isDark ? '#94A3B8' : '#475569' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`৳${v ?? 0}`, isBn ? 'গড় পাইকারি' : 'Avg Wholesale']} />
                  <Area type="monotone" dataKey="wholesale" stroke="#059669" strokeWidth={2.5} fill="url(#farmerArea)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827] lg:col-span-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                {isBn ? 'শীর্ষ পাইকারি দর' : 'Top Wholesale Rates'}
              </h2>
              <button
                onClick={() => setActiveNav('live-markets')}
                className="text-xs font-semibold text-[#059669] hover:underline dark:text-emerald-400"
              >
                {isBn ? 'সব দেখুন →' : 'View All →'}
              </button>
            </div>
            <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {farmerStats.topOpportunities.map((rec) => {
                const m = marketMap.get(rec.marketId);
                const c = commodityMap.get(rec.commodityId);
                if (!m || !c) return null;
                return (
                  <div key={rec.id} className="flex items-center justify-between py-3 first:pt-1 last:pb-0">
                    <div>
                      <div className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                        {isBn ? c.nameBn : c.nameEn}
                      </div>
                      <div className="text-xs text-[#475569] dark:text-slate-400">
                        {isBn ? m.nameBn : m.nameEn}
                      </div>
                    </div>
                    <span className="tabular-nums rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-bold text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-400">
                      ৳{rec.wholesalePrice}/{c.unit}
                    </span>
                  </div>
                );
              })}
              {farmerStats.topOpportunities.length === 0 && (
                <p className="py-6 text-center text-xs text-[#475569] dark:text-slate-400">
                  {isBn ? 'কোনো বাজার রেকর্ড নেই।' : 'No price records available.'}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl bg-gradient-to-b from-[#071617] via-[#0B2D2A] to-[#0F5C51] p-5 text-white shadow-sm lg:col-span-3">
            <div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-emerald-200">
                <Calculator className="h-5 w-5" />
              </span>
              <h2 className="mt-4 text-lg font-bold">
                {isBn ? 'নিট লাভ ক্যালকুলেটর' : 'Net Profit Calculator'}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-emerald-100/80">
                {isBn
                  ? 'উৎপাদন জেলা থেকে পরিবহন খরচ বাদ দিয়ে কোন বাজারে সবচেয়ে বেশি নিট লাভ হবে তা হিসাব করুন।'
                  : 'Calculate gross revenue minus transport cost/kg across all markets to pick the highest-profit destination.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveNav('profit-calc')}
              className="relative z-10 mt-6 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-[#0F172A] shadow-sm transition hover:bg-emerald-50"
            >
              <span>{isBn ? 'ক্যালকুলেটর খুলুন' : 'Launch Calculator'}</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      </div>
    );
  }

  // ==================== CONSUMER VIEW ====================
  if (role === 'consumer') {
    const metCount = consumerStats.evaluatedAlerts.filter((a) => a.met).length;

    return (
      <div className="mx-auto max-w-7xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] sm:text-[28px]">
            {isBn ? 'স্বাগতম, ভোক্তা!' : 'Hello, User!'}
          </h1>
          <p className="mt-1 text-sm text-[#475569] dark:text-slate-400">
            {isBn
              ? 'দৈনিক গড় বাজার খরচ, আজকের সবচেয়ে সাশ্রয়ী বাজার এবং মূল্য সতর্কতার সারসংক্ষেপ।'
              : 'Monitor daily bazar basket cost, today’s cheapest market, retail inflation, and your target alerts.'}
          </p>
        </div>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
            <div className="flex items-start justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#475569] dark:text-slate-400">
                {isBn ? 'গড় দৈনিক বাজার ঝুড়ি' : 'AVG. BAZAR BASKET'}
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-400">
                <ShoppingBasket className="h-4 w-4" />
              </span>
            </div>
            <div className="tabular-nums mt-2 text-3xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              ৳{consumerStats.avgBasketCost}
            </div>
            <div className="mt-3 flex items-end justify-between">
              <span className="tabular-nums rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-400">
                {isBn
                  ? `স্ট্যান্ডার্ড ${consumerStats.totalBasketKg} কেজি ঝুড়ি`
                  : `${consumerStats.totalBasketKg} kg Essential Basket`}
              </span>
              <div className="h-8 w-20">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={liveSparks.retail}>
                    <Line type="monotone" dataKey="v" stroke="#059669" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
            <div className="flex items-start justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#475569] dark:text-slate-400">
                {isBn ? 'আজকের সবচেয়ে সস্তা বাজার' : 'CHEAPEST MARKET TODAY'}
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-400">
                <Store className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-2 truncate text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              {consumerStats.cheapestMarket
                ? isBn
                  ? consumerStats.cheapestMarket.market.nameBn
                  : consumerStats.cheapestMarket.market.nameEn
                : '—'}
            </div>
            <div className="mt-3 flex items-end justify-between">
              <span className="tabular-nums rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-400">
                ৳{consumerStats.cheapestMarket?.total ?? 0}
              </span>
              <div className="h-8 w-20">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={liveSparks.retail}>
                    <Line type="monotone" dataKey="v" stroke="#059669" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
            <div className="flex items-start justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#475569] dark:text-slate-400">
                {isBn ? 'টার্গেট মূল্য সতর্কতা' : 'TARGET PRICE ALERTS'}
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-[#D97706] dark:bg-amber-950/60 dark:text-amber-400">
                <Bell className="h-4 w-4" />
              </span>
            </div>
            <div className="tabular-nums mt-2 text-3xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              {consumerStats.evaluatedAlerts.length}
            </div>
            <div className="mt-3 flex items-end justify-between">
              <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#D97706] dark:bg-amber-950/60 dark:text-amber-400">
                {isBn ? `${metCount}টি টার্গেট পূরণ` : `${metCount} Targets Met`}
              </span>
              <div className="h-8 w-20">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={liveSparks.gap}>
                    <Line type="monotone" dataKey="v" stroke="#D97706" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
            <div className="flex items-start justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#475569] dark:text-slate-400">
                {isBn ? 'মূল্য স্পাইক সতর্কতা' : 'RETAIL PRICE SPIKES'}
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 text-[#DC2626] dark:bg-red-950/60 dark:text-red-400">
                <AlertTriangle className="h-4 w-4" />
              </span>
            </div>
            <div className="tabular-nums mt-2 text-3xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              {anomalies.length}
            </div>
            <div className="mt-3 flex items-end justify-between">
              <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#DC2626] dark:bg-red-950/60 dark:text-red-400">
                {isBn ? 'সতর্কতা সক্রিয়' : 'Avoid Overpaying'}
              </span>
              <div className="h-8 w-20">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={liveSparks.gap}>
                    <Line type="monotone" dataKey="v" stroke="#DC2626" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827] lg:col-span-5">
            <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              {isBn ? '১৪-দিনের খুচরা মূল্যস্ফীতি প্রবণতা' : '14-Day Retail Inflation Trend'}
            </h2>
            <p className="mt-0.5 text-xs text-[#475569] dark:text-slate-400">
              {isBn ? 'দৈনিক গড় খুচরা মূল্যের পরিবর্তন (৳)' : 'Average retail price index across tracked staples (৳)'}
            </p>
            <div className="mt-4 h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={consumerStats.retailTrend14} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="consumerArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#D97706" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#D97706" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? '#1E293B' : '#E2E8F0'} />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: isDark ? '#94A3B8' : '#475569' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: isDark ? '#94A3B8' : '#475569' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`৳${v ?? 0}`, isBn ? 'গড় খুচরা' : 'Avg Retail']} />
                  <Area type="monotone" dataKey="retail" stroke="#D97706" strokeWidth={2.5} fill="url(#consumerArea)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827] lg:col-span-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                {isBn ? 'টার্গেট মূল্য সতর্কতা' : 'Active Price Alerts'}
              </h2>
              <button
                onClick={() => setActiveNav('cart-optimizer')}
                className="text-xs font-semibold text-[#059669] hover:underline dark:text-emerald-400"
              >
                {isBn ? 'পরিচালনা করুন →' : 'Manage →'}
              </button>
            </div>
            <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {consumerStats.evaluatedAlerts.slice(0, 4).map((a) => (
                <div key={a.id} className="flex items-center justify-between py-3 first:pt-1 last:pb-0">
                  <div>
                    <div className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                      {isBn ? a.commodity?.nameBn : a.commodity?.nameEn}
                    </div>
                    <div className="tabular-nums text-xs text-[#475569] dark:text-slate-400">
                      {isBn
                        ? `টার্গেট ৳${a.targetPrice} · সর্বনিম্ন ৳${a.lowestPrice}`
                        : `Target ৳${a.targetPrice} · Lowest ৳${a.lowestPrice}`}
                    </div>
                  </div>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                      a.met
                        ? 'bg-emerald-50 text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-400'
                        : 'bg-amber-50 text-[#D97706] dark:bg-amber-950/60 dark:text-amber-400'
                    }`}
                  >
                    {a.met ? (isBn ? 'টার্গেট পূরণ' : 'Target Met') : isBn ? 'নজরদারিতে' : 'Watching'}
                  </span>
                </div>
              ))}
              {consumerStats.evaluatedAlerts.length === 0 && (
                <p className="py-6 text-center text-xs text-[#475569] dark:text-slate-400">
                  {isBn
                    ? 'কোনো মূল্য সতর্কতা সেট করা হয়নি। অপটিমাইজারে গিয়ে সতর্কতা যোগ করুন।'
                    : 'No target price alerts set yet. Add alerts in the Bazar Optimizer.'}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl bg-gradient-to-b from-[#071617] via-[#0B2D2A] to-[#0F5C51] p-5 text-white shadow-sm lg:col-span-3">
            <div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-emerald-200">
                <ShoppingBasket className="h-5 w-5" />
              </span>
              <h2 className="mt-4 text-lg font-bold">
                {isBn ? 'স্মার্ট বাজার অপটিমাইজার' : 'Smart Bazar Optimizer'}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-emerald-100/80">
                {isBn
                  ? 'আপনার বাজারের তালিকা দিয়ে বাজারগুলোর মধ্যে সবচেয়ে সাশ্রয়ী বাজার ও মোট সাশ্রয় হিসাব করুন।'
                  : 'Build your custom grocery list and instantly find the cheapest market with exact Taka savings.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveNav('cart-optimizer')}
              className="relative z-10 mt-6 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-[#0F172A] shadow-sm transition hover:bg-emerald-50"
            >
              <span>{isBn ? 'অপটিমাইজার খুলুন' : 'Open Optimizer'}</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      </div>
    );
  }

  // ==================== MARKET AGENT VIEW ====================
  if (role === 'agent') {
    const recordsByMarket = markets.map((m) => ({
      name: isBn ? m.nameBn.split(' ')[0] : m.nameEn.split(' ')[0],
      count: latestRecords.filter((r) => r.marketId === m.id).length,
    }));

    return (
      <div className="mx-auto max-w-7xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] sm:text-[28px]">
            {isBn ? 'স্বাগতম, মার্কেট এজেন্ট!' : 'Hello, Market Agent!'}
          </h1>
          <p className="mt-1 text-sm text-[#475569] dark:text-slate-400">
            {isBn
              ? 'সক্রিয় বাজার হাব, আজকের জমা দেওয়া মূল্য রেকর্ড এবং >২৫% স্পাইক সতর্কতা পর্যবেক্ষণ করুন।'
              : 'Track active market hubs, today’s submitted price records, and >25% spike alerts.'}
          </p>
        </div>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
            <div className="flex items-start justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#475569] dark:text-slate-400">
                {isBn ? 'সক্রিয় বাজার হাব' : 'TOTAL ACTIVE MARKETS'}
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600 dark:bg-cyan-950/60 dark:text-cyan-400">
                <Store className="h-4 w-4" />
              </span>
            </div>
            <div className="tabular-nums mt-2 text-3xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              {markets.length}
            </div>
            <div className="mt-3 flex items-end justify-between">
              <span className="rounded-full bg-cyan-50 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-700 dark:bg-cyan-950/60 dark:text-cyan-300">
                {isBn ? 'নিবন্ধিত হাব' : 'Registered Hubs'}
              </span>
              <div className="h-8 w-20">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={liveSparks.records}>
                    <Line type="monotone" dataKey="v" stroke="#0891B2" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
            <div className="flex items-start justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#475569] dark:text-slate-400">
                {isBn ? 'আজকের জমা মূল্য রেকর্ড' : "TODAY'S PRICE RECORDS"}
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-400">
                <ClipboardCheck className="h-4 w-4" />
              </span>
            </div>
            <div className="tabular-nums mt-2 text-3xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              {latestRecords.length}
            </div>
            <div className="mt-3 flex items-end justify-between">
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-400">
                {dataSource === 'supabase' ? 'Supabase Synced' : isBn ? 'লাইভ ফিড' : 'Live Feed'}
              </span>
              <div className="h-8 w-20">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={liveSparks.wholesale}>
                    <Line type="monotone" dataKey="v" stroke="#059669" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
            <div className="flex items-start justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#475569] dark:text-slate-400">
                {isBn ? 'চিহ্নিত >২৫% স্পাইক' : 'FLAGGED >25% SPIKES'}
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 text-[#DC2626] dark:bg-red-950/60 dark:text-red-400">
                <AlertTriangle className="h-4 w-4" />
              </span>
            </div>
            <div className="tabular-nums mt-2 text-3xl font-bold text-[#DC2626] dark:text-red-400">
              {anomalies.length}
            </div>
            <div className="mt-3 flex items-end justify-between">
              <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#DC2626] dark:bg-red-950/60 dark:text-red-400">
                {isBn ? 'পর্যবেক্ষণাধীন' : 'Needs Review'}
              </span>
              <div className="h-8 w-20">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={liveSparks.gap}>
                    <Line type="monotone" dataKey="v" stroke="#DC2626" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
            <div className="flex items-start justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#475569] dark:text-slate-400">
                {isBn ? 'মোট ডাটাবেস রেকর্ড' : 'TOTAL DATABASE RECORDS'}
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-[#D97706] dark:bg-amber-950/60 dark:text-amber-400">
                <Database className="h-4 w-4" />
              </span>
            </div>
            <div className="tabular-nums mt-2 text-3xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              {priceRecords.length}
            </div>
            <div className="mt-3 flex items-end justify-between">
              <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#D97706] dark:bg-amber-950/60 dark:text-amber-400">
                {commodities.length} {isBn ? 'টি পণ্য' : 'Commodities'}
              </span>
              <div className="h-8 w-20">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={liveSparks.records}>
                    <Line type="monotone" dataKey="v" stroke="#D97706" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827] lg:col-span-5">
            <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              {isBn ? 'বাজারভিত্তিক আজকের এন্ট্রি সংখ্যা' : "Today's Records by Market"}
            </h2>
            <p className="mt-0.5 text-xs text-[#475569] dark:text-slate-400">
              {isBn ? 'প্রতিটি বাজারের আজকের মূল্য আপডেট কভারেজ' : 'Current commodity coverage per market hub'}
            </p>
            <div className="mt-4 h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={recordsByMarket} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? '#1E293B' : '#E2E8F0'} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: isDark ? '#94A3B8' : '#475569' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: isDark ? '#94A3B8' : '#475569' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="count" fill="#0891B2" radius={[6, 6, 0, 0]} barSize={28} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827] lg:col-span-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                {isBn ? 'সতর্কতা (>২৫% স্পাইক)' : 'Flagged >25% Spikes'}
              </h2>
              <button
                onClick={() => setActiveNav('anomalies')}
                className="text-xs font-semibold text-[#DC2626] hover:underline dark:text-red-400"
              >
                {isBn ? 'সব দেখুন →' : 'View All →'}
              </button>
            </div>
            <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {anomalies.slice(0, 4).map(({ rec, market, commodity, spikePct }) => (
                <div key={rec.id} className="flex items-center justify-between py-3 first:pt-1 last:pb-0">
                  <div>
                    <div className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                      {isBn ? commodity?.nameBn : commodity?.nameEn}
                    </div>
                    <div className="tabular-nums text-xs text-[#475569] dark:text-slate-400">
                      {isBn ? market?.nameBn : market?.nameEn} · ৳{rec.retailPrice}
                    </div>
                  </div>
                  <span className="tabular-nums rounded-md bg-[#DC2626] px-2 py-0.5 text-[11px] font-bold text-white">
                    +{spikePct}%
                  </span>
                </div>
              ))}
              {anomalies.length === 0 && (
                <p className="py-6 text-center text-xs text-[#475569] dark:text-slate-400">
                  {isBn ? 'আজ কোনো স্পাইক নেই।' : 'No spikes flagged today.'}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl bg-gradient-to-b from-[#082F49] via-[#0E7490] to-[#0F5C51] p-5 text-white shadow-sm lg:col-span-3">
            <div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-cyan-200">
                <ClipboardCheck className="h-5 w-5" />
              </span>
              <h2 className="mt-4 text-lg font-bold">
                {isBn ? 'এজেন্ট ফিল্ড পোর্টাল' : 'Field Agent Portal'}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-cyan-100/85">
                {isBn
                  ? 'আজকের বাজার দর জমা দিন, নতুন বাজার যোগ করুন বা সিএসভি আপলোড করুন।'
                  : 'Submit today’s commodity prices, register a new market hub, or upload a CSV batch.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveNav('agent-portal')}
              className="relative z-10 mt-6 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-[#0F172A] shadow-sm transition hover:bg-cyan-50"
            >
              <span>{isBn ? 'দৈনিক মূল্য জমা দিন' : 'Submit Market Prices'}</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      </div>
    );
  }

  // ==================== ADMIN COMMAND VIEW ====================
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] sm:text-[28px]">
          {isBn ? 'অ্যাডমিন কমান্ড ড্যাশবোর্ড' : 'Hello, Admin!'}
        </h1>
        <p className="mt-1 text-sm text-[#475569] dark:text-slate-400">
          {isBn
            ? 'সিস্টেমের মোট মূল্য রেকর্ড, সক্রিয় বাজার, অসঙ্গতি পর্যবেক্ষণ এবং সিএসভি ব্যবস্থাপনা।'
            : 'Command overview of tracked Supabase records, active markets, >25% price anomalies, and markup controls.'}
        </p>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
          <div className="flex items-start justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#475569] dark:text-slate-400">
              {isBn ? 'মোট মূল্য রেকর্ড' : 'TOTAL TRACKED RECORDS'}
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-400">
              <Database className="h-4 w-4" />
            </span>
          </div>
          <div className="tabular-nums mt-2 text-3xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
            {priceRecords.length}
          </div>
          <div className="mt-3 flex items-end justify-between">
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-400">
              {dataSource === 'supabase' ? 'Supabase Synced' : isBn ? 'লাইভ বাজার ফিড' : 'Live Market Feed'}
            </span>
            <div className="h-8 w-20">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={liveSparks.records}>
                  <Line type="monotone" dataKey="v" stroke="#059669" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
          <div className="flex items-start justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#475569] dark:text-slate-400">
              {isBn ? 'সক্রিয় বাজার' : 'ACTIVE MARKETS'}
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-400">
              <Store className="h-4 w-4" />
            </span>
          </div>
          <div className="tabular-nums mt-2 text-3xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
            {markets.length}
          </div>
          <div className="mt-3 flex items-end justify-between">
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-400">
              {commodities.length} {isBn ? 'টি পণ্য' : 'Commodities'}
            </span>
            <div className="h-8 w-20">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={liveSparks.wholesale}>
                  <Line type="monotone" dataKey="v" stroke="#059669" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
          <div className="flex items-start justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#475569] dark:text-slate-400">
              {isBn ? 'সক্রিয় মূল্য অসঙ্গতি' : 'ACTIVE ANOMALIES (>25%)'}
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 text-[#DC2626] dark:bg-red-950/60 dark:text-red-400">
              <AlertTriangle className="h-4 w-4" />
            </span>
          </div>
          <div className="tabular-nums mt-2 text-3xl font-bold text-[#DC2626] dark:text-red-400">
            {anomalies.length}
          </div>
          <div className="mt-3 flex items-end justify-between">
            <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#DC2626] dark:bg-red-950/60 dark:text-red-400">
              {isBn ? 'তদন্ত প্রয়োজন' : 'Distortions Flagged'}
            </span>
            <div className="h-8 w-20">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={liveSparks.gap}>
                  <Line type="monotone" dataKey="v" stroke="#DC2626" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
          <div className="flex items-start justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#475569] dark:text-slate-400">
              {isBn ? 'গড় মার্জিন হার' : 'AVG. MARKUP RATE'}
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-[#D97706] dark:bg-amber-950/60 dark:text-amber-400">
              <BarChart3 className="h-4 w-4" />
            </span>
          </div>
          <div className="tabular-nums mt-2 text-3xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
            {farmerStats.avgGapPct}%
          </div>
          <div className="mt-3 flex items-end justify-between">
            <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#D97706] dark:bg-amber-950/60 dark:text-amber-400">
              {isBn ? 'পাইকারি → খুচরা' : 'Wholesale → Retail'}
            </span>
            <div className="h-8 w-20">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={liveSparks.gap}>
                  <Line type="monotone" dataKey="v" stroke="#D97706" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827] lg:col-span-5">
          <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            {isBn ? 'বাজারভিত্তিক পাইকারি-খুচরা মার্জিন (%)' : 'Wholesale-to-Retail Markup by Market (%)'}
          </h2>
          <p className="mt-0.5 text-xs text-[#475569] dark:text-slate-400">
            {isBn ? 'আজকের গড় খুচরা মার্কআপ হার' : 'Current average retail markup across tracked hubs'}
          </p>
          <div className="mt-4 h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={adminMarkupByMarket} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? '#1E293B' : '#E2E8F0'} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: isDark ? '#94A3B8' : '#475569' }} axisLine={false} tickLine={false} />
                <YAxis unit="%" tick={{ fontSize: 11, fill: isDark ? '#94A3B8' : '#475569' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v ?? 0}%`, isBn ? 'গড় মার্কআপ' : 'Avg Markup']} />
                <Bar dataKey="markupPct" fill="#059669" radius={[6, 6, 0, 0]} barSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827] lg:col-span-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              {isBn ? 'চিহ্নিত মূল্য অসঙ্গতি' : 'Flagged Price Distortions'}
            </h2>
            <button
              onClick={() => setActiveNav('anomalies')}
              className="text-xs font-semibold text-[#DC2626] hover:underline dark:text-red-400"
            >
              {isBn ? 'বিস্তারিত →' : 'Inspect →'}
            </button>
          </div>
          <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
            {anomalies.slice(0, 4).map(({ rec, market, commodity, spikePct }) => (
              <div key={rec.id} className="flex items-center justify-between py-3 first:pt-1 last:pb-0">
                <div>
                  <div className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                    {isBn ? commodity?.nameBn : commodity?.nameEn}
                  </div>
                  <div className="tabular-nums text-xs text-[#475569] dark:text-slate-400">
                    {isBn ? market?.nameBn : market?.nameEn} · ৳{rec.wholesalePrice} → ৳{rec.retailPrice}
                  </div>
                </div>
                <span className="tabular-nums rounded-md bg-[#DC2626] px-2 py-0.5 text-[11px] font-bold text-white">
                  +{spikePct}%
                </span>
              </div>
            ))}
            {anomalies.length === 0 && (
              <p className="py-6 text-center text-xs text-[#475569] dark:text-slate-400">
                {isBn ? 'কোনো অসঙ্গতি শনাক্ত হয়নি।' : 'No price distortions detected.'}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl bg-gradient-to-b from-[#071617] via-[#0B2D2A] to-[#0F5C51] p-5 text-white shadow-sm lg:col-span-3">
          <div>
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-emerald-200">
              <Upload className="h-5 w-5" />
            </span>
            <h2 className="mt-4 text-lg font-bold">
              {isBn ? 'সিএসভি ও মূল্য ব্যবস্থাপনা' : 'CSV & Price Control'}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-emerald-100/80">
              {isBn
                ? 'দৈনিক বাজার দর আপডেট, বাল্ক সিএসভি ইমপোর্ট এবং সুপাবেস সিঙ্ক পরিচালনা করুন।'
                : 'Add or edit daily price records, validate bulk CSV uploads, and sync records to Supabase.'}
            </p>
          </div>
          <div className="mt-6 space-y-2">
            <button
              type="button"
              onClick={() => setActiveNav('admin-prices')}
              className="relative z-10 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-[#0F172A] shadow-sm transition hover:bg-emerald-50"
            >
              <span>{isBn ? 'প্রাইস ম্যানেজার খুলুন' : 'Open Price Manager'}</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
