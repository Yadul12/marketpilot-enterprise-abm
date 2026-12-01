import { NextResponse } from "next/server";
import { getAppRuntimeMode, isLlmConfigured, isSupabaseConfigured } from "@/lib/data-mode";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    app: "MarketPilot – Enterprise Account Intelligence & ABM Platform",
    runtimeMode: getAppRuntimeMode(),
    supabaseConfigured: isSupabaseConfigured(),
    llmConfigured: isLlmConfigured(),
    aiMode: isLlmConfigured() ? "LLM_CONFIGURED" : "DETERMINISTIC_FALLBACK",
    timestamp: new Date().toISOString(),
  });
}
