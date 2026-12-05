import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Calculator,
  MapPin,
  Minus,
  Pencil,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { ADJACENT_DIVISIONS, BD_DISTRICTS, BD_DIVISIONS, BdDivision } from '../data/bdLocations';
import { DashboardSkeleton } from '../components/LoadingSkeleton';
import { EmptyState } from '../components/EmptyState';

const FARMER_DISTRICT_STORAGE_KEY = 'agripulse_farmer_district_v1';

export const FarmerTools: React.FC = () => {
  const { language, theme, markets, commodities, priceRecords, latestRecords, isLoadingData } =
    useApp();

  const [selectedCommodityId, setSelectedCommodityId] = useState<string>(
    commodities[0]?.id ?? 'potato'
  );
  const [homeDistrict, setHomeDistrict] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(FARMER_DISTRICT_STORAGE_KEY);
      if (saved && BD_DISTRICTS.some((d) => d.nameEn === saved)) return saved;
    } catch {
      // Ignore storage error
    }
    return 'Dinajpur';
  });
  const [marketScope, setMarketScope] = useState<'nearby' | 'all'>('nearby');
  const [quantityValue, setQuantityValue] = useState<number>(500);
  const [quantityUnit, setQuantityUnit] = useState<'kg' | 'maund'>('kg');
  const [handlingCost, setHandlingCost] = useState<string>('0');
  const [marketTransportCosts, setMarketTransportCosts] = useState<Record<string, string>>({});

  useEffect(() => {
    try {
      localStorage.setItem(FARMER_DISTRICT_STORAGE_KEY, homeDistrict);
    } catch {
      // Ignore quota errors
    }
  }, [homeDistrict]);

  const isBn = language === 'bn';
  const isDark = theme === 'dark';

  const marketMap = useMemo(() => new Map(markets.map((m) => [m.id, m])), [markets]);
  const selectedCommodity = useMemo(
    () => commodities.find((c) => c.id === selectedCommodityId) ?? commodities[0],
    [commodities, selectedCommodityId]
  );

  const selectedDistrictObj = useMemo(
    () => BD_DISTRICTS.find((d) => d.nameEn === homeDistrict) ?? BD_DISTRICTS[0],
    [homeDistrict]
  );

  const effectiveKg = useMemo(() => {
    const raw = Math.max(0, Number.isFinite(quantityValue) ? quantityValue : 0);
    return quantityUnit === 'maund' ? raw * 40 : raw;
  }, [quantityValue, quantityUnit]);

  const handleMarketTransportChange = (marketId: string, val: string) => {
    setMarketTransportCosts((prev) => ({ ...prev, [marketId]: val }));
  };

  // Real-Time Profitability Analysis & 64-District Dynamic Proximity Filtering
  const { profitRankings, isShowingRegionalFallback } = useMemo(() => {
    const parsedHandling = Number(handlingCost);
    const extraHandling =
      Number.isFinite(parsedHandling) && parsedHandling > 0 ? Math.round(parsedHandling) : 0;

    const homeDiv = selectedDistrictObj.division;
    const nearbyDivs = ADJACENT_DIVISIONS[homeDiv] ?? [homeDiv];

    const allRows = latestRecords
      .filter((r) => r.commodityId === selectedCommodityId)
      .map((rec) => {
        const market = marketMap.get(rec.marketId);
        if (!market) return null;

        const rawTransport = Number(marketTransportCosts[market.id] ?? 0);
        const transportCost =
          Number.isFinite(rawTransport) && rawTransport > 0 ? Math.round(rawTransport) : 0;

        const grossRevenue = Math.round(rec.wholesalePrice * effectiveKg);
        const totalDeductions = transportCost + extraHandling;
        const netProfit = grossRevenue - totalDeductions;
        const profitMarginPct =
          grossRevenue > 0 ? Math.round((netProfit / grossRevenue) * 1000) / 10 : 0;
        const netPerKg =
          effectiveKg > 0 ? Math.round((netProfit / effectiveKg) * 10) / 10 : 0;

        const isHomeDistrict =
          market.districtEn.trim().toLowerCase() === selectedDistrictObj.nameEn.toLowerCase();
        const isSameOrNearbyRegion = nearbyDivs.includes(market.division as BdDivision);

        const proximity: 'district' | 'region' | 'distant' = isHomeDistrict
          ? 'district'
          : isSameOrNearbyRegion
            ? 'region'
            : 'distant';

        return {
          market,
          shortName: isBn ? market.nameBn.split(' ')[0] : market.nameEn.split(' ')[0],
          wholesalePrice: rec.wholesalePrice,
          transportCost,
          extraHandling,
          totalCost: totalDeductions,
          grossRevenue,
          netProfit,
          profitMarginPct,
          netPerKg,
          proximity,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);

    if (marketScope === 'all') {
      return {
        profitRankings: allRows.sort((a, b) => b.netProfit - a.netProfit),
        isShowingRegionalFallback: false,
      };
    }

    const districtMatches = allRows.filter((r) => r.proximity === 'district');
    const regionalMatches = allRows.filter((r) => r.proximity !== 'distant');
    const finalRows = regionalMatches.length > 0 ? regionalMatches : allRows;

    return {
      profitRankings: finalRows.sort((a, b) => b.netProfit - a.netProfit),
      isShowingRegionalFallback: districtMatches.length === 0 && regionalMatches.length > 0,
    };
  }, [
    latestRecords,
    selectedCommodityId,
    effectiveKg,
    handlingCost,
    marketTransportCosts,
    marketMap,
    selectedDistrictObj,
    marketScope,
    isBn,
  ]);

  // 7-Day Price Forecast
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
    const confidence =
      series.length >= 2
        ? Math.min(94, Math.max(72, Math.round(78 + Math.abs(roundedMomentum) * 2.5)))
        : 0;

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
  const worstMarket = profitRankings[profitRankings.length - 1];
  const extraAdvantage =
    bestMarket && worstMarket ? Math.max(0, bestMarket.netProfit - worstMarket.netProfit) : 0;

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
      {/* Page Header + 64-District & Crop Selectors */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
            {isBn ? 'ফসলের লাভ ও গাড়িভাড়া হিসাব' : 'Farmer Net Profit & Transport Calculator'}
          </h1>
          <p className="mt-1 text-sm text-[#475569] dark:text-slate-400">
            {isBn
              ? 'আপনার নিজ জেলা, ফসলের পরিমাণ ও গাড়িভাড়া বসান—খরচ বাদে কোথায় বিক্রি করলে হাতে সবচেয়ে বেশি টাকা থাকবে তা দেখুন।'
              : 'Select any of Bangladesh’s 64 districts, enter your harvest quantity and actual transport costs, and compare net profit.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label
              htmlFor="farmer-district"
              className="block text-[11px] font-semibold text-[#475569] dark:text-slate-400"
            >
              {isBn ? 'আপনার নিজ জেলা নির্বাচন করুন' : 'Select Your Home District'}
            </label>
            <select
              id="farmer-district"
              value={homeDistrict}
              onChange={(e) => setHomeDistrict(e.target.value)}
              className="mt-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-[#0F172A] shadow-sm focus:border-[#059669] focus:outline-none dark:border-slate-700 dark:bg-[#111827] dark:text-[#F8FAFC]"
            >
              {BD_DIVISIONS.map((div) => (
                <optgroup key={div.id} label={isBn ? div.nameBn : div.nameEn}>
                  {BD_DISTRICTS.filter((d) => d.division === div.id).map((dist) => (
                    <option key={dist.nameEn} value={dist.nameEn}>
                      {isBn ? dist.nameBn : dist.nameEn}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="farmer-commodity"
              className="block text-[11px] font-semibold text-[#475569] dark:text-slate-400"
            >
              {isBn ? 'ফসল নির্বাচন' : 'Select Crop'}
            </label>
            <select
              id="farmer-commodity"
              value={selectedCommodityId}
              onChange={(e) => setSelectedCommodityId(e.target.value)}
              className="mt-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-[#0F172A] shadow-sm focus:border-[#059669] focus:outline-none dark:border-slate-700 dark:bg-[#111827] dark:text-[#F8FAFC]"
            >
              {commodities.map((c) => (
                <option key={c.id} value={c.id}>
                  {isBn ? c.nameBn : c.nameEn}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Simulation Inputs + Scope Toggle + #1 Market Highlight + Table */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827] lg:col-span-8">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-400">
              <Calculator className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                {isBn ? '১. আপনার ফসল ও খরচের তথ্য দিন' : '1. Harvest, Handling & Transport Inputs'}
              </h2>
              <p className="text-xs text-[#475569] dark:text-slate-400">
                {isBn
                  ? `নিচের ঘরগুলোতে আপনার তথ্য লিখুন, অথবা নিচের টেবিলে প্রতিটি বাজারের গাড়িভাড়া আলাদাভাবে বসান। (মোট: ${effectiveKg.toLocaleString()} কেজি)`
                  : `Total volume: ${effectiveKg.toLocaleString()} kg · Enter each market's transport cost directly in the table below`}
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-[#475569] dark:text-slate-400">
                {isBn ? 'ফসলের পরিমাণ' : 'Quantity'}
              </label>
              <input
                type="number"
                min={1}
                max={100000}
                value={quantityValue}
                onChange={(e) => setQuantityValue(Math.max(0, Number(e.target.value)))}
                className="tabular-nums mt-1 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm font-semibold text-[#0F172A] focus:border-[#059669] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#475569] dark:text-slate-400">
                {isBn ? 'একক' : 'Unit'}
              </label>
              <select
                value={quantityUnit}
                onChange={(e) => setQuantityUnit(e.target.value as 'kg' | 'maund')}
                aria-label="Quantity unit"
                className="mt-1 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm font-semibold text-[#0F172A] focus:border-[#059669] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
              >
                <option value="kg">{isBn ? 'কেজি' : 'Kilograms (kg)'}</option>
                <option value="maund">{isBn ? 'মণ (৪০ কেজি)' : 'Maund (40 kg)'}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#475569] dark:text-slate-400">
                {isBn ? 'বস্তা ও লেবার খরচ (৳)' : 'Handling / Labor (৳)'}
              </label>
              <input
                type="number"
                min={0}
                value={handlingCost}
                onChange={(e) => setHandlingCost(e.target.value)}
                placeholder="0"
                className="tabular-nums mt-1 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm font-semibold text-[#0F172A] focus:border-[#059669] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
              />
              {isBn && (
                <span className="mt-0.5 block text-[10px] text-[#475569] dark:text-slate-400">
                  যদি থাকে, না থাকলে ০ রাখুন
                </span>
              )}
            </div>
          </div>

          {bestMarket && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/30">
              <div className="flex items-center gap-3">
                <Award className="h-6 w-6 text-[#059669] dark:text-emerald-400" />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wide text-[#059669] dark:text-emerald-400">
                      {isBn ? 'সবচেয়ে বেশি লাভ' : '#1 Best Market to Sell'}
                    </span>
                    {extraAdvantage > 0 && (
                      <span className="tabular-nums rounded-full bg-[#059669] px-2.5 py-0.5 text-[10px] font-bold text-white">
                        {isBn
                          ? `অন্য বাজারের চেয়ে +৳${extraAdvantage.toLocaleString()} বেশি লাভ`
                          : `+৳${extraAdvantage.toLocaleString()} vs lowest net`}
                      </span>
                    )}
                  </div>
                  <div className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    {isBn ? bestMarket.market.nameBn : bestMarket.market.nameEn} (৳
                    {bestMarket.wholesalePrice}/{selectedCommodity?.unit ?? 'kg'} ·{' '}
                    {bestMarket.profitMarginPct}% {isBn ? 'লাভের হার' : 'margin'})
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-[#475569] dark:text-slate-400">
                  {isBn ? 'খরচ বাদে হাতে থাকবে' : 'Net Take-Home Profit'}
                </div>
                <div className="tabular-nums text-xl font-bold text-[#059669] dark:text-emerald-400">
                  ৳{bestMarket.netProfit.toLocaleString()}
                </div>
                <div className="tabular-nums text-[11px] text-[#475569] dark:text-slate-400">
                  {isBn
                    ? `প্রতি কেজিতে লাভ ৳${bestMarket.netPerKg}`
                    : `৳${bestMarket.netPerKg}/kg net`}
                </div>
              </div>
            </div>
          )}

          {/* Smart 2-Pill Scope Toggle */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-full border border-slate-200 bg-[#F8FAFC] p-1 dark:border-slate-800 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setMarketScope('nearby')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  marketScope === 'nearby'
                    ? 'bg-[#059669] text-white shadow-sm'
                    : 'text-[#475569] hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-[#F8FAFC]'
                }`}
              >
                <MapPin className="h-3.5 w-3.5" />
                <span>
                  {isBn ? 'নিজ এলাকার কাছাকাছি বাজার' : 'Nearby & Regional Markets'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setMarketScope('all')}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  marketScope === 'all'
                    ? 'bg-[#059669] text-white shadow-sm'
                    : 'text-[#475569] hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-[#F8FAFC]'
                }`}
              >
                {isBn ? 'সারা দেশের সব বাজার' : 'All National Hubs'}
              </button>
            </div>

            {marketScope === 'nearby' && isShowingRegionalFallback && (
              <span className="text-xs font-medium text-[#059669] dark:text-emerald-400">
                {isBn
                  ? 'আপনার অঞ্চলের কাছাকাছি বাজারগুলো দেখানো হচ্ছে'
                  : 'Showing nearby regional markets for your division'}
              </span>
            )}
          </div>

          {/* Ranked Net Profit Table with 3-Tier Dynamic Proximity Badges */}
          <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-[#475569] dark:bg-slate-900 dark:text-slate-400">
                <tr>
                  <th className="px-3 py-2.5">{isBn ? 'বাজারের নাম' : 'Rank & Market'}</th>
                  <th className="px-3 py-2.5 text-right">
                    {isBn ? 'আজকের পাইকারি দর' : 'Wholesale'}
                  </th>
                  <th className="px-3 py-2.5 text-right">
                    {isBn ? 'মোট বিক্রয় মূল্য' : 'Gross Rev'}
                  </th>
                  <th className="px-3 py-2.5 text-right">
                    {isBn ? 'গাড়িভাড়া বসান (৳)' : 'Transport (৳)'}
                  </th>
                  <th className="px-3 py-2.5 text-right">
                    {isBn ? 'হাতে থাকবে (নিট লাভ)' : 'Net Profit'}
                  </th>
                  <th className="px-3 py-2.5 text-right">
                    {isBn ? 'কেজি প্রতি লাভ' : 'Margin · /kg'}
                  </th>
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
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="tabular-nums text-xs font-bold text-[#475569]">
                            #{idx + 1}
                          </span>
                          <span>{isBn ? row.market.nameBn : row.market.nameEn}</span>
                          {isBest && (
                            <span className="rounded bg-[#059669] px-1.5 py-0.5 text-[10px] font-bold text-white">
                              {isBn ? 'সেরা পছন্দ' : 'BEST'}
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[#475569] dark:text-slate-400">
                          <span>
                            {isBn ? row.market.districtBn : row.market.districtEn} ·{' '}
                            {row.market.division}
                          </span>
                          {row.proximity === 'district' && (
                            <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-[#059669] dark:bg-emerald-950/70 dark:text-emerald-400">
                              {isBn ? 'নিজ জেলা' : 'Home District'}
                            </span>
                          )}
                          {row.proximity === 'region' && (
                            <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-[#059669] dark:bg-emerald-950/50 dark:text-emerald-400">
                              {isBn ? 'নিজ অঞ্চল' : 'Same/Nearby Region'}
                            </span>
                          )}
                          {row.proximity === 'distant' && (
                            <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-[#D97706] dark:bg-amber-950/60 dark:text-amber-400">
                              {isBn ? 'দূরের মোকাম' : 'Distant Hub'}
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
                      <td className="px-3 py-2.5 text-right">
                        <div className="inline-flex items-center gap-1 rounded-md border border-amber-300/80 bg-[#F8FAFC] px-2 py-1 focus-within:border-[#059669] dark:border-amber-800/70 dark:bg-slate-900">
                          <Pencil className="h-3 w-3 shrink-0 text-[#D97706] dark:text-amber-400" />
                          <input
                            type="number"
                            min={0}
                            value={marketTransportCosts[row.market.id] ?? ''}
                            onChange={(e) =>
                              handleMarketTransportChange(row.market.id, e.target.value)
                            }
                            placeholder={isBn ? 'ভাড়া লিখুন' : '0'}
                            aria-label={`Transport cost for ${row.market.nameEn}`}
                            className="tabular-nums w-20 bg-transparent text-right text-xs font-semibold text-[#D97706] focus:outline-none dark:text-amber-400"
                          />
                        </div>
                      </td>
                      <td
                        className={`tabular-nums px-3 py-2.5 text-right font-bold ${
                          row.netProfit < 0
                            ? 'text-[#DC2626] dark:text-red-400'
                            : isBest
                              ? 'text-[#059669] dark:text-emerald-400'
                              : 'text-[#0F172A] dark:text-[#F8FAFC]'
                        }`}
                      >
                        ৳{row.netProfit.toLocaleString()}
                      </td>
                      <td className="tabular-nums px-3 py-2.5 text-right text-xs text-[#475569] dark:text-slate-400">
                        {row.profitMarginPct}% · ৳{row.netPerKg}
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
                        {isBn ? 'ঊর্ধ্বমুখী' : 'Rising'}
                      </span>
                    </>
                  )}
                  {forecast.direction === 'falling' && (
                    <>
                      <TrendingDown className="h-5 w-5 text-[#DC2626]" />
                      <span className="text-[#DC2626] dark:text-red-400">
                        {isBn ? 'নিম্নমুখী' : 'Falling'}
                      </span>
                    </>
                  )}
                  {forecast.direction === 'stable' && (
                    <>
                      <Minus className="h-5 w-5 text-[#D97706]" />
                      <span className="text-[#D97706] dark:text-amber-400">
                        {isBn ? 'স্থিতিশীল' : 'Stable'}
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

      {/* Gross Revenue vs Transport & Handling Cost vs Net Profit BarChart */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
        <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
          {isBn
            ? 'বাজারভিত্তিক মোট আয় বনাম পরিবহন ও লোডিং খরচ বনাম নিট লাভ (৳)'
            : 'Gross Revenue vs. Entered Costs vs. Net Profit by Market (৳)'}
        </h2>
        <p className="mt-0.5 text-xs text-[#475569] dark:text-slate-400">
          {isBn
            ? `${selectedCommodity?.nameBn} (${effectiveKg.toLocaleString()} কেজি)-এর জন্য রিয়েল-টাইম তুলনা`
            : `Real-time comparison for ${selectedCommodity?.nameEn} (${effectiveKg.toLocaleString()} kg)`}
        </p>

        <div className="mt-4 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={profitRankings} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke={isDark ? '#1E293B' : '#E2E8F0'}
              />
              <XAxis
                dataKey="shortName"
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
                formatter={(value, name) => [
                  `৳${Number(value ?? 0).toLocaleString()}`,
                  String(name),
                ]}
              />
              <Legend />
              <Bar
                dataKey="grossRevenue"
                name={isBn ? 'মোট আয়' : 'Gross Revenue'}
                fill="#94A3B8"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="totalCost"
                name={isBn ? 'পরিবহন ও লোডিং খরচ' : 'Transport & Handling'}
                fill="#D97706"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="netProfit"
                name={isBn ? 'নিট লাভ' : 'Net Profit'}
                fill="#059669"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
};
