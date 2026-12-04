# AgriPulse — Product Requirements Document (PRD)

**Project:** AgriPulse (AI-Powered Agricultural Price Intelligence & Supply Chain Transparency)  
**Challenge:** TechArenaX Vibe Coding Challenge  
**Theme:** Theme 03 — Power Everyday Business  
**Categories:** Category 2 (Agriculture & Local Supply Chains) + Category 3 (Personal Finance & Smart Commerce)  
**Version:** 1.0.0  

---

## 1. Vision & Problem Statement

### 1.1 The Problem
Bangladesh's agricultural supply chain suffers from severe price asymmetry and middlemen (*aratdar* / *foria*) distortion:
- **For Farmers (কৃষক):** Smallholder farmers in producing districts (e.g., Bogura, Rangpur, Jashore, Rajshahi, Munshiganj) lack real-time visibility into wholesale (*paikari*) rates across major hubs like Karwan Bazar, Shyambazar, or Chattogram Khatunganj. They frequently sell at farm-gate prices far below fair market value, unaware of whether transporting produce to a neighboring hub would yield higher net profit.
- **For Everyday Consumers (ভোক্তা):** Urban and semi-urban households face unpredictable retail (*khuchra*) price spikes on daily essentials (rice, potatoes, onions, lentils, eggs, green chilies, tomatoes). Without cross-market comparison or wholesale-to-retail transparency, families struggle to optimize their weekly grocery (*bazar*) budgets.
- **Supply Chain Opacity:** Unnatural price spikes—often driven by artificial hoarding or localized bottlenecks—go undetected until they severely impact household purchasing power.

### 1.2 The Vision
**AgriPulse** bridges the gap between farm-gate producers and everyday households on a single, bilingual (English & বাংলা) intelligence platform. By combining localized Bangladeshi market data, net-profit logistics math, smart grocery cart optimization, anomaly detection, and a Gemini-powered bilingual AI market assistant, AgriPulse empowers farmers to maximize earnings and consumers to stretch every taka.

---

## 2. Target Users & Roles

AgriPulse serves three primary user personas, all accessible immediately in the web app via a **One-Click Demo Role Switcher** as well as standard authentication:

1. **Farmer (কৃষক):** Producers and agricultural aggregators looking to decide *where* and *when* to sell their harvest for maximum net return.
2. **Consumer (ভোক্তা):** Household shoppers and budget-conscious buyers looking for the cheapest local market for their full grocery list and alerts on price drops.
3. **Admin (অ্যাডমিন):** Market data moderators and system administrators responsible for updating daily wholesale/retail rates, importing bulk CSV price sheets, and maintaining data freshness.

---

## 3. Core Features & Functional Requirements

### 3.1 Farmer Portal (কৃষক পোর্টাল)
- **Live Wholesale Market Rates:** Filterable, searchable view of current wholesale (*paikari*) prices per kg/unit across major Bangladeshi markets, including 24h/7d percentage change indicators.
- **Best Market & Net Profit Calculator:**
  - Inputs: Commodity, harvest quantity (kg), and origin district (e.g., Bogura, Rangpur, Munshiganj, Jashore, Dinajpur).
  - Calculation: Computes gross revenue at each destination market minus estimated transport cost per kg (based on origin-to-market distance/corridor rate) to rank markets by **Net Profit (৳)** and **Net Price/kg**.
- **7-Day Price Trend & AI Selling Forecast:**
  - Interactive 7-day/30-day price history chart for selected commodities.
  - Actionable selling signal (*Sell Now*, *Hold 2–3 Days*, or *Monitor*) backed by short-term statistical momentum and AI commentary.
- **Wholesale-to-Retail Margin Visibility:** Side-by-side view of what farmers/wholesalers receive versus what urban consumers pay, highlighting the middleman spread in Taka and percentage.

### 3.2 Consumer Portal (ভোক্তা পোর্টাল)
- **Smart Bazar Cart Optimizer:**
  - Users build a multi-item grocery list (selecting commodities and quantities, e.g., 5 kg Miniket Rice, 2 kg Deshi Onion, 3 kg Diamond Potato, 1 kg Red Lentil).
  - The engine evaluates total basket cost across all tracked markets, identifies the **Cheapest Single Market** (and optional split-market comparison), and displays **exact Taka savings (৳)** compared to the market average and the most expensive market.
- **Price History Charts:** Interactive historical trend visualizations (7D / 14D / 30D) for retail and wholesale prices to help shoppers time bulk purchases.
- **Target Budget Price Alerts:**
  - Users set a target retail price (৳/kg) for specific commodities.
  - Visual alert indicators trigger immediately when any tracked market's current price drops at or below the user's target threshold.

### 3.3 Shared AI & Supply Chain Intelligence
- **Wholesale vs. Retail Gap Meter:**
  - A visual transparency gauge per commodity and market showing the exact spread between wholesale and retail prices (`Retail - Wholesale` and `% Markup`), flagging healthy margins vs. excessive middleman markups.
- **Price Anomaly Detector:**
  - Statistical z-score / rolling-average spike detector that automatically flags unnatural price surges (e.g., >15–20% above 14-day rolling baseline or abnormal retail-to-wholesale divergence) with clear severity indicators.
- **Bilingual AI Market Assistant (Bangla + English):**
  - Powered by Google Gemini API (`gemini-2.5-flash`) with grounded context from the live market dataset.
  - Answers natural-language questions in both English and Bangla (e.g., *"Where should I sell 500 kg of potatoes from Munshiganj today?"* or *"আজকে ঢাকায় পেঁয়াজের দাম সবচেয়ে কম কোথায়?"*).
  - **Automatic Local Statistical Fallback:** If the Gemini API key is absent, rate-limited, or offline, the assistant seamlessly falls back to a deterministic local statistical engine that computes real answers from the active dataset without breaking the user experience.

### 3.4 Admin Portal (অ্যাডমিন প্যানেল)
- **Add / Edit / Delete Market Prices:** Full CRUD interface to publish new daily price records or correct existing entries with instant UI updates.
- **Bulk CSV Upload with Validation:**
  - Drag-and-drop or file-picker CSV import powered by PapaParse.
  - Validates required columns, data types, positive non-outlier prices, valid market/commodity references, and file size limits before committing.
- **Data Freshness Timestamp Management:** Displays "Last Updated" timestamps per market/record and allows admins to stamp verified batch updates.
- **Demo Data Reset:** One-click reset button to restore the default 30-day Bangladeshi baseline dataset in `localStorage` / active state during judging or testing.

---

## 4. Competition Compliance & Judge Experience

To ensure seamless evaluation during the TechArenaX Vibe Coding Challenge:
1. **Bilingual Toggle (EN / বাংলা):** Persistent header toggle switching all UI labels, navigation, metrics, and AI responses between English and Bangla (`Hind Siliguri` typography).
2. **One-Click Demo Role Switcher:** Prominent role switcher (`Farmer`, `Consumer`, `Admin`) allowing judges to explore every persona immediately without manual registration.
3. **Pre-filled Demo Credentials:** Login modal includes one-click pre-filled demo credentials for each role alongside optional Supabase Auth sign-in.
4. **Zero-Config Out-of-the-Box Execution:** Built-in 30-day Bangladeshi dataset (`src/data/marketData.ts`) and `localStorage` persistence ensure 100% functionality even without external `.env` keys, while supporting live Supabase + Gemini API upgrades (including an in-app BYOK modal for judges).

---

## 5. MVP Scope vs. Planned Future Features

| Capability Area | Functional MVP Features (Included Now) | Planned Future Features (Post-Hackathon Roadmap) |
| :--- | :--- | :--- |
| **Market Data & Coverage** | 30-day realistic dataset across major Bangladeshi markets (Karwan Bazar, Shyambazar, Mirpur-1, Jatrabari, Chattogram Khatunganj, Bogura, Rajshahi) & core staples; Hybrid Supabase + `localStorage` persistence. | Live government DAM (Department of Agricultural Marketing) API sync & crowdsourced verified vendor price submissions. |
| **Farmer Tools** | Net Profit Calculator with origin-to-market transport cost/kg; 7-day/30-day price trends; AI selling signal; Wholesale-to-Retail margin view. | Direct B2B buyer-farmer order matching, cold-storage capacity booking, and bKash/Nagad escrow settlements. |
| **Consumer Tools** | Smart Bazar Cart Optimizer with exact ৳ savings; Price History charts; In-app Target Budget Price Alerts. | Push/SMS/WhatsApp price drop alerts and neighborhood group-buying (*chaldal*-style collective orders). |
| **AI & Analytics** | Bilingual Gemini 2.5 Flash Assistant with automatic local statistical fallback; Wholesale-Retail Gap Meter; Z-score Price Anomaly Detector. | Weather-correlated crop yield forecasting and satellite/flood-impact supply disruption modeling. |
| **Admin & Operations** | Price CRUD; Bulk CSV import with schema & outlier validation; Freshness timestamps; One-click Demo Reset. | Multi-tier regional moderator approval workflows, audit logs, and automated anomaly alert webhooks. |
| **Localization & Auth** | Full EN / বাংলা UI toggle; One-Click Demo Role Switcher; Supabase Auth + RLS policies. | Voice-first Bangla assistant (Speech-to-Text) for low-literacy farmers and offline-first PWA sync. |
