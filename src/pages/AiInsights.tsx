import React, { useMemo } from 'react';
import { AlertTriangle, ShieldAlert } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { DashboardSkeleton } from '../components/LoadingSkeleton';
import { EmptyState } from '../components/EmptyState';

export const AiInsights: React.FC = () => {
  const { language, theme, markets, commodities, priceRecords, latestRecords, isLoadingData } =
    useApp();
  const isBn = language === 'bn';
  const isDark = theme === 'dark';

  const marketMap = useMemo(() => new Map(markets.map((m) => [m.id, m])), [markets]);
  const commodityMap = useMemo(() => new Map(commodities.map((c) => [c.id, c])), [commodities]);

  // 1. Scan prices for Wholesale-to-Retail Gap % & Statistical Anomalies (>25% above 14-day avg)
  const analysis = useMemo(() => {
    const baselineSums = new Map<string, { sum: number; count: number }>();

    priceRecords.forEach((r) => {
      const key = `${r.marketId}_${r.commodityId}`;
      const cur = baselineSums.get(key) ?? { sum: 0, count: 0 };
      cur.sum += r.retailPrice;
      cur.count += 1;
      baselineSums.set(key, cur);
    });

    const evaluated = latestRecords.map((rec) => {
      const market = marketMap.get(rec.marketId);
      const commodity = commodityMap.get(rec.commodityId);
      const gapTaka = rec.retailPrice - rec.wholesalePrice;
      const gapPct =
        rec.wholesalePrice > 0 ? Math.round((gapTaka / rec.wholesalePrice) * 100) : 0;

      const key = `${rec.marketId}_${rec.commodityId}`;
      const stats = baselineSums.get(key);
      const avg14 = stats && stats.count > 0 ? stats.sum / stats.count : rec.retailPrice;
      const spikePct = avg14 > 0 ? Math.round(((rec.retailPrice - avg14) / avg14) * 100) : 0;
      const isDistortion = Boolean(rec.isAnomaly || spikePct > 25);

      return {
        rec,
        market,
        commodity,
        gapTaka,
        gapPct,
        avg14: Math.round(avg14),
        spikePct,
        isDistortion,
      };
    });

    const top3Gaps = [...evaluated]
      .sort((a, b) => b.gapPct - a.gapPct)
      .slice(0, 3)
      .map((item) => ({
        name: `${isBn ? item.commodity?.nameBn : item.commodity?.nameEn} (${
          isBn ? item.market?.nameBn : item.market?.nameEn
        })`,
        gapPct: item.gapPct,
        isDistortion: item.isDistortion,
      }));

    const anomalies = evaluated
      .filter((item) => item.isDistortion)
      .sort((a, b) => b.spikePct - a.spikePct);

    return { top3Gaps, anomalies };
  }, [priceRecords, latestRecords, marketMap, commodityMap, isBn]);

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
      {/* Page Header — clean, statistical focus */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
          {isBn ? 'মূল্য অসঙ্গতি ও স্পাইক মনিটর' : 'Price Anomalies & Spike Monitor'}
        </h1>
        <p className="mt-1 text-sm text-[#475569] dark:text-slate-400">
          {isBn
            ? 'পাইকারি-খুচরা মূল্য ব্যবধান এবং ১৪-দিনের গড়ের তুলনায় অস্বাভাবিক মূল্যবৃদ্ধি (>২৫%) শনাক্তকরণ।'
            : 'Statistical anomaly detection, wholesale-to-retail markup gaps, and >25% price spike alerts.'}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Column: Gap Bar Chart */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827] lg:col-span-5">
            <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              {isBn
                ? 'শীর্ষ ৩ পাইকারি-খুচরা মূল্য ব্যবধান (%)'
                : 'Top 3 Wholesale-to-Retail Price Gaps (%)'}
            </h2>
            <p className="mt-0.5 text-xs text-[#475569] dark:text-slate-400">
              {isBn
                ? 'আজকের বাজারে মধ্যস্বত্বভোগী মার্জিনের সর্বোচ্চ হার'
                : 'Highest middleman markup percentages detected across markets today'}
            </p>

            <div className="mt-4 h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={analysis.top3Gaps}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 10, bottom: 4 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    horizontal={false}
                    stroke={isDark ? '#1E293B' : '#E2E8F0'}
                  />
                  <XAxis
                    type="number"
                    unit="%"
                    tick={{ fontSize: 11, fill: isDark ? '#94A3B8' : '#475569' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={145}
                    tick={{ fontSize: 11, fill: isDark ? '#E2E8F0' : '#0F172A' }}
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
                    formatter={(value) => [`${value ?? 0}%`, isBn ? 'ব্যবধান' : 'Markup Gap']}
                  />
                  <Bar dataKey="gapPct" radius={[0, 6, 6, 0]} barSize={24}>
                    {analysis.top3Gaps.map((entry, idx) => (
                      <Cell
                        key={`cell-${idx}`}
                        fill={entry.isDistortion ? '#DC2626' : idx === 0 ? '#D97706' : '#059669'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Statistical Anomaly Detector */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827] lg:col-span-7">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-[#DC2626]" />
                <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  {isBn ? 'মূল্য অসঙ্গতি ও বিকৃতি শনাক্তকারী' : 'Price Anomaly & Distortion Detector'}
                </h2>
              </div>
              <span className="tabular-nums rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-bold text-[#DC2626] dark:bg-red-950/60 dark:text-red-400">
                {analysis.anomalies.length} {isBn ? 'টি সতর্কতা' : 'Flagged'}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#475569] dark:text-slate-400">
              {isBn
                ? '১৪-দিনের গড় মূল্যের চেয়ে ২৫%-এর বেশি উল্লম্ফন লাল রঙে চিহ্নিত'
                : 'Flags retail spikes >25% above the 14-day rolling baseline'}
            </p>

            <div className="mt-4 space-y-3">
              {analysis.anomalies.map(({ rec, market, commodity, avg14, spikePct, gapPct }) => {
                if (!market || !commodity) return null;
                return (
                  <div
                    key={rec.id}
                    className="rounded-xl border border-red-200 bg-red-50/60 p-3.5 dark:border-red-900/60 dark:bg-red-950/25"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="h-4 w-4 text-[#DC2626]" />
                          <span className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                            {isBn ? commodity.nameBn : commodity.nameEn} —{' '}
                            {isBn ? market.nameBn : market.nameEn}
                          </span>
                        </div>
                        <div className="tabular-nums mt-1 text-xs text-[#475569] dark:text-slate-300">
                          {isBn
                            ? `১৪-দিনের গড়: ৳${avg14} → আজ: ৳${rec.retailPrice} (পাইকারি ৳${rec.wholesalePrice})`
                            : `14-day Avg: ৳${avg14} → Today: ৳${rec.retailPrice} (Wholesale ৳${rec.wholesalePrice})`}
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="tabular-nums inline-block rounded-md bg-[#DC2626] px-2 py-0.5 text-xs font-bold text-white">
                          +{spikePct}% {isBn ? 'স্পাইক' : 'Spike'}
                        </span>
                        <div className="tabular-nums mt-1 text-[11px] font-semibold text-[#DC2626] dark:text-red-400">
                          {gapPct}% {isBn ? 'ব্যবধান' : 'Gap'}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {analysis.anomalies.length === 0 && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-4 text-center text-xs font-medium text-[#059669] dark:border-emerald-900/50 dark:bg-emerald-950/20 dark:text-emerald-400">
                  {isBn
                    ? 'আজ কোনো অস্বাভাবিক মূল্য বিকৃতি শনাক্ত হয়নি।'
                    : 'No abnormal price distortions detected today.'}
                </div>
              )}
            </div>
          </section>
      </div>
    </div>
  );
};
