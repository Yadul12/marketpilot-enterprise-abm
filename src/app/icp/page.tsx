"use client";

import React, { useMemo, useState } from "react";
import { Plus, RotateCcw, SlidersHorizontal, Trash2 } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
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
import { Input, Select } from "@/components/ui/input";
import { useMarketPilot } from "@/context/marketpilot-store";
import {
  DEFAULT_ICP_WEIGHTS,
  ICP_CRITERIA_META,
  normalizeWeights,
  scoreAccount,
} from "@/lib/scoring-engine";
import type { ICPCriterionKey, ICPWeights } from "@/lib/types";

export default function IcpBuilderPage() {
  const {
    accounts,
    icpTemplates,
    activeTemplate,
    setActiveTemplateId,
    updateActiveTemplateWeights,
    saveNewIcpTemplate,
    deleteIcpTemplate,
    scores,
  } = useMarketPilot();

  const [benchmarkAccountId, setBenchmarkAccountId] = useState(
    accounts[0]?.id ?? "acc-britannia"
  );
  const [newTemplateName, setNewTemplateName] = useState("");
  const [newTemplateDesc, setNewTemplateDesc] = useState("");

  const normalizedWeights = useMemo(
    () => normalizeWeights(activeTemplate.weights),
    [activeTemplate.weights]
  );

  const rawWeightSum = useMemo(
    () => Object.values(activeTemplate.weights).reduce((s, v) => s + v, 0),
    [activeTemplate.weights]
  );

  const benchmarkAccount = useMemo(
    () => accounts.find((a) => a.id === benchmarkAccountId) ?? accounts[0],
    [accounts, benchmarkAccountId]
  );

  const benchmarkScore = useMemo(
    () => scoreAccount(benchmarkAccount, activeTemplate),
    [benchmarkAccount, activeTemplate]
  );

  const tierDistribution = useMemo(() => {
    const counts = { tier1: 0, tier2: 0, tier3: 0 };
    for (const s of scores) {
      if (s.tier === "Tier 1") counts.tier1++;
      else if (s.tier === "Tier 2") counts.tier2++;
      else if (s.tier === "Tier 3") counts.tier3++;
    }
    return counts;
  }, [scores]);

  const handleWeightChange = (key: ICPCriterionKey, value: number) => {
    const updated: ICPWeights = {
      ...activeTemplate.weights,
      [key]: Math.max(0, Math.min(50, value)),
    };
    updateActiveTemplateWeights(updated);
  };

  const handleThresholdChange = (tier1: number, tier2: number) => {
    updateActiveTemplateWeights(activeTemplate.weights, tier1, tier2);
  };

  const handleCreateTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTemplateName.trim()) return;
    saveNewIcpTemplate(
      newTemplateName,
      newTemplateDesc || "Custom GTM weighting template.",
      activeTemplate.weights,
      activeTemplate.tier1Threshold,
      activeTemplate.tier2Threshold
    );
    setNewTemplateName("");
    setNewTemplateDesc("");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Ideal Customer Profile (ICP) Builder
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Configure all 9 evaluation criteria, inspect explainable point contributions, and save GTM templates.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => updateActiveTemplateWeights({ ...DEFAULT_ICP_WEIGHTS }, 75, 55)}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Weights
          </Button>
        </div>
      </div>

      {/* Template Selector & Tier Simulation Strip */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <CardHeader>
            <CardTitle>Saved ICP Templates</CardTitle>
            <CardDescription>
              Switch templates to immediately re-score all {accounts.length} accounts across the platform
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {icpTemplates.map((tpl) => {
                const isActive = tpl.id === activeTemplate.id;
                return (
                  <div
                    key={tpl.id}
                    onClick={() => setActiveTemplateId(tpl.id)}
                    className={`cursor-pointer rounded-xl border p-3.5 transition-all ${
                      isActive
                        ? "border-[#1D4ED8] bg-blue-50/40 ring-1 ring-[#1D4ED8]"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-900">
                        {tpl.name}
                      </span>
                      {icpTemplates.length > 1 && !tpl.isDefault && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteIcpTemplate(tpl.id);
                          }}
                          className="text-slate-400 hover:text-rose-600"
                          aria-label={`Delete ${tpl.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500 line-clamp-2">
                      {tpl.description}
                    </p>
                    <div className="mt-2 flex items-center gap-1.5">
                      <Badge variant={isActive ? "blue" : "outline"}>
                        T1 &ge; {tpl.tier1Threshold}
                      </Badge>
                      <Badge variant="outline">T2 &ge; {tpl.tier2Threshold}</Badge>
                    </div>
                  </div>
                );
              })}
            </div>

            <form
              onSubmit={handleCreateTemplate}
              className="grid grid-cols-1 gap-2 sm:grid-cols-12 pt-2 border-t border-slate-100"
            >
              <Input
                value={newTemplateName}
                onChange={(e) => setNewTemplateName(e.target.value)}
                placeholder="New template name (e.g., SEA Rapid eB2B)"
                className="sm:col-span-4 text-xs"
              />
              <Input
                value={newTemplateDesc}
                onChange={(e) => setNewTemplateDesc(e.target.value)}
                placeholder="Short template objective..."
                className="sm:col-span-5 text-xs"
              />
              <Button type="submit" variant="primary" size="sm" className="sm:col-span-3 h-9">
                <Plus className="h-3.5 w-3.5" />
                Save Current as Template
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Live Tier Impact &amp; Thresholds</CardTitle>
            <CardDescription>
              Real-time portfolio segmentation under active weights
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-2.5">
                <div className="text-[10px] font-medium text-emerald-700">Tier 1</div>
                <div className="text-lg font-semibold text-emerald-900 tabular-nums">
                  {tierDistribution.tier1}
                </div>
              </div>
              <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-2.5">
                <div className="text-[10px] font-medium text-amber-700">Tier 2</div>
                <div className="text-lg font-semibold text-amber-900 tabular-nums">
                  {tierDistribution.tier2}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5">
                <div className="text-[10px] font-medium text-slate-600">Tier 3</div>
                <div className="text-lg font-semibold text-slate-900 tabular-nums">
                  {tierDistribution.tier3}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-medium text-slate-700">Tier 1 Cutoff (&ge;)</label>
                <Input
                  type="number"
                  min={50}
                  max={99}
                  value={activeTemplate.tier1Threshold}
                  onChange={(e) =>
                    handleThresholdChange(
                      Number(e.target.value) || 75,
                      activeTemplate.tier2Threshold
                    )
                  }
                  className="mt-1 font-mono"
                />
              </div>
              <div>
                <label className="font-medium text-slate-700">Tier 2 Cutoff (&ge;)</label>
                <Input
                  type="number"
                  min={20}
                  max={activeTemplate.tier1Threshold - 1}
                  value={activeTemplate.tier2Threshold}
                  onChange={(e) =>
                    handleThresholdChange(
                      activeTemplate.tier1Threshold,
                      Number(e.target.value) || 55
                    )
                  }
                  className="mt-1 font-mono"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 9 Criterion Sliders + Live Contribution Breakdown */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-6">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-[#1D4ED8]" />
                <span>9 Evaluation Criteria Weights</span>
              </CardTitle>
              <CardDescription>
                Raw weights auto-normalize to 100% (current raw sum: {rawWeightSum})
              </CardDescription>
            </div>
            <Badge variant="navy">100% Normalized</Badge>
          </CardHeader>
          <CardContent className="space-y-4">
            {ICP_CRITERIA_META.map((criterion) => {
              const rawWeight = activeTemplate.weights[criterion.key];
              const normPct = normalizedWeights[criterion.key];
              return (
                <div key={criterion.key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-800">{criterion.label}</span>
                    <span className="font-mono text-slate-600 tabular-nums">
                      Raw {rawWeight} · <strong>{normPct.toFixed(1)}%</strong>
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={35}
                    step={1}
                    value={rawWeight}
                    onChange={(e) =>
                      handleWeightChange(criterion.key, Number(e.target.value))
                    }
                    className="w-full accent-[#1D4ED8] cursor-pointer"
                  />
                  <p className="text-[11px] text-slate-400">{criterion.description}</p>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle>Criterion Contribution Breakdown</CardTitle>
                <CardDescription>
                  Explainable 0–100 score decomposition for selected benchmark account
                </CardDescription>
              </div>
              <Select
                value={benchmarkAccount.id}
                onChange={(e) => setBenchmarkAccountId(e.target.value)}
                className="sm:w-56 text-xs"
              >
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.companyName}
                  </option>
                ))}
              </Select>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div>
                <div className="text-xs text-slate-500">Computed Explainable Score</div>
                <div className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
                  {benchmarkScore.totalScore} / 100
                </div>
              </div>
              <Badge
                variant={
                  benchmarkScore.tier === "Tier 1"
                    ? "tier1"
                    : benchmarkScore.tier === "Tier 2"
                    ? "tier2"
                    : "tier3"
                }
                className="text-xs px-3 py-1"
              >
                {benchmarkScore.tier}
              </Badge>
            </div>

            <ChartFrame height={250}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={benchmarkScore.breakdown}
                  layout="vertical"
                  margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11, fill: "#64748B" }} />
                  <YAxis
                    type="category"
                    dataKey="label"
                    width={150}
                    tick={{ fontSize: 10, fill: "#334155" }}
                  />
                  <Tooltip
                    formatter={(val) => [`${val} pts`, "Score Contribution"]}
                    contentStyle={{
                      borderRadius: "8px",
                      border: "1px solid #E2E8F0",
                      fontSize: "12px",
                    }}
                  />
                  <Bar
                    dataKey="contributionPoints"
                    name="Points"
                    fill="#1D4ED8"
                    radius={[0, 4, 4, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartFrame>

            <div className="space-y-1.5 border-t border-slate-100 pt-3 text-xs">
              {benchmarkScore.breakdown.map((b) => (
                <div key={b.key} className="flex items-center justify-between gap-2">
                  <span className="text-slate-600 truncate">{b.explanation}</span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums shrink-0">
                    +{b.contributionPoints.toFixed(1)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
