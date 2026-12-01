export type AppRuntimeMode = "DEMO_MODE" | "SUPABASE_CONNECTED";

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return Boolean(url && url.trim().length > 0 && anonKey && anonKey.trim().length > 0);
}

export function isLlmConfigured(): boolean {
  const key = process.env.LLM_API_KEY || process.env.OPENAI_API_KEY;
  return Boolean(key && key.trim().length > 0);
}

export function getAppRuntimeMode(): AppRuntimeMode {
  if (process.env.NEXT_PUBLIC_APP_MODE === "demo") {
    return isSupabaseConfigured() ? "SUPABASE_CONNECTED" : "DEMO_MODE";
  }
  return isSupabaseConfigured() ? "SUPABASE_CONNECTED" : "DEMO_MODE";
}
