"use client";

import React, { useMemo, useState } from "react";
import { BookmarkPlus, CheckSquare, Sparkles, Square, Trash2 } from "lucide-react";
import {
  Legend,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { ChartFrame } from "@/components/charts/chart-frame";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input, Select } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useMarketPilot } from "@/context/marketpilot-store";
import { ICP_CRITERIA_META } from "@/lib/scoring-engine";
import type { AccountScoreResult, AccountTier, IndustryCategory, SalesOpsMaturity } from "@/lib/types";

const RADAR_COLORS = ["#1D4ED8", "#059669", "#D97706", "#0F172A"];

const SHORT_RADAR_LABELS: Record<string, string> = {
  industryFit: "Industry Fit",
  companyScale: "Scale",
  retailDistributionFootprint: "Retail Reach",
  distributorComplexity: "Dist. Complexity",
  geographicPresence: "Geography",
  skuComplexity: "SKU Depth",
  fieldSalesforceRequirements: "Field Sales",
  digitalTransformationReadiness: "Digital Readiness",
  potentialValueOfAutomation: "Automation Value",
};

export default function AccountScoringPage() {
  const {
    accounts,
    scores,
    activeTemplate,
    savedViews,
    addSavedView,
    deleteSavedView,
  } = useMarketPilot();

  const [tierFilter, setTierFilter] = useState<AccountTier | "All">("All");
  const [industryFilter, setIndustryFilter] = useState<IndustryCategory | "All">("All");
  const [countryFilter, setCountryFilter] = useState<string>("All");
  const [maturityFilter, setMaturityFilter] = useState<SalesOpsMaturity | "All">("All");
  const [minScore, setMinScore] = useState<number>(0);

  const [compareIds, setCompareIds] = useState<string[]>(() =>
    scores.slice(0, 3).map((s) => s.accountId)
  );
  const [newViewName, setNewViewName] = useState("");
  const [explainerTarget, setExplainerTarget] = useState<AccountScoreResult | null>(null);

  const accountById = useMemo(() => {
    const map: Record<string, (typeof accounts)[number]> = {};
    for (const a of accounts) map[a.id] = a;
    return map;
  }, [accounts]);

  const countries = useMemo(
    () => Array.from(new Set(accounts.map((a) => a.country))).sort(),
    [accounts]
  );

  const industries = useMemo(
    () => Array.from(new Set(accounts.map((a) => a.industry))).sort(),
    [accounts]
  );

  const filteredScores = useMemo(() => {
    return scores.filter((s) => {
      const acc = accountById[s.accountId];
      if (!acc) return false;
      if (tierFilter !== "All" && s.tier !== tierFilter) return false;
      if (industryFilter !== "All" && acc.industry !== industryFilter) return false;
      if (countryFilter !== "All" && acc.country !== countryFilter) return false;
      if (maturityFilter !== "All" && acc.salesOperationsMaturity !== maturityFilter) return false;
      if (s.totalScore < minScore) return false;
      return true;
    });
  }, [scores, accountById, tierFilter, industryFilter, countryFilter, maturityFilter, minScore]);

  const toggleCompare = (accountId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(accountId)) {
        return prev.filter((id) => id !== accountId);
      }
      if (prev.length >= 4) {
        return [...prev.slice(1), accountId];
      }
      return [...prev, accountId];
    });
  };

  const comparedResults = useMemo(
    () => scores.filter((s) => compareIds.includes(s.accountId)),
    [scores, compareIds]
  );

  const radarData = useMemo(() => {
    return ICP_CRITERIA_META.map((meta) => {
      const row: Record<string, string | number> = {
        criterion: SHORT_RADAR_LABELS[meta.key] ?? meta.label,
      };
      for (const res of comparedResults) {
        const b = res.breakdown.find((x) => x.key === meta.key);
        row[res.companyName] = b?.rawInputScore ?? 0;
      }
      return row;
    });
  }, [comparedResults]);

  const applySavedView = (viewId: string) => {
    const view = savedViews.find((v) => v.id === viewId);
    if (!view) return;
    setTierFilter(view.tierFilter);
    setIndustryFilter(view.industryFilter);
    setCountryFilter(view.countryFilter);
    setMaturityFilter(view.maturityFilter);
    setMinScore(view.minScore);
  };

  const handleSaveView = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newViewName.trim()) return;
    addSavedView({
      name: newViewName.trim(),
      tierFilter,
      industryFilter,
      countryFilter,
      maturityFilter,
      minScore,
    });
    setNewViewName("");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Account Scoring &amp; Recommendation Engine
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Weighted Tier 1/2/3 prioritization under &ldquo;{activeTemplate.name}&rdquo; with explainable approach rationales and side-by-side comparison.
          </p>
        </div>
        <Badge variant="navy">
          {filteredScores.length} / {scores.length} Accounts Matched
        </Badge>
      </div>

      {/* Saved Views Bar */}
      <Card>
        <CardContent className="p-4 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mr-1">
              Saved Views:
            </span>
            {savedViews.map((view) => (
              <div
                key={view.id}
                className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 text-xs"
              >
                <button
                  type="button"
                  onClick={() => applySavedView(view.id)}
                  className="px-2.5 py-1 font-medium text-slate-700 hover:text-[#1D4ED8] cursor-pointer"
                >
                  {view.name}
                </button>
                <button
                  type="button"
                  onClick={() => deleteSavedView(view.id)}
                  className="pr-2 text-slate-400 hover:text-rose-600 cursor-pointer"
                  aria-label={`Remove view ${view.name}`}
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            ))}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setTierFilter("All");
                setIndustryFilter("All");
                setCountryFilter("All");
                setMaturityFilter("All");
                setMinScore(0);
              }}
            >
              Clear Filters
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
            <Select
              value={tierFilter}
              onChange={(e) => setTierFilter(e.target.value as AccountTier | "All")}
              className="text-xs"
            >
              <option value="All">All Priority Tiers</option>
              <option value="Tier 1">Tier 1: High Priority</option>
              <option value="Tier 2">Tier 2: Medium Priority</option>
              <option value="Tier 3">Tier 3: Low Priority</option>
            </Select>

            <Select
              value={industryFilter}
              onChange={(e) => setIndustryFilter(e.target.value as IndustryCategory | "All")}
              className="text-xs"
            >
              <option value="All">All Industries</option>
              {industries.map((ind) => (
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
              value={maturityFilter}
              onChange={(e) => setMaturityFilter(e.target.value as SalesOpsMaturity | "All")}
              className="text-xs"
            >
              <option value="All">All Ops Maturity</option>
              <option value="Nascent">Nascent</option>
              <option value="Developing">Developing</option>
              <option value="Established">Established</option>
              <option value="Advanced">Advanced</option>
            </Select>

            <div className="flex items-center gap-2">
              <span className="text-[11px] text-slate-500 shrink-0">Min:</span>
              <Input
                type="number"
                min={0}
                max={100}
                value={minScore}
                onChange={(e) => setMinScore(Number(e.target.value) || 0)}
                className="text-xs font-mono"
              />
            </div>

            <form onSubmit={handleSaveView} className="flex gap-1.5">
              <Input
                value={newViewName}
                onChange={(e) => setNewViewName(e.target.value)}
                placeholder="Save view name..."
                className="text-xs"
              />
              <Button type="submit" variant="outline" size="icon" title="Save View">
                <BookmarkPlus className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </CardContent>
      </Card>

      {/* Account Comparison Radar & Matrix */}
      {comparedResults.length >= 2 && (
        <Card>
          <CardHeader>
            <CardTitle>Side-by-Side Account Comparison ({comparedResults.length} Selected)</CardTitle>
            <CardDescription>
              Select up to 4 accounts in the scorecard below to compare ICP criterion strengths
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6">
              <ChartFrame height={290}>
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="#CBD5E1" />
                    <PolarAngleAxis dataKey="criterion" tick={{ fontSize: 10, fill: "#334155" }} />
                    <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 9 }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: "11px" }} />
                    {comparedResults.map((res, idx) => (
                      <Radar
                        key={res.accountId}
                        name={res.companyName}
                        dataKey={res.companyName}
                        stroke={RADAR_COLORS[idx % RADAR_COLORS.length]}
                        fill={RADAR_COLORS[idx % RADAR_COLORS.length]}
                        fillOpacity={0.14}
                      />
                    ))}
                  </RadarChart>
                </ResponsiveContainer>
              </ChartFrame>
            </div>
            <div className="lg:col-span-6 space-y-2.5">
              {comparedResults.map((res, idx) => (
                <div
                  key={res.accountId}
                  className="rounded-lg border border-slate-200 p-3 bg-slate-50/60"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: RADAR_COLORS[idx % RADAR_COLORS.length] }}
                      />
                      <span className="text-xs font-semibold text-slate-900">
                        {res.companyName}
                      </span>
                    </div>
                    <span className="font-mono text-xs font-bold text-slate-900 tabular-nums">
                      {res.totalScore} / 100 ({res.tier})
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-600">{res.whyApproach}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Ranked Scorecard Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Compare</TableHead>
                <TableHead>Account</TableHead>
                <TableHead>Score</TableHead>
                <TableHead>Tier</TableHead>
                <TableHead>Why Approach (Explainable Recommendation)</TableHead>
                <TableHead>Top Solution Fit</TableHead>
                <TableHead>Breakdown</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredScores.map((res) => {
                const acc = accountById[res.accountId];
                if (!acc) return null;
                const selected = compareIds.includes(res.accountId);
                const tierVariant =
                  res.tier === "Tier 1"
                    ? "tier1"
                    : res.tier === "Tier 2"
                    ? "tier2"
                    : "tier3";

                return (
                  <TableRow key={res.accountId}>
                    <TableCell>
                      <button
                        type="button"
                        onClick={() => toggleCompare(res.accountId)}
                        className="text-slate-500 hover:text-[#1D4ED8] cursor-pointer"
                        aria-label={`Toggle compare ${res.companyName}`}
                      >
                        {selected ? (
                          <CheckSquare className="h-4 w-4 text-[#1D4ED8]" />
                        ) : (
                          <Square className="h-4 w-4" />
                        )}
                      </button>
                    </TableCell>
                    <TableCell>
                      <div className="font-semibold text-slate-900">{res.companyName}</div>
                      <div className="text-[11px] text-slate-400">
                        {acc.country} · {acc.industry}
                      </div>
                    </TableCell>
                    <TableCell className="w-32">
                      <div className="font-mono font-semibold text-slate-900 tabular-nums mb-1">
                        {res.totalScore}
                      </div>
                      <Progress value={res.totalScore} />
                    </TableCell>
                    <TableCell>
                      <Badge variant={tierVariant}>{res.tier}</Badge>
                    </TableCell>
                    <TableCell className="max-w-md text-[11px] text-slate-600 leading-relaxed">
                      {res.whyApproach}
                    </TableCell>
                    <TableCell>
                      <Badge variant="blue">
                        {res.recommendedSolutions[0]?.code} ({res.recommendedSolutions[0]?.relevanceScore}%)
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setExplainerTarget(res)}
                      >
                        <Sparkles className="h-3 w-3" />
                        Explain
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Score Explanation Modal */}
      <Dialog
        open={Boolean(explainerTarget)}
        onClose={() => setExplainerTarget(null)}
        title={explainerTarget ? `${explainerTarget.companyName} — Score Breakdown` : ""}
        subtitle={
          explainerTarget
            ? `Total Score: ${explainerTarget.totalScore}/100 (${explainerTarget.tier})`
            : undefined
        }
      >
        {explainerTarget && (
          <div className="space-y-4 text-xs">
            <div className="rounded-lg border border-blue-200 bg-blue-50/70 p-3 text-slate-800">
              <strong>Approach Recommendation:</strong> {explainerTarget.whyApproach}
            </div>
            <div className="space-y-2.5">
              {explainerTarget.breakdown.map((b) => (
                <div key={b.key} className="space-y-1">
                  <div className="flex justify-between">
                    <span className="font-medium text-slate-800">{b.label}</span>
                    <span className="font-mono text-slate-600 tabular-nums">
                      Input {b.rawInputScore} × {b.normalizedWeightPct}% ={" "}
                      <strong>+{b.contributionPoints.toFixed(1)} pts</strong>
                    </span>
                  </div>
                  <Progress value={b.rawInputScore} />
                </div>
              ))}
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
