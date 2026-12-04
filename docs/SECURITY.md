# AgriPulse — Application Security & Data Integrity

**Version:** 1.0.0  

---

## 1. Environment & Secret Management

### 1.1 Environment Variables
All external service credentials are strictly managed via `.env` and never hardcoded in source files:
- `VITE_SUPABASE_URL` — Supabase project URL
- `VITE_SUPABASE_ANON_KEY` — Supabase public anonymous key (safe for browser *only* when paired with strict RLS)
- `VITE_GEMINI_API_KEY` — Google Gemini API key

### 1.2 Git Hygiene
- `.env`, `.env.local`, and `.env.*.local` are explicitly excluded in `.gitignore`.
- A sanitized `.env.example` file with placeholder values is committed to guide local setup.

### 1.3 Judge BYOK (Bring Your Own Key) Modal
- For hackathon evaluation without modifying server/build `.env` files, AgriPulse provides an optional in-app API Key configuration modal.
- Keys entered in the BYOK modal are stored **exclusively in `sessionStorage`** (cleared automatically when the browser tab closes) and are never persisted to `localStorage`, cookies, or backend logs.

---

## 2. Supabase Row Level Security (RLS)

All tables in `supabase/schema.sql` enforce Row Level Security (`ALTER TABLE ... ENABLE ROW LEVEL SECURITY`).

### 2.1 Access Policy Matrix
| Table | Public (`anon`) | Authenticated (`farmer` / `consumer`) | Authenticated (`admin`) |
| :--- | :--- | :--- | :--- |
| `markets` | `SELECT` | `SELECT` | `SELECT`, `INSERT`, `UPDATE`, `DELETE` |
| `commodities` | `SELECT` | `SELECT` | `SELECT`, `INSERT`, `UPDATE`, `DELETE` |
| `price_records` | `SELECT` | `SELECT` | `SELECT`, `INSERT`, `UPDATE`, `DELETE` |
| `user_profiles` | None | `SELECT`, `UPDATE` (own row `auth.uid() = id`) | `SELECT`, `UPDATE` |

### 2.2 Reference RLS Policies
```sql
-- Enable RLS on all tables
ALTER TABLE public.markets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.commodities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.price_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;

-- Public read access for market intelligence
CREATE POLICY "Public read markets"
  ON public.markets FOR SELECT USING (true);

CREATE POLICY "Public read commodities"
  ON public.commodities FOR SELECT USING (true);

CREATE POLICY "Public read price_records"
  ON public.price_records FOR SELECT USING (true);

-- Admin-only write access helper check
CREATE POLICY "Admin insert price_records"
  ON public.price_records FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admin update price_records"
  ON public.price_records FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admin delete price_records"
  ON public.price_records FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );
```

---

## 3. Input Sanitization & CSV Upload Validation

### 3.1 Search, Form & Chat Input Sanitization
- All user-entered strings (search queries, AI assistant prompts, alert labels, admin form inputs) are trimmed, length-bounded, and sanitized to strip HTML/script tags before rendering or processing.
- React's default JSX escaping is preserved; `dangerouslySetInnerHTML` is strictly prohibited across the codebase.

### 3.2 Bulk CSV Upload Validation (Admin Portal)
Every CSV file uploaded via PapaParse must pass the following validation pipeline before any state or database mutation occurs:
1. **File Type & Size Limit:** Only `.csv` MIME/extension accepted; maximum file size capped at **2 MB** and **5,000 rows** to prevent browser memory exhaustion.
2. **Schema Validation:** Must contain required headers (`market_id`, `commodity_id`, `wholesale_price`, `retail_price`, `recorded_date`).
3. **Referential Integrity:** `market_id` and `commodity_id` must match known active records.
4. **Numeric & Outlier Guardrails:**
   - Reject `NaN`, zero, or negative prices (`<= 0`).
   - Reject extreme/corrupted outliers (e.g., prices exceeding `10x` the commodity's baseline or `retail_price < wholesale_price` unless explicitly flagged, preventing accidental typo corruption).
   - Validate `recorded_date` as a valid `YYYY-MM-DD` date not in the future.
5. **Atomic Error Reporting:** Invalid rows are collected with line numbers and clear error messages so admins can fix and re-upload cleanly without partial corrupted imports.

---

## 4. AI Guardrails (`src/services/aiService.ts`)

The Gemini 2.5 Flash AI Assistant operates under strict system-level guardrails:
1. **Domain Restriction:** The system prompt explicitly instructs the model to answer **only** questions related to agricultural markets, crop pricing, supply chains, transport/profit calculations, and household grocery budgeting in Bangladesh. Off-topic requests (e.g., general coding, politics, medical advice, unrelated tasks) are politely declined and redirected to AgriPulse topics.
2. **Data Grounding:** The prompt injects verified current market statistics from the active dataset and instructs the model not to fabricate market prices or unavailable records.
3. **Prompt Injection Defense:** User messages are passed strictly as user-role content, separated from system instructions, and capped in character length (e.g., max 500 characters per turn).
4. **Graceful Degradation:** Failed, rate-limited, or unauthenticated API calls never expose raw stack traces or API keys to the UI; they silently fall back to the local statistical engine with a subtle status indicator.
