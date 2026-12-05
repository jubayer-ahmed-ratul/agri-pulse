import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  Send,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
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
import { askMarketAssistant, getActiveGeminiKey } from '../services/aiService';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  engine?: 'gemini' | 'statistical';
}

const QUICK_PROMPTS = [
  {
    text: 'আজ কোন বাজারে পেঁয়াজের দাম সবচেয়ে কম?',
  },
  {
    text: 'Where should a Bogra farmer sell potatoes for max profit?',
  },
  {
    text: 'Which market has the biggest price anomaly today?',
  },
  {
    text: 'আজকের পাইকারি ও খুচরা দরের সর্বোচ্চ ব্যবধান কোথায়?',
  },
];

export const AiInsights: React.FC = () => {
  const { role, language, theme, markets, commodities, priceRecords, latestRecords, isLoadingData } =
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

  // 2. Bilingual AI Assistant State
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: isBn
        ? 'নমস্কার ও আসসালামু আলাইকুম! আমি AgriPulse এআই সহকারী। আজকের বাজার দর, কৃষকের নিট লাভ বা সাশ্রয়ী বাজার সম্পর্কে বাংলা বা ইংরেজিতে প্রশ্ন করুন।'
        : 'Welcome to AgriPulse AI! Ask me in English or Bangla about today’s lowest market prices, farmer net profit, or supply chain anomalies.',
      engine: getActiveGeminiKey() ? 'gemini' : 'statistical',
    },
  ]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);

  const handleSend = async (promptText?: string) => {
    const text = (promptText ?? input).trim();
    if (!text || isSending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text,
    };
    setMessages((prev) => [...prev, userMsg]);
    if (!promptText) setInput('');
    setIsSending(true);

    const response = await askMarketAssistant({
      query: text,
      language,
      userRole: role,
      history: messages.slice(-6).map((m) => ({ sender: m.sender, text: m.text })),
      markets,
      commodities,
      priceRecords,
      latestRecords,
    });

    const botMsg: ChatMessage = {
      id: `a-${Date.now()}`,
      sender: 'assistant',
      text: response.text,
      engine: response.engine,
    };
    setMessages((prev) => [...prev, botMsg]);
    setIsSending(false);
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
      {/* Page Header — clean, no eyebrow badge */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
          {isBn ? 'এআই ও সরবরাহ শৃঙ্খল বিশ্লেষণ' : 'AI & Supply Chain Intelligence'}
        </h1>
        <p className="mt-1 text-sm text-[#475569] dark:text-slate-400">
          {isBn
            ? 'পাইকারি-খুচরা মূল্য ব্যবধান, অস্বাভাবিক মূল্যবৃদ্ধি শনাক্তকরণ এবং দ্বিভাষিক এআই বাজার সহকারী।'
            : 'Wholesale-to-retail gap analytics, statistical anomaly detection, and bilingual Gemini market assistant.'}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Column: Gap Bar Chart + Anomaly Detector */}
        <div className="space-y-5 lg:col-span-6">
          {/* Top 3 Wholesale-to-Retail Gap Bar Chart */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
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
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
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

        {/* Right Column: Bilingual AI Market Assistant */}
        <section className="flex h-[580px] flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827] lg:col-span-6">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-400">
                <Bot className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  {isBn ? 'দ্বিভাষিক এআই বাজার সহকারী' : 'Bilingual AI Market Assistant'}
                </h2>
                <p className="text-xs text-[#475569] dark:text-slate-400">
                  {getActiveGeminiKey()
                    ? 'Gemini 2.5 Flash (Active)'
                    : isBn
                      ? 'লোকাল স্ট্যাটিসটিক্যাল ইঞ্জিন (ফলব্যাক সক্রিয়)'
                      : 'Local Statistical Engine (Auto-Fallback)'}
                </p>
              </div>
            </div>
            <Sparkles className="h-4 w-4 text-[#D97706]" />
          </div>

          {/* Quick Prompt Chips */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((chip) => (
              <button
                key={chip.text}
                onClick={() => handleSend(chip.text)}
                className="rounded-lg border border-slate-200 bg-[#F8FAFC] px-2.5 py-1 text-left text-[11px] font-medium text-[#475569] transition hover:border-[#059669] hover:text-[#059669] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-emerald-500"
              >
                {chip.text}
              </button>
            ))}
          </div>

          {/* Chat Thread */}
          <div className="mt-3 flex-1 space-y-3 overflow-y-auto pr-1">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-line rounded-xl px-3.5 py-2.5 text-xs leading-relaxed sm:text-sm ${
                    msg.sender === 'user'
                      ? 'bg-[#059669] text-white'
                      : 'border border-slate-200 bg-[#F8FAFC] text-[#0F172A] dark:border-slate-800 dark:bg-slate-900 dark:text-[#F8FAFC]'
                  }`}
                >
                  {msg.text}
                  {msg.sender === 'assistant' && msg.engine && (
                    <div className="mt-1.5 text-[10px] font-medium opacity-60">
                      {msg.engine === 'gemini' ? 'Gemini 2.5 Flash' : 'AgriPulse Statistical Engine'}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {isSending && (
              <div className="text-xs text-[#475569] dark:text-slate-400">
                {isBn ? 'বিশ্লেষণ করা হচ্ছে...' : 'Analyzing market data...'}
              </div>
            )}
          </div>

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="mt-3 flex items-center gap-2 border-t border-slate-200 pt-3 dark:border-slate-800"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                isBn
                  ? 'বাংলা বা ইংরেজিতে বাজার প্রশ্ন লিখুন...'
                  : 'Ask in English or বাংলা about prices, profit, or anomalies...'
              }
              className="flex-1 rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] focus:border-[#059669] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
            />
            <button
              type="submit"
              disabled={isSending || !input.trim()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#059669] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#047857] disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">{isBn ? 'পাঠান' : 'Send'}</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};
