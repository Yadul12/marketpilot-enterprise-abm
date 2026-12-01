"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  HelpCircle,
  MessageSquareQuote,
  ShieldCheck,
  Target,
  Users,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Select } from "@/components/ui/input";
import { useMarketPilot } from "@/context/marketpilot-store";
import { BUYER_PERSONAS } from "@/lib/data/seed-personas";

export default function BuyerPersonasPage() {
  const { accounts, scoreMap } = useMarketPilot();
  const [selectedPersonaId, setSelectedPersonaId] = useState(BUYER_PERSONAS[0].id);
  const [contextAccountId, setContextAccountId] = useState(accounts[0]?.id ?? "");

  const persona = useMemo(
    () => BUYER_PERSONAS.find((p) => p.id === selectedPersonaId) ?? BUYER_PERSONAS[0],
    [selectedPersonaId]
  );

  const contextAccount = useMemo(
    () => accounts.find((a) => a.id === contextAccountId) ?? accounts[0],
    [accounts, contextAccountId]
  );

  const contextScore = contextAccount ? scoreMap[contextAccount.id] : undefined;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Enterprise Buyer Persona Intelligence
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Role-based commercial priorities, objections, messaging, and discovery playbooks across 8 CPG buying committee roles.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-medium text-emerald-800">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
          <span>Role-Level Intelligence Only — No Fabricated Contacts or PII</span>
        </div>
      </div>

      {/* Persona Selector Grid */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-8">
        {BUYER_PERSONAS.map((p) => {
          const active = p.id === persona.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedPersonaId(p.id)}
              className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                active
                  ? "border-[#1D4ED8] bg-[#0B1221] text-white shadow-sm"
                  : "border-slate-200 bg-white text-slate-800 hover:border-slate-300"
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <Users
                  className={`h-3.5 w-3.5 ${active ? "text-blue-300" : "text-slate-400"}`}
                />
                <span
                  className={`text-[10px] font-mono ${
                    active ? "text-blue-200" : "text-slate-400"
                  }`}
                >
                  {p.seniority}
                </span>
              </div>
              <div className="mt-2 text-xs font-semibold leading-snug">{p.role}</div>
              <div
                className={`mt-1 text-[10px] truncate ${
                  active ? "text-slate-300" : "text-slate-500"
                }`}
              >
                {p.department}
              </div>
            </button>
          );
        })}
      </div>

      {/* Account Context Bar */}
      <Card>
        <CardContent className="p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-xs text-slate-600">
            <strong className="text-slate-900">Account Context Preview:</strong> Tailor persona relevance against a specific prospect&rsquo;s distribution profile:
          </div>
          <div className="flex items-center gap-3">
            <Select
              value={contextAccount?.id ?? ""}
              onChange={(e) => setContextAccountId(e.target.value)}
              className="w-64 text-xs"
            >
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.companyName} ({acc.country})
                </option>
              ))}
            </Select>
            {contextScore && (
              <Badge variant="blue">
                Lead Wedge: {contextScore.recommendedSolutions[0]?.code}
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Main Persona Dossier */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-4 w-4 text-[#1D4ED8]" />
              <span>Business Priorities &amp; Operational Challenges</span>
            </CardTitle>
            <CardDescription>{persona.role} · {persona.department}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <div>
              <h4 className="font-semibold text-slate-900 mb-2">Core Priorities</h4>
              <ul className="space-y-1.5">
                {persona.businessPriorities.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-slate-700">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="border-t border-slate-100 pt-3">
              <h4 className="font-semibold text-slate-900 mb-2">Operational Challenges</h4>
              <ul className="space-y-1.5">
                {persona.operationalChallenges.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-slate-700">
                    <AlertCircle className="h-3.5 w-3.5 text-amber-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="border-t border-slate-100 pt-3">
              <h4 className="font-semibold text-slate-900 mb-2">Purchase Triggers</h4>
              <ul className="space-y-1.5">
                {persona.purchaseTriggers.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-slate-700">
                    <Zap className="h-3.5 w-3.5 text-[#1D4ED8] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquareQuote className="h-4 w-4 text-[#1D4ED8]" />
              <span>Messaging, Benefits &amp; Objection Handling</span>
            </CardTitle>
            <CardDescription>
              Aligned to {contextAccount?.companyName ?? "target FMCG enterprises"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3.5">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-blue-700">
                Recommended Value Messaging
              </div>
              <p className="mt-1 text-sm font-medium text-slate-900">
                &ldquo;{persona.recommendedMessaging}&rdquo;
              </p>
              {contextAccount && (
                <p className="mt-2 text-[11px] text-slate-600">
                  Contextual hook for <strong>{contextAccount.companyName}</strong>: Anchor on{" "}
                  {contextAccount.potentialBusinessChallenges[0]?.toLowerCase() ?? "field distribution visibility"}.
                </p>
              )}
            </div>

            <div>
              <h4 className="font-semibold text-slate-900 mb-2">Relevant Product Benefits</h4>
              <div className="space-y-2">
                {persona.relevantProductBenefits.map((b) => (
                  <div
                    key={b.solution}
                    className="rounded-lg border border-slate-200 bg-slate-50/70 p-2.5 flex items-start gap-2.5"
                  >
                    <Badge variant="navy" className="shrink-0">
                      {b.solution}
                    </Badge>
                    <span className="text-slate-700 leading-relaxed">{b.benefit}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-slate-900 mb-2">Potential Objections &amp; Rebuttals</h4>
              <div className="space-y-2">
                {persona.potentialObjections.map((obj) => (
                  <div
                    key={obj.objection}
                    className="rounded-lg border border-slate-200 p-3 space-y-1"
                  >
                    <div className="font-medium text-rose-700">
                      Objection: &ldquo;{obj.objection}&rdquo;
                    </div>
                    <div className="text-slate-600">
                      <strong>Strategy:</strong> {obj.responseStrategy}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Discovery Questions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HelpCircle className="h-4 w-4 text-[#1D4ED8]" />
            <span>Suggested Discovery Questions for {persona.role}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 md:grid-cols-3 text-xs">
          {persona.suggestedDiscoveryQuestions.map((q, idx) => (
            <div
              key={q}
              className="rounded-xl border border-slate-200 bg-slate-50/60 p-4"
            >
              <div className="font-mono text-[10px] font-semibold text-[#1D4ED8] mb-1">
                QUESTION 0{idx + 1}
              </div>
              <p className="text-slate-800 leading-relaxed">{q}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
