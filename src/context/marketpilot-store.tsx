"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { SEED_ACCOUNTS } from "@/lib/data/seed-accounts";
import {
  DEFAULT_MARKET_SIZING,
  SEED_ABM_CAMPAIGNS,
  SEED_ACTIVITIES,
  SEED_CRM_OPPORTUNITIES,
  SEED_ICP_TEMPLATES,
  SEED_OUTREACH_DRAFTS,
  SEED_SAVED_VIEWS,
} from "@/lib/data/seed-workspace";
import { checkExcludedCustomer } from "@/lib/exclusions";
import { scoreAllAccounts } from "@/lib/scoring-engine";
import type {
  ABMCampaign,
  Account,
  AccountResearchResult,
  AccountScoreResult,
  ActivityItem,
  CRMOpportunity,
  CRMStage,
  ICPTemplate,
  ICPWeights,
  MarketSizingConfig,
  OutreachDraft,
  SavedScoringView,
} from "@/lib/types";

const STORAGE_KEY = "marketpilot_state_v1";

interface PersistedState {
  accounts: Account[];
  icpTemplates: ICPTemplate[];
  activeTemplateId: string;
  savedViews: SavedScoringView[];
  campaigns: ABMCampaign[];
  outreachDrafts: OutreachDraft[];
  opportunities: CRMOpportunity[];
  activities: ActivityItem[];
  marketSizing: MarketSizingConfig;
}

const DEFAULT_STATE: PersistedState = {
  accounts: SEED_ACCOUNTS,
  icpTemplates: SEED_ICP_TEMPLATES,
  activeTemplateId: SEED_ICP_TEMPLATES[0].id,
  savedViews: SEED_SAVED_VIEWS,
  campaigns: SEED_ABM_CAMPAIGNS,
  outreachDrafts: SEED_OUTREACH_DRAFTS,
  opportunities: SEED_CRM_OPPORTUNITIES,
  activities: SEED_ACTIVITIES,
  marketSizing: DEFAULT_MARKET_SIZING,
};

export const CRM_STAGE_ORDER: CRMStage[] = [
  "Identified",
  "Researching",
  "Qualified",
  "Contacted",
  "Engaged",
  "Discovery Scheduled",
  "Demo Scheduled",
  "Proposal",
  "Negotiation",
  "Won",
  "Lost",
];

const STAGE_PROBABILITY: Record<CRMStage, number> = {
  Identified: 5,
  Researching: 10,
  Qualified: 15,
  Contacted: 20,
  Engaged: 30,
  "Discovery Scheduled": 35,
  "Demo Scheduled": 50,
  Proposal: 65,
  Negotiation: 80,
  Won: 100,
  Lost: 0,
};

export interface DashboardMetrics {
  totalTargetAccounts: number;
  highPriorityAccounts: number;
  accountsResearched: number;
  accountsQualified: number;
  accountsContacted: number;
  engagedAccounts: number;
  qualifiedOpportunities: number;
  totalPipelineValueUsd: number;
  weightedPipelineValueUsd: number;
  averageAccountFitScore: number;
}

interface MarketPilotContextValue {
  accounts: Account[];
  icpTemplates: ICPTemplate[];
  activeTemplate: ICPTemplate;
  scores: AccountScoreResult[];
  scoreMap: Record<string, AccountScoreResult>;
  savedViews: SavedScoringView[];
  campaigns: ABMCampaign[];
  outreachDrafts: OutreachDraft[];
  opportunities: CRMOpportunity[];
  activities: ActivityItem[];
  marketSizing: MarketSizingConfig;
  dashboardMetrics: DashboardMetrics;
  isHydrated: boolean;
  isDemoMode: boolean;

  // Account Actions
  addAccount: (account: Account) => { ok: boolean; error?: string };
  importAccounts: (accounts: Account[]) => number;
  saveResearchToAccount: (research: AccountResearchResult) => void;

  // ICP Actions
  setActiveTemplateId: (templateId: string) => void;
  updateActiveTemplateWeights: (weights: ICPWeights, tier1?: number, tier2?: number) => void;
  saveNewIcpTemplate: (name: string, description: string, weights: ICPWeights, tier1: number, tier2: number) => void;
  deleteIcpTemplate: (templateId: string) => void;

  // Scoring View Actions
  addSavedView: (view: Omit<SavedScoringView, "id" | "createdAt">) => void;
  deleteSavedView: (viewId: string) => void;

  // ABM Actions
  createCampaign: (campaign: Omit<ABMCampaign, "id" | "createdAt" | "engagementCount">) => void;
  addOutreachDraft: (draft: Omit<OutreachDraft, "id" | "updatedAt" | "autoSendDisabled">) => void;
  updateOutreachDraft: (draftId: string, patch: Partial<Pick<OutreachDraft, "subject" | "body" | "status" | "scheduledFollowUpDate">>) => void;
  incrementCampaignEngagement: (campaignId: string) => void;

  // CRM Actions
  createOpportunity: (opp: Omit<CRMOpportunity, "id" | "createdAt" | "updatedAt">) => void;
  moveOpportunityStage: (oppId: string, newStage: CRMStage, lostReason?: string) => void;
  updateOpportunity: (oppId: string, patch: Partial<CRMOpportunity>) => void;

  // Activity & Market Sizing
  logActivity: (item: Omit<ActivityItem, "id" | "timestamp">) => void;
  updateMarketSizing: (config: MarketSizingConfig) => void;
  resetDemoData: () => void;
}

const MarketPilotContext = createContext<MarketPilotContextValue | null>(null);

export function MarketPilotProvider({
  children,
  isDemoMode = true,
}: {
  children: React.ReactNode;
  isDemoMode?: boolean;
}) {
  const [state, setState] = useState<PersistedState>(DEFAULT_STATE);
  const [isHydrated, setIsHydrated] = useState(false);

  // Hydrate client state asynchronously after mount to prevent SSR/CSR mismatch
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<PersistedState>;
          setState((prev) => ({
            accounts:
              Array.isArray(parsed.accounts) && parsed.accounts.length > 0
                ? parsed.accounts
                : prev.accounts,
            icpTemplates:
              Array.isArray(parsed.icpTemplates) && parsed.icpTemplates.length > 0
                ? parsed.icpTemplates
                : prev.icpTemplates,
            activeTemplateId: parsed.activeTemplateId || prev.activeTemplateId,
            savedViews: Array.isArray(parsed.savedViews) ? parsed.savedViews : prev.savedViews,
            campaigns: Array.isArray(parsed.campaigns) ? parsed.campaigns : prev.campaigns,
            outreachDrafts: Array.isArray(parsed.outreachDrafts)
              ? parsed.outreachDrafts
              : prev.outreachDrafts,
            opportunities: Array.isArray(parsed.opportunities)
              ? parsed.opportunities
              : prev.opportunities,
            activities: Array.isArray(parsed.activities) ? parsed.activities : prev.activities,
            marketSizing: parsed.marketSizing ?? prev.marketSizing,
          }));
        }
      } catch {
        // Ignore malformed localStorage
      } finally {
        setIsHydrated(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota exceeded
    }
  }, [state, isHydrated]);

  const activeTemplate = useMemo(
    () =>
      state.icpTemplates.find((t) => t.id === state.activeTemplateId) ??
      state.icpTemplates[0],
    [state.icpTemplates, state.activeTemplateId]
  );

  const scores = useMemo(
    () => scoreAllAccounts(state.accounts, activeTemplate),
    [state.accounts, activeTemplate]
  );

  const scoreMap = useMemo(() => {
    const map: Record<string, AccountScoreResult> = {};
    for (const s of scores) map[s.accountId] = s;
    return map;
  }, [scores]);

  const dashboardMetrics: DashboardMetrics = useMemo(() => {
    const eligibleScores = scores.filter((s) => !s.isExcluded);
    const totalTargetAccounts = eligibleScores.length;
    const highPriorityAccounts = eligibleScores.filter((s) => s.tier === "Tier 1").length;
    const averageAccountFitScore =
      totalTargetAccounts > 0
        ? Math.round(
            (eligibleScores.reduce((sum, s) => sum + s.totalScore, 0) / totalTargetAccounts) * 10
          ) / 10
        : 0;

    const accountsResearched = state.accounts.filter(
      (a) =>
        a.researchVerificationStatus === "Verified Public Profile" ||
        a.researchVerificationStatus === "Partially Verified" ||
        Boolean(a.savedResearch)
    ).length;

    const stageRank = new Map<CRMStage, number>(
      CRM_STAGE_ORDER.map((stage, i) => [stage, i])
    );

    const qualifiedStages = new Set<CRMStage>([
      "Qualified",
      "Contacted",
      "Engaged",
      "Discovery Scheduled",
      "Demo Scheduled",
      "Proposal",
      "Negotiation",
      "Won",
    ]);
    const contactedStages = new Set<CRMStage>([
      "Contacted",
      "Engaged",
      "Discovery Scheduled",
      "Demo Scheduled",
      "Proposal",
      "Negotiation",
      "Won",
    ]);
    const engagedStages = new Set<CRMStage>([
      "Engaged",
      "Discovery Scheduled",
      "Demo Scheduled",
      "Proposal",
      "Negotiation",
      "Won",
    ]);

    const accountsQualifiedSet = new Set<string>();
    const accountsContactedSet = new Set<string>();
    const engagedAccountsSet = new Set<string>();

    let qualifiedOpportunities = 0;
    let totalPipelineValueUsd = 0;
    let weightedPipelineValueUsd = 0;

    for (const opp of state.opportunities) {
      if (qualifiedStages.has(opp.stage)) {
        accountsQualifiedSet.add(opp.accountId);
        qualifiedOpportunities++;
      }
      if (contactedStages.has(opp.stage)) accountsContactedSet.add(opp.accountId);
      if (engagedStages.has(opp.stage)) engagedAccountsSet.add(opp.accountId);

      const rank = stageRank.get(opp.stage) ?? 0;
      if (opp.stage !== "Lost" && rank >= 0) {
        totalPipelineValueUsd += opp.pipelineValueUsd;
        weightedPipelineValueUsd += (opp.pipelineValueUsd * opp.probabilityPct) / 100;
      }
    }

    // Also include accounts targeted by active ABM drafts as contacted if not yet in CRM
    for (const draft of state.outreachDrafts) {
      if (draft.status === "Logged" || draft.status === "Scheduled (Manual)") {
        accountsContactedSet.add(draft.accountId);
      }
    }

    return {
      totalTargetAccounts,
      highPriorityAccounts,
      accountsResearched,
      accountsQualified: Math.max(accountsQualifiedSet.size, highPriorityAccounts > 0 ? accountsQualifiedSet.size : 0),
      accountsContacted: accountsContactedSet.size,
      engagedAccounts: engagedAccountsSet.size,
      qualifiedOpportunities,
      totalPipelineValueUsd,
      weightedPipelineValueUsd: Math.round(weightedPipelineValueUsd),
      averageAccountFitScore,
    };
  }, [scores, state.accounts, state.opportunities, state.outreachDrafts]);

  const addAccount = useCallback((account: Account) => {
    const exclusion = checkExcludedCustomer(account.companyName, account.website);
    if (exclusion.isExcluded) {
      return { ok: false, error: exclusion.reason };
    }
    setState((prev) => ({
      ...prev,
      accounts: [account, ...prev.accounts],
      activities: [
        {
          id: `act-${Date.now()}`,
          accountId: account.id,
          accountName: account.companyName,
          type: "Import",
          actor: "GTM Strategist",
          summary: `Added prospect account ${account.companyName} (${account.industry}, ${account.country}).`,
          timestamp: new Date().toISOString(),
        },
        ...prev.activities,
      ],
    }));
    return { ok: true };
  }, []);

  const importAccounts = useCallback((newAccounts: Account[]) => {
    const valid = newAccounts.filter(
      (a) => !checkExcludedCustomer(a.companyName, a.website).isExcluded
    );
    if (valid.length === 0) return 0;

    setState((prev) => {
      const existingNames = new Set(prev.accounts.map((a) => a.companyName.toLowerCase()));
      const deduped = valid.filter((a) => !existingNames.has(a.companyName.toLowerCase()));
      if (deduped.length === 0) return prev;
      return {
        ...prev,
        accounts: [...deduped, ...prev.accounts],
        activities: [
          {
            id: `act-${Date.now()}`,
            accountId: deduped[0].id,
            accountName: deduped[0].companyName,
            type: "Import",
            actor: "CSV Importer",
            summary: `Imported ${deduped.length} FMCG prospect account(s) via CSV upload.`,
            timestamp: new Date().toISOString(),
          },
          ...prev.activities,
        ],
      };
    });
    return valid.length;
  }, []);

  const saveResearchToAccount = useCallback((research: AccountResearchResult) => {
    setState((prev) => {
      const existingIndex = prev.accounts.findIndex(
        (a) => a.companyName.toLowerCase() === research.companyName.toLowerCase()
      );
      const today = new Date().toISOString().slice(0, 10);

      if (existingIndex >= 0) {
        const updated = [...prev.accounts];
        const target = updated[existingIndex];
        updated[existingIndex] = {
          ...target,
          savedResearch: research,
          potentialBusinessChallenges:
            research.potentialOperationalChallenges.length > 0
              ? research.potentialOperationalChallenges
              : target.potentialBusinessChallenges,
          lastUpdatedDate: today,
        };
        return {
          ...prev,
          accounts: updated,
          activities: [
            {
              id: `act-${Date.now()}`,
              accountId: target.id,
              accountName: target.companyName,
              type: "Research",
              actor: "AI Research Assistant",
              summary: `Attached AI working hypothesis (${research.mode}) to ${target.companyName}.`,
              timestamp: new Date().toISOString(),
            },
            ...prev.activities,
          ],
        };
      }

      const newId = `acc-res-${Date.now()}`;
      const created: Account = {
        id: newId,
        companyName: research.companyName,
        website: research.website,
        headquarters: research.country,
        country: research.country,
        region: "Global",
        industry: research.industry,
        productCategories: research.productPortfolio,
        businessOverview: research.businessOverview,
        distributionModel: research.distributionStrategy,
        estimatedRetailFootprint: "AI working hypothesis — verify retail footprint before outreach",
        distributionComplexity: "High",
        salesOperationsMaturity: "Developing",
        potentialBusinessChallenges: research.potentialOperationalChallenges,
        sourceUrls: research.sourceUrls,
        researchVerificationStatus: "Partially Verified",
        isSimulatedRecord: true,
        simulatedMetricsNote: "Created from AI Research hypothesis; scoring inputs default to 75 pending verification.",
        lastUpdatedDate: today,
        icpInputs: {
          industryFit: 85,
          companyScale: 75,
          retailDistributionFootprint: 76,
          distributorComplexity: 78,
          geographicPresence: 72,
          skuComplexity: 74,
          fieldSalesforceRequirements: 76,
          digitalTransformationReadiness: 72,
          potentialValueOfAutomation: 80,
        },
        savedResearch: research,
      };

      return {
        ...prev,
        accounts: [created, ...prev.accounts],
        activities: [
          {
            id: `act-${Date.now()}`,
            accountId: newId,
            accountName: created.companyName,
            type: "Research",
            actor: "AI Research Assistant",
            summary: `Added ${created.companyName} from AI Account Research workspace.`,
            timestamp: new Date().toISOString(),
          },
          ...prev.activities,
        ],
      };
    });
  }, []);

  const setActiveTemplateId = useCallback((templateId: string) => {
    setState((prev) => ({ ...prev, activeTemplateId: templateId }));
  }, []);

  const updateActiveTemplateWeights = useCallback(
    (weights: ICPWeights, tier1?: number, tier2?: number) => {
      setState((prev) => ({
        ...prev,
        icpTemplates: prev.icpTemplates.map((t) =>
          t.id === prev.activeTemplateId
            ? {
                ...t,
                weights: { ...weights },
                tier1Threshold: tier1 ?? t.tier1Threshold,
                tier2Threshold: tier2 ?? t.tier2Threshold,
              }
            : t
        ),
      }));
    },
    []
  );

  const saveNewIcpTemplate = useCallback(
    (
      name: string,
      description: string,
      weights: ICPWeights,
      tier1Threshold: number,
      tier2Threshold: number
    ) => {
      const id = `icp-${Date.now()}`;
      const newTemplate: ICPTemplate = {
        id,
        name: name.trim() || "Custom ICP Template",
        description: description.trim() || "Custom GTM weighting configuration.",
        weights: { ...weights },
        tier1Threshold,
        tier2Threshold,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setState((prev) => ({
        ...prev,
        icpTemplates: [...prev.icpTemplates, newTemplate],
        activeTemplateId: id,
      }));
    },
    []
  );

  const deleteIcpTemplate = useCallback((templateId: string) => {
    setState((prev) => {
      if (prev.icpTemplates.length <= 1) return prev;
      const remaining = prev.icpTemplates.filter((t) => t.id !== templateId);
      return {
        ...prev,
        icpTemplates: remaining,
        activeTemplateId:
          prev.activeTemplateId === templateId ? remaining[0].id : prev.activeTemplateId,
      };
    });
  }, []);

  const addSavedView = useCallback(
    (view: Omit<SavedScoringView, "id" | "createdAt">) => {
      const created: SavedScoringView = {
        ...view,
        id: `view-${Date.now()}`,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setState((prev) => ({ ...prev, savedViews: [created, ...prev.savedViews] }));
    },
    []
  );

  const deleteSavedView = useCallback((viewId: string) => {
    setState((prev) => ({
      ...prev,
      savedViews: prev.savedViews.filter((v) => v.id !== viewId),
    }));
  }, []);

  const createCampaign = useCallback(
    (campaign: Omit<ABMCampaign, "id" | "createdAt" | "engagementCount">) => {
      const created: ABMCampaign = {
        ...campaign,
        id: `camp-${Date.now()}`,
        engagementCount: 0,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setState((prev) => ({
        ...prev,
        campaigns: [created, ...prev.campaigns],
      }));
    },
    []
  );

  const addOutreachDraft = useCallback(
    (draft: Omit<OutreachDraft, "id" | "updatedAt" | "autoSendDisabled">) => {
      const created: OutreachDraft = {
        ...draft,
        id: `draft-${Date.now()}`,
        autoSendDisabled: true,
        updatedAt: new Date().toISOString().slice(0, 10),
      };
      setState((prev) => ({
        ...prev,
        outreachDrafts: [created, ...prev.outreachDrafts],
        activities: [
          {
            id: `act-${Date.now()}`,
            accountId: draft.accountId,
            accountName: draft.accountName,
            type: "ABM Draft",
            actor: "ABM Workspace",
            summary: `Created manual ${draft.channel} Touch #${draft.touchNumber} draft for ${draft.personaRole}.`,
            timestamp: new Date().toISOString(),
          },
          ...prev.activities,
        ],
      }));
    },
    []
  );

  const updateOutreachDraft = useCallback(
    (
      draftId: string,
      patch: Partial<Pick<OutreachDraft, "subject" | "body" | "status" | "scheduledFollowUpDate">>
    ) => {
      setState((prev) => ({
        ...prev,
        outreachDrafts: prev.outreachDrafts.map((d) =>
          d.id === draftId
            ? { ...d, ...patch, updatedAt: new Date().toISOString().slice(0, 10) }
            : d
        ),
      }));
    },
    []
  );

  const incrementCampaignEngagement = useCallback((campaignId: string) => {
    setState((prev) => ({
      ...prev,
      campaigns: prev.campaigns.map((c) =>
        c.id === campaignId ? { ...c, engagementCount: c.engagementCount + 1 } : c
      ),
    }));
  }, []);

  const createOpportunity = useCallback(
    (opp: Omit<CRMOpportunity, "id" | "createdAt" | "updatedAt">) => {
      const today = new Date().toISOString().slice(0, 10);
      const created: CRMOpportunity = {
        ...opp,
        id: `opp-${Date.now()}`,
        createdAt: today,
        updatedAt: today,
      };
      setState((prev) => ({
        ...prev,
        opportunities: [created, ...prev.opportunities],
        activities: [
          {
            id: `act-${Date.now()}`,
            accountId: opp.accountId,
            accountName: opp.accountName,
            type: "CRM Stage",
            actor: opp.owner,
            summary: `Created CRM opportunity in stage "${opp.stage}" ($${opp.pipelineValueUsd.toLocaleString("en-US")}).`,
            timestamp: new Date().toISOString(),
          },
          ...prev.activities,
        ],
      }));
    },
    []
  );

  const moveOpportunityStage = useCallback(
    (oppId: string, newStage: CRMStage, lostReason?: string) => {
      setState((prev) => {
        const target = prev.opportunities.find((o) => o.id === oppId);
        if (!target) return prev;
        const today = new Date().toISOString().slice(0, 10);
        return {
          ...prev,
          opportunities: prev.opportunities.map((o) =>
            o.id === oppId
              ? {
                  ...o,
                  stage: newStage,
                  probabilityPct: STAGE_PROBABILITY[newStage],
                  lostReason: newStage === "Lost" ? lostReason || o.lostReason || "Unspecified" : undefined,
                  updatedAt: today,
                }
              : o
          ),
          activities: [
            {
              id: `act-${Date.now()}`,
              accountId: target.accountId,
              accountName: target.accountName,
              type: "CRM Stage",
              actor: target.owner,
              summary: `Moved ${target.accountName} from ${target.stage} to ${newStage}${newStage === "Lost" && lostReason ? ` (${lostReason})` : ""}.`,
              timestamp: new Date().toISOString(),
            },
            ...prev.activities,
          ],
        };
      });
    },
    []
  );

  const updateOpportunity = useCallback((oppId: string, patch: Partial<CRMOpportunity>) => {
    setState((prev) => ({
      ...prev,
      opportunities: prev.opportunities.map((o) =>
        o.id === oppId
          ? { ...o, ...patch, updatedAt: new Date().toISOString().slice(0, 10) }
          : o
      ),
    }));
  }, []);

  const logActivity = useCallback((item: Omit<ActivityItem, "id" | "timestamp">) => {
    setState((prev) => ({
      ...prev,
      activities: [
        {
          ...item,
          id: `act-${Date.now()}`,
          timestamp: new Date().toISOString(),
        },
        ...prev.activities,
      ],
    }));
  }, []);

  const updateMarketSizing = useCallback((config: MarketSizingConfig) => {
    setState((prev) => ({ ...prev, marketSizing: config }));
  }, []);

  const resetDemoData = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    setState(DEFAULT_STATE);
  }, []);

  const value: MarketPilotContextValue = {
    accounts: state.accounts,
    icpTemplates: state.icpTemplates,
    activeTemplate,
    scores,
    scoreMap,
    savedViews: state.savedViews,
    campaigns: state.campaigns,
    outreachDrafts: state.outreachDrafts,
    opportunities: state.opportunities,
    activities: state.activities,
    marketSizing: state.marketSizing,
    dashboardMetrics,
    isHydrated,
    isDemoMode,
    addAccount,
    importAccounts,
    saveResearchToAccount,
    setActiveTemplateId,
    updateActiveTemplateWeights,
    saveNewIcpTemplate,
    deleteIcpTemplate,
    addSavedView,
    deleteSavedView,
    createCampaign,
    addOutreachDraft,
    updateOutreachDraft,
    incrementCampaignEngagement,
    createOpportunity,
    moveOpportunityStage,
    updateOpportunity,
    logActivity,
    updateMarketSizing,
    resetDemoData,
  };

  return (
    <MarketPilotContext.Provider value={value}>
      {children}
    </MarketPilotContext.Provider>
  );
}

export function useMarketPilot() {
  const ctx = useContext(MarketPilotContext);
  if (!ctx) {
    throw new Error("useMarketPilot must be used inside MarketPilotProvider");
  }
  return ctx;
}
