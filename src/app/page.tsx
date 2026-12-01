"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  Award,
  Briefcase,
  Building2,
  CheckCircle2,
  DollarSign,
  Flame,
  MailCheck,
  SearchCheck,
  Target,
  TrendingUp,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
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
import { KpiCard } from "@/components/ui/kpi-card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CRM_STAGE_ORDER, useMarketPilot } from "@/context/marketpilot-store";
import { formatCurrency, formatDate } from "@/lib/utils";

const TIER_COLORS: Record<string, string> = {
  "Tier 1": "#059669",
  "Tier 2": "#D97706",
  "Tier 3": "#64748B",
};

export default function ExecutiveDashboardPage() {
  const {
    accounts,
    scores,
    scoreMap,
    opportunities,
    activities,
    dashboardMetrics,
    activeTemplate,
  } = useMarketPilot();

  const industryData = useMemo(() => {
    const counts: Record<string, { industry: string; count: number; totalScore: number }> = {};
    for (const acc of accounts) {
      const score = scoreMap[acc.id]?.totalScore ?? 0;
      if (!counts[acc.industry]) {
        counts[acc.industry] = { industry: acc.industry, count: 0, totalScore: 0 };
      }
      counts[acc.industry].count += 1;
      counts[acc.industry].totalScore += score;
    }
    return Object.values(counts)
      .map((item) => ({
        industry: item.industry,
        accounts: item.count,
        avgScore: Math.round((item.totalScore / item.count) * 10) / 10,
      }))
      .sort((a, b) => b.accounts - a.accounts);
  }, [accounts, scoreMap]);

  const countryData = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const acc of accounts) {
      counts[acc.country] = (counts[acc.country] ?? 0) + 1;
    }
    return Object.entries(counts)
      .map(([country, count]) => ({ country, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  }, [accounts]);

  const priorityData = useMemo(() => {
    const counts = { "Tier 1": 0, "Tier 2": 0, "Tier 3": 0 };
    for (const s of scores) {
      if (s.tier === "Tier 1" || s.tier === "Tier 2" || s.tier === "Tier 3") {
        counts[s.tier] += 1;
      }
    }
    return Object.entries(counts).map(([name, value]) => ({
      name,
      value,
      color: TIER_COLORS[name],
    }));
  }, [scores]);

  const funnelData = useMemo(() => {
    const activeStages = CRM_STAGE_ORDER.filter((s) => s !== "Lost");
    return activeStages.map((stage) => {
      const items = opportunities.filter((o) => o.stage === stage);
      return {
        stage: stage.replace(" Scheduled", ""),
        fullStage: stage,
        deals: items.length,
        value: items.reduce((sum, o) => sum + o.pipelineValueUsd, 0),
      };
    });
  }, [opportunities]);

  const top10Accounts = useMemo(() => {
    return scores
      .filter((s) => !s.isExcluded)
      .slice(0, 10)
      .map((score) => {
        const account = accounts.find((a) => a.id === score.accountId);
        return { score, account };
      })
      .filter((x) => Boolean(x.account));
  }, [scores, accounts]);

  return (
    <div className="space-y-6">
      {/* Page Title & Quick Actions */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">
              Executive GTM Command Center
            </h1>
            <Badge variant="blue">{activeTemplate.name}</Badge>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Live telemetry derived from {accounts.length} FMCG/CPG prospect records, ICP scoring weights, ABM drafts, and CRM pipeline.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/research">
            <Button variant="outline" size="sm">
              Run AI Research
            </Button>
          </Link>
          <Link href="/reports">
            <Button variant="primary" size="sm">
              Export Executive Reports
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </div>

      {/* 9 Required Executive KPIs */}
      <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <KpiCard
          label="Total Target Accounts"
          value={dashboardMetrics.totalTargetAccounts}
          subtext="Excludes 12 reference customers"
          icon={Building2}
          accent="navy"
        />
        <KpiCard
          label="High-Priority Accounts"
          value={dashboardMetrics.highPriorityAccounts}
          subtext={`Tier 1 (>= ${activeTemplate.tier1Threshold} ICP score)`}
          icon={Flame}
          accent="emerald"
        />
        <KpiCard
          label="Accounts Researched"
          value={dashboardMetrics.accountsResearched}
          subtext="Public profile or AI research brief"
          icon={SearchCheck}
          accent="blue"
        />
        <KpiCard
          label="Accounts Qualified"
          value={dashboardMetrics.accountsQualified}
          subtext="CRM Qualified stage & beyond"
          icon={CheckCircle2}
          accent="emerald"
        />
        <KpiCard
          label="Accounts Contacted"
          value={dashboardMetrics.accountsContacted}
          subtext="Manual outreach logged or stage >= Contacted"
          icon={MailCheck}
          accent="blue"
        />
        <KpiCard
          label="Engaged Accounts"
          value={dashboardMetrics.engagedAccounts}
          subtext="Active two-way buyer engagement"
          icon={Target}
          accent="amber"
        />
        <KpiCard
          label="Qualified Opportunities"
          value={dashboardMetrics.qualifiedOpportunities}
          subtext="Active commercial deals tracked"
          icon={Briefcase}
          accent="navy"
        />
        <KpiCard
          label="Pipeline Value (Sim.)"
          value={formatCurrency(dashboardMetrics.totalPipelineValueUsd, { compact: true })}
          subtext={`Weighted: ${formatCurrency(dashboardMetrics.weightedPipelineValueUsd, { compact: true })}`}
          icon={DollarSign}
          accent="emerald"
        />
        <KpiCard
          label="Avg Account Fit Score"
          value={`${dashboardMetrics.averageAccountFitScore}/100`}
          subtext={`Active model: ${activeTemplate.name}`}
          icon={Award}
          accent="blue"
        />
        <KpiCard
          label="Enterprise Win Rate"
          value={`${
            opportunities.filter((o) => o.stage === "Won" || o.stage === "Lost").length > 0
              ? Math.round(
                  (opportunities.filter((o) => o.stage === "Won").length /
                    opportunities.filter((o) => o.stage === "Won" || o.stage === "Lost").length) *
                    100
                )
              : 0
          }%`}
          subtext="Closed Won vs. Closed Lost (simulated)"
          icon={TrendingUp}
          accent="amber"
        />
      </section>

      {/* Charts Row 1: Industry + Country + Priority Breakdown */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Industry Distribution &amp; Avg ICP Fit</CardTitle>
            <CardDescription>
              Coverage across all 7 FMCG/CPG vertical segments
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartFrame height={260}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={industryData}
                  layout="vertical"
                  margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11, fill: "#64748B" }} allowDecimals={false} />
                  <YAxis
                    type="category"
                    dataKey="industry"
                    width={132}
                    tick={{ fontSize: 11, fill: "#334155" }}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "8px",
                      border: "1px solid #E2E8F0",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="accounts" name="Accounts" fill="#1D4ED8" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartFrame>
          </CardContent>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Country-Wise Distribution</CardTitle>
            <CardDescription>Top target markets in database</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartFrame height={260}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={countryData} margin={{ top: 8, right: 12, left: -12, bottom: 28 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="country"
                    tick={{ fontSize: 10, fill: "#475569" }}
                    angle={-25}
                    textAnchor="end"
                    interval={0}
                  />
                  <YAxis tick={{ fontSize: 11, fill: "#64748B" }} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "8px",
                      border: "1px solid #E2E8F0",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="count" name="Accounts" fill="#0F172A" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartFrame>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Account Priority Breakdown</CardTitle>
            <CardDescription>Tier 1 / Tier 2 / Tier 3 split</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartFrame height={195}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={priorityData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={76}
                    paddingAngle={3}
                  >
                    {priorityData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: "8px",
                      border: "1px solid #E2E8F0",
                      fontSize: "12px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </ChartFrame>
            <div className="mt-2 grid grid-cols-3 gap-2 text-center">
              {priorityData.map((item) => (
                <div key={item.name} className="rounded-lg bg-slate-50 px-2 py-1.5">
                  <div className="flex items-center justify-center gap-1 text-[10px] text-slate-500">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span>{item.name}</span>
                  </div>
                  <p className="text-sm font-semibold text-slate-900 tabular-nums">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Pipeline Conversion Funnel */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Enterprise Pipeline Conversion Funnel</CardTitle>
            <CardDescription>
              Active deal volume &amp; pipeline value across CRM stages (simulated portfolio opportunities)
            </CardDescription>
          </div>
          <Link href="/crm">
            <Button variant="outline" size="sm">
              Open CRM Board
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          <ChartFrame height={240}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={funnelData} margin={{ top: 10, right: 16, left: -12, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="stage" tick={{ fontSize: 11, fill: "#475569" }} />
                <YAxis tick={{ fontSize: 11, fill: "#64748B" }} allowDecimals={false} />
                <Tooltip
                  formatter={(val, name) =>
                    name === "Pipeline ($)"
                      ? [formatCurrency(Number(val)), "Pipeline Value"]
                      : [val, "Opportunities"]
                  }
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid #E2E8F0",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="deals" name="Opportunities" fill="#2563EB" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartFrame>
        </CardContent>
      </Card>

      {/* Top 10 Recommended Accounts + Recent Activities */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <Card className="xl:col-span-8">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Top 10 Recommended Target Accounts</CardTitle>
              <CardDescription>
                Ranked under &ldquo;{activeTemplate.name}&rdquo; — zero overlap with excluded customer references
              </CardDescription>
            </div>
            <Link href="/scoring">
              <Button variant="outline" size="sm">
                Full Scoring Matrix
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>#</TableHead>
                  <TableHead>Company</TableHead>
                  <TableHead>Country</TableHead>
                  <TableHead>Industry</TableHead>
                  <TableHead>ICP Score</TableHead>
                  <TableHead>Lead Solution Wedge</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {top10Accounts.map(({ score, account }, idx) => (
                  <TableRow key={score.accountId}>
                    <TableCell className="font-mono text-slate-400 tabular-nums">
                      {String(idx + 1).padStart(2, "0")}
                    </TableCell>
                    <TableCell className="font-medium text-slate-900">
                      <Link
                        href={`/accounts?q=${encodeURIComponent(account!.companyName)}`}
                        className="hover:text-[#1D4ED8] hover:underline"
                      >
                        {account!.companyName}
                      </Link>
                    </TableCell>
                    <TableCell>{account!.country}</TableCell>
                    <TableCell>{account!.industry}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-semibold text-slate-900 tabular-nums">
                          {score.totalScore}
                        </span>
                        <Badge variant="tier1">{score.tier}</Badge>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="blue">
                        {score.recommendedSolutions[0]?.code ?? "SFAI"}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="xl:col-span-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-[#1D4ED8]" />
              <span>Recent Account Activities</span>
            </CardTitle>
            <CardDescription>Latest research, scoring, ABM &amp; CRM updates</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {activities.slice(0, 7).map((act) => (
              <div
                key={act.id}
                className="rounded-lg border border-slate-100 bg-slate-50/70 p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-900 truncate">
                    {act.accountName}
                  </span>
                  <Badge variant="outline">{act.type}</Badge>
                </div>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  {act.summary}
                </p>
                <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-400">
                  <span>{act.actor}</span>
                  <span>{formatDate(act.timestamp)}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
