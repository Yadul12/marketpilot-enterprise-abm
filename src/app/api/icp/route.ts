import { NextResponse } from "next/server";
import { z } from "zod";
import { SEED_ACCOUNTS } from "@/lib/data/seed-accounts";
import { SEED_ICP_TEMPLATES } from "@/lib/data/seed-workspace";
import { getAppRuntimeMode } from "@/lib/data-mode";
import { scoreAllAccounts } from "@/lib/scoring-engine";

const ScoreRequestSchema = z.object({
  templateId: z.string().optional(),
  weights: z
    .object({
      industryFit: z.number().min(0).max(100),
      companyScale: z.number().min(0).max(100),
      retailDistributionFootprint: z.number().min(0).max(100),
      distributorComplexity: z.number().min(0).max(100),
      geographicPresence: z.number().min(0).max(100),
      skuComplexity: z.number().min(0).max(100),
      fieldSalesforceRequirements: z.number().min(0).max(100),
      digitalTransformationReadiness: z.number().min(0).max(100),
      potentialValueOfAutomation: z.number().min(0).max(100),
    })
    .optional(),
  tier1Threshold: z.number().min(1).max(100).default(75),
  tier2Threshold: z.number().min(1).max(99).default(55),
});

export async function GET() {
  const defaultTemplate = SEED_ICP_TEMPLATES[0];
  const scores = scoreAllAccounts(SEED_ACCOUNTS, defaultTemplate);
  return NextResponse.json({
    mode: getAppRuntimeMode(),
    templates: SEED_ICP_TEMPLATES,
    scores,
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = ScoreRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid ICP payload", issues: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const baseTemplate =
      SEED_ICP_TEMPLATES.find((t) => t.id === parsed.data.templateId) ??
      SEED_ICP_TEMPLATES[0];

    const effectiveTemplate = {
      ...baseTemplate,
      weights: parsed.data.weights ?? baseTemplate.weights,
      tier1Threshold: parsed.data.tier1Threshold,
      tier2Threshold: parsed.data.tier2Threshold,
    };

    const scores = scoreAllAccounts(SEED_ACCOUNTS, effectiveTemplate);
    return NextResponse.json({ template: effectiveTemplate, scores });
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
}
