import React, { useState } from 'react';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Layers,
  MapPin,
  ShieldCheck,
  Sprout,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PublicNavbar } from '../components/PublicNavbar';
import { PublicFooter } from '../components/PublicFooter';

const ABOUT_HERO_IMG =
  'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1800&q=80';

type PillarTabId = 'mission' | 'vision' | 'principles';

interface PillarTab {
  id: PillarTabId;
  labelEn: string;
  labelBn: string;
  headlineEn: string;
  headlineBn: string;
  bodyEn: string;
  bodyBn: string;
  highlightsEn: { title: string; desc: string }[];
  highlightsBn: { title: string; desc: string }[];
  icon: React.FC<{ className?: string }>;
}

const PILLAR_TABS: PillarTab[] = [
  {
    id: 'mission',
    labelEn: 'Our Mission',
    labelBn: 'আমাদের মিশন',
    headlineEn: 'Put Verified Market Intelligence in Every Farmer & Buyer’s Hands',
    headlineBn: 'প্রতিটি কৃষক ও ক্রেতার হাতে যাচাইকৃত বাজার তথ্য পৌঁছে দেওয়া',
    bodyEn:
      'Our mission is to eliminate information asymmetry across Bangladesh’s agricultural supply chain. By turning daily wholesale and retail observations into simple, transport-adjusted decisions, we empower farmers to earn more and help families spend less.',
    bodyBn:
      'বাংলাদেশের কৃষি সরবরাহ শৃঙ্খলের তথ্যের বৈষম্য দূর করাই আমাদের মূল লক্ষ্য। দৈনিক পাইকারি ও খুচরা দরের তথ্যকে পরিবহন-সমন্বিত সহজ সিদ্ধান্তে রূপান্তর করে আমরা কৃষকের ন্যায্য আয় এবং পরিবারের বাজার সাশ্রয় নিশ্চিত করি।',
    highlightsEn: [
      {
        title: '64-District Coverage',
        desc: 'Neighboring-division fallback ensures every district gets actionable comparisons.',
      },
      {
        title: 'Transport-Adjusted Profit',
        desc: 'Deducts real per-kg freight & handling costs before harvest leaves the farm.',
      },
      {
        title: 'Bilingual Accessibility',
        desc: 'Designed from day one for seamless বাংলা and English usage across mobile & desktop.',
      },
    ],
    highlightsBn: [
      {
        title: '৬৪ জেলা কভারেজ',
        desc: 'পাশের বিভাগের স্মার্ট ফলব্যাকসহ দেশের প্রতিটি জেলার জন্য কার্যকর তুলনা।',
      },
      {
        title: 'পরিবহন-সমন্বিত নিট লাভ',
        desc: 'ফসল খামার ছাড়ার আগেই গাড়িভাড়া ও অন্যান্য খরচ বাদ দিয়ে প্রকৃত লাভ হিসাব।',
      },
      {
        title: 'দ্বিভাষিক সহজলভ্যতা',
        desc: 'মোবাইল ও ডেস্কটপে সম্পূর্ণ বাংলা এবং ইংরেজি ভাষায় সহজ ব্যবহারের উপযোগী।',
      },
    ],
    icon: Sprout,
  },
  {
    id: 'vision',
    labelEn: 'Our Vision',
    labelBn: 'আমাদের ভিশন',
    headlineEn: 'A Fair, Data-Transparent Agricultural Economy for Bangladesh',
    headlineBn: 'বাংলাদেশের জন্য একটি ন্যায্য ও তথ্য-স্বচ্ছ কৃষি অর্থনীতি',
    bodyEn:
      'We envision an ecosystem where no smallholder farmer sells blindly below cost, no urban household is caught off guard by artificial price spikes, and regional market hubs operate with real-time digital accountability.',
    bodyBn:
      'আমরা এমন একটি কৃষি ব্যবস্থা গড়ে তুলতে চাই যেখানে কোনো ক্ষুদ্র কৃষক না জেনে কম দামে ফসল বিক্রি করবেন না, কোনো পরিবার কৃত্রিম মূল্যবৃদ্ধির শিকার হবে না এবং প্রতিটি বাজার ডিজিটাল স্বচ্ছতায় পরিচালিত হবে।',
    highlightsEn: [
      {
        title: 'Connected Regional Hubs',
        desc: 'Linking rural origin markets like Dinajpur and Bogura directly with urban demand.',
      },
      {
        title: 'Early Spike Resilience',
        desc: 'Detecting >25% anomalies early before shortages ripple across the country.',
      },
      {
        title: 'Sustainable Farmer Margins',
        desc: 'Strengthening rural livelihoods through predictable, data-backed selling.',
      },
    ],
    highlightsBn: [
      {
        title: 'সংযুক্ত আঞ্চলিক মোকাম',
        desc: 'দিনাজপুর ও বগুড়ার মতো উৎপাদন মোকামের সাথে শহরের বাজারের সরাসরি সংযোগ।',
      },
      {
        title: 'দ্রুত স্পাইক প্রতিরোধ',
        desc: 'সারাদেশে সংকট ছড়ানোর আগেই >২৫% অস্বাভাবিক মূল্যবৃদ্ধি শনাক্তকরণ।',
      },
      {
        title: 'টেকসই কৃষক আয়',
        desc: 'তথ্যনির্ভর বিক্রয়ের মাধ্যমে গ্রামীণ কৃষকদের টেকসই ও স্থিতিশীল আয় নিশ্চিত করা।',
      },
    ],
    icon: TrendingUp,
  },
  {
    id: 'principles',
    labelEn: 'Core Principles',
    labelBn: 'মূল নীতিমালা',
    headlineEn: 'Built on Data Integrity, Grounded Verification & Zero Guesswork',
    headlineBn: 'তথ্যের বিশুদ্ধতা, মাঠ পর্যায়ের যাচাই ও স্বচ্ছতার ওপর প্রতিষ্ঠিত',
    bodyEn:
      'Every number shown in AgriPulse—from wholesale spreads to anomaly alerts—is derived deterministically from tracked market records, backed by field verification and strict input validation.',
    bodyBn:
      'AgriPulse-এ প্রদর্শিত প্রতিটি সংখ্যা—পাইকারি ব্যবধান থেকে শুরু করে মূল্য স্পাইক সতর্কতা—সবই যাচাইকৃত বাজার রেকর্ড ও কঠোর ডেটা ভ্যালিডেশনের ওপর ভিত্তি করে তৈরি।',
    highlightsEn: [
      {
        title: 'Field-Verified Inputs',
        desc: 'Dedicated Market Agent portal for structured daily price submissions.',
      },
      {
        title: 'Objective Guardrails',
        desc: 'Automated 14-day rolling baseline checks flag outliers without bias.',
      },
      {
        title: 'Privacy & Security First',
        desc: 'Strict sanitization, role-gated access, and environment-protected API keys.',
      },
    ],
    highlightsBn: [
      {
        title: 'মাঠ পর্যায়ে যাচাইকৃত তথ্য',
        desc: 'এজেন্ট পোর্টালের মাধ্যমে সুশৃঙ্খল ও যাচাইকৃত দৈনিক বাজারদর সংগ্রহ।',
      },
      {
        title: 'নিরপেক্ষ সুরক্ষা মানদণ্ড',
        desc: '১৪-দিনের গড় তুলনার মাধ্যমে স্বয়ংক্রিয় ও পক্ষপাতহীন অসঙ্গতি শনাক্তকরণ।',
      },
      {
        title: 'নিরাপত্তা ও গোপনীয়তা',
        desc: 'কঠোর ইনপুট স্যানিটাইজেশন এবং ভূমিকাভিত্তিক নিরাপদ অ্যাক্সেস নিয়ন্ত্রণ।',
      },
    ],
    icon: ShieldCheck,
  },
];

export const AboutUs: React.FC = () => {
  const { navigate, language, markets, commodities, priceRecords } = useApp();
  const isBn = language === 'bn';
  const [activeTabId, setActiveTabId] = useState<PillarTabId>('mission');

  const activeTab = PILLAR_TABS.find((t) => t.id === activeTabId) ?? PILLAR_TABS[0];
  const ActiveTabIcon = activeTab.icon;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] dark:bg-[#0B1120] dark:text-[#F8FAFC]">
      <PublicNavbar />

      <main className="space-y-24 pb-20 pt-6">
        {/* Section 1: Storytelling Hero Banner */}
        <section className="mx-auto w-11/12 max-w-11/12">
          <div className="relative overflow-hidden rounded-3xl border border-slate-200/40 shadow-xl dark:border-slate-800">
            <img
              src={ABOUT_HERO_IMG}
              alt={isBn ? 'বাংলাদেশের কৃষি সম্প্রদায়' : 'Bangladeshi agricultural community'}
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#071617]/95 via-[#0B2D2A]/88 to-[#0F5C51]/75" />

            <div className="relative z-10 px-7 py-14 sm:px-12 sm:py-20 lg:px-16">
              <div className="max-w-3xl">
                <span className="inline-flex items-center rounded-full border border-emerald-400/30 bg-white/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-emerald-200">
                  {isBn ? 'আমাদের গল্প ও লক্ষ্য' : 'OUR STORY & MISSION'}
                </span>
                <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-[1.12]">
                  {isBn
                    ? 'বাংলাদেশের প্রতিটি জেলার জন্য স্বচ্ছ কৃষি বাজার গড়ে তোলা'
                    : 'Building Transparent Agricultural Markets for Every District in Bangladesh'}
                </h1>
                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-emerald-50/90 sm:text-lg">
                  {isBn
                    ? 'AgriPulse বিশ্বাস করে যে সঠিক বাজার তথ্য কোনো বিলাসিতা নয়—এটি প্রতিটি কৃষকের ন্যায্য আয় এবং প্রতিটি পরিবারের খাদ্য বাজেটের মৌলিক ভিত্তি।'
                    : 'AgriPulse believes that timely market intelligence is not a luxury—it is the foundation of fair farmer income and predictable household food budgets across Bangladesh.'}
                </p>

                {/* Live Impact Badges */}
                <div className="mt-7 flex flex-wrap gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur">
                    <MapPin className="h-3.5 w-3.5 text-emerald-300" />
                    <span>{isBn ? '৬৪ জেলা কভারেজ' : '64 Districts Covered'}</span>
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur">
                    <Layers className="h-3.5 w-3.5 text-emerald-300" />
                    <span>{isBn ? '৪টি সংযুক্ত ভূমিকা' : '4 Ecosystem Roles'}</span>
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur">
                    <Activity className="h-3.5 w-3.5 text-emerald-300" />
                    <span>{isBn ? 'তাৎক্ষণিক বাজার স্বচ্ছতা' : 'Real-Time Market Transparency'}</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Why We Built AgriPulse (Zig-Zag Storytelling Split) */}
        <section className="mx-auto w-11/12 max-w-11/12">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            {/* Left Column: Narrative Story */}
            <div className="space-y-5 lg:col-span-6">
              <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#059669] dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-400">
                {isBn ? 'পটভূমি ও সমাধান' : 'WHY WE BUILT AGRIPULSE'}
              </span>
              <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] sm:text-3xl">
                {isBn
                  ? 'খামার থেকে শহরের বাজার—তথ্যের শূন্যতা পূরণের গল্প'
                  : 'Closing the Disconnect Between Farm-Gate and City Retail'}
              </h2>
              <p className="text-sm leading-relaxed text-[#475569] dark:text-slate-300 sm:text-base">
                {isBn
                  ? 'বাংলাদেশের গ্রামীণ কৃষকরা প্রায়ই পাশের জেলার পাইকারি বাজারদর না জেনেই ফসল বিক্রি করতে বাধ্য হন, যার ফলে ন্যায্য মুনাফার বড় অংশ হারিয়ে যায়। একই সময়ে শহরের সাধারণ পরিবারগুলো মধ্যস্বত্বভোগীদের অস্বচ্ছ মূল্যবৃদ্ধির কারণে নিত্যপণ্যের অপ্রত্যাশিত দামের চাপের মুখে পড়ে।'
                  : 'Across Bangladesh, smallholder farmers frequently lose hard-earned margins because they lack visibility into real wholesale rates across neighboring districts. At the same time, everyday families in urban markets face unpredictable retail markups driven by opaque supply chains.'}
              </p>
              <p className="text-sm leading-relaxed text-[#475569] dark:text-slate-300 sm:text-base">
                {isBn
                  ? 'এই বাস্তব সমস্যা সমাধানের জন্যই AgriPulse তৈরি—যেখানে যাচাইকৃত বাজার দর, পরিবহন-সমন্বিত লাভ হিসাব এবং ৬৪ জেলার নিকটতম বাজার তথ্য একসাথে পাওয়া যায়।'
                  : 'AgriPulse bridges this gap with verified field reporting, transport-adjusted profit calculators, and 64-district nearest-market discovery in one unified bilingual platform.'}
              </p>
            </div>

            {/* Right Column: Before vs. With AgriPulse + Live Telemetry */}
            <div className="space-y-4 lg:col-span-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {isBn ? 'AgriPulse-এর আগে' : 'Before AgriPulse'}
                  </div>
                  <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#475569] dark:text-slate-300">
                    <li>
                      • {isBn ? 'মৌখিক ও বিলম্বিত বাজার খবরের ওপর নির্ভরতা' : 'Reliance on word-of-mouth & delayed rates'}
                    </li>
                    <li>
                      • {isBn ? 'পরিবহন খরচ বাদে নিট লাভের কোনো হিসাব নেই' : 'No visibility into transport-adjusted profit'}
                    </li>
                    <li>
                      • {isBn ? 'হঠাৎ মূল্য স্পাইক শনাক্ত করার কোনো ব্যবস্থা নেই' : 'No early >25% spike or overcharge alerts'}
                    </li>
                  </ul>
                </div>

                <div className="rounded-2xl border border-emerald-200 bg-[#064E3B] p-5 text-white shadow-md">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-200">
                    {isBn ? 'AgriPulse-এর সাথে' : 'With AgriPulse'}
                  </div>
                  <ul className="mt-3 space-y-2 text-xs leading-relaxed text-emerald-50">
                    <li>
                      ✓ {isBn ? '৬৪ জেলার লাইভ পাইকারি ও খুচরা বাজার তুলনা' : 'Live 64-district wholesale & retail comparison'}
                    </li>
                    <li>
                      ✓ {isBn ? 'গাড়িভাড়া বাদ দিয়ে তাৎক্ষণিক নিট লাভ র‍্যাংকিং' : 'Instant net profit ranking after freight cost'}
                    </li>
                    <li>
                      ✓ {isBn ? 'নিকটতম বাজার শনাক্ত ও >২৫% স্পাইক সতর্কতা' : 'Nearest market detection & >25% spike watch'}
                    </li>
                  </ul>
                </div>
              </div>

              {/* Live Platform Telemetry Strip */}
              <div className="grid grid-cols-3 divide-x divide-slate-200 rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-sm dark:divide-slate-800 dark:border-slate-800 dark:bg-[#111827]">
                <div>
                  <div className="tabular-nums text-xl font-extrabold text-[#059669] dark:text-emerald-400">
                    {markets.length}
                  </div>
                  <div className="mt-0.5 text-[11px] font-medium text-[#475569] dark:text-slate-400">
                    {isBn ? 'সক্রিয় বাজার' : 'Active Markets'}
                  </div>
                </div>
                <div>
                  <div className="tabular-nums text-xl font-extrabold text-[#047857] dark:text-emerald-300">
                    {commodities.length}
                  </div>
                  <div className="mt-0.5 text-[11px] font-medium text-[#475569] dark:text-slate-400">
                    {isBn ? 'নিত্যপণ্য' : 'Tracked Staples'}
                  </div>
                </div>
                <div>
                  <div className="tabular-nums text-xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                    {priceRecords.length}
                  </div>
                  <div className="mt-0.5 text-[11px] font-medium text-[#475569] dark:text-slate-400">
                    {isBn ? 'মূল্য রেকর্ড' : 'Price Records'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Interactive Mission, Vision & Core Pillars Switcher */}
        <section className="mx-auto w-11/12 max-w-11/12">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#059669] dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-400">
                {isBn ? 'আমাদের দর্শন' : 'MISSION, VISION & PRINCIPLES'}
              </span>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] sm:text-3xl">
                {isBn ? 'আমাদের প্রতিটি উদ্যোগের মূল ভিত্তি' : 'What Drives Every Decision at AgriPulse'}
              </h2>
            </div>

            {/* Dynamic 3-Tab Selector */}
            <div className="inline-flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-white p-1 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
              {PILLAR_TABS.map((tab) => {
                const isSelected = tab.id === activeTabId;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTabId(tab.id)}
                    className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
                      isSelected
                        ? 'bg-[#059669] text-white shadow-sm'
                        : 'text-[#475569] hover:text-[#0F172A] dark:text-slate-300 dark:hover:text-white'
                    }`}
                  >
                    {isBn ? tab.labelBn : tab.labelEn}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dynamic Showcase Panel */}
          <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#111827] sm:p-10">
            <div className="grid items-start gap-8 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-5">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-400">
                  <ActiveTabIcon className="h-6 w-6" />
                </span>
                <h3 className="text-xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC] sm:text-2xl">
                  {isBn ? activeTab.headlineBn : activeTab.headlineEn}
                </h3>
                <p className="text-sm leading-relaxed text-[#475569] dark:text-slate-300">
                  {isBn ? activeTab.bodyBn : activeTab.bodyEn}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-7">
                {(isBn ? activeTab.highlightsBn : activeTab.highlightsEn).map((h) => (
                  <div
                    key={h.title}
                    className="flex flex-col justify-between rounded-2xl border border-emerald-200/70 bg-emerald-50/40 p-5 dark:border-emerald-900/50 dark:bg-emerald-950/20"
                  >
                    <div>
                      <CheckCircle2 className="h-5 w-5 text-[#059669]" />
                      <h4 className="mt-3 text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                        {h.title}
                      </h4>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#475569] dark:text-slate-400">
                        {h.desc}
                      </p>
                    </div>
                  </div>
                ))}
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
                <span>{isBn ? 'লাইভ প্ল্যাটফর্ম অন্বেষণ করুন' : 'EXPLORE AGRIPULSE'}</span>
              </div>
              <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                {isBn
                  ? 'স্বচ্ছ কৃষি বাজারের অভিজ্ঞতা এখনই নিন—লাইভ দর দেখুন বা ড্যাশবোর্ডে প্রবেশ করুন।'
                  : 'Experience Transparent Agricultural Markets—Inspect Live Rates or Launch Any Role.'}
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
                onClick={() => navigate('/process')}
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20"
              >
                <span>{isBn ? 'আমাদের কার্যপ্রণালী' : 'How It Works'}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/20 px-5 py-3 text-sm font-bold text-emerald-100 transition hover:bg-emerald-500/30"
              >
                <span>{isBn ? 'রোল ড্যাশবোর্ড' : 'Launch Dashboard'}</span>
              </button>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
};
