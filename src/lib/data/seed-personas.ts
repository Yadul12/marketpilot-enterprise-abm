import type { BuyerPersona } from "../types";

/**
 * Eight canonical FMCG/CPG enterprise buyer personas.
 * Contains role-level intelligence ONLY — zero fabricated individual names or personal contact details.
 */
export const BUYER_PERSONAS: BuyerPersona[] = [
  {
    id: "persona-cso",
    role: "Chief Sales Officer",
    department: "Commercial / Field Sales",
    seniority: "C-Suite",
    businessPriorities: [
      "Expand direct retail outlet reach while holding cost-to-serve flat",
      "Increase productive calls per field representative and SKU lines per bill",
      "Accelerate new product introduction (NPI) numeric distribution",
    ],
    operationalChallenges: [
      "High variance between top-20% and median field sales representatives",
      "Stale secondary sales visibility delaying corrective territory interventions",
      "Heavy rep time spent on manual order entry and end-of-day reporting",
    ],
    purchaseTriggers: [
      "Flat same-store sales growth despite rising trade promotion spend",
      "Expansion into Tier-2/Tier-3 rural or semi-urban markets",
      "Post-merger salesforce harmonization across overlapping distributor networks",
    ],
    potentialObjections: [
      {
        objection: "Our field reps already use a legacy SFA app; adoption of a new tool will disrupt daily beats.",
        responseStrategy:
          "Position SFAI + AI Sales Coach as an intuitive mobile co-pilot layered cleanly over existing ERP workflows, piloted in a single region first.",
      },
      {
        objection: "We cannot risk losing personal distributor relationships to pure digital channels.",
        responseStrategy:
          "Emphasize that eB2B and SCAI route every retailer order directly through authorized distributors for fulfilment.",
      },
    ],
    relevantProductBenefits: [
      {
        solution: "SFAI",
        benefit: "Guided next-best-SKU recommendations and dynamic beat optimization at every store check-in.",
      },
      {
        solution: "SCAI",
        benefit: "Captures incremental off-cycle orders from long-tail outlets that reps visit infrequently.",
      },
      {
        solution: "AI Sales Coach",
        benefit: "Delivers daily pre-call briefings and personalized coaching nudges to lift median rep quota attainment.",
      },
    ],
    recommendedMessaging:
      "Turn every field visit and off-cycle retailer touchpoint into higher lines-per-bill without adding headcount.",
    suggestedDiscoveryQuestions: [
      "What percentage of your active retail universe is visited frequently enough to sustain new SKU launches?",
      "How many days after month-end do regional leaders get reliable outlet-level secondary sales visibility?",
      "Where is the widest performance gap between your top-quartile and median territory reps?",
    ],
  },
  {
    id: "persona-cco",
    role: "Chief Commercial Officer",
    department: "Commercial Strategy & Revenue",
    seniority: "C-Suite",
    businessPriorities: [
      "Protect net revenue realization and trade promotion ROI across general and modern trade",
      "Align primary sell-in with actual secondary sell-out across markets",
      "Drive assortment premiumization and cross-category basket penetration",
    ],
    operationalChallenges: [
      "Trade scheme leakage and delayed distributor claim audits",
      "Channel conflict between general trade wholesalers, modern trade, and emerging B2B apps",
      "Fragmented commercial analytics across geographies and product divisions",
    ],
    purchaseTriggers: [
      "Margin compression from promotional discounting without commensurate volume lift",
      "Board mandate for revenue growth management (RGM) digitization",
      "Launch of new higher-margin snack, beverage, or personal care lines",
    ],
    potentialObjections: [
      {
        objection: "Commercial transformation projects take 18+ months before showing measurable revenue lift.",
        responseStrategy:
          "Propose a 6–8 week commercial pilot focused on one high-density region with clear baseline metrics on fill rate and lines-per-invoice.",
      },
    ],
    relevantProductBenefits: [
      {
        solution: "AI Analyst",
        benefit: "Unified commercial intelligence connecting primary, secondary, and scheme ROI in natural language.",
      },
      {
        solution: "eB2B",
        benefit: "Targeted digital trade schemes personalized to outlet tier and historical elasticity.",
      },
      {
        solution: "DMS",
        benefit: "Closes primary-to-secondary visibility gaps to prevent channel stuffing and stock-outs.",
      },
    ],
    recommendedMessaging:
      "Connect trade spend directly to verified secondary sell-out and outlet-level basket expansion.",
    suggestedDiscoveryQuestions: [
      "How accurately can your commercial finance team tie trade scheme spend to incremental secondary volume?",
      "Which product categories suffer most from out-of-stocks between primary dispatch and retail shelf?",
      "How are you currently capturing demand from long-tail outlets that are uneconomical for weekly rep visits?",
    ],
  },
  {
    id: "persona-vp-sales",
    role: "VP Sales",
    department: "Regional / National Sales Execution",
    seniority: "VP / SVP",
    businessPriorities: [
      "Hit quarterly secondary sales, active outlet billing, and distribution width targets",
      "Improve area sales manager (ASM) coaching effectiveness",
      "Ensure compliant display and promotional execution in priority outlets",
    ],
    operationalChallenges: [
      "Manual morning/evening WhatsApp status reporting from ASMs and territory officers",
      "High frontline rep turnover creating ramp-up delays in key territories",
      "Lack of objective verification on display compliance and competitor shelf share",
    ],
    purchaseTriggers: [
      "Missed seasonal peak targets (festive/summer) due to distributor stock-outs",
      "New regional expansion or distributor onboarding wave",
      "Audit findings showing non-compliant merchandising despite paid visibility fees",
    ],
    potentialObjections: [
      {
        objection: "Our territory managers are already overloaded with dashboards they rarely open.",
        responseStrategy:
          "Highlight push-based conversational nudges in AI Sales Coach and instant mobile shelf capture via Image Recognition—zero extra spreadsheet work.",
      },
    ],
    relevantProductBenefits: [
      {
        solution: "SFAI",
        benefit: "Streamlines daily beat execution, outlet check-in, and order booking in low-connectivity zones.",
      },
      {
        solution: "AI Sales Coach",
        benefit: "Flags at-risk territories and guides new reps on store-specific cross-sell pitches.",
      },
      {
        solution: "Image Recognition",
        benefit: "Verifies store display compliance from a 2-second photo instead of subjective self-reporting.",
      },
    ],
    recommendedMessaging:
      "Give every territory manager and rep an automated daily game plan anchored in outlet-level opportunity.",
    suggestedDiscoveryQuestions: [
      "How long does it take a newly hired field rep to reach full territory productivity?",
      "How do ASMs currently verify whether paid retail visibility displays are actually executed on the ground?",
      "What percentage of your active outlets drop off billing in any given 60-day window?",
    ],
  },
  {
    id: "persona-head-dist",
    role: "Head of Distribution",
    department: "Channel & Distribution Operations",
    seniority: "Director / VP",
    businessPriorities: [
      "Maintain healthy distributor ROI, working capital turnover, and stock freshness",
      "Reduce stock-outs and over-stocking across stockist and sub-stockist tiers",
      "Accelerate trade claim validation and credit-note settlement",
    ],
    operationalChallenges: [
      "Distributors running heterogeneous or legacy billing software with delayed data sync",
      "Manual claim reconciliation causing distributor friction and delayed payouts",
      "Blind spots in sub-stockist and rural super-stockist secondary movement",
    ],
    purchaseTriggers: [
      "Rising distributor attrition or disputes over claim settlement timelines",
      "Shelf-life spoilage or expiry write-offs in dairy, bakery, or beverage channels",
      "Rapid SKU proliferation straining warehouse slotting and van-sales replenishment",
    ],
    potentialObjections: [
      {
        objection: "Smaller distributors resist adopting complex enterprise portals.",
        responseStrategy:
          "Demonstrate lightweight mobile/web DMS with automated invoice ingestion and instant claim status visibility.",
      },
    ],
    relevantProductBenefits: [
      {
        solution: "DMS",
        benefit: "Real-time distributor inventory, automated replenishment suggestions, and transparent claim workflows.",
      },
      {
        solution: "eB2B",
        benefit: "Routes digital retailer demand directly to distributor dispatch queues to boost stockist ROI.",
      },
      {
        solution: "AI Analyst",
        benefit: "Predicts distributor stock-out risk and ageing inventory before spoilage occurs.",
      },
    ],
    recommendedMessaging:
      "Eliminate secondary blind spots and turn distributor claim settlement into a competitive advantage.",
    suggestedDiscoveryQuestions: [
      "What proportion of your distributors submit clean, daily secondary sales and closing stock data?",
      "How many days does it currently take to audit and settle monthly distributor trade claims?",
      "Where do stock-outs vs. excess expiry write-offs hurt distributor profitability most?",
    ],
  },
  {
    id: "persona-trade-mktg",
    role: "Head of Trade Marketing",
    department: "Trade Marketing & Category Execution",
    seniority: "Director / Head",
    businessPriorities: [
      "Maximize share of shelf, eye-level placement, and promotional display compliance",
      "Design hyper-targeted trade schemes by outlet archetype rather than blanket discounts",
      "Measure ROI of modern trade, convenience, and general trade visibility investments",
    ],
    operationalChallenges: [
      "Unverified merchandising photos or manual Excel audits covering <10% of stores",
      "Slow feedback loop on competitor pricing and promotional launches",
      "One-size-fits-all trade schemes eroding margin in inelastic outlets",
    ],
    purchaseTriggers: [
      "Major seasonal campaign or brand relaunch requiring strict planogram execution",
      "Escalating modern trade listing and visibility fees",
      "Rollout of chilled coolers or dedicated brand end-caps",
    ],
    potentialObjections: [
      {
        objection: "Computer vision struggles in cluttered general trade / kirana stores.",
        responseStrategy:
          "Highlight specialized FMCG shelf models trained on high-density SKUs, multi-angle shots, and offline edge queuing.",
      },
    ],
    relevantProductBenefits: [
      {
        solution: "Image Recognition",
        benefit: "Automated SKU detection, share-of-shelf calculation, OOS alerts, and competitor price tracking.",
      },
      {
        solution: "AI Analyst",
        benefit: "Correlates visual execution scores directly with secondary sell-out lift by store cluster.",
      },
      {
        solution: "eB2B",
        benefit: "Delivers segmented promotional banners and bundle offers directly to target retailer cohorts.",
      },
    ],
    recommendedMessaging:
      "Verify 100% of your retail visibility spend and link perfect-store execution directly to sell-out lift.",
    suggestedDiscoveryQuestions: [
      "How do you currently audit whether contracted end-caps, coolers, or shelf facings remain compliant mid-month?",
      "Can your team quantify the exact sales uplift between compliant and non-compliant stores?",
      "How granularly can you segment trade schemes across different outlet archetypes today?",
    ],
  },
  {
    id: "persona-cio",
    role: "CIO",
    department: "Enterprise Information Technology",
    seniority: "C-Suite",
    businessPriorities: [
      "Consolidate fragmented regional SFA/DMS point tools onto a governed enterprise architecture",
      "Ensure clean bidirectional integration with core ERP (SAP S/4HANA, Oracle, Microsoft Dynamics)",
      "Enforce enterprise data security, role-based access, and auditability",
    ],
    operationalChallenges: [
      "Brittle middleware connecting legacy distributor systems with central ERP and BI",
      "High support burden maintaining multiple country-specific SFA/DMS vendors",
      "Data governance gaps between primary ERP invoices and unstructured field reports",
    ],
    purchaseTriggers: [
      "ERP modernization (e.g., SAP S/4HANA migration) exposing edge sales-system technical debt",
      "Vendor consolidation mandate to cut SaaS licensing and integration overhead",
      "Security or compliance audit requiring tighter access controls across distributor portals",
    ],
    potentialObjections: [
      {
        objection: "Integrating another commercial platform with SAP/ERP creates heavy internal IT backlog.",
        responseStrategy:
          "Present pre-built REST/EDI integration patterns, phased master-data sync, and zero-disruption coexistence.",
      },
    ],
    relevantProductBenefits: [
      {
        solution: "DMS",
        benefit: "Standardized master-data governance across thousands of external distributor nodes.",
      },
      {
        solution: "SFAI",
        benefit: "Single enterprise mobile architecture replacing fragmented country-level field apps.",
      },
      {
        solution: "AI Analyst",
        benefit: "Governed analytical layer with role-based data scoping—reducing ad-hoc IT BI ticket volume.",
      },
    ],
    recommendedMessaging:
      "Replace brittle regional point tools with a unified, ERP-ready commercial execution layer.",
    suggestedDiscoveryQuestions: [
      "How many distinct SFA, DMS, and reporting tools are currently active across your commercial markets?",
      "Where do ERP-to-distributor master data sync failures cause the most operational rework?",
      "What percentage of IT BI bandwidth is consumed by recurring ad-hoc requests from regional sales teams?",
    ],
  },
  {
    id: "persona-cto",
    role: "CTO",
    department: "Engineering & AI Architecture",
    seniority: "C-Suite",
    businessPriorities: [
      "Deploy production-grade AI capabilities (vision, conversational agents, forecasting) with measurable reliability",
      "Ensure offline resilience and low-latency mobile performance in emerging-market networks",
      "Maintain strict AI guardrails, observability, and API extensibility",
    ],
    operationalChallenges: [
      "In-house ML prototypes failing to scale across messy real-world retail shelf and distributor data",
      "Latency and offline sync conflicts in field mobile applications",
      "Lack of standardized event telemetry linking mobile execution to ML feedback loops",
    ],
    purchaseTriggers: [
      "Executive mandate to operationalize generative AI and computer vision in commercial workflows",
      "Decision to buy domain-trained CPG AI vs. spending 18 months building custom models from scratch",
    ],
    potentialObjections: [
      {
        objection: "We have an internal data science team exploring custom vision and LLM agents.",
        responseStrategy:
          "Compare time-to-value and ongoing model maintenance across thousands of changing CPG SKUs; highlight API extensibility into existing data lakes.",
      },
    ],
    relevantProductBenefits: [
      {
        solution: "Image Recognition",
        benefit: "Pre-trained CPG SKU vision pipeline engineered for cluttered lighting and offline capture.",
      },
      {
        solution: "SCAI",
        benefit: "Production conversational AI agent with deterministic catalog, pricing, and credit-limit guardrails.",
      },
      {
        solution: "AI Analyst",
        benefit: "Structured query translation over commercial schemas with auditable source citations.",
      },
    ],
    recommendedMessaging:
      "Ship domain-trained CPG computer vision and conversational sales AI in weeks without building brittle in-house pipelines.",
    suggestedDiscoveryQuestions: [
      "What has been the biggest bottleneck moving internal AI pilots into daily field or retailer workflows?",
      "How do your mobile apps currently handle offline conflict resolution and image upload compression in low-bandwidth zones?",
      "How are SKU master updates propagated to shelf-recognition or recommendation models today?",
    ],
  },
  {
    id: "persona-digital-head",
    role: "Head of Digital Transformation",
    department: "Digital Commerce & Route-to-Market Innovation",
    seniority: "VP / Head",
    businessPriorities: [
      "Transition fragmented offline trade channels toward hybrid digital + human-assisted commerce",
      "Drive measurable digital order penetration (eB2B / conversational commerce) among traditional retailers",
      "Prove tangible ROI from AI pilots within 90 days to secure enterprise scale-up",
    ],
    operationalChallenges: [
      "Low repeat usage on standalone retailer B2B apps after initial onboarding promotions expire",
      "Siloed digital pilots disconnected from field sales rep incentives and distributor workflows",
      "Difficulty demonstrating incremental lift vs. cannibalization of rep-booked orders",
    ],
    purchaseTriggers: [
      "Stalled retailer app adoption metrics (<15% monthly active transacting outlets)",
      "Competitor launch of WhatsApp/AI ordering bots in core general trade markets",
      "New C-suite mandate for AI-first route-to-market transformation",
    ],
    potentialObjections: [
      {
        objection: "Traditional kirana retailers uninstall B2B apps after welcome discounts end.",
        responseStrategy:
          "Show how SCAI meets retailers on familiar messaging channels with intelligent reorder nudges, while aligning field reps around hybrid digital-assisted quotas.",
      },
    ],
    relevantProductBenefits: [
      {
        solution: "eB2B",
        benefit: "Frictionless digital ordering integrated tightly with distributor fulfilment and rep credit.",
      },
      {
        solution: "SCAI",
        benefit: "Sustains habitual repeat ordering through proactive, multilingual conversational nudges.",
      },
      {
        solution: "Image Recognition",
        benefit: "Delivers visible, fast-ROI automation in modern and general trade audits.",
      },
    ],
    recommendedMessaging:
      "Bridge the adoption gap by combining human field execution with zero-friction conversational and eB2B ordering.",
    suggestedDiscoveryQuestions: [
      "What share of onboarded digital retailers continue placing repeat orders 90 days after launch?",
      "How are field sales reps incentivized when an outlet switches from rep-booked to digital self-ordering?",
      "Which single route-to-market bottleneck offers the fastest 90-day proof of AI ROI?",
    ],
  },
];
