"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  Building2,
  Download,
  ExternalLink,
  Plus,
  Search,
  ShieldAlert,
  Upload,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input, Select, Textarea } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useMarketPilot } from "@/context/marketpilot-store";
import { checkExcludedCustomer, EXCLUDED_EXISTING_CUSTOMERS } from "@/lib/exclusions";
import { accountsToCsv, parseAccountsCsv } from "@/lib/scoring-engine";
import type { Account, ComplexityLevel, IndustryCategory, SalesOpsMaturity } from "@/lib/types";
import { formatDate } from "@/lib/utils";

const INDUSTRIES: IndustryCategory[] = [
  "Packaged food",
  "Beverages",
  "Dairy",
  "Personal care",
  "Home care",
  "Snacks and confectionery",
  "Consumer staples",
];

function AccountsDatabaseContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";

  const { accounts, scoreMap, addAccount, importAccounts } = useMarketPilot();

  const [query, setQuery] = useState(initialQuery);
  const [industryFilter, setIndustryFilter] = useState<string>("All");
  const [countryFilter, setCountryFilter] = useState<string>("All");
  const [verificationFilter, setVerificationFilter] = useState<string>("All");

  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);

  // Add account state
  const [newName, setNewName] = useState("");
  const [newWebsite, setNewWebsite] = useState("");
  const [newHq, setNewHq] = useState("");
  const [newCountry, setNewCountry] = useState("India");
  const [newIndustry, setNewIndustry] = useState<IndustryCategory>("Packaged food");
  const [newCategories, setNewCategories] = useState("Packaged Snacks, Pantry Staples");
  const [newOverview, setNewOverview] = useState("");
  const [newDistModel, setNewDistModel] = useState("Multi-tier general trade distributors");
  const [newComplexity, setNewComplexity] = useState<ComplexityLevel>("High");
  const [newMaturity, setNewMaturity] = useState<SalesOpsMaturity>("Developing");
  const [addError, setAddError] = useState<string | null>(null);

  // CSV Import state
  const [csvInput, setCsvInput] = useState("");
  const [importSummary, setImportSummary] = useState<{
    importedCount: number;
    excludedRows: { companyName: string; reason: string }[];
    errors: string[];
  } | null>(null);

  const countries = useMemo(
    () => Array.from(new Set(accounts.map((a) => a.country))).sort(),
    [accounts]
  );

  const filteredAccounts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return accounts.filter((a) => {
      if (industryFilter !== "All" && a.industry !== industryFilter) return false;
      if (countryFilter !== "All" && a.country !== countryFilter) return false;
      if (
        verificationFilter !== "All" &&
        a.researchVerificationStatus !== verificationFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        a.companyName.toLowerCase().includes(q) ||
        a.country.toLowerCase().includes(q) ||
        a.industry.toLowerCase().includes(q) ||
        a.productCategories.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [accounts, query, industryFilter, countryFilter, verificationFilter]);

  const liveExclusionCheck = useMemo(
    () => checkExcludedCustomer(newName, newWebsite),
    [newName, newWebsite]
  );

  const handleExportCsv = () => {
    const csv = accountsToCsv(filteredAccounts);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `marketpilot-accounts-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleCreateAccount = (e: React.FormEvent) => {
    e.preventDefault();
    setAddError(null);
    if (!newName.trim() || !newWebsite.trim()) {
      setAddError("Company name and website are required.");
      return;
    }

    const account: Account = {
      id: `acc-user-${Date.now()}`,
      companyName: newName.trim(),
      website: newWebsite.startsWith("http") ? newWebsite.trim() : `https://${newWebsite.trim()}`,
      headquarters: newHq.trim() || newCountry,
      country: newCountry.trim() || "India",
      region: "Global",
      industry: newIndustry,
      productCategories: newCategories.split(",").map((s) => s.trim()).filter(Boolean),
      businessOverview:
        newOverview.trim() ||
        `User-added FMCG/CPG prospect in ${newCountry} operating within ${newIndustry}.`,
      distributionModel: newDistModel.trim(),
      estimatedRetailFootprint: "Not sourced (User-added record)",
      distributionComplexity: newComplexity,
      salesOperationsMaturity: newMaturity,
      potentialBusinessChallenges: [
        "Distributor management complexity",
        "Salesforce productivity issues",
      ],
      sourceUrls: [
        {
          label: "User Supplied Website",
          url: newWebsite.startsWith("http") ? newWebsite.trim() : `https://${newWebsite.trim()}`,
          verification: "public_url",
        },
      ],
      researchVerificationStatus: "Partially Verified",
      isSimulatedRecord: true,
      simulatedMetricsNote: "User-entered account; ICP scoring inputs initialized cleanly.",
      lastUpdatedDate: new Date().toISOString().slice(0, 10),
      icpInputs: {
        industryFit: 84,
        companyScale: 74,
        retailDistributionFootprint: newComplexity === "Very High" ? 90 : newComplexity === "High" ? 80 : 65,
        distributorComplexity: newComplexity === "Very High" ? 90 : newComplexity === "High" ? 80 : 65,
        geographicPresence: 72,
        skuComplexity: 76,
        fieldSalesforceRequirements: 78,
        digitalTransformationReadiness: newMaturity === "Advanced" ? 86 : 68,
        potentialValueOfAutomation: 80,
      },
    };

    const res = addAccount(account);
    if (!res.ok) {
      setAddError(res.error ?? "Account blocked by exclusion policy.");
      return;
    }

    setAddModalOpen(false);
    setNewName("");
    setNewWebsite("");
    setNewHq("");
    setNewOverview("");
  };

  const handleRunImport = () => {
    const report = parseAccountsCsv(csvInput);
    const importedCount = importAccounts(report.importedAccounts);
    setImportSummary({
      importedCount,
      excludedRows: report.excludedRows,
      errors: report.errors,
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCsvInput(String(reader.result ?? ""));
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Enterprise Account Database
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            {accounts.length} structured FMCG/CPG accounts across 7 verticals. Public records &amp; clearly labelled Fictional Demo Records.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setImportModalOpen(true)}>
            <Upload className="h-3.5 w-3.5" />
            CSV Import
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportCsv}>
            <Download className="h-3.5 w-3.5" />
            CSV Export
          </Button>
          <Button variant="primary" size="sm" onClick={() => setAddModalOpen(true)}>
            <Plus className="h-3.5 w-3.5" />
            Add Prospect
          </Button>
        </div>
      </div>

      {/* Compliance Guard Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs">
        <div className="flex items-center gap-2.5 text-slate-700">
          <ShieldAlert className="h-4 w-4 shrink-0 text-[#1D4ED8]" />
          <span>
            <strong>Reference Exclusion Guard:</strong> Existing Salescode.ai references (
            {EXCLUDED_EXISTING_CUSTOMERS.map((c) => c.canonicalName).join(", ")}) are automatically blocked from prospect lists and CSV imports.
          </span>
        </div>
        <Badge variant="outline">{filteredAccounts.length} shown</Badge>
      </div>

      {/* Filter Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search company, SKU, country..."
                className="pl-8 text-xs"
              />
            </div>

            <Select
              value={industryFilter}
              onChange={(e) => setIndustryFilter(e.target.value)}
              className="text-xs"
            >
              <option value="All">All Industries (7)</option>
              {INDUSTRIES.map((ind) => (
                <option key={ind} value={ind}>
                  {ind}
                </option>
              ))}
            </Select>

            <Select
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
              className="text-xs"
            >
              <option value="All">All Countries</option>
              {countries.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>

            <Select
              value={verificationFilter}
              onChange={(e) => setVerificationFilter(e.target.value)}
              className="text-xs"
            >
              <option value="All">All Verification Statuses</option>
              <option value="Verified Public Profile">Verified Public Profile</option>
              <option value="Partially Verified">Partially Verified</option>
              <option value="Fictional Demo Record">Fictional Demo Record</option>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Enterprise Account Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Company</TableHead>
                <TableHead>Country / HQ</TableHead>
                <TableHead>Industry</TableHead>
                <TableHead>Distribution Complexity</TableHead>
                <TableHead>Sales Ops Maturity</TableHead>
                <TableHead>ICP Score</TableHead>
                <TableHead>Verification</TableHead>
                <TableHead>Updated</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAccounts.map((acc) => {
                const score = scoreMap[acc.id];
                const tierVariant =
                  score?.tier === "Tier 1"
                    ? "tier1"
                    : score?.tier === "Tier 2"
                    ? "tier2"
                    : "tier3";
                const verifVariant =
                  acc.researchVerificationStatus === "Verified Public Profile"
                    ? "blue"
                    : acc.researchVerificationStatus === "Fictional Demo Record"
                    ? "warning"
                    : "outline";

                return (
                  <TableRow
                    key={acc.id}
                    className="cursor-pointer"
                    onClick={() => setSelectedAccount(acc)}
                  >
                    <TableCell>
                      <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                        <Building2 className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <span>{acc.companyName}</span>
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-400 truncate max-w-[220px]">
                        {acc.productCategories.slice(0, 3).join(" · ")}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-slate-800">{acc.country}</div>
                      <div className="text-[11px] text-slate-400">{acc.headquarters}</div>
                    </TableCell>
                    <TableCell>{acc.industry}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          acc.distributionComplexity === "Very High" ||
                          acc.distributionComplexity === "High"
                            ? "navy"
                            : "outline"
                        }
                      >
                        {acc.distributionComplexity}
                      </Badge>
                    </TableCell>
                    <TableCell>{acc.salesOperationsMaturity}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-semibold text-slate-900 tabular-nums">
                          {score?.totalScore ?? "—"}
                        </span>
                        {score && <Badge variant={tierVariant}>{score.tier}</Badge>}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={verifVariant}>
                        {acc.researchVerificationStatus}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-slate-500 tabular-nums">
                      {formatDate(acc.lastUpdatedDate)}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Account Detail Drawer/Modal */}
      <Dialog
        open={Boolean(selectedAccount)}
        onClose={() => setSelectedAccount(null)}
        title={selectedAccount?.companyName ?? ""}
        subtitle={
          selectedAccount
            ? `${selectedAccount.industry} · ${selectedAccount.headquarters}, ${selectedAccount.country}`
            : undefined
        }
        maxWidthClass="max-w-3xl"
      >
        {selectedAccount && (
          <div className="space-y-5 text-xs text-slate-700">
            {selectedAccount.isSimulatedRecord && (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-amber-900 flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <div>
                  <strong>Fictional / Simulated Demonstration Record:</strong>{" "}
                  {selectedAccount.simulatedMetricsNote}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-slate-200 p-3 bg-slate-50/70">
                <div className="text-[10px] uppercase tracking-wider text-slate-500">
                  ICP Fit Score
                </div>
                <div className="mt-1 text-xl font-semibold text-slate-900 font-mono tabular-nums">
                  {scoreMap[selectedAccount.id]?.totalScore ?? "—"} / 100
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 p-3 bg-slate-50/70">
                <div className="text-[10px] uppercase tracking-wider text-slate-500">
                  Distribution Complexity
                </div>
                <div className="mt-1 text-sm font-semibold text-slate-900">
                  {selectedAccount.distributionComplexity}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 p-3 bg-slate-50/70">
                <div className="text-[10px] uppercase tracking-wider text-slate-500">
                  Sales Ops Maturity
                </div>
                <div className="mt-1 text-sm font-semibold text-slate-900">
                  {selectedAccount.salesOperationsMaturity}
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-slate-900 mb-1">Business Overview</h4>
              <p className="leading-relaxed text-slate-600">
                {selectedAccount.businessOverview}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <h4 className="font-semibold text-slate-900 mb-1">Distribution Model</h4>
                <p className="text-slate-600">{selectedAccount.distributionModel}</p>
                <p className="mt-2 text-[11px] text-slate-500">
                  <strong>Footprint Note:</strong> {selectedAccount.estimatedRetailFootprint}
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 mb-1">Product Categories</h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedAccount.productCategories.map((cat) => (
                    <Badge key={cat} variant="outline">
                      {cat}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-slate-900 mb-1.5">
                Potential Business Challenges &amp; Solution Fit
              </h4>
              <ul className="list-disc pl-4 space-y-1 text-slate-600">
                {selectedAccount.potentialBusinessChallenges.map((ch) => (
                  <li key={ch}>{ch}</li>
                ))}
              </ul>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {scoreMap[selectedAccount.id]?.recommendedSolutions
                  .slice(0, 3)
                  .map((sol) => (
                    <Badge key={sol.code} variant="blue">
                      {sol.code} ({sol.relevanceScore}%)
                    </Badge>
                  ))}
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-slate-900 mb-1.5">Source URLs</h4>
              {selectedAccount.sourceUrls.length > 0 ? (
                <div className="space-y-1">
                  {selectedAccount.sourceUrls.map((src) => (
                    <a
                      key={src.url}
                      href={src.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-[#1D4ED8] hover:underline mr-4"
                    >
                      <span>{src.label}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500">
                  No external source URLs — Fictional Demo Record.
                </p>
              )}
              <p className="mt-2 text-[11px] text-slate-400">
                {selectedAccount.simulatedMetricsNote}
              </p>
            </div>
          </div>
        )}
      </Dialog>

      {/* Add Prospect Modal */}
      <Dialog
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add Target FMCG Account"
        subtitle="Automatically screened against the 12 excluded Salescode.ai reference customers"
      >
        <form onSubmit={handleCreateAccount} className="space-y-3.5 text-xs">
          {liveExclusionCheck.isExcluded && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-rose-800">
              <strong>Blocked by Exclusion Policy:</strong> {liveExclusionCheck.reason}
            </div>
          )}
          {addError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-rose-800">
              {addError}
            </div>
          )}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="font-medium text-slate-700">Company Name *</label>
              <Input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g., Keventer Agro"
                className="mt-1"
              />
            </div>
            <div>
              <label className="font-medium text-slate-700">Website *</label>
              <Input
                value={newWebsite}
                onChange={(e) => setNewWebsite(e.target.value)}
                placeholder="https://example.com"
                className="mt-1"
              />
            </div>
            <div>
              <label className="font-medium text-slate-700">Headquarters</label>
              <Input
                value={newHq}
                onChange={(e) => setNewHq(e.target.value)}
                placeholder="City, Region"
                className="mt-1"
              />
            </div>
            <div>
              <label className="font-medium text-slate-700">Country</label>
              <Input
                value={newCountry}
                onChange={(e) => setNewCountry(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <label className="font-medium text-slate-700">Industry</label>
              <Select
                value={newIndustry}
                onChange={(e) => setNewIndustry(e.target.value as IndustryCategory)}
                className="mt-1"
              >
                {INDUSTRIES.map((ind) => (
                  <option key={ind} value={ind}>
                    {ind}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="font-medium text-slate-700">Distribution Complexity</label>
              <Select
                value={newComplexity}
                onChange={(e) => setNewComplexity(e.target.value as ComplexityLevel)}
                className="mt-1"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Very High">Very High</option>
              </Select>
            </div>
            <div>
              <label className="font-medium text-slate-700">Sales Ops Maturity</label>
              <Select
                value={newMaturity}
                onChange={(e) => setNewMaturity(e.target.value as SalesOpsMaturity)}
                className="mt-1"
              >
                <option value="Nascent">Nascent</option>
                <option value="Developing">Developing</option>
                <option value="Established">Established</option>
                <option value="Advanced">Advanced</option>
              </Select>
            </div>
            <div>
              <label className="font-medium text-slate-700">Product Categories</label>
              <Input
                value={newCategories}
                onChange={(e) => setNewCategories(e.target.value)}
                className="mt-1"
              />
            </div>
          </div>
          <div>
            <label className="font-medium text-slate-700">Distribution Model</label>
            <Input
              value={newDistModel}
              onChange={(e) => setNewDistModel(e.target.value)}
              className="mt-1"
            />
          </div>
          <div>
            <label className="font-medium text-slate-700">Business Overview</label>
            <Textarea
              value={newOverview}
              onChange={(e) => setNewOverview(e.target.value)}
              placeholder="Concise summary of product focus and trade reach..."
              className="mt-1"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={liveExclusionCheck.isExcluded}>
              Save Prospect
            </Button>
          </div>
        </form>
      </Dialog>

      {/* CSV Import Modal */}
      <Dialog
        open={importModalOpen}
        onClose={() => {
          setImportModalOpen(false);
          setImportSummary(null);
        }}
        title="Import Prospect Dataset (CSV)"
        subtitle="Upload or paste CSV rows. Excluded reference customers are screened automatically."
      >
        <div className="space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 border border-slate-200 p-3">
            <span className="text-slate-600">
              Required column: <code>companyName</code>. Optional: <code>website, headquarters, country, industry, distributionComplexity</code>
            </span>
            <input type="file" accept=".csv,text/csv" onChange={handleFileUpload} className="text-xs" />
          </div>
          <Textarea
            rows={7}
            value={csvInput}
            onChange={(e) => setCsvInput(e.target.value)}
            placeholder={`companyName,website,country,industry,distributionComplexity\nExample Foods Ltd,https://examplefoods.com,India,Packaged food,High`}
            className="font-mono text-[11px]"
          />
          {importSummary && (
            <div className="rounded-lg border border-slate-200 p-3 space-y-1.5 bg-slate-50">
              <div className="font-semibold text-emerald-700">
                Imported {importSummary.importedCount} eligible account(s).
              </div>
              {importSummary.excludedRows.length > 0 && (
                <div className="text-rose-700">
                  Blocked {importSummary.excludedRows.length} excluded reference account(s):{" "}
                  {importSummary.excludedRows.map((r) => r.companyName).join(", ")}
                </div>
              )}
              {importSummary.errors.length > 0 && (
                <div className="text-amber-700">{importSummary.errors.join(" | ")}</div>
              )}
            </div>
          )}
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                setCsvInput(
                  `companyName,website,headquarters,country,industry,distributionComplexity,salesOperationsMaturity\nKeventer Agro Demo,https://keventer-demo.example.com,Kolkata,India,Dairy,High,Developing\nPepsiCo,https://pepsico.com,Purchase,United States,Beverages,Very High,Advanced`
                )
              }
            >
              Load Sample CSV (Includes Excluded Test)
            </Button>
            <Button type="button" variant="primary" onClick={handleRunImport}>
              Validate &amp; Import
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}

export default function AccountsDatabasePage() {
  return (
    <Suspense fallback={<div className="p-6 text-xs text-slate-500">Loading account database...</div>}>
      <AccountsDatabaseContent />
    </Suspense>
  );
}
