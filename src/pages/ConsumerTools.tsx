import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Bell,
  CheckCircle2,
  Clock,
  LocateFixed,
  MapPin,
  Plus,
  Search,
  ShoppingBasket,
  Trash2,
  Wallet,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  ADJACENT_DIVISIONS,
  BD_DISTRICTS,
  BD_DIVISIONS,
  BdDivision,
  findNearestDistrict,
  getDistanceBetweenDistrictsKm,
} from '../data/bdLocations';
import { DashboardSkeleton } from '../components/LoadingSkeleton';
import { EmptyState } from '../components/EmptyState';

interface CartItem {
  commodityId: string;
  quantity: number;
}

interface PriceAlert {
  id: string;
  commodityId: string;
  targetPrice: number;
}

const ALERTS_STORAGE_KEY = 'agripulse_price_alerts_v1';
const CONSUMER_DISTRICT_STORAGE_KEY = 'agripulse_consumer_district_v1';

function formatTravelEstimate(km: number, isBn: boolean): string {
  if (km <= 8) return isBn ? '~১৫ মিনিট (স্থানীয়)' : '~15 min (local)';
  const mins = Math.round((km / 45) * 60);
  if (mins < 60) return isBn ? `~${mins} মিনিট` : `~${mins} min`;
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  return isBn ? `~${hrs} ঘণ্টা ${rem} মি.` : `~${hrs}h ${rem}m`;
}

export const ConsumerTools: React.FC = () => {
  const { language, markets, commodities, latestRecords, isLoadingData } = useApp();
  const isBn = language === 'bn';

  const [selectedDivision, setSelectedDivision] = useState<string>('ALL');
  const [selectedDistrict, setSelectedDistrict] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(CONSUMER_DISTRICT_STORAGE_KEY);
      if (saved === 'ALL' || (saved && BD_DISTRICTS.some((d) => d.nameEn === saved))) {
        return saved;
      }
    } catch {
      // Ignore storage error
    }
    return 'Dhaka';
  });
  const [districtSearch, setDistrictSearch] = useState<string>('');
  const [gpsStatus, setGpsStatus] = useState<string>('');
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [comparisonCommodityId, setComparisonCommodityId] = useState<string>(
    commodities[0]?.id ?? 'potato'
  );
  const [comparisonScope, setComparisonScope] = useState<'local' | 'all'>('local');

  const [cart, setCart] = useState<CartItem[]>(() =>
    commodities.slice(0, 3).map((c, idx) => ({
      commodityId: c.id,
      quantity: idx === 1 ? 2 : 5,
    }))
  );
  const [newCommodityId, setNewCommodityId] = useState<string>(
    commodities[3]?.id ?? commodities[0]?.id ?? 'lentils'
  );
  const [newQuantity, setNewQuantity] = useState<number>(2);
  const [maxBudget, setMaxBudget] = useState<string>('');

  const [alerts, setAlerts] = useState<PriceAlert[]>(() => {
    try {
      const raw = localStorage.getItem(ALERTS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PriceAlert[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage error
    }
    return [];
  });

  const [alertCommodityId, setAlertCommodityId] = useState<string>('tomato');
  const [alertTargetPrice, setAlertTargetPrice] = useState<number>(60);

  useEffect(() => {
    try {
      localStorage.setItem(CONSUMER_DISTRICT_STORAGE_KEY, selectedDistrict);
    } catch {
      // Ignore quota errors
    }
  }, [selectedDistrict]);

  useEffect(() => {
    try {
      localStorage.setItem(ALERTS_STORAGE_KEY, JSON.stringify(alerts));
    } catch {
      // Ignore quota errors
    }
  }, [alerts]);

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setGpsStatus(
        isBn
          ? 'আপনার ব্রাউজার GPS লোকেশন সমর্থন করে না; অনুগ্রহ করে জেলা নির্বাচন করুন।'
          : 'GPS is not supported in this browser; please select your district manually.'
      );
      return;
    }
    setIsLocating(true);
    setGpsStatus('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nearest = findNearestDistrict(pos.coords.latitude, pos.coords.longitude);
        setSelectedDivision(nearest.division);
        setSelectedDistrict(nearest.nameEn);
        setGpsStatus(
          isBn
            ? `GPS থেকে শনাক্ত জেলা: ${nearest.nameBn}`
            : `Detected district via GPS: ${nearest.nameEn}`
        );
        setIsLocating(false);
      },
      () => {
        setGpsStatus(
          isBn
            ? 'GPS অনুমতি পাওয়া যায়নি; নিচের তালিকা থেকে জেলা বেছে নিন।'
            : 'Location permission denied; please pick your district below.'
        );
        setIsLocating(false);
      },
      { timeout: 6000 }
    );
  };

  const filteredDistricts = useMemo(() => {
    const q = districtSearch.trim().toLowerCase();
    return BD_DISTRICTS.filter((d) => {
      if (selectedDivision !== 'ALL' && d.division !== selectedDivision) return false;
      if (!q) return true;
      return d.nameEn.toLowerCase().includes(q) || d.nameBn.includes(districtSearch.trim());
    });
  }, [selectedDivision, districtSearch]);

  const activeDistrictObj = useMemo(() => {
    if (selectedDistrict === 'ALL') return null;
    return BD_DISTRICTS.find((d) => d.nameEn === selectedDistrict) ?? null;
  }, [selectedDistrict]);

  const referenceDistrictEn = activeDistrictObj?.nameEn ?? 'Dhaka';

  const marketDistances = useMemo(() => {
    const map = new Map<string, number>();
    markets.forEach((m) => {
      map.set(m.id, getDistanceBetweenDistrictsKm(referenceDistrictEn, m.districtEn));
    });
    return map;
  }, [markets, referenceDistrictEn]);

  const nearestMarketEntry = useMemo(() => {
    if (markets.length === 0) return null;
    let best = markets[0];
    let bestDist = marketDistances.get(best.id) ?? 999;
    for (const m of markets) {
      const dist = marketDistances.get(m.id) ?? 999;
      if (dist < bestDist) {
        best = m;
        bestDist = dist;
      }
    }
    return {
      market: best,
      distanceKm: bestDist,
      travelText: formatTravelEstimate(bestDist, isBn),
    };
  }, [markets, marketDistances, isBn]);

  const commodityMap = useMemo(() => new Map(commodities.map((c) => [c.id, c])), [commodities]);
  const marketMap = useMemo(() => new Map(markets.map((m) => [m.id, m])), [markets]);

  const handleAddToCart = () => {
    const qty = Math.max(1, Number.isFinite(newQuantity) ? newQuantity : 1);
    setCart((prev) => {
      const existing = prev.find((item) => item.commodityId === newCommodityId);
      if (existing) {
        return prev.map((item) =>
          item.commodityId === newCommodityId ? { ...item, quantity: item.quantity + qty } : item
        );
      }
      return [...prev, { commodityId: newCommodityId, quantity: qty }];
    });
  };

  const handleUpdateQty = (commodityId: string, qty: number) => {
    const cleanQty = Math.max(0.5, Number.isFinite(qty) ? qty : 1);
    setCart((prev) =>
      prev.map((item) => (item.commodityId === commodityId ? { ...item, quantity: cleanQty } : item))
    );
  };

  const handleRemoveItem = (commodityId: string) => {
    setCart((prev) => prev.filter((item) => item.commodityId !== commodityId));
  };

  // Evaluate Cart across all 6 markets
  const marketTotals = useMemo(() => {
    if (cart.length === 0) return [];

    const homeDiv = activeDistrictObj?.division ?? null;
    const nearbyDivs = homeDiv ? (ADJACENT_DIVISIONS[homeDiv] ?? [homeDiv]) : null;

    return markets
      .map((market) => {
        let total = 0;
        let missingCount = 0;

        cart.forEach((item) => {
          const rec = latestRecords.find(
            (r) => r.marketId === market.id && r.commodityId === item.commodityId
          );
          if (rec) {
            total += rec.retailPrice * item.quantity;
          } else {
            missingCount += 1;
          }
        });

        const distanceKm = marketDistances.get(market.id) ?? 180;
        const isNearest = nearestMarketEntry?.market.id === market.id;
        const isHomeDistrict =
          activeDistrictObj !== null &&
          market.districtEn.trim().toLowerCase() === activeDistrictObj.nameEn.toLowerCase();
        const isSameOrNearbyRegion =
          nearbyDivs !== null && nearbyDivs.includes(market.division as BdDivision);
        const proximity: 'district' | 'region' | 'distant' = isHomeDistrict
          ? 'district'
          : isSameOrNearbyRegion
            ? 'region'
            : 'distant';

        return {
          market,
          total: Math.round(total),
          missingCount,
          distanceKm,
          isNearest,
          proximity,
        };
      })
      .sort((a, b) => a.total - b.total);
  }, [cart, markets, latestRecords, activeDistrictObj, marketDistances, nearestMarketEntry]);

  const scopedCartMarkets = useMemo(() => {
    if (selectedDistrict === 'ALL' || comparisonScope === 'all') return marketTotals;
    const districtOnly = marketTotals.filter((m) => m.proximity === 'district');
    if (districtOnly.length > 0) return districtOnly;
    const regionalOnly = marketTotals.filter((m) => m.proximity !== 'distant');
    return regionalOnly.length > 0 ? regionalOnly : marketTotals;
  }, [marketTotals, selectedDistrict, comparisonScope]);

  const cheapest = scopedCartMarkets[0] ?? marketTotals[0];
  const mostExpensive =
    scopedCartMarkets[scopedCartMarkets.length - 1] ?? marketTotals[marketTotals.length - 1];
  const nearestCartMarket = useMemo(
    () => marketTotals.find((m) => m.isNearest) ?? marketTotals[0],
    [marketTotals]
  );
  const savings =
    cheapest && mostExpensive ? Math.max(0, mostExpensive.total - cheapest.total) : 0;
  const parsedBudget = Number(maxBudget);
  const hasBudget = maxBudget.trim() !== '' && Number.isFinite(parsedBudget) && parsedBudget > 0;
  const withinBudget = hasBudget && cheapest ? cheapest.total <= parsedBudget : true;

  // Smart Buyer Retail Price Comparison (Local vs. Regional / Nationwide)
  const {
    comparisonRows,
    cheapestRetailRow,
    nearestRetailRow,
    isComparisonRegionalFallback,
  } = useMemo(() => {
    const homeDiv = activeDistrictObj?.division ?? null;
    const nearbyDivs = homeDiv ? (ADJACENT_DIVISIONS[homeDiv] ?? [homeDiv]) : null;

    const allRows = latestRecords
      .filter((r) => r.commodityId === comparisonCommodityId)
      .map((rec) => {
        const market = marketMap.get(rec.marketId);
        if (!market) return null;
        const distanceKm = marketDistances.get(market.id) ?? 180;
        const isNearest = nearestMarketEntry?.market.id === market.id;
        const isHomeDistrict =
          activeDistrictObj !== null &&
          market.districtEn.trim().toLowerCase() === activeDistrictObj.nameEn.toLowerCase();
        const isSameOrNearbyRegion =
          nearbyDivs !== null && nearbyDivs.includes(market.division as BdDivision);
        const proximity: 'district' | 'region' | 'distant' = isHomeDistrict
          ? 'district'
          : isSameOrNearbyRegion
            ? 'region'
            : 'distant';

        return {
          market,
          retailPrice: rec.retailPrice,
          wholesalePrice: rec.wholesalePrice,
          distanceKm,
          travelText: formatTravelEstimate(distanceKm, isBn),
          isNearest,
          proximity,
        };
      })
      .filter((row): row is NonNullable<typeof row> => row !== null);

    const nationwideCheapest = [...allRows].sort((a, b) => a.retailPrice - b.retailPrice)[0];
    const nearestRow = [...allRows].sort((a, b) => a.distanceKm - b.distanceKm)[0];

    if (selectedDistrict === 'ALL' || comparisonScope === 'all') {
      const sorted = [...allRows].sort(
        (a, b) => a.retailPrice - b.retailPrice || a.distanceKm - b.distanceKm
      );
      return {
        comparisonRows: sorted,
        cheapestRetailRow: nationwideCheapest,
        nearestRetailRow: nearestRow,
        isComparisonRegionalFallback: false,
      };
    }

    const districtMatches = allRows.filter((r) => r.proximity === 'district');
    const regionalMatches = allRows.filter((r) => r.proximity !== 'distant');
    const finalRows = (regionalMatches.length > 0 ? regionalMatches : allRows).sort(
      (a, b) => a.distanceKm - b.distanceKm || a.retailPrice - b.retailPrice
    );

    return {
      comparisonRows: finalRows,
      cheapestRetailRow:
        [...finalRows].sort((a, b) => a.retailPrice - b.retailPrice)[0] ?? nationwideCheapest,
      nearestRetailRow: nearestRow,
      isComparisonRegionalFallback: districtMatches.length === 0 && regionalMatches.length > 0,
    };
  }, [
    latestRecords,
    comparisonCommodityId,
    marketMap,
    marketDistances,
    nearestMarketEntry,
    activeDistrictObj,
    selectedDistrict,
    comparisonScope,
    isBn,
  ]);

  const comparisonCommodity = useMemo(
    () => commodityMap.get(comparisonCommodityId) ?? commodities[0],
    [commodityMap, comparisonCommodityId, commodities]
  );

  const handleAddAlert = () => {
    if (!Number.isFinite(alertTargetPrice) || alertTargetPrice <= 0) return;
    setAlerts((prev) => [
      ...prev.filter((a) => a.commodityId !== alertCommodityId),
      {
        id: `alert-${alertCommodityId}-${Date.now()}`,
        commodityId: alertCommodityId,
        targetPrice: Math.round(alertTargetPrice),
      },
    ]);
  };

  const handleRemoveAlert = (id: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  };

  const evaluatedAlerts = useMemo(() => {
    return alerts.map((alert) => {
      const commodity = commodityMap.get(alert.commodityId);
      const matchingRecords = latestRecords.filter((r) => r.commodityId === alert.commodityId);
      const lowestRecord = matchingRecords.reduce(
        (min, cur) => (!min || cur.retailPrice < min.retailPrice ? cur : min),
        matchingRecords[0]
      );
      const lowestMarket = lowestRecord
        ? markets.find((m) => m.id === lowestRecord.marketId)
        : undefined;
      const isTriggered = lowestRecord ? lowestRecord.retailPrice <= alert.targetPrice : false;

      return {
        alert,
        commodity,
        lowestPrice: lowestRecord?.retailPrice ?? 0,
        lowestMarket,
        isTriggered,
      };
    });
  }, [alerts, commodityMap, latestRecords, markets]);

  if (isLoadingData) {
    return <DashboardSkeleton />;
  }

  if (latestRecords.length === 0) {
    return (
      <div className="mx-auto max-w-7xl">
        <EmptyState />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Page Header + 64-District & GPS Filter Bar */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
            {isBn ? 'স্মার্ট বাজার ও বাজেট অপটিমাইজার' : 'Smart Bazar & Budget Optimizer'}
          </h1>
          <p className="mt-1 text-sm text-[#475569] dark:text-slate-400">
            {isBn
              ? '৬৪ জেলার মধ্যে আপনার এলাকা বা নিকটতম বাজার বেছে নিন, খুচরা দর ও সাশ্রয় তুলনা করুন।'
              : 'Select any of Bangladesh’s 64 districts or detect your nearest market to compare retail prices and savings.'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleUseMyLocation}
          disabled={isLocating}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-[#059669] transition hover:bg-emerald-100 disabled:opacity-60 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-400 dark:hover:bg-emerald-950/70 lg:self-auto"
        >
          <LocateFixed className={`h-4 w-4 ${isLocating ? 'animate-spin' : ''}`} />
          <span>
            {isLocating
              ? isBn
                ? 'লোকেশন খোঁজা হচ্ছে...'
                : 'Detecting location...'
              : isBn
                ? 'আমার লোকেশন ব্যবহার করুন'
                : 'Use My Location'}
          </span>
        </button>
      </div>

      {/* 64-District & Division Filter Bar + Nearest Market Highlight */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#111827] lg:col-span-7">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label
                htmlFor="consumer-division"
                className="block text-[11px] font-semibold text-[#475569] dark:text-slate-400"
              >
                {isBn ? 'বিভাগ ফিল্টার' : 'Filter by Division'}
              </label>
              <select
                id="consumer-division"
                value={selectedDivision}
                onChange={(e) => {
                  const nextDiv = e.target.value;
                  setSelectedDivision(nextDiv);
                  if (nextDiv !== 'ALL') {
                    const stillValid = BD_DISTRICTS.some(
                      (d) => d.nameEn === selectedDistrict && d.division === nextDiv
                    );
                    if (!stillValid) {
                      const firstInDiv = BD_DISTRICTS.find((d) => d.division === nextDiv);
                      if (firstInDiv) setSelectedDistrict(firstInDiv.nameEn);
                    }
                  }
                }}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm font-semibold text-[#0F172A] focus:border-[#059669] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
              >
                <option value="ALL">{isBn ? 'সকল বিভাগ (৮টি)' : 'All Divisions (8)'}</option>
                {BD_DIVISIONS.map((div) => (
                  <option key={div.id} value={div.id}>
                    {isBn ? div.nameBn : div.nameEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="consumer-district-search"
                className="block text-[11px] font-semibold text-[#475569] dark:text-slate-400"
              >
                {isBn ? 'জেলা খুঁজুন' : 'Search District'}
              </label>
              <div className="relative mt-1">
                <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  id="consumer-district-search"
                  type="text"
                  value={districtSearch}
                  onChange={(e) => setDistrictSearch(e.target.value)}
                  placeholder={isBn ? 'যেমন: ঢাকা, বগুড়া...' : 'e.g. Dhaka, Bogura...'}
                  className="w-full rounded-lg border border-slate-200 bg-[#F8FAFC] py-2 pl-8 pr-3 text-sm text-[#0F172A] focus:border-[#059669] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="consumer-district"
                className="block text-[11px] font-semibold text-[#475569] dark:text-slate-400"
              >
                {isBn ? 'আপনার জেলা (৬৪ জেলা)' : 'Your District (64 Districts)'}
              </label>
              <select
                id="consumer-district"
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm font-semibold text-[#0F172A] focus:border-[#059669] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
              >
                <option value="ALL">{isBn ? 'সকল জেলা (সারাদেশ)' : 'All Districts (Nationwide)'}</option>
                {BD_DIVISIONS.filter(
                  (div) => selectedDivision === 'ALL' || div.id === selectedDivision
                ).map((div) => {
                  const list = filteredDistricts.filter((d) => d.division === div.id);
                  if (list.length === 0) return null;
                  return (
                    <optgroup key={div.id} label={isBn ? div.nameBn : div.nameEn}>
                      {list.map((dist) => (
                        <option key={dist.nameEn} value={dist.nameEn}>
                          {isBn ? dist.nameBn : dist.nameEn}
                        </option>
                      ))}
                    </optgroup>
                  );
                })}
              </select>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-lg border border-slate-200 bg-[#F8FAFC] p-0.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setComparisonScope('local')}
                className={`rounded-md px-3 py-1 transition ${
                  comparisonScope === 'local'
                    ? 'bg-[#059669] text-white'
                    : 'text-[#475569] hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {isBn ? 'নিকটস্থ ও আঞ্চলিক বাজার' : 'Nearby & Regional'}
              </button>
              <button
                type="button"
                onClick={() => setComparisonScope('all')}
                className={`rounded-md px-3 py-1 transition ${
                  comparisonScope === 'all'
                    ? 'bg-[#059669] text-white'
                    : 'text-[#475569] hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {isBn ? 'সকল বাজার (সারাদেশ)' : 'All Markets (Nationwide)'}
              </button>
            </div>

            {gpsStatus && (
              <span className="text-xs font-medium text-[#059669] dark:text-emerald-400">
                {gpsStatus}
              </span>
            )}
          </div>
        </section>

        {/* Nearest Market Highlight Card */}
        {nearestMarketEntry && (
          <section className="flex flex-col justify-between rounded-xl border border-emerald-200 bg-gradient-to-br from-emerald-50/90 to-white p-4 shadow-sm dark:border-emerald-900/60 dark:from-emerald-950/35 dark:to-[#111827] lg:col-span-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#059669] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                  <MapPin className="h-3 w-3" />
                  {isBn ? 'নিকটতম বাজার' : 'Nearest Market'}
                </span>
                <h2 className="mt-2 text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  {isBn ? nearestMarketEntry.market.nameBn : nearestMarketEntry.market.nameEn}
                </h2>
                <p className="text-xs text-[#475569] dark:text-slate-400">
                  {isBn
                    ? `${nearestMarketEntry.market.districtBn} জেলা · ${nearestMarketEntry.market.division} বিভাগ`
                    : `${nearestMarketEntry.market.districtEn} District · ${nearestMarketEntry.market.division} Division`}
                </p>
              </div>

              {nearestCartMarket && (
                <div className="text-right">
                  <div className="text-[11px] font-semibold text-[#475569] dark:text-slate-400">
                    {isBn ? 'কার্ট মূল্য' : 'Basket Total'}
                  </div>
                  <div className="tabular-nums text-xl font-bold text-[#059669] dark:text-emerald-400">
                    ৳{nearestCartMarket.total.toLocaleString()}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-4 border-t border-emerald-200/70 pt-2.5 text-xs font-semibold text-[#0F172A] dark:border-emerald-900/50 dark:text-slate-200">
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <MapPin className="h-3.5 w-3.5 text-[#059669]" />
                {isBn
                  ? `দূরত্ব: ~${nearestMarketEntry.distanceKm} কি.মি.`
                  : `Distance: ~${nearestMarketEntry.distanceKm} km`}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#D97706]" />
                {isBn
                  ? `যাতায়াত/ডেলিভারি: ${nearestMarketEntry.travelText}`
                  : `Travel/Delivery: ${nearestMarketEntry.travelText}`}
              </span>
            </div>
          </section>
        )}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Smart Bazar Cart Optimizer */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827] lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-400">
                <ShoppingBasket className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  {isBn ? 'স্মার্ট বাজার কার্ট' : 'Smart Bazar Cart'}
                </h2>
                <p className="text-xs text-[#475569] dark:text-slate-400">
                  {isBn ? 'পণ্য ও পরিমাণ যোগ করে মোট খরচ তুলনা করুন' : 'Add items and quantities to compare all 6 markets'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Wallet className="h-4 w-4 text-[#D97706]" />
              <input
                type="number"
                value={maxBudget}
                onChange={(e) => setMaxBudget(e.target.value)}
                placeholder={isBn ? 'সর্বোচ্চ বাজেট (৳)' : 'Max Budget (৳)'}
                aria-label="Max budget in BDT"
                className="tabular-nums w-36 rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#0F172A] focus:border-[#059669] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
              />
            </div>
          </div>

          {/* Add Item Bar */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <select
              value={newCommodityId}
              onChange={(e) => setNewCommodityId(e.target.value)}
              aria-label="Select commodity to add"
              className="flex-1 rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] focus:border-[#059669] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
            >
              {commodities.map((c) => (
                <option key={c.id} value={c.id}>
                  {isBn ? c.nameBn : c.nameEn}
                </option>
              ))}
            </select>

            <input
              type="number"
              min={1}
              max={100}
              value={newQuantity}
              onChange={(e) => setNewQuantity(Number(e.target.value))}
              aria-label="Quantity"
              className="tabular-nums w-20 rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm font-semibold text-[#0F172A] focus:border-[#059669] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
            />

            <button
              onClick={handleAddToCart}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#059669] px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-[#047857]"
            >
              <Plus className="h-4 w-4" />
              <span>{isBn ? 'যোগ করুন' : 'Add'}</span>
            </button>
          </div>

          {/* Cart Items List */}
          <div className="mt-4 divide-y divide-slate-100 rounded-lg border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
            {cart.map((item) => {
              const commodity = commodityMap.get(item.commodityId);
              if (!commodity) return null;
              return (
                <div key={item.commodityId} className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                  <div>
                    <div className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                      {isBn ? commodity.nameBn : commodity.nameEn}
                    </div>
                    <div className="text-xs text-[#475569] dark:text-slate-400">
                      {isBn ? `একক: ${commodity.unitBn}` : `Unit: ${commodity.unit}`}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={0.5}
                      step={0.5}
                      value={item.quantity}
                      onChange={(e) => handleUpdateQty(item.commodityId, Number(e.target.value))}
                      className="tabular-nums w-16 rounded-md border border-slate-200 bg-[#F8FAFC] px-2 py-1 text-center text-xs font-semibold text-[#0F172A] dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
                    />
                    <button
                      onClick={() => handleRemoveItem(item.commodityId)}
                      className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-[#DC2626] dark:hover:bg-red-950/40"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
            {cart.length === 0 && (
              <div className="p-6 text-center text-xs text-[#475569] dark:text-slate-400">
                {isBn ? 'আপনার বাজার কার্ট খালি।' : 'Your bazar cart is empty. Add items above.'}
              </div>
            )}
          </div>

          {/* Market Comparison Result */}
          {cheapest && (
            <div className="mt-5 space-y-3">
              <div
                className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 ${
                  withinBudget
                    ? 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-900/60 dark:bg-emerald-950/30'
                    : 'border-red-200 bg-red-50/70 dark:border-red-900/60 dark:bg-red-950/30'
                }`}
              >
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wide text-[#059669] dark:text-emerald-400">
                    {isBn ? 'সবচেয়ে সাশ্রয়ী বাজার' : 'Cheapest Market'}
                  </div>
                  <div className="text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    {isBn ? cheapest.market.nameBn : cheapest.market.nameEn}
                  </div>
                  {hasBudget && (
                    <div
                      className={`mt-0.5 text-xs font-semibold ${
                        withinBudget
                          ? 'text-[#059669] dark:text-emerald-400'
                          : 'text-[#DC2626] dark:text-red-400'
                      }`}
                    >
                      {withinBudget
                        ? isBn
                          ? `বাজেটের মধ্যে আছে (সীমা: ৳${parsedBudget})`
                          : `Fits within your ৳${parsedBudget} budget`
                        : isBn
                          ? `বাজেটের চেয়ে ৳${cheapest.total - parsedBudget} বেশি`
                          : `Exceeds ৳${parsedBudget} budget by ৳${cheapest.total - parsedBudget}`}
                    </div>
                  )}
                </div>

                <div className="text-right">
                  <div className="tabular-nums text-2xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    ৳{cheapest.total.toLocaleString()}
                  </div>
                  <div className="tabular-nums text-xs font-semibold text-[#059669] dark:text-emerald-400">
                    {isBn ? `সাশ্রয়: ৳${savings}` : `Total Savings: ৳${savings}`}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {scopedCartMarkets.map((m, idx) => (
                  <div
                    key={m.market.id}
                    className={`rounded-lg border p-2.5 text-xs ${
                      idx === 0
                        ? 'border-[#059669] bg-emerald-50/40 dark:bg-emerald-950/20'
                        : 'border-slate-200 bg-[#F8FAFC] dark:border-slate-800 dark:bg-slate-900'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <div className="truncate font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                        {isBn ? m.market.nameBn : m.market.nameEn}
                      </div>
                      {m.isNearest && (
                        <span className="shrink-0 rounded bg-emerald-100 px-1.5 py-0.5 text-[9px] font-bold text-[#059669] dark:bg-emerald-950/80 dark:text-emerald-300">
                          {isBn ? 'নিকটতম' : 'Nearest'}
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 text-[10px] text-[#475569] dark:text-slate-400">
                      ~{m.distanceKm} {isBn ? 'কি.মি.' : 'km'}
                    </div>
                    <div className="tabular-nums mt-1 text-sm font-bold text-[#059669] dark:text-emerald-400">
                      ৳{m.total.toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Target Price Alert Manager */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827] lg:col-span-5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-[#D97706] dark:bg-amber-950/60 dark:text-amber-400">
              <Bell className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                {isBn ? 'টার্গেট মূল্য সতর্কতা' : 'Target Price Alert Manager'}
              </h2>
              <p className="text-xs text-[#475569] dark:text-slate-400">
                {isBn
                  ? 'কাঙ্ক্ষিত দামে নামলে তাৎক্ষণিক সতর্কতা দেখুন'
                  : 'Set target retail prices (saved locally) for instant alerts'}
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <select
              value={alertCommodityId}
              onChange={(e) => setAlertCommodityId(e.target.value)}
              aria-label="Alert commodity"
              className="flex-1 rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] focus:border-[#059669] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
            >
              {commodities.map((c) => (
                <option key={c.id} value={c.id}>
                  {isBn ? c.nameBn : c.nameEn}
                </option>
              ))}
            </select>

            <input
              type="number"
              min={1}
              value={alertTargetPrice}
              onChange={(e) => setAlertTargetPrice(Number(e.target.value))}
              aria-label="Target price"
              className="tabular-nums w-24 rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm font-semibold text-[#0F172A] focus:border-[#059669] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
            />

            <button
              onClick={handleAddAlert}
              className="rounded-lg bg-[#D97706] px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-amber-700"
            >
              {isBn ? 'সেট করুন' : 'Set Alert'}
            </button>
          </div>

          <div className="mt-4 space-y-2.5">
            {evaluatedAlerts.map(({ alert, commodity, lowestPrice, lowestMarket, isTriggered }) => {
              if (!commodity) return null;
              return (
                <div
                  key={alert.id}
                  className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 ${
                    isTriggered
                      ? 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-900/60 dark:bg-emerald-950/30'
                      : 'border-slate-200 bg-[#F8FAFC] dark:border-slate-800 dark:bg-slate-900'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                        {isBn ? commodity.nameBn : commodity.nameEn}
                      </span>
                      {isTriggered ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#059669] px-2 py-0.5 text-[10px] font-bold text-white">
                          <CheckCircle2 className="h-3 w-3" />
                          {isBn ? 'টার্গেট পূরণ' : 'Target Met'}
                        </span>
                      ) : (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-[#D97706] dark:bg-amber-950/60 dark:text-amber-400">
                          {isBn ? 'নজরদারিতে' : 'Watching'}
                        </span>
                      )}
                    </div>
                    <div className="tabular-nums mt-1 text-xs text-[#475569] dark:text-slate-400">
                      {isBn
                        ? `টার্গেট: ৳${alert.targetPrice} · সর্বনিম্ন: ৳${lowestPrice} (${lowestMarket?.nameBn ?? ''})`
                        : `Target: ৳${alert.targetPrice} · Lowest: ৳${lowestPrice} (${lowestMarket?.nameEn ?? ''})`}
                    </div>
                  </div>

                  <button
                    onClick={() => handleRemoveAlert(alert.id)}
                    className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-[#DC2626] dark:hover:bg-red-950/40"
                    aria-label="Delete alert"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
            {evaluatedAlerts.length === 0 && (
              <p className="py-6 text-center text-xs text-[#475569] dark:text-slate-400">
                {isBn ? 'কোনো মূল্য সতর্কতা সেট করা হয়নি।' : 'No price alerts configured yet.'}
              </p>
            )}
          </div>
        </section>
      </div>

      {/* Smart Buyer Price Comparison (Local vs. Regional / Nationwide) */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-400">
              <BarChart3 className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                {isBn
                  ? 'স্মার্ট ক্রেতা দর তুলনা (নিকটতম বনাম সবচেয়ে সস্তা)'
                  : 'Smart Buyer Price Comparison (Local vs. Regional)'}
              </h2>
              <p className="text-xs text-[#475569] dark:text-slate-400">
                {isComparisonRegionalFallback && activeDistrictObj
                  ? isBn
                    ? `${activeDistrictObj.nameBn} জেলায় সরাসরি বাজার না থাকায় নিকটবর্তী বিভাগীয় বাজার দেখানো হচ্ছে`
                    : `No direct tracked market in ${activeDistrictObj.nameEn}; showing nearby regional markets`
                  : isBn
                    ? 'দূরত্ব ও প্রতি কেজি খুচরা দরের ভিত্তিতে বাজার র‍্যাংকিং'
                    : 'Ranked by proximity and lowest retail price (৳/kg)'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="buyer-comparison-crop" className="text-xs font-semibold text-[#475569] dark:text-slate-400">
              {isBn ? 'পণ্য:' : 'Item:'}
            </label>
            <select
              id="buyer-comparison-crop"
              value={comparisonCommodityId}
              onChange={(e) => setComparisonCommodityId(e.target.value)}
              className="rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-1.5 text-sm font-semibold text-[#0F172A] focus:border-[#059669] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
            >
              {commodities.map((c) => (
                <option key={c.id} value={c.id}>
                  {isBn ? c.nameBn : c.nameEn}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Nearest vs Cheapest Summary Banner */}
        {nearestRetailRow && cheapestRetailRow && comparisonCommodity && (
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5 dark:border-emerald-900/50 dark:bg-emerald-950/25">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-[#059669] dark:text-emerald-400">
                {isBn ? 'নিকটতম বাজার খুচরা দর' : 'Nearest Market Retail'}
              </div>
              <div className="mt-1 text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                {isBn ? nearestRetailRow.market.nameBn : nearestRetailRow.market.nameEn}
              </div>
              <div className="tabular-nums mt-1 text-sm font-bold text-[#059669] dark:text-emerald-400">
                ৳{nearestRetailRow.retailPrice}/{isBn ? comparisonCommodity.unitBn : comparisonCommodity.unit}
                <span className="ml-2 text-xs font-normal text-[#475569] dark:text-slate-400">
                  (~{nearestRetailRow.distanceKm} {isBn ? 'কি.মি.' : 'km'})
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 dark:border-slate-800 dark:bg-slate-900">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-[#D97706]">
                {isBn ? 'সবচেয়ে সস্তা বাজার' : 'Cheapest Retail Market'}
              </div>
              <div className="mt-1 text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                {isBn ? cheapestRetailRow.market.nameBn : cheapestRetailRow.market.nameEn}
              </div>
              <div className="tabular-nums mt-1 text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                ৳{cheapestRetailRow.retailPrice}/{isBn ? comparisonCommodity.unitBn : comparisonCommodity.unit}
                <span className="ml-2 text-xs font-normal text-[#475569] dark:text-slate-400">
                  (~{cheapestRetailRow.distanceKm} {isBn ? 'কি.মি.' : 'km'})
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 dark:border-slate-800 dark:bg-slate-900">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-[#475569] dark:text-slate-400">
                {isBn ? 'প্রতি কেজিতে সাশ্রয় সম্ভাবনা' : 'Per-Kg Price Difference'}
              </div>
              {(() => {
                const perKgDiff = Math.max(
                  0,
                  nearestRetailRow.retailPrice - cheapestRetailRow.retailPrice
                );
                return (
                  <>
                    <div className="tabular-nums mt-1 text-xl font-bold text-[#059669] dark:text-emerald-400">
                      {perKgDiff > 0
                        ? isBn
                          ? `৳${perKgDiff} সাশ্রয়/${comparisonCommodity.unitBn}`
                          : `৳${perKgDiff} saved/${comparisonCommodity.unit}`
                        : isBn
                          ? 'নিকটতম বাজারেই সেরা দাম!'
                          : 'Nearest is already cheapest!'}
                    </div>
                    <div className="mt-1 text-xs text-[#475569] dark:text-slate-400">
                      {perKgDiff > 0
                        ? isBn
                          ? 'নিকটতম বাজারের তুলনায় সস্তা বাজারে সাশ্রয়'
                          : 'Savings vs. your nearest market retail price'
                        : isBn
                          ? 'অতিরিক্ত যাতায়াত খরচ ছাড়াই সর্বনিম্ন দর'
                          : 'Best price without extra travel distance'}
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        )}

        {/* Ranked Market Table */}
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-[#475569] dark:border-slate-800 dark:text-slate-400">
                <th className="py-2.5 pr-3">{isBn ? 'বাজার' : 'Market'}</th>
                <th className="py-2.5 px-3">{isBn ? 'জেলা ও দূরত্ব' : 'District & Distance'}</th>
                <th className="py-2.5 px-3 text-right">{isBn ? 'খুচরা দর' : 'Retail Price'}</th>
                <th className="py-2.5 pl-3 text-right">{isBn ? 'তুলনামূলক সাশ্রয়' : 'Savings vs. Highest'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {(() => {
                const maxRetail = comparisonRows.reduce(
                  (m, r) => (r.retailPrice > m ? r.retailPrice : m),
                  0
                );
                return comparisonRows.map((row) => {
                  const isCheapest = cheapestRetailRow?.market.id === row.market.id;
                  const savedPerKg = Math.max(0, maxRetail - row.retailPrice);
                  return (
                    <tr key={row.market.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-900/50">
                      <td className="py-2.5 pr-3 font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span>{isBn ? row.market.nameBn : row.market.nameEn}</span>
                          {row.isNearest && (
                            <span className="rounded-full bg-[#059669] px-2 py-0.5 text-[10px] font-bold text-white">
                              {isBn ? 'নিকটতম বাজার' : 'Nearest Market'}
                            </span>
                          )}
                          {isCheapest && (
                            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-[#D97706] dark:bg-amber-950/60 dark:text-amber-300">
                              {isBn ? 'সর্বনিম্ন খুচরা' : 'Cheapest Retail'}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-[#475569] dark:text-slate-400">
                        {isBn ? row.market.districtBn : row.market.districtEn} · ~{row.distanceKm}{' '}
                        {isBn ? 'কি.মি.' : 'km'} ({row.travelText})
                      </td>
                      <td className="tabular-nums py-2.5 px-3 text-right font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                        ৳{row.retailPrice}
                      </td>
                      <td className="tabular-nums py-2.5 pl-3 text-right font-semibold text-[#059669] dark:text-emerald-400">
                        {savedPerKg > 0
                          ? isBn
                            ? `৳${savedPerKg} সাশ্রয়/কেজি`
                            : `৳${savedPerKg} saved/kg`
                          : '—'}
                      </td>
                    </tr>
                  );
                });
              })()}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
