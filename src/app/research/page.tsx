"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Save,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { useMarketPilot } from "@/context/marketpilot-store";
import type { AccountResearchResult, IndustryCategory } from "@/lib/types";

const INDUSTRIES: IndustryCategory[] = [
  "Packaged food",
  "Beverages",
  "Dairy",
  "Personal care",
  "Home care",
  "Snacks and confectionery",
  "Consumer staples",
];

export default function AiAccountResearchPage() {
  const { accounts, saveResearchToAccount } = useMarketPilot();

  const [companyName, setCompanyName] = useState("Keventer Agro");
  const [website, setWebsite] = useState("https://keventer.com");
  const [country, setCountry] = useState("India");
  const [industry, setIndustry] = useState<IndustryCategory>("Dairy");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AccountResearchResult | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleLoadFromExisting = (accountId: string) => {
    const acc = accounts.find((a) => a.id === accountId);
    if (!acc) return;
    setCompanyName(acc.companyName);
    setWebsite(acc.website);
    setCountry(acc.country);
    setIndustry(acc.industry);
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSavedNotice(false);

    try {
      const response = await fetch("/api/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ companyName, website, country, industry }),
      });

      const payload = await response.json();
      if (!response.ok) {
        setError(payload.error || "Unable to generate research brief.");
        return;
      }

      setResult(payload.research);
    } catch {
      setError("Network error calling /api/research.");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToAccountDb = () => {
    if (!result) return;
    saveResearchToAccount(result);
    setSavedNotice(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            AI Account Research Assistant
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Structured GTM dossier generator with Zod schema validation and automatic deterministic fallback when no LLM API key is configured.
          </p>
        </div>
        <Badge variant="warning">Hypotheses Explicitly Labelled</Badge>
      </div>

      {/* Input Form */}
      <Card>
        <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Generate Structured Prospect Research</CardTitle>
            <CardDescription>
              Enter company details or load an account from your database
            </CardDescription>
          </div>
          <Select
            defaultValue=""
            onChange={(e) => handleLoadFromExisting(e.target.value)}
            className="sm:w-64 text-xs"
          >
            <option value="" disabled>
              Prefill from database account...
            </option>
            {accounts.map((acc) => (
              <option key={acc.id} value={acc.id}>
                {acc.companyName}
              </option>
            ))}
          </Select>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleGenerate} className="grid grid-cols-1 gap-3 sm:grid-cols-12 items-end">
            <div className="sm:col-span-3">
              <label className="text-xs font-medium text-slate-700">Company Name</label>
              <Input
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                required
                className="mt-1 text-xs"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="text-xs font-medium text-slate-700">Corporate Website</label>
              <Input
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                required
                className="mt-1 text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-medium text-slate-700">Country</label>
              <Input
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                required
                className="mt-1 text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-medium text-slate-700">Industry</label>
              <Select
                value={industry}
                onChange={(e) => setIndustry(e.target.value as IndustryCategory)}
                className="mt-1 text-xs"
              >
                {INDUSTRIES.map((ind) => (
                  <option key={ind} value={ind}>
                    {ind}
                  </option>
                ))}
              </Select>
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" variant="primary" className="w-full" disabled={loading}>
                {loading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" />
                )}
                {loading ? "Analyzing..." : "Run Research"}
              </Button>
            </div>
          </form>

          {error && (
            <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
              {error}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Structured Research Output */}
      {result && (
        <div className="space-y-5">
          {/* Mandatory Hypothesis & Exclusion Guard Banner */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/90 p-4 text-xs text-amber-900">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <div>
                <strong>AI-Generated Working Hypothesis (Not Verified Facts):</strong>{" "}
                Operational challenges, technology stack assumptions, and buyer hypotheses must be validated via official disclosures or discovery calls.{" "}
                <span className="font-mono">
                  [Engine: {result.mode === "llm_api" ? "Configured LLM API" : "Deterministic Structured Fallback"}]
                </span>
              </div>
            </div>
            <Button
              variant={savedNotice ? "outline" : "default"}
              size="sm"
              onClick={handleSaveToAccountDb}
              disabled={result.exclusionCheck.isExcluded}
            >
              {savedNotice ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Saved to Account Database
                </>
              ) : (
                <>
                  <Save className="h-3.5 w-3.5" />
                  Save to Account Database
                </>
              )}
            </Button>
          </div>

          {result.exclusionCheck.isExcluded && (
            <div className="rounded-xl border border-rose-300 bg-rose-50 p-4 text-xs text-rose-900">
              <strong>Reference Customer Exclusion Alert:</strong> {result.exclusionCheck.note}
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <Card className="lg:col-span-6">
              <CardHeader>
                <CardTitle>Business Overview &amp; Distribution Strategy</CardTitle>
                <CardDescription>
                  {result.companyName} · {result.country} · {result.industry}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-xs">
                <div>
                  <h4 className="font-semibold text-slate-900 mb-1">Business Overview</h4>
                  <p className="text-slate-600 leading-relaxed">{result.businessOverview}</p>
                </div>
                <div>
                  <h4 className="font-semibold text-slate-900 mb-1.5">Product Portfolio</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {result.productPortfolio.map((item) => (
                      <Badge key={item} variant="outline">
                        {item}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold text-slate-900 mb-1">Distribution Strategy Hypothesis</h4>
                  <p className="text-slate-600 leading-relaxed">{result.distributionStrategy}</p>
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-6">
              <CardHeader>
                <CardTitle>Operational Challenges &amp; Technology Requirements</CardTitle>
                <CardDescription>Working GTM hypotheses for discovery validation</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-xs">
                <div>
                  <h4 className="font-semibold text-slate-900 mb-1.5">
                    Potential Operational Challenges
                  </h4>
                  <ul className="list-disc pl-4 space-y-1 text-slate-600">
                    {result.potentialOperationalChallenges.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-slate-900 mb-1.5">
                    Likely Technology Requirements
                  </h4>
                  <ul className="list-disc pl-4 space-y-1 text-slate-600">
                    {result.likelyTechnologyRequirements.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-6">
              <CardHeader>
                <CardTitle>Relevant Buyer Personas</CardTitle>
                <CardDescription>Recommended target committee roles (no fabricated contacts)</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2.5 text-xs">
                {result.relevantBuyerPersonas.map((p) => (
                  <div
                    key={p.role}
                    className="rounded-lg border border-slate-200 bg-slate-50/70 p-3"
                  >
                    <div className="font-semibold text-slate-900">{p.role}</div>
                    <p className="mt-1 text-slate-600">{p.rationale}</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="lg:col-span-6">
              <CardHeader>
                <CardTitle>Potential Solution Fit &amp; Value Proposition</CardTitle>
                <CardDescription>Salescode-inspired capability alignment</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                {result.potentialSalescodeSolutionFit.map((s) => (
                  <div
                    key={s.solution}
                    className="rounded-lg border border-slate-200 p-3 flex items-start justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge variant={s.priority === "Primary" ? "navy" : "outline"}>
                          {s.solution}
                        </Badge>
                        <span className="text-[10px] font-semibold uppercase text-slate-400">
                          {s.priority}
                        </span>
                      </div>
                      <p className="mt-1.5 text-slate-600">{s.fitRationale}</p>
                    </div>
                  </div>
                ))}
                <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3.5">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-blue-700">
                    Suggested Business Proposition
                  </div>
                  <p className="mt-1 text-slate-800 leading-relaxed">
                    {result.suggestedBusinessProposition}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Attached Source URLs</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-3 text-xs">
              {result.sourceUrls.map((src) => (
                <a
                  key={src.url}
                  href={src.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[#1D4ED8] hover:underline"
                >
                  <span>{src.label}</span>
                  <Badge variant="outline">{src.verification}</Badge>
                  <ExternalLink className="h-3 w-3" />
                </a>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
