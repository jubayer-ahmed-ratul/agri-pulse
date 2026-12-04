import React, { useMemo, useState } from 'react';
import Papa from 'papaparse';
import {
  ArrowLeft,
  Download,
  Globe,
  Moon,
  Search,
  Sprout,
  Sun,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface PublicDirectoryProps {
  onBack: () => void;
  onOpenSignIn: () => void;
}

export const PublicDirectory: React.FC<PublicDirectoryProps> = ({ onBack, onOpenSignIn }) => {
  const {
    language,
    toggleLanguage,
    theme,
    toggleTheme,
    markets,
    commodities,
    priceRecords,
    latestRecords,
    dataSource,
  } = useApp();

  const [selectedMarket, setSelectedMarket] = useState<string>('all');
  const [selectedCommodity, setSelectedCommodity] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const isBn = language === 'bn';

  const marketMap = useMemo(() => new Map(markets.map((m) => [m.id, m])), [markets]);
  const commodityMap = useMemo(() => new Map(commodities.map((c) => [c.id, c])), [commodities]);

  const { prevDayMap, cheapestRetailByCommodity } = useMemo(() => {
    const dates = Array.from(new Set(priceRecords.map((r) => r.recordedDate))).sort();
    const prevDate = dates.length >= 2 ? dates[dates.length - 2] : null;
    const prevMap = new Map<string, number>();

    if (prevDate) {
      priceRecords
        .filter((r) => r.recordedDate === prevDate)
        .forEach((r) => prevMap.set(`${r.marketId}_${r.commodityId}`, r.retailPrice));
    }

    const cheapestMap = new Map<string, number>();
    latestRecords.forEach((r) => {
      const curMin = cheapestMap.get(r.commodityId);
      if (curMin === undefined || r.retailPrice < curMin) {
        cheapestMap.set(r.commodityId, r.retailPrice);
      }
    });

    return { prevDayMap: prevMap, cheapestRetailByCommodity: cheapestMap };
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
        const isCheapest = cheapestRetailByCommodity.get(rec.commodityId) === rec.retailPrice;

        return { rec, market, commodity, change24hPct, gapPct, isCheapest };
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
    a.download = `agripulse_live_markets_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] dark:bg-[#0B1120] dark:text-[#F8FAFC]">
      {/* Floating Rounded Navbar */}
      <header className="sticky top-4 z-40 mx-auto mt-4 w-11/12 max-w-11/12 px-2">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-full border border-slate-200/80 bg-white/85 px-5 py-2.5 shadow-lg backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/85 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#475569] transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{isBn ? 'হোমে ফিরুন' : 'Back to Home'}</span>
            </button>

            <div className="hidden items-center gap-2 sm:flex">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#059669] text-white">
                <Sprout className="h-4 w-4" />
              </span>
              <span className="text-base font-bold tracking-tight">AgriPulse</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleLanguage}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800"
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
              {isBn ? 'সাইন ইন' : 'Sign In'}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-11/12 max-w-11/12 space-y-6 px-2 py-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {isBn ? 'পাবলিক লাইভ বাজার ডিরেক্টরি' : 'Public Live Market Directory'}
            </h1>
            <p className="mt-1 text-sm text-[#475569] dark:text-slate-400">
              {isBn
                ? `${filteredRows.length}টি লাইভ বাজার রেকর্ড · সোর্স: ${dataSource === 'supabase' ? 'Supabase Synced' : 'Live Market Feed'}`
                : `${filteredRows.length} live market records · Source: ${dataSource === 'supabase' ? 'Supabase Synced' : 'Live Market Feed'}`}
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

        {/* Filters */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isBn ? 'পণ্য বা বাজার খুঁজুন...' : 'Search commodity or market...'}
                className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] py-2 pl-9 pr-3 text-sm text-[#0F172A] focus:border-[#059669] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
              />
            </div>

            <select
              value={selectedMarket}
              onChange={(e) => setSelectedMarket(e.target.value)}
              aria-label="Filter by market"
              className="rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] focus:border-[#059669] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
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
              className="rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] focus:border-[#059669] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
            >
              <option value="all">{isBn ? 'সব পণ্য' : 'All Commodities'}</option>
              {commodities.map((c) => (
                <option key={c.id} value={c.id}>
                  {isBn ? c.nameBn : c.nameEn}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-[#475569] dark:bg-slate-900 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3">{isBn ? 'পণ্য' : 'Commodity'}</th>
                  <th className="px-4 py-3">{isBn ? 'বাজার' : 'Market'}</th>
                  <th className="px-4 py-3 text-right">{isBn ? 'পাইকারি (৳)' : 'Wholesale (৳)'}</th>
                  <th className="px-4 py-3 text-right">{isBn ? 'খুচরা (৳)' : 'Retail (৳)'}</th>
                  <th className="px-4 py-3 text-right">{isBn ? '২৪ ঘণ্টা পরিবর্তন' : '24h Change'}</th>
                  <th className="px-4 py-3 text-right">{isBn ? 'ব্যবধান %' : 'Gap %'}</th>
                  <th className="px-4 py-3">{isBn ? 'সেরা মূল্য' : 'Badge'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {filteredRows.map(({ rec, market, commodity, change24hPct, gapPct, isCheapest }) => {
                  if (!market || !commodity) return null;
                  return (
                    <tr key={rec.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-3 font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                        <div>{isBn ? commodity.nameBn : commodity.nameEn}</div>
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
                      <td className="tabular-nums px-4 py-3 text-right font-semibold text-[#059669] dark:text-emerald-400">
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
                      <td className="px-4 py-3">
                        {isCheapest ? (
                          <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-400">
                            {isBn ? 'সর্বনিম্ন' : 'Cheapest'}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {filteredRows.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-8 text-center text-sm text-[#475569] dark:text-slate-400"
                    >
                      {isBn ? 'কোনো বাজার রেকর্ড পাওয়া যায়নি।' : 'No matching market records found.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
};
