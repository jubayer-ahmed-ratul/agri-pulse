import { Commodity, Language, Market, PriceRecord } from '../data/marketData';

const SESSION_KEY_GEMINI = 'agripulse_gemini_byok_v1';
const MAX_PROMPT_LENGTH = 500;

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

export interface AssistantRequest {
  query: string;
  language: Language;
  markets: Market[];
  commodities: Commodity[];
  priceRecords: PriceRecord[];
  latestRecords: PriceRecord[];
}

export interface AssistantResponse {
  text: string;
  engine: 'gemini' | 'statistical';
}

const COMMODITY_KEYWORDS: Record<string, string[]> = {
  potato: ['potato', 'alu', 'আলু'],
  onion: ['onion', 'peyaj', 'পিয়াজ', 'পেঁয়াজ', 'পেয়াজ'],
  'miniket-rice': ['rice', 'miniket', 'চাল', 'মিনিকেট'],
  'green-chili': ['chili', 'morich', 'মরিচ', 'কাঁচা মরিচ'],
  garlic: ['garlic', 'rosun', 'রসুন'],
  ginger: ['ginger', 'ada', 'আদা'],
  lentils: ['lentil', 'dal', 'মসুর', 'ডাল'],
  tomato: ['tomato', 'টমেটো'],
  brinjal: ['brinjal', 'eggplant', 'begun', 'বেগুন'],
  'soybean-oil': ['oil', 'soybean', 'তেল', 'সয়াবিন'],
};

function runLocalStatisticalAssistant(req: AssistantRequest): string {
  const q = req.query.toLowerCase();
  const isBn = req.language === 'bn';
  const marketMap = new Map(req.markets.map((m) => [m.id, m]));

  // Detect mentioned commodity
  const matchedCommodity = req.commodities.find((c) => {
    const keys = COMMODITY_KEYWORDS[c.id] ?? [];
    return (
      q.includes(c.nameEn.toLowerCase()) ||
      q.includes(c.nameBn) ||
      keys.some((k) => q.includes(k))
    );
  });

  // Intent: Anomaly / Distortion
  if (
    q.includes('anomaly') ||
    q.includes('spike') ||
    q.includes('distortion') ||
    q.includes('অসঙ্গতি') ||
    q.includes('বেশি') ||
    q.includes('ব্যবধান')
  ) {
    const ranked = req.latestRecords
      .map((r) => {
        const gapPct =
          r.wholesalePrice > 0
            ? Math.round(((r.retailPrice - r.wholesalePrice) / r.wholesalePrice) * 100)
            : 0;
        return { r, gapPct };
      })
      .sort((a, b) => b.gapPct - a.gapPct)
      .slice(0, 3);

    if (ranked.length === 0) {
      return isBn ? 'বর্তমানে কোনো বাজার তথ্য নেই।' : 'No market records available right now.';
    }

    const lines = ranked.map(({ r, gapPct }) => {
      const m = marketMap.get(r.marketId);
      const c = req.commodities.find((x) => x.id === r.commodityId);
      return isBn
        ? `• ${c?.nameBn} (${m?.nameBn}): পাইকারি ৳${r.wholesalePrice} → খুচরা ৳${r.retailPrice} (ব্যবধান ${gapPct}%)`
        : `• ${c?.nameEn} at ${m?.nameEn}: Wholesale ৳${r.wholesalePrice} → Retail ৳${r.retailPrice} (${gapPct}% gap)`;
    });

    return isBn
      ? `আজকের শীর্ষ মূল্য ব্যবধান ও অসঙ্গতি:\n${lines.join('\n')}`
      : `Top wholesale-to-retail gaps & anomalies today:\n${lines.join('\n')}`;
  }

  // Intent: Farmer Profit / Sell
  const isSellIntent =
    q.includes('sell') ||
    q.includes('profit') ||
    q.includes('farmer') ||
    q.includes('বিক্রি') ||
    q.includes('লাভ') ||
    q.includes('কৃষক');

  if (matchedCommodity) {
    const recs = req.latestRecords.filter((r) => r.commodityId === matchedCommodity.id);
    if (recs.length > 0) {
      if (isSellIntent) {
        const best = recs
          .map((r) => {
            const m = marketMap.get(r.marketId);
            const netPerKg = r.wholesalePrice - (m?.transportCostPerKg ?? r.transportCostPerKg);
            return { r, m, netPerKg };
          })
          .sort((a, b) => b.netPerKg - a.netPerKg)[0];

        return isBn
          ? `${matchedCommodity.nameBn} বিক্রির জন্য সবচেয়ে লাভজনক বাজার হলো **${best.m?.nameBn}**। সেখানে পাইকারি দর ৳${best.r.wholesalePrice}/${matchedCommodity.unitBn} এবং পরিবহন খরচ (৳${best.r.transportCostPerKg}/কেজি) বাদে নিট দাম **৳${best.netPerKg.toFixed(1)}/${matchedCommodity.unitBn}**।`
          : `For maximum net profit on **${matchedCommodity.nameEn}**, sell at **${best.m?.nameEn}** (${best.m?.districtEn}). Wholesale rate is ৳${best.r.wholesalePrice}/${matchedCommodity.unit}, yielding **৳${best.netPerKg.toFixed(1)}/${matchedCommodity.unit}** net after ৳${best.r.transportCostPerKg}/kg transport.`;
      }

      // Cheapest retail market for consumer
      const cheapest = [...recs].sort((a, b) => a.retailPrice - b.retailPrice)[0];
      const priciest = [...recs].sort((a, b) => b.retailPrice - a.retailPrice)[0];
      const cheapMarket = marketMap.get(cheapest.marketId);
      const priceyMarket = marketMap.get(priciest.marketId);

      return isBn
        ? `আজ **${matchedCommodity.nameBn}** সবচেয়ে কম দামে পাওয়া যাচ্ছে **${cheapMarket?.nameBn}**-এ (খুচরা **৳${cheapest.retailPrice}**/${matchedCommodity.unitBn}, পাইকারি ৳${cheapest.wholesalePrice})। তুলনামূলকভাবে ${priceyMarket?.nameBn}-এ দাম ৳${priciest.retailPrice}।`
        : `Today **${matchedCommodity.nameEn}** is cheapest at **${cheapMarket?.nameEn}** at **৳${cheapest.retailPrice}/${matchedCommodity.unit}** retail (wholesale ৳${cheapest.wholesalePrice}), compared to ৳${priciest.retailPrice} at ${priceyMarket?.nameEn}.`;
    }
  }

  // General summary fallback
  const avgRetail = req.latestRecords.length
    ? Math.round(
        req.latestRecords.reduce((s, r) => s + r.retailPrice, 0) / req.latestRecords.length
      )
    : 0;

  return isBn
    ? `বর্তমানে ৬টি বাজারের ১০টি পণ্যের গড় খুচরা মূল্য ৳${avgRetail}। নির্দিষ্ট পণ্য (যেমন: পেঁয়াজ, আলু, চাল, কাঁচা মরিচ) বা কৃষকের নিট লাভ সম্পর্কে জিজ্ঞাসা করুন।`
    : `Across 6 tracked markets and 10 staples, the current average retail price is ৳${avgRetail}. Ask about a specific item (e.g., Onion, Potato, Miniket Rice, Green Chili), farmer net profit, or today's price anomalies.`;
}

export async function askMarketAssistant(req: AssistantRequest): Promise<AssistantResponse> {
  const cleanQuery = sanitizeInput(req.query);
  if (!cleanQuery) {
    return {
      text:
        req.language === 'bn'
          ? 'অনুগ্রহ করে কৃষি বাজার বা পণ্যের দাম সম্পর্কে একটি প্রশ্ন লিখুন।'
          : 'Please enter a question about agricultural market prices or grocery budgeting.',
      engine: 'statistical',
    };
  }

  const apiKey = getActiveGeminiKey();
  if (!apiKey) {
    return {
      text: runLocalStatisticalAssistant({ ...req, query: cleanQuery }),
      engine: 'statistical',
    };
  }

  const marketMap = new Map(req.markets.map((m) => [m.id, m]));
  const compactSnapshot = req.latestRecords
    .map((r) => {
      const m = marketMap.get(r.marketId)?.nameEn ?? r.marketId;
      const c = req.commodities.find((x) => x.id === r.commodityId)?.nameEn ?? r.commodityId;
      return `${c}@${m}:W=${r.wholesalePrice},R=${r.retailPrice},T=${r.transportCostPerKg}`;
    })
    .join('; ');

  const systemInstruction = [
    'You are AgriPulse AI, a bilingual (English & Bangla) agricultural market and grocery budget assistant for Bangladesh.',
    'STRICT GUARDRAIL: Only answer questions about agricultural prices, wholesale/retail markets, farmer transport/net profit, supply chain anomalies, and household grocery budgeting in Bangladesh. Politely decline unrelated topics.',
    'Never fabricate prices outside the provided live snapshot.',
    `Respond in ${req.language === 'bn' ? 'Bangla (বাংলা)' : 'English'} concisely (2-4 sentences).`,
    `Live Market Snapshot (BDT/unit, W=Wholesale, R=Retail, T=Transport/kg): ${compactSnapshot}`,
  ].join(' ');

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents: [{ role: 'user', parts: [{ text: cleanQuery }] }],
          generationConfig: { temperature: 0.3, maxOutputTokens: 300 },
        }),
      }
    );

    if (!res.ok) {
      throw new Error(`Gemini HTTP ${res.status}`);
    }

    const json = await res.json();
    const text = json?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!text) {
      throw new Error('Empty Gemini response');
    }

    return { text, engine: 'gemini' };
  } catch {
    return {
      text: runLocalStatisticalAssistant({ ...req, query: cleanQuery }),
      engine: 'statistical',
    };
  }
}
