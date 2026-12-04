import React, { useMemo, useState } from 'react';
import {
  Award,
  Calculator,
  Clock,
  Minus,
  TrendingDown,
  TrendingUp,
  Truck,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../context/AppContext';

const ORIGIN_DISTRICTS = [
  { id: 'Bogura', nameEn: 'Bogura', nameBn: 'বগুড়া', factor: 1.0 },
  { id: 'Rangpur', nameEn: 'Rangpur', nameBn: 'রংপুর', factor: 1.25 },
  { id: 'Jashore', nameEn: 'Jashore', nameBn: 'যশোর', factor: 1.1 },
  { id: 'Munshiganj', nameEn: 'Munshiganj', nameBn: 'মুন্সিগঞ্জ', factor: 0.85 },
  { id: 'Rajshahi', nameEn: 'Rajshahi', nameBn: 'রাজশাহী', factor: 1.15 },
];

export const FarmerTools: React.FC = () => {
  const { language, theme, markets, commodities, priceRecords, latestRecords, searchQuery } =
    useApp();

  const [selectedCommodityId, setSelectedCommodityId] = useState<string>(
    commodities[0]?.id ?? 'potato'
  );
  const [quantityKg, setQuantityKg] = useState<number>(500);
  const [originDistrict, setOriginDistrict] = useState<string>('Bogura');

  const isBn = language === 'bn';
  const isDark = theme === 'dark';

  const marketMap = useMemo(() => new Map(markets.map((m) => [m.id, m])), [markets]);
  const selectedCommodity = useMemo(
    () => commodities.find((c) => c.id === selectedCommodityId) ?? commodities[0],
    [commodities, selectedCommodityId]
  );

  // 1. Live Wholesale Comparison Table
  const comparisonRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return latestRecords
      .filter((r) => r.commodityId === selectedCommodityId)
      .map((rec) => {
        const market = marketMap.get(rec.marketId);
        const gapPct =
          rec.wholesalePrice > 0
            ? Math.round(((rec.retailPrice - rec.wholesalePrice) / rec.wholesalePrice) * 100)
            : 0;
        return { rec, market, gapPct };
      })
      .filter((row) => {
        if (!row.market) return false;
        if (!q) return true;
        return (
          row.market.nameEn.toLowerCase().includes(q) ||
          row.market.nameBn.toLowerCase().includes(q) ||
          row.market.districtEn.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.rec.wholesalePrice - a.rec.wholesalePrice);
  }, [latestRecords, selectedCommodityId, marketMap, searchQuery]);

  // 2. Best Market & Net Profit Calculator
  const profitRankings = useMemo(() => {
    const qty = Math.max(0, Number.isFinite(quantityKg) ? quantityKg : 0);
    const originObj = ORIGIN_DISTRICTS.find((d) => d.id === originDistrict);
    const originFactor = originObj?.factor ?? 1.0;

    return latestRecords
      .filter((r) => r.commodityId === selectedCommodityId)
      .map((rec) => {
        const market = marketMap.get(rec.marketId);
        if (!market) return null;

        const isSameDistrict = market.districtEn.toLowerCase() === originDistrict.toLowerCase();
        const effectiveTransportPerKg = isSameDistrict
          ? 0.8
          : Math.round(rec.transportCostPerKg * originFactor * 10) / 10;

        const grossRevenue = Math.round(rec.wholesalePrice * qty);
        const totalTransportCost = Math.round(effectiveTransportPerKg * qty);
        const netProfit = grossRevenue - totalTransportCost;

        return {
          market,
          wholesalePrice: rec.wholesalePrice,
          effectiveTransportPerKg,
          grossRevenue,
          totalTransportCost,
          netProfit,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)
      .sort((a, b) => b.netProfit - a.netProfit);
  }, [latestRecords, selectedCommodityId, quantityKg, originDistrict, marketMap]);

  // 3. Deterministic 7-Day Price Forecast
  const forecast = useMemo(() => {
    const dates = Array.from(new Set(priceRecords.map((r) => r.recordedDate))).sort();
    const last7 = dates.slice(-7);

    const series = last7.map((d) => {
      const dayRecs = priceRecords.filter(
        (r) => r.recordedDate === d && r.commodityId === selectedCommodityId
      );
      const avgWholesale = dayRecs.length
        ? Math.round((dayRecs.reduce((s, r) => s + r.wholesalePrice, 0) / dayRecs.length) * 10) /
          10
        : 0;
      return { date: d.slice(5), price: avgWholesale };
    });

    const firstAvg =
      series.slice(0, 3).reduce((s, p) => s + p.price, 0) / Math.max(1, series.slice(0, 3).length);
    const recentAvg =
      series.slice(-3).reduce((s, p) => s + p.price, 0) / Math.max(1, series.slice(-3).length);

    const momentumPct = firstAvg > 0 ? ((recentAvg - firstAvg) / firstAvg) * 100 : 0;
    const roundedMomentum = Math.round(momentumPct * 10) / 10;

    let direction: 'rising' | 'stable' | 'falling' = 'stable';
    if (roundedMomentum >= 1.5) direction = 'rising';
    else if (roundedMomentum <= -1.5) direction = 'falling';

    const projectedPrice = Math.round(recentAvg * (1 + momentumPct / 200));
    const confidence = Math.min(94, Math.max(72, Math.round(78 + Math.abs(roundedMomentum) * 2.5)));

    return {
      series,
      recentAvg: Math.round(recentAvg * 10) / 10,
      projectedPrice,
      momentumPct: roundedMomentum,
      direction,
      confidence,
    };
  }, [priceRecords, selectedCommodityId]);

  const bestMarket = profitRankings[0];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Page Header — clean, no eyebrow badge */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
            {isBn ? 'কৃষক বাজার ও নিট লাভ বিশ্লেষণ' : 'Farmer Market & Net Profit Intelligence'}
          </h1>
          <p className="mt-1 text-sm text-[#475569] dark:text-slate-400">
            {isBn
              ? 'পাইকারি দর তুলনা, পরিবহন খরচ বাদে নিট লাভ এবং ৭ দিনের মূল্য পূর্বাভাস।'
              : 'Compare live wholesale rates, calculate net profit after transport, and view 3-day price projections.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="farmer-commodity"
            className="text-xs font-semibold text-[#475569] dark:text-slate-400"
          >
            {isBn ? 'পণ্য নির্বাচন:' : 'Commodity:'}
          </label>
          <select
            id="farmer-commodity"
            value={selectedCommodityId}
            onChange={(e) => setSelectedCommodityId(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-[#0F172A] shadow-sm focus:border-[#059669] focus:outline-none dark:border-slate-700 dark:bg-[#111827] dark:text-[#F8FAFC]"
          >
            {commodities.map((c) => (
              <option key={c.id} value={c.id}>
                {isBn ? c.nameBn : c.nameEn}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Top Grid: Net Profit Calculator + 7-Day Forecast Card */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Best Market & Net Profit Calculator */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827] lg:col-span-8">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-400">
              <Calculator className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                {isBn ? 'সেরা বাজার ও নিট লাভ ক্যালকুলেটর' : 'Best Market & Net Profit Calculator'}
              </h2>
              <p className="text-xs text-[#475569] dark:text-slate-400">
                {isBn
                  ? 'পরিবহন খরচ বাদ দিয়ে সর্বোচ্চ লাভজনক বাজার খুঁজুন'
                  : 'Ranks all 6 markets from highest to lowest net return after transport'}
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#475569] dark:text-slate-400">
                {isBn ? 'ফসলের পরিমাণ (কেজি)' : `Harvest Quantity (${selectedCommodity?.unit ?? 'kg'})`}
              </label>
              <input
                type="number"
                min={1}
                max={100000}
                value={quantityKg}
                onChange={(e) => setQuantityKg(Math.max(0, Number(e.target.value)))}
                className="tabular-nums mt-1 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm font-semibold text-[#0F172A] focus:border-[#059669] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#475569] dark:text-slate-400">
                {isBn ? 'উৎপাদন জেলা (উৎস)' : 'Origin District'}
              </label>
              <select
                value={originDistrict}
                onChange={(e) => setOriginDistrict(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm font-semibold text-[#0F172A] focus:border-[#059669] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
              >
                {ORIGIN_DISTRICTS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {isBn ? d.nameBn : d.nameEn}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {bestMarket && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/30">
              <div className="flex items-center gap-3">
                <Award className="h-6 w-6 text-[#059669] dark:text-emerald-400" />
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wide text-[#059669] dark:text-emerald-400">
                    {isBn ? 'সর্বোচ্চ লাভজনক বাজার' : 'Recommended Best Market'}
                  </div>
                  <div className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    {isBn ? bestMarket.market.nameBn : bestMarket.market.nameEn} (৳
                    {bestMarket.wholesalePrice}/{selectedCommodity?.unit ?? 'kg'})
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-[#475569] dark:text-slate-400">
                  {isBn ? 'আনুমানিক নিট লাভ' : 'Projected Net Profit'}
                </div>
                <div className="tabular-nums text-xl font-bold text-[#059669] dark:text-emerald-400">
                  ৳{bestMarket.netProfit.toLocaleString()}
                </div>
              </div>
            </div>
          )}

          <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-[#475569] dark:bg-slate-900 dark:text-slate-400">
                <tr>
                  <th className="px-3 py-2.5">{isBn ? 'বাজার' : 'Market'}</th>
                  <th className="px-3 py-2.5 text-right">{isBn ? 'পাইকারি' : 'Wholesale'}</th>
                  <th className="px-3 py-2.5 text-right">{isBn ? 'মোট আয়' : 'Gross Rev'}</th>
                  <th className="px-3 py-2.5 text-right">{isBn ? 'পরিবহন' : 'Transport'}</th>
                  <th className="px-3 py-2.5 text-right">{isBn ? 'নিট লাভ' : 'Net Profit'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {profitRankings.map((row, idx) => {
                  const isBest = idx === 0;
                  return (
                    <tr
                      key={row.market.id}
                      className={
                        isBest
                          ? 'bg-emerald-50/50 dark:bg-emerald-950/20'
                          : 'bg-white dark:bg-[#111827]'
                      }
                    >
                      <td className="px-3 py-2.5 font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                        <div className="flex items-center gap-2">
                          <span>{isBn ? row.market.nameBn : row.market.nameEn}</span>
                          {isBest && (
                            <span className="rounded bg-[#059669] px-1.5 py-0.5 text-[10px] font-bold text-white">
                              {isBn ? 'সেরা' : 'BEST'}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="tabular-nums px-3 py-2.5 text-right text-[#475569] dark:text-slate-300">
                        ৳{row.wholesalePrice}
                      </td>
                      <td className="tabular-nums px-3 py-2.5 text-right text-[#475569] dark:text-slate-300">
                        ৳{row.grossRevenue.toLocaleString()}
                      </td>
                      <td className="tabular-nums px-3 py-2.5 text-right text-[#D97706] dark:text-amber-400">
                        -৳{row.totalTransportCost.toLocaleString()} (৳{row.effectiveTransportPerKg}/kg)
                      </td>
                      <td
                        className={`tabular-nums px-3 py-2.5 text-right font-bold ${
                          isBest
                            ? 'text-[#059669] dark:text-emerald-400'
                            : 'text-[#0F172A] dark:text-[#F8FAFC]'
                        }`}
                      >
                        ৳{row.netProfit.toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* 7-Day Price Forecast Card */}
        <section className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827] lg:col-span-4">
          <div>
            <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              {isBn ? '৭ দিনের মূল্য প্রবণতা ও পূর্বাভাস' : '7-Day Price Forecast'}
            </h2>
            <p className="mt-0.5 text-xs text-[#475569] dark:text-slate-400">
              {isBn
                ? '৭ দিনের চলমান গড়ের ওপর ভিত্তি করে আগামী ৩ দিনের পূর্বাভাস'
                : '3-day outlook via 7-day moving average & momentum'}
            </p>

            <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 dark:border-slate-800 dark:bg-slate-900">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wide text-[#475569] dark:text-slate-400">
                  {isBn ? 'প্রবণতা' : '3-Day Outlook'}
                </div>
                <div className="mt-1 flex items-center gap-1.5 text-lg font-bold">
                  {forecast.direction === 'rising' && (
                    <>
                      <TrendingUp className="h-5 w-5 text-[#059669]" />
                      <span className="text-[#059669] dark:text-emerald-400">
                        {isBn ? 'ঊর্ধ্বমুখী (Rising)' : 'Rising'}
                      </span>
                    </>
                  )}
                  {forecast.direction === 'falling' && (
                    <>
                      <TrendingDown className="h-5 w-5 text-[#DC2626]" />
                      <span className="text-[#DC2626] dark:text-red-400">
                        {isBn ? 'নিম্নমুখী (Falling)' : 'Falling'}
                      </span>
                    </>
                  )}
                  {forecast.direction === 'stable' && (
                    <>
                      <Minus className="h-5 w-5 text-[#D97706]" />
                      <span className="text-[#D97706] dark:text-amber-400">
                        {isBn ? 'স্থিতিশীল (Stable)' : 'Stable'}
                      </span>
                    </>
                  )}
                </div>
              </div>
              <div className="text-right">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-[#475569] dark:text-slate-400">
                  {isBn ? 'আত্মবিশ্বাস' : 'Confidence'}
                </div>
                <div className="tabular-nums mt-1 text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  {forecast.confidence}%
                </div>
              </div>
            </div>

            <div className="mt-4 h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={forecast.series} margin={{ top: 5, right: 5, left: -24, bottom: 0 }}>
                  <defs>
                    <linearGradient id="farmerForecastFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#059669" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 10, fill: isDark ? '#94A3B8' : '#475569' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: isDark ? '#94A3B8' : '#475569' }}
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
                    formatter={(value) => [`৳${value ?? 0}/kg`, isBn ? 'পাইকারি গড়' : 'Avg Wholesale']}
                  />
                  <Area
                    type="monotone"
                    dataKey="price"
                    stroke="#059669"
                    strokeWidth={2}
                    fill="url(#farmerForecastFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-4 rounded-lg border border-slate-200 bg-[#F8FAFC] p-3 text-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              <span>{isBn ? 'প্রত্যাশিত ৩-দিনের গড় দর:' : 'Projected 3-Day Target:'}</span>
              <span className="tabular-nums text-[#059669] dark:text-emerald-400">
                ৳{forecast.projectedPrice}/{selectedCommodity?.unit ?? 'kg'}
              </span>
            </div>
            <p className="mt-1 text-[#475569] dark:text-slate-400">
              {forecast.direction === 'rising'
                ? isBn
                  ? 'পরামর্শ: দাম বাড়ছে—সম্ভব হলে ২–৩ দিন অপেক্ষা করে বিক্রি করুন।'
                  : 'Signal: Hold 2–3 days if storage permits to capture upward momentum.'
                : forecast.direction === 'falling'
                  ? isBn
                    ? 'পরামর্শ: দাম কমার প্রবণতা—আজই সেরা বাজারে বিক্রি করা উত্তম।'
                    : 'Signal: Sell now at the top-ranked hub before further dip.'
                  : isBn
                    ? 'পরামর্শ: বাজার স্থিতিশীল—নিয়মিত সরবরাহ চালিয়ে যান।'
                    : 'Signal: Market is steady—dispatch to the highest net-profit market.'}
            </p>
          </div>
        </section>
      </div>

      {/* Live Wholesale Comparison Table */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              {isBn
                ? `লাইভ পাইকারি দর তুলনা — ${selectedCommodity?.nameBn}`
                : `Live Wholesale Comparison — ${selectedCommodity?.nameEn}`}
            </h2>
            <p className="text-xs text-[#475569] dark:text-slate-400">
              {isBn
                ? '৬টি বাজারের আজকের পাইকারি দর, খুচরা ব্যবধান এবং সর্বশেষ আপডেট'
                : 'Today’s wholesale rate across all 6 markets, retail markup %, and freshness'}
            </p>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-[#475569] dark:bg-slate-900 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3">{isBn ? 'বাজার' : 'Market'}</th>
                <th className="px-4 py-3 text-right">{isBn ? 'পাইকারি (৳)' : 'Wholesale (৳)'}</th>
                <th className="px-4 py-3 text-right">{isBn ? 'খুচরা (৳)' : 'Retail (৳)'}</th>
                <th className="px-4 py-3 text-right">{isBn ? 'ব্যবধান %' : 'Gap %'}</th>
                <th className="px-4 py-3 text-right">{isBn ? 'পরিবহন/কেজি' : 'Transport/kg'}</th>
                <th className="px-4 py-3">{isBn ? 'সর্বশেষ আপডেট' : 'Freshness'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {comparisonRows.map(({ rec, market, gapPct }) => {
                if (!market) return null;
                return (
                  <tr key={rec.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                      <div>{isBn ? market.nameBn : market.nameEn}</div>
                      <div className="text-xs text-[#475569] dark:text-slate-400">
                        {isBn ? market.districtBn : market.districtEn}
                      </div>
                    </td>
                    <td className="tabular-nums px-4 py-3 text-right font-bold text-[#059669] dark:text-emerald-400">
                      ৳{rec.wholesalePrice}
                    </td>
                    <td className="tabular-nums px-4 py-3 text-right text-[#0F172A] dark:text-[#F8FAFC]">
                      ৳{rec.retailPrice}
                    </td>
                    <td className="tabular-nums px-4 py-3 text-right font-semibold text-[#D97706] dark:text-amber-400">
                      {gapPct}%
                    </td>
                    <td className="tabular-nums px-4 py-3 text-right text-[#475569] dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Truck className="h-3.5 w-3.5" />৳{rec.transportCostPerKg.toFixed(1)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#475569] dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {rec.recordedDate}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
