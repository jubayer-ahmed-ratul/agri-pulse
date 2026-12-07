import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  COMMODITIES,
  Commodity,
  generateInitialPriceRecords,
  Language,
  Market,
  MARKETS,
  PriceRecord,
  ThemeMode,
  UserRole,
} from '../data/marketData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const STORAGE_KEY_RECORDS = 'agripulse_price_records_v1';
const STORAGE_KEY_MARKETS = 'agripulse_markets_v1';
const STORAGE_KEY_LANG = 'agripulse_lang_v1';
const STORAGE_KEY_THEME = 'agripulse_theme_v1';
const SESSION_KEY_AUTH = 'agripulse_auth_v1';

export type NavSectionId =
  | 'overview'
  | 'live-markets'
  | 'profit-calc'
  | 'cart-optimizer'
  | 'commodity-analytics'
  | 'harvest-ledger'
  | 'price-reports'
  | 'agent-portal'
  | 'ai-assistant'
  | 'anomalies'
  | 'admin-prices'
  | 'settings';

export const NAV_TO_PATH: Record<NavSectionId, string> = {
  overview: '/dashboard',
  'live-markets': '/dashboard/markets',
  'profit-calc': '/dashboard/profit',
  'harvest-ledger': '/dashboard/ledger',
  'cart-optimizer': '/dashboard/bazar',
  anomalies: '/dashboard/anomalies',
  'price-reports': '/dashboard/reports',
  'agent-portal': '/dashboard/agent',
  'commodity-analytics': '/dashboard/analytics',
  'ai-assistant': '/dashboard/ai',
  'admin-prices': '/dashboard/admin',
  settings: '/dashboard/settings',
};

export const PATH_TO_NAV: Record<string, NavSectionId> = Object.fromEntries(
  Object.entries(NAV_TO_PATH).map(([nav, path]) => [path, nav as NavSectionId])
);

export interface SyncResult {
  ok: boolean;
  count: number;
  error?: string;
}

interface AppContextValue {
  currentPath: string;
  navigate: (path: string, replace?: boolean) => void;
  isAuthenticated: boolean;
  loginAs: (role: UserRole) => void;
  logout: () => void;
  role: UserRole;
  setRole: (role: UserRole) => void;
  activeNav: NavSectionId;
  setActiveNav: (nav: NavSectionId) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  markets: Market[];
  addMarket: (market: Market) => Promise<{ ok: boolean; error?: string }>;
  commodities: Commodity[];
  priceRecords: PriceRecord[];
  setPriceRecords: React.Dispatch<React.SetStateAction<PriceRecord[]>>;
  latestRecords: PriceRecord[];
  isLoadingData: boolean;
  dataSource: 'supabase' | 'local';
  syncToSupabase: (recordsToSync?: PriceRecord[]) => Promise<SyncResult>;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

function loadLocalRecords(): PriceRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_RECORDS);
    if (raw) {
      const parsed = JSON.parse(raw) as PriceRecord[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        const hasDinajpur = parsed.some((r) => r.marketId === 'dinajpur-bahadur');
        if (!hasDinajpur) {
          const fresh = generateInitialPriceRecords(14);
          const extra = fresh.filter((r) => r.marketId === 'dinajpur-bahadur');
          return [...parsed, ...extra];
        }
        return parsed;
      }
    }
  } catch {
    // Ignore corrupted storage and regenerate baseline
  }
  const initial = generateInitialPriceRecords(14);
  localStorage.setItem(STORAGE_KEY_RECORDS, JSON.stringify(initial));
  return initial;
}

function loadLocalMarkets(): Market[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_MARKETS);
    if (raw) {
      const parsed = JSON.parse(raw) as Market[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        const existingIds = new Set(parsed.map((m) => m.id));
        const missing = MARKETS.filter((m) => !existingIds.has(m.id));
        return missing.length > 0 ? [...parsed, ...missing] : parsed;
      }
    }
  } catch {
    // Ignore invalid storage
  }
  return MARKETS;
}

function loadSessionAuth(): { isAuthenticated: boolean; role: UserRole } {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY_AUTH);
    if (raw) {
      const parsed = JSON.parse(raw) as { isAuthenticated?: boolean; role?: UserRole };
      if (
        parsed.isAuthenticated &&
        (parsed.role === 'farmer' ||
          parsed.role === 'consumer' ||
          parsed.role === 'agent' ||
          parsed.role === 'admin')
      ) {
        return { isAuthenticated: true, role: parsed.role };
      }
    }
  } catch {
    // Ignore invalid session state
  }
  return { isAuthenticated: false, role: 'farmer' };
}

function normalizePath(pathname: string): string {
  const trimmed = pathname.replace(/\/+$/, '');
  return trimmed === '' ? '/' : trimmed;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialAuth = useMemo(() => loadSessionAuth(), []);
  const [currentPath, setCurrentPath] = useState<string>(() =>
    normalizePath(window.location.pathname)
  );
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(initialAuth.isAuthenticated);
  const [role, setRoleState] = useState<UserRole>(initialAuth.role);

  const navigate = useCallback((path: string, replace = false) => {
    const [rawPathname, rawSearch] = path.split('?');
    const nextPathname = normalizePath(rawPathname);
    const fullUrl = rawSearch ? `${nextPathname}?${rawSearch}` : nextPathname;
    const currentFull = `${normalizePath(window.location.pathname)}${window.location.search}`;
    if (currentFull !== fullUrl) {
      if (replace) {
        window.history.replaceState(null, '', fullUrl);
      } else {
        window.history.pushState(null, '', fullUrl);
      }
    }
    setCurrentPath(nextPathname);
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const activeNav: NavSectionId = PATH_TO_NAV[currentPath] ?? 'overview';

  const setActiveNav = useCallback(
    (nav: NavSectionId) => {
      navigate(NAV_TO_PATH[nav]);
    },
    [navigate]
  );
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_LANG);
    return saved === 'bn' ? 'bn' : 'en';
  });
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_THEME);
    return saved === 'dark' ? 'dark' : 'light';
  });
  const [markets, setMarkets] = useState<Market[]>(() => loadLocalMarkets());
  const [priceRecords, setPriceRecords] = useState<PriceRecord[]>(() => loadLocalRecords());
  const [isLoadingData, setIsLoadingData] = useState<boolean>(isSupabaseConfigured);
  const [dataSource, setDataSource] = useState<'supabase' | 'local'>('local');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_LANG, language);
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_THEME, theme);
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_RECORDS, JSON.stringify(priceRecords));
    } catch {
      // Ignore storage quota errors
    }
  }, [priceRecords]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_MARKETS, JSON.stringify(markets));
    } catch {
      // Ignore quota errors
    }
  }, [markets]);

  const addMarket = useCallback(
    async (newMarket: Market): Promise<{ ok: boolean; error?: string }> => {
      setMarkets((prev) => {
        const exists = prev.some((m) => m.id === newMarket.id);
        return exists ? prev.map((m) => (m.id === newMarket.id ? newMarket : m)) : [...prev, newMarket];
      });

      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.from('markets').upsert(
          {
            id: newMarket.id,
            name_en: newMarket.nameEn,
            name_bn: newMarket.nameBn,
            district: newMarket.districtEn,
            division: newMarket.division,
            market_type: newMarket.marketType,
            transport_cost_per_kg: newMarket.transportCostPerKg,
          },
          { onConflict: 'id' }
        );
        if (error) return { ok: false, error: error.message };
      }
      return { ok: true };
    },
    []
  );

  const syncToSupabase = useCallback(
    async (recordsToSync?: PriceRecord[]): Promise<SyncResult> => {
      if (!isSupabaseConfigured || !supabase) {
        return { ok: false, count: 0, error: 'Supabase is not configured in .env' };
      }

      const targetRecords = recordsToSync ?? priceRecords;

      const { error: mErr } = await supabase.from('markets').upsert(
        markets.map((m) => ({
          id: m.id,
          name_en: m.nameEn,
          name_bn: m.nameBn,
          district: m.districtEn,
          division: m.division,
          market_type: m.marketType,
          transport_cost_per_kg: m.transportCostPerKg,
        })),
        { onConflict: 'id' }
      );
      if (mErr) return { ok: false, count: 0, error: mErr.message };

      const { error: cErr } = await supabase.from('commodities').upsert(
        COMMODITIES.map((c) => ({
          id: c.id,
          name_en: c.nameEn,
          name_bn: c.nameBn,
          category: c.categoryEn,
          unit: c.unit,
          baseline_wholesale: c.baselineWholesale,
          baseline_retail: c.baselineRetail,
        })),
        { onConflict: 'id' }
      );
      if (cErr) return { ok: false, count: 0, error: cErr.message };

      const { error: pErr } = await supabase.from('price_records').upsert(
        targetRecords.map((r) => ({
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
      if (pErr) return { ok: false, count: 0, error: pErr.message };

      setDataSource('supabase');
      return { ok: true, count: targetRecords.length };
    },
    [priceRecords, markets]
  );

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setIsLoadingData(false);
      setDataSource('local');
      return;
    }

    const client = supabase;
    let cancelled = false;
    const safetyTimer = window.setTimeout(() => {
      setIsLoadingData(false);
    }, 4000);

    const withTimeout = <T,>(promise: PromiseLike<T>, ms = 4000): Promise<T> =>
      Promise.race([
        Promise.resolve(promise),
        new Promise<never>((_, reject) =>
          window.setTimeout(() => reject(new Error('Supabase request timed out')), ms)
        ),
      ]);

    (async () => {
      try {
        const { data: mData } = await withTimeout(client.from('markets').select('*'));
        if (!cancelled && mData && mData.length > 0) {
          setMarkets(
            mData.map((row) => ({
              id: String(row.id),
              nameEn: String(row.name_en),
              nameBn: String(row.name_bn),
              districtEn: String(row.district),
              districtBn: String(row.district),
              division: String(row.division),
              marketType: (row.market_type as Market['marketType']) ?? 'both',
              transportCostPerKg: Number(row.transport_cost_per_kg ?? 2.5),
            }))
          );
        }

        const { data, error } = await withTimeout(
          client
            .from('price_records')
            .select('*')
            .order('recorded_date', { ascending: true })
            .limit(2000)
        );

        if (!cancelled && !error && data && data.length > 0) {
          const mapped: PriceRecord[] = data.map((row) => ({
            id: String(row.id),
            marketId: String(row.market_id),
            commodityId: String(row.commodity_id),
            wholesalePrice: Number(row.wholesale_price),
            retailPrice: Number(row.retail_price),
            transportCostPerKg: Number(row.transport_cost_per_kg ?? 0),
            recordedDate: String(row.recorded_date),
            lastUpdated: String(row.last_updated ?? new Date().toISOString()),
          }));
          setPriceRecords(mapped);
          setDataSource('supabase');
        } else if (!cancelled && !error && data && data.length === 0) {
          const seedRecords = generateInitialPriceRecords(14);
          await withTimeout(
            client.from('markets').upsert(
              MARKETS.map((m) => ({
                id: m.id,
                name_en: m.nameEn,
                name_bn: m.nameBn,
                district: m.districtEn,
                division: m.division,
                market_type: m.marketType,
                transport_cost_per_kg: m.transportCostPerKg,
              })),
              { onConflict: 'id' }
            )
          );
          await withTimeout(
            client.from('commodities').upsert(
              COMMODITIES.map((c) => ({
                id: c.id,
                name_en: c.nameEn,
                name_bn: c.nameBn,
                category: c.categoryEn,
                unit: c.unit,
                baseline_wholesale: c.baselineWholesale,
                baseline_retail: c.baselineRetail,
              })),
              { onConflict: 'id' }
            )
          );
          const { error: seedErr } = await withTimeout(
            client.from('price_records').upsert(
              seedRecords.map((r) => ({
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
            )
          );
          if (!cancelled && !seedErr) {
            setPriceRecords(seedRecords);
            setDataSource('supabase');
          }
        }
      } catch (err) {
        console.error('[AgriPulse] Supabase initial load fallback:', err);
      } finally {
        window.clearTimeout(safetyTimer);
        setIsLoadingData(false);
      }
    })();

    return () => {
      cancelled = true;
      window.clearTimeout(safetyTimer);
    };
  }, []);

  const latestRecords = useMemo(() => {
    if (priceRecords.length === 0) return [];
    const maxDate = priceRecords.reduce(
      (max, rec) => (rec.recordedDate > max ? rec.recordedDate : max),
      priceRecords[0].recordedDate
    );
    return priceRecords.filter((rec) => rec.recordedDate === maxDate);
  }, [priceRecords]);

  const loginAs = useCallback(
    (nextRole: UserRole) => {
      setRoleState(nextRole);
      setIsAuthenticated(true);
      try {
        sessionStorage.setItem(
          SESSION_KEY_AUTH,
          JSON.stringify({ isAuthenticated: true, role: nextRole })
        );
      } catch {
        // Ignore sessionStorage errors
      }
      navigate('/dashboard');
    },
    [navigate]
  );

  const logout = useCallback(() => {
    setIsAuthenticated(false);
    try {
      sessionStorage.removeItem(SESSION_KEY_AUTH);
    } catch {
      // Ignore sessionStorage errors
    }
    navigate('/');
  }, [navigate]);

  const setRole = useCallback(
    (nextRole: UserRole) => {
      loginAs(nextRole);
    },
    [loginAs]
  );

  const toggleLanguage = () => setLanguage((prev) => (prev === 'en' ? 'bn' : 'en'));
  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));

  const resetDemoData = () => {
    const fresh = generateInitialPriceRecords(14);
    setPriceRecords(fresh);
    localStorage.setItem(STORAGE_KEY_RECORDS, JSON.stringify(fresh));
    if (isSupabaseConfigured) {
      void syncToSupabase(fresh);
    } else {
      setDataSource('local');
    }
  };

  return (
    <AppContext.Provider
      value={{
        currentPath,
        navigate,
        isAuthenticated,
        loginAs,
        logout,
        role,
        setRole,
        activeNav,
        setActiveNav,
        searchQuery,
        setSearchQuery,
        language,
        setLanguage,
        toggleLanguage,
        theme,
        toggleTheme,
        markets,
        addMarket,
        commodities: COMMODITIES,
        priceRecords,
        setPriceRecords,
        latestRecords,
        isLoadingData,
        dataSource,
        syncToSupabase,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return ctx;
}
