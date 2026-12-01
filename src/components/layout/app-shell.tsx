"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Award,
  BarChart3,
  Briefcase,
  Building2,
  Compass,
  Database,
  FileSpreadsheet,
  GitBranch,
  LayoutDashboard,
  Megaphone,
  Menu,
  RefreshCw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Select } from "@/components/ui/input";
import { useMarketPilot } from "@/context/marketpilot-store";
import { cn } from "@/lib/utils";

interface NavGroup {
  label: string;
  items: {
    href: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    moduleCode: string;
  }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: "Command Center",
    items: [
      { href: "/", label: "Executive Dashboard", icon: LayoutDashboard, moduleCode: "M1" },
      { href: "/reports", label: "Executive Reports", icon: FileSpreadsheet, moduleCode: "M11" },
    ],
  },
  {
    label: "Account Intelligence",
    items: [
      { href: "/accounts", label: "Account Database", icon: Building2, moduleCode: "M2" },
      { href: "/research", label: "AI Account Research", icon: Sparkles, moduleCode: "M7" },
      { href: "/personas", label: "Buyer Personas", icon: Users, moduleCode: "M5" },
    ],
  },
  {
    label: "GTM Strategy & Fit",
    items: [
      { href: "/icp", label: "ICP Builder", icon: SlidersHorizontal, moduleCode: "M3" },
      { href: "/scoring", label: "Scoring Engine", icon: Award, moduleCode: "M4" },
      { href: "/solution-map", label: "Product-Pain Map", icon: GitBranch, moduleCode: "M6" },
      { href: "/market-sizing", label: "TAM / SAM / SOM", icon: TrendingUp, moduleCode: "M10" },
    ],
  },
  {
    label: "Revenue Execution",
    items: [
      { href: "/abm", label: "ABM Workspace", icon: Megaphone, moduleCode: "M8" },
      { href: "/crm", label: "Enterprise CRM", icon: Briefcase, moduleCode: "M9" },
    ],
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    icpTemplates,
    activeTemplate,
    setActiveTemplateId,
    isDemoMode,
    resetDemoData,
    accounts,
  } = useMarketPilot();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [envModalOpen, setEnvModalOpen] = useState(false);
  const [quickJump, setQuickJump] = useState("");

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickJump.trim()) return;
    router.push(`/accounts?q=${encodeURIComponent(quickJump.trim())}`);
    setQuickJump("");
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0B1221] text-slate-200 select-none">
      {/* Brand Lockup */}
      <div className="flex h-16 items-center gap-3 border-b border-slate-800/90 px-5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1D4ED8] text-white shadow-sm">
          <Compass className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-semibold tracking-tight text-white">
              MarketPilot
            </span>
            <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] font-medium text-blue-300">
              ABM
            </span>
          </div>
          <p className="truncate text-[10px] text-slate-400">
            FMCG Account Intelligence
          </p>
        </div>
      </div>

      {/* Navigation Groups */}
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <div className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              {group.label}
            </div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileNavOpen(false)}
                    className={cn(
                      "group flex items-center justify-between rounded-lg px-3 py-2 text-[13px] font-medium transition-all",
                      isActive
                        ? "bg-[#1D4ED8] text-white shadow-xs"
                        : "text-slate-300 hover:bg-slate-800/70 hover:text-white"
                    )}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <Icon
                        className={cn(
                          "h-4 w-4 shrink-0",
                          isActive
                            ? "text-white"
                            : "text-slate-400 group-hover:text-slate-200"
                        )}
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    <span
                      className={cn(
                        "font-mono text-[10px]",
                        isActive ? "text-blue-100" : "text-slate-600"
                      )}
                    >
                      {item.moduleCode}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Compliance & Portfolio Disclosure Footer */}
      <div className="border-t border-slate-800/90 p-4 text-[11px] text-slate-400">
        <div className="flex items-center gap-1.5 font-medium text-slate-300">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
          <span>12 Reference Customers Excluded</span>
        </div>
        <p className="mt-1.5 leading-relaxed text-[10px] text-slate-500">
          Independent portfolio project inspired by enterprise FMCG/CPG GTM workflows. Not affiliated with or endorsed by Salescode.ai.
        </p>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64 border-r border-slate-800">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setMobileNavOpen(false)}
          />
          <div className="relative z-10 w-64 max-w-[85vw]">
            {sidebarContent}
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              className="absolute right-3 top-4 rounded-md p-1 text-slate-400 hover:text-white"
              aria-label="Close navigation"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}

      {/* Main Content Frame */}
      <div className="flex flex-1 flex-col lg:pl-64 min-w-0">
        {/* Top Enterprise Header */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 sm:px-6 backdrop-blur">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>

            <form
              onSubmit={handleQuickSearch}
              className="relative hidden sm:block w-64 md:w-80"
            >
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                value={quickJump}
                onChange={(e) => setQuickJump(e.target.value)}
                placeholder={`Search ${accounts.length} FMCG accounts...`}
                className="h-8 w-full rounded-lg border border-slate-200 bg-slate-50/70 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
              />
            </form>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Active ICP Model Switcher */}
            <div className="hidden md:flex items-center gap-2">
              <span className="text-[11px] font-medium text-slate-500">
                Active ICP:
              </span>
              <Select
                aria-label="Active ICP Template"
                value={activeTemplate.id}
                onChange={(e) => setActiveTemplateId(e.target.value)}
                className="h-8 w-52 text-xs font-medium bg-slate-50"
              >
                {icpTemplates.map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>
                    {tpl.name}
                  </option>
                ))}
              </Select>
            </div>

            <button
              type="button"
              onClick={() => setEnvModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-100 transition-colors cursor-pointer"
            >
              <Database className="h-3 w-3" />
              <span>{isDemoMode ? "DEMO MODE" : "SUPABASE LIVE"}</span>
            </button>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>

        <footer className="border-t border-slate-200 bg-white px-6 py-3 text-[11px] text-slate-500 flex flex-wrap items-center justify-between gap-2">
          <span>
            MarketPilot Enterprise Account Intelligence &amp; ABM Platform · Portfolio Build
          </span>
          <span className="flex items-center gap-3">
            <BarChart3 className="h-3.5 w-3.5 text-slate-400" />
            <span>
              Simulated metrics &amp; AI hypotheses are explicitly labelled. Zero auto-send outreach.
            </span>
          </span>
        </footer>
      </div>

      {/* Environment & Demo Disclosure Modal */}
      <Dialog
        open={envModalOpen}
        onClose={() => setEnvModalOpen(false)}
        title="Runtime Mode & Data Governance"
        subtitle="Environment status, Supabase RLS readiness, and local demo persistence"
        maxWidthClass="max-w-lg"
      >
        <div className="space-y-4 text-xs text-slate-700">
          <div className="rounded-lg border border-amber-200 bg-amber-50/80 p-3.5">
            <div className="flex items-center gap-2 font-semibold text-amber-900">
              <Database className="h-4 w-4" />
              <span>
                {isDemoMode
                  ? "Active Mode: DEMO_MODE (Seeded Data + Local Persistence)"
                  : "Active Mode: Supabase PostgreSQL Connected"}
              </span>
            </div>
            <p className="mt-1.5 leading-relaxed text-amber-800">
              {isDemoMode
                ? "Supabase environment credentials are not configured on this deployment, so MarketPilot runs cleanly in DEMO_MODE using 34 seeded FMCG accounts and browser-local storage persistence."
                : "Connected to Supabase PostgreSQL with Row Level Security policies enabled."}
            </p>
          </div>

          <div className="space-y-2 rounded-lg border border-slate-200 p-3.5 bg-slate-50/60">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Exclusion Guard</span>
              <Badge variant="tier1">Active (12 Customers Blocked)</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Automated Email / LinkedIn Send</span>
              <Badge variant="blue">Disabled (Manual Review Only)</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Portfolio Attribution</span>
              <span className="font-medium text-slate-800">Independent Portfolio Project</span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                resetDemoData();
                setEnvModalOpen(false);
              }}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Reset Demo Workspace
            </Button>
            <Button variant="default" size="sm" onClick={() => setEnvModalOpen(false)}>
              Done
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
