# MarketPilot – Enterprise Account Intelligence & ABM Platform

> **Portfolio Attribution & Compliance Notice:** MarketPilot is an independent portfolio engineering project inspired by the enterprise FMCG/CPG go-to-market model of Salescode.ai (SFAI, DMS, eB2B, SCAI, Retail Image Recognition, AI Sales Coach, and AI Analyst). It is **not** an official Salescode.ai product and uses no Salescode.ai logo or authorization. Existing Salescode.ai reference customers (`Coca-Cola`, `ITC`, `PepsiCo`, `Colgate`, `Johnson & Johnson`, `P&G`, `Mondelez`, `Mars`, `Reckitt`, `Perfetti`, `BATA`, `Pladis`) are strictly excluded from all prospect lists, CSV imports, and scoring outputs.

---

## Live Links & Repository

- **Live Vercel Deployment:** [https://marketpilot-enterprise-abm.vercel.app](https://marketpilot-enterprise-abm.vercel.app)
- **Vercel Deployment Inspector:** `jainyadul-2706s-projects/marketpilot-enterprise-abm`
- **GitHub Repository (`marketpilot-enterprise-abm`):** Local Git repository initialized on `main`; GitHub CLI (`gh`) was not installed on this workstation, so see [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) for the exact two-line `gh repo create` / `git push` commands to publish publicly under `Yadul12/marketpilot-enterprise-abm`.

---

## Architecture & Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, shadcn-compatible UI primitives, Recharts, Lucide Icons |
| **Backend** | Next.js Route Handlers (`/api/health`, `/api/accounts`, `/api/icp`, `/api/research`, `/api/crm`), Server Actions (`src/app/actions.ts`), Zod validation |
| **Database & Security** | Supabase PostgreSQL relational schema (`supabase/migrations/0001_initial_schema.sql`), Supabase SSR client, Row Level Security (RLS) policies, automatic `DEMO_MODE` with local persistence |
| **Analytics** | Python 3 + Pandas scoring pipeline (`analytics/fmcg_account_scoring_pipeline.py`) & PostgreSQL analytical queries (`analytics/sql/gtm_analytics_queries.sql`) |
| **AI Research** | Configurable OpenAI-compatible LLM API with Zod JSON validation + deterministic structured fallback (`src/lib/ai-research.ts`) |
| **Testing & Export** | Vitest unit tests (`src/lib/__tests__/scoring-engine.test.ts`), CSV export/import, client-side PDF generation (`jspdf` + `jspdf-autotable`) |

---

## 11 Enterprise Modules

1. **Executive Dashboard (`/`)** — Live KPI cards (Target Accounts, High-Priority Tier 1, Researched, Qualified, Contacted, Engaged, Qualified Opportunities, Pipeline Value, Avg Fit Score, Win Rate), Industry/Country/Tier charts, 11-stage conversion funnel, Top 10 Recommended Accounts, and Activity Feed.
2. **Enterprise Account Database (`/accounts`)** — 34 FMCG/CPG demonstration accounts across all 7 verticals (28 real public corporate profiles + 6 clearly labelled Fictional Demo Records), detail intelligence drawer, exclusion-screened prospect creation, CSV Export, and CSV Import.
3. **Ideal Customer Profile Builder (`/icp`)** — Interactive sliders for all 9 criteria with automatic 100% weight normalization, live criterion point-contribution breakdown, tier cutoff simulator, and saved ICP templates.
4. **Account Scoring Engine (`/scoring`)** — Tier 1 / Tier 2 / Tier 3 classification, explainable "Why Approach" narratives, multi-facet filtering, Saved Views, and 2–4 account Radar comparison.
5. **Buyer Persona Intelligence (`/personas`)** — 8 enterprise buyer personas (`Chief Sales Officer`, `Chief Commercial Officer`, `VP Sales`, `Head of Distribution`, `Head of Trade Marketing`, `CIO`, `CTO`, `Head of Digital Transformation`) with priorities, challenges, triggers, objections, messaging, and discovery questions (zero fabricated personal contacts).
6. **Product-to-Pain-Point Mapping (`/solution-map`)** — Maps prospect operational friction across all 7 solution capabilities (`SFAI`, `DMS`, `eB2B`, `Image Recognition`, `SCAI`, `AI Sales Coach`, `AI Analyst`) with account-level diagnostic explanations.
7. **AI Account Research (`/research`)** — Structured JSON research generator with source URLs, Zod validation, deterministic fallback when no LLM API key is set, and explicit "AI-Generated Working Hypothesis" disclosures.
8. **ABM Workspace (`/abm`)** — Campaign & account segment builder, Email/LinkedIn outreach template generator, manual follow-up scheduler, engagement tracker, and strict zero-auto-send enforcement.
9. **Mini Enterprise CRM (`/crm`)** — Full 11-stage Kanban board & table (`Identified` → `Won` / `Lost`), deal ownership, follow-ups, activity logging, weighted forecast, and Lost-Reason analysis.
10. **Market Opportunity Analysis (`/market-sizing`)** — Configurable TAM, SAM, and SOM modeler with transparent calculation formulas, sensitivity scenarios, and explicit planning-estimate disclaimers.
11. **Executive Reporting (`/reports`)** — Live previews plus CSV and PDF exports for Account Research, ICP Segmentation, Top Prospects, Account Comparison, ABM Campaigns, and Pipeline Reports.

---

## Database Schema

Defined in [`supabase/migrations/0001_initial_schema.sql`](supabase/migrations/0001_initial_schema.sql) with Row Level Security enabled on every table:
- `organizations`
- `research_sources`
- `account_research`
- `icp_configurations`
- `account_scores`
- `buyer_personas`
- `abm_campaigns`
- `outreach_drafts` (enforces `CHECK (auto_send_disabled = TRUE)`)
- `crm_opportunities` (enforces `CHECK` constraint across the 11 CRM stages)
- `activities`

---

## Verification & Test Results

- **Vitest Unit Tests (`npm run test`):** 11/11 passing (`src/lib/__tests__/scoring-engine.test.ts`)
- **TypeScript Check (`npm run typecheck`):** 0 errors
- **ESLint (`npm run lint`):** 0 errors, 0 warnings
- **Production Build (`npm run build`):** Compiled and statically prerendered all routes cleanly
- **Python Pandas Pipeline (`python analytics/fmcg_account_scoring_pipeline.py`):** Processed 34 accounts (`Tier 1: 17, Tier 2: 12, Tier 3: 5`, Avg Fit Score `76.76`) into `analytics/output/scored_accounts.csv` and `analytics/output/executive_summary.json`

---

## Documentation

- [Setup & Local Development Guide](docs/SETUP.md)
- [GitHub & Vercel Deployment Guide](docs/DEPLOYMENT.md)
