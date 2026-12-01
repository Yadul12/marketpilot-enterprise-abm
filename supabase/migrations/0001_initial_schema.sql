-- ============================================================================
-- MarketPilot – Enterprise Account Intelligence & ABM Platform
-- Migration 0001: Core Relational Schema + Row Level Security (RLS)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Trigger helper for automatic updated_at timestamps
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. Organizations (Enterprise FMCG/CPG Target Accounts)
CREATE TABLE IF NOT EXISTS public.organizations (
  id TEXT PRIMARY KEY,
  owner_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  company_name TEXT NOT NULL,
  website TEXT NOT NULL,
  headquarters TEXT NOT NULL,
  country TEXT NOT NULL,
  region TEXT NOT NULL DEFAULT 'APAC',
  industry TEXT NOT NULL CHECK (industry IN (
    'Packaged food',
    'Beverages',
    'Dairy',
    'Personal care',
    'Home care',
    'Snacks and confectionery',
    'Consumer staples'
  )),
  product_categories TEXT[] NOT NULL DEFAULT '{}',
  business_overview TEXT NOT NULL,
  distribution_model TEXT NOT NULL,
  estimated_retail_footprint TEXT,
  distribution_complexity TEXT NOT NULL CHECK (distribution_complexity IN ('Low', 'Medium', 'High', 'Very High')),
  sales_operations_maturity TEXT NOT NULL CHECK (sales_operations_maturity IN ('Nascent', 'Developing', 'Established', 'Advanced')),
  potential_business_challenges TEXT[] NOT NULL DEFAULT '{}',
  research_verification_status TEXT NOT NULL CHECK (research_verification_status IN (
    'Verified Public Profile',
    'Partially Verified',
    'Fictional Demo Record'
  )),
  is_simulated_record BOOLEAN NOT NULL DEFAULT FALSE,
  simulated_metrics_note TEXT,
  icp_inputs JSONB NOT NULL DEFAULT '{}'::jsonb,
  last_updated_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_organizations_industry ON public.organizations(industry);
CREATE INDEX IF NOT EXISTS idx_organizations_country ON public.organizations(country);

-- 2. Research Sources (Source URLs linked to organizations and AI research)
CREATE TABLE IF NOT EXISTS public.research_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id TEXT NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  url TEXT NOT NULL,
  verification_type TEXT NOT NULL CHECK (verification_type IN ('public_url', 'unverified_hypothesis')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_research_sources_org ON public.research_sources(organization_id);

-- 3. Account Research (Structured AI/Template Research Outputs)
CREATE TABLE IF NOT EXISTS public.account_research (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  organization_id TEXT REFERENCES public.organizations(id) ON DELETE SET NULL,
  company_name TEXT NOT NULL,
  website TEXT NOT NULL,
  country TEXT NOT NULL,
  industry TEXT NOT NULL,
  generation_mode TEXT NOT NULL CHECK (generation_mode IN ('llm_api', 'deterministic_fallback')),
  is_ai_hypothesis BOOLEAN NOT NULL DEFAULT TRUE,
  business_overview TEXT NOT NULL,
  product_portfolio JSONB NOT NULL DEFAULT '[]'::jsonb,
  distribution_strategy TEXT NOT NULL,
  potential_operational_challenges JSONB NOT NULL DEFAULT '[]'::jsonb,
  likely_technology_requirements JSONB NOT NULL DEFAULT '[]'::jsonb,
  relevant_buyer_personas JSONB NOT NULL DEFAULT '[]'::jsonb,
  potential_solution_fit JSONB NOT NULL DEFAULT '[]'::jsonb,
  suggested_business_proposition TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. ICP Configurations (Saved Weighting Templates)
CREATE TABLE IF NOT EXISTS public.icp_configurations (
  id TEXT PRIMARY KEY,
  owner_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  weights JSONB NOT NULL,
  tier1_threshold INTEGER NOT NULL DEFAULT 75 CHECK (tier1_threshold BETWEEN 1 AND 100),
  tier2_threshold INTEGER NOT NULL DEFAULT 55 CHECK (tier2_threshold BETWEEN 1 AND 99),
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Account Scores (Explainable Computed Scores per Organization + ICP)
CREATE TABLE IF NOT EXISTS public.account_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id TEXT NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  icp_configuration_id TEXT NOT NULL REFERENCES public.icp_configurations(id) ON DELETE CASCADE,
  total_score NUMERIC(5, 2) NOT NULL CHECK (total_score BETWEEN 0 AND 100),
  tier TEXT NOT NULL CHECK (tier IN ('Tier 1', 'Tier 2', 'Tier 3', 'Excluded')),
  is_excluded BOOLEAN NOT NULL DEFAULT FALSE,
  exclusion_reason TEXT,
  criterion_breakdown JSONB NOT NULL,
  why_approach TEXT NOT NULL,
  recommended_solutions JSONB NOT NULL DEFAULT '[]'::jsonb,
  computed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (organization_id, icp_configuration_id)
);

CREATE INDEX IF NOT EXISTS idx_account_scores_tier ON public.account_scores(tier);

-- 6. Buyer Personas (Role-level Enterprise GTM Intelligence — No personal PII)
CREATE TABLE IF NOT EXISTS public.buyer_personas (
  id TEXT PRIMARY KEY,
  role_title TEXT NOT NULL UNIQUE,
  department TEXT NOT NULL,
  seniority TEXT NOT NULL,
  business_priorities JSONB NOT NULL DEFAULT '[]'::jsonb,
  operational_challenges JSONB NOT NULL DEFAULT '[]'::jsonb,
  purchase_triggers JSONB NOT NULL DEFAULT '[]'::jsonb,
  potential_objections JSONB NOT NULL DEFAULT '[]'::jsonb,
  relevant_product_benefits JSONB NOT NULL DEFAULT '[]'::jsonb,
  recommended_messaging TEXT NOT NULL,
  suggested_discovery_questions JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. ABM Campaigns
CREATE TABLE IF NOT EXISTS public.abm_campaigns (
  id TEXT PRIMARY KEY,
  owner_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  segment_name TEXT NOT NULL,
  objective TEXT NOT NULL,
  target_account_ids TEXT[] NOT NULL DEFAULT '{}',
  target_personas TEXT[] NOT NULL DEFAULT '{}',
  recommended_solutions TEXT[] NOT NULL DEFAULT '{}',
  touch_cadence_days INTEGER[] NOT NULL DEFAULT '{1,4,9}',
  status TEXT NOT NULL CHECK (status IN ('Active', 'Draft', 'Paused', 'Completed')),
  engagement_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Outreach Drafts (Auto-send strictly prohibited at database constraint level)
CREATE TABLE IF NOT EXISTS public.outreach_drafts (
  id TEXT PRIMARY KEY,
  owner_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  campaign_id TEXT NOT NULL REFERENCES public.abm_campaigns(id) ON DELETE CASCADE,
  organization_id TEXT NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  persona_role TEXT NOT NULL,
  channel TEXT NOT NULL CHECK (channel IN ('Email', 'LinkedIn')),
  touch_number INTEGER NOT NULL CHECK (touch_number >= 1),
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  scheduled_follow_up_date DATE,
  status TEXT NOT NULL CHECK (status IN ('Draft Ready', 'Reviewed', 'Scheduled (Manual)', 'Logged')),
  auto_send_disabled BOOLEAN NOT NULL DEFAULT TRUE CHECK (auto_send_disabled = TRUE),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. CRM Opportunities (11 Enterprise Pipeline Stages)
CREATE TABLE IF NOT EXISTS public.crm_opportunities (
  id TEXT PRIMARY KEY,
  owner_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  organization_id TEXT NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  stage TEXT NOT NULL CHECK (stage IN (
    'Identified',
    'Researching',
    'Qualified',
    'Contacted',
    'Engaged',
    'Discovery Scheduled',
    'Demo Scheduled',
    'Proposal',
    'Negotiation',
    'Won',
    'Lost'
  )),
  owner_name TEXT NOT NULL,
  pipeline_value_usd NUMERIC(14, 2) NOT NULL DEFAULT 0 CHECK (pipeline_value_usd >= 0),
  probability_pct INTEGER NOT NULL DEFAULT 10 CHECK (probability_pct BETWEEN 0 AND 100),
  next_follow_up_date DATE,
  notes TEXT NOT NULL DEFAULT '',
  lost_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_crm_opportunities_stage ON public.crm_opportunities(stage);
CREATE INDEX IF NOT EXISTS idx_crm_opportunities_org ON public.crm_opportunities(organization_id);

-- 10. Activities (Audit Trail Across Research, Scoring, ABM, and CRM)
CREATE TABLE IF NOT EXISTS public.activities (
  id TEXT PRIMARY KEY,
  owner_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  organization_id TEXT NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  activity_type TEXT NOT NULL CHECK (activity_type IN ('Research', 'Scoring', 'ABM Draft', 'CRM Stage', 'Discovery Note', 'Import')),
  actor TEXT NOT NULL,
  summary TEXT NOT NULL,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_activities_occurred_at ON public.activities(occurred_at DESC);

-- Updated_at triggers
CREATE TRIGGER trg_organizations_updated_at BEFORE UPDATE ON public.organizations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_account_research_updated_at BEFORE UPDATE ON public.account_research
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_icp_configurations_updated_at BEFORE UPDATE ON public.icp_configurations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_abm_campaigns_updated_at BEFORE UPDATE ON public.abm_campaigns
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_outreach_drafts_updated_at BEFORE UPDATE ON public.outreach_drafts
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_crm_opportunities_updated_at BEFORE UPDATE ON public.crm_opportunities
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- Authenticated users may read shared demo/catalog data or manage records they own.
-- ============================================================================

ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.research_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.account_research ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.icp_configurations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.account_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.buyer_personas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.abm_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.outreach_drafts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crm_opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;

-- Organizations policies
CREATE POLICY "Authenticated read organizations"
  ON public.organizations FOR SELECT TO authenticated
  USING (owner_user_id IS NULL OR owner_user_id = auth.uid());

CREATE POLICY "Authenticated insert own organizations"
  ON public.organizations FOR INSERT TO authenticated
  WITH CHECK (owner_user_id = auth.uid());

CREATE POLICY "Authenticated update own organizations"
  ON public.organizations FOR UPDATE TO authenticated
  USING (owner_user_id = auth.uid())
  WITH CHECK (owner_user_id = auth.uid());

-- Research sources policies
CREATE POLICY "Authenticated read research_sources"
  ON public.research_sources FOR SELECT TO authenticated USING (TRUE);

-- Account research policies
CREATE POLICY "Authenticated manage own account_research"
  ON public.account_research FOR ALL TO authenticated
  USING (owner_user_id IS NULL OR owner_user_id = auth.uid())
  WITH CHECK (owner_user_id = auth.uid());

-- ICP configurations policies
CREATE POLICY "Authenticated read icp_configurations"
  ON public.icp_configurations FOR SELECT TO authenticated
  USING (owner_user_id IS NULL OR owner_user_id = auth.uid());

CREATE POLICY "Authenticated write own icp_configurations"
  ON public.icp_configurations FOR ALL TO authenticated
  USING (owner_user_id = auth.uid())
  WITH CHECK (owner_user_id = auth.uid());

-- Account scores policies
CREATE POLICY "Authenticated read account_scores"
  ON public.account_scores FOR SELECT TO authenticated USING (TRUE);

-- Buyer personas policies (read-only reference catalog for authenticated users)
CREATE POLICY "Authenticated read buyer_personas"
  ON public.buyer_personas FOR SELECT TO authenticated USING (TRUE);

-- ABM campaigns policies
CREATE POLICY "Authenticated read abm_campaigns"
  ON public.abm_campaigns FOR SELECT TO authenticated
  USING (owner_user_id IS NULL OR owner_user_id = auth.uid());

CREATE POLICY "Authenticated write own abm_campaigns"
  ON public.abm_campaigns FOR ALL TO authenticated
  USING (owner_user_id = auth.uid())
  WITH CHECK (owner_user_id = auth.uid());

-- Outreach drafts policies
CREATE POLICY "Authenticated read outreach_drafts"
  ON public.outreach_drafts FOR SELECT TO authenticated
  USING (owner_user_id IS NULL OR owner_user_id = auth.uid());

CREATE POLICY "Authenticated write own outreach_drafts"
  ON public.outreach_drafts FOR ALL TO authenticated
  USING (owner_user_id = auth.uid())
  WITH CHECK (owner_user_id = auth.uid());

-- CRM opportunities policies
CREATE POLICY "Authenticated read crm_opportunities"
  ON public.crm_opportunities FOR SELECT TO authenticated
  USING (owner_user_id IS NULL OR owner_user_id = auth.uid());

CREATE POLICY "Authenticated write own crm_opportunities"
  ON public.crm_opportunities FOR ALL TO authenticated
  USING (owner_user_id = auth.uid())
  WITH CHECK (owner_user_id = auth.uid());

-- Activities policies
CREATE POLICY "Authenticated read activities"
  ON public.activities FOR SELECT TO authenticated
  USING (owner_user_id IS NULL OR owner_user_id = auth.uid());

CREATE POLICY "Authenticated insert own activities"
  ON public.activities FOR INSERT TO authenticated
  WITH CHECK (owner_user_id = auth.uid());
