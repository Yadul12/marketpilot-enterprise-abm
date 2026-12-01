"use client";

import React, { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

export function ChartFrame({
  height = 260,
  children,
}: {
  height?: number;
  children: React.ReactNode;
}) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (!mounted) {
    return (
      <div
        style={{ height }}
        className="w-full animate-pulse rounded-lg bg-slate-100/80"
      />
    );
  }

  return (
    <div style={{ width: "100%", height }} className="min-w-0">
      {children}
    </div>
  );
}
