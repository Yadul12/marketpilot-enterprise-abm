# MarketPilot Deployment Guide (GitHub & Vercel)

## 1. Security & Pre-Commit Hygiene
- Confirm `.env.local` is **never** staged or committed (`.gitignore` excludes `.env`, `.env.local`, `.env*.local`, `.vercel`, `.next`).
- Confirm `.env.example` contains only placeholder keys with empty values.
- Run the full verification suite locally before pushing:
  ```bash
  npm run test
  npm run typecheck
  npm run lint
  npm run build
  ```

---

## 2. Publishing to GitHub (Public Repository)

If GitHub CLI (`gh`) is installed and authenticated:
```bash
gh auth status
gh repo create marketpilot-enterprise-abm --public --source=. --remote=origin --push
```

If `gh` is not yet installed on Windows:
```powershell
winget install --id GitHub.cli
gh auth login
gh repo create marketpilot-enterprise-abm --public --source=. --remote=origin --push
```

Alternatively, create a public repository named `marketpilot-enterprise-abm` on GitHub and push:
```bash
git remote add origin https://github.com/<your-username>/marketpilot-enterprise-abm.git
git push -u origin main
```

---

## 3. Deploying to Vercel

### Option A: Vercel CLI
```bash
npx vercel whoami
npx vercel link --yes --project marketpilot-enterprise-abm
npx vercel --prod --yes
```

### Option B: Vercel Dashboard + Git Integration
1. Import `marketpilot-enterprise-abm` from GitHub in Vercel.
2. Framework preset: **Next.js** (App Router).
3. Optional Environment Variables (omit to run in `DEMO_MODE` cleanly out of the box):
   - `NEXT_PUBLIC_APP_MODE` (`demo` or `live`)
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `OPENAI_API_KEY` / `LLM_API_KEY` / `LLM_API_BASE_URL` / `LLM_MODEL`
4. Deploy and verify `/api/health` returns `200 OK`.

---

## 4. Post-Deployment Verification Checklist
- `GET /api/health` returns `{ "status": "ok" }`
- Executive Dashboard (`/`) renders all 9 KPIs, 4 charts, and Top 10 recommended accounts
- Account Database (`/accounts`) filters 34 accounts and blocks excluded reference customers
- ICP Builder (`/icp`) updates weights and recalculates Tier 1/2/3 live
- AI Research (`/research`) generates validated JSON dossier via `/api/research`
- Reports (`/reports`) exports CSV and PDF files cleanly
