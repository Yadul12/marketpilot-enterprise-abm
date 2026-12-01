"use client";

import React, { useMemo, useState } from "react";
import { Briefcase, Calendar, Plus, TrendingDown, User } from "lucide-react";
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
import { Tabs } from "@/components/ui/tabs";
import { CRM_STAGE_ORDER, useMarketPilot } from "@/context/marketpilot-store";
import type { CRMOpportunity, CRMStage } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/utils";

const LOST_COLORS = ["#E11D48", "#D97706", "#475569", "#6366F1"];

export default function EnterpriseCrmPage() {
  const {
    accounts,
    opportunities,
    activities,
    createOpportunity,
    moveOpportunityStage,
    updateOpportunity,
    logActivity,
  } = useMarketPilot();

  const [viewMode, setViewMode] = useState("board");
  const [selectedOpp, setSelectedOpp] = useState<CRMOpportunity | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  // Add deal form
  const [newAccountId, setNewAccountId] = useState(accounts[0]?.id ?? "");
  const [newOwner, setNewOwner] = useState("A. Mehta (Enterprise AE)");
  const [newStage, setNewStage] = useState<CRMStage>("Qualified");
  const [newValue, setNewValue] = useState(280000);
  const [newFollowUp, setNewFollowUp] = useState("2026-12-12");
  const [newNotes, setNewNotes] = useState("");

  // Modal activity note
  const [noteInput, setNoteInput] = useState("");
  const [lostReasonPrompt, setLostReasonPrompt] = useState("Timing / ERP Freeze");

  const activeOpp = useMemo(
    () => (selectedOpp ? opportunities.find((o) => o.id === selectedOpp.id) ?? null : null),
    [opportunities, selectedOpp]
  );

  const stageAnalytics = useMemo(() => {
    return CRM_STAGE_ORDER.map((stage) => {
      const deals = opportunities.filter((o) => o.stage === stage);
      return {
        stage,
        shortStage: stage.replace(" Scheduled", ""),
        count: deals.length,
        valueUsd: deals.reduce((s, d) => s + d.pipelineValueUsd, 0),
      };
    });
  }, [opportunities]);

  const lostReasonData = useMemo(() => {
    const lost = opportunities.filter((o) => o.stage === "Lost");
    const counts: Record<string, { reason: string; count: number; valueUsd: number }> = {};
    for (const o of lost) {
      const reason = o.lostReason || "Unspecified";
      if (!counts[reason]) counts[reason] = { reason, count: 0, valueUsd: 0 };
      counts[reason].count += 1;
      counts[reason].valueUsd += o.pipelineValueUsd;
    }
    return Object.values(counts);
  }, [opportunities]);

  const openPipelineUsd = useMemo(
    () =>
      opportunities
        .filter((o) => o.stage !== "Lost")
        .reduce((s, o) => s + o.pipelineValueUsd, 0),
    [opportunities]
  );

  const weightedForecastUsd = useMemo(
    () =>
      opportunities
        .filter((o) => o.stage !== "Lost")
        .reduce((s, o) => s + (o.pipelineValueUsd * o.probabilityPct) / 100, 0),
    [opportunities]
  );

  const handleCreateOpp = (e: React.FormEvent) => {
    e.preventDefault();
    const acc = accounts.find((a) => a.id === newAccountId) ?? accounts[0];
    createOpportunity({
      accountId: acc.id,
      accountName: acc.companyName,
      stage: newStage,
      owner: newOwner,
      pipelineValueUsd: Number(newValue) || 100000,
      probabilityPct: newStage === "Won" ? 100 : newStage === "Lost" ? 0 : 25,
      nextFollowUpDate: newFollowUp,
      notes: newNotes || "New simulated enterprise opportunity.",
    });
    setAddOpen(false);
    setNewNotes("");
  };

  const handleAddActivityNote = () => {
    if (!activeOpp || !noteInput.trim()) return;
    logActivity({
      accountId: activeOpp.accountId,
      accountName: activeOpp.accountName,
      type: "Discovery Note",
      actor: activeOpp.owner,
      summary: noteInput.trim(),
    });
    updateOpportunity(activeOpp.id, {
      notes: `${activeOpp.notes}\n• [${new Date().toISOString().slice(0, 10)}] ${noteInput.trim()}`,
    });
    setNoteInput("");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Mini Enterprise CRM (11-Stage Pipeline)
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Manage account ownership, follow-ups, stage transitions, conversion velocity, and lost-reason analysis (simulated deals).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Tabs
            items={[
              { value: "board", label: "Pipeline Board" },
              { value: "table", label: "Table View" },
              { value: "analytics", label: "Conversion & Loss Analysis" },
            ]}
            value={viewMode}
            onChange={setViewMode}
          />
          <Button variant="primary" size="sm" onClick={() => setAddOpen(true)}>
            <Plus className="h-3.5 w-3.5" />
            New Opportunity
          </Button>
        </div>
      </div>

      {/* Pipeline Summary Bar */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-[11px] uppercase tracking-wider text-slate-500">
              Active + Won Pipeline (Sim.)
            </div>
            <div className="mt-1 text-xl font-semibold text-slate-900 font-mono tabular-nums">
              {formatCurrency(openPipelineUsd)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-[11px] uppercase tracking-wider text-slate-500">
              Weighted Forecast (Sim.)
            </div>
            <div className="mt-1 text-xl font-semibold text-[#1D4ED8] font-mono tabular-nums">
              {formatCurrency(Math.round(weightedForecastUsd))}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-[11px] uppercase tracking-wider text-slate-500">
              Total Tracked Deals
            </div>
            <div className="mt-1 text-xl font-semibold text-slate-900 font-mono tabular-nums">
              {opportunities.length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-[11px] uppercase tracking-wider text-slate-500">
              Closed Won / Lost
            </div>
            <div className="mt-1 text-xl font-semibold text-slate-900 font-mono tabular-nums">
              {opportunities.filter((o) => o.stage === "Won").length} Won ·{" "}
              {opportunities.filter((o) => o.stage === "Lost").length} Lost
            </div>
          </CardContent>
        </Card>
      </div>

      {viewMode === "board" && (
        <div className="flex gap-3 overflow-x-auto pb-4">
          {CRM_STAGE_ORDER.map((stage) => {
            const stageDeals = opportunities.filter((o) => o.stage === stage);
            const stageSum = stageDeals.reduce((s, d) => s + d.pipelineValueUsd, 0);
            const isWon = stage === "Won";
            const isLost = stage === "Lost";

            return (
              <div
                key={stage}
                className="w-64 shrink-0 rounded-xl border border-slate-200 bg-slate-100/70 flex flex-col"
              >
                <div className="border-b border-slate-200 bg-white rounded-t-xl px-3.5 py-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-xs font-semibold ${
                        isWon
                          ? "text-emerald-700"
                          : isLost
                          ? "text-rose-700"
                          : "text-slate-900"
                      }`}
                    >
                      {stage}
                    </span>
                    <Badge variant="outline">{stageDeals.length}</Badge>
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] text-slate-500 tabular-nums">
                    {formatCurrency(stageSum)}
                  </div>
                </div>

                <div className="p-2.5 space-y-2.5 flex-1">
                  {stageDeals.map((opp) => (
                    <div
                      key={opp.id}
                      onClick={() => setSelectedOpp(opp)}
                      className="cursor-pointer rounded-lg border border-slate-200 bg-white p-3 shadow-2xs hover:border-[#1D4ED8] transition-colors space-y-2"
                    >
                      <div className="flex items-start justify-between gap-1">
                        <span className="text-xs font-semibold text-slate-900 leading-snug">
                          {opp.accountName}
                        </span>
                      </div>
                      <div className="font-mono text-xs font-semibold text-[#1D4ED8] tabular-nums">
                        {formatCurrency(opp.pipelineValueUsd)}
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-slate-500">
                        <span className="flex items-center gap-1 truncate">
                          <User className="h-3 w-3 shrink-0" />
                          {opp.owner.split(" (")[0]}
                        </span>
                        <span className="flex items-center gap-1 shrink-0">
                          <Calendar className="h-3 w-3" />
                          {formatDate(opp.nextFollowUpDate)}
                        </span>
                      </div>
                      {opp.lostReason && (
                        <Badge variant="danger">{opp.lostReason}</Badge>
                      )}
                    </div>
                  ))}
                  {stageDeals.length === 0 && (
                    <div className="rounded-lg border border-dashed border-slate-300 p-4 text-center text-[11px] text-slate-400">
                      No deals in {stage}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {viewMode === "table" && (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Account</TableHead>
                  <TableHead>Stage</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead>Pipeline Value</TableHead>
                  <TableHead>Prob.</TableHead>
                  <TableHead>Next Follow-Up</TableHead>
                  <TableHead>Move Stage</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {opportunities.map((opp) => (
                  <TableRow key={opp.id}>
                    <TableCell
                      className="font-semibold text-slate-900 cursor-pointer hover:text-[#1D4ED8]"
                      onClick={() => setSelectedOpp(opp)}
                    >
                      {opp.accountName}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          opp.stage === "Won"
                            ? "tier1"
                            : opp.stage === "Lost"
                            ? "danger"
                            : "blue"
                        }
                      >
                        {opp.stage}
                      </Badge>
                    </TableCell>
                    <TableCell>{opp.owner}</TableCell>
                    <TableCell className="font-mono font-semibold tabular-nums">
                      {formatCurrency(opp.pipelineValueUsd)}
                    </TableCell>
                    <TableCell className="font-mono tabular-nums">
                      {opp.probabilityPct}%
                    </TableCell>
                    <TableCell className="tabular-nums">
                      {formatDate(opp.nextFollowUpDate)}
                    </TableCell>
                    <TableCell>
                      <Select
                        value={opp.stage}
                        onChange={(e) =>
                          moveOpportunityStage(
                            opp.id,
                            e.target.value as CRMStage,
                            e.target.value === "Lost" ? "Timing / ERP Freeze" : undefined
                          )
                        }
                        className="h-7 w-40 text-[11px]"
                      >
                        {CRM_STAGE_ORDER.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </Select>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {viewMode === "analytics" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle>11-Stage Pipeline Distribution</CardTitle>
              <CardDescription>Deal count across every CRM stage</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartFrame height={280}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={stageAnalytics}
                    margin={{ top: 8, right: 12, left: -12, bottom: 32 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis
                      dataKey="shortStage"
                      tick={{ fontSize: 10, fill: "#475569" }}
                      angle={-25}
                      textAnchor="end"
                      interval={0}
                    />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#64748B" }} />
                    <Tooltip />
                    <Bar dataKey="count" name="Deals" fill="#1D4ED8" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartFrame>
            </CardContent>
          </Card>

          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingDown className="h-4 w-4 text-rose-600" />
                <span>Lost-Reason Analysis</span>
              </CardTitle>
              <CardDescription>Root causes for closed-lost opportunities</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <ChartFrame height={190}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={lostReasonData}
                      dataKey="count"
                      nameKey="reason"
                      cx="50%"
                      cy="50%"
                      innerRadius={44}
                      outerRadius={72}
                    >
                      {lostReasonData.map((entry, idx) => (
                        <Cell
                          key={entry.reason}
                          fill={LOST_COLORS[idx % LOST_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </ChartFrame>
              <div className="space-y-1.5 text-xs">
                {lostReasonData.map((item, idx) => (
                  <div
                    key={item.reason}
                    className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{
                          backgroundColor: LOST_COLORS[idx % LOST_COLORS.length],
                        }}
                      />
                      <span className="font-medium text-slate-800">{item.reason}</span>
                    </div>
                    <span className="font-mono text-slate-600 tabular-nums">
                      {item.count} deal(s) · {formatCurrency(item.valueUsd)}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Opportunity Detail & Activity Modal */}
      <Dialog
        open={Boolean(activeOpp)}
        onClose={() => setSelectedOpp(null)}
        title={activeOpp ? `${activeOpp.accountName} — Opportunity` : ""}
        subtitle={activeOpp ? `Owner: ${activeOpp.owner}` : undefined}
      >
        {activeOpp && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="font-medium text-slate-700">Pipeline Stage</label>
                <Select
                  value={activeOpp.stage}
                  onChange={(e) =>
                    moveOpportunityStage(
                      activeOpp.id,
                      e.target.value as CRMStage,
                      e.target.value === "Lost" ? lostReasonPrompt : undefined
                    )
                  }
                  className="mt-1 text-xs"
                >
                  {CRM_STAGE_ORDER.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="font-medium text-slate-700">Pipeline Value ($)</label>
                <Input
                  type="number"
                  value={activeOpp.pipelineValueUsd}
                  onChange={(e) =>
                    updateOpportunity(activeOpp.id, {
                      pipelineValueUsd: Number(e.target.value) || 0,
                    })
                  }
                  className="mt-1 font-mono text-xs"
                />
              </div>
              <div>
                <label className="font-medium text-slate-700">Next Follow-Up</label>
                <Input
                  type="date"
                  value={activeOpp.nextFollowUpDate}
                  onChange={(e) =>
                    updateOpportunity(activeOpp.id, {
                      nextFollowUpDate: e.target.value,
                    })
                  }
                  className="mt-1 text-xs"
                />
              </div>
            </div>

            {activeOpp.stage === "Lost" && (
              <div>
                <label className="font-medium text-rose-700">Lost Reason</label>
                <Select
                  value={activeOpp.lostReason || lostReasonPrompt}
                  onChange={(e) => {
                    setLostReasonPrompt(e.target.value);
                    updateOpportunity(activeOpp.id, { lostReason: e.target.value });
                  }}
                  className="mt-1 text-xs"
                >
                  <option value="Timing / ERP Freeze">Timing / ERP Freeze</option>
                  <option value="Budget Reallocated">Budget Reallocated</option>
                  <option value="In-House Build Preference">In-House Build Preference</option>
                  <option value="Incumbent Competitor Retained">Incumbent Competitor Retained</option>
                </Select>
              </div>
            )}

            <div>
              <label className="font-medium text-slate-700">Deal Notes</label>
              <Textarea
                rows={4}
                value={activeOpp.notes}
                onChange={(e) =>
                  updateOpportunity(activeOpp.id, { notes: e.target.value })
                }
                className="mt-1 text-xs"
              />
            </div>

            <div className="border-t border-slate-100 pt-3 space-y-2">
              <div className="font-semibold text-slate-900">
                Log Activity &amp; Account History
              </div>
              <div className="flex gap-2">
                <Input
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Log call summary or next step..."
                  className="text-xs"
                />
                <Button type="button" variant="primary" size="sm" onClick={handleAddActivityNote}>
                  Log Note
                </Button>
              </div>
              <div className="max-h-40 overflow-y-auto space-y-1.5 pt-1">
                {activities
                  .filter((a) => a.accountId === activeOpp.accountId)
                  .map((a) => (
                    <div
                      key={a.id}
                      className="rounded-lg bg-slate-50 border border-slate-100 p-2 text-[11px]"
                    >
                      <span className="font-semibold text-slate-800">{a.type}:</span>{" "}
                      <span className="text-slate-600">{a.summary}</span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}
      </Dialog>

      {/* New Opportunity Modal */}
      <Dialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Create Enterprise Opportunity"
        subtitle="Track simulated commercial pipeline in MarketPilot CRM"
      >
        <form onSubmit={handleCreateOpp} className="space-y-3 text-xs">
          <div>
            <label className="font-medium text-slate-700">Target Account</label>
            <Select
              value={newAccountId}
              onChange={(e) => setNewAccountId(e.target.value)}
              className="mt-1"
            >
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.companyName} ({acc.country})
                </option>
              ))}
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-medium text-slate-700">Initial Stage</label>
              <Select
                value={newStage}
                onChange={(e) => setNewStage(e.target.value as CRMStage)}
                className="mt-1"
              >
                {CRM_STAGE_ORDER.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="font-medium text-slate-700">Pipeline Value ($)</label>
              <Input
                type="number"
                value={newValue}
                onChange={(e) => setNewValue(Number(e.target.value) || 0)}
                className="mt-1 font-mono"
              />
            </div>
            <div>
              <label className="font-medium text-slate-700">Account Owner</label>
              <Input
                value={newOwner}
                onChange={(e) => setNewOwner(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <label className="font-medium text-slate-700">Next Follow-Up</label>
              <Input
                type="date"
                value={newFollowUp}
                onChange={(e) => setNewFollowUp(e.target.value)}
                className="mt-1"
              />
            </div>
          </div>
          <div>
            <label className="font-medium text-slate-700">Notes</label>
            <Textarea
              value={newNotes}
              onChange={(e) => setNewNotes(e.target.value)}
              className="mt-1"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              <Briefcase className="h-3.5 w-3.5" />
              Create Opportunity
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
