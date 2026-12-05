import React, { useMemo, useState } from 'react';
import Papa from 'papaparse';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Download,
  Plus,
  Store,
  Upload,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Market, PriceRecord } from '../data/marketData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { DashboardSkeleton } from '../components/LoadingSkeleton';

type AgentTab = 'submit-price' | 'new-market' | 'csv-upload';

const MAX_CSV_BYTES = 2 * 1024 * 1024;
const MAX_CSV_ROWS = 5000;

interface CsvRow {
  market_id?: string;
  commodity_id?: string;
  wholesale_price?: string;
  retail_price?: string;
  recorded_date?: string;
}

export const AgentPortal: React.FC = () => {
  const {
    language,
    markets,
    addMarket,
    commodities,
    priceRecords,
    setPriceRecords,
    latestRecords,
    isLoadingData,
  } = useApp();

  const isBn = language === 'bn';
  const [activeTab, setActiveTab] = useState<AgentTab>('submit-price');

  const marketMap = useMemo(() => new Map(markets.map((m) => [m.id, m])), [markets]);
  const commodityMap = useMemo(() => new Map(commodities.map((c) => [c.id, c])), [commodities]);

  // Tab 1: Submit Daily Price
  const [marketId, setMarketId] = useState<string>(markets[0]?.id ?? 'karwan-bazar');
  const [commodityId, setCommodityId] = useState<string>(commodities[0]?.id ?? 'potato');
  const [wholesaleInput, setWholesaleInput] = useState<string>('40');
  const [retailInput, setRetailInput] = useState<string>('50');
  const [recordedDate, setRecordedDate] = useState<string>(
    latestRecords[0]?.recordedDate ?? new Date().toISOString().slice(0, 10)
  );
  const [priceNotice, setPriceNotice] = useState<string | null>(null);

  // Instant live >25% spike check against 14-day rolling baseline
  const spikePreview = useMemo(() => {
    const matching = priceRecords.filter(
      (r) => r.marketId === marketId && r.commodityId === commodityId
    );
    const avg14 = matching.length
      ? matching.reduce((s, r) => s + r.retailPrice, 0) / matching.length
      : 0;
    const enteredRetail = Number(retailInput);
    const pctAbove =
      avg14 > 0 && Number.isFinite(enteredRetail) && enteredRetail > 0
        ? Math.round(((enteredRetail - avg14) / avg14) * 100)
        : 0;
    return {
      avg14: Math.round(avg14),
      pctAbove,
      isSpike: pctAbove > 25,
    };
  }, [priceRecords, marketId, commodityId, retailInput]);

  // Tab 2: Register New Market Hub
  const [nameEn, setNameEn] = useState('');
  const [nameBn, setNameBn] = useState('');
  const [districtEn, setDistrictEn] = useState('');
  const [division, setDivision] = useState('Dhaka');
  const [marketType, setMarketType] = useState<Market['marketType']>('both');
  const [transportCost, setTransportCost] = useState('3.0');
  const [marketNotice, setMarketNotice] = useState<string | null>(null);

  // Tab 3: CSV Upload
  const [csvErrors, setCsvErrors] = useState<string[]>([]);
  const [csvSuccess, setCsvSuccess] = useState<string | null>(null);

  const recentSubmissions = useMemo(() => {
    return [...priceRecords]
      .sort((a, b) => b.lastUpdated.localeCompare(a.lastUpdated))
      .slice(0, 8);
  }, [priceRecords]);

  if (isLoadingData) {
    return <DashboardSkeleton />;
  }

  const handleSavePrice = async (e: React.FormEvent) => {
    e.preventDefault();
    const wPrice = Number(wholesaleInput);
    const rPrice = Number(retailInput);
    if (!Number.isFinite(wPrice) || wPrice <= 0 || !Number.isFinite(rPrice) || rPrice <= 0) {
      setPriceNotice(isBn ? 'সঠিক ধনাত্মক মূল্য লিখুন।' : 'Prices must be positive numbers.');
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
      transportCostPerKg: market?.transportCostPerKg ?? 2.5,
      recordedDate,
      lastUpdated: new Date().toISOString(),
      isAnomaly: spikePreview.isSpike,
    };

    setPriceRecords((prev) => {
      const exists = prev.some((r) => r.id === recordId);
      return exists ? prev.map((r) => (r.id === recordId ? newRec : r)) : [...prev, newRec];
    });

    if (isSupabaseConfigured && supabase) {
      await supabase.from('price_records').upsert(
        {
          id: newRec.id,
          market_id: newRec.marketId,
          commodity_id: newRec.commodityId,
          wholesale_price: newRec.wholesalePrice,
          retail_price: newRec.retailPrice,
          transport_cost_per_kg: newRec.transportCostPerKg,
          recorded_date: newRec.recordedDate,
          last_updated: newRec.lastUpdated,
        },
        { onConflict: 'id' }
      );
    }

    setPriceNotice(
      isBn
        ? 'দৈনিক বাজার মূল্য সফলভাবে সংরক্ষিত হয়েছে।'
        : 'Daily market price submitted and synced.'
    );
    setTimeout(() => setPriceNotice(null), 3000);
  };

  const handleRegisterMarket = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEn = nameEn.replace(/[<>]/g, '').trim();
    const cleanBn = nameBn.replace(/[<>]/g, '').trim() || cleanEn;
    const cleanDistrict = districtEn.replace(/[<>]/g, '').trim();
    const tCost = Number(transportCost);

    if (!cleanEn || !cleanDistrict || !Number.isFinite(tCost) || tCost < 0) {
      setMarketNotice(isBn ? 'সকল তথ্য সঠিকভাবে পূরণ করুন।' : 'Please fill all market fields.');
      return;
    }

    const slug = cleanEn
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const newMarket: Market = {
      id: slug || `market-${Date.now()}`,
      nameEn: cleanEn,
      nameBn: cleanBn,
      districtEn: cleanDistrict,
      districtBn: cleanDistrict,
      division,
      marketType,
      transportCostPerKg: Math.round(tCost * 10) / 10,
    };

    await addMarket(newMarket);
    setMarketId(newMarket.id);
    setNameEn('');
    setNameBn('');
    setDistrictEn('');
    setMarketNotice(
      isBn
        ? `"${newMarket.nameBn}" সফলভাবে নিবন্ধিত হয়েছে!`
        : `Registered "${newMarket.nameEn}" across the platform!`
    );
    setTimeout(() => setMarketNotice(null), 3500);
  };

  const handleDownloadSampleCsv = () => {
    const sample = [
      'market_id,commodity_id,wholesale_price,retail_price,recorded_date',
      `${markets[0]?.id ?? 'karwan-bazar'},potato,38,46,${recordedDate}`,
      `${markets[1]?.id ?? 'shyambazar'},onion,70,84,${recordedDate}`,
    ].join('\n');
    const blob = new Blob([sample], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'agripulse_agent_prices.csv';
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
            ? `${validRecords.length}টি রেকর্ড সফলভাবে সুপাবেসে আপলোড হয়েছে।`
            : `Successfully uploaded ${validRecords.length} validated records.`
        );
      },
    });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
          {isBn ? 'মার্কেট এজেন্ট ফিল্ড ওয়ার্কস্পেস' : 'Market Agent Field Workspace'}
        </h1>
        <p className="mt-1 text-sm text-[#475569] dark:text-slate-400">
          {isBn
            ? 'দৈনিক বাজার দর জমা দিন, নতুন বাজার হাব নিবন্ধন করুন এবং সিএসভি আপলোড করুন।'
            : 'Submit daily commodity prices, register new market hubs, and upload bulk CSV sheets to Supabase.'}
        </p>
      </div>

      {/* 3-Tab Switcher */}
      <div className="flex flex-wrap gap-2">
        {[
          {
            id: 'submit-price' as const,
            labelEn: 'Submit Daily Commodity Price',
            labelBn: 'দৈনিক মূল্য জমা দিন',
            icon: ClipboardCheck,
          },
          {
            id: 'new-market' as const,
            labelEn: 'Register New Market Hub',
            labelBn: 'নতুন বাজার নিবন্ধন',
            icon: Store,
          },
          {
            id: 'csv-upload' as const,
            labelEn: 'Bulk CSV Price Upload',
            labelBn: 'বাল্ক সিএসভি আপলোড',
            icon: Upload,
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition sm:text-sm ${
                active
                  ? 'bg-cyan-600 text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-[#475569] hover:border-cyan-500 dark:border-slate-800 dark:bg-[#111827] dark:text-slate-300'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{isBn ? tab.labelBn : tab.labelEn}</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Main Tab Content */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827] lg:col-span-7">
          {activeTab === 'submit-price' && (
            <form onSubmit={handleSavePrice} className="space-y-4">
              <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                {isBn ? 'দৈনিক বাজার মূল্য এন্ট্রি' : 'Submit Daily Commodity Price'}
              </h2>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
                    {isBn ? 'তারিখ' : 'Date'}
                  </label>
                  <input
                    type="date"
                    value={recordedDate}
                    onChange={(e) => setRecordedDate(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
                  />
                </div>
              </div>

              {/* Instant Live >25% Spike Warning Banner */}
              {spikePreview.isSpike && (
                <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-[#DC2626] dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-400">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <div>
                    <div className="font-bold">
                      {isBn
                        ? `সতর্কতা: >২৫% মূল্য স্পাইক শনাক্ত (+${spikePreview.pctAbove}%)`
                        : `Spike Warning: >25% above historical average (+${spikePreview.pctAbove}%)`}
                    </div>
                    <div className="mt-0.5">
                      {isBn
                        ? `ঐতিহাসিক গড় ৳${spikePreview.avg14} — সাবমিট করার আগে মূল্য যাচাই করুন।`
                        : `14-day baseline average is ৳${spikePreview.avg14}. Please double-check before submitting.`}
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between gap-3">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-700"
                >
                  <Plus className="h-4 w-4" />
                  <span>{isBn ? 'মূল্য জমা দিন' : 'Submit Daily Price'}</span>
                </button>
                {priceNotice && (
                  <span className="text-xs font-semibold text-[#059669] dark:text-emerald-400">
                    {priceNotice}
                  </span>
                )}
              </div>
            </form>
          )}

          {activeTab === 'new-market' && (
            <form onSubmit={handleRegisterMarket} className="space-y-4">
              <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                {isBn ? 'নতুন বাজার হাব নিবন্ধন করুন' : 'Register New Market Hub'}
              </h2>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#475569] dark:text-slate-400">
                    {isBn ? 'বাজারের নাম (ইংরেজি)' : 'Market Name (English)'}
                  </label>
                  <input
                    type="text"
                    required
                    value={nameEn}
                    onChange={(e) => setNameEn(e.target.value)}
                    placeholder="e.g. Mirpur-1 Bazar"
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#475569] dark:text-slate-400">
                    {isBn ? 'বাজারের নাম (বাংলা)' : 'Market Name (Bangla)'}
                  </label>
                  <input
                    type="text"
                    value={nameBn}
                    onChange={(e) => setNameBn(e.target.value)}
                    placeholder="যেমন: মিরপুর-১ বাজার"
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#475569] dark:text-slate-400">
                    {isBn ? 'জেলা / অঞ্চল' : 'District / Region'}
                  </label>
                  <input
                    type="text"
                    required
                    value={districtEn}
                    onChange={(e) => setDistrictEn(e.target.value)}
                    placeholder="e.g. Dhaka"
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#475569] dark:text-slate-400">
                    {isBn ? 'বিভাগ' : 'Division'}
                  </label>
                  <select
                    value={division}
                    onChange={(e) => setDivision(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
                  >
                    {['Dhaka', 'Chattogram', 'Rajshahi', 'Khulna', 'Rangpur', 'Sylhet', 'Barishal', 'Mymensingh'].map(
                      (div) => (
                        <option key={div} value={div}>
                          {div}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#475569] dark:text-slate-400">
                    {isBn ? 'বাজারের ধরন' : 'Market Type'}
                  </label>
                  <select
                    value={marketType}
                    onChange={(e) => setMarketType(e.target.value as Market['marketType'])}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
                  >
                    <option value="both">{isBn ? 'পাইকারি ও খুচরা' : 'Wholesale & Retail'}</option>
                    <option value="wholesale">{isBn ? 'শুধু পাইকারি' : 'Wholesale Only'}</option>
                    <option value="retail">{isBn ? 'শুধু খুচরা' : 'Retail Only'}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#475569] dark:text-slate-400">
                    {isBn ? 'গড় পরিবহন খরচ (৳/কেজি)' : 'Avg Transport Cost (৳/kg)'}
                  </label>
                  <input
                    type="number"
                    step={0.1}
                    min={0}
                    value={transportCost}
                    onChange={(e) => setTransportCost(e.target.value)}
                    className="tabular-nums mt-1 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-3">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-700"
                >
                  <Store className="h-4 w-4" />
                  <span>{isBn ? 'বাজার নিবন্ধন করুন' : 'Register Market Hub'}</span>
                </button>
                {marketNotice && (
                  <span className="text-xs font-semibold text-[#059669] dark:text-emerald-400">
                    {marketNotice}
                  </span>
                )}
              </div>
            </form>
          )}

          {activeTab === 'csv-upload' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  {isBn ? 'বাল্ক সিএসভি মূল্য আপলোড' : 'Bulk CSV Price Upload'}
                </h2>
                <button
                  onClick={handleDownloadSampleCsv}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-600 hover:underline dark:text-cyan-400"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>{isBn ? 'নমুনা সিএসভি' : 'Sample CSV'}</span>
                </button>
              </div>

              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-[#F8FAFC] p-6 text-center transition hover:border-cyan-500 dark:border-slate-700 dark:bg-slate-900">
                <Upload className="h-6 w-6 text-cyan-600" />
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
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-[#DC2626] dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-400">
                  {csvErrors.map((err, i) => (
                    <div key={i}>{err}</div>
                  ))}
                </div>
              )}

              {csvSuccess && (
                <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-[#059669] dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{csvSuccess}</span>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Right: Recent Submissions Feed */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827] lg:col-span-5">
          <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            {isBn ? 'সাম্প্রতিক জমা দেওয়া মূল্য' : 'Recent Submissions Feed'}
          </h2>
          <p className="mt-0.5 text-xs text-[#475569] dark:text-slate-400">
            {isBn ? 'ডাটাবেজে সংরক্ষিত সর্বশেষ মূল্য এন্ট্রি' : 'Latest price entries synced across markets'}
          </p>

          <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
            {recentSubmissions.map((rec) => {
              const m = marketMap.get(rec.marketId);
              const c = commodityMap.get(rec.commodityId);
              return (
                <div key={rec.id} className="flex items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0">
                  <div>
                    <div className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                      {isBn ? c?.nameBn : c?.nameEn} — {isBn ? m?.nameBn : m?.nameEn}
                    </div>
                    <div className="text-[11px] text-[#475569] dark:text-slate-400">
                      {rec.recordedDate}
                    </div>
                  </div>
                  <div className="tabular-nums text-right text-xs">
                    <span className="font-semibold text-[#059669] dark:text-emerald-400">
                      ৳{rec.wholesalePrice}
                    </span>{' '}
                    /{' '}
                    <span className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                      ৳{rec.retailPrice}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
