-- ============================================================================
-- MarketPilot – Sample Seed Data for Supabase PostgreSQL
-- Note: Zero overlap with excluded Salescode.ai reference customers.
-- Simulated/demo records are explicitly tagged via is_simulated_record & notes.
-- ============================================================================

INSERT INTO public.icp_configurations (id, name, description, weights, tier1_threshold, tier2_threshold, is_default)
VALUES
  (
    'icp-core-gt',
    'Core General Trade Scale',
    'Balanced enterprise FMCG model prioritizing retail outlet density, multi-tier distributor complexity, and field salesforce intensity.',
    '{"industryFit":12,"companyScale":10,"retailDistributionFootprint":15,"distributorComplexity":14,"geographicPresence":9,"skuComplexity":10,"fieldSalesforceRequirements":13,"digitalTransformationReadiness":8,"potentialValueOfAutomation":9}'::jsonb,
    75,
    55,
    TRUE
  ),
  (
    'icp-ai-modern',
    'AI & Modern Trade Transformation',
    'Prioritizes digital transformation readiness, SKU assortment depth, and automation ROI for Image Recognition, SCAI, and AI Analyst.',
    '{"industryFit":10,"companyScale":12,"retailDistributionFootprint":10,"distributorComplexity":10,"geographicPresence":10,"skuComplexity":14,"fieldSalesforceRequirements":8,"digitalTransformationReadiness":14,"potentialValueOfAutomation":12}'::jsonb,
    78,
    58,
    FALSE
  )
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.organizations (
  id, company_name, website, headquarters, country, region, industry,
  product_categories, business_overview, distribution_model,
  estimated_retail_footprint, distribution_complexity, sales_operations_maturity,
  potential_business_challenges, research_verification_status, is_simulated_record,
  simulated_metrics_note, icp_inputs, last_updated_date
)
VALUES
  (
    'acc-britannia',
    'Britannia Industries',
    'https://www.britannia.co.in',
    'Bengaluru, Karnataka',
    'India',
    'South Asia',
    'Snacks and confectionery',
    ARRAY['Biscuits', 'Bakery & Bread', 'Dairy', 'Croissants & Cakes'],
    'Major Indian food-products corporation with core strength in biscuits, bread, cakes, rusks, and dairy across urban and rural retail.',
    'Direct urban distribution + rural super-stockist & sub-stockist network',
    'Publicly reported multi-million retail outlet reach (verify latest annual report)',
    'Very High',
    'Established',
    ARRAY['Salesforce productivity issues', 'Distributor management complexity', 'Retail execution gaps'],
    'Verified Public Profile',
    FALSE,
    'Company profile sourced from public pages; ICP scoring inputs (0-100) are simulated GTM assessments.',
    '{"industryFit":96,"companyScale":92,"retailDistributionFootprint":95,"distributorComplexity":91,"geographicPresence":86,"skuComplexity":88,"fieldSalesforceRequirements":94,"digitalTransformationReadiness":82,"potentialValueOfAutomation":91}'::jsonb,
    '2026-11-18'
  ),
  (
    'acc-dabur',
    'Dabur India',
    'https://www.dabur.com',
    'Ghaziabad, Uttar Pradesh',
    'India',
    'South Asia',
    'Personal care',
    ARRAY['Ayurvedic Personal Care', 'Oral Care', 'Beverages & Juices', 'Digestives'],
    'Indian consumer goods enterprise spanning natural healthcare, hair oils, oral care, skin care, and packaged fruit beverages.',
    'Multi-tier urban distributors, rural stockists, modern trade, and e-commerce',
    'Multi-million outlet FMCG distribution across urban, chemist, and rural kirana channels',
    'Very High',
    'Established',
    ARRAY['Distributor management complexity', 'Retailer engagement and missed sales opportunities', 'Sales analytics gaps'],
    'Verified Public Profile',
    FALSE,
    'Company profile sourced from public pages; ICP scoring inputs (0-100) are simulated GTM assessments.',
    '{"industryFit":93,"companyScale":90,"retailDistributionFootprint":92,"distributorComplexity":93,"geographicPresence":88,"skuComplexity":91,"fieldSalesforceRequirements":90,"digitalTransformationReadiness":80,"potentialValueOfAutomation":89}'::jsonb,
    '2026-11-20'
  ),
  (
    'acc-indofood',
    'Indofood CBP Sukses Makmur',
    'https://www.indofoodcbp.com',
    'Jakarta',
    'Indonesia',
    'Southeast Asia',
    'Packaged food',
    ARRAY['Instant Noodles', 'Dairy', 'Snack Foods', 'Food Seasonings & Beverages'],
    'Major Indonesian branded consumer food producer operating across archipelago traditional warung and modern minimarket channels.',
    'Extensive Indonesian archipelago stockist hubs and traditional warung distributors',
    'Archipelago-wide traditional warung and modern minimarket coverage',
    'Very High',
    'Established',
    ARRAY['Distributor management complexity', 'Retailer digital ordering', 'Retail execution gaps'],
    'Verified Public Profile',
    FALSE,
    'Company profile sourced from public pages; ICP scoring inputs (0-100) are simulated GTM assessments.',
    '{"industryFit":95,"companyScale":94,"retailDistributionFootprint":94,"distributorComplexity":95,"geographicPresence":90,"skuComplexity":91,"fieldSalesforceRequirements":92,"digitalTransformationReadiness":79,"potentialValueOfAutomation":92}'::jsonb,
    '2026-11-19'
  ),
  (
    'acc-demo-verve',
    'Verve Harvest Foods [Demo Account]',
    'https://verveharvest-demo.example.com',
    'Chicago, Illinois',
    'United States',
    'North America',
    'Packaged food',
    ARRAY['Better-for-You Meals', 'Protein Bowls', 'Plant-Based Sauces'],
    'Fictional demonstration mid-market CPG account created to showcase North American grocery broker and DSD workflows.',
    'Regional grocery brokers + specialty DSD food distributors',
    '~18,000 simulated specialty & regional grocery doors (Fictional Demo Record)',
    'Medium',
    'Developing',
    ARRAY['Retail execution gaps', 'Sales analytics gaps', 'Salesforce productivity issues'],
    'Fictional Demo Record',
    TRUE,
    'Fictional Demonstration Account — all company attributes and scores are simulated.',
    '{"industryFit":76,"companyScale":62,"retailDistributionFootprint":54,"distributorComplexity":58,"geographicPresence":64,"skuComplexity":68,"fieldSalesforceRequirements":56,"digitalTransformationReadiness":74,"potentialValueOfAutomation":65}'::jsonb,
    '2026-11-25'
  )
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.buyer_personas (id, role_title, department, seniority, recommended_messaging)
VALUES
  ('persona-cso', 'Chief Sales Officer', 'Commercial / Field Sales', 'C-Suite', 'Turn every field visit and off-cycle retailer touchpoint into higher lines-per-bill without adding headcount.'),
  ('persona-cco', 'Chief Commercial Officer', 'Commercial Strategy & Revenue', 'C-Suite', 'Connect trade spend directly to verified secondary sell-out and outlet-level basket expansion.'),
  ('persona-vp-sales', 'VP Sales', 'Regional / National Sales Execution', 'VP / SVP', 'Give every territory manager and rep an automated daily game plan anchored in outlet-level opportunity.'),
  ('persona-head-dist', 'Head of Distribution', 'Channel & Distribution Operations', 'Director / VP', 'Eliminate secondary blind spots and turn distributor claim settlement into a competitive advantage.'),
  ('persona-trade-mktg', 'Head of Trade Marketing', 'Trade Marketing & Category Execution', 'Director / Head', 'Verify 100% of your retail visibility spend and link perfect-store execution directly to sell-out lift.'),
  ('persona-cio', 'CIO', 'Enterprise Information Technology', 'C-Suite', 'Replace brittle regional point tools with a unified, ERP-ready commercial execution layer.'),
  ('persona-cto', 'CTO', 'Engineering & AI Architecture', 'C-Suite', 'Ship domain-trained CPG computer vision and conversational sales AI in weeks without building brittle in-house pipelines.'),
  ('persona-digital-head', 'Head of Digital Transformation', 'Digital Commerce & Route-to-Market Innovation', 'VP / Head', 'Bridge the adoption gap by combining human field execution with zero-friction conversational and eB2B ordering.')
ON CONFLICT (id) DO NOTHING;
