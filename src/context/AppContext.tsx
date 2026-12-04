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

function loadSessionAuth(): { isAuthenticated: boolean; role: UserRole } {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY_AUTH);
    if (raw) {
      const parsed = JSON.parse(raw) as { isAuthenticated?: boolean; role?: UserRole };
      if (
        parsed.isAuthenticated &&
        (parsed.role === 'farmer' || parsed.role === 'consumer' || parsed.role === 'admin')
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
    const next = normalizePath(path);
    if (normalizePath(window.location.pathname) !== next) {
      if (replace) {
        window.history.replaceState(null, '', next);
      } else {
        window.history.pushState(null, '', next);
      }
    }
    setCurrentPath(next);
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

  const syncToSupabase = useCallback(
    async (recordsToSync?: PriceRecord[]): Promise<SyncResult> => {
      if (!isSupabaseConfigured || !supabase) {
        return { ok: false, count: 0, error: 'Supabase is not configured in .env' };
      }

      const targetRecords = recordsToSync ?? priceRecords;

      const { error: mErr } = await supabase.from('markets').upsert(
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
    [priceRecords]
  );

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setIsLoadingData(false);
      setDataSource('local');
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const { data, error } = await supabase
          .from('price_records')
          .select('*')
          .order('recorded_date', { ascending: true })
          .limit(2000);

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
          const result = await syncToSupabase(seedRecords);
          if (!cancelled && result.ok) {
            setPriceRecords(seedRecords);
            setDataSource('supabase');
          }
        }
      } catch {
        // Fallback silently to local dataset
      } finally {
        if (!cancelled) setIsLoadingData(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [syncToSupabase]);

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
        markets: MARKETS,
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
