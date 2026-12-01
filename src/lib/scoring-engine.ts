import { checkExcludedCustomer } from "./exclusions";
import { mapAccountToSolutions } from "./product-mapping";
import type {
  Account,
  AccountScoreResult,
  AccountTier,
  ComplexityLevel,
  CriterionBreakdown,
  ICPCriterionInputs,
  ICPCriterionKey,
  ICPTemplate,
  ICPWeights,
  IndustryCategory,
  MarketSizingConfig,
  SalesOpsMaturity,
} from "./types";

export const ICP_CRITERIA_META: {
  key: ICPCriterionKey;
  label: string;
  description: string;
}[] = [
  {
    key: "industryFit",
    label: "Industry Fit",
    description: "Alignment with high-velocity FMCG/CPG categories reliant on repeat trade replenishment.",
  },
  {
    key: "companyScale",
    label: "Company Scale",
    description: "Enterprise revenue capacity and multi-region commercial budget readiness.",
  },
  {
    key: "retailDistributionFootprint",
    label: "Retail Distribution Footprint",
    description: "Breadth of general trade, kirana, convenience, and modern trade retail outlets.",
  },
  {
    key: "distributorComplexity",
    label: "Distributor Complexity",
    description: "Multi-tier stockist/sub-stockist hierarchy, scheme reconciliation, and secondary visibility need.",
  },
  {
    key: "geographicPresence",
    label: "Geographic Presence",
    description: "Multi-state or multi-country territory spread requiring standardized execution.",
  },
  {
    key: "skuComplexity",
    label: "SKU Complexity",
    description: "Assortment depth, pack-price variants, and seasonal promotion cadence.",
  },
  {
    key: "fieldSalesforceRequirements",
    label: "Field Salesforce Requirements",
    description: "Field rep intensity, beat planning complexity, and daily outlet call targets.",
  },
  {
    key: "digitalTransformationReadiness",
    label: "Digital Transformation Readiness",
    description: "ERP backbone maturity, mobile adoption, and executive sponsorship for AI/automation.",
  },
  {
    key: "potentialValueOfAutomation",
    label: "Potential Value of Automation",
    description: "Estimated commercial uplift from AI-guided ordering, shelf recognition, and analytics.",
  },
];

export const DEFAULT_ICP_WEIGHTS: ICPWeights = {
  industryFit: 12,
  companyScale: 10,
  retailDistributionFootprint: 15,
  distributorComplexity: 14,
  geographicPresence: 9,
  skuComplexity: 10,
  fieldSalesforceRequirements: 13,
  digitalTransformationReadiness: 8,
  potentialValueOfAutomation: 9,
};

function clampScore(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, value));
}

/**
 * Normalizes arbitrary non-negative criterion weights to percentages summing to 100%.
 * If all weights are 0, falls back to equal distribution across all 9 criteria.
 */
export function normalizeWeights(weights: ICPWeights): Record<ICPCriterionKey, number> {
  const keys = ICP_CRITERIA_META.map((c) => c.key);
  const sanitized = keys.map((k) => Math.max(0, Number(weights[k]) || 0));
  const total = sanitized.reduce((sum, w) => sum + w, 0);

  const normalized = {} as Record<ICPCriterionKey, number>;
  if (total <= 0) {
    const equalWeight = 100 / keys.length;
    for (const k of keys) normalized[k] = equalWeight;
    return normalized;
  }

  keys.forEach((k, idx) => {
    normalized[k] = (sanitized[idx] / total) * 100;
  });
  return normalized;
}

export function classifyAccountTier(
  score: number,
  tier1Threshold = 75,
  tier2Threshold = 55
): AccountTier {
  if (score >= tier1Threshold) return "Tier 1";
  if (score >= tier2Threshold) return "Tier 2";
  return "Tier 3";
}

/**
 * Computes an explainable 0-100 score for a single account against an ICP template.
 */
export function scoreAccount(
  account: Account,
  template: ICPTemplate
): AccountScoreResult {
  const exclusion = checkExcludedCustomer(account.companyName, account.website);
  const normalizedWeights = normalizeWeights(template.weights);
  const recommendedSolutions = mapAccountToSolutions(account);

  const breakdown: CriterionBreakdown[] = ICP_CRITERIA_META.map((meta) => {
    const rawInput = clampScore(account.icpInputs[meta.key] ?? 0);
    const rawWeight = Math.max(0, Number(template.weights[meta.key]) || 0);
    const normalizedWeightPct = normalizedWeights[meta.key];
    const contributionPoints = (rawInput * normalizedWeightPct) / 100;

    return {
      key: meta.key,
      label: meta.label,
      rawInputScore: Math.round(rawInput),
      rawWeight,
      normalizedWeightPct: Number(normalizedWeightPct.toFixed(1)),
      contributionPoints: Number(contributionPoints.toFixed(2)),
      explanation: `${meta.label} input (${Math.round(rawInput)}/100) × ${normalizedWeightPct.toFixed(1)}% weight = ${contributionPoints.toFixed(1)} pts`,
    };
  });

  const rawSum = breakdown.reduce((sum, item) => sum + item.contributionPoints, 0);
  const totalScore = Math.round(clampScore(rawSum) * 10) / 10;

  const sortedContributors = [...breakdown].sort(
    (a, b) => b.contributionPoints - a.contributionPoints
  );
  const topContributors = sortedContributors.slice(0, 3);

  if (exclusion.isExcluded) {
    return {
      accountId: account.id,
      companyName: account.companyName,
      totalScore: 0,
      tier: "Excluded",
      isExcluded: true,
      exclusionReason: exclusion.reason,
      breakdown,
      topContributors,
      whyApproach:
        exclusion.reason ??
        "Excluded: Existing Salescode.ai reference customer cannot be recommended.",
      recommendedSolutions,
    };
  }

  const tier = classifyAccountTier(
    totalScore,
    template.tier1Threshold,
    template.tier2Threshold
  );

  const topDriversText = topContributors
    .map((c) => `${c.label} (+${c.contributionPoints.toFixed(1)} pts)`)
    .join(", ");
  const leadSolution = recommendedSolutions[0];

  const whyApproach =
    tier === "Tier 1"
      ? `High-priority ${account.industry.toLowerCase()} target in ${account.country} (${totalScore}/100). Primary value drivers: ${topDriversText}. Lead pitch with ${leadSolution.name} to address ${leadSolution.painPointMatched.toLowerCase()}.`
      : tier === "Tier 2"
      ? `Qualified expansion prospect in ${account.country} (${totalScore}/100) with ${account.distributionComplexity.toLowerCase()} channel complexity. Driven by ${topDriversText}. Best entry wedge: ${leadSolution.name}.`
      : `Nurture-tier account (${totalScore}/100) in ${account.country}. Strongest signals are ${topDriversText}; monitor for digital transformation triggers around ${leadSolution.name}.`;

  return {
    accountId: account.id,
    companyName: account.companyName,
    totalScore,
    tier,
    isExcluded: false,
    breakdown,
    topContributors,
    whyApproach,
    recommendedSolutions,
  };
}

export function scoreAllAccounts(
  accounts: Account[],
  template: ICPTemplate
): AccountScoreResult[] {
  return accounts
    .map((account) => scoreAccount(account, template))
    .sort((a, b) => {
      if (a.isExcluded !== b.isExcluded) return a.isExcluded ? 1 : -1;
      return b.totalScore - a.totalScore;
    });
}

export interface MarketSizingResult {
  tamUsd: number;
  samUsd: number;
  somUsd: number;
  serviceableCompanyCount: number;
  targetWinCount: number;
  formulas: {
    tamFormula: string;
    samFormula: string;
    somFormula: string;
  };
}

export function calculateMarketSizing(config: MarketSizingConfig): MarketSizingResult {
  const companies = Math.max(0, config.relevantCompanyCount);
  const acv = Math.max(0, config.estimatedAnnualContractValueUsd);
  const samPct = Math.max(0, Math.min(100, config.serviceableMarketPct));
  const somPct = Math.max(0, Math.min(100, config.targetPenetrationPct));

  const tamUsd = companies * acv;
  const samUsd = tamUsd * (samPct / 100);
  const somUsd = samUsd * (somPct / 100);
  const serviceableCompanyCount = Math.round(companies * (samPct / 100));
  const targetWinCount = Math.round(serviceableCompanyCount * (somPct / 100));

  return {
    tamUsd,
    samUsd,
    somUsd,
    serviceableCompanyCount,
    targetWinCount,
    formulas: {
      tamFormula: `TAM = ${companies.toLocaleString("en-US")} relevant enterprises × $${acv.toLocaleString("en-US")} ACV = $${Math.round(tamUsd).toLocaleString("en-US")}`,
      samFormula: `SAM = TAM ($${Math.round(tamUsd).toLocaleString("en-US")}) × ${samPct}% serviceable share = $${Math.round(samUsd).toLocaleString("en-US")}`,
      somFormula: `SOM = SAM ($${Math.round(samUsd).toLocaleString("en-US")}) × ${somPct}% target penetration = $${Math.round(somUsd).toLocaleString("en-US")} (~${targetWinCount} accounts)`,
    },
  };
}

function escapeCsvCell(value: string): string {
  const safe = value.replace(/\r?\n/g, " ");
  if (safe.includes(",") || safe.includes('"')) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function accountsToCsv(accounts: Account[]): string {
  const headers = [
    "companyName",
    "website",
    "headquarters",
    "country",
    "region",
    "industry",
    "productCategories",
    "businessOverview",
    "distributionModel",
    "estimatedRetailFootprint",
    "distributionComplexity",
    "salesOperationsMaturity",
    "potentialBusinessChallenges",
    "sourceUrl",
    "researchVerificationStatus",
    "isSimulatedRecord",
    "lastUpdatedDate",
  ];

  const rows = accounts.map((a) =>
    [
      a.companyName,
      a.website,
      a.headquarters,
      a.country,
      a.region,
      a.industry,
      a.productCategories.join("; "),
      a.businessOverview,
      a.distributionModel,
      a.estimatedRetailFootprint,
      a.distributionComplexity,
      a.salesOperationsMaturity,
      a.potentialBusinessChallenges.join("; "),
      a.sourceUrls[0]?.url ?? "",
      a.researchVerificationStatus,
      String(a.isSimulatedRecord),
      a.lastUpdatedDate,
    ]
      .map(escapeCsvCell)
      .join(",")
  );

  return [headers.join(","), ...rows].join("\n");
}

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

const VALID_INDUSTRIES: IndustryCategory[] = [
  "Packaged food",
  "Beverages",
  "Dairy",
  "Personal care",
  "Home care",
  "Snacks and confectionery",
  "Consumer staples",
];

function normalizeIndustry(raw: string): IndustryCategory {
  const match = VALID_INDUSTRIES.find(
    (ind) => ind.toLowerCase() === raw.trim().toLowerCase()
  );
  return match ?? "Consumer staples";
}

function normalizeComplexity(raw: string): ComplexityLevel {
  const lower = raw.trim().toLowerCase();
  if (lower === "very high") return "Very High";
  if (lower === "high") return "High";
  if (lower === "low") return "Low";
  return "Medium";
}

function normalizeMaturity(raw: string): SalesOpsMaturity {
  const lower = raw.trim().toLowerCase();
  if (lower === "advanced") return "Advanced";
  if (lower === "established") return "Established";
  if (lower === "nascent") return "Nascent";
  return "Developing";
}

function buildDefaultInputsFromComplexity(
  complexity: ComplexityLevel,
  maturity: SalesOpsMaturity
): ICPCriterionInputs {
  const compScore =
    complexity === "Very High" ? 90 : complexity === "High" ? 80 : complexity === "Medium" ? 65 : 48;
  const readinessScore =
    maturity === "Advanced" ? 85 : maturity === "Established" ? 72 : maturity === "Developing" ? 58 : 42;
  return {
    industryFit: 82,
    companyScale: compScore - 4,
    retailDistributionFootprint: compScore,
    distributorComplexity: compScore,
    geographicPresence: 72,
    skuComplexity: 74,
    fieldSalesforceRequirements: compScore - 2,
    digitalTransformationReadiness: readinessScore,
    potentialValueOfAutomation: Math.min(95, Math.round((compScore + readinessScore) / 2) + 8),
  };
}

export interface CsvImportReport {
  importedAccounts: Account[];
  excludedRows: { companyName: string; reason: string }[];
  errors: string[];
}

export function parseAccountsCsv(csvText: string): CsvImportReport {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length < 2) {
    return {
      importedAccounts: [],
      excludedRows: [],
      errors: ["CSV must contain a header row and at least one data row."],
    };
  }

  const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
  const colIndex = (name: string) => headers.indexOf(name.toLowerCase());

  const nameIdx = colIndex("companyname");
  if (nameIdx < 0) {
    return {
      importedAccounts: [],
      excludedRows: [],
      errors: ['Missing required "companyName" column in CSV header.'],
    };
  }

  const importedAccounts: Account[] = [];
  const excludedRows: { companyName: string; reason: string }[] = [];
  const errors: string[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i]);
    const get = (col: string, fallback = "") => {
      const idx = colIndex(col);
      return idx >= 0 && idx < cells.length ? cells[idx] : fallback;
    };

    const companyName = get("companyName");
    const website = get("website", "https://example.com");
    if (!companyName) {
      errors.push(`Row ${i + 1}: Skipped empty companyName.`);
      continue;
    }

    const exclusion = checkExcludedCustomer(companyName, website);
    if (exclusion.isExcluded) {
      excludedRows.push({
        companyName,
        reason: exclusion.reason ?? "Matched excluded customer reference.",
      });
      continue;
    }

    const complexity = normalizeComplexity(get("distributionComplexity", "High"));
    const maturity = normalizeMaturity(get("salesOperationsMaturity", "Developing"));
    const isSimulated = get("isSimulatedRecord", "true").toLowerCase() !== "false";
    const sourceUrl = get("sourceUrl");

    importedAccounts.push({
      id: `imp-${Date.now()}-${i}`,
      companyName,
      website: website.startsWith("http") ? website : `https://${website}`,
      headquarters: get("headquarters", "Not specified"),
      country: get("country", "India"),
      region: get("region", "APAC"),
      industry: normalizeIndustry(get("industry", "Consumer staples")),
      productCategories: get("productCategories", "Packaged Consumer Goods")
        .split(";")
        .map((s) => s.trim())
        .filter(Boolean),
      businessOverview: get(
        "businessOverview",
        "User-imported FMCG/CPG prospect record pending secondary research validation."
      ),
      distributionModel: get("distributionModel", "Multi-tier Distributor & General Trade"),
      estimatedRetailFootprint: get("estimatedRetailFootprint", "Not sourced (User CSV import)"),
      distributionComplexity: complexity,
      salesOperationsMaturity: maturity,
      potentialBusinessChallenges: get(
        "potentialBusinessChallenges",
        "Distributor management complexity; Salesforce productivity issues"
      )
        .split(";")
        .map((s) => s.trim())
        .filter(Boolean),
      sourceUrls: sourceUrl
        ? [{ label: "User Provided Source", url: sourceUrl, verification: "public_url" }]
        : [],
      researchVerificationStatus: isSimulated ? "Fictional Demo Record" : "Partially Verified",
      isSimulatedRecord: isSimulated,
      simulatedMetricsNote: "Scoring inputs derived from user-uploaded dataset; verify before outreach.",
      lastUpdatedDate: new Date().toISOString().slice(0, 10),
      icpInputs: buildDefaultInputsFromComplexity(complexity, maturity),
    });
  }

  return { importedAccounts, excludedRows, errors };
}
