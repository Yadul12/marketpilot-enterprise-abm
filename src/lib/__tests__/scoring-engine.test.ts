import { describe, expect, it } from "vitest";
import { SEED_ACCOUNTS } from "@/lib/data/seed-accounts";
import { SEED_ICP_TEMPLATES } from "@/lib/data/seed-workspace";
import { checkExcludedCustomer, EXCLUDED_EXISTING_CUSTOMERS } from "@/lib/exclusions";
import { mapAccountToSolutions } from "@/lib/product-mapping";
import {
  accountsToCsv,
  calculateMarketSizing,
  classifyAccountTier,
  normalizeWeights,
  parseAccountsCsv,
  scoreAccount,
  scoreAllAccounts,
} from "@/lib/scoring-engine";
import type { Account } from "@/lib/types";

describe("ICP Scoring Engine", () => {
  const defaultTemplate = SEED_ICP_TEMPLATES[0];

  it("normalizes arbitrary criterion weights to sum to 100%", () => {
    const normalized = normalizeWeights({
      industryFit: 20,
      companyScale: 10,
      retailDistributionFootprint: 30,
      distributorComplexity: 10,
      geographicPresence: 5,
      skuComplexity: 5,
      fieldSalesforceRequirements: 10,
      digitalTransformationReadiness: 5,
      potentialValueOfAutomation: 5,
    });
    const sum = Object.values(normalized).reduce((acc, v) => acc + v, 0);
    expect(sum).toBeCloseTo(100, 5);
    expect(normalized.retailDistributionFootprint).toBeCloseTo(30, 5);
  });

  it("falls back to equal weights when all weights are zero", () => {
    const normalized = normalizeWeights({
      industryFit: 0,
      companyScale: 0,
      retailDistributionFootprint: 0,
      distributorComplexity: 0,
      geographicPresence: 0,
      skuComplexity: 0,
      fieldSalesforceRequirements: 0,
      digitalTransformationReadiness: 0,
      potentialValueOfAutomation: 0,
    });
    const sum = Object.values(normalized).reduce((acc, v) => acc + v, 0);
    expect(sum).toBeCloseTo(100, 5);
    expect(normalized.industryFit).toBeCloseTo(100 / 9, 4);
  });

  it("computes explainable 0-100 score where criterion contributions sum to totalScore", () => {
    const britannia = SEED_ACCOUNTS.find((a) => a.id === "acc-britannia")!;
    const result = scoreAccount(britannia, defaultTemplate);

    expect(result.isExcluded).toBe(false);
    expect(result.totalScore).toBeGreaterThanOrEqual(75);
    expect(result.totalScore).toBeLessThanOrEqual(100);
    expect(result.tier).toBe("Tier 1");
    expect(result.breakdown).toHaveLength(9);

    const sumContributions = result.breakdown.reduce(
      (sum, item) => sum + item.contributionPoints,
      0
    );
    expect(result.totalScore).toBeCloseTo(sumContributions, 0);
    expect(result.whyApproach.length).toBeGreaterThan(20);
  });

  it("classifies accounts accurately into Tier 1, Tier 2, and Tier 3", () => {
    expect(classifyAccountTier(85, 75, 55)).toBe("Tier 1");
    expect(classifyAccountTier(75, 75, 55)).toBe("Tier 1");
    expect(classifyAccountTier(68, 75, 55)).toBe("Tier 2");
    expect(classifyAccountTier(55, 75, 55)).toBe("Tier 2");
    expect(classifyAccountTier(49, 75, 55)).toBe("Tier 3");
  });

  it("scores all 34 seeded accounts with zero excluded customers in seed data", () => {
    expect(SEED_ACCOUNTS.length).toBeGreaterThanOrEqual(30);
    const results = scoreAllAccounts(SEED_ACCOUNTS, defaultTemplate);
    expect(results.every((r) => !r.isExcluded)).toBe(true);
    expect(results.some((r) => r.tier === "Tier 1")).toBe(true);
    expect(results.some((r) => r.tier === "Tier 2")).toBe(true);
    expect(results.some((r) => r.tier === "Tier 3")).toBe(true);
  });
});

describe("Excluded Salescode.ai Reference Customer Guard", () => {
  it("blocks all 12 specified Salescode.ai reference customers", () => {
    expect(EXCLUDED_EXISTING_CUSTOMERS).toHaveLength(12);
    const blockedNames = [
      "Coca-Cola",
      "ITC Limited",
      "PepsiCo",
      "Colgate-Palmolive",
      "Johnson & Johnson",
      "Procter & Gamble",
      "Mondelez International",
      "Mars Incorporated",
      "Reckitt",
      "Perfetti Van Melle",
      "BATA India",
      "Pladis Global",
    ];
    for (const name of blockedNames) {
      const check = checkExcludedCustomer(name);
      expect(check.isExcluded).toBe(true);
    }
  });

  it("zeros out score and marks tier Excluded if an excluded account is passed to scoreAccount", () => {
    const fakeExcluded: Account = {
      ...SEED_ACCOUNTS[0],
      id: "acc-test-excl",
      companyName: "PepsiCo",
      website: "https://pepsico.com",
    };
    const res = scoreAccount(fakeExcluded, SEED_ICP_TEMPLATES[0]);
    expect(res.isExcluded).toBe(true);
    expect(res.tier).toBe("Excluded");
    expect(res.totalScore).toBe(0);
  });

  it("screens out excluded customers during CSV import", () => {
    const csv = [
      "companyName,website,country,industry,distributionComplexity",
      "FreshPulse Beverages Demo,https://freshpulse-demo.example.com,India,Beverages,High",
      "Coca-Cola,https://coca-cola.com,United States,Beverages,Very High",
      "ITC Limited,https://itcportal.com,India,Consumer staples,Very High",
    ].join("\n");

    const report = parseAccountsCsv(csv);
    expect(report.importedAccounts).toHaveLength(1);
    expect(report.importedAccounts[0].companyName).toBe("FreshPulse Beverages Demo");
    expect(report.excludedRows).toHaveLength(2);
  });

  it("supports CSV export and re-import round-trip", () => {
    const csv = accountsToCsv(SEED_ACCOUNTS.slice(0, 3));
    const report = parseAccountsCsv(csv);
    expect(report.errors).toHaveLength(0);
    expect(report.importedAccounts).toHaveLength(3);
  });
});

describe("Product Mapping & Market Sizing Math", () => {
  it("maps account pain points to all 7 product capabilities with explanations", () => {
    const dabur = SEED_ACCOUNTS.find((a) => a.id === "acc-dabur")!;
    const recs = mapAccountToSolutions(dabur);
    expect(recs).toHaveLength(7);
    expect(recs[0].relevanceScore).toBeGreaterThanOrEqual(recs[6].relevanceScore);
    expect(recs[0].explanation.length).toBeGreaterThan(30);
  });

  it("computes TAM, SAM, and SOM accurately", () => {
    const res = calculateMarketSizing({
      geography: "India",
      relevantCompanyCount: 1000,
      estimatedAnnualContractValueUsd: 200000,
      serviceableMarketPct: 40,
      targetPenetrationPct: 10,
      assumptionsNote: "Test",
    });
    expect(res.tamUsd).toBe(200_000_000);
    expect(res.samUsd).toBe(80_000_000);
    expect(res.somUsd).toBe(8_000_000);
    expect(res.serviceableCompanyCount).toBe(400);
    expect(res.targetWinCount).toBe(40);
  });
});
