export interface ExcludedCustomerEntry {
  canonicalName: string;
  aliases: string[];
  domains: string[];
}

/**
 * Mandatory exclusion list of existing Salescode.ai customer references.
 * These companies must NEVER appear in prospect recommendations, seeded prospects,
 * CSV imports, or AI research prospect lists.
 */
export const EXCLUDED_EXISTING_CUSTOMERS: ExcludedCustomerEntry[] = [
  {
    canonicalName: "Coca-Cola",
    aliases: ["coca-cola", "coca cola", "the coca-cola company", "hindustan coca-cola", "coke"],
    domains: ["coca-cola.com", "coca-colacompany.com", "hccb.in"],
  },
  {
    canonicalName: "ITC",
    aliases: ["itc", "itc limited", "itc ltd"],
    domains: ["itcportal.com", "itcstore.in"],
  },
  {
    canonicalName: "PepsiCo",
    aliases: ["pepsico", "pepsi", "pepsico india", "frito-lay", "frito lay"],
    domains: ["pepsico.com", "pepsicoindia.co.in"],
  },
  {
    canonicalName: "Colgate",
    aliases: ["colgate", "colgate-palmolive", "colgate palmolive"],
    domains: ["colgatepalmolive.com", "colgate.com", "colgatepalmolive.co.in"],
  },
  {
    canonicalName: "Johnson & Johnson",
    aliases: ["johnson & johnson", "johnson and johnson", "j&j", "kenvue"],
    domains: ["jnj.com", "kenvue.com"],
  },
  {
    canonicalName: "P&G",
    aliases: ["p&g", "procter & gamble", "procter and gamble", "procter & gamble hygiene"],
    domains: ["pg.com", "us.pg.com", "in.pg.com"],
  },
  {
    canonicalName: "Mondelez",
    aliases: ["mondelez", "mondelez international", "cadbury", "mondelez india"],
    domains: ["mondelezinternational.com", "mondelez.com"],
  },
  {
    canonicalName: "Mars",
    aliases: ["mars", "mars incorporated", "mars wrigley", "mars petcare"],
    domains: ["mars.com"],
  },
  {
    canonicalName: "Reckitt",
    aliases: ["reckitt", "reckitt benckiser", "rb health"],
    domains: ["reckitt.com"],
  },
  {
    canonicalName: "Perfetti",
    aliases: ["perfetti", "perfetti van melle"],
    domains: ["perfettivanmelle.com", "perfettivanmelle.in"],
  },
  {
    canonicalName: "BATA",
    aliases: ["bata", "bata india", "bata corporation"],
    domains: ["bata.com", "bata.in", "thebatacompany.com"],
  },
  {
    canonicalName: "Pladis",
    aliases: ["pladis", "pladis global", "ulker", "mcvities", "mcvitie's"],
    domains: ["pladisglobal.com"],
  },
];

export interface ExclusionCheckResult {
  isExcluded: boolean;
  matchedReference?: string;
  reason?: string;
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/https?:\/\//g, "")
    .replace(/^www\./g, "")
    .trim();
}

function extractHostname(website: string): string {
  const cleaned = normalizeText(website);
  const slashIdx = cleaned.indexOf("/");
  return slashIdx >= 0 ? cleaned.slice(0, slashIdx) : cleaned;
}

/**
 * Checks whether a prospective company name or website matches any of the 12
 * excluded Salescode.ai customer references.
 */
export function checkExcludedCustomer(
  companyName: string,
  website = ""
): ExclusionCheckResult {
  const normalizedName = normalizeText(companyName);
  const host = extractHostname(website);

  for (const entry of EXCLUDED_EXISTING_CUSTOMERS) {
    const aliasMatched = entry.aliases.some((alias) => {
      if (normalizedName === alias) return true;
      // Avoid false positives on short tokens like "mars" or "itc" inside unrelated words
      const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const boundaryRegex = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, "i");
      return boundaryRegex.test(normalizedName);
    });

    const domainMatched =
      host.length > 0 &&
      entry.domains.some((domain) => host === domain || host.endsWith(`.${domain}`));

    if (aliasMatched || domainMatched) {
      return {
        isExcluded: true,
        matchedReference: entry.canonicalName,
        reason: `Excluded from prospect recommendations: "${entry.canonicalName}" is an existing Salescode.ai reference customer.`,
      };
    }
  }

  return { isExcluded: false };
}
