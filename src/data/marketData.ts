export type Language = 'en' | 'bn';
export type UserRole = 'farmer' | 'consumer' | 'agent' | 'admin';
export type ThemeMode = 'light' | 'dark';

export interface Market {
  id: string;
  nameEn: string;
  nameBn: string;
  districtEn: string;
  districtBn: string;
  division: string;
  marketType: 'wholesale' | 'retail' | 'both';
  transportCostPerKg: number;
}

export interface Commodity {
  id: string;
  nameEn: string;
  nameBn: string;
  categoryEn: string;
  categoryBn: string;
  unit: string;
  unitBn: string;
  baselineWholesale: number;
  baselineRetail: number;
}

export interface PriceRecord {
  id: string;
  marketId: string;
  commodityId: string;
  wholesalePrice: number;
  retailPrice: number;
  transportCostPerKg: number;
  recordedDate: string;
  lastUpdated: string;
  isAnomaly?: boolean;
}

export const MARKETS: Market[] = [
  {
    id: 'karwan-bazar',
    nameEn: 'Karwan Bazar',
    nameBn: 'কারওয়ান বাজার',
    districtEn: 'Dhaka',
    districtBn: 'ঢাকা',
    division: 'Dhaka',
    marketType: 'both',
    transportCostPerKg: 3.5,
  },
  {
    id: 'shyambazar',
    nameEn: 'Shyambazar',
    nameBn: 'শ্যামবাজার',
    districtEn: 'Dhaka',
    districtBn: 'ঢাকা',
    division: 'Dhaka',
    marketType: 'wholesale',
    transportCostPerKg: 3.2,
  },
  {
    id: 'khatunganj',
    nameEn: 'Khatunganj',
    nameBn: 'খাতুনগঞ্জ',
    districtEn: 'Chattogram',
    districtBn: 'চট্টগ্রাম',
    division: 'Chattogram',
    marketType: 'both',
    transportCostPerKg: 4.8,
  },
  {
    id: 'mahasthangarh',
    nameEn: 'Mahasthangarh Bazar',
    nameBn: 'মহাস্থানগড় বাজার',
    districtEn: 'Bogura',
    districtBn: 'বগুড়া',
    division: 'Rajshahi',
    marketType: 'wholesale',
    transportCostPerKg: 1.8,
  },
  {
    id: 'shibganj',
    nameEn: 'Shibganj Bazar',
    nameBn: 'শিবগঞ্জ বাজার',
    districtEn: 'Bogura',
    districtBn: 'বগুড়া',
    division: 'Rajshahi',
    marketType: 'both',
    transportCostPerKg: 2.0,
  },
  {
    id: 'jessore-sadar',
    nameEn: 'Jessore Sadar Bazar',
    nameBn: 'যশোর সদর বাজার',
    districtEn: 'Jashore',
    districtBn: 'যশোর',
    division: 'Khulna',
    marketType: 'both',
    transportCostPerKg: 2.5,
  },
  {
    id: 'dinajpur-bahadur',
    nameEn: 'Dinajpur Bahadur Bazar',
    nameBn: 'দিনাজপুর বাহাদুর বাজার',
    districtEn: 'Dinajpur',
    districtBn: 'দিনাজপুর',
    division: 'Rangpur',
    marketType: 'both',
    transportCostPerKg: 1.6,
  },
];

export const COMMODITIES: Commodity[] = [
  {
    id: 'potato',
    nameEn: 'Potato',
    nameBn: 'আলু',
    categoryEn: 'Vegetables',
    categoryBn: 'সবজি',
    unit: 'kg',
    unitBn: 'কেজি',
    baselineWholesale: 36,
    baselineRetail: 45,
  },
  {
    id: 'onion',
    nameEn: 'Onion',
    nameBn: 'পেঁয়াজ',
    categoryEn: 'Spices',
    categoryBn: 'মসলা',
    unit: 'kg',
    unitBn: 'কেজি',
    baselineWholesale: 72,
    baselineRetail: 88,
  },
  {
    id: 'miniket-rice',
    nameEn: 'Miniket Rice',
    nameBn: 'মিনিকেট চাল',
    categoryEn: 'Grains',
    categoryBn: 'শস্য',
    unit: 'kg',
    unitBn: 'কেজি',
    baselineWholesale: 64,
    baselineRetail: 74,
  },
  {
    id: 'green-chili',
    nameEn: 'Green Chili',
    nameBn: 'কাঁচা মরিচ',
    categoryEn: 'Spices',
    categoryBn: 'মসলা',
    unit: 'kg',
    unitBn: 'কেজি',
    baselineWholesale: 110,
    baselineRetail: 140,
  },
  {
    id: 'garlic',
    nameEn: 'Garlic',
    nameBn: 'রসুন',
    categoryEn: 'Spices',
    categoryBn: 'মসলা',
    unit: 'kg',
    unitBn: 'কেজি',
    baselineWholesale: 165,
    baselineRetail: 195,
  },
  {
    id: 'ginger',
    nameEn: 'Ginger',
    nameBn: 'আদা',
    categoryEn: 'Spices',
    categoryBn: 'মসলা',
    unit: 'kg',
    unitBn: 'কেজি',
    baselineWholesale: 180,
    baselineRetail: 215,
  },
  {
    id: 'lentils',
    nameEn: 'Lentils',
    nameBn: 'মসুর ডাল',
    categoryEn: 'Pulses',
    categoryBn: 'ডাল',
    unit: 'kg',
    unitBn: 'কেজি',
    baselineWholesale: 118,
    baselineRetail: 135,
  },
  {
    id: 'tomato',
    nameEn: 'Tomato',
    nameBn: 'টমেটো',
    categoryEn: 'Vegetables',
    categoryBn: 'সবজি',
    unit: 'kg',
    unitBn: 'কেজি',
    baselineWholesale: 48,
    baselineRetail: 64,
  },
  {
    id: 'brinjal',
    nameEn: 'Brinjal',
    nameBn: 'বেগুন',
    categoryEn: 'Vegetables',
    categoryBn: 'সবজি',
    unit: 'kg',
    unitBn: 'কেজি',
    baselineWholesale: 42,
    baselineRetail: 58,
  },
  {
    id: 'soybean-oil',
    nameEn: 'Soybean Oil',
    nameBn: 'সয়াবিন তেল',
    categoryEn: 'Essentials',
    categoryBn: 'নিত্যপণ্য',
    unit: 'L',
    unitBn: 'লিটার',
    baselineWholesale: 156,
    baselineRetail: 170,
  },
];

const MARKET_FACTOR: Record<string, number> = {
  'karwan-bazar': 1.04,
  shyambazar: 0.99,
  khatunganj: 1.03,
  mahasthangarh: 0.91,
  shibganj: 0.93,
  'jessore-sadar': 0.95,
  'dinajpur-bahadur': 0.9,
};

function seededDelta(mIdx: number, cIdx: number, dayOffset: number): number {
  const hash = Math.sin((mIdx + 1) * 17.3 + (cIdx + 1) * 31.7 + dayOffset * 7.1);
  return hash * 0.05;
}

export function generateInitialPriceRecords(days = 14): PriceRecord[] {
  const records: PriceRecord[] = [];
  const baseDate = new Date('2026-12-04T06:00:00+06:00');

  for (let d = days - 1; d >= 0; d--) {
    const dateObj = new Date(baseDate);
    dateObj.setDate(baseDate.getDate() - d);
    const recordedDate = dateObj.toISOString().slice(0, 10);
    const lastUpdated = dateObj.toISOString();

    MARKETS.forEach((market, mIdx) => {
      const mFactor = MARKET_FACTOR[market.id] ?? 1;

      COMMODITIES.forEach((commodity, cIdx) => {
        const trend = ((days - 1 - d) / days) * 0.025;
        const delta = seededDelta(mIdx, cIdx, d);
        let wholesale = Math.round(commodity.baselineWholesale * mFactor * (1 + trend + delta));
        let retail = Math.round(commodity.baselineRetail * mFactor * (1 + trend + delta * 1.1));
        let isAnomaly = false;

        // Intentional Anomaly 1: Green Chili spike at Karwan Bazar on latest day
        if (d === 0 && market.id === 'karwan-bazar' && commodity.id === 'green-chili') {
          wholesale = Math.round(commodity.baselineWholesale * 1.48);
          retail = Math.round(commodity.baselineRetail * 1.65);
          isAnomaly = true;
        }

        // Intentional Anomaly 2: Onion spike at Khatunganj on latest day
        if (d === 0 && market.id === 'khatunganj' && commodity.id === 'onion') {
          wholesale = Math.round(commodity.baselineWholesale * 1.38);
          retail = Math.round(commodity.baselineRetail * 1.52);
          isAnomaly = true;
        }

        if (retail <= wholesale) {
          retail = wholesale + 5;
        }

        records.push({
          id: `${market.id}_${commodity.id}_${recordedDate}`,
          marketId: market.id,
          commodityId: commodity.id,
          wholesalePrice: wholesale,
          retailPrice: retail,
          transportCostPerKg: market.transportCostPerKg,
          recordedDate,
          lastUpdated,
          isAnomaly,
        });
      });
    });
  }

  return records;
}

export const DEMO_CREDENTIALS = [
  {
    role: 'farmer' as const,
    labelEn: 'Farmer Demo',
    labelBn: 'কৃষক ডেমো',
    email: 'farmer@agripulse.bd',
    password: 'AgriFarmer#2026',
    nameEn: 'Abdul Karim (Bogura)',
    nameBn: 'আব্দুল করিম (বগুড়া)',
  },
  {
    role: 'consumer' as const,
    labelEn: 'User / Consumer Demo',
    labelBn: 'ভোক্তা ডেমো',
    email: 'user@agripulse.bd',
    password: 'AgriBuyer#2026',
    nameEn: 'Nusrat Jahan (Dhaka)',
    nameBn: 'নুসরাত জাহান (ঢাকা)',
  },
  {
    role: 'agent' as const,
    labelEn: 'Market Agent Demo',
    labelBn: 'মার্কেট এজেন্ট ডেমো',
    email: 'agent@agripulse.bd',
    password: 'AgriAgent#2026',
    nameEn: 'Farhana Akter (Field Agent)',
    nameBn: 'ফারহানা আক্তার (ফিল্ড এজেন্ট)',
  },
  {
    role: 'admin' as const,
    labelEn: 'Admin Demo',
    labelBn: 'অ্যাডমিন ডেমো',
    email: 'admin@agripulse.bd',
    password: 'AgriAdmin#2026',
    nameEn: 'Market Moderator',
    nameBn: 'বাজার মডারেটর',
  },
];

export const MVP_SCOPE_COMPARISON = [
  {
    areaEn: 'Market Data',
    areaBn: 'বাজার তথ্য',
    mvpEn: '14-day Bangladeshi dataset (6 markets, 10 staples) + Supabase/localStorage sync',
    mvpBn: '১৪ দিনের বাংলাদেশি ডেটাসেট (৬টি বাজার, ১০টি পণ্য) + সুপাবেস/লোকালস্টোরেজ',
    futureEn: 'Live DAM govt API feed & verified vendor submissions',
    futureBn: 'সরকারি ড্যাম এপিআই এবং যাচাইকৃত বিক্রেতা ইনপুট',
  },
  {
    areaEn: 'Farmer Intelligence',
    areaBn: 'কৃষক সহায়তা',
    mvpEn: 'Net Profit Calculator (transport deduction), 7-day trends & selling signals',
    mvpBn: 'পরিবহন খরচ বাদে নিট লাভ ক্যালকুলেটর ও ৭ দিনের বিক্রয় সংকেত',
    futureEn: 'Direct B2B buyer matching & bKash/Nagad escrow',
    futureBn: 'সরাসরি বিটুবি ক্রেতা ম্যাচিং ও বিকাশ/নগদ পেমেন্ট',
  },
  {
    areaEn: 'Consumer Tools',
    areaBn: 'ভোক্তা সুবিধা',
    mvpEn: 'Smart Bazar Cart Optimizer with exact ৳ savings & target budget alerts',
    mvpBn: 'স্মার্ট বাজার কার্ট অপটিমাইজার ও বাজেট মূল্য সতর্কতা',
    futureEn: 'SMS/WhatsApp price drop alerts & group buying',
    futureBn: 'এসএমএস/হোয়াটসঅ্যাপ সতর্কতা ও যৌথ ক্রয়',
  },
  {
    areaEn: 'AI & Transparency',
    areaBn: 'এআই ও স্বচ্ছতা',
    mvpEn: 'Bilingual Gemini 2.5 Flash Assistant + statistical fallback & Anomaly Detector',
    mvpBn: 'দ্বিভাষিক জেমিনি এআই সহকারী + অসঙ্গতি শনাক্তকরণ',
    futureEn: 'Bangla voice-first assistant & flood/weather crop modeling',
    futureBn: 'বাংলা ভয়েস অ্যাসিস্ট্যান্ট ও আবহাওয়াভিত্তিক পূর্বাভাস',
  },
];
