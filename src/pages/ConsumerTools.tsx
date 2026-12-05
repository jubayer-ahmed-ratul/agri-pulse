import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  CheckCircle2,
  Plus,
  ShoppingBasket,
  Trash2,
  Wallet,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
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

export const ConsumerTools: React.FC = () => {
  const { language, markets, commodities, latestRecords, isLoadingData } = useApp();
  const isBn = language === 'bn';

  const [cart, setCart] = useState<CartItem[]>(() =>
    commodities.slice(0, 3).map((c, idx) => ({
      commodityId: c.id,
      quantity: idx === 1 ? 2 : 5,
    }))
  );
  const [newCommodityId, setNewCommodityId] = useState<string>(commodities[3]?.id ?? commodities[0]?.id ?? 'lentils');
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
      localStorage.setItem(ALERTS_STORAGE_KEY, JSON.stringify(alerts));
    } catch {
      // Ignore quota errors
    }
  }, [alerts]);

  const commodityMap = useMemo(() => new Map(commodities.map((c) => [c.id, c])), [commodities]);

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

        return {
          market,
          total: Math.round(total),
          missingCount,
        };
      })
      .sort((a, b) => a.total - b.total);
  }, [cart, markets, latestRecords]);

  const cheapest = marketTotals[0];
  const mostExpensive = marketTotals[marketTotals.length - 1];
  const savings =
    cheapest && mostExpensive ? Math.max(0, mostExpensive.total - cheapest.total) : 0;
  const parsedBudget = Number(maxBudget);
  const hasBudget = maxBudget.trim() !== '' && Number.isFinite(parsedBudget) && parsedBudget > 0;
  const withinBudget = hasBudget && cheapest ? cheapest.total <= parsedBudget : true;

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
      {/* Page Header — clean, no eyebrow badge */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
          {isBn ? 'স্মার্ট বাজার ও বাজেট অপটিমাইজার' : 'Smart Bazar & Budget Optimizer'}
        </h1>
        <p className="mt-1 text-sm text-[#475569] dark:text-slate-400">
          {isBn
            ? 'আপনার বাজারের তালিকা অনুযায়ী সবচেয়ে সাশ্রয়ী বাজার খুঁজুন এবং মূল্য সতর্কতা সেট করুন।'
            : 'Build your grocery basket to find the cheapest market, track exact Taka savings, and set target price alerts.'}
        </p>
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
                {marketTotals.map((m, idx) => (
                  <div
                    key={m.market.id}
                    className={`rounded-lg border p-2.5 text-xs ${
                      idx === 0
                        ? 'border-[#059669] bg-emerald-50/40 dark:bg-emerald-950/20'
                        : 'border-slate-200 bg-[#F8FAFC] dark:border-slate-800 dark:bg-slate-900'
                    }`}
                  >
                    <div className="truncate font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                      {isBn ? m.market.nameBn : m.market.nameEn}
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
    </div>
  );
};
