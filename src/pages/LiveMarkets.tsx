import React, { useMemo, useState } from 'react';
import Papa from 'papaparse';
import {
  Clock,
  Download,
  Search,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DashboardSkeleton } from '../components/LoadingSkeleton';
import { EmptyState } from '../components/EmptyState';

export const LiveMarkets: React.FC = () => {
  const {
    language,
    markets,
    commodities,
    priceRecords,
    latestRecords,
    isLoadingData,
    searchQuery,
    setSearchQuery,
  } = useApp();

  const [selectedMarket, setSelectedMarket] = useState<string>('all');
  const [selectedCommodity, setSelectedCommodity] = useState<string>('all');
  const isBn = language === 'bn';

  const marketMap = useMemo(() => new Map(markets.map((m) => [m.id, m])), [markets]);
  const commodityMap = useMemo(() => new Map(commodities.map((c) => [c.id, c])), [commodities]);

  const { prevDayMap, cheapestRetailByCommodity, highestWholesaleByCommodity } = useMemo(() => {
    const dates = Array.from(new Set(priceRecords.map((r) => r.recordedDate))).sort();
    const prevDate = dates.length >= 2 ? dates[dates.length - 2] : null;
    const prevMap = new Map<string, number>();

    if (prevDate) {
      priceRecords
        .filter((r) => r.recordedDate === prevDate)
        .forEach((r) => prevMap.set(`${r.marketId}_${r.commodityId}`, r.retailPrice));
    }

    const cheapestMap = new Map<string, number>();
    const topWholesaleMap = new Map<string, number>();
    latestRecords.forEach((r) => {
      const curMin = cheapestMap.get(r.commodityId);
      if (curMin === undefined || r.retailPrice < curMin) {
        cheapestMap.set(r.commodityId, r.retailPrice);
      }
      const curMaxW = topWholesaleMap.get(r.commodityId);
      if (curMaxW === undefined || r.wholesalePrice > curMaxW) {
        topWholesaleMap.set(r.commodityId, r.wholesalePrice);
      }
    });

    return {
      prevDayMap: prevMap,
      cheapestRetailByCommodity: cheapestMap,
      highestWholesaleByCommodity: topWholesaleMap,
    };
  }, [priceRecords, latestRecords]);

  const cleanQuery = searchQuery.replace(/[<>]/g, '').trim().toLowerCase();

  const filteredRows = useMemo(() => {
    return latestRecords
      .filter((rec) => {
        if (selectedMarket !== 'all' && rec.marketId !== selectedMarket) return false;
        if (selectedCommodity !== 'all' && rec.commodityId !== selectedCommodity) return false;
        if (!cleanQuery) return true;
        const m = marketMap.get(rec.marketId);
        const c = commodityMap.get(rec.commodityId);
        const hay = [m?.nameEn, m?.nameBn, m?.districtEn, c?.nameEn, c?.nameBn]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return hay.includes(cleanQuery);
      })
      .map((rec) => {
        const market = marketMap.get(rec.marketId);
        const commodity = commodityMap.get(rec.commodityId);
        const prevRetail = prevDayMap.get(`${rec.marketId}_${rec.commodityId}`);
        const change24hPct =
          prevRetail && prevRetail > 0
            ? Math.round(((rec.retailPrice - prevRetail) / prevRetail) * 1000) / 10
            : 0;
        const gapPct =
          rec.wholesalePrice > 0
            ? Math.round(((rec.retailPrice - rec.wholesalePrice) / rec.wholesalePrice) * 100)
            : 0;
        const isCheapestRetail = cheapestRetailByCommodity.get(rec.commodityId) === rec.retailPrice;
        const isTopWholesale =
          highestWholesaleByCommodity.get(rec.commodityId) === rec.wholesalePrice;

        return {
          rec,
          market,
          commodity,
          change24hPct,
          gapPct,
          isCheapestRetail,
          isTopWholesale,
        };
      });
  }, [
    latestRecords,
    selectedMarket,
    selectedCommodity,
    cleanQuery,
    marketMap,
    commodityMap,
    prevDayMap,
    cheapestRetailByCommodity,
    highestWholesaleByCommodity,
  ]);

  const handleExportCsv = () => {
    const csvRows = filteredRows.map(({ rec, market, commodity, change24hPct, gapPct }) => ({
      commodity: commodity?.nameEn ?? rec.commodityId,
      market: market?.nameEn ?? rec.marketId,
      district: market?.districtEn ?? '',
      wholesale_price_bdt: rec.wholesalePrice,
      retail_price_bdt: rec.retailPrice,
      markup_gap_pct: gapPct,
      change_24h_pct: change24hPct,
      transport_per_kg_bdt: rec.transportCostPerKg,
      recorded_date: rec.recordedDate,
    }));

    const csv = Papa.unparse(csvRows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `agripulse_markets_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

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
            {isBn ? 'লাইভ বাজার মূল্য ডিরেক্টরি' : 'Live Market Price Directory'}
          </h1>
          <p className="mt-1 text-sm text-[#475569] dark:text-slate-400">
            {isBn
              ? `${filteredRows.length}টি লাইভ পাইকারি ও খুচরা রেকর্ড তুলনা এবং সিএসভি ডাউনলোড করুন।`
              : `Browse, filter, and compare ${filteredRows.length} live wholesale vs. retail rates across all markets.`}
          </p>
        </div>

        <button
          onClick={handleExportCsv}
          disabled={filteredRows.length === 0}
          className="inline-flex items-center gap-2 rounded-xl bg-[#059669] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#047857] disabled:opacity-50 sm:text-sm"
        >
          <Download className="h-4 w-4" />
          <span>{isBn ? 'সিএসভি ডাউনলোড' : 'Export CSV'}</span>
        </button>
      </div>

      {/* Filter & Search Bar + Table */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isBn ? 'পণ্য বা বাজার খুঁজুন...' : 'Search commodity or market...'}
              className="w-full rounded-lg border border-slate-200 bg-[#F8FAFC] py-2 pl-9 pr-3 text-sm text-[#0F172A] focus:border-[#059669] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
            />
          </div>

          <select
            value={selectedMarket}
            onChange={(e) => setSelectedMarket(e.target.value)}
            aria-label="Filter by market"
            className="rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] focus:border-[#059669] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
          >
            <option value="all">{isBn ? 'সব বাজার' : 'All Markets'}</option>
            {markets.map((m) => (
              <option key={m.id} value={m.id}>
                {isBn ? m.nameBn : m.nameEn}
              </option>
            ))}
          </select>

          <select
            value={selectedCommodity}
            onChange={(e) => setSelectedCommodity(e.target.value)}
            aria-label="Filter by commodity"
            className="rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] focus:border-[#059669] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
          >
            <option value="all">{isBn ? 'সব পণ্য' : 'All Commodities'}</option>
            {commodities.map((c) => (
              <option key={c.id} value={c.id}>
                {isBn ? c.nameBn : c.nameEn}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-5 overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-[#475569] dark:bg-slate-900 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3">{isBn ? 'পণ্য' : 'Commodity'}</th>
                <th className="px-4 py-3">{isBn ? 'বাজার' : 'Market'}</th>
                <th className="px-4 py-3 text-right">{isBn ? 'পাইকারি (৳)' : 'Wholesale (৳)'}</th>
                <th className="px-4 py-3 text-right">{isBn ? 'খুচরা (৳)' : 'Retail (৳)'}</th>
                <th className="px-4 py-3 text-right">{isBn ? '২৪ ঘণ্টা' : '24h Change'}</th>
                <th className="px-4 py-3 text-right">{isBn ? 'ব্যবধান %' : 'Gap %'}</th>
                <th className="px-4 py-3">{isBn ? 'হালনাগাদ' : 'Updated'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {filteredRows.map(
                ({
                  rec,
                  market,
                  commodity,
                  change24hPct,
                  gapPct,
                  isCheapestRetail,
                  isTopWholesale,
                }) => {
                  if (!market || !commodity) return null;
                  return (
                    <tr key={rec.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-3 font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                        <div className="flex items-center gap-2">
                          <span>{isBn ? commodity.nameBn : commodity.nameEn}</span>
                          {isTopWholesale && (
                            <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-400">
                              {isBn ? 'সেরা পাইকারি' : 'Top Wholesale'}
                            </span>
                          )}
                          {isCheapestRetail && (
                            <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-[#D97706] dark:bg-amber-950/60 dark:text-amber-400">
                              {isBn ? 'সর্বনিম্ন খুচরা' : 'Cheapest'}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] font-normal text-[#475569] dark:text-slate-400">
                          /{isBn ? commodity.unitBn : commodity.unit}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-[#475569] dark:text-slate-300">
                        <div>{isBn ? market.nameBn : market.nameEn}</div>
                        <div className="text-[11px] text-slate-400">
                          {isBn ? market.districtBn : market.districtEn}
                        </div>
                      </td>
                      <td className="tabular-nums px-4 py-3 text-right font-bold text-[#059669] dark:text-emerald-400">
                        ৳{rec.wholesalePrice}
                      </td>
                      <td className="tabular-nums px-4 py-3 text-right font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                        ৳{rec.retailPrice}
                      </td>
                      <td className="tabular-nums px-4 py-3 text-right">
                        <span
                          className={`inline-flex items-center gap-1 font-semibold ${
                            change24hPct > 0
                              ? 'text-[#DC2626] dark:text-red-400'
                              : change24hPct < 0
                                ? 'text-[#059669] dark:text-emerald-400'
                                : 'text-[#475569] dark:text-slate-400'
                          }`}
                        >
                          {change24hPct > 0 && <TrendingUp className="h-3.5 w-3.5" />}
                          {change24hPct < 0 && <TrendingDown className="h-3.5 w-3.5" />}
                          {change24hPct > 0 ? `+${change24hPct}%` : `${change24hPct}%`}
                        </span>
                      </td>
                      <td className="tabular-nums px-4 py-3 text-right font-semibold text-[#D97706] dark:text-amber-400">
                        {gapPct}%
                      </td>
                      <td className="px-4 py-3 text-xs text-[#475569] dark:text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {rec.recordedDate}
                        </span>
                      </td>
                    </tr>
                  );
                }
              )}
              {filteredRows.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-4">
                    <EmptyState
                      actionLabelEn="Reset Filters"
                      actionLabelBn="ফিল্টার রিসেট করুন"
                      onAction={() => {
                        setSelectedMarket('all');
                        setSelectedCommodity('all');
                        setSearchQuery('');
                      }}
                    />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
