# AgriPulse — Design System & UI/UX Standards

**Theme Name:** Modern Agri-Fintech  
**Version:** 1.0.0  

---

## 1. Design Philosophy

AgriPulse blends the trustworthiness of modern fintech dashboards with the grounded clarity of agricultural market intelligence. Every screen is built for **high scannability**, **mobile-first responsiveness** (supporting farmers on budget Android devices and consumers shopping in markets), and **effortless bilingual parity** between English and বাংলা.

---

## 2. Color Palette ("Modern Agri-Fintech")

### 2.1 Light Mode Tokens (Default)
| Token Role | Name | Hex Code | Usage |
| :--- | :--- | :--- | :--- |
| **Primary** | Emerald Green | `#059669` | Primary CTAs, active tabs, positive savings, net profit highlights |
| **Primary Hover** | Deep Emerald | `#047857` | Hover/active states on primary buttons and links |
| **Secondary / Accent** | Warm Harvest Amber | `#D97706` | Highlights, moderate margin warnings, "Hold" forecast badges |
| **Background** | Soft Off-White | `#F8FAFC` | Main page canvas |
| **Card Surface** | Pure White | `#FFFFFF` | Elevated cards, tables, modals, and drawers |
| **Border / Divider** | Cool Slate 200 | `#E2E8F0` | Subtle 1px card borders and table row dividers |
| **Primary Text** | Deep Charcoal | `#0F172A` | Headings, primary metrics, table values |
| **Muted Text** | Slate | `#475569` | Secondary labels, timestamps, axis ticks, helper text |
| **Anomaly / Alert** | Crimson Red | `#DC2626` | Price anomaly spikes, excessive retail markups, validation errors |

### 2.2 Dark Mode Tokens (Full Toggle Support)
AgriPulse supports a persistent Light / Dark mode toggle (`class="dark"` on `<html>`):
- **Background Canvas:** `#0B1120` (Deep Slate Navy)
- **Card Surface:** `#111827` (Charcoal Surface) with `#1E293B` 1px borders
- **Primary Text:** `#F8FAFC` (Crisp Off-White)
- **Muted Text:** `#94A3B8` (Slate 400)
- **Primary Accent:** `#10B981` (Bright Emerald for accessible contrast on dark backgrounds)
- **Secondary Accent:** `#F59E0B` (Luminous Amber)
- **Anomaly / Alert:** `#EF4444` (High-contrast Red)

---

## 3. Typography

### 3.1 Font Families
- **English / Numerals:** `'Plus Jakarta Sans', 'Inter', system-ui, sans-serif`
  - Use `tabular-nums` (`font-variant-numeric: tabular-nums`) on all prices (`৳`), percentages, weights (`kg`), and table columns so numbers align cleanly.
- **Bangla (বাংলা):** `'Hind Siliguri', system-ui, sans-serif`
  - Loaded via Google Fonts and automatically prioritized when `lang === 'bn'` or for Bangla text spans.

### 3.2 Type Scale
- **Page Title (`h1`):** `1.75rem` – `2.25rem` (`28px–36px`), `font-weight: 700`, `tracking-tight`
- **Section Heading (`h2`):** `1.25rem` – `1.5rem` (`20px–24px`), `font-weight: 600`
- **Card Title (`h3`):** `1rem` – `1.125rem` (`16px–18px`), `font-weight: 600`
- **Body Text:** `0.875rem` – `1rem` (`14px–16px`), `line-height: 1.5`
- **KPI Metric Value:** `1.5rem` – `2rem` (`24px–32px`), `font-weight: 700`, `tabular-nums`

---

## 4. Strict Layout & Component Rules

### 4.1 Clean Section Headers (Mandatory Rule)
- **NO unnecessary pill badges, eyebrow chips, or decorative tags above section headings.**
- All section headers must be clean, direct, and typographically structured:
  - Example (Good): `<h2>Smart Bazar Cart Optimizer</h2>` followed by a concise 1-line subtitle in Muted Slate (`#475569`).
  - Example (Forbidden): `<span class="badge">AI POWERED</span> <h2>Smart Bazar Cart Optimizer</h2>`.
- Reserve small status indicators strictly for **functional data states** inside cards/tables (e.g., `+18% Spike`, `Cheapest`, `Target Met`).

### 4.2 Cards & Surfaces
- Cards use `12px` (`rounded-xl`) border radius, `1px solid` border (`#E2E8F0` light / `#1E293B` dark), and subtle elevation (`shadow-sm`).
- Maintain generous internal padding (`p-5` or `p-6` on desktop, `p-4` on mobile) to avoid cramped layouts.

### 4.3 Mobile-First Accessible Tables
- All price comparison and wholesale/retail tables must wrap in horizontal scroll containers on narrow viewports (`overflow-x-auto`) or collapse cleanly into stacked summary cards on `<640px` screens.
- Minimum contrast ratio of `4.5:1` for all body text and `3:1` for large text and UI controls.

### 4.4 Data Visualization Standards (Recharts)
- Always include clear axis labels, formatted currency tooltips (`৳45/kg`), and explicit legends.
- **Wholesale Series:** Emerald Green (`#059669`)
- **Retail Series:** Warm Harvest Amber (`#D97706`)
- **Anomaly Threshold / Alert:** Crimson Red (`#DC2626`, dashed reference line or highlighted dot)
- Charts must adapt gridlines and tooltip backgrounds cleanly to Dark Mode.
