"use server";

import { generateAccountResearch, ResearchInputSchema } from "@/lib/ai-research";
import { parseAccountsCsv, scoreAllAccounts } from "@/lib/scoring-engine";
import { SEED_ACCOUNTS } from "@/lib/data/seed-accounts";
import { SEED_ICP_TEMPLATES } from "@/lib/data/seed-workspace";
import type { ICPTemplate } from "@/lib/types";

export async function runAccountResearchAction(rawInput: unknown) {
  const parsed = ResearchInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: "Please verify company name, website, country, and industry fields.",
    };
  }

  const research = await generateAccountResearch(parsed.data);
  return { ok: true as const, research };
}

export async function validateCsvImportAction(csvText: string) {
  if (!csvText || csvText.trim().length === 0) {
    return {
      ok: false as const,
      error: "CSV input is empty.",
    };
  }
  const report = parseAccountsCsv(csvText);
  return { ok: true as const, report };
}

export async function computeIcpScoresAction(template?: ICPTemplate) {
  const activeTemplate = template ?? SEED_ICP_TEMPLATES[0];
  return scoreAllAccounts(SEED_ACCOUNTS, activeTemplate);
}
