-- ============================================================================
-- MarketPilot – Enterprise GTM & ABM SQL Analytics Queries (PostgreSQL)
-- ============================================================================

-- 1. Account Priority Tier Distribution by Industry
SELECT
  o.industry,
  COUNT(*) AS total_accounts,
  COUNT(*) FILTER (WHERE s.tier = 'Tier 1') AS tier_1_accounts,
  COUNT(*) FILTER (WHERE s.tier = 'Tier 2') AS tier_2_accounts,
  COUNT(*) FILTER (WHERE s.tier = 'Tier 3') AS tier_3_accounts,
  ROUND(AVG(s.total_score), 2) AS avg_icp_score
FROM public.organizations o
JOIN public.account_scores s ON s.organization_id = o.id
WHERE s.is_excluded = FALSE
GROUP BY o.industry
ORDER BY avg_icp_score DESC, tier_1_accounts DESC;

-- 2. Country-Wise GTM Coverage & Pipeline Value
SELECT
  o.country,
  COUNT(DISTINCT o.id) AS target_accounts,
  COUNT(DISTINCT c.id) AS active_opportunities,
  COALESCE(SUM(c.pipeline_value_usd) FILTER (WHERE c.stage NOT IN ('Lost')), 0) AS open_and_won_pipeline_usd,
  ROUND(AVG(s.total_score), 2) AS avg_fit_score
FROM public.organizations o
LEFT JOIN public.account_scores s ON s.organization_id = o.id
LEFT JOIN public.crm_opportunities c ON c.organization_id = o.id
GROUP BY o.country
ORDER BY open_and_won_pipeline_usd DESC, target_accounts DESC;

-- 3. 11-Stage Enterprise Pipeline Conversion Funnel
WITH stage_order(stage_name, stage_rank) AS (
  VALUES
    ('Identified', 1),
    ('Researching', 2),
    ('Qualified', 3),
    ('Contacted', 4),
    ('Engaged', 5),
    ('Discovery Scheduled', 6),
    ('Demo Scheduled', 7),
    ('Proposal', 8),
    ('Negotiation', 9),
    ('Won', 10),
    ('Lost', 11)
)
SELECT
  so.stage_rank,
  so.stage_name,
  COUNT(c.id) AS opportunity_count,
  COALESCE(SUM(c.pipeline_value_usd), 0) AS total_stage_value_usd,
  COALESCE(ROUND(SUM(c.pipeline_value_usd * c.probability_pct / 100.0), 2), 0) AS weighted_forecast_usd
FROM stage_order so
LEFT JOIN public.crm_opportunities c ON c.stage = so.stage_name
GROUP BY so.stage_rank, so.stage_name
ORDER BY so.stage_rank;

-- 4. Lost-Reason Root Cause Analysis
SELECT
  COALESCE(lost_reason, 'Unspecified') AS lost_reason,
  COUNT(*) AS lost_deals,
  SUM(pipeline_value_usd) AS lost_pipeline_usd,
  ROUND(100.0 * COUNT(*) / NULLIF(SUM(COUNT(*)) OVER (), 0), 1) AS pct_of_losses
FROM public.crm_opportunities
WHERE stage = 'Lost'
GROUP BY COALESCE(lost_reason, 'Unspecified')
ORDER BY lost_deals DESC;

-- 5. ABM Campaign Engagement & Manual Outreach Readiness
SELECT
  camp.name AS campaign_name,
  camp.status,
  CARDINALITY(camp.target_account_ids) AS targeted_accounts,
  camp.engagement_count,
  COUNT(od.id) AS total_outreach_drafts,
  COUNT(od.id) FILTER (WHERE od.status IN ('Reviewed', 'Scheduled (Manual)')) AS approved_drafts
FROM public.abm_campaigns camp
LEFT JOIN public.outreach_drafts od ON od.campaign_id = camp.id
GROUP BY camp.id, camp.name, camp.status, camp.target_account_ids, camp.engagement_count
ORDER BY camp.engagement_count DESC;
