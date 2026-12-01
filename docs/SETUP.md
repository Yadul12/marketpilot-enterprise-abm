# MarketPilot Setup Guide

## 1. Prerequisites
- **Node.js:** `v20+` (verified on `v24.19.0`)
- **npm:** `v10+` (verified on `v11.17.0`)
- **Python:** `3.10+` with `pandas>=2.0.0` (verified on Python `3.14.7`, pandas `3.1.0`)
- **Optional:** Supabase project (PostgreSQL + Auth + RLS), OpenAI-compatible LLM API key

---

## 2. Local Application Setup

```bash
cd marketpilot-enterprise-abm
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

### Demo Mode (Default)
If `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are left blank in `.env.local`, MarketPilot automatically runs in **`DEMO_MODE`**:
- Seeds **34 FMCG/CPG demonstration accounts** (28 public corporate profiles + 6 clearly labelled fictional demo records).
- Persists user edits (new accounts, custom ICP templates, saved views, ABM outreach drafts, CRM pipeline moves, and market sizing inputs) in browser `localStorage` (`marketpilot_state_v1`).
- Displays a visible **`DEMO MODE`** badge in the top bar with a one-click **Reset Demo Workspace** control.

---

## 3. Supabase Database & Row Level Security (Optional Live Backend)

1. Create a new Supabase project.
2. Run the relational schema & RLS migration in Supabase SQL Editor (or via Supabase CLI):
   - `supabase/migrations/0001_initial_schema.sql`
   - `supabase/seed.sql`
3. Add credentials to `.env.local` (never commit `.env.local`):
   ```env
   NEXT_PUBLIC_APP_MODE=live
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```
4. All 10 relational tables (`organizations`, `research_sources`, `account_research`, `icp_configurations`, `account_scores`, `buyer_personas`, `abm_campaigns`, `outreach_drafts`, `crm_opportunities`, `activities`) have Row Level Security (`ENABLE ROW LEVEL SECURITY`) and `auto_send_disabled = TRUE` database check constraints enforced.

---

## 4. Configurable AI Account Research (Module 7)

Set any OpenAI-compatible endpoint in `.env.local`:
```env
OPENAI_API_KEY=sk-...
LLM_API_BASE_URL=https://api.openai.com/v1
LLM_MODEL=gpt-4o-mini
```

When no LLM API key is configured, `POST /api/research` automatically activates its deterministic structured template fallback and labels all outputs as **AI-Generated Working Hypothesis (Not Verified Facts)**.

---

## 5. Python & Pandas Analytics Pipeline

```bash
pip install -r analytics/requirements.txt
python analytics/fmcg_account_scoring_pipeline.py
```

Outputs:
- `analytics/output/scored_accounts.csv`
- `analytics/output/executive_summary.json`

PostgreSQL analytical queries for pipeline conversion, ICP segmentation, and lost-reason analysis are stored in `analytics/sql/gtm_analytics_queries.sql`.

---

## 6. Verification Commands

```bash
npm run test       # Vitest unit tests (ICP engine, exclusions, mapping, TAM/SAM/SOM, CSV)
npm run typecheck  # TypeScript strict check
npm run lint       # ESLint check
npm run build      # Production Next.js build
```
