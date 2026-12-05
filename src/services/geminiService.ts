import { Commodity, Language, Market, PriceRecord, UserRole } from '../data/marketData';

const SESSION_KEY_GEMINI = 'agripulse_gemini_byok_v1';
const MAX_PROMPT_LENGTH = 600;
let cachedWorkingModel: string | null = null;

export function getSessionGeminiKey(): string {
  try {
    return sessionStorage.getItem(SESSION_KEY_GEMINI) ?? '';
  } catch {
    return '';
  }
}

export function setSessionGeminiKey(key: string): void {
  try {
    const clean = key.trim();
    if (clean) {
      sessionStorage.setItem(SESSION_KEY_GEMINI, clean);
    } else {
      sessionStorage.removeItem(SESSION_KEY_GEMINI);
    }
  } catch {
    // Ignore sessionStorage errors
  }
}

export function getActiveGeminiKey(): string {
  const byok = getSessionGeminiKey();
  if (byok) return byok;
  const envKey = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;
  return envKey?.trim() ?? '';
}

export function sanitizeInput(input: string): string {
  return input.replace(/<[^>]*>?/gm, '').replace(/[<>]/g, '').trim().slice(0, MAX_PROMPT_LENGTH);
}

export interface ChatTurn {
  sender: 'user' | 'assistant';
  text: string;
}

export interface AssistantRequest {
  query: string;
  language: Language;
  userRole?: UserRole | 'visitor';
  history?: ChatTurn[];
  markets: Market[];
  commodities: Commodity[];
  priceRecords: PriceRecord[];
  latestRecords: PriceRecord[];
}

export interface AssistantResponse {
  text: string;
  engine: 'gemini' | 'statistical';
  source: 'gemini' | 'fallback';
  fallbackReason?: string;
}

function normalizeBanglaText(text: string): string {
  const bnDigits = '০১২৩৪৫৬৭৮৯';
  return text
    .normalize('NFC')
    .replace(/[০-৯]/g, (d) => String(bnDigits.indexOf(d)))
    .replace(/য\u09BC/g, 'য়')
    .replace(/ড\u09BC/g, 'ড়')
    .replace(/ঢ\u09BC/g, 'ঢ়');
}

function extractQuantityKg(normalizedQuery: string): { qtyKg: number; label: string } | null {
  const maundMatch = normalizedQuery.match(/(\d+(?:\.\d+)?)\s*(maund|mon|মণ|মন)/i);
  if (maundMatch) {
    const val = Number(maundMatch[1]);
    if (Number.isFinite(val) && val > 0) {
      return { qtyKg: val * 40, label: `${val} মণ (${val * 40} kg)` };
    }
  }
  const kgMatch = normalizedQuery.match(/(\d+(?:\.\d+)?)\s*(kg|kilo|কেজি|লিটার|l\b)/i);
  if (kgMatch) {
    const val = Number(kgMatch[1]);
    if (Number.isFinite(val) && val > 0) {
      return { qtyKg: val, label: `${val} kg` };
    }
  }
  return null;
}

const COMMODITY_KEYWORDS: Record<string, string[]> = {
  potato: ['potato', 'alu', 'aloo', 'আলু'],
  onion: ['onion', 'piyaj', 'peyaj', 'piaj', 'পিয়াজ', 'পেঁয়াজ', 'পেয়াজ'],
  'miniket-rice': ['rice', 'miniket', 'chal', 'brri', 'চাল', 'মিনিকেট'],
  'green-chili': ['chili', 'morich', 'kacha morich', 'মরিচ', 'কাঁচা মরিচ'],
  garlic: ['garlic', 'rosun', 'roshun', 'রসুন'],
  ginger: ['ginger', 'ada', 'আদা'],
  lentils: ['lentil', 'dal', 'mosur', 'মসুর', 'ডাল'],
  tomato: ['tomato', 'টমেটো'],
  brinjal: ['brinjal', 'eggplant', 'begun', 'বেগুন'],
  'soybean-oil': ['oil', 'soybean', 'tel', 'তেল', 'সয়াবিন', 'সয়াবিন'],
  egg: ['egg', 'dim', 'ডিম'],
  sugar: ['sugar', 'chini', 'চিনি'],
};

function detectBanglaPreference(query: string, uiLang: Language): boolean {
  if (/[\u0980-\u09FF]/.test(query)) return true;
  const banglish = [
    'kemon',
    'ki khobor',
    'koto',
    'bazar',
    'dam',
    'kom',
    'beshi',
    'dhonnobad',
    'piyaj',
    'peyaj',
    'piaj',
    'alu',
    'chal',
    'morich',
    'rosun',
    'ada',
    'tel',
    'dal',
    'begun',
  ];
  const q = query.toLowerCase();
  if (banglish.some((w) => q.includes(w))) return true;
  return uiLang === 'bn';
}

function computeLiveAnomalies(
  priceRecords: PriceRecord[],
  latestRecords: PriceRecord[],
  markets: Market[],
  commodities: Commodity[]
) {
  const marketMap = new Map(markets.map((m) => [m.id, m]));
  const commodityMap = new Map(commodities.map((c) => [c.id, c]));
  const baselineSums = new Map<string, { sum: number; count: number }>();

  priceRecords.forEach((r) => {
    const key = `${r.marketId}_${r.commodityId}`;
    const cur = baselineSums.get(key) ?? { sum: 0, count: 0 };
    cur.sum += r.retailPrice;
    cur.count += 1;
    baselineSums.set(key, cur);
  });

  return latestRecords
    .map((rec) => {
      const stats = baselineSums.get(`${rec.marketId}_${rec.commodityId}`);
      const avg14 = stats && stats.count > 0 ? stats.sum / stats.count : rec.retailPrice;
      const spikePct = avg14 > 0 ? Math.round(((rec.retailPrice - avg14) / avg14) * 100) : 0;
      const isSpike = Boolean(rec.isAnomaly || spikePct > 25);
      return {
        rec,
        market: marketMap.get(rec.marketId),
        commodity: commodityMap.get(rec.commodityId),
        spikePct,
        isSpike,
      };
    })
    .filter((x) => x.isSpike)
    .sort((a, b) => b.spikePct - a.spikePct);
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchesCommodityKeyword(text: string, keyword: string): boolean {
  const kw = normalizeBanglaText(keyword).toLowerCase().trim();
  if (kw.length < 3) return false;
  const escaped = escapeRegExp(kw);
  if (/^[a-z0-9\s-]+$/i.test(kw)) {
    return new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, 'i').test(text);
  }
  return new RegExp(
    `(?:^|[\\s,।?!;:'"()\\-])${escaped}(?:$|[\\s,।?!;:'"()\\-]|ের|কে|র|তে|য়|ে)`,
    'i'
  ).test(text);
}

function runLocalStatisticalAssistant(req: AssistantRequest): string {
  const normalizedQ = normalizeBanglaText(req.query);
  const q = normalizedQ.toLowerCase();
  const useBn = detectBanglaPreference(normalizedQ, req.language);
  const marketMap = new Map(req.markets.map((m) => [m.id, m]));
  const anomalies = computeLiveAnomalies(
    req.priceRecords,
    req.latestRecords,
    req.markets,
    req.commodities
  );

  // 1. Conversational Greetings, Identity & Thanks
  const isSalam =
    q.includes('assalamu') ||
    q.includes('salam') ||
    q.includes('আসসালামু') ||
    q.includes('সালাম');

  const hasGreeting =
    isSalam ||
    /^(hi|hello|hey|nomoshkar|kemon|হাই|হ্যালো|নমস্কার|কেমন)/.test(q) ||
    q.includes('kemon acho') ||
    q.includes('কেমন আছো') ||
    q.includes('কেমন আছেন');

  const asksMarketOverview =
    q.includes('বাজারের কী অবস্থা') ||
    q.includes('বাজার কেমন') ||
    q.includes('market status') ||
    q.includes('overview');

  if (hasGreeting && !asksMarketOverview && q.length < 45) {
    if (isSalam) {
      return useBn
        ? 'ওয়ালাইকুম আসসালাম! আমি বেশ ভালো আছি। আপনি কেমন আছেন? আজকের বাজারদর, ফসল বিক্রি বা কেনাকাটা নিয়ে কোনো সাহায্য লাগলে নির্দ্বিধায় জিজ্ঞেস করুন।'
        : "Wa alaikum assalam! I'm doing great, thank you. How can I help you with today's crop prices or market insights?";
    }

    return useBn
      ? 'আমি বেশ ভালো আছি! আপনি কেমন আছেন? আজকের বাজারদর, ফসল বিক্রি বা চাষাবাদ নিয়ে কোনো সাহায্য লাগলে নির্দ্বিধায় জিজ্ঞেস করুন।'
      : "I'm doing great, thank you! How are you doing today? Feel free to ask about live market prices, selling strategies, or farming advice.";
  }

  if (hasGreeting && asksMarketOverview) {
    const avgRetail = req.latestRecords.length
      ? Math.round(
          req.latestRecords.reduce((s, r) => s + r.retailPrice, 0) / req.latestRecords.length
        )
      : 0;
    return useBn
      ? `আমি ভালো আছি, ধন্যবাদ! আজ ${req.markets.length}টি বাজারের ${req.commodities.length}টি নিত্যপণ্যের গড় খুচরা মূল্য ৳${avgRetail} এবং ${anomalies.length}টি মূল্য স্পাইক (>২৫%) পর্যবেক্ষণ করা হচ্ছে। কোন পণ্য বা বাজার সম্পর্কে জানতে চান?`
      : `I'm doing great, thank you! Today across ${req.markets.length} markets and ${req.commodities.length} staples, average retail is ৳${avgRetail} with ${anomalies.length} active >25% spike alerts. Which crop or market would you like to check?`;
  }

  if (q.includes('who are you') || q.includes('তুমি কে') || q.includes('আপনি কে')) {
    return useBn
      ? 'আমি AgriPulse AI, বাংলাদেশের কৃষি বাজার ও নিত্যপণ্যের মূল্য বিশ্লেষণের জন্য আপনার ডিজিটাল সহকারী। আজকের বাজার দর বা সাশ্রয় নিয়ে কী জানতে চান?'
      : "I'm AgriPulse AI, your agricultural market and grocery budget assistant for Bangladesh. How can I help you with today's market rates?";
  }

  if (q.includes('thank') || q.includes('ধন্যবাদ') || q.includes('dhonnobad')) {
    return useBn
      ? 'আপনাকেও অসংখ্য ধন্যবাদ! বাজার সংক্রান্ত আরও কোনো প্রশ্ন থাকলে নির্দ্বিধায় জিজ্ঞাসা করুন।'
      : "You're very welcome! Let me know anytime you need live market rates or profit insights.";
  }

  // 0. Guard against very short / ambiguous inputs (e.g. "m", "...")
  const alphanumericOnly = q.replace(/[^a-z0-9\u0980-\u09FF]/gi, '');
  if (alphanumericOnly.length < 2) {
    return useBn
      ? 'আপনি কোন পণ্যের বাজারদর বা কোন বিষয়ে জানতে চাচ্ছেন? একটু বিস্তারিত বললে সাহায্য করতে পারব!'
      : "Could you tell me a bit more about what you'd like to know—market prices, net profit, or farming advice?";
  }

  // 2. Commodity Lookup (checking current query + recent history for follow-ups)
  const searchSpace = [
    q,
    ...(req.history ?? []).slice(-2).map((h) => normalizeBanglaText(h.text).toLowerCase()),
  ];
  let matchedCommodity: Commodity | undefined;
  for (const text of searchSpace) {
    matchedCommodity = req.commodities.find((c) => {
      const keys = COMMODITY_KEYWORDS[c.id] ?? [];
      return (
        matchesCommodityKeyword(text, c.nameEn) ||
        matchesCommodityKeyword(text, c.nameBn) ||
        keys.some((k) => matchesCommodityKeyword(text, k))
      );
    });
    if (matchedCommodity) break;
  }

  // 3. Anomaly / Distortion Intent
  if (
    q.includes('anomaly') ||
    q.includes('spike') ||
    q.includes('distortion') ||
    q.includes('অসঙ্গতি') ||
    q.includes('স্পাইক') ||
    q.includes('ব্যবধান')
  ) {
    if (anomalies.length === 0) {
      return useBn
        ? 'আজ কোনো অস্বাভাবিক (>২৫%) মূল্য স্পাইক শনাক্ত হয়নি।'
        : 'No abnormal (>25%) price spikes detected today.';
    }

    const lines = anomalies.slice(0, 3).map(({ rec, market, commodity, spikePct }) =>
      useBn
        ? `• ${commodity?.nameBn} (${market?.nameBn}): পাইকারি ৳${rec.wholesalePrice} → খুচরা ৳${rec.retailPrice} (+${spikePct}% স্পাইক)`
        : `• ${commodity?.nameEn} at ${market?.nameEn}: Wholesale ৳${rec.wholesalePrice} → Retail ৳${rec.retailPrice} (+${spikePct}% spike)`
    );

    return useBn
      ? `আজকের শীর্ষ মূল্য অসঙ্গতি (>২৫%):\n${lines.join('\n')}`
      : `Today's flagged >25% price anomalies:\n${lines.join('\n')}`;
  }

  // 4. Farmer Profit / Sell Intent
  const isSellIntent =
    req.userRole === 'farmer' ||
    q.includes('sell') ||
    q.includes('profit') ||
    q.includes('farmer') ||
    q.includes('বিক্রি') ||
    q.includes('লাভ') ||
    q.includes('বেশি') ||
    q.includes('কৃষক');

  if (matchedCommodity) {
    const recs = req.latestRecords.filter((r) => r.commodityId === matchedCommodity.id);
    if (recs.length > 0) {
      const qtyInfo = extractQuantityKg(q);

      if (isSellIntent && !q.includes('cheap') && !q.includes('কম') && !q.includes('সস্তা')) {
        const top3 = [...recs].sort((a, b) => b.wholesalePrice - a.wholesalePrice).slice(0, 3);

        if (qtyInfo) {
          const lines = top3.map((r, i) => {
            const m = marketMap.get(r.marketId);
            const gross = Math.round(r.wholesalePrice * qtyInfo.qtyKg);
            return useBn
              ? `${i + 1}. ${m?.nameBn}: ৳${r.wholesalePrice}/${matchedCommodity.unitBn} → মোট আয় ৳${gross.toLocaleString()}`
              : `${i + 1}. ${m?.nameEn}: ৳${r.wholesalePrice}/${matchedCommodity.unit} → Gross ৳${gross.toLocaleString()}`;
          });

          return useBn
            ? `${qtyInfo.label} ${matchedCommodity.nameBn} বিক্রির জন্য আজকের শীর্ষ ৩টি পাইকারি বাজার (গাড়িভাড়া বাদ দেওয়ার আগে):\n${lines.join('\n')}`
            : `Top 3 wholesale markets for ${qtyInfo.label} of ${matchedCommodity.nameEn} today (before your transport cost):\n${lines.join('\n')}`;
        }

        const lines = top3.map((r, i) => {
          const m = marketMap.get(r.marketId);
          return useBn
            ? `${i + 1}. ${m?.nameBn}: পাইকারি ৳${r.wholesalePrice}/${matchedCommodity.unitBn}`
            : `${i + 1}. ${m?.nameEn}: Wholesale ৳${r.wholesalePrice}/${matchedCommodity.unit}`;
        });

        return useBn
          ? `আজ ${matchedCommodity.nameBn} বিক্রির জন্য শীর্ষ ৩টি পাইকারি বাজার:\n${lines.join('\n')}`
          : `Top 3 wholesale markets for ${matchedCommodity.nameEn} today:\n${lines.join('\n')}`;
      }

      const cheapest = [...recs].sort((a, b) => a.retailPrice - b.retailPrice)[0];
      const highestWholesale = [...recs].sort((a, b) => b.wholesalePrice - a.wholesalePrice)[0];
      const avgRetail = Math.round(recs.reduce((s, r) => s + r.retailPrice, 0) / recs.length);
      const cheapMarket = marketMap.get(cheapest.marketId);
      const topWholesaleMarket = marketMap.get(highestWholesale.marketId);

      return useBn
        ? `আজ ${matchedCommodity.nameBn} (${matchedCommodity.nameEn})-এর গড় খুচরা দর ৳${avgRetail}/${matchedCommodity.unitBn}। সর্বনিম্ন খুচরা মূল্য ${cheapMarket?.nameBn}-এ ৳${cheapest.retailPrice} এবং সর্বোচ্চ পাইকারি দর ${topWholesaleMarket?.nameBn}-এ ৳${highestWholesale.wholesalePrice}।`
        : `Today ${matchedCommodity.nameEn} averages ৳${avgRetail}/${matchedCommodity.unit} retail. Lowest retail is ৳${cheapest.retailPrice} at ${cheapMarket?.nameEn}, and highest wholesale is ৳${highestWholesale.wholesalePrice} at ${topWholesaleMarket?.nameEn}.`;
    }
  }

  return useBn
    ? 'আপনি কোন পণ্যের বাজারদর বা কোন বিষয়ে জানতে চাচ্ছেন? একটু বিস্তারিত বললে সাহায্য করতে পারব!'
    : "Could you tell me a bit more about what you'd like to know—market prices, net profit, or farming advice?";
}

export async function askMarketAssistant(req: AssistantRequest): Promise<AssistantResponse> {
  const cleanQuery = sanitizeInput(req.query);
  if (!cleanQuery) {
    return {
      text:
        req.language === 'bn'
          ? 'অনুগ্রহ করে একটি প্রশ্ন বা বার্তা লিখুন।'
          : 'Please enter a message or question.',
      engine: 'statistical',
      source: 'fallback',
    };
  }

  const apiKey = getActiveGeminiKey().trim();
  if (!apiKey) {
    return {
      text: runLocalStatisticalAssistant({ ...req, query: cleanQuery }),
      engine: 'statistical',
      source: 'fallback',
      fallbackReason: 'No Key',
    };
  }

  const marketMap = new Map(req.markets.map((m) => [m.id, m]));
  const compactSnapshot = req.latestRecords
    .map((r) => {
      const m = marketMap.get(r.marketId)?.nameEn ?? r.marketId;
      const c = req.commodities.find((x) => x.id === r.commodityId)?.nameEn ?? r.commodityId;
      return `${c}@${m}:W=${r.wholesalePrice},R=${r.retailPrice}`;
    })
    .join('; ');

  const anomalies = computeLiveAnomalies(
    req.priceRecords,
    req.latestRecords,
    req.markets,
    req.commodities
  );
  const anomalySummary =
    anomalies.length > 0
      ? anomalies
          .slice(0, 5)
          .map(
            (a) =>
              `${a.commodity?.nameEn}@${a.market?.nameEn}:+${a.spikePct}%(R=${a.rec.retailPrice})`
          )
          .join(', ')
      : 'None';

  const roleGuidance =
    req.userRole === 'farmer'
      ? 'The user is a Farmer: prioritize wholesale prices, net profit after farmer-entered transport, and selling opportunities.'
      : req.userRole === 'consumer'
        ? 'The user is a Consumer: prioritize cheapest retail markets, grocery basket savings, and avoiding >25% price spikes.'
        : req.userRole === 'agent'
          ? 'The user is a Market Field Agent: prioritize market coverage, daily price verification, and >25% spike checks.'
          : req.userRole === 'admin'
            ? 'The user is a Market Admin: prioritize wholesale-to-retail gaps, >25% threshold anomalies, and market-wide spreads.'
            : 'The user is a public visitor: give a welcoming, balanced overview of live market rates.';

  const systemInstruction = [
    'You are AgriPulse AI, a warm, natural, intelligent Bangladeshi agricultural & market advisor.',
    'CONVERSATIONAL INTELLIGENCE: If the user greets ("Hi", "Hello", "কেমন আছো?", "Kemon acho?", "Assalamu Alaikum") or makes casual small talk/thanks, respond warmly and naturally first without dumping raw tables unless asked, and gently offer market help.',
    'LANGUAGE MATCHING: Match the user’s language—fluent natural Bengali if they write in Bengali or Banglish, crisp English if they write in English (or follow UI language: ' +
      (req.language === 'bn' ? 'Bangla' : 'English') +
      ').',
    'BANGLISH UNDERSTANDING: Understand Banglish commodity names (piyaj/peyaj = Onion/পেঁয়াজ, alu/aloo = Potato/আলু, chal = Rice/চাল, morich = Green Chili/কাঁচা মরিচ, rosun = Garlic/রসুন, ada = Ginger/আদা, dal = Lentils/মসুর ডাল, tel = Soybean Oil/সয়াবিন তেল, begun = Brinjal/বেগুন) and cite exact wholesale & retail prices per market from the snapshot.',
    'LIVE DATA GROUNDING: Use ONLY the live market snapshot and active anomalies below. Never invent fake prices. If an item is not tracked, state that honestly and mention tracked staples.',
    roleGuidance,
    `Live Market Snapshot (BDT/unit, W=Wholesale, R=Retail): ${compactSnapshot}`,
    `Active >25% Anomalies: ${anomalySummary}`,
  ].join(' ');

  // Normalize history so contents always starts with 'user' and alternates 'user' / 'model'
  const normalizedHistory: { role: 'user' | 'model'; parts: [{ text: string }] }[] = [];
  for (const turn of (req.history ?? []).slice(-6)) {
    const cleanText = sanitizeInput(turn.text);
    if (!cleanText) continue;
    const mappedRole = turn.sender === 'user' ? 'user' : 'model';
    if (normalizedHistory.length === 0 && mappedRole !== 'user') continue;
    const prev = normalizedHistory[normalizedHistory.length - 1];
    if (prev && prev.role === mappedRole) {
      prev.parts[0].text = `${prev.parts[0].text}\n${cleanText}`;
    } else {
      normalizedHistory.push({ role: mappedRole, parts: [{ text: cleanText }] });
    }
  }

  // Ensure the last item before our new 'user' turn is 'model' (or empty)
  if (
    normalizedHistory.length > 0 &&
    normalizedHistory[normalizedHistory.length - 1].role === 'user'
  ) {
    normalizedHistory.pop();
  }

  const fetchWithTimeout = async (
    url: string,
    init: RequestInit,
    timeoutMs: number
  ): Promise<Response> => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await fetch(url, { ...init, signal: controller.signal });
    } finally {
      clearTimeout(timer);
    }
  };

  let lastReason = 'Network Error';

  try {
    const contents = [
      ...normalizedHistory,
      { role: 'user' as const, parts: [{ text: cleanQuery }] },
    ];

    const callGenerateContent = async (
      modelId: string
    ): Promise<{ text?: string; status?: number; reason?: string }> => {
      const cleanModel = modelId.replace(/^models\//, '').trim();
      const res = await fetchWithTimeout(
        `https://generativelanguage.googleapis.com/v1beta/models/${cleanModel}:generateContent`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
          },
          body: JSON.stringify({
            system_instruction: { parts: [{ text: systemInstruction }] },
            contents,
            generationConfig: { temperature: 0.5, maxOutputTokens: 450 },
          }),
        },
        8000
      );

      if (!res.ok) {
        const errData = (await res.json().catch(() => null)) as {
          error?: { message?: string };
        } | null;
        const errMsg = errData?.error?.message ?? `HTTP ${res.status}`;
        console.error(`Gemini API error (${cleanModel}):`, res.status, errMsg);
        let shortReason = errMsg.replace(/\s+/g, ' ').trim();
        if (/api key not valid/i.test(errMsg)) shortReason = 'Invalid API Key';
        else if (/expired/i.test(errMsg)) shortReason = 'API key expired';
        else if (/quota|rate limit|resource_exhausted/i.test(errMsg)) shortReason = 'Quota exceeded';
        else if (/referer|referrer/i.test(errMsg)) shortReason = 'Referrer blocked';
        else if (shortReason.length > 45) shortReason = `${shortReason.slice(0, 42)}...`;
        return {
          status: res.status,
          reason: shortReason,
        };
      }

      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      return { text };
    };

    const primaryModel = cachedWorkingModel ?? 'gemini-2.5-flash';
    let saw404 = false;

    try {
      const primaryRes = await callGenerateContent(primaryModel);
      if (primaryRes.text) {
        cachedWorkingModel = primaryModel.replace(/^models\//, '').trim();
        return { text: primaryRes.text, engine: 'gemini', source: 'gemini' };
      }
      if (primaryRes.status) {
        lastReason = primaryRes.reason ?? `API ${primaryRes.status}`;
        if (primaryRes.status === 404) {
          saw404 = true;
          cachedWorkingModel = null;
        }
      } else {
        lastReason = 'Empty Response';
      }
    } catch (err) {
      const isTimeout = err instanceof DOMException && err.name === 'AbortError';
      console.error(`Gemini API error (${primaryModel}):`, err);
      lastReason = isTimeout ? 'Request Timeout' : 'Network Error';
    }

    // Step 2 (only on 404): try fallback flash-lite or 1 auto-discovered text model
    if (saw404) {
      const secondaryModel =
        primaryModel === 'gemini-2.5-flash' ? 'gemini-2.5-flash-lite' : 'gemini-2.5-flash';
      try {
        const secondaryRes = await callGenerateContent(secondaryModel);
        if (secondaryRes.text) {
          cachedWorkingModel = secondaryModel;
          return { text: secondaryRes.text, engine: 'gemini', source: 'gemini' };
        }
        if (secondaryRes.status === 404) {
          const listRes = await fetchWithTimeout(
            'https://generativelanguage.googleapis.com/v1beta/models',
            { headers: { 'x-goog-api-key': apiKey } },
            4000
          );
          if (listRes.ok) {
            const listData = (await listRes.json()) as {
              models?: { name: string; supportedGenerationMethods?: string[] }[];
            };
            const excludedModelPattern = /(image|audio|tts|live|embedding|aqa|imagen|veo|robotics)/i;
            const candidates = (listData.models ?? []).filter((m) => {
              const cleanName = m.name.replace(/^models\//, '').trim();
              return (
                Boolean(m.supportedGenerationMethods?.includes('generateContent')) &&
                /gemini-/i.test(cleanName) &&
                !excludedModelPattern.test(cleanName)
              );
            });
            const priorityOrder = ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash'];
            const discovered =
              priorityOrder
                .map((target) =>
                  candidates.find((m) => m.name.replace(/^models\//, '').trim() === target)
                )
                .find(Boolean) ?? candidates[0];

            if (discovered) {
              const discoveredId = discovered.name.replace(/^models\//, '').trim();
              const retry = await callGenerateContent(discoveredId);
              if (retry.text) {
                cachedWorkingModel = discoveredId;
                return { text: retry.text, engine: 'gemini', source: 'gemini' };
              }
              if (retry.status) {
                lastReason = retry.reason ?? `API ${retry.status}`;
              }
            }
          }
        } else if (secondaryRes.status) {
          lastReason = secondaryRes.reason ?? `API ${secondaryRes.status}`;
        }
      } catch (err) {
        const isTimeout = err instanceof DOMException && err.name === 'AbortError';
        console.error('Gemini fallback step error:', err);
        lastReason = isTimeout ? 'Request Timeout' : 'Network Error';
      }
    }
  } catch (err) {
    console.error('Unexpected Gemini assistant error:', err);
    lastReason = 'Unexpected Error';
  }

  return {
    text: runLocalStatisticalAssistant({ ...req, query: cleanQuery }),
    engine: 'statistical',
    source: 'fallback',
    fallbackReason: lastReason,
  };
}

export const askMarketAI = askMarketAssistant;
