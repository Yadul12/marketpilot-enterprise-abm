import { NextResponse } from "next/server";
import { z } from "zod";
import { SEED_ACCOUNTS } from "@/lib/data/seed-accounts";
import { getAppRuntimeMode } from "@/lib/data-mode";
import { checkExcludedCustomer } from "@/lib/exclusions";
import { getSupabaseServerClient } from "@/lib/supabase/server";

const CreateAccountSchema = z.object({
  companyName: z.string().trim().min(2),
  website: z.string().trim().min(4),
  headquarters: z.string().trim().min(2),
  country: z.string().trim().min(2),
  region: z.string().trim().min(2).default("APAC"),
  industry: z.enum([
    "Packaged food",
    "Beverages",
    "Dairy",
    "Personal care",
    "Home care",
    "Snacks and confectionery",
    "Consumer staples",
  ]),
  distributionModel: z.string().trim().min(3),
  estimatedRetailFootprint: z.string().trim().default("Not sourced"),
});

export async function GET() {
  const supabase = await getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("organizations")
      .select("*")
      .order("company_name");

    if (!error && data && data.length > 0) {
      return NextResponse.json({ mode: "SUPABASE_CONNECTED", accounts: data });
    }
  }

  return NextResponse.json({
    mode: getAppRuntimeMode(),
    accounts: SEED_ACCOUNTS,
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = CreateAccountSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const exclusion = checkExcludedCustomer(parsed.data.companyName, parsed.data.website);
    if (exclusion.isExcluded) {
      return NextResponse.json(
        { error: exclusion.reason, excludedReference: exclusion.matchedReference },
        { status: 422 }
      );
    }

    return NextResponse.json({
      mode: getAppRuntimeMode(),
      validatedAccount: parsed.data,
    });
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
}
