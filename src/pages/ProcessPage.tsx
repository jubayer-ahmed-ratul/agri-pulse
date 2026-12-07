import React, { useState } from 'react';
import {
  Activity,
  ArrowRight,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  Database,
  Layers,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  ShoppingBasket,
  Snowflake,
  Sprout,
  Store,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PublicNavbar } from '../components/PublicNavbar';
import { PublicFooter } from '../components/PublicFooter';

interface PipelineStage {
  id: string;
  numEn: string;
  numBn: string;
  titleEn: string;
  titleBn: string;
  subtitleEn: string;
  subtitleBn: string;
  actorsEn: string;
  actorsBn: string;
  descriptionEn: string;
  descriptionBn: string;
  inputLabelEn: string;
  inputLabelBn: string;
  inputValueEn: string;
  inputValueBn: string;
  processLabelEn: string;
  processLabelBn: string;
  processValueEn: string;
  processValueBn: string;
  outputLabelEn: string;
  outputLabelBn: string;
  outputValueEn: string;
  outputValueBn: string;
  safeguardsEn: string[];
  safeguardsBn: string[];
  icon: React.FC<{ className?: string }>;
}

const PIPELINE_STAGES: PipelineStage[] = [
  {
    id: 'capture',
    numEn: '01',
    numBn: '০১',
    titleEn: 'Field Price Capture',
    titleBn: 'মাঠ পর্যায়ের মূল্য সংগ্রহ',
    subtitleEn: 'Verified Agent Entries & CSV Ingestion',
    subtitleBn: 'এজেন্ট রিপোর্ট ও সিএসভি ডেটা সংগ্রহ',
    actorsEn: 'Market Field Agents & Admins',
    actorsBn: 'বাজার এজেন্ট ও অ্যাডমিন',
    descriptionEn:
      'Field agents stationed at regional wholesale and retail hubs record daily prices directly from morning auctions or upload validated CSV batches into the central PostgreSQL store.',
    descriptionBn:
      'আঞ্চলিক পাইকারি ও খুচরা বাজারের এজেন্টরা সকালের নিলাম থেকে সরাসরি দৈনিক দাম জমা দেন অথবা যাচাইকৃত সিএসভি ফাইল কেন্দ্রীয় ডেটাবেসে আপলোড করেন।',
    inputLabelEn: 'Raw Field Entry',
    inputLabelBn: 'মাঠ পর্যায়ের কাঁচা তথ্য',
    inputValueEn: 'Karwan Bazar · Onion · W: ৳72/kg · R: ৳88/kg',
    inputValueBn: 'কারওয়ান বাজার · পেঁয়াজ · পাইকারি: ৳৭২/কেজি · খুচরা: ৳৮৮/কেজি',
    processLabelEn: 'Schema Validation',
    processLabelBn: 'স্কিমা ও ফরম্যাট যাচাই',
    processValueEn: 'Positive numeric check + 64-district hub ID match',
    processValueBn: 'সঠিক সংখ্যা যাচাই + ৬৪ জেলার বাজার আইডি মিলিয়ে দেখা',
    outputLabelEn: 'Normalized Record',
    outputLabelBn: 'সংরক্ষিত রেকর্ড',
    outputValueEn: 'Timestamped live price row synced across all portals',
    outputValueBn: 'সব ড্যাশবোর্ডে তাৎক্ষণিক লাইভ মূল্য রেকর্ড সিঙ্ক',
    safeguardsEn: [
      'Strict CSV size (< 2 MB) & row (< 5,000) limits',
      'XSS & HTML tag sanitization on every input',
      'Duplicate market-commodity-date upsert protection',
    ],
    safeguardsBn: [
      'সিএসভি ফাইল (< ২ এমবি) ও সারি (< ৫,০০০) সীমা নিয়ন্ত্রণ',
      'প্রতিটি ইনপুটে নিরাপত্তা ও টেক্সট স্যানিটাইজেশন',
      'একই তারিখ ও পণ্যের ডুপ্লিকেট এন্ট্রি প্রতিরোধ',
    ],
    icon: ClipboardCheck,
  },
  {
    id: 'verification',
    numEn: '02',
    numBn: '০২',
    titleEn: 'Anomaly & Quality Verification',
    titleBn: 'অসঙ্গতি ও মান যাচাই',
    subtitleEn: '14-Day Rolling Baseline & >25% Spike Guard',
    subtitleBn: '১৪-দিনের গড় তুলনা ও >২৫% স্পাইক সতর্কতা',
    actorsEn: 'Automated Statistical Engine & Admins',
    actorsBn: 'স্বয়ংক্রিয় বিশ্লেষণ ইঞ্জিন ও অ্যাডমিন',
    descriptionEn:
      'Every incoming price record is automatically compared against the 14-day rolling average for that exact market and commodity. Sudden >25% spikes or excessive wholesale-to-retail spreads are flagged immediately.',
    descriptionBn:
      'প্রতিটি নতুন মূল্য এন্ট্রি ওই বাজার ও পণ্যের ১৪-দিনের চলমান গড়ের সাথে তুলনা করা হয়। হঠাৎ ২৫%-এর বেশি মূল্যবৃদ্ধি বা অতিরিক্ত মধ্যস্বত্বভোগী ব্যবধান সাথে সাথেই সতর্কতা হিসেবে চিহ্নিত হয়।',
    inputLabelEn: '14-Day Baseline vs. Today',
    inputLabelBn: '১৪-দিনের গড় বনাম আজকের দর',
    inputValueEn: 'Baseline: ৳44/kg → Reported Retail: ৳60/kg',
    inputValueBn: '১৪-দিনের গড়: ৳৪৪/কেজি → নতুন খুচরা: ৳৬০/কেজি',
    processLabelEn: 'Variance Calculation',
    processLabelBn: 'মূল্য ব্যবধান গণনা',
    processValueEn: '+36.4% above rolling average (>25% threshold triggered)',
    processValueBn: 'চলমান গড়ের চেয়ে +৩৬.৪% বেশি (>২৫% থ্রেশহোল্ড অতিক্রম)',
    outputLabelEn: 'Verified Alert Flag',
    outputLabelBn: 'সতর্কতা ফ্ল্যাগ প্রকাশ',
    outputValueEn: 'Highlighted on Spike Monitor & Admin Review Queue',
    outputValueBn: 'মূল্য স্পাইক মনিটর ও অ্যাডমিন পর্যালোচনায় প্রদর্শন',
    safeguardsEn: [
      'Objective >25% threshold eliminates subjective guesswork',
      'Cross-checks wholesale vs. retail markup percentage',
      'Consumer overcharge reports linked directly to flagged hubs',
    ],
    safeguardsBn: [
      'সুনির্দিষ্ট >২৫% থ্রেশহোল্ড নিরপেক্ষ সতর্কতা নিশ্চিত করে',
      'পাইকারি বনাম খুচরা দরের শতকরা ব্যবধান যাচাই',
      'ভোক্তাদের অতিরিক্ত দাম অভিযোগ সরাসরি বাজারের সাথে যুক্ত',
    ],
    icon: ShieldAlert,
  },
  {
    id: 'engine',
    numEn: '03',
    numBn: '০৩',
    titleEn: 'Net Profit & Nearest Market Engine',
    titleBn: 'নিট মুনাফা ও নিকটতম বাজার ইঞ্জিন',
    subtitleEn: '64-District Haversine Distance & Transport Math',
    subtitleBn: '৬৪ জেলার দূরত্ব ও পরিবহন খরচ হিসাব',
    actorsEn: 'Farmers & Everyday Buyers',
    actorsBn: 'কৃষক ও সাধারণ ক্রেতা',
    descriptionEn:
      'For farmers, the engine deducts origin-to-market transport and handling costs from gross wholesale revenue across neighboring divisions. For buyers, it computes Haversine distance across all 64 districts to surface the nearest and cheapest retail hubs.',
    descriptionBn:
      'কৃষকদের জন্য নিজ জেলা থেকে আশেপাশের বাজারের পরিবহন ও হ্যান্ডলিং খরচ বাদ দিয়ে প্রকৃত নিট মুনাফা হিসাব করা হয়। ক্রেতাদের জন্য ৬৪ জেলার দূরত্ব বিশ্লেষণ করে নিকটতম ও সাশ্রয়ী বাজার দেখানো হয়।',
    inputLabelEn: 'Farmer / Buyer Context',
    inputLabelBn: 'কৃষক / ক্রেতার অবস্থান ও পরিমাণ',
    inputValueEn: 'Bogura · 500 kg Potato · Transport: ৳1.8/kg',
    inputValueBn: 'বগুড়া · ৫০০ কেজি আলু · গাড়িভাড়া: ৳১.৮/কেজি',
    processLabelEn: 'Net Return & Proximity',
    processLabelBn: 'নিট আয় ও দূরত্ব বিশ্লেষণ',
    processValueEn: 'Gross ৳19,500 − Transport ৳900 across nearby hubs',
    processValueBn: 'মোট বিক্রয় ৳১৯,৫০০ − পরিবহন ৳৯০০ (নিকটবর্তী বাজার)',
    outputLabelEn: 'Optimal Decision',
    outputLabelBn: 'সেরা সিদ্ধান্ত',
    outputValueEn: 'Mahasthangarh Bazar ranked #1 (৳18,600 net profit)',
    outputValueBn: 'মহাস্থানগড় বাজার ১ম স্থান (৳১৮,৬০০ নিট লাভ)',
    safeguardsEn: [
      'Zero external geocoding latency — instant 64-district lookup',
      'Automatic adjacent-division fallback when local hub is unmapped',
      'Cold storage shrinkage & fee simulation for hold-vs-sell choices',
    ],
    safeguardsBn: [
      'তাৎক্ষণিক ৬৪ জেলা লোকাল লুকআপ—কোনো বিলম্ব নেই',
      'স্থানীয় বাজার না থাকলে স্বয়ংক্রিয়ভাবে পাশের বিভাগের বাজার প্রদর্শন',
      'সংরক্ষণ বনাম তাৎক্ষণিক বিক্রির লাভ-ক্ষতি তুলনা সুবিধা',
    ],
    icon: Calculator,
  },
  {
    id: 'dashboards',
    numEn: '04',
    numBn: '০৪',
    titleEn: 'Actionable Role Dashboards',
    titleBn: 'ভূমিকাভিত্তিক কার্যকর ড্যাশবোর্ড',
    subtitleEn: 'Tailored Tools + Bilingual AI Market Advisor',
    subtitleBn: 'স্বতন্ত্র টুলস ও দ্বিভাষিক এআই বাজার পরামর্শদাতা',
    actorsEn: 'All 4 Ecosystem Roles',
    actorsBn: 'সকল ৪টি ভূমিকা',
    descriptionEn:
      'Verified insights flow instantly into four dedicated portals—Farmer, Consumer, Market Agent, and Admin—alongside a live-data-grounded bilingual AI assistant that answers market questions in English or বাংলা.',
    descriptionBn:
      'যাচাইকৃত তথ্য সাথে সাথেই কৃষক, ক্রেতা, এজেন্ট এবং অ্যাডমিনের ৪টি আলাদা পোর্টালে পৌঁছে যায়—সাথে থাকে লাইভ ডেটা-ভিত্তিক বাংলা ও ইংরেজি এআই বাজার পরামর্শদাতা।',
    inputLabelEn: 'Role & Language Context',
    inputLabelBn: 'ভূমিকা ও ভাষা নির্বাচন',
    inputValueEn: 'Active Role: Consumer · District: Dinajpur · BN/EN',
    inputValueBn: 'ভূমিকা: ক্রেতা · জেলা: দিনাজপুর · বাংলা/ইংরেজি',
    processLabelEn: 'Role-Gated Rendering',
    processLabelBn: 'ভূমিকাভিত্তিক তথ্য প্রদর্শন',
    processValueEn: 'Basket optimizer + nearest market + target price alerts',
    processValueBn: 'বাজার কার্ট অপটিমাইজার + নিকটতম বাজার + মূল্য সতর্কতা',
    outputLabelEn: 'Measurable Impact',
    outputLabelBn: 'বাস্তব ফলাফল',
    outputValueEn: '৳340+ average basket savings & higher farmer margins',
    outputValueBn: 'গড়ে ৳৩৪০+ বাজার সাশ্রয় এবং কৃষকের ন্যায্য মুনাফা বৃদ্ধি',
    safeguardsEn: [
      'Strict role-based route protection across dashboards',
      '8s AbortController timeout with instant statistical fallback',
      'Zero mixed-language leakage across EN & বাংলা modes',
    ],
    safeguardsBn: [
      'প্রতিটি ড্যাশবোর্ডে নিরাপদ ভূমিকাভিত্তিক অ্যাক্সেস নিয়ন্ত্রণ',
      '৮ সেকেন্ড টাইমআউট ও স্বয়ংক্রিয় লোকাল ফলব্যাক সুরক্ষা',
      'বাংলা ও ইংরেজি মোডে সম্পূর্ণ নির্ভুল ভাষা সমন্বয়',
    ],
    icon: Layers,
  },
];

export const ProcessPage: React.FC = () => {
  const { navigate, language, markets, priceRecords } = useApp();
  const isBn = language === 'bn';
  const [activeStageIdx, setActiveStageIdx] = useState<number>(0);

  const activeStage = PIPELINE_STAGES[activeStageIdx] ?? PIPELINE_STAGES[0];
  const ActiveStageIcon = activeStage.icon;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] dark:bg-[#0B1120] dark:text-[#F8FAFC]">
      <PublicNavbar />

      <main className="space-y-24 pb-20 pt-6">
        {/* Section 1: Storytelling Hero Banner */}
        <section className="mx-auto w-11/12 max-w-11/12">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#071617] via-[#0B2D2A] to-[#0F5C51] p-8 text-white shadow-xl sm:p-12 lg:p-16">
            <div className="max-w-3xl">
              <span className="inline-flex items-center rounded-full border border-emerald-400/30 bg-white/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-emerald-200">
                {isBn ? 'এগ্রিপালস কার্যপ্রণালী' : 'THE AGRIPULSE METHODOLOGY'}
              </span>
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl sm:leading-[1.12]">
                {isBn
                  ? 'মাঠ পর্যায়ের কাঁচা বাজারদর যেভাবে ৬৪ জেলায় ন্যায্য সিদ্ধান্তে পরিণত হয়'
                  : 'How Raw Field Prices Become Fair Decisions Across 64 Districts'}
              </h1>
              <p className="mt-4 text-sm leading-relaxed text-emerald-50/90 sm:text-lg">
                {isBn
                  ? 'তথ্য সংগ্রহ থেকে শুরু করে অসঙ্গতি যাচাই এবং পরিবহন-সমন্বিত নিট লাভ হিসাব—AgriPulse-এর প্রতিটি ধাপ কৃষক ও ক্রেতার জন্য স্বচ্ছতা নিশ্চিত করতে তৈরি।'
                  : 'From grassroots field capture to automated spike guardrails and transport-adjusted profit math, every stage of AgriPulse turns fragmented prices into clear decisions.'}
              </p>

              {/* Live Summary Pills */}
              <div className="mt-7 flex flex-wrap gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur">
                  <MapPin className="h-3.5 w-3.5 text-emerald-300" />
                  <span>{isBn ? '৬৪ জেলা কভারেজ' : '64 Districts'}</span>
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur">
                  <Layers className="h-3.5 w-3.5 text-emerald-300" />
                  <span>{isBn ? '৪টি সংযুক্ত ভূমিকা' : '4 Connected Roles'}</span>
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur">
                  <Activity className="h-3.5 w-3.5 text-emerald-300" />
                  <span>{isBn ? '< ১ মিনিটে লাইভ সিঙ্ক' : '< 1 Min Live Sync'}</span>
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Interactive 4-Stage End-to-End Pipeline */}
        <section className="mx-auto w-11/12 max-w-11/12">
          <div className="max-w-2xl">
            <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#059669] dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-400">
              {isBn ? 'ইন্টারেক্টিভ ডেটা পাইপলাইন' : 'INTERACTIVE 4-STAGE PIPELINE'}
            </span>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] sm:text-3xl">
              {isBn
                ? 'ধাপে ধাপে ক্লিক করে সিস্টেমের ভেতরের প্রক্রিয়া দেখুন'
                : 'Explore Each Stage of the Price Intelligence Pipeline'}
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Clickable Stage Switcher */}
            <div className="space-y-3 lg:col-span-5">
              {PIPELINE_STAGES.map((stage, idx) => {
                const Icon = stage.icon;
                const isActive = idx === activeStageIdx;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => setActiveStageIdx(idx)}
                    className={`flex w-full items-start gap-3.5 rounded-2xl border p-4 text-left transition-all ${
                      isActive
                        ? 'border-[#059669] bg-emerald-50/70 shadow-md dark:border-emerald-500 dark:bg-emerald-950/35'
                        : 'border-slate-200 bg-white hover:border-emerald-200 hover:bg-slate-50/80 dark:border-slate-800 dark:bg-[#111827] dark:hover:border-emerald-900'
                    }`}
                  >
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition ${
                        isActive
                          ? 'bg-[#059669] text-white'
                          : 'bg-emerald-50 text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-400'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#059669] dark:text-emerald-400">
                          {isBn ? `ধাপ ${stage.numBn}` : `Stage ${stage.numEn}`}
                        </span>
                        {isActive && (
                          <span className="rounded-full bg-[#059669] px-2 py-0.5 text-[10px] font-bold text-white">
                            {isBn ? 'সক্রিয়' : 'Active'}
                          </span>
                        )}
                      </div>
                      <h3 className="mt-0.5 text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC] sm:text-base">
                        {isBn ? stage.titleBn : stage.titleEn}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#475569] dark:text-slate-400">
                        {isBn ? stage.subtitleBn : stage.subtitleEn}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Dynamic Detail Showcase Panel */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#111827] sm:p-8 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#064E3B] text-white">
                    <ActiveStageIcon className="h-5 w-5" />
                  </span>
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-[#059669] dark:text-emerald-400">
                      {isBn
                        ? `ধাপ ${activeStage.numBn} · ${activeStage.actorsBn}`
                        : `Stage ${activeStage.numEn} · ${activeStage.actorsEn}`}
                    </div>
                    <h3 className="text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC] sm:text-xl">
                      {isBn ? activeStage.titleBn : activeStage.titleEn}
                    </h3>
                  </div>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#475569] dark:text-slate-300">
                {isBn ? activeStage.descriptionBn : activeStage.descriptionEn}
              </p>

              {/* Real Input -> Process -> Output Transformation */}
              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 dark:border-slate-800 dark:bg-slate-900">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#475569] dark:text-slate-400">
                    {isBn ? activeStage.inputLabelBn : activeStage.inputLabelEn}
                  </div>
                  <div className="mt-1.5 text-xs font-semibold leading-relaxed text-[#0F172A] dark:text-[#F8FAFC]">
                    {isBn ? activeStage.inputValueBn : activeStage.inputValueEn}
                  </div>
                </div>

                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 dark:border-emerald-900/60 dark:bg-emerald-950/30">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#047857] dark:text-emerald-400">
                    {isBn ? activeStage.processLabelBn : activeStage.processLabelEn}
                  </div>
                  <div className="mt-1.5 text-xs font-semibold leading-relaxed text-[#0F172A] dark:text-[#F8FAFC]">
                    {isBn ? activeStage.processValueBn : activeStage.processValueEn}
                  </div>
                </div>

                <div className="rounded-xl border border-[#059669]/40 bg-[#064E3B] p-3.5 text-white">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-200">
                    {isBn ? activeStage.outputLabelBn : activeStage.outputLabelEn}
                  </div>
                  <div className="mt-1.5 text-xs font-semibold leading-relaxed text-white">
                    {isBn ? activeStage.outputValueBn : activeStage.outputValueEn}
                  </div>
                </div>
              </div>

              {/* Key Safeguards */}
              <div className="mt-6 border-t border-slate-200 pt-4 dark:border-slate-800">
                <div className="text-xs font-bold uppercase tracking-wider text-[#475569] dark:text-slate-400">
                  {isBn ? 'মূল নিরাপত্তা ও নির্ভরযোগ্যতা' : 'Key Safeguards & Guarantees'}
                </div>
                <ul className="mt-3 space-y-2">
                  {(isBn ? activeStage.safeguardsBn : activeStage.safeguardsEn).map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2 text-xs font-medium text-[#0F172A] dark:text-slate-200"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#059669]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Zig-Zag Deep-Dive Storytelling Chapters */}
        <section className="mx-auto w-11/12 max-w-11/12 space-y-16">
          {/* Chapter 1: Left Narrative, Right Live Data Card */}
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-6">
              <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#059669] dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-400">
                {isBn ? 'অধ্যায় ০১' : 'CHAPTER 01'}
              </span>
              <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] sm:text-3xl">
                {isBn ? 'মাঠ পর্যায় থেকে সরাসরি তথ্য সংগ্রহ' : 'Grassroots Data Collection'}
              </h2>
              <p className="text-sm leading-relaxed text-[#475569] dark:text-slate-300 sm:text-base">
                {isBn
                  ? 'দেশের প্রতিটি বড় পাইকারি মোকাম ও স্থানীয় খুচরা বাজারে আমাদের মাঠ এজেন্টরা মোবাইল বা সিএসভি ফরম্যাটে দৈনিক দাম নথিভুক্ত করেন। এতে কোনো অনুমান নয়, বরং বাস্তব লেনদেনের দাম সিস্টেমে আসে।'
                  : 'Verified Market Agents submit daily wholesale and retail rates via mobile forms or validated CSV batches directly from regional hubs—capturing real auction prices rather than delayed estimates.'}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#111827] lg:col-span-6">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#059669]">
                  <Database className="h-4 w-4" />
                  <span>{isBn ? 'লাইভ এজেন্ট ইনজেশন ফিড' : 'Live Agent Ingestion Feed'}</span>
                </div>
                <span className="tabular-nums rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-300">
                  {priceRecords.length} {isBn ? 'টি রেকর্ড' : 'Records'}
                </span>
              </div>
              <div className="mt-4 space-y-2.5 text-xs">
                <div className="flex items-center justify-between rounded-xl bg-[#F8FAFC] px-3.5 py-2.5 dark:bg-slate-900">
                  <span className="font-semibold">
                    {isBn ? 'কারওয়ান বাজার · পেঁয়াজ' : 'Karwan Bazar · Onion'}
                  </span>
                  <span className="tabular-nums font-bold text-[#059669]">
                    {isBn ? 'পাইকারি ৳৭২ · খুচরা ৳৮৮' : 'W: ৳72 · R: ৳88'}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-[#F8FAFC] px-3.5 py-2.5 dark:bg-slate-900">
                  <span className="font-semibold">
                    {isBn ? 'মহাস্থানগড় · আলু' : 'Mahasthangarh · Potato'}
                  </span>
                  <span className="tabular-nums font-bold text-[#059669]">
                    {isBn ? 'পাইকারি ৳৩৬ · খুচরা ৳৪৫' : 'W: ৳36 · R: ৳45'}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-[#F8FAFC] px-3.5 py-2.5 dark:bg-slate-900">
                  <span className="font-semibold">
                    {isBn ? 'দিনাজপুর বাহাদুর · মিনিকেট চাল' : 'Dinajpur Bahadur · Miniket Rice'}
                  </span>
                  <span className="tabular-nums font-bold text-[#059669]">
                    {isBn ? 'পাইকারি ৳৬৪ · খুচরা ৳৭২' : 'W: ৳64 · R: ৳72'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Chapter 2: Left Visual Monitor Card, Right Narrative */}
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="order-2 rounded-2xl border border-slate-200 bg-[#064E3B] p-6 text-white shadow-md lg:order-1 lg:col-span-6">
              <div className="flex items-center justify-between border-b border-white/15 pb-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-200">
                  <ShieldCheck className="h-4 w-4" />
                  <span>{isBn ? 'স্পাইক সুরক্ষা মনিটর' : 'Spike Guardrail Monitor'}</span>
                </div>
                <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold text-white">
                  {isBn ? '>২৫% থ্রেশহোল্ড' : '>25% Threshold'}
                </span>
              </div>
              <div className="mt-4 space-y-3 text-xs">
                <div className="rounded-xl bg-white/10 p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold">
                      {isBn ? '১৪-দিনের গড় তুলনা' : '14-Day Baseline Comparison'}
                    </span>
                    <span className="font-bold text-emerald-200">
                      {isBn ? 'সক্রিয়' : 'Active'}
                    </span>
                  </div>
                  <p className="mt-1 text-emerald-100/80">
                    {isBn
                      ? 'প্রতিটি বাজারের ঐতিহাসিক গড় মূল্যের সাথে আজকের দর স্বয়ংক্রিয়ভাবে যাচাই হয়।'
                      : 'Each submission is checked against that hub’s rolling 14-day baseline.'}
                  </p>
                </div>
                <div className="rounded-xl border border-red-300/30 bg-red-950/40 p-3.5">
                  <div className="flex items-center justify-between font-bold text-red-200">
                    <span>{isBn ? 'অস্বাভাবিক মূল্যবৃদ্ধি সতর্কতা' : 'Abnormal Spike Flagged'}</span>
                    <span className="tabular-nums">+31%</span>
                  </div>
                  <p className="mt-1 text-red-100/80">
                    {isBn
                      ? 'মধ্যস্বত্বভোগীর অস্বাভাবিক মার্জিন ও ভুয়া দর তাৎক্ষণিকভাবে আলাদা করা হয়।'
                      : 'Artificial middleman markups and outlier entries are isolated immediately.'}
                  </p>
                </div>
              </div>
            </div>

            <div className="order-1 space-y-4 lg:order-2 lg:col-span-6">
              <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#059669] dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-400">
                {isBn ? 'অধ্যায় ০২' : 'CHAPTER 02'}
              </span>
              <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] sm:text-3xl">
                {isBn ? 'স্বয়ংক্রিয় মূল্য অসঙ্গতি সুরক্ষা' : 'Automated Anomaly Guardrails'}
              </h2>
              <p className="text-sm leading-relaxed text-[#475569] dark:text-slate-300 sm:text-base">
                {isBn
                  ? 'কৃত্রিম সংকট বা ভুল ডেটা এন্ট্রি রুখতে AgriPulse ১৪-দিনের গড় মূল্যের সাথে প্রতিটি দরের তুলনা করে। ২৫%-এর বেশি হঠাৎ মূল্যবৃদ্ধি ঘটলেই সিস্টেম তা সতর্কতা হিসেবে চিহ্নিত করে।'
                  : 'To prevent artificial price manipulation and erroneous entries, AgriPulse flags any >25% spike above the 14-day rolling average and surfaces wholesale-to-retail spreads transparently.'}
              </p>
            </div>
          </div>

          {/* Chapter 3: Left Narrative, Right Profit/Savings Preview Card */}
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-6">
              <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#059669] dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-400">
                {isBn ? 'অধ্যায় ০৩' : 'CHAPTER 03'}
              </span>
              <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] sm:text-3xl">
                {isBn
                  ? 'কৃষক ও ক্রেতা—উভয় প্রান্তের ক্ষমতায়ন'
                  : 'Empowering Both Ends of the Chain'}
              </h2>
              <p className="text-sm leading-relaxed text-[#475569] dark:text-slate-300 sm:text-base">
                {isBn
                  ? 'একই তথ্য থেকে কৃষকরা গাড়িভাড়া বাদে সর্বোচ্চ নিট মুনাফার বাজার বেছে নেন, আর ক্রেতারা নিজেদের জেলায় সবচেয়ে কাছের ও সাশ্রয়ী বাজার খুঁজে অর্থ সাশ্রয় করেন।'
                  : 'The same verified data helps farmers maximize net profit after transport costs while enabling everyday buyers to discover the nearest affordable retail market in their district.'}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 dark:border-emerald-900/60 dark:bg-emerald-950/30">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#059669]">
                  <TrendingUp className="h-4 w-4" />
                  <span>{isBn ? 'কৃষকের নিট লাভ' : 'Farmer Net Profit'}</span>
                </div>
                <div className="tabular-nums mt-3 text-2xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                  {isBn ? '+৳৩,৪৫০ বাড়তি' : '+৳3,450 Gain'}
                </div>
                <p className="mt-1 text-xs text-[#475569] dark:text-slate-400">
                  {isBn
                    ? '৫০০ কেজিতে গাড়িভাড়া বাদে সেরা বাজার নির্বাচন'
                    : 'Transport-adjusted comparison on 500 kg harvest'}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0F766E] dark:text-teal-300">
                  <Store className="h-4 w-4" />
                  <span>{isBn ? 'ক্রেতার সাশ্রয়' : 'Buyer Savings'}</span>
                </div>
                <div className="tabular-nums mt-3 text-2xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                  {isBn ? '৳৩৪০/ঝুড়ি সাশ্রয়' : '৳340 Saved/Basket'}
                </div>
                <p className="mt-1 text-xs text-[#475569] dark:text-slate-400">
                  {isBn
                    ? '৬৪ জেলার নিকটতম ও সস্তা বাজারের তুলনা'
                    : 'Nearest-market discovery across 64 districts'}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Smart Decision Engines in Action (3 Real-World Outcome Cards) */}
        <section className="mx-auto w-11/12 max-w-11/12">
          <div>
            <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#059669] dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-400">
              {isBn ? 'বাস্তব প্রভাব ও উদাহরণ' : 'REAL-WORLD DECISION OUTCOMES'}
            </span>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] sm:text-3xl">
              {isBn ? 'বাস্তব সিদ্ধান্তে স্মার্ট বিশ্লেষণ' : 'Smart Decision Engines in Action'}
            </h2>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
            {/* Card 1 — Best Market Selection (Farmer) */}
            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg dark:border-slate-800 dark:bg-[#111827] dark:hover:border-emerald-800">
              <div>
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-400">
                  <Calculator className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  {isBn ? 'সেরা বাজার নির্বাচন (কৃষক)' : 'Best Market Selection (Farmer)'}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#475569] dark:text-slate-400">
                  {isBn
                    ? 'করিডোর পরিবহন খরচ বাদ দিয়ে আঞ্চলিক বাজারগুলোকে সর্বোচ্চ থেকে সর্বনিম্ন নিট লাভ অনুযায়ী সাজায়।'
                    : 'Ranks regional markets from highest to lowest net return after factoring in corridor transport costs.'}
                </p>
              </div>
              <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3.5 py-2.5 text-xs font-bold text-[#047857] dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                {isBn
                  ? '৫০০ কেজি আলু • পরিবহন খরচ বাদে → +৳৪,২০০ নিট লাভ'
                  : '500 kg Potato • Transport Deducted → +৳4,200 Net Gain'}
              </div>
            </div>

            {/* Card 2 — Hold-or-Sell Timing (Cold Storage) */}
            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg dark:border-slate-800 dark:bg-[#111827] dark:hover:border-emerald-800">
              <div>
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-[#047857] dark:bg-emerald-950/60 dark:text-emerald-400">
                  <Snowflake className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  {isBn ? 'সংরক্ষণ বনাম বিক্রি সময় (কোল্ড স্টোরেজ)' : 'Hold-or-Sell Timing (Cold Storage)'}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#475569] dark:text-slate-400">
                  {isBn
                    ? 'সাপ্তাহিক কোল্ড স্টোরেজ ভাড়া ও প্রাকৃতিক ওজন হ্রাস হিসাব করে অফ-সিজন সম্ভাব্য দামের সাথে তুলনা করে।'
                    : 'Weighs weekly cold storage fees and natural weight loss against projected off-season market prices.'}
                </p>
              </div>
              <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3.5 py-2.5 text-xs font-bold text-[#047857] dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                {isBn
                  ? '৩০ দিন সংরক্ষণ • ভাড়া ও ওজন সমন্বয় → +১৮% বাড়তি আয়'
                  : '30-Day Storage • Fee & Shrinkage Adjusted → +18% Margin'}
              </div>
            </div>

            {/* Card 3 — Nearest & Cheapest Basket (Consumer) */}
            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg dark:border-slate-800 dark:bg-[#111827] dark:hover:border-emerald-800">
              <div>
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-[#0F766E] dark:bg-teal-950/60 dark:text-teal-300">
                  <ShoppingBasket className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  {isBn ? 'নিকটতম ও সাশ্রয়ী বাজার ঝুড়ি (ক্রেতা)' : 'Nearest & Cheapest Basket (Consumer)'}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#475569] dark:text-slate-400">
                  {isBn
                    ? 'আশেপাশের বাজারগুলোতে আপনার নিত্যপণ্যের তালিকা যাচাই করে পরিবারের প্রকৃত অর্থ সাশ্রয় দেখায়।'
                    : 'Evaluates your multi-item grocery list across nearby markets to surface exact household savings.'}
                </p>
              </div>
              <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3.5 py-2.5 text-xs font-bold text-[#0F766E] dark:border-teal-900/60 dark:bg-teal-950/40 dark:text-teal-300">
                {isBn
                  ? '৫ পণ্যের বাজার তালিকা • নিকটস্থ বাজার → ৳৩৪০ সাশ্রয়'
                  : '5-Item Grocery List • Nearest District Hub → Save ৳340'}
              </div>
            </div>
          </div>
        </section>

        {/* Section 5: Closing CTA Banner */}
        <section className="mx-auto w-11/12 max-w-11/12">
          <div className="flex flex-col justify-between gap-6 rounded-3xl bg-gradient-to-r from-[#071617] via-[#0B2D2A] to-[#0F5C51] p-8 text-white shadow-xl sm:p-12 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-300">
                <Sprout className="h-4 w-4" />
                <span>{isBn ? 'লাইভ প্ল্যাটফর্ম দেখুন' : 'EXPERIENCE AGRIPULSE LIVE'}</span>
              </div>
              <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                {isBn
                  ? `বর্তমানে ${markets.length}টি বাজার এবং ${priceRecords.length}টি লাইভ মূল্য রেকর্ড সক্রিয় রয়েছে।`
                  : `Tracking ${markets.length} active markets and ${priceRecords.length} live price records.`}
              </h2>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate('/markets')}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#0F172A] shadow-md transition hover:bg-emerald-50"
              >
                <span>{isBn ? 'লাইভ বাজার তালিকা' : 'Explore Live Markets'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20"
              >
                <span>{isBn ? 'ড্যাশবোর্ডে প্রবেশ করুন' : 'Open Role Dashboards'}</span>
              </button>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
};
