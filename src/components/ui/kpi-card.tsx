import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function KpiCard({
  label,
  value,
  subtext,
  icon: Icon,
  accent = "navy",
}: {
  label: string;
  value: string | number;
  subtext: string;
  icon: React.ComponentType<{ className?: string }>;
  accent?: "navy" | "blue" | "emerald" | "amber";
}) {
  const accentClasses = {
    navy: "bg-slate-900 text-white",
    blue: "bg-blue-50 text-[#1D4ED8]",
    emerald: "bg-emerald-50 text-emerald-700",
    amber: "bg-amber-50 text-amber-700",
  }[accent];

  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 truncate">
              {label}
            </p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
              {value}
            </p>
          </div>
          <div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg", accentClasses)}>
            <Icon className="h-4 w-4" />
          </div>
        </div>
        <p className="mt-2 text-[11px] text-slate-500 truncate">{subtext}</p>
      </CardContent>
    </Card>
  );
}
