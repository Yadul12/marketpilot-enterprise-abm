import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { AppShell } from "@/components/layout/app-shell";
import { MarketPilotProvider } from "@/context/marketpilot-store";
import { getAppRuntimeMode } from "@/lib/data-mode";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "MarketPilot | Enterprise Account Intelligence & ABM Platform",
  description:
    "Independent enterprise FMCG/CPG account intelligence, ICP scoring, AI research, ABM workspace, and revenue pipeline platform.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const isDemoMode = getAppRuntimeMode() === "DEMO_MODE";

  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen bg-[#F8FAFC] text-[#0F172A] antialiased">
        <MarketPilotProvider isDemoMode={isDemoMode}>
          <AppShell>{children}</AppShell>
        </MarketPilotProvider>
      </body>
    </html>
  );
}
