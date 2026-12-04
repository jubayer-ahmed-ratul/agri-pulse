import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Flag,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export type ReportStatus = 'Pending' | 'Verified Syndicate Spike' | 'Resolved';

export interface OverchargeReport {
  id: string;
  marketId: string;
  commodityId: string;
  chargedPrice: number;
  fairRetailPrice: number;
  overchargePct: number;
  note: string;
  status: ReportStatus;
  createdAt: string;
}

const REPORTS_STORAGE_KEY = 'agripulse_overcharge_reports';

export const PriceReportPortal: React.FC = () => {
  const { role, language, markets, commodities, latestRecords } = useApp();
  const isBn = language === 'bn';

  const marketMap = useMemo(() => new Map(markets.map((m) => [m.id, m])), [markets]);
  const commodityMap = useMemo(() => new Map(commodities.map((c) => [c.id, c])), [commodities]);

  const [reports, setReports] = useState<OverchargeReport[]>(() => {
    try {
      const raw = localStorage.getItem(REPORTS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as OverchargeReport[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage error
    }
    return [];
  });

  // Consumer Form State
  const [marketId, setMarketId] = useState<string>(markets[0]?.id ?? 'karwan-bazar');
  const [commodityId, setCommodityId] = useState<string>(commodities[0]?.id ?? 'potato');
  const [chargedPrice, setChargedPrice] = useState<string>('');
  const [note, setNote] = useState<string>('');
  const [submitNotice, setSubmitNotice] = useState<string | null>(null);

  // Admin Filter State
  const [statusFilter, setStatusFilter] = useState<'all' | ReportStatus>('all');

  useEffect(() => {
    try {
      localStorage.setItem(REPORTS_STORAGE_KEY, JSON.stringify(reports));
    } catch {
      // Ignore quota errors
    }
  }, [reports]);

  // Optional Supabase sync on mount if `price_reports` table exists
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let cancelled = false;
    (async () => {
      try {
        const { data, error } = await supabase
          .from('price_reports')
          .select('*')
          .order('created_at', { ascending: false });
        if (!cancelled && !error && data && data.length > 0) {
          const mapped: OverchargeReport[] = data.map((row) => ({
            id: String(row.id),
            marketId: String(row.market_id),
            commodityId: String(row.commodity_id),
            chargedPrice: Number(row.charged_price),
            fairRetailPrice: Number(row.fair_retail_price),
            overchargePct: Number(row.overcharge_pct),
            note: String(row.note ?? ''),
            status: (row.status as ReportStatus) ?? 'Pending',
            createdAt: String(row.created_at ?? new Date().toISOString()),
          }));
          setReports(mapped);
        }
      } catch {
        // Graceful fallback to localStorage if price_reports table is not present
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const fairRecord = useMemo(
    () => latestRecords.find((r) => r.marketId === marketId && r.commodityId === commodityId),
    [latestRecords, marketId, commodityId]
  );

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    const charged = Number(chargedPrice);
    if (!Number.isFinite(charged) || charged <= 0) return;

    const fair = fairRecord?.retailPrice ?? 0;
    const overchargePct = fair > 0 ? Math.round(((charged - fair) / fair) * 100) : 0;
    const cleanNote = note.replace(/[<>]/g, '').trim().slice(0, 240);

    const newReport: OverchargeReport = {
      id: `rep-${Date.now()}`,
      marketId,
      commodityId,
      chargedPrice: Math.round(charged),
      fairRetailPrice: fair,
      overchargePct,
      note: cleanNote,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };

    setReports((prev) => [newReport, ...prev]);
    setChargedPrice('');
    setNote('');
    setSubmitNotice(
      isBn
        ? 'অভিযোগ সফলভাবে জমা হয়েছে।'
        : 'Overcharge report submitted and queued for review.'
    );
    setTimeout(() => setSubmitNotice(null), 3000);

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('price_reports').insert({
          id: newReport.id,
          market_id: newReport.marketId,
          commodity_id: newReport.commodityId,
          charged_price: newReport.chargedPrice,
          fair_retail_price: newReport.fairRetailPrice,
          overcharge_pct: newReport.overchargePct,
          note: newReport.note,
          status: newReport.status,
          created_at: newReport.createdAt,
        });
      } catch {
        // Graceful fallback
      }
    }
  };

  const handleUpdateStatus = async (id: string, nextStatus: ReportStatus) => {
    setReports((prev) => prev.map((r) => (r.id === id ? { ...r, status: nextStatus } : r)));
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('price_reports').update({ status: nextStatus }).eq('id', id);
      } catch {
        // Graceful fallback
      }
    }
  };

  const visibleReports = useMemo(() => {
    if (role !== 'admin' || statusFilter === 'all') return reports;
    return reports.filter((r) => r.status === statusFilter);
  }, [reports, role, statusFilter]);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
          {role === 'admin'
            ? isBn
              ? 'সিন্ডিকেট ও অতিরিক্ত মূল্য অভিযোগ পর্যালোচনা'
              : 'Syndicate & Overcharge Review Queue'
            : isBn
              ? 'অতিরিক্ত মূল্য ও সিন্ডিকেট অভিযোগ পোর্টাল'
              : 'Report Price Overcharge & Syndicate Activity'}
        </h1>
        <p className="mt-1 text-sm text-[#475569] dark:text-slate-400">
          {role === 'admin'
            ? isBn
              ? 'ভোক্তাদের জমা দেওয়া অভিযোগ যাচাই করে সিন্ডিকেট স্পাইক চিহ্নিত বা সমাধান করুন।'
              : 'Review consumer-submitted overcharge reports and mark verified syndicate spikes or resolved cases.'
            : isBn
              ? 'কোনো বাজারে ন্যায্য দামের চেয়ে বেশি নেওয়া হলে সরাসরি রিপোর্ট করুন।'
              : 'Compare charged retail prices against today’s live fair benchmark and submit verified reports.'}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Consumer Submission Form */}
        {role !== 'admin' && (
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827] lg:col-span-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 text-[#DC2626] dark:bg-red-950/60 dark:text-red-400">
                <Flag className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  {isBn ? 'নতুন অভিযোগ জমা দিন' : 'Submit Overcharge Report'}
                </h2>
                <p className="text-xs text-[#475569] dark:text-slate-400">
                  {isBn ? 'আজকের ন্যায্য খুচরা দরের সাথে তুলনা করা হবে' : 'Compared live against today’s fair retail rate'}
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmitReport} className="mt-4 space-y-3">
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

              {fairRecord && (
                <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs text-[#475569] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                  {isBn ? 'আজকের ন্যায্য খুচরা বেঞ্চমার্ক:' : 'Today’s Fair Retail Benchmark:'}{' '}
                  <strong className="tabular-nums text-[#059669] dark:text-emerald-400">
                    ৳{fairRecord.retailPrice}
                  </strong>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#475569] dark:text-slate-400">
                  {isBn ? 'নেওয়া দাম (৳)' : 'Charged Price (৳)'}
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={chargedPrice}
                  onChange={(e) => setChargedPrice(e.target.value)}
                  placeholder="e.g. 120"
                  className="tabular-nums mt-1 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#475569] dark:text-slate-400">
                  {isBn ? 'মন্তব্য (ঐচ্ছিক)' : 'Optional Note'}
                </label>
                <textarea
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={isBn ? 'দোকান বা পরিস্থিতি সম্পর্কে লিখুন...' : 'Vendor location or context...'}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs text-[#0F172A] dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-[#DC2626] py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
              >
                {isBn ? 'অভিযোগ জমা দিন' : 'Submit Report'}
              </button>

              {submitNotice && (
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#059669] dark:text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{submitNotice}</span>
                </div>
              )}
            </form>
          </section>
        )}

        {/* Reports Queue / History */}
        <section
          className={`rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827] ${
            role === 'admin' ? 'lg:col-span-12' : 'lg:col-span-7'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-[#D97706]" />
              <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                {role === 'admin'
                  ? isBn
                    ? 'জমা দেওয়া অভিযোগসমূহ'
                    : 'Submitted Overcharge Reports'
                  : isBn
                    ? 'আপনার জমা দেওয়া রিপোর্ট'
                    : 'Your Submitted Reports'}
              </h2>
            </div>

            {role === 'admin' && (
              <div className="flex flex-wrap gap-1.5">
                {(['all', 'Pending', 'Verified Syndicate Spike', 'Resolved'] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                      statusFilter === st
                        ? 'bg-[#059669] text-white'
                        : 'border border-slate-200 bg-[#F8FAFC] text-[#475569] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                    }`}
                  >
                    {st === 'all' ? (isBn ? 'সব' : 'All') : st}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="mt-4 space-y-3">
            {visibleReports.map((rep) => {
              const m = marketMap.get(rep.marketId);
              const c = commodityMap.get(rep.commodityId);

              return (
                <div
                  key={rep.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                        {isBn ? c?.nameBn : c?.nameEn} — {isBn ? m?.nameBn : m?.nameEn}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          rep.status === 'Verified Syndicate Spike'
                            ? 'bg-red-100 text-[#DC2626] dark:bg-red-950/60 dark:text-red-400'
                            : rep.status === 'Resolved'
                              ? 'bg-emerald-100 text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-400'
                              : 'bg-amber-100 text-[#D97706] dark:bg-amber-950/60 dark:text-amber-400'
                        }`}
                      >
                        {rep.status}
                      </span>
                    </div>

                    <div className="tabular-nums mt-1 text-xs text-[#475569] dark:text-slate-300">
                      {isBn ? 'নেওয়া দাম:' : 'Charged:'} <strong>৳{rep.chargedPrice}</strong> ·{' '}
                      {isBn ? 'ন্যায্য দর:' : 'Fair Benchmark:'} ৳{rep.fairRetailPrice}{' '}
                      <span className="font-semibold text-[#DC2626]">
                        ({rep.overchargePct > 0 ? `+${rep.overchargePct}%` : `${rep.overchargePct}%`})
                      </span>
                    </div>
                    {rep.note && (
                      <div className="mt-1 text-xs text-[#475569] dark:text-slate-400">
                        “{rep.note}”
                      </div>
                    )}
                  </div>

                  {role === 'admin' && (
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        onClick={() => handleUpdateStatus(rep.id, 'Verified Syndicate Spike')}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#DC2626] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                      >
                        <AlertTriangle className="h-3.5 w-3.5" />
                        <span>{isBn ? 'স্পাইক যাচাই' : 'Verify Spike'}</span>
                      </button>
                      <button
                        onClick={() => handleUpdateStatus(rep.id, 'Resolved')}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#059669] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#047857]"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>{isBn ? 'সমাধান' : 'Resolve'}</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}

            {visibleReports.length === 0 && (
              <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-xs text-[#475569] dark:border-slate-800 dark:text-slate-400">
                {isBn
                  ? 'এখনও কোনো অতিরিক্ত মূল্য অভিযোগ জমা হয়নি।'
                  : 'No overcharge reports submitted yet.'}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
