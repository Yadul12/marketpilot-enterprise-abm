export type IndustryCategory =
  | "Packaged food"
  | "Beverages"
  | "Dairy"
  | "Personal care"
  | "Home care"
  | "Snacks and confectionery"
  | "Consumer staples";

export type ComplexityLevel = "Low" | "Medium" | "High" | "Very High";

export type SalesOpsMaturity = "Nascent" | "Developing" | "Established" | "Advanced";

export type VerificationStatus =
  | "Verified Public Profile"
  | "Partially Verified"
  | "Fictional Demo Record";

export type AccountTier = "Tier 1" | "Tier 2" | "Tier 3" | "Excluded";

export type CRMStage =
  | "Identified"
  | "Researching"
  | "Qualified"
  | "Contacted"
  | "Engaged"
  | "Discovery Scheduled"
  | "Demo Scheduled"
  | "Proposal"
  | "Negotiation"
  | "Won"
  | "Lost";

export type SolutionCode =
  | "SFAI"
  | "DMS"
  | "eB2B"
  | "Image Recognition"
  | "SCAI"
  | "AI Sales Coach"
  | "AI Analyst";

export type BuyerRole =
  | "Chief Sales Officer"
  | "Chief Commercial Officer"
  | "VP Sales"
  | "Head of Distribution"
  | "Head of Trade Marketing"
  | "CIO"
  | "CTO"
  | "Head of Digital Transformation";

export type ICPCriterionKey =
  | "industryFit"
  | "companyScale"
  | "retailDistributionFootprint"
  | "distributorComplexity"
  | "geographicPresence"
  | "skuComplexity"
  | "fieldSalesforceRequirements"
  | "digitalTransformationReadiness"
  | "potentialValueOfAutomation";

export type ICPWeights = Record<ICPCriterionKey, number>;

export type ICPCriterionInputs = Record<ICPCriterionKey, number>;

export interface SourceReference {
  label: string;
  url: string;
  verification: "public_url" | "unverified_hypothesis";
}

export interface Account {
  id: string;
  companyName: string;
  website: string;
  headquarters: string;
  country: string;
  region: string;
  industry: IndustryCategory;
  productCategories: string[];
  businessOverview: string;
  distributionModel: string;
  estimatedRetailFootprint: string;
  distributionComplexity: ComplexityLevel;
  salesOperationsMaturity: SalesOpsMaturity;
  potentialBusinessChallenges: string[];
  sourceUrls: SourceReference[];
  researchVerificationStatus: VerificationStatus;
  isSimulatedRecord: boolean;
  simulatedMetricsNote: string;
  lastUpdatedDate: string;
  /** Simulated 0–100 attribute inputs used by the explainable ICP scoring engine */
  icpInputs: ICPCriterionInputs;
  /** Optional saved AI research attached to this account */
  savedResearch?: AccountResearchResult;
}

export interface CriterionBreakdown {
  key: ICPCriterionKey;
  label: string;
  rawInputScore: number;
  rawWeight: number;
  normalizedWeightPct: number;
  contributionPoints: number;
  explanation: string;
}

export interface AccountScoreResult {
  accountId: string;
  companyName: string;
  totalScore: number;
  tier: AccountTier;
  isExcluded: boolean;
  exclusionReason?: string;
  breakdown: CriterionBreakdown[];
  topContributors: CriterionBreakdown[];
  whyApproach: string;
  recommendedSolutions: SolutionFitRecommendation[];
}

export interface ICPTemplate {
  id: string;
  name: string;
  description: string;
  weights: ICPWeights;
  tier1Threshold: number;
  tier2Threshold: number;
  createdAt: string;
  isDefault?: boolean;
}

export interface SavedScoringView {
  id: string;
  name: string;
  tierFilter: AccountTier | "All";
  industryFilter: IndustryCategory | "All";
  countryFilter: string;
  maturityFilter: SalesOpsMaturity | "All";
  minScore: number;
  createdAt: string;
}

export interface BuyerPersona {
  id: string;
  role: BuyerRole;
  department: string;
  seniority: string;
  businessPriorities: string[];
  operationalChallenges: string[];
  purchaseTriggers: string[];
  potentialObjections: { objection: string; responseStrategy: string }[];
  relevantProductBenefits: { solution: SolutionCode; benefit: string }[];
  recommendedMessaging: string;
  suggestedDiscoveryQuestions: string[];
}

export interface ProductCapability {
  code: SolutionCode;
  name: string;
  fullName: string;
  painPointTrigger: string;
  description: string;
  keyCapabilities: string[];
  primaryPersonas: BuyerRole[];
  typicalImpactNote: string;
}

export interface SolutionFitRecommendation {
  code: SolutionCode;
  name: string;
  painPointMatched: string;
  relevanceScore: number;
  explanation: string;
  targetPersonas: BuyerRole[];
}

export interface AccountResearchResult {
  companyName: string;
  website: string;
  country: string;
  industry: IndustryCategory;
  generatedAt: string;
  mode: "llm_api" | "deterministic_fallback";
  isAiHypothesis: true;
  exclusionCheck: {
    isExcluded: boolean;
    matchedReference?: string;
    note?: string;
  };
  businessOverview: string;
  productPortfolio: string[];
  distributionStrategy: string;
  potentialOperationalChallenges: string[];
  likelyTechnologyRequirements: string[];
  relevantBuyerPersonas: {
    role: BuyerRole;
    rationale: string;
  }[];
  potentialSalescodeSolutionFit: {
    solution: SolutionCode;
    fitRationale: string;
    priority: "Primary" | "Secondary";
  }[];
  suggestedBusinessProposition: string;
  sourceUrls: SourceReference[];
}

export type OutreachChannel = "Email" | "LinkedIn";

export type OutreachStatus = "Draft Ready" | "Reviewed" | "Scheduled (Manual)" | "Logged";

export interface OutreachDraft {
  id: string;
  campaignId: string;
  accountId: string;
  accountName: string;
  personaRole: BuyerRole;
  channel: OutreachChannel;
  touchNumber: number;
  subject: string;
  body: string;
  scheduledFollowUpDate: string;
  status: OutreachStatus;
  /** Enforced invariant: no automated outbound sending */
  autoSendDisabled: true;
  updatedAt: string;
}

export interface ABMCampaign {
  id: string;
  name: string;
  segmentName: string;
  objective: string;
  targetAccountIds: string[];
  targetPersonas: BuyerRole[];
  recommendedSolutions: SolutionCode[];
  touchCadenceDays: number[];
  status: "Active" | "Draft" | "Paused" | "Completed";
  engagementCount: number;
  createdAt: string;
}

export interface CRMOpportunity {
  id: string;
  accountId: string;
  accountName: string;
  stage: CRMStage;
  owner: string;
  pipelineValueUsd: number;
  probabilityPct: number;
  nextFollowUpDate: string;
  notes: string;
  lostReason?: string;
  updatedAt: string;
  createdAt: string;
}

export interface ActivityItem {
  id: string;
  accountId: string;
  accountName: string;
  type: "Research" | "Scoring" | "ABM Draft" | "CRM Stage" | "Discovery Note" | "Import";
  actor: string;
  summary: string;
  timestamp: string;
}

export interface MarketSizingConfig {
  geography: string;
  relevantCompanyCount: number;
  estimatedAnnualContractValueUsd: number;
  serviceableMarketPct: number;
  targetPenetrationPct: number;
  assumptionsNote: string;
}
