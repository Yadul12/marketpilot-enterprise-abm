import { z } from "zod";
import { checkExcludedCustomer } from "./exclusions";
import type {
  AccountResearchResult,
  BuyerRole,
  IndustryCategory,
  SolutionCode,
  SourceReference,
} from "./types";

export const ResearchInputSchema = z.object({
  companyName: z.string().trim().min(2, "Company name must be at least 2 characters"),
  website: z.string().trim().min(4, "Provide a valid corporate website"),
  country: z.string().trim().min(2, "Country is required"),
  industry: z.enum([
    "Packaged food",
    "Beverages",
    "Dairy",
    "Personal care",
    "Home care",
    "Snacks and confectionery",
    "Consumer staples",
  ]),
});

export type ResearchInput = z.infer<typeof ResearchInputSchema>;

const BuyerRoleEnum = z.enum([
  "Chief Sales Officer",
  "Chief Commercial Officer",
  "VP Sales",
  "Head of Distribution",
  "Head of Trade Marketing",
  "CIO",
  "CTO",
  "Head of Digital Transformation",
]);

const SolutionCodeEnum = z.enum([
  "SFAI",
  "DMS",
  "eB2B",
  "Image Recognition",
  "SCAI",
  "AI Sales Coach",
  "AI Analyst",
]);

export const LlmResearchOutputSchema = z.object({
  businessOverview: z.string().min(20),
  productPortfolio: z.array(z.string()).min(2),
  distributionStrategy: z.string().min(20),
  potentialOperationalChallenges: z.array(z.string()).min(3),
  likelyTechnologyRequirements: z.array(z.string()).min(3),
  relevantBuyerPersonas: z
    .array(
      z.object({
        role: BuyerRoleEnum,
        rationale: z.string().min(10),
      })
    )
    .min(3),
  potentialSalescodeSolutionFit: z
    .array(
      z.object({
        solution: SolutionCodeEnum,
        fitRationale: z.string().min(10),
        priority: z.enum(["Primary", "Secondary"]),
      })
    )
    .min(3),
  suggestedBusinessProposition: z.string().min(20),
  sourceUrls: z
    .array(
      z.object({
        label: z.string(),
        url: z.string().url(),
        verification: z.enum(["public_url", "unverified_hypothesis"]),
      })
    )
    .optional(),
});

function normalizeWebsiteUrl(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

const INDUSTRY_TEMPLATES: Record<
  IndustryCategory,
  {
    portfolio: string[];
    distribution: string;
    challenges: string[];
    techReqs: string[];
    solutions: { solution: SolutionCode; priority: "Primary" | "Secondary"; rationale: string }[];
    personas: { role: BuyerRole; rationale: string }[];
  }
> = {
  "Packaged food": {
    portfolio: ["Ambient Packaged Meals & Mixes", "Cooking Sauces & Condiments", "Bakery / Pantry Staples"],
    distribution:
      "Multi-tier regional stockists feeding dense general trade grocers alongside modern supermarket key accounts.",
    challenges: [
      "Salesforce productivity issues driving breadth of new culinary SKUs across traditional grocers",
      "Distributor management complexity reconciling primary sell-in with secondary stockist inventory",
      "Retail execution gaps on shelf share and promotional end-cap compliance",
    ],
    techReqs: [
      "Offline-capable mobile Sales Force Automation (SFA) with next-best-SKU prompts",
      "Cloud Distributor Management System (DMS) integrated with core ERP",
      "Automated shelf Image Recognition for modern and top general trade stores",
    ],
    solutions: [
      {
        solution: "SFAI",
        priority: "Primary",
        rationale: "Optimizes daily field rep beats and guides cross-SKU pitching per outlet.",
      },
      {
        solution: "DMS",
        priority: "Primary",
        rationale: "Provides real-time secondary sell-out visibility and automates trade claim validation.",
      },
      {
        solution: "Image Recognition",
        priority: "Secondary",
        rationale: "Audits ambient packaged shelf share and out-of-stocks from store photos.",
      },
      {
        solution: "AI Analyst",
        priority: "Secondary",
        rationale: "Surfaces territory velocity anomalies and scheme ROI without manual BI lag.",
      },
    ],
    personas: [
      { role: "Chief Sales Officer", rationale: "Owns numeric distribution expansion and rep productivity targets." },
      { role: "Head of Distribution", rationale: "Manages secondary stockist health and claim settlement cycles." },
      { role: "Head of Trade Marketing", rationale: "Governs shelf visibility and promotional scheme ROI." },
    ],
  },
  Beverages: {
    portfolio: ["Ready-to-Drink (RTD) Teas & Coffees", "Bottled Water & Hydration", "Functional & Fruit Beverages"],
    distribution:
      "High-frequency route-to-market combining chilled modern trade, convenience, HoReCa, and general trade wholesalers.",
    challenges: [
      "Retail execution gaps in cooler purity, chilled facings, and peak-season out-of-stocks",
      "Retailer digital ordering friction for frequent off-cycle beverage replenishment",
      "Salesforce productivity issues during summer/festive demand surges",
    ],
    techReqs: [
      "Computer-vision cooler & shelf recognition for immediate OOS detection",
      "Conversational/eB2B ordering portal routed through local beverage distributors",
      "Dynamic weather-aware territory beat planning",
    ],
    solutions: [
      {
        solution: "Image Recognition",
        priority: "Primary",
        rationale: "Automates beverage cooler purity checks and facing share verification.",
      },
      {
        solution: "eB2B",
        priority: "Primary",
        rationale: "Captures high-frequency off-cycle hydration restocks directly from retailers.",
      },
      {
        solution: "SCAI",
        priority: "Secondary",
        rationale: "Sends proactive reorder nudges ahead of peak weekend/seasonal depletion.",
      },
      {
        solution: "SFAI",
        priority: "Secondary",
        rationale: "Streamlines high-volume beverage van and pre-seller beat execution.",
      },
    ],
    personas: [
      { role: "VP Sales", rationale: "Accountable for seasonal outlet billing and cooler execution." },
      { role: "Head of Trade Marketing", rationale: "Focuses on chiller share-of-shelf and promo visibility." },
      { role: "Head of Digital Transformation", rationale: "Drives digital reorder adoption across fragmented outlets." },
    ],
  },
  Dairy: {
    portfolio: ["Fresh Milk & Curd", "Cultured Butter & Cheese", "UHT Dairy & Ice Cream"],
    distribution:
      "Time-critical cold-chain depots and daily direct-store-delivery (DSD) routes alongside ambient UHT distributors.",
    challenges: [
      "Distributor management complexity around daily perishable cold-chain inventory and expiry returns",
      "Retailer digital ordering speed required before early-morning route dispatch cutoffs",
      "Retail execution gaps in branded ice-cream and chiller cabinet stock availability",
    ],
    techReqs: [
      "Fast mobile/conversational pre-order capture synced to cold-chain dispatch",
      "Real-time DMS freshness & batch-age tracking across depots",
      "Freezer/chiller computer-vision compliance auditing",
    ],
    solutions: [
      {
        solution: "DMS",
        priority: "Primary",
        rationale: "Controls cold-chain secondary stock, batch freshness, and depot replenishment.",
      },
      {
        solution: "eB2B",
        priority: "Primary",
        rationale: "Enables frictionless daily morning dairy quantity adjustments by retailers.",
      },
      {
        solution: "Image Recognition",
        priority: "Secondary",
        rationale: "Verifies dairy chiller & ice-cream cabinet SKU availability and compliance.",
      },
      {
        solution: "AI Analyst",
        priority: "Secondary",
        rationale: "Balances route drop sizes to cut spoilage write-offs and stock-outs.",
      },
    ],
    personas: [
      { role: "Head of Distribution", rationale: "Leads cold-chain dispatch accuracy and spoilage minimization." },
      { role: "Chief Commercial Officer", rationale: "Balances fresh volume vs. higher-margin cheese/ice-cream mix." },
      { role: "CIO", rationale: "Integrates high-frequency DSD order telemetry back into core ERP." },
    ],
  },
  "Personal care": {
    portfolio: ["Hair & Skin Care", "Personal Wash & Grooming", "Specialty Naturals & Oral Care"],
    distribution:
      "Balanced penetration across neighborhood grocers, pharmacies/chemists, cosmetic outlets, and modern beauty retail.",
    challenges: [
      "Retailer engagement and missed sales opportunities on higher-margin skincare/grooming variants",
      "Sales representative development to articulate multi-benefit product pitches across chemists and kiranas",
      "Retail execution gaps on eye-level shelf facings and tester displays",
    ],
    techReqs: [
      "AI-guided cross-sell & assortment recommendations tailored by outlet channel (chemist vs. grocer)",
      "Frontline AI coaching nudges for new brand launches",
      "Automated shelf-share & competitor price auditing",
    ],
    solutions: [
      {
        solution: "SCAI",
        priority: "Primary",
        rationale: "Automates personalized cross-sell nudges for long-tail chemist and general trade outlets.",
      },
      {
        solution: "AI Sales Coach",
        priority: "Primary",
        rationale: "Equips field reps with outlet-specific talking points for premium SKU expansion.",
      },
      {
        solution: "Image Recognition",
        priority: "Secondary",
        rationale: "Tracks shelf facings across crowded personal care categories.",
      },
      {
        solution: "SFAI",
        priority: "Secondary",
        rationale: "Segments chemist vs. kirana beats with tailored order workflows.",
      },
    ],
    personas: [
      { role: "Chief Sales Officer", rationale: "Targets premium assortment penetration across retail tiers." },
      { role: "Head of Trade Marketing", rationale: "Optimizes category displays and scheme spend across channels." },
      { role: "VP Sales", rationale: "Lifts rep capability to pitch higher-margin personal care lines." },
    ],
  },
  "Home care": {
    portfolio: ["Laundry Detergents & Fabric Care", "Dishwash Liquids & Bars", "Surface & Household Cleaners"],
    distribution:
      "High-volume wholesale & general trade distributors balancing low-unit-price sachets with larger modern-trade packs.",
    challenges: [
      "Distributor management complexity managing bulk low-margin packs alongside trade schemes",
      "Salesforce productivity issues maximizing lines-per-bill across competitive general trade",
      "Sales analytics gaps tracking scheme leakage between wholesale and retail tiers",
    ],
    techReqs: [
      "Automated DMS scheme & claim reconciliation engine",
      "SFA beat optimization & bundle-selling prompts",
      "Commercial AI analytics over distributor & scheme ROI",
    ],
    solutions: [
      {
        solution: "DMS",
        priority: "Primary",
        rationale: "Eliminates claim disputes and tracks stockist secondary movement accurately.",
      },
      {
        solution: "SFAI",
        priority: "Primary",
        rationale: "Boosts rep strike rate and multi-category home-care bundle adoption.",
      },
      {
        solution: "AI Analyst",
        priority: "Secondary",
        rationale: "Detects trade promotion leakage and wholesale price undercutting early.",
      },
      {
        solution: "eB2B",
        priority: "Secondary",
        rationale: "Streamlines repeat bulk home-care replenishment for high-turnover outlets.",
      },
    ],
    personas: [
      { role: "Chief Commercial Officer", rationale: "Protects gross-to-net margins across promotional home-care tiers." },
      { role: "Head of Distribution", rationale: "Requires clean secondary stock and claim governance." },
      { role: "CIO", rationale: "Seeks unified DMS-ERP data pipelines across regional stockists." },
    ],
  },
  "Snacks and confectionery": {
    portfolio: ["Savoury & Extruded Snacks", "Biscuits & Wafers", "Sugar & Chocolate Confectionery"],
    distribution:
      "Ultra-wide numeric distribution across general trade, impulse kiosks, transit points, and modern trade via super-stockists.",
    challenges: [
      "Salesforce productivity issues covering vast long-tail impulse and rural retail outlets",
      "Retailer engagement and missed sales opportunities between weekly rep visits",
      "Retail execution gaps on checkout counter hangers, jars, and impulse displays",
    ],
    techReqs: [
      "High-throughput mobile SFA with offline resilience and beat intelligence",
      "Conversational AI sales agent for long-tail outlet reorder automation",
      "Image Recognition for impulse hanger and checkout visibility audits",
    ],
    solutions: [
      {
        solution: "SFAI",
        priority: "Primary",
        rationale: "Maximizes productive daily outlet visits across massive general trade universes.",
      },
      {
        solution: "SCAI",
        priority: "Primary",
        rationale: "Engages long-tail impulse retailers automatically between field visits.",
      },
      {
        solution: "Image Recognition",
        priority: "Secondary",
        rationale: "Verifies countertop jar and hanging strip compliance in seconds.",
      },
      {
        solution: "AI Sales Coach",
        priority: "Secondary",
        rationale: "Accelerates ramp-up for large frontline snack sales teams.",
      },
    ],
    personas: [
      { role: "Chief Sales Officer", rationale: "Focuses on active outlet expansion and impulse drop frequency." },
      { role: "VP Sales", rationale: "Drives frontline strike rate and new-flavour rollout speed." },
      { role: "Head of Digital Transformation", rationale: "Scales conversational ordering to underserved tail outlets." },
    ],
  },
  "Consumer staples": {
    portfolio: ["Edible Oils & Grains", "Spices, Condiments & Masalas", "Everyday Pantry Essentials"],
    distribution:
      "Hybrid commodity wholesale and branded FMCG distributor channels serving kiranas, traditional grocers, and supermarkets.",
    challenges: [
      "Distributor management complexity separating branded secondary sell-out from wholesale trading",
      "Salesforce productivity issues shifting reps from staple order-taking to value-added SKU selling",
      "Sales analytics gaps tracking regional price elasticity and stockist fill rates",
    ],
    techReqs: [
      "Unified DMS for multi-tier stockist and wholesale visibility",
      "Guided SFA prompts prioritizing high-margin packaged staples",
      "Natural-language AI commercial analytics for regional leadership",
    ],
    solutions: [
      {
        solution: "DMS",
        priority: "Primary",
        rationale: "Creates clear secondary visibility across wholesale-heavy staple networks.",
      },
      {
        solution: "SFAI",
        priority: "Primary",
        rationale: "Nudges reps to attach higher-margin spice/packaged SKUs to staple orders.",
      },
      {
        solution: "AI Analyst",
        priority: "Secondary",
        rationale: "Delivers rapid regional margin and volume diagnostics.",
      },
      {
        solution: "eB2B",
        priority: "Secondary",
        rationale: "Simplifies frequent staple restocking for neighborhood grocers.",
      },
    ],
    personas: [
      { role: "Chief Commercial Officer", rationale: "Drives mix shift toward value-added branded staples." },
      { role: "Head of Distribution", rationale: "Manages wholesale/distributor channel conflict and stock visibility." },
      { role: "CTO", rationale: "Modernizes legacy order-management workflows with scalable AI analytics." },
    ],
  },
};

function buildDeterministicFallback(input: ResearchInput): AccountResearchResult {
  const normalizedUrl = normalizeWebsiteUrl(input.website);
  const exclusion = checkExcludedCustomer(input.companyName, normalizedUrl);
  const template = INDUSTRY_TEMPLATES[input.industry];

  const sourceUrls: SourceReference[] = [
    {
      label: `${input.companyName} Corporate Website (User Supplied)`,
      url: normalizedUrl,
      verification: "public_url",
    },
  ];

  return {
    companyName: input.companyName,
    website: normalizedUrl,
    country: input.country,
    industry: input.industry,
    generatedAt: new Date().toISOString(),
    mode: "deterministic_fallback",
    isAiHypothesis: true,
    exclusionCheck: exclusion.isExcluded
      ? {
          isExcluded: true,
          matchedReference: exclusion.matchedReference,
          note: exclusion.reason,
        }
      : { isExcluded: false },
    businessOverview: `${input.companyName} operates in the ${input.industry.toLowerCase()} sector in ${input.country} (${normalizedUrl}). Note: This structured brief is a deterministic GTM working hypothesis generated without live web scraping; verify corporate specifics via official filings and public disclosures.`,
    productPortfolio: template.portfolio,
    distributionStrategy: `Working Hypothesis for ${input.country}: ${template.distribution}`,
    potentialOperationalChallenges: template.challenges,
    likelyTechnologyRequirements: template.techReqs,
    relevantBuyerPersonas: template.personas,
    potentialSalescodeSolutionFit: template.solutions.map((s) => ({
      solution: s.solution,
      fitRationale: s.rationale,
      priority: s.priority,
    })),
    suggestedBusinessProposition: `Position an integrated ${template.solutions[0].solution} + ${template.solutions[1].solution} pilot for ${input.companyName} in ${input.country} aimed at lifting outlet productivity, tightening secondary distributor visibility, and capturing incremental basket value without disrupting distributor relationships.`,
    sourceUrls,
  };
}

export async function generateAccountResearch(
  input: ResearchInput
): Promise<AccountResearchResult> {
  const normalizedUrl = normalizeWebsiteUrl(input.website);
  const exclusion = checkExcludedCustomer(input.companyName, normalizedUrl);

  const apiKey = process.env.LLM_API_KEY || process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return buildDeterministicFallback(input);
  }

  const baseUrl = (process.env.LLM_API_BASE_URL || "https://api.openai.com/v1").replace(/\/+$/, "");
  const model = process.env.LLM_MODEL || "gpt-4o-mini";

  const systemPrompt = [
    "You are an enterprise B2B GTM research analyst specializing in FMCG/CPG route-to-market software (SFAI, DMS, eB2B, Image Recognition, SCAI, AI Sales Coach, AI Analyst).",
    "Return ONLY valid JSON matching the requested schema.",
    "CRITICAL COMPLIANCE RULES:",
    "1. Never fabricate named individual employees or personal contact details.",
    "2. Never present unverified operational assumptions as verified facts—explicitly phrase operational challenges and tech needs as hypotheses.",
    "3. Only include sourceUrls that are real corporate URLs provided or clearly marked 'unverified_hypothesis'.",
  ].join("\n");

  const userPrompt = `Generate structured GTM account research JSON for:
Company Name: ${input.companyName}
Website: ${normalizedUrl}
Country: ${input.country}
Industry: ${input.industry}

JSON keys required:
- businessOverview (string)
- productPortfolio (string[])
- distributionStrategy (string)
- potentialOperationalChallenges (string[], >=3)
- likelyTechnologyRequirements (string[], >=3)
- relevantBuyerPersonas ({ role: one of ["Chief Sales Officer","Chief Commercial Officer","VP Sales","Head of Distribution","Head of Trade Marketing","CIO","CTO","Head of Digital Transformation"], rationale: string }[])
- potentialSalescodeSolutionFit ({ solution: one of ["SFAI","DMS","eB2B","Image Recognition","SCAI","AI Sales Coach","AI Analyst"], fitRationale: string, priority: "Primary" | "Secondary" }[])
- suggestedBusinessProposition (string)
- sourceUrls ({ label: string, url: string, verification: "public_url" | "unverified_hypothesis" }[])`;

  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    if (!response.ok) {
      return buildDeterministicFallback(input);
    }

    const payload = await response.json();
    const rawContent = payload?.choices?.[0]?.message?.content;
    if (!rawContent || typeof rawContent !== "string") {
      return buildDeterministicFallback(input);
    }

    const parsedJson = JSON.parse(rawContent);
    const validated = LlmResearchOutputSchema.safeParse(parsedJson);
    if (!validated.success) {
      return buildDeterministicFallback(input);
    }

    return {
      companyName: input.companyName,
      website: normalizedUrl,
      country: input.country,
      industry: input.industry,
      generatedAt: new Date().toISOString(),
      mode: "llm_api",
      isAiHypothesis: true,
      exclusionCheck: exclusion.isExcluded
        ? {
            isExcluded: true,
            matchedReference: exclusion.matchedReference,
            note: exclusion.reason,
          }
        : { isExcluded: false },
      ...validated.data,
      sourceUrls:
        validated.data.sourceUrls && validated.data.sourceUrls.length > 0
          ? validated.data.sourceUrls
          : [
              {
                label: `${input.companyName} Corporate Website`,
                url: normalizedUrl,
                verification: "public_url",
              },
            ],
    };
  } catch {
    return buildDeterministicFallback(input);
  }
}
