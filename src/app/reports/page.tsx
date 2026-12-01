"use client";

import React, { useMemo, useState } from "react";
import { Download, FileSpreadsheet, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useMarketPilot } from "@/context/marketpilot-store";
import { formatCurrency } from "@/lib/utils";

type ReportId =
  | "account-research"
  | "icp-segmentation"
  | "top-prospects"
  | "account-comparison"
  | "abm-campaigns"
  | "pipeline";

const REPORT_CATALOG: { id: ReportId; title: string; description: string }[] = [
  {
    id: "account-research",
    title: "Enterprise Account Research Report",
    description:
      "Full prospect inventory with verification statuses, distribution models, and key business challenges.",
  },
  {
    id: "icp-segmentation",
    title: "ICP Segmentation Report",
    description:
      "Tier 1, Tier 2, and Tier 3 breakdown across industries and geographies under the active ICP model.",
  },
  {
    id: "top-prospects",
    title: "Top Prospect List",
    description:
      "Ranked highest-fit accounts with explainable approach rationales and primary solution wedges.",
  },
  {
    id: "account-comparison",
    title: "Account Comparison Report",
    description:
      "Side-by-side criterion score comparison across top Tier 1 enterprise prospects.",
  },
  {
    id: "abm-campaigns",
    title: "ABM Campaign Report",
    description:
      "Active ABM segments, target personas, engagement metrics, and manual outreach draft readiness.",
  },
  {
    id: "pipeline",
    title: "Enterprise Pipeline Report",
    description:
      "All CRM opportunities, stage distribution, weighted forecast, and lost-reason tracking.",
  },
];

export default function ReportsPage() {
  const {
    accounts,
    scores,
    activeTemplate,
    campaigns,
    outreachDrafts,
    opportunities,
  } = useMarketPilot();

  const [activeReport, setActiveReport] = useState<ReportId>("top-prospects");
  const [exportingPdf, setExportingPdf] = useState(false);

  const reportPayload = useMemo<{
    title: string;
    headers: string[];
    rows: string[][];
  }>(() => {
    const accountById: Record<string, (typeof accounts)[number]> = {};
    for (const a of accounts) accountById[a.id] = a;

    if (activeReport === "account-research") {
      return {
        title: "Enterprise Account Research Report",
        headers: [
          "Company",
          "Country",
          "Industry",
          "Verification",
          "Distribution Complexity",
          "Primary Challenge",
        ],
        rows: accounts.map((a) => [
          a.companyName,
          a.country,
          a.industry,
          a.researchVerificationStatus,
          a.distributionComplexity,
          a.potentialBusinessChallenges[0] ?? "—",
        ]),
      };
    }

    if (activeReport === "icp-segmentation") {
      return {
        title: `ICP Segmentation Report (${activeTemplate.name})`,
        headers: ["Tier", "Accounts", "Avg ICP Score", "Top Industries"],
        rows: (["Tier 1", "Tier 2", "Tier 3"] as const).map((tier) => {
          const subset = scores.filter((s) => s.tier === tier);
          const avg =
            subset.length > 0
              ? (
                  subset.reduce((sum, s) => sum + s.totalScore, 0) / subset.length
                ).toFixed(1)
              : "0.0";
          const industries = Array.from(
            new Set(
              subset
                .map((s) => accountById[s.accountId]?.industry)
                .filter(Boolean)
            )
          ).slice(0, 3);
          return [tier, String(subset.length), avg, industries.join(", ") || "—"];
        }),
      };
    }

    if (activeReport === "account-comparison") {
      const top5 = scores.filter((s) => !s.isExcluded).slice(0, 8);
      return {
        title: "Account Comparison Report (Top 8 Criterion Matrix)",
        headers: [
          "Company",
          "Total Score",
          "Retail Footprint",
          "Dist. Complexity",
          "Field Sales",
          "Digital Readiness",
          "Lead Solution",
        ],
        rows: top5.map((s) => {
          const getRaw = (key: string) =>
            String(s.breakdown.find((b) => b.key === key)?.rawInputScore ?? 0);
          return [
            s.companyName,
            String(s.totalScore),
            getRaw("retailDistributionFootprint"),
            getRaw("distributorComplexity"),
            getRaw("fieldSalesforceRequirements"),
            getRaw("digitalTransformationReadiness"),
            s.recommendedSolutions[0]?.code ?? "SFAI",
          ];
        }),
      };
    }

    if (activeReport === "abm-campaigns") {
      return {
        title: "ABM Campaign & Outreach Readiness Report",
        headers: [
          "Campaign",
          "Status",
          "Accounts Targeted",
          "Engagements",
          "Drafts Prepared",
          "Solutions",
        ],
        rows: campaigns.map((c) => [
          c.name,
          c.status,
          String(c.targetAccountIds.length),
          String(c.engagementCount),
          String(outreachDrafts.filter((d) => d.campaignId === c.id).length),
          c.recommendedSolutions.join(", "),
        ]),
      };
    }

    if (activeReport === "pipeline") {
      return {
        title: "Enterprise CRM Pipeline Report",
        headers: [
          "Account",
          "Stage",
          "Owner",
          "Pipeline Value",
          "Probability",
          "Next Follow-Up",
        ],
        rows: opportunities.map((o) => [
          o.accountName,
          o.stage,
          o.owner,
          formatCurrency(o.pipelineValueUsd),
          `${o.probabilityPct}%`,
          o.nextFollowUpDate,
        ]),
      };
    }

    // Default: Top Prospect List
    return {
      title: `Top Prospect List (${activeTemplate.name})`,
      headers: [
        "Rank",
        "Company",
        "Country",
        "Industry",
        "Score",
        "Tier",
        "Lead Solution",
      ],
      rows: scores
        .filter((s) => !s.isExcluded)
        .slice(0, 15)
        .map((s, idx) => {
          const acc = accountById[s.accountId];
          return [
            String(idx + 1),
            s.companyName,
            acc?.country ?? "—",
            acc?.industry ?? "—",
            String(s.totalScore),
            s.tier,
            s.recommendedSolutions[0]?.code ?? "SFAI",
          ];
        }),
    };
  }, [activeReport, accounts, scores, activeTemplate, campaigns, outreachDrafts, opportunities]);

  const handleExportCsv = () => {
    const esc = (val: string) =>
      val.includes(",") || val.includes('"') ? `"${val.replace(/"/g, '""')}"` : val;
    const csv = [
      reportPayload.headers.map(esc).join(","),
      ...reportPayload.rows.map((r) => r.map(esc).join(",")),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `marketpilot-${activeReport}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportPdf = async () => {
    setExportingPdf(true);
    try {
      const { jsPDF } = await import("jspdf");
      const autoTable = (await import("jspdf-autotable")).default;

      const doc = new jsPDF({ orientation: "landscape" });
      doc.setFontSize(14);
      doc.setTextColor(15, 23, 42);
      doc.text(`MarketPilot | ${reportPayload.title}`, 14, 16);

      doc.setFontSize(9);
      doc.setTextColor(100, 116, 139);
      doc.text(
        `Generated ${new Date().toISOString().slice(0, 10)} · Active ICP: ${activeTemplate.name} · Portfolio Demo Report`,
        14,
        22
      );

      autoTable(doc, {
        head: [reportPayload.headers],
        body: reportPayload.rows,
        startY: 28,
        styles: { fontSize: 8, cellPadding: 2.5 },
        headStyles: { fillColor: [11, 18, 33], textColor: 255 },
      });

      doc.save(`marketpilot-${activeReport}-${new Date().toISOString().slice(0, 10)}.pdf`);
    } finally {
      setExportingPdf(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Executive GTM Reporting Center
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Generate, preview, and export board-ready CSV and PDF intelligence packs across all 6 report templates.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleExportCsv}>
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Export CSV
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={handleExportPdf}
            disabled={exportingPdf}
          >
            <Download className="h-3.5 w-3.5" />
            {exportingPdf ? "Generating PDF..." : "Export PDF"}
          </Button>
        </div>
      </div>

      {/* Report Selector */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {REPORT_CATALOG.map((rep) => {
          const active = rep.id === activeReport;
          return (
            <button
              key={rep.id}
              type="button"
              onClick={() => setActiveReport(rep.id)}
              className={`rounded-xl border p-4 text-left transition-all cursor-pointer ${
                active
                  ? "border-[#1D4ED8] bg-blue-50/40 ring-1 ring-[#1D4ED8]"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <FileText
                  className={`h-4 w-4 ${active ? "text-[#1D4ED8]" : "text-slate-400"}`}
                />
                {active && <Badge variant="blue">Active Preview</Badge>}
              </div>
              <div className="mt-2 text-xs font-semibold text-slate-900">
                {rep.title}
              </div>
              <p className="mt-1 text-[11px] text-slate-500 leading-relaxed">
                {rep.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* Live Preview Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>{reportPayload.title}</CardTitle>
            <CardDescription>
              Live preview ({reportPayload.rows.length} rows) — ready for CSV or PDF download
            </CardDescription>
          </div>
          <Badge variant="outline">{reportPayload.rows.length} records</Badge>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                {reportPayload.headers.map((h) => (
                  <TableHead key={h}>{h}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {reportPayload.rows.map((row, rIdx) => (
                <TableRow key={rIdx}>
                  {row.map((cell, cIdx) => (
                    <TableCell key={cIdx}>{cell}</TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
