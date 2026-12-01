import type {
  Account,
  BuyerRole,
  ProductCapability,
  SolutionCode,
  SolutionFitRecommendation,
} from "./types";

/**
 * Complete catalog of the 7 CPG/FMCG enterprise solution pillars inspired by
 * the Salescode.ai capability model.
 */
export const PRODUCT_CAPABILITIES: ProductCapability[] = [
  {
    code: "SFAI",
    name: "SFAI",
    fullName: "Sales Force Automation (SFAI)",
    painPointTrigger: "Salesforce productivity issues",
    description:
      "AI-assisted field sales execution, beat planning, automated order capture, and route optimization for general and modern trade reps.",
    keyCapabilities: [
      "Dynamic beat & route optimization across dense retail territories",
      "Guided next-best-SKU recommendations at outlet check-in",
      "Offline-capable mobile order capture with real-time scheme application",
      "Rep attendance, outlet coverage, and strike-rate telemetry",
    ],
    primaryPersonas: ["Chief Sales Officer", "VP Sales", "Chief Commercial Officer"],
    typicalImpactNote: "Target workflow: reduce non-selling admin time and raise productive outlet calls.",
  },
  {
    code: "DMS",
    name: "DMS",
    fullName: "Distributor Management System (DMS)",
    painPointTrigger: "Distributor management complexity",
    description:
      "End-to-end secondary sales visibility, distributor inventory control, automated claim settlement, and sub-stockist replenishment.",
    keyCapabilities: [
      "Real-time secondary sales & stock-in-trade tracking across distributor tiers",
      "Automated trade scheme, rebate, and damage-claim reconciliation",
      "ERP-agnostic distributor portal with automated purchase order suggestions",
      "Fill-rate, stock-out, and ageing inventory alerts by region",
    ],
    primaryPersonas: ["Head of Distribution", "Chief Commercial Officer", "CIO"],
    typicalImpactNote: "Target workflow: eliminate secondary visibility blind spots and accelerate claim cycles.",
  },
  {
    code: "eB2B",
    name: "eB2B",
    fullName: "Retailer eB2B Ordering Platform",
    painPointTrigger: "Retailer digital ordering",
    description:
      "Self-service B2B ordering app and WhatsApp/web commerce layer connecting kirana/mom-and-pop retailers directly to distributors.",
    keyCapabilities: [
      "24/7 digital catalog with personalized outlet pricing and trade schemes",
      "One-tap repeat ordering and low-friction WhatsApp/mobile storefront",
      "Direct distributor fulfilment routing without bypassing channel partners",
      "Digital loyalty points, invoice visibility, and credit-limit nudges",
    ],
    primaryPersonas: ["Chief Commercial Officer", "Head of Distribution", "Head of Digital Transformation"],
    typicalImpactNote: "Target workflow: capture incremental off-cycle orders from long-tail outlets.",
  },
  {
    code: "Image Recognition",
    name: "Image Recognition",
    fullName: "Retail Image Recognition",
    painPointTrigger: "Retail execution gaps",
    description:
      "Computer-vision shelf auditing that verifies share-of-shelf, planogram compliance, pricing tags, and cooler/POSM visibility in seconds.",
    keyCapabilities: [
      "Instant SKU-level share-of-shelf and facings detection from store photos",
      "Automated planogram compliance and out-of-stock (OOS) flagging",
      "Competitor facing & promotional display auditing across modern/general trade",
      "Closed-loop merchandising alerts for field supervisors",
    ],
    primaryPersonas: ["Head of Trade Marketing", "VP Sales", "Head of Digital Transformation"],
    typicalImpactNote: "Target workflow: replace manual shelf audits with instant computer-vision verification.",
  },
  {
    code: "SCAI",
    name: "SCAI",
    fullName: "AI Sales Agent (SCAI)",
    painPointTrigger: "Retailer engagement and missed sales opportunities",
    description:
      "Autonomous conversational AI sales agent that engages retailers via messaging channels to recover missed orders and cross-sell high-margin SKUs.",
    keyCapabilities: [
      "Proactive conversational nudges before predicted outlet stock-out windows",
      "Automated basket-building and cross-sell/upsell prompts on under-penetrated SKUs",
      "Multilingual voice & text order intake synced directly into DMS/SFA",
      "Reactivation workflows for dormant or churn-risk retail outlets",
    ],
    primaryPersonas: ["Chief Sales Officer", "Head of Digital Transformation", "CTO"],
    typicalImpactNote: "Target workflow: scale hyper-personalized outreach to underserved long-tail retailers.",
  },
  {
    code: "AI Sales Coach",
    name: "AI Sales Coach",
    fullName: "AI Sales Coach",
    painPointTrigger: "Sales representative development",
    description:
      "Personalized daily coaching co-pilot for field reps and area sales managers with micro-nudges, skill diagnostics, and call prep.",
    keyCapabilities: [
      "Pre-visit outlet briefing summarizing historical basket and missed SKUs",
      "Automated rep performance diagnostics vs. peer territory benchmarks",
      "Micro-learning nudges for objection handling and new product launches",
      "ASM/RSM coaching scorecards highlighting high-leverage rep interventions",
    ],
    primaryPersonas: ["VP Sales", "Chief Sales Officer", "Head of Trade Marketing"],
    typicalImpactNote: "Target workflow: close productivity variance between top-quartile and median reps.",
  },
  {
    code: "AI Analyst",
    name: "AI Analyst",
    fullName: "AI Sales & Trade Analyst",
    painPointTrigger: "Sales analytics gaps",
    description:
      "Natural-language commercial analytics engine unifying primary, secondary, scheme ROI, and outlet telemetry into executive decisions.",
    keyCapabilities: [
      "Conversational Q&A over primary/secondary sales, SKU velocity, and distributor health",
      "Automated anomaly detection for territory drops, scheme leakage, or OOS spikes",
      "Trade promotion ROI attribution and white-space outlet expansion modeling",
      "Executive-ready daily commercial briefs without manual BI ticket queues",
    ],
    primaryPersonas: ["Chief Commercial Officer", "CIO", "CTO", "Head of Trade Marketing"],
    typicalImpactNote: "Target workflow: compress commercial reporting lag from weeks to real-time queries.",
  },
];

interface MappingRule {
  code: SolutionCode;
  keywords: string[];
  minComplexityScore?: number;
  buildExplanation: (account: Account, matchedSignals: string[]) => string;
}

const MAPPING_RULES: MappingRule[] = [
  {
    code: "SFAI",
    keywords: [
      "salesforce",
      "field",
      "rep",
      "productivity",
      "route",
      "beat",
      "coverage",
      "order capture",
      "manual",
      "strike rate",
    ],
    buildExplanation: (account, signals) =>
      `${account.companyName} exhibits high field execution demand (Salesforce Input ${account.icpInputs.fieldSalesforceRequirements}/100) across its ${account.distributionModel.toLowerCase()}. ${signals.length > 0 ? `Observed challenge signals (${signals.join("; ")}) point directly to` : "Its outlet footprint points to"} SFAI for route optimization, guided SKU selling, and higher productive calls per rep.`,
  },
  {
    code: "DMS",
    keywords: [
      "distributor",
      "stockist",
      "secondary",
      "inventory",
      "claim",
      "scheme",
      "replenishment",
      "channel",
      "cold chain",
    ],
    buildExplanation: (account, signals) =>
      `With ${account.distributionComplexity} distribution complexity (Distributor Complexity Input ${account.icpInputs.distributorComplexity}/100), ${account.companyName} requires unified secondary sales and distributor stock visibility. ${signals.length > 0 ? `Detected triggers (${signals.join("; ")}) make` : "Multi-tier stockist reconciliation makes"} DMS foundational for claim accuracy and stock-out prevention.`,
  },
  {
    code: "eB2B",
    keywords: [
      "digital ordering",
      "retailer",
      "kirana",
      "eb2b",
      "b2b",
      "self-service",
      "long-tail",
      "off-cycle",
      "fragmented",
    ],
    buildExplanation: (account, signals) =>
      `${account.companyName}'s ${account.estimatedRetailFootprint} footprint creates high cost-to-serve on smaller outlets. ${signals.length > 0 ? `Signals (${signals.join("; ")}) indicate` : "Long-tail outlet density indicates"} eB2B can capture off-cycle digital orders directly from retailers while routing fulfilment through existing distributors.`,
  },
  {
    code: "Image Recognition",
    keywords: [
      "shelf",
      "execution",
      "visibility",
      "planogram",
      "merchandising",
      "oos",
      "display",
      "modern trade",
      "cooler",
    ],
    buildExplanation: (account, signals) =>
      `Operating across ${account.productCategories.slice(0, 3).join(", ")} (SKU Complexity ${account.icpInputs.skuComplexity}/100), ${account.companyName} faces shelf visibility and planogram compliance risk. ${signals.length > 0 ? `Challenge cues (${signals.join("; ")}) highlight` : "Multi-SKU assortment breadth highlights"} Retail Image Recognition to automate shelf-share and OOS audits.`,
  },
  {
    code: "SCAI",
    keywords: [
      "engagement",
      "missed sales",
      "dormant",
      "cross-sell",
      "upsell",
      "churn",
      "whatsapp",
      "assortment",
      "outlet",
    ],
    buildExplanation: (account, signals) =>
      `To monetize underserved outlets between scheduled rep visits, ${account.companyName} can deploy SCAI (AI Sales Agent). ${signals.length > 0 ? `Identified friction (${signals.join("; ")}) aligns with` : "High outlet breadth aligns with"} autonomous conversational reordering and basket-expansion nudges.`,
  },
  {
    code: "AI Sales Coach",
    keywords: [
      "rep development",
      "coaching",
      "training",
      "onboarding",
      "attrition",
      "skill",
      "variance",
      "manager",
      "salesperson",
    ],
    buildExplanation: (account, signals) =>
      `With ${account.salesOperationsMaturity} sales operations maturity, ${account.companyName} has an opportunity to standardize frontline capability. ${signals.length > 0 ? `Signals (${signals.join("; ")}) support` : "Field scale supports"} AI Sales Coach to deliver pre-call briefs and close performance gaps across territories.`,
  },
  {
    code: "AI Analyst",
    keywords: [
      "analytics",
      "forecast",
      "visibility",
      "reporting",
      "roi",
      "data",
      "silo",
      "bi",
      "leakage",
      "insight",
    ],
    buildExplanation: (account, signals) =>
      `High SKU and regional dispersion (Digital Readiness ${account.icpInputs.digitalTransformationReadiness}/100) makes manual BI reporting slow for ${account.companyName}. ${signals.length > 0 ? `Challenge markers (${signals.join("; ")}) align with` : "Commercial complexity aligns with"} AI Analyst for instant natural-language diagnostics on secondary velocity and scheme ROI.`,
  },
];

/**
 * Maps an account's profile, complexity, and stated challenges to ranked
 * Salescode-inspired product capabilities with explicit explanations.
 */
export function mapAccountToSolutions(account: Account): SolutionFitRecommendation[] {
  const challengeCorpus = account.potentialBusinessChallenges.join(" | ").toLowerCase();
  const modelCorpus = account.distributionModel.toLowerCase();

  const recommendations: SolutionFitRecommendation[] = PRODUCT_CAPABILITIES.map((cap) => {
    const rule = MAPPING_RULES.find((r) => r.code === cap.code)!;

    // Match explicit challenge strings for transparent explanation
    const matchedChallenges = account.potentialBusinessChallenges.filter((challenge) => {
      const lower = challenge.toLowerCase();
      return rule.keywords.some((kw) => lower.includes(kw));
    });

    const keywordHits = rule.keywords.filter(
      (kw) => challengeCorpus.includes(kw) || modelCorpus.includes(kw)
    ).length;

    // Deterministic structural affinity from account ICP inputs
    let structuralScore = 45;
    if (cap.code === "SFAI") {
      structuralScore = Math.round(
        account.icpInputs.fieldSalesforceRequirements * 0.65 +
          account.icpInputs.retailDistributionFootprint * 0.35
      );
    } else if (cap.code === "DMS") {
      structuralScore = Math.round(
        account.icpInputs.distributorComplexity * 0.7 +
          account.icpInputs.geographicPresence * 0.3
      );
    } else if (cap.code === "eB2B") {
      structuralScore = Math.round(
        account.icpInputs.retailDistributionFootprint * 0.55 +
          account.icpInputs.digitalTransformationReadiness * 0.45
      );
    } else if (cap.code === "Image Recognition") {
      structuralScore = Math.round(
        account.icpInputs.skuComplexity * 0.55 +
          account.icpInputs.potentialValueOfAutomation * 0.45
      );
    } else if (cap.code === "SCAI") {
      structuralScore = Math.round(
        account.icpInputs.potentialValueOfAutomation * 0.55 +
          account.icpInputs.retailDistributionFootprint * 0.45
      );
    } else if (cap.code === "AI Sales Coach") {
      structuralScore = Math.round(
        account.icpInputs.fieldSalesforceRequirements * 0.55 +
          account.icpInputs.digitalTransformationReadiness * 0.45
      );
    } else if (cap.code === "AI Analyst") {
      structuralScore = Math.round(
        account.icpInputs.digitalTransformationReadiness * 0.5 +
          account.icpInputs.skuComplexity * 0.25 +
          account.icpInputs.distributorComplexity * 0.25
      );
    }

    const keywordBonus = Math.min(24, matchedChallenges.length * 10 + keywordHits * 4);
    const relevanceScore = Math.min(99, Math.max(30, Math.round(structuralScore * 0.78 + keywordBonus)));

    return {
      code: cap.code,
      name: cap.fullName,
      painPointMatched: cap.painPointTrigger,
      relevanceScore,
      explanation: rule.buildExplanation(account, matchedChallenges.slice(0, 2)),
      targetPersonas: cap.primaryPersonas as BuyerRole[],
    };
  });

  return recommendations.sort((a, b) => b.relevanceScore - a.relevanceScore);
}
