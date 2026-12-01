import { NextResponse } from "next/server";
import { z } from "zod";
import { SEED_CRM_OPPORTUNITIES } from "@/lib/data/seed-workspace";
import { getAppRuntimeMode } from "@/lib/data-mode";

const CRMStageEnum = z.enum([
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
]);

const CreateOpportunitySchema = z.object({
  accountId: z.string().min(1),
  accountName: z.string().min(1),
  stage: CRMStageEnum.default("Identified"),
  owner: z.string().min(1),
  pipelineValueUsd: z.number().min(0),
  probabilityPct: z.number().min(0).max(100),
  nextFollowUpDate: z.string(),
  notes: z.string().default(""),
  lostReason: z.string().optional(),
});

export async function GET() {
  return NextResponse.json({
    mode: getAppRuntimeMode(),
    opportunities: SEED_CRM_OPPORTUNITIES,
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = CreateOpportunitySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid opportunity payload", issues: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    return NextResponse.json({
      mode: getAppRuntimeMode(),
      opportunity: {
        ...parsed.data,
        id: `opp-${Date.now()}`,
        createdAt: new Date().toISOString().slice(0, 10),
        updatedAt: new Date().toISOString().slice(0, 10),
      },
    });
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
}
