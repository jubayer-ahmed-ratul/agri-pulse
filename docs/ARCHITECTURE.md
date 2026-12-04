# AgriPulse — System Architecture & Database Schema

**Version:** 1.0.0  
**Target Stack:** React 18, TypeScript, Vite, Tailwind CSS, Supabase, Google Gemini API  

---

## 1. Technology Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend Framework** | React 18 + Vite + TypeScript | Fast SPA bundling, strict type safety, component modularity |
| **Styling** | Tailwind CSS | Utility-first styling with custom Agri-Fintech tokens & dark mode |
| **Icons** | Lucide React | Crisp, consistent iconography across dashboards and tables |
| **Data Visualization** | Recharts | Responsive 7D/30D price trend charts, margin bars, and gap meters |
| **CSV Processing** | PapaParse | Client-side bulk CSV parsing and validation for Admin imports |
| **Backend & Auth** | Supabase (PostgreSQL + Auth) | Primary relational database, Row Level Security (RLS), and user auth |
| **AI Engine** | Google Gemini API (`gemini-2.5-flash`) | Bilingual (EN/বাংলা) market assistant & selling/buying insights |
| **Local Persistence** | `localStorage` + `sessionStorage` | Seamless offline/demo fallback and judge BYOK API key storage |

---

## 2. Hybrid Data Architecture

AgriPulse uses a **resilient hybrid data layer** designed so the application works identically out-of-the-box for hackathon judges (zero setup) while scaling cleanly to a live Supabase PostgreSQL backend when configured.

### 2.1 Data Resolution Flow
```text
[App Startup]
      │
      ├──► Check VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY
      │         │
      │         ├── Configured ──► Query Supabase (markets, commodities, price_records)
      │         │                       │
      │         │                       └── On network/table error ──► Fallback to Local Store
      │         │
      │         └── Not Configured ──► Load Local Store
      │                                     │
      │                                     ├── Existing `localStorage` snapshot? ──► Hydrate
      │                                     └── Empty / Demo Reset? ──► Seed from `src/data/marketData.ts`
```

### 2.2 Built-in 30-Day Bangladeshi Dataset (`src/data/marketData.ts`)
When running in local/demo mode, `src/data/marketData.ts` provides a rich, deterministic 30-day dataset covering:
- **Markets:** Major Bangladeshi wholesale & retail hubs (e.g., *Karwan Bazar*, *Shyambazar*, *Mirpur-1 Bazar*, *Jatrabari*, *Khatunganj (Chattogram)*, *Bogura Sadar*, *Rajshahi Shaheb Bazar*).
- **Commodities:** Everyday Bangladeshi staples with English and Bangla names (e.g., *Miniket Rice / মিনিকেট চাল*, *Diamond Potato / ডায়মন্ড আলু*, *Deshi Onion / দেশি পেঁয়াজ*, *Red Lentil / মসুর ডাল*, *Green Chili / কাঁচা মরিচ*, *Farm Egg / ফার্মের ডিম*, *Tomato / টমেটো*, *Soybean Oil / সয়াবিন তেল*).
- **Transport Matrix:** Origin district to destination market distance/cost-per-kg lookup for the Farmer Net Profit Calculator.
- **Intentional Anomalies:** Realistic localized price spikes embedded in recent days so the Price Anomaly Detector and Gap Meter demonstrate live detection immediately.

### 2.3 AI Service Fallback Architecture (`src/services/aiService.ts`)
1. **Primary Mode (Gemini 2.5 Flash):** Reads `VITE_GEMINI_API_KEY` from `.env` or a judge-supplied key from `sessionStorage` (BYOK modal). Sends a grounded system prompt containing a compact summary of current market prices, top anomalies, and the user's selected language (`en` | `bn`).
2. **Automatic Statistical Fallback:** If no API key is present or the Gemini request fails/times out, `aiService.ts` routes the query to a local intent-and-statistics analyzer that computes real-time cheapest markets, highest net-profit destinations, and 7-day trend percentages directly from the active price records.

---

## 3. Database Schema (`supabase/schema.sql`)

The primary PostgreSQL schema lives in `supabase/schema.sql` and defines four core tables:

### 3.1 Entity Relationship Overview
- `markets` (1) ──< `price_records` (N)
- `commodities` (1) ──< `price_records` (N)
- `auth.users` (1) ── (1) `user_profiles`

### 3.2 Table Definitions

```sql
-- 1. Markets Table
CREATE TABLE public.markets (
  id TEXT PRIMARY KEY,
  name_en TEXT NOT NULL,
  name_bn TEXT NOT NULL,
  district TEXT NOT NULL,
  division TEXT NOT NULL,
  market_type TEXT CHECK (market_type IN ('wholesale', 'retail', 'both')) DEFAULT 'both',
  transport_base_cost_per_kg NUMERIC(10, 2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Commodities Table
CREATE TABLE public.commodities (
  id TEXT PRIMARY KEY,
  name_en TEXT NOT NULL,
  name_bn TEXT NOT NULL,
  category TEXT NOT NULL,
  unit TEXT NOT NULL DEFAULT 'kg',
  baseline_wholesale NUMERIC(10, 2) NOT NULL,
  baseline_retail NUMERIC(10, 2) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Price Records Table
CREATE TABLE public.price_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  market_id TEXT NOT NULL REFERENCES public.markets(id) ON DELETE CASCADE,
  commodity_id TEXT NOT NULL REFERENCES public.commodities(id) ON DELETE CASCADE,
  wholesale_price NUMERIC(10, 2) NOT NULL CHECK (wholesale_price > 0),
  retail_price NUMERIC(10, 2) NOT NULL CHECK (retail_price > 0),
  recorded_date DATE NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  updated_by UUID REFERENCES auth.users(id),
  UNIQUE (market_id, commodity_id, recorded_date)
);

-- 4. User Profiles Table
CREATE TABLE public.user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('farmer', 'consumer', 'admin')) DEFAULT 'consumer',
  district TEXT,
  preferred_lang TEXT CHECK (preferred_lang IN ('en', 'bn')) DEFAULT 'en',
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## 4. Application Folder Structure

```text
agri-platform/
├── docs/
│   ├── PRD.md                  # Product Requirements Document
│   ├── ARCHITECTURE.md         # System Architecture & DB Schema
│   ├── DESIGN_SYSTEM.md        # UI/UX & Visual Standards
│   └── SECURITY.md             # Security, RLS & Validation Specs
├── supabase/
│   └── schema.sql              # PostgreSQL tables & RLS policies
├── src/
│   ├── data/
│   │   └── marketData.ts       # 30-day Bangladeshi dataset, translations & transport matrix
│   ├── lib/
│   │   └── supabase.ts         # Supabase client initialization & health check
│   ├── context/
│   │   ├── AppContext.tsx      # Language (EN/BN), Theme (Light/Dark), Active Role, BYOK key
│   │   └── MarketContext.tsx   # Hybrid data store (Supabase + localStorage), CRUD, CSV, Alerts
│   ├── services/
│   │   └── aiService.ts        # Gemini 2.5 Flash integration + local statistical fallback
│   ├── components/
│   │   ├── layout/             # Navbar, RoleSwitcher, LanguageToggle, ThemeToggle, Footer
│   │   ├── shared/             # GapMeter, AnomalyDetector, AIAssistantDrawer, PriceChart
│   │   ├── farmer/             # WholesaleRatesTable, NetProfitCalculator, SellingForecast
│   │   ├── consumer/           # SmartCartOptimizer, BudgetAlerts, PriceHistoryView
│   │   └── admin/              # PriceCrudForm, CsvBulkUploader, DataFreshnessPanel
│   ├── pages/
│   │   ├── LandingPage.tsx     # Overview & quick role entry
│   │   ├── FarmerDashboard.tsx
│   │   ├── ConsumerDashboard.tsx
│   │   └── AdminDashboard.tsx
│   ├── App.tsx
│   └── main.tsx
├── .env.example
├── .gitignore
├── package.json
└── tailwind.config.js
```
