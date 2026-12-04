import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Plus,
  Snowflake,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface LedgerEntry {
  id: string;
  type: 'sale' | 'expense';
  description: string;
  amount: number;
  date: string;
}

const LEDGER_STORAGE_KEY = 'agripulse_harvest_ledger';

export const HarvestLedger: React.FC = () => {
  const { language, markets, commodities, latestRecords } = useApp();
  const isBn = language === 'bn';

  // 1. Sell Now vs. Cold Storage Simulator State
  const [commodityId, setCommodityId] = useState<string>(commodities[0]?.id ?? 'potato');
  const [quantityKg, setQuantityKg] = useState<number>(1000);
  const [weeks, setWeeks] = useState<number>(4);
  const [weeklyFeePerKg, setWeeklyFeePerKg] = useState<number>(0.75);
  const [shrinkagePct, setShrinkagePct] = useState<number>(3);
  const [expectedAppreciationPct, setExpectedAppreciationPct] = useState<number>(18);

  const marketMap = useMemo(() => new Map(markets.map((m) => [m.id, m])), [markets]);

  const simulation = useMemo(() => {
    const recs = latestRecords.filter((r) => r.commodityId === commodityId);
    const bestRec = [...recs].sort((a, b) => b.wholesalePrice - a.wholesalePrice)[0];
    const bestMarket = bestRec ? marketMap.get(bestRec.marketId) : undefined;
    const basePrice = bestRec?.wholesalePrice ?? 0;

    const qty = Math.max(0, Number.isFinite(quantityKg) ? quantityKg : 0);
    const transportCost = (bestRec?.transportCostPerKg ?? 0) * qty;
    const sellNowNet = Math.round(basePrice * qty - transportCost);

    const remainingKg = qty * (1 - Math.max(0, shrinkagePct) / 100);
    const projectedPrice = basePrice * (1 + expectedAppreciationPct / 100);
    const storageCost = qty * Math.max(0, weeklyFeePerKg) * Math.max(0, weeks);
    const storedNet = Math.round(remainingKg * projectedPrice - storageCost - transportCost);

    const difference = storedNet - sellNowNet;

    return {
      bestMarket,
      basePrice,
      sellNowNet,
      storedNet,
      storageCost: Math.round(storageCost),
      difference,
      recommendStore: difference > 0,
    };
  }, [
    latestRecords,
    commodityId,
    marketMap,
    quantityKg,
    weeks,
    weeklyFeePerKg,
    shrinkagePct,
    expectedAppreciationPct,
  ]);

  // 2. Personal Harvest & Expense Ledger
  const [entries, setEntries] = useState<LedgerEntry[]>(() => {
    try {
      const raw = localStorage.getItem(LEDGER_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as LedgerEntry[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore invalid JSON
    }
    return [];
  });

  const [entryType, setEntryType] = useState<'sale' | 'expense'>('sale');
  const [description, setDescription] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [entryDate, setEntryDate] = useState<string>(new Date().toISOString().slice(0, 10));

  useEffect(() => {
    try {
      localStorage.setItem(LEDGER_STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // Ignore quota errors
    }
  }, [entries]);

  const handleAddEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanDesc = description.replace(/[<>]/g, '').trim();
    const numAmount = Number(amount);
    if (!cleanDesc || !Number.isFinite(numAmount) || numAmount <= 0) return;

    const newEntry: LedgerEntry = {
      id: `ledger-${Date.now()}`,
      type: entryType,
      description: cleanDesc,
      amount: Math.round(numAmount),
      date: entryDate,
    };
    setEntries((prev) => [newEntry, ...prev]);
    setDescription('');
    setAmount('');
  };

  const handleDeleteEntry = (id: string) => {
    setEntries((prev) => prev.filter((item) => item.id !== id));
  };

  const ledgerTotals = useMemo(() => {
    const revenue = entries
      .filter((e) => e.type === 'sale')
      .reduce((s, e) => s + e.amount, 0);
    const expenses = entries
      .filter((e) => e.type === 'expense')
      .reduce((s, e) => s + e.amount, 0);
    return { revenue, expenses, netProfit: revenue - expenses };
  }, [entries]);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
          {isBn ? 'কোল্ড স্টোরেজ সিমুলেটর ও ফসল খাতা' : 'Cold Storage Simulator & Harvest Ledger'}
        </h1>
        <p className="mt-1 text-sm text-[#475569] dark:text-slate-400">
          {isBn
            ? 'আজ বিক্রি বনাম কোল্ড স্টোরেজে সংরক্ষণের নিট লাভ তুলনা করুন এবং আপনার আয়-ব্যয় সংরক্ষণ করুন।'
            : 'Compare selling today vs. cold storage returns and maintain your personal farm revenue & expense ledger.'}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Sell Now vs Cold Storage Simulator */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827] lg:col-span-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-400">
              <Snowflake className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                {isBn ? 'আজ বিক্রি বনাম কোল্ড স্টোরেজ সিমুলেটর' : 'Sell Now vs. Cold Storage Simulator'}
              </h2>
              <p className="text-xs text-[#475569] dark:text-slate-400">
                {isBn
                  ? 'স্টোরেজ ফি ও ওজন হ্রাস বাদ দিয়ে লাভের তুলনা'
                  : 'Factors weekly storage fees and weight shrinkage against projected price gains'}
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#475569] dark:text-slate-400">
                {isBn ? 'পণ্য' : 'Commodity'}
              </label>
              <select
                value={commodityId}
                onChange={(e) => setCommodityId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
              >
                {commodities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {isBn ? c.nameBn : c.nameEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#475569] dark:text-slate-400">
                {isBn ? 'পরিমাণ (কেজি)' : 'Quantity (kg)'}
              </label>
              <input
                type="number"
                min={1}
                value={quantityKg}
                onChange={(e) => setQuantityKg(Number(e.target.value))}
                className="tabular-nums mt-1 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#475569] dark:text-slate-400">
                {isBn ? 'সংরক্ষণ সময় (সপ্তাহ)' : 'Storage Duration (Weeks)'}
              </label>
              <input
                type="number"
                min={1}
                max={24}
                value={weeks}
                onChange={(e) => setWeeks(Number(e.target.value))}
                className="tabular-nums mt-1 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#475569] dark:text-slate-400">
                {isBn ? 'সাপ্তাহিক ফি (৳/কেজি)' : 'Weekly Fee (৳/kg)'}
              </label>
              <input
                type="number"
                step={0.1}
                min={0}
                value={weeklyFeePerKg}
                onChange={(e) => setWeeklyFeePerKg(Number(e.target.value))}
                className="tabular-nums mt-1 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#475569] dark:text-slate-400">
                {isBn ? 'ওজন হ্রাস (%)' : 'Weight Shrinkage (%)'}
              </label>
              <input
                type="number"
                step={0.5}
                min={0}
                max={50}
                value={shrinkagePct}
                onChange={(e) => setShrinkagePct(Number(e.target.value))}
                className="tabular-nums mt-1 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#475569] dark:text-slate-400">
                {isBn ? 'প্রত্যাশিত দাম বৃদ্ধি (%)' : 'Expected Price Gain (%)'}
              </label>
              <input
                type="number"
                step={1}
                min={-30}
                max={100}
                value={expectedAppreciationPct}
                onChange={(e) => setExpectedAppreciationPct(Number(e.target.value))}
                className="tabular-nums mt-1 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
              />
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <div
              className={`rounded-xl border p-4 ${
                !simulation.recommendStore
                  ? 'border-[#059669] bg-emerald-50/60 dark:bg-emerald-950/30'
                  : 'border-slate-200 bg-[#F8FAFC] dark:border-slate-800 dark:bg-slate-900'
              }`}
            >
              <div className="text-xs font-semibold text-[#475569] dark:text-slate-400">
                {isBn ? 'আজ বিক্রি করলে নিট আয়' : 'Sell Today (Net)'}
              </div>
              <div className="tabular-nums mt-1 text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                ৳{simulation.sellNowNet.toLocaleString()}
              </div>
              <div className="mt-1 text-[11px] text-[#475569] dark:text-slate-400">
                {isBn ? simulation.bestMarket?.nameBn : simulation.bestMarket?.nameEn} · ৳
                {simulation.basePrice}/kg
              </div>
            </div>

            <div
              className={`rounded-xl border p-4 ${
                simulation.recommendStore
                  ? 'border-[#059669] bg-emerald-50/60 dark:bg-emerald-950/30'
                  : 'border-slate-200 bg-[#F8FAFC] dark:border-slate-800 dark:bg-slate-900'
              }`}
            >
              <div className="text-xs font-semibold text-[#475569] dark:text-slate-400">
                {isBn ? `${weeks} সপ্তাহ পর নিট আয়` : `Store ${weeks} Wks (Net)`}
              </div>
              <div className="tabular-nums mt-1 text-xl font-bold text-[#059669] dark:text-emerald-400">
                ৳{simulation.storedNet.toLocaleString()}
              </div>
              <div className="tabular-nums mt-1 text-[11px] text-[#D97706]">
                {isBn ? `স্টোরেজ ফি: ৳${simulation.storageCost}` : `Storage Fee: ৳${simulation.storageCost}`}
              </div>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2 rounded-lg bg-[#F8FAFC] p-3 text-xs font-semibold text-[#0F172A] dark:bg-slate-900 dark:text-[#F8FAFC]">
            <TrendingUp className="h-4 w-4 text-[#059669]" />
            <span>
              {simulation.recommendStore
                ? isBn
                  ? `সিদ্ধান্ত: সংরক্ষণ করলে আনুমানিক ৳${simulation.difference.toLocaleString()} বেশি লাভ হবে।`
                  : `Recommendation: Cold storage yields +৳${simulation.difference.toLocaleString()} extra net profit.`
                : isBn
                  ? `সিদ্ধান্ত: আজ বিক্রি করাই ৳${Math.abs(simulation.difference).toLocaleString()} বেশি লাভজনক।`
                  : `Recommendation: Selling today is better by ৳${Math.abs(simulation.difference).toLocaleString()}.`}
            </span>
          </div>
        </section>

        {/* Personal Harvest & Expense Ledger */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827] lg:col-span-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-[#D97706] dark:bg-amber-950/60 dark:text-amber-400">
              <BookOpen className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                {isBn ? 'ব্যক্তিগত ফসল বিক্রয় ও খরচ খাতা' : 'Personal Harvest & Expense Ledger'}
              </h2>
              <p className="text-xs text-[#475569] dark:text-slate-400">
                {isBn ? 'আপনার ব্রাউজারে নিরাপদে সংরক্ষিত থাকে' : 'Persisted locally in your browser'}
              </p>
            </div>
          </div>

          {/* Live Ledger KPIs */}
          <div className="mt-4 grid grid-cols-3 gap-2.5">
            <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-3 dark:border-slate-800 dark:bg-slate-900">
              <div className="text-[11px] text-[#475569] dark:text-slate-400">
                {isBn ? 'মোট আয়' : 'Total Revenue'}
              </div>
              <div className="tabular-nums mt-0.5 text-base font-bold text-[#059669] dark:text-emerald-400">
                ৳{ledgerTotals.revenue.toLocaleString()}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-3 dark:border-slate-800 dark:bg-slate-900">
              <div className="text-[11px] text-[#475569] dark:text-slate-400">
                {isBn ? 'মোট খরচ' : 'Total Expenses'}
              </div>
              <div className="tabular-nums mt-0.5 text-base font-bold text-[#DC2626] dark:text-red-400">
                ৳{ledgerTotals.expenses.toLocaleString()}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-3 dark:border-slate-800 dark:bg-slate-900">
              <div className="text-[11px] text-[#475569] dark:text-slate-400">
                {isBn ? 'নিট খামার লাভ' : 'Net Farm Profit'}
              </div>
              <div className="tabular-nums mt-0.5 text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                ৳{ledgerTotals.netProfit.toLocaleString()}
              </div>
            </div>
          </div>

          {/* Add Entry Form */}
          <form onSubmit={handleAddEntry} className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-12">
            <select
              value={entryType}
              onChange={(e) => setEntryType(e.target.value as 'sale' | 'expense')}
              aria-label="Entry type"
              className="rounded-lg border border-slate-200 bg-[#F8FAFC] px-2.5 py-2 text-xs font-semibold text-[#0F172A] dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC] sm:col-span-3"
            >
              <option value="sale">{isBn ? 'বিক্রয় (+)' : 'Sale (+)'}</option>
              <option value="expense">{isBn ? 'খরচ (-)' : 'Expense (-)'}</option>
            </select>

            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={isBn ? 'বিবরণ (যেমন: আলু বিক্রি)' : 'Description (e.g., Potato sale)'}
              className="rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs text-[#0F172A] dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC] sm:col-span-4"
            />

            <input
              type="number"
              min={1}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="৳"
              className="tabular-nums rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs text-[#0F172A] dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC] sm:col-span-3"
            />

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#059669] px-3 py-2 text-xs font-semibold text-white hover:bg-[#047857] sm:col-span-2"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{isBn ? 'যোগ' : 'Add'}</span>
            </button>
          </form>

          <input
            type="date"
            value={entryDate}
            onChange={(e) => setEntryDate(e.target.value)}
            aria-label="Entry date"
            className="mt-2 rounded-lg border border-slate-200 bg-[#F8FAFC] px-2.5 py-1 text-xs text-[#475569] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400"
          />

          {/* Ledger List */}
          <div className="mt-4 max-h-60 divide-y divide-slate-100 overflow-y-auto rounded-lg border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
            {entries.map((entry) => (
              <div key={entry.id} className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                <div>
                  <div className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                    {entry.description}
                  </div>
                  <div className="text-[11px] text-[#475569] dark:text-slate-400">{entry.date}</div>
                </div>
                <div className="flex items-center gap-2.5">
                  <span
                    className={`tabular-nums text-xs font-bold ${
                      entry.type === 'sale'
                        ? 'text-[#059669] dark:text-emerald-400'
                        : 'text-[#DC2626] dark:text-red-400'
                    }`}
                  >
                    {entry.type === 'sale' ? '+' : '-'}৳{entry.amount.toLocaleString()}
                  </span>
                  <button
                    onClick={() => handleDeleteEntry(entry.id)}
                    className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-[#DC2626] dark:hover:bg-red-950/40"
                    aria-label="Delete entry"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
            {entries.length === 0 && (
              <p className="p-6 text-center text-xs text-[#475569] dark:text-slate-400">
                {isBn
                  ? 'এখনও কোনো আয় বা খরচ যোগ করা হয়নি।'
                  : 'No harvest sales or expenses logged yet.'}
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
