# AgriPulse — Agricultural Price Intelligence & Supply Chain Transparency

**AgriPulse** is a bilingual (English / বাংলা) agricultural market intelligence platform for Bangladesh. It connects farmers, everyday buyers, field market agents, and administrators around live wholesale and retail commodity prices, 64-district proximity analytics, statistical price-spike detection, and an AI market advisor.

---

## Key Capabilities by Role

- **Farmer Portal**:
  - **64-District Net Profit & Transport Calculator** across all 8 divisions of Bangladesh (`BD_DISTRICTS`) to compare gross revenue minus transport and handling costs.
  - **14-Day Price Momentum & Trend Charts** and **Harvest & Storage Ledger** for crop inventory tracking.
  - **Live Market Directory** & **Bilingual AI Market Assistant** (Gemini 2.5 Flash with deterministic statistical fallback).
- **Customer / Buyer Portal**:
  - **64-District & Division Filter + GPS Nearest Market Detection** (`Use My Location` with distance in km and travel estimate).
  - **Smart Bazar Cart Optimizer** comparing basket totals across local and regional markets with exact Taka (`৳`) savings.
  - **Smart Buyer Price Comparison (Local vs. Regional)** & **Target Price Alert Manager**.
- **Market Field Agent Portal**:
  - Daily market price submissions, new market registration, bulk CSV imports, and **Price Spike Monitor** (`>25%` above 14-day baseline).
- **Admin Command Portal**:
  - **Price Manager** (single-record CRUD + validated bulk CSV upload up to 2 MB / 5,000 rows).
  - **Price Anomalies & Spike Monitor** (wholesale-to-retail markup gap charts and anomaly alerts).
  - **User Management & Activity Tracking** (KPI summary, role filters, search, inline role updates synced to Supabase, and account deletion with self-protection).

---

## Core Project Documentation

| Document | Description |
| --- | --- |
| [Product Requirements Document (PRD)](./docs/PRD.md) | Problem statement, personas, functional requirements, and success metrics |
| [System Architecture & Database Schema](./docs/ARCHITECTURE.md) | Frontend architecture, data flow, and Supabase PostgreSQL schema |
| [Design System & UI/UX Standards](./docs/DESIGN_SYSTEM.md) | Modern Agri-Fintech visual tokens, typography, color palette, and layout rules |
| [Application Security & Data Integrity](./docs/SECURITY.md) | Input sanitization, CSV limits, RLS policies, and API key handling |

---

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite 6, Tailwind CSS, Lucide Icons, Recharts
- **Backend / Database**: Supabase (`@supabase/supabase-js`, PostgreSQL + Row Level Security via `supabase/schema.sql`)
- **AI Engine**: Google Gemini REST API (`gemini-2.5-flash` via `x-goog-api-key` with `AbortController` timeouts & local statistical fallback)
- **CSV Processing**: PapaParse (`papaparse`)

---

## Local Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables** in `.env` (never commit `.env` or `.env.local`):
   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   VITE_GEMINI_API_KEY=your_gemini_api_key
   ```

3. **Run the development server**:
   ```bash
   npm run dev
   ```

4. **Type-check & build for production**:
   ```bash
   npm run build
   ```
