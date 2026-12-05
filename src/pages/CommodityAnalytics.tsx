import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Award,
  Minus,
  Store,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {
  CartesianGrid,
  Legend,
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

const MARKET_COLORS = [
  '#059669', // Emerald
  '#D97706', // Amber
  '#DC2626', // Crimson
  '#2563EB', // Blue
  '#7C3AED', // Violet
  '#0D9488', // Teal
];

export const CommodityAnalytics: React.FC = () => {
  const { language, theme, markets, commodities, priceRecords, latestRecords, isLoadingData } =
    useApp();
  const isBn = language === 'bn';
  const isDark = theme === 'dark';

  const [selectedCommodityId, setSelectedCommodityId] = useState<string>(
    commodities[0]?.id ?? 'potato'
  );
  const [priceType, setPriceType] = useState<'retail' | 'wholesale'>('retail');

  const marketMap = useMemo(() => new Map(markets.map((m) => [m.id, m])), [markets]);
  const selectedCommodity = useMemo(
    () => commodities.find((c) => c.id === selectedCommodityId) ?? commodities[0],
    [commodities, selectedCommodityId]
  );

  // 14-day multi-market LineChart data strictly from priceRecords
  const chartData = useMemo(() => {
    const dates = Array.from(new Set(priceRecords.map((r) => r.recordedDate))).sort().slice(-14);
    return dates.map((d) => {
      const row: Record<string, string | number> = { date: d.slice(5) };
      markets.forEach((m) => {
        const rec = priceRecords.find(
          (r) =>
            r.recordedDate === d &&
            r.commodityId === selectedCommodityId &&
            r.marketId === m.id
        );
        if (rec) {
          row[m.id] = priceType === 'retail' ? rec.retailPrice : rec.wholesalePrice;
        }
      });
      return row;
    });
  }, [priceRecords, markets, selectedCommodityId, priceType]);

  // Live KPIs
  const kpis = useMemo(() => {
    const todayRecs = latestRecords.filter((r) => r.commodityId === selectedCommodityId);
    const highestWholesale = [...todayRecs].sort((a, b) => b.wholesalePrice - a.wholesalePrice)[0];
    const lowestRetail = [...todayRecs].sort((a, b) => a.retailPrice - b.retailPrice)[0];
    const highestRetail = [...todayRecs].sort((a, b) => b.retailPrice - a.retailPrice)[0];
    const lowestWholesale = [...todayRecs].sort((a, b) => a.wholesalePrice - b.wholesalePrice)[0];

    const arbitrageSpread =
      highestRetail && lowestWholesale
        ? Math.max(0, highestRetail.retailPrice - lowestWholesale.wholesalePrice)
        : 0;

    // 3-Day Moving Trend Signal
    const dates = Array.from(new Set(priceRecords.map((r) => r.recordedDate))).sort();
    const last3 = dates.slice(-3);
    const prev3 = dates.slice(-6, -3);

    const avgForDates = (ds: string[]) => {
      const recs = priceRecords.filter(
        (r) => ds.includes(r.recordedDate) && r.commodityId === selectedCommodityId
      );
      if (recs.length === 0) return 0;
      return (
        recs.reduce(
          (s, r) => s + (priceType === 'retail' ? r.retailPrice : r.wholesalePrice),
          0
        ) / recs.length
      );
    };

    const recentAvg = avgForDates(last3);
    const prevAvg = avgForDates(prev3);
    const deltaPct = prevAvg > 0 ? Math.round(((recentAvg - prevAvg) / prevAvg) * 1000) / 10 : 0;

    let signal: 'rising' | 'falling' | 'stable' = 'stable';
    if (deltaPct >= 1.5) signal = 'rising';
    else if (deltaPct <= -1.5) signal = 'falling';

    return {
      highestWholesaleMarket: highestWholesale ? marketMap.get(highestWholesale.marketId) : undefined,
      highestWholesalePrice: highestWholesale?.wholesalePrice ?? 0,
      lowestRetailMarket: lowestRetail ? marketMap.get(lowestRetail.marketId) : undefined,
      lowestRetailPrice: lowestRetail?.retailPrice ?? 0,
      arbitrageSpread,
      deltaPct,
      signal,
    };
  }, [latestRecords, selectedCommodityId, marketMap, priceRecords, priceType]);

  if (isLoadingData) {
    return <DashboardSkeleton />;
  }

  if (priceRecords.length === 0) {
    return (
      <div className="mx-auto max-w-7xl">
        <EmptyState />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
            {isBn ? '১৪-দিনের পণ্যভিত্তিক গভীর বিশ্লেষণ' : 'Commodity 14-Day Deep-Dive Analytics'}
          </h1>
          <p className="mt-1 text-sm text-[#475569] dark:text-slate-400">
            {isBn
              ? '৬টি বাজারের ১৪ দিনের দামের তুলনা, আরবিট্রেজ স্প্রেড এবং ৩-দিনের ট্রেন্ড সংকেত।'
              : 'Multi-market 14-day price comparison, arbitrage spread, and 3-day moving trend signal.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedCommodityId}
            onChange={(e) => setSelectedCommodityId(e.target.value)}
            aria-label="Select commodity"
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-[#0F172A] shadow-sm focus:border-[#059669] focus:outline-none dark:border-slate-700 dark:bg-[#111827] dark:text-[#F8FAFC]"
          >
            {commodities.map((c) => (
              <option key={c.id} value={c.id}>
                {isBn ? c.nameBn : c.nameEn}
              </option>
            ))}
          </select>

          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1 shadow-sm dark:border-slate-700 dark:bg-[#111827]">
            <button
              onClick={() => setPriceType('retail')}
              className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                priceType === 'retail'
                  ? 'bg-[#059669] text-white'
                  : 'text-[#475569] dark:text-slate-400'
              }`}
            >
              {isBn ? 'খুচরা' : 'Retail'}
            </button>
            <button
              onClick={() => setPriceType('wholesale')}
              className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                priceType === 'wholesale'
                  ? 'bg-[#059669] text-white'
                  : 'text-[#475569] dark:text-slate-400'
              }`}
            >
              {isBn ? 'পাইকারি' : 'Wholesale'}
            </button>
          </div>
        </div>
      </div>

      {/* 4 Live KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
          <div className="flex items-start justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#475569] dark:text-slate-400">
              {isBn ? 'সর্বোচ্চ পাইকারি বাজার' : 'HIGHEST PAYING MARKET'}
            </span>
            <Award className="h-5 w-5 text-[#059669]" />
          </div>
          <div className="mt-2 truncate text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
            {kpis.highestWholesaleMarket
              ? isBn
                ? kpis.highestWholesaleMarket.nameBn
                : kpis.highestWholesaleMarket.nameEn
              : '—'}
          </div>
          <div className="tabular-nums mt-1 text-sm font-semibold text-[#059669] dark:text-emerald-400">
            ৳{kpis.highestWholesalePrice}/{selectedCommodity?.unit ?? 'kg'}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
          <div className="flex items-start justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#475569] dark:text-slate-400">
              {isBn ? 'সর্বনিম্ন খুচরা বাজার' : 'CHEAPEST RETAIL MARKET'}
            </span>
            <Store className="h-5 w-5 text-[#059669]" />
          </div>
          <div className="mt-2 truncate text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
            {kpis.lowestRetailMarket
              ? isBn
                ? kpis.lowestRetailMarket.nameBn
                : kpis.lowestRetailMarket.nameEn
              : '—'}
          </div>
          <div className="tabular-nums mt-1 text-sm font-semibold text-[#059669] dark:text-emerald-400">
            ৳{kpis.lowestRetailPrice}/{selectedCommodity?.unit ?? 'kg'}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
          <div className="flex items-start justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#475569] dark:text-slate-400">
              {isBn ? 'আরবিট্রেজ স্প্রেড' : 'ARBITRAGE SPREAD'}
            </span>
            <ArrowLeftRight className="h-5 w-5 text-[#D97706]" />
          </div>
          <div className="tabular-nums mt-2 text-2xl font-bold text-[#D97706] dark:text-amber-400">
            ৳{kpis.arbitrageSpread}/{selectedCommodity?.unit ?? 'kg'}
          </div>
          <div className="mt-1 text-xs text-[#475569] dark:text-slate-400">
            {isBn ? 'সর্বোচ্চ খুচরা − সর্বনিম্ন পাইকারি' : 'Max Retail − Min Wholesale'}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
          <div className="flex items-start justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#475569] dark:text-slate-400">
              {isBn ? '৩-দিনের ট্রেন্ড সংকেত' : '3-DAY MOVING SIGNAL'}
            </span>
            {kpis.signal === 'rising' ? (
              <TrendingUp className="h-5 w-5 text-[#059669]" />
            ) : kpis.signal === 'falling' ? (
              <TrendingDown className="h-5 w-5 text-[#DC2626]" />
            ) : (
              <Minus className="h-5 w-5 text-[#D97706]" />
            )}
          </div>
          <div className="mt-2 text-2xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
            {kpis.signal === 'rising'
              ? isBn
                ? 'ঊর্ধ্বমুখী'
                : 'Rising'
              : kpis.signal === 'falling'
                ? isBn
                  ? 'নিম্নমুখী'
                  : 'Falling'
                : isBn
                  ? 'স্থিতিশীল'
                  : 'Stable'}
          </div>
          <div className="tabular-nums mt-1 text-xs text-[#475569] dark:text-slate-400">
            {kpis.deltaPct > 0 ? `+${kpis.deltaPct}%` : `${kpis.deltaPct}%`} vs prev 3d
          </div>
        </div>
      </section>

      {/* 14-Day Multi-Market Comparison LineChart */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827] sm:p-6">
        <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
          {isBn
            ? `${selectedCommodity?.nameBn} — ১৪-দিনের বাজারভিত্তিক তুলনা (${priceType === 'retail' ? 'খুচরা' : 'পাইকারি'})`
            : `${selectedCommodity?.nameEn} — 14-Day Multi-Market Comparison (${priceType === 'retail' ? 'Retail' : 'Wholesale'})`}
        </h2>
        <p className="mt-0.5 text-xs text-[#475569] dark:text-slate-400">
          {isBn
            ? 'ডাটাবেজের ১৪ দিনের ঐতিহাসিক রেকর্ড থেকে সরাসরি অঙ্কিত'
            : 'Computed directly from 14-day historical records across all 6 markets'}
        </p>

        <div className="mt-4 h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke={isDark ? '#1E293B' : '#E2E8F0'}
              />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11, fill: isDark ? '#94A3B8' : '#475569' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: isDark ? '#94A3B8' : '#475569' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                  borderColor: isDark ? '#1E293B' : '#E2E8F0',
                  borderRadius: '0.5rem',
                  fontSize: '12px',
                }}
                formatter={(value, name) => {
                  const m = marketMap.get(String(name));
                  return [`৳${value ?? 0}`, isBn ? (m?.nameBn ?? name) : (m?.nameEn ?? name)];
                }}
              />
              <Legend
                formatter={(value) => {
                  const m = marketMap.get(String(value));
                  return isBn ? (m?.nameBn ?? value) : (m?.nameEn ?? value);
                }}
              />
              {markets.map((m, idx) => (
                <Line
                  key={m.id}
                  type="monotone"
                  dataKey={m.id}
                  stroke={MARKET_COLORS[idx % MARKET_COLORS.length]}
                  strokeWidth={2}
                  dot={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
};
