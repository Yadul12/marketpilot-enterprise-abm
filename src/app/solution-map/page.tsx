"use client";

import React, { useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, GitBranch, Layers } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Select } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { useMarketPilot } from "@/context/marketpilot-store";
import { mapAccountToSolutions, PRODUCT_CAPABILITIES } from "@/lib/product-mapping";

export default function SolutionMappingPage() {
  const { accounts } = useMarketPilot();
  const [selectedAccountId, setSelectedAccountId] = useState(
    accounts[0]?.id ?? "acc-britannia"
  );

  const selectedAccount = useMemo(
    () => accounts.find((a) => a.id === selectedAccountId) ?? accounts[0],
    [accounts, selectedAccountId]
  );

  const recommendations = useMemo(
    () => mapAccountToSolutions(selectedAccount),
    [selectedAccount]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Product-to-Pain-Point Mapping Matrix
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Canonical mapping between FMCG route-to-market friction and the 7 enterprise SaaS &amp; AI product pillars.
          </p>
        </div>
        <Badge variant="outline">7 Core Capabilities</Badge>
      </div>

      {/* Canonical 7-Pillar Mapping Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {PRODUCT_CAPABILITIES.map((cap) => (
          <Card key={cap.code} className="flex flex-col justify-between">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="navy">{cap.code}</Badge>
                <span className="text-[11px] font-medium text-[#1D4ED8] flex items-center gap-1">
                  <GitBranch className="h-3 w-3" />
                  Pain Point Trigger
                </span>
              </div>
              <CardTitle className="pt-2 text-sm">{cap.fullName}</CardTitle>
              <div className="mt-1.5 flex items-center gap-2 rounded-lg border border-blue-100 bg-blue-50/70 px-2.5 py-1.5 text-xs font-medium text-blue-900">
                <span>{cap.painPointTrigger}</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#1D4ED8]" />
                <span className="font-semibold">{cap.code}</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <p className="text-slate-600 leading-relaxed">{cap.description}</p>
              <ul className="space-y-1">
                {cap.keyCapabilities.map((item) => (
                  <li key={item} className="flex items-start gap-1.5 text-slate-700">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="border-t border-slate-100 pt-2.5 flex flex-wrap items-center gap-1">
                {cap.primaryPersonas.map((p) => (
                  <Badge key={p} variant="outline">
                    {p}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Interactive Account Diagnostic */}
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-[#1D4ED8]" />
                <span>Account-Specific Solution Fit Diagnostic</span>
              </CardTitle>
              <CardDescription>
                Inspect exact reasoning behind every product recommendation for an account
              </CardDescription>
            </div>
            <Select
              value={selectedAccount.id}
              onChange={(e) => setSelectedAccountId(e.target.value)}
              className="sm:w-72 text-xs"
            >
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.companyName} ({acc.industry})
                </option>
              ))}
            </Select>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {recommendations.map((rec, idx) => (
            <div
              key={rec.code}
              className="rounded-xl border border-slate-200 p-4 bg-slate-50/50 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-slate-400">
                    #{idx + 1}
                  </span>
                  <Badge variant={idx < 2 ? "navy" : "outline"}>{rec.name}</Badge>
                  <span className="text-xs text-slate-500">
                    Maps to: <strong className="text-slate-700">{rec.painPointMatched}</strong>
                  </span>
                </div>
                <div className="flex items-center gap-2 w-40">
                  <Progress value={rec.relevanceScore} />
                  <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                    {rec.relevanceScore}%
                  </span>
                </div>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">{rec.explanation}</p>
              <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                <span>Target Buyers:</span>
                {rec.targetPersonas.map((p) => (
                  <Badge key={p} variant="blue">
                    {p}
                  </Badge>
                ))}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
