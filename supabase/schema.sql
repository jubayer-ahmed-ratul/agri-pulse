-- AgriPulse PostgreSQL Schema & Row Level Security (Idempotent Demo Setup)

CREATE TABLE IF NOT EXISTS public.markets (
  id TEXT PRIMARY KEY,
  name_en TEXT NOT NULL,
  name_bn TEXT NOT NULL,
  district TEXT NOT NULL,
  division TEXT NOT NULL,
  market_type TEXT CHECK (market_type IN ('wholesale', 'retail', 'both')) DEFAULT 'both',
  transport_cost_per_kg NUMERIC(10, 2) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.commodities (
  id TEXT PRIMARY KEY,
  name_en TEXT NOT NULL,
  name_bn TEXT NOT NULL,
  category TEXT NOT NULL,
  unit TEXT NOT NULL DEFAULT 'kg',
  baseline_wholesale NUMERIC(10, 2) NOT NULL,
  baseline_retail NUMERIC(10, 2) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('farmer', 'consumer', 'admin')) DEFAULT 'consumer',
  district TEXT,
  preferred_lang TEXT CHECK (preferred_lang IN ('en', 'bn')) DEFAULT 'en',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.price_records (
  id TEXT PRIMARY KEY,
  market_id TEXT NOT NULL REFERENCES public.markets(id) ON DELETE CASCADE,
  commodity_id TEXT NOT NULL REFERENCES public.commodities(id) ON DELETE CASCADE,
  wholesale_price NUMERIC(10, 2) NOT NULL CHECK (wholesale_price > 0),
  retail_price NUMERIC(10, 2) NOT NULL CHECK (retail_price > 0),
  transport_cost_per_kg NUMERIC(10, 2) NOT NULL DEFAULT 0,
  recorded_date DATE NOT NULL,
  last_updated TIMESTAMPTZ DEFAULT NOW(),
  updated_by UUID REFERENCES auth.users(id),
  UNIQUE (market_id, commodity_id, recorded_date)
);

-- Enable Row Level Security
ALTER TABLE public.markets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.commodities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.price_records ENABLE ROW LEVEL SECURITY;

-- Drop existing policies safely for idempotent re-runs
DROP POLICY IF EXISTS "Public read markets" ON public.markets;
DROP POLICY IF EXISTS "Public demo write markets" ON public.markets;
DROP POLICY IF EXISTS "Admin insert markets" ON public.markets;
DROP POLICY IF EXISTS "Admin update markets" ON public.markets;

DROP POLICY IF EXISTS "Public read commodities" ON public.commodities;
DROP POLICY IF EXISTS "Public demo write commodities" ON public.commodities;
DROP POLICY IF EXISTS "Admin insert commodities" ON public.commodities;

DROP POLICY IF EXISTS "Public read price_records" ON public.price_records;
DROP POLICY IF EXISTS "Public demo write price_records" ON public.price_records;
DROP POLICY IF EXISTS "Admin insert price_records" ON public.price_records;
DROP POLICY IF EXISTS "Admin update price_records" ON public.price_records;
DROP POLICY IF EXISTS "Admin delete price_records" ON public.price_records;

DROP POLICY IF EXISTS "Users read own profile" ON public.user_profiles;

-- Markets Policies (Public read + demo anon write/update/delete)
CREATE POLICY "Public read markets"
  ON public.markets FOR SELECT USING (true);

CREATE POLICY "Public demo write markets"
  ON public.markets FOR ALL
  USING (true)
  WITH CHECK (true);

-- Commodities Policies (Public read + demo anon write/update/delete)
CREATE POLICY "Public read commodities"
  ON public.commodities FOR SELECT USING (true);

CREATE POLICY "Public demo write commodities"
  ON public.commodities FOR ALL
  USING (true)
  WITH CHECK (true);

-- Price Records Policies (Public read + demo anon write/update/delete)
CREATE POLICY "Public read price_records"
  ON public.price_records FOR SELECT USING (true);

CREATE POLICY "Public demo write price_records"
  ON public.price_records FOR ALL
  USING (true)
  WITH CHECK (true);

-- User Profile Self-Access
CREATE POLICY "Users read own profile"
  ON public.user_profiles FOR SELECT
  USING (auth.uid() = id);
