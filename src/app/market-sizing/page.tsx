"use client";

import React, { useMemo } from "react";
import { AlertTriangle, Calculator, Globe2, TrendingUp } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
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
import { Input, Select, Textarea } from "@/components/ui/input";
import { useMarketPilot } from "@/context/marketpilot-store";
import { calculateMarketSizing } from "@/lib/scoring-engine";
import { formatCurrency, formatNumber } from "@/lib/utils";

const GEO_PRESETS: Record<
  string,
  { companies: number; acv: number; samPct: number; somPct: number }
> = {
  "India + Southeast Asia + MENA + LATAM": {
    companies: 1450,
    acv: 240000,
    samPct: 38,
    somPct: 12,
  },
  "India National FMCG Enterprise": {
    companies: 420,
    acv: 260000,
    samPct: 45,
    somPct: 15,
  },
  "Southeast Asia Archipelago": {
    companies: 380,
    acv: 220000,
    samPct: 36,
    somPct: 11,
  },
  "MENA & Africa Growth Markets": {
    companies: 310,
    acv: 230000,
    samPct: 34,
    somPct: 10,
  },
  "Global Multi-Region CPG": {
    companies: 3200,
    acv: 280000,
    samPct: 32,
    somPct: 8,
  },
};

export default function MarketSizingPage() {
  const { marketSizing, updateMarketSizing, accounts } = useMarketPilot();

  const result = useMemo(() => calculateMarketSizing(marketSizing), [marketSizing]);

  const chartData = useMemo(
    () => [
      {
        tier: "TAM (Total Addressable)",
        valueUsd: result.tamUsd,
        color: "#0F172A",
      },
      {
        tier: "SAM (Serviceable Addressable)",
        valueUsd: result.samUsd,
        color: "#1D4ED8",
      },
      {
        tier: "SOM (Serviceable Obtainable)",
        valueUsd: result.somUsd,
        color: "#059669",
      },
    ],
    [result]
  );

  const sensitivityRows = useMemo(() => {
    const multipliers = [
      { label: "Conservative", samFactor: 0.8, somFactor: 0.7 },
      { label: "Base Case (Current)", samFactor: 1.0, somFactor: 1.0 },
      { label: "Aggressive", samFactor: 1.2, somFactor: 1.35 },
    ];
    return multipliers.map((m) => {
      const calc = calculateMarketSizing({
        ...marketSizing,
        serviceableMarketPct: Math.min(100, Math.round(marketSizing.serviceableMarketPct * m.samFactor)),
        targetPenetrationPct: Math.min(100, Math.round(marketSizing.targetPenetrationPct * m.somFactor)),
      });
      return {
        scenario: m.label,
        samPct: Math.min(100, Math.round(marketSizing.serviceableMarketPct * m.samFactor)),
        somPct: Math.min(100, Math.round(marketSizing.targetPenetrationPct * m.somFactor)),
        ...calc,
      };
    });
  }, [marketSizing]);

  const applyPreset = (geo: string) => {
    const preset = GEO_PRESETS[geo];
    if (!preset) return;
    updateMarketSizing({
      ...marketSizing,
      geography: geo,
      relevantCompanyCount: preset.companies,
      estimatedAnnualContractValueUsd: preset.acv,
      serviceableMarketPct: preset.samPct,
      targetPenetrationPct: preset.somPct,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            TAM, SAM &amp; SOM Market Opportunity Analysis
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Transparent bottom-up market sizing calculator with configurable geography, ACV, and penetration assumptions.
          </p>
        </div>
        <Badge variant="warning">Illustrative Planning Estimates</Badge>
      </div>

      {/* Mandatory Disclaimer */}
      <div className="rounded-xl border border-amber-200 bg-amber-50/90 p-4 text-xs text-amber-900 flex items-start gap-2.5">
        <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
        <div>
          <strong>Analytical Disclosure:</strong> All TAM, SAM, and SOM outputs below are{" "}
          <strong>configurable planning estimates</strong> derived strictly from the formulas and user assumptions shown on this page—never presented as audited third-party market research.
        </div>
      </div>

      {/* Top Output Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card className="border-t-4 border-t-[#0F172A]">
          <CardContent className="p-5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Total Addressable Market (TAM)
            </div>
            <div className="mt-1.5 text-2xl font-bold text-slate-900 font-mono tabular-nums">
              {formatCurrency(result.tamUsd, { compact: true })}
            </div>
            <p className="mt-2 font-mono text-[11px] text-slate-500">
              {result.formulas.tamFormula}
            </p>
          </CardContent>
        </Card>

        <Card className="border-t-4 border-t-[#1D4ED8]">
          <CardContent className="p-5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Serviceable Addressable Market (SAM)
            </div>
            <div className="mt-1.5 text-2xl font-bold text-[#1D4ED8] font-mono tabular-nums">
              {formatCurrency(result.samUsd, { compact: true })}
            </div>
            <p className="mt-2 font-mono text-[11px] text-slate-500">
              {result.formulas.samFormula}
            </p>
          </CardContent>
        </Card>

        <Card className="border-t-4 border-t-emerald-600">
          <CardContent className="p-5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Serviceable Obtainable Market (SOM)
            </div>
            <div className="mt-1.5 text-2xl font-bold text-emerald-700 font-mono tabular-nums">
              {formatCurrency(result.somUsd, { compact: true })}
            </div>
            <p className="mt-2 font-mono text-[11px] text-slate-500">
              {result.formulas.somFormula}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Configurator & Visualization */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="h-4 w-4 text-[#1D4ED8]" />
              <span>Model Inputs &amp; Assumptions</span>
            </CardTitle>
            <CardDescription>
              Adjust parameters or load a regional benchmark preset
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <div>
              <label className="font-medium text-slate-700 flex items-center gap-1.5">
                <Globe2 className="h-3.5 w-3.5 text-slate-400" />
                Geography Focus
              </label>
              <Select
                value={marketSizing.geography}
                onChange={(e) => {
                  const val = e.target.value;
                  if (GEO_PRESETS[val]) applyPreset(val);
                  else updateMarketSizing({ ...marketSizing, geography: val });
                }}
                className="mt-1 text-xs"
              >
                {Object.keys(GEO_PRESETS).map((geo) => (
                  <option key={geo} value={geo}>
                    {geo}
                  </option>
                ))}
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-medium text-slate-700">
                  Relevant FMCG Companies
                </label>
                <Input
                  type="number"
                  min={1}
                  value={marketSizing.relevantCompanyCount}
                  onChange={(e) =>
                    updateMarketSizing({
                      ...marketSizing,
                      relevantCompanyCount: Number(e.target.value) || 0,
                    })
                  }
                  className="mt-1 font-mono"
                />
              </div>
              <div>
                <label className="font-medium text-slate-700">
                  Estimated ACV (USD)
                </label>
                <Input
                  type="number"
                  min={1000}
                  step={5000}
                  value={marketSizing.estimatedAnnualContractValueUsd}
                  onChange={(e) =>
                    updateMarketSizing({
                      ...marketSizing,
                      estimatedAnnualContractValueUsd: Number(e.target.value) || 0,
                    })
                  }
                  className="mt-1 font-mono"
                />
              </div>
              <div>
                <label className="font-medium text-slate-700">
                  Serviceable Share (SAM %)
                </label>
                <Input
                  type="number"
                  min={1}
                  max={100}
                  value={marketSizing.serviceableMarketPct}
                  onChange={(e) =>
                    updateMarketSizing({
                      ...marketSizing,
                      serviceableMarketPct: Number(e.target.value) || 0,
                    })
                  }
                  className="mt-1 font-mono"
                />
              </div>
              <div>
                <label className="font-medium text-slate-700">
                  Target Penetration (SOM %)
                </label>
                <Input
                  type="number"
                  min={1}
                  max={100}
                  value={marketSizing.targetPenetrationPct}
                  onChange={(e) =>
                    updateMarketSizing({
                      ...marketSizing,
                      targetPenetrationPct: Number(e.target.value) || 0,
                    })
                  }
                  className="mt-1 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="font-medium text-slate-700">
                Documented Assumptions Note
              </label>
              <Textarea
                rows={3}
                value={marketSizing.assumptionsNote}
                onChange={(e) =>
                  updateMarketSizing({
                    ...marketSizing,
                    assumptionsNote: e.target.value,
                  })
                }
                className="mt-1 text-xs"
              />
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 flex items-center justify-between">
              <span className="text-slate-600">
                Current DB Coverage vs. Target SOM Wins:
              </span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {accounts.length} seeded / {formatNumber(result.targetWinCount)} SOM wins
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-[#1D4ED8]" />
              <span>TAM / SAM / SOM Funnel &amp; Sensitivity</span>
            </CardTitle>
            <CardDescription>
              Visual comparison and Conservative / Base / Aggressive scenarios
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <ChartFrame height={230}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  layout="vertical"
                  margin={{ top: 4, right: 24, left: 10, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                  <XAxis
                    type="number"
                    tickFormatter={(v) => formatCurrency(Number(v), { compact: true })}
                    tick={{ fontSize: 11, fill: "#64748B" }}
                  />
                  <YAxis
                    type="category"
                    dataKey="tier"
                    width={175}
                    tick={{ fontSize: 11, fill: "#334155" }}
                  />
                  <Tooltip formatter={(val) => [formatCurrency(Number(val)), "Estimate"]} />
                  <Bar dataKey="valueUsd" radius={[0, 4, 4, 0]}>
                    {chartData.map((entry) => (
                      <Cell key={entry.tier} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartFrame>

            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-3 py-2 text-left font-semibold text-slate-600">Scenario</th>
                    <th className="px-3 py-2 text-right font-semibold text-slate-600">SAM %</th>
                    <th className="px-3 py-2 text-right font-semibold text-slate-600">SOM %</th>
                    <th className="px-3 py-2 text-right font-semibold text-slate-600">SAM ($)</th>
                    <th className="px-3 py-2 text-right font-semibold text-slate-600">SOM ($)</th>
                    <th className="px-3 py-2 text-right font-semibold text-slate-600">Target Wins</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sensitivityRows.map((row) => (
                    <tr key={row.scenario}>
                      <td className="px-3 py-2 font-medium text-slate-900">{row.scenario}</td>
                      <td className="px-3 py-2 text-right font-mono tabular-nums">{row.samPct}%</td>
                      <td className="px-3 py-2 text-right font-mono tabular-nums">{row.somPct}%</td>
                      <td className="px-3 py-2 text-right font-mono tabular-nums">
                        {formatCurrency(row.samUsd, { compact: true })}
                      </td>
                      <td className="px-3 py-2 text-right font-mono font-semibold text-emerald-700 tabular-nums">
                        {formatCurrency(row.somUsd, { compact: true })}
                      </td>
                      <td className="px-3 py-2 text-right font-mono tabular-nums">
                        {formatNumber(row.targetWinCount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end">
              <Button
                variant="outline"
                size="sm"
                onClick={() => applyPreset("India + Southeast Asia + MENA + LATAM")}
              >
                Reset Baseline Assumptions
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
