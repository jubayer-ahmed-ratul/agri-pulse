import React, { useMemo, useState } from 'react';
import Papa from 'papaparse';
import {
  CheckCircle2,
  CloudUpload,
  Download,
  KeyRound,
  Lock,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PriceRecord } from '../data/marketData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { getSessionGeminiKey, setSessionGeminiKey } from '../services/aiService';

const MAX_CSV_BYTES = 2 * 1024 * 1024; // 2 MB
const MAX_CSV_ROWS = 5000;

interface CsvRow {
  market_id?: string;
  commodity_id?: string;
  wholesale_price?: string;
  retail_price?: string;
  recorded_date?: string;
}

export const AdminPanel: React.FC = () => {
  const {
    role,
    setRole,
    language,
    markets,
    commodities,
    priceRecords,
    setPriceRecords,
    latestRecords,
    dataSource,
    syncToSupabase,
    resetDemoData,
  } = useApp();

  const [syncStatus, setSyncStatus] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  const isBn = language === 'bn';

  // CRUD Form State
  const [marketId, setMarketId] = useState(markets[0]?.id ?? 'karwan-bazar');
  const [commodityId, setCommodityId] = useState(commodities[0]?.id ?? 'potato');
  const [wholesaleInput, setWholesaleInput] = useState<string>('40');
  const [retailInput, setRetailInput] = useState<string>('50');
  const [recordedDate, setRecordedDate] = useState<string>(
    latestRecords[0]?.recordedDate ?? '2026-12-04'
  );
  const [crudStatus, setCrudStatus] = useState<string | null>(null);

  // CSV Upload State
  const [csvErrors, setCsvErrors] = useState<string[]>([]);
  const [csvSuccess, setCsvSuccess] = useState<string | null>(null);

  // BYOK Gemini Key State
  const [byokInput, setByokInput] = useState<string>(() => getSessionGeminiKey());
  const [byokSaved, setByokSaved] = useState<boolean>(false);

  const marketMap = useMemo(() => new Map(markets.map((m) => [m.id, m])), [markets]);
  const commodityMap = useMemo(() => new Map(commodities.map((c) => [c.id, c])), [commodities]);

  if (role !== 'admin') {
    return (
      <div className="mx-auto max-w-2xl py-10">
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-[#111827]">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-[#D97706] dark:bg-amber-950/60 dark:text-amber-400">
            <Lock className="h-6 w-6" />
          </span>
          <h1 className="mt-4 text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
            {isBn ? 'অ্যাডমিন অনুমোদন প্রয়োজন' : 'Admin Access Required'}
          </h1>
          <p className="mt-2 text-sm text-[#475569] dark:text-slate-400">
            {isBn
              ? 'বাজার দর সম্পাদনা, সিএসভি আপলোড এবং সিস্টেম সেটিংস পরিচালনা করতে অ্যাডমিন রোলে প্রবেশ করুন।'
              : 'Switch to the Admin Demo role to add/edit market prices, upload CSV batches, or manage API keys.'}
          </p>
          <button
            onClick={() => setRole('admin')}
            className="mt-5 rounded-lg bg-[#059669] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#047857]"
          >
            {isBn ? 'অ্যাডমিন ডেমোতে সুইচ করুন' : 'Switch to Admin Demo'}
          </button>
        </div>
      </div>
    );
  }

  const handleSaveRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    const wPrice = Number(wholesaleInput);
    const rPrice = Number(retailInput);

    if (!Number.isFinite(wPrice) || wPrice <= 0 || !Number.isFinite(rPrice) || rPrice <= 0) {
      setCrudStatus(isBn ? 'সঠিক ধনাত্মক মূল্য লিখুন।' : 'Prices must be positive numbers.');
      return;
    }

    const market = marketMap.get(marketId);
    const recordId = `${marketId}_${commodityId}_${recordedDate}`;
    const newRec: PriceRecord = {
      id: recordId,
      marketId,
      commodityId,
      wholesalePrice: Math.round(wPrice),
      retailPrice: Math.round(rPrice),
      transportCostPerKg: market?.transportCostPerKg ?? 3,
      recordedDate,
      lastUpdated: new Date().toISOString(),
    };

    setPriceRecords((prev) => {
      const exists = prev.some((r) => r.id === recordId);
      return exists ? prev.map((r) => (r.id === recordId ? newRec : r)) : [...prev, newRec];
    });

    if (isSupabaseConfigured && supabase) {
      await supabase.from('price_records').upsert({
        id: newRec.id,
        market_id: newRec.marketId,
        commodity_id: newRec.commodityId,
        wholesale_price: newRec.wholesalePrice,
        retail_price: newRec.retailPrice,
        transport_cost_per_kg: newRec.transportCostPerKg,
        recorded_date: newRec.recordedDate,
        last_updated: newRec.lastUpdated,
      });
    }

    setCrudStatus(isBn ? 'মূল্য সফলভাবে সংরক্ষিত হয়েছে।' : 'Price record saved successfully.');
    setTimeout(() => setCrudStatus(null), 2500);
  };

  const handleDeleteRecord = async (id: string) => {
    setPriceRecords((prev) => prev.filter((r) => r.id !== id));
    if (isSupabaseConfigured && supabase) {
      await supabase.from('price_records').delete().eq('id', id);
    }
  };

  const handleDownloadSampleCsv = () => {
    const sample = [
      'market_id,commodity_id,wholesale_price,retail_price,recorded_date',
      `karwan-bazar,potato,38,46,${recordedDate}`,
      `shyambazar,onion,70,84,${recordedDate}`,
    ].join('\n');

    const blob = new Blob([sample], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'agripulse_sample_prices.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCsvUpload = (file: File) => {
    setCsvErrors([]);
    setCsvSuccess(null);

    if (!file.name.toLowerCase().endsWith('.csv')) {
      setCsvErrors([isBn ? 'শুধুমাত্র .csv ফাইল গ্রহণযোগ্য।' : 'Only .csv files are accepted.']);
      return;
    }
    if (file.size > MAX_CSV_BYTES) {
      setCsvErrors([isBn ? 'ফাইলের আকার ২ এমবি-র বেশি।' : 'File size exceeds 2 MB limit.']);
      return;
    }

    Papa.parse<CsvRow>(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        const rows = results.data;
        if (rows.length > MAX_CSV_ROWS) {
          setCsvErrors([`Maximum ${MAX_CSV_ROWS} rows allowed per upload.`]);
          return;
        }

        const errors: string[] = [];
        const validRecords: PriceRecord[] = [];
        const todayStr = new Date().toISOString().slice(0, 10);

        rows.forEach((row, index) => {
          const line = index + 2;
          const mId = row.market_id?.trim() ?? '';
          const cId = row.commodity_id?.trim() ?? '';
          const w = Number(row.wholesale_price);
          const r = Number(row.retail_price);
          const d = row.recorded_date?.trim() ?? '';

          const market = marketMap.get(mId);
          const commodity = commodityMap.get(cId);

          if (!market) {
            errors.push(`Line ${line}: Unknown market_id "${mId}"`);
            return;
          }
          if (!commodity) {
            errors.push(`Line ${line}: Unknown commodity_id "${cId}"`);
            return;
          }
          if (!Number.isFinite(w) || w <= 0 || !Number.isFinite(r) || r <= 0) {
            errors.push(`Line ${line}: Prices must be positive numbers`);
            return;
          }
          if (w > commodity.baselineWholesale * 10 || r > commodity.baselineRetail * 10) {
            errors.push(`Line ${line}: Outlier price (>10x baseline) rejected`);
            return;
          }
          if (r < w) {
            errors.push(`Line ${line}: Retail price (${r}) cannot be below wholesale (${w})`);
            return;
          }
          if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || d > todayStr) {
            errors.push(`Line ${line}: Invalid or future recorded_date "${d}"`);
            return;
          }

          validRecords.push({
            id: `${mId}_${cId}_${d}`,
            marketId: mId,
            commodityId: cId,
            wholesalePrice: Math.round(w),
            retailPrice: Math.round(r),
            transportCostPerKg: market.transportCostPerKg,
            recordedDate: d,
            lastUpdated: new Date().toISOString(),
          });
        });

        if (errors.length > 0) {
          setCsvErrors(errors.slice(0, 8));
          return;
        }

        if (validRecords.length === 0) {
          setCsvErrors(['No valid rows found in CSV.']);
          return;
        }

        setPriceRecords((prev) => {
          const map = new Map(prev.map((item) => [item.id, item]));
          validRecords.forEach((rec) => map.set(rec.id, rec));
          return Array.from(map.values());
        });

        if (isSupabaseConfigured && supabase) {
          await supabase.from('price_records').upsert(
            validRecords.map((r) => ({
              id: r.id,
              market_id: r.marketId,
              commodity_id: r.commodityId,
              wholesale_price: r.wholesalePrice,
              retail_price: r.retailPrice,
              transport_cost_per_kg: r.transportCostPerKg,
              recorded_date: r.recordedDate,
              last_updated: r.lastUpdated,
            })),
            { onConflict: 'id' }
          );
        }

        setCsvSuccess(
          isBn
            ? `${validRecords.length}টি রেকর্ড সফলভাবে ইমপোর্ট হয়েছে।`
            : `Successfully imported ${validRecords.length} validated records.`
        );
      },
    });
  };

  const handleSyncSupabase = async () => {
    setIsSyncing(true);
    setSyncStatus(null);
    const res = await syncToSupabase();
    setIsSyncing(false);
    if (res.ok) {
      setSyncStatus(
        isBn
          ? `সুপাবেসে ${res.count}টি রেকর্ড সিঙ্ক হয়েছে।`
          : `Synced ${res.count} records to Supabase.`
      );
    } else {
      setSyncStatus(res.error ?? 'Supabase sync failed.');
    }
    setTimeout(() => setSyncStatus(null), 3500);
  };

  const handleSaveByok = (e: React.FormEvent) => {
    e.preventDefault();
    setSessionGeminiKey(byokInput);
    setByokSaved(true);
    setTimeout(() => setByokSaved(false), 2000);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Page Header — clean, no eyebrow badge */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
          {isBn ? 'অ্যাডমিন মূল্য ও সিস্টেম প্যানেল' : 'Admin Data & System Panel'}
        </h1>
        <p className="mt-1 text-sm text-[#475569] dark:text-slate-400">
          {isBn
            ? 'দৈনিক বাজার মূল্য যোগ/সম্পাদনা, সিএসভি বাল্ক আপলোড এবং এপিআই কী ব্যবস্থাপনা।'
            : 'Manage daily market price records, validate bulk CSV imports, and configure session API keys.'}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Add / Update Price Record */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827] lg:col-span-6">
          <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            {isBn ? 'বাজার মূল্য যোগ / আপডেট করুন' : 'Add / Update Price Record'}
          </h2>
          <form onSubmit={handleSaveRecord} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#475569] dark:text-slate-400">
                {isBn ? 'বাজার' : 'Market'}
              </label>
              <select
                value={marketId}
                onChange={(e) => setMarketId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
              >
                {markets.map((m) => (
                  <option key={m.id} value={m.id}>
                    {isBn ? m.nameBn : m.nameEn}
                  </option>
                ))}
              </select>
            </div>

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
                {isBn ? 'পাইকারি মূল্য (৳)' : 'Wholesale Price (৳)'}
              </label>
              <input
                type="number"
                min={1}
                value={wholesaleInput}
                onChange={(e) => setWholesaleInput(e.target.value)}
                className="tabular-nums mt-1 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#475569] dark:text-slate-400">
                {isBn ? 'খুচরা মূল্য (৳)' : 'Retail Price (৳)'}
              </label>
              <input
                type="number"
                min={1}
                value={retailInput}
                onChange={(e) => setRetailInput(e.target.value)}
                className="tabular-nums mt-1 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#475569] dark:text-slate-400">
                {isBn ? 'তারিখ' : 'Recorded Date'}
              </label>
              <input
                type="date"
                value={recordedDate}
                onChange={(e) => setRecordedDate(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
              />
            </div>

            <div className="flex items-center justify-between gap-3 sm:col-span-2">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#059669] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#047857]"
              >
                <Plus className="h-4 w-4" />
                <span>{isBn ? 'সংরক্ষণ করুন' : 'Save Price Record'}</span>
              </button>
              {crudStatus && (
                <span className="text-xs font-semibold text-[#059669] dark:text-emerald-400">
                  {crudStatus}
                </span>
              )}
            </div>
          </form>
        </section>

        {/* Bulk CSV Upload + BYOK Settings */}
        <div className="space-y-5 lg:col-span-6">
          {/* Bulk CSV Upload */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                {isBn ? 'বাল্ক সিএসভি আপলোড' : 'Bulk CSV Price Upload'}
              </h2>
              <button
                onClick={handleDownloadSampleCsv}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#059669] hover:underline dark:text-emerald-400"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{isBn ? 'নমুনা সিএসভি' : 'Sample CSV'}</span>
              </button>
            </div>

            <label className="mt-3 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-[#F8FAFC] p-5 text-center transition hover:border-[#059669] dark:border-slate-700 dark:bg-slate-900">
              <Upload className="h-6 w-6 text-[#059669]" />
              <span className="mt-2 text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                {isBn ? 'সিএসভি ফাইল নির্বাচন করুন (সর্বোচ্চ ২ এমবি)' : 'Click to upload CSV (max 2 MB)'}
              </span>
              <span className="mt-0.5 text-[11px] text-[#475569] dark:text-slate-400">
                market_id, commodity_id, wholesale_price, retail_price, recorded_date
              </span>
              <input
                type="file"
                accept=".csv"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleCsvUpload(file);
                }}
              />
            </label>

            {csvErrors.length > 0 && (
              <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-[#DC2626] dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-400">
                {csvErrors.map((err, i) => (
                  <div key={i}>{err}</div>
                ))}
              </div>
            )}

            {csvSuccess && (
              <div className="mt-3 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-[#059669] dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                <span>{csvSuccess}</span>
              </div>
            )}
          </section>

          {/* Session BYOK & Demo Reset */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
            <div className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-[#D97706]" />
              <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                {isBn ? 'এআই এপিআই কী ও ডেটা রিসেট' : 'AI Key (sessionStorage) & System Reset'}
              </h2>
            </div>

            <form onSubmit={handleSaveByok} className="mt-3 flex gap-2">
              <input
                type="password"
                value={byokInput}
                onChange={(e) => setByokInput(e.target.value)}
                placeholder="Paste temporary Gemini API Key (optional)"
                className="flex-1 rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs text-[#0F172A] focus:border-[#059669] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
              />
              <button
                type="submit"
                className="rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-slate-700"
              >
                {byokSaved ? (isBn ? 'সংরক্ষিত' : 'Saved') : isBn ? 'সেভ' : 'Save'}
              </button>
            </form>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 text-xs dark:border-slate-800">
              <div className="text-[#475569] dark:text-slate-400">
                {isBn ? 'সক্রিয় সোর্স:' : 'Active Source:'}{' '}
                <strong className="text-[#059669] dark:text-emerald-400">{dataSource}</strong> ·{' '}
                {priceRecords.length} {isBn ? 'টি রেকর্ড' : 'records'}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {isSupabaseConfigured && (
                  <button
                    onClick={handleSyncSupabase}
                    disabled={isSyncing}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#059669] px-3 py-1.5 font-semibold text-white transition hover:bg-[#047857] disabled:opacity-50"
                  >
                    <CloudUpload className="h-3.5 w-3.5" />
                    <span>
                      {isSyncing
                        ? isBn
                          ? 'সিঙ্ক হচ্ছে...'
                          : 'Syncing...'
                        : isBn
                          ? 'সুপাবেস সিঙ্ক'
                          : 'Sync Local to Supabase'}
                    </span>
                  </button>
                )}
                <button
                  onClick={resetDemoData}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 font-semibold text-[#0F172A] hover:bg-slate-50 dark:border-slate-700 dark:text-[#F8FAFC] dark:hover:bg-slate-800"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{isBn ? 'বেসলাইন ডেটা রিস্টোর' : 'Restore Baseline Dataset'}</span>
                </button>
              </div>
            </div>
            {syncStatus && (
              <div className="mt-2 text-xs font-medium text-[#059669] dark:text-emerald-400">
                {syncStatus}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Latest Records Management Table */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
        <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
          {isBn ? 'সর্বশেষ মূল্য রেকর্ড তালিকা' : 'Latest Price Records (Quick Delete)'}
        </h2>
        <div className="mt-3 max-h-72 overflow-y-auto rounded-lg border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="sticky top-0 bg-slate-50 text-[11px] font-semibold uppercase text-[#475569] dark:bg-slate-900 dark:text-slate-400">
              <tr>
                <th className="px-3 py-2.5">{isBn ? 'পণ্য' : 'Commodity'}</th>
                <th className="px-3 py-2.5">{isBn ? 'বাজার' : 'Market'}</th>
                <th className="px-3 py-2.5 text-right">{isBn ? 'পাইকারি' : 'Wholesale'}</th>
                <th className="px-3 py-2.5 text-right">{isBn ? 'খুচরা' : 'Retail'}</th>
                <th className="px-3 py-2.5 text-right">{isBn ? 'মুছুন' : 'Action'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {latestRecords.slice(0, 15).map((rec) => {
                const m = marketMap.get(rec.marketId);
                const c = commodityMap.get(rec.commodityId);
                return (
                  <tr key={rec.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="px-3 py-2 font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                      {isBn ? c?.nameBn : c?.nameEn}
                    </td>
                    <td className="px-3 py-2 text-[#475569] dark:text-slate-300">
                      {isBn ? m?.nameBn : m?.nameEn}
                    </td>
                    <td className="tabular-nums px-3 py-2 text-right text-[#059669] dark:text-emerald-400">
                      ৳{rec.wholesalePrice}
                    </td>
                    <td className="tabular-nums px-3 py-2 text-right text-[#0F172A] dark:text-[#F8FAFC]">
                      ৳{rec.retailPrice}
                    </td>
                    <td className="px-3 py-2 text-right">
                      <button
                        onClick={() => handleDeleteRecord(rec.id)}
                        className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-[#DC2626] dark:hover:bg-red-950/40"
                        aria-label="Delete record"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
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
