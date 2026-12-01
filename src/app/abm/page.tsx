"use client";

import React, { useMemo, useState } from "react";
import {
  Calendar,
  Check,
  Copy,
  Mail,
  Megaphone,
  MessageSquare,
  Plus,
  ShieldCheck,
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
import { Input, Select, Textarea } from "@/components/ui/input";
import { useMarketPilot } from "@/context/marketpilot-store";
import { BUYER_PERSONAS } from "@/lib/data/seed-personas";
import type { BuyerRole, OutreachChannel, OutreachStatus, SolutionCode } from "@/lib/types";

export default function AbmWorkspacePage() {
  const {
    accounts,
    scoreMap,
    campaigns,
    outreachDrafts,
    createCampaign,
    addOutreachDraft,
    updateOutreachDraft,
    incrementCampaignEngagement,
  } = useMarketPilot();

  const [selectedCampaignId, setSelectedCampaignId] = useState(campaigns[0]?.id ?? "");
  const [newCampName, setNewCampName] = useState("");
  const [newCampSegment, setNewCampSegment] = useState("");
  const [newCampObjective, setNewCampObjective] = useState("");
  const [newCampAccountIds, setNewCampAccountIds] = useState<string[]>(() =>
    accounts.slice(0, 3).map((a) => a.id)
  );

  // Outreach Draft Generator state
  const [draftAccountId, setDraftAccountId] = useState(accounts[0]?.id ?? "");
  const [draftPersona, setDraftPersona] = useState<BuyerRole>("Chief Sales Officer");
  const [draftChannel, setDraftChannel] = useState<OutreachChannel>("Email");
  const [draftTouch, setDraftTouch] = useState(1);
  const [draftFollowUp, setDraftFollowUp] = useState("2026-12-08");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const selectedCampaign = useMemo(
    () => campaigns.find((c) => c.id === selectedCampaignId) ?? campaigns[0],
    [campaigns, selectedCampaignId]
  );

  const campaignDrafts = useMemo(
    () =>
      outreachDrafts.filter((d) =>
        selectedCampaign ? d.campaignId === selectedCampaign.id : true
      ),
    [outreachDrafts, selectedCampaign]
  );

  const handleCreateCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCampName.trim()) return;
    createCampaign({
      name: newCampName.trim(),
      segmentName: newCampSegment.trim() || "Tier 1 FMCG Cohort",
      objective:
        newCampObjective.trim() ||
        "Personalized multi-touch outreach across field sales and distribution buyers.",
      targetAccountIds:
        newCampAccountIds.length > 0 ? newCampAccountIds : [accounts[0].id],
      targetPersonas: ["Chief Sales Officer", "Head of Distribution"],
      recommendedSolutions: ["SFAI", "DMS"] as SolutionCode[],
      touchCadenceDays: [1, 4, 9],
      status: "Active",
    });
    setNewCampName("");
    setNewCampSegment("");
    setNewCampObjective("");
  };

  const handleGenerateDraft = () => {
    const acc = accounts.find((a) => a.id === draftAccountId) ?? accounts[0];
    const persona =
      BUYER_PERSONAS.find((p) => p.role === draftPersona) ?? BUYER_PERSONAS[0];
    const score = scoreMap[acc.id];
    const topSolution = score?.recommendedSolutions[0]?.name ?? "SFAI";
    const challenge =
      acc.potentialBusinessChallenges[0] ?? "multi-tier distribution visibility";

    const subject =
      draftChannel === "Email"
        ? `[Touch #${draftTouch}] ${acc.companyName}: Addressing ${challenge.toLowerCase()}`
        : `LinkedIn Touch #${draftTouch} — ${acc.companyName} (${draftPersona})`;

    const body =
      draftChannel === "Email"
        ? `Hello,\n\nGiven ${acc.companyName}'s ${acc.distributionComplexity.toLowerCase()}-complexity ${acc.industry.toLowerCase()} footprint in ${acc.country}, ${persona.role} teams frequently prioritize:\n• ${persona.businessPriorities[0]}\n\nBased on our commercial fit model (${topSolution}), we would welcome sharing a focused 15-minute benchmarking brief on resolving ${challenge.toLowerCase()}.\n\nKey question for your team: "${persona.suggestedDiscoveryQuestions[0]}"\n\nBest regards,\nEnterprise GTM Team (Draft — Manual Review Required)`
        : `Hi — closely following ${acc.companyName}'s ${acc.industry.toLowerCase()} growth in ${acc.country}. For ${persona.role} leaders navigating ${challenge.toLowerCase()}, ${persona.recommendedMessaging} Happy to send over a concise 2-page benchmark note.`;

    addOutreachDraft({
      campaignId: selectedCampaign?.id ?? campaigns[0]?.id ?? "camp-default",
      accountId: acc.id,
      accountName: acc.companyName,
      personaRole: draftPersona,
      channel: draftChannel,
      touchNumber: draftTouch,
      subject,
      body,
      scheduledFollowUpDate: draftFollowUp,
      status: "Draft Ready",
    });
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Account-Based Marketing (ABM) Workspace
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Build target segments, multi-touch outreach plans, and editable Email/LinkedIn templates with human-in-the-loop governance.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-[11px] font-semibold text-blue-800">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
          <span>Zero Auto-Send Policy: Draft &amp; Review Only</span>
        </div>
      </div>

      {/* Campaigns Selector + Builder */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Megaphone className="h-4 w-4 text-[#1D4ED8]" />
              <span>Active ABM Campaigns</span>
            </CardTitle>
            <CardDescription>
              Select a campaign to manage target accounts, touch cadence, and outreach drafts
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {campaigns.map((camp) => {
              const active = camp.id === selectedCampaign?.id;
              return (
                <div
                  key={camp.id}
                  onClick={() => setSelectedCampaignId(camp.id)}
                  className={`cursor-pointer rounded-xl border p-3.5 transition-all ${
                    active
                      ? "border-[#1D4ED8] bg-blue-50/40 ring-1 ring-[#1D4ED8]"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900">
                      {camp.name}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <Badge variant={camp.status === "Active" ? "tier1" : "outline"}>
                        {camp.status}
                      </Badge>
                      <Badge variant="outline">
                        {camp.targetAccountIds.length} accounts
                      </Badge>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-6 px-2 text-[11px]"
                        onClick={(e) => {
                          e.stopPropagation();
                          incrementCampaignEngagement(camp.id);
                        }}
                      >
                        +1 Engagement ({camp.engagementCount})
                      </Button>
                    </div>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-600">{camp.objective}</p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {camp.recommendedSolutions.map((sol) => (
                      <Badge key={sol} variant="blue">
                        {sol}
                      </Badge>
                    ))}
                    <span className="text-[10px] text-slate-400 ml-auto">
                      Cadence: Day {camp.touchCadenceDays.join(", Day ")}
                    </span>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Create New ABM Campaign</CardTitle>
            <CardDescription>Group accounts into a targeted multi-touch play</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateCampaign} className="space-y-3 text-xs">
              <div>
                <label className="font-medium text-slate-700">Campaign Name</label>
                <Input
                  value={newCampName}
                  onChange={(e) => setNewCampName(e.target.value)}
                  placeholder="e.g., MENA Cold-Chain Retail Vision Wave"
                  className="mt-1"
                />
              </div>
              <div>
                <label className="font-medium text-slate-700">Target Segment</label>
                <Input
                  value={newCampSegment}
                  onChange={(e) => setNewCampSegment(e.target.value)}
                  placeholder="e.g., Tier 1 GCC Dairy & Beverage"
                  className="mt-1"
                />
              </div>
              <div>
                <label className="font-medium text-slate-700">Select Target Accounts</label>
                <select
                  multiple
                  value={newCampAccountIds}
                  onChange={(e) =>
                    setNewCampAccountIds(
                      Array.from(e.target.selectedOptions, (opt) => opt.value)
                    )
                  }
                  className="mt-1 h-24 w-full rounded-lg border border-slate-200 p-2 text-xs"
                >
                  {accounts.slice(0, 18).map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.companyName} ({acc.country})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-medium text-slate-700">Campaign Objective</label>
                <Textarea
                  value={newCampObjective}
                  onChange={(e) => setNewCampObjective(e.target.value)}
                  placeholder="Core value thesis and conversion target..."
                  className="mt-1 min-h-[64px]"
                />
              </div>
              <Button type="submit" variant="primary" size="sm" className="w-full">
                <Plus className="h-3.5 w-3.5" />
                Launch ABM Campaign
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Outreach Generator */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#1D4ED8]" />
            <span>Personalized Outreach Generator (Email &amp; LinkedIn)</span>
          </CardTitle>
          <CardDescription>
            Generates editable templates tailored to account pain points and persona priorities — never auto-sent
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-12 items-end text-xs">
          <div className="sm:col-span-3">
            <label className="font-medium text-slate-700">Target Account</label>
            <Select
              value={draftAccountId}
              onChange={(e) => setDraftAccountId(e.target.value)}
              className="mt-1 text-xs"
            >
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.companyName}
                </option>
              ))}
            </Select>
          </div>
          <div className="sm:col-span-3">
            <label className="font-medium text-slate-700">Buyer Persona</label>
            <Select
              value={draftPersona}
              onChange={(e) => setDraftPersona(e.target.value as BuyerRole)}
              className="mt-1 text-xs"
            >
              {BUYER_PERSONAS.map((p) => (
                <option key={p.id} value={p.role}>
                  {p.role}
                </option>
              ))}
            </Select>
          </div>
          <div className="sm:col-span-2">
            <label className="font-medium text-slate-700">Channel</label>
            <Select
              value={draftChannel}
              onChange={(e) => setDraftChannel(e.target.value as OutreachChannel)}
              className="mt-1 text-xs"
            >
              <option value="Email">Email</option>
              <option value="LinkedIn">LinkedIn</option>
            </Select>
          </div>
          <div className="sm:col-span-1">
            <label className="font-medium text-slate-700">Touch #</label>
            <Input
              type="number"
              min={1}
              max={6}
              value={draftTouch}
              onChange={(e) => setDraftTouch(Number(e.target.value) || 1)}
              className="mt-1 text-xs font-mono"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="font-medium text-slate-700">Follow-up Date</label>
            <Input
              type="date"
              value={draftFollowUp}
              onChange={(e) => setDraftFollowUp(e.target.value)}
              className="mt-1 text-xs"
            />
          </div>
          <div className="sm:col-span-1">
            <Button type="button" variant="primary" className="w-full" onClick={handleGenerateDraft}>
              Generate
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Editable Outreach Drafts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {campaignDrafts.map((draft) => (
          <Card key={draft.id}>
            <CardHeader className="pb-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge variant="navy">
                    {draft.channel === "Email" ? (
                      <Mail className="h-3 w-3" />
                    ) : (
                      <MessageSquare className="h-3 w-3" />
                    )}
                    {draft.channel} · Touch #{draft.touchNumber}
                  </Badge>
                  <span className="text-xs font-semibold text-slate-900">
                    {draft.accountName}
                  </span>
                </div>
                <Select
                  value={draft.status}
                  onChange={(e) =>
                    updateOutreachDraft(draft.id, {
                      status: e.target.value as OutreachStatus,
                    })
                  }
                  className="h-7 w-40 text-[11px]"
                >
                  <option value="Draft Ready">Draft Ready</option>
                  <option value="Reviewed">Reviewed</option>
                  <option value="Scheduled (Manual)">Scheduled (Manual)</option>
                  <option value="Logged">Logged</option>
                </Select>
              </div>
              <CardDescription>Target Role: {draft.personaRole}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <Input
                value={draft.subject}
                onChange={(e) =>
                  updateOutreachDraft(draft.id, { subject: e.target.value })
                }
                className="text-xs font-medium"
              />
              <Textarea
                rows={5}
                value={draft.body}
                onChange={(e) =>
                  updateOutreachDraft(draft.id, { body: e.target.value })
                }
                className="text-xs leading-relaxed"
              />
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-2 text-slate-500">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>Follow-up:</span>
                  <input
                    type="date"
                    value={draft.scheduledFollowUpDate}
                    onChange={(e) =>
                      updateOutreachDraft(draft.id, {
                        scheduledFollowUpDate: e.target.value,
                      })
                    }
                    className="rounded border border-slate-200 px-2 py-0.5 text-xs"
                  />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    handleCopy(draft.id, `${draft.subject}\n\n${draft.body}`)
                  }
                >
                  {copiedId === draft.id ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy Draft
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
