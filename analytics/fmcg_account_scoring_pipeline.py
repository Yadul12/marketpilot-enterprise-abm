"""
MarketPilot – Python & Pandas Enterprise Account Scoring Pipeline
-----------------------------------------------------------------
Loads demonstration FMCG/CPG account data, enforces the mandatory exclusion list
of existing Salescode.ai customer references, computes explainable 9-criterion
weighted ICP scores (0-100), assigns Tier 1/2/3 classifications, and outputs
CSV + JSON analytical summaries.
"""

from __future__ import annotations

import json
from pathlib import Path
from typing import Dict, List

import pandas as pd

BASE_DIR = Path(__file__).resolve().parent
DATA_CSV = BASE_DIR / "data" / "seed_accounts.csv"
OUTPUT_DIR = BASE_DIR / "output"

EXCLUDED_CUSTOMERS = [
    "coca-cola",
    "itc",
    "pepsico",
    "colgate",
    "johnson & johnson",
    "p&g",
    "procter & gamble",
    "mondelez",
    "mars",
    "reckitt",
    "perfetti",
    "bata",
    "pladis",
]

DEFAULT_WEIGHTS: Dict[str, float] = {
    "industryFit": 12.0,
    "companyScale": 10.0,
    "retailDistributionFootprint": 15.0,
    "distributorComplexity": 14.0,
    "geographicPresence": 9.0,
    "skuComplexity": 10.0,
    "fieldSalesforceRequirements": 13.0,
    "digitalTransformationReadiness": 8.0,
    "potentialValueOfAutomation": 9.0,
}


def is_excluded_company(name: str) -> bool:
    lowered = f" {name.lower().strip()} "
    return any(f" {ref} " in lowered or lowered.strip() == ref for ref in EXCLUDED_CUSTOMERS)


def normalize_weights(weights: Dict[str, float]) -> Dict[str, float]:
    total = sum(max(0.0, w) for w in weights.values())
    if total <= 0:
        equal = 100.0 / len(weights)
        return {k: equal for k in weights}
    return {k: (max(0.0, w) / total) * 100.0 for k, w in weights.items()}


def assign_tier(score: float, excluded: bool) -> str:
    if excluded:
        return "Excluded"
    if score >= 75.0:
        return "Tier 1"
    if score >= 55.0:
        return "Tier 2"
    return "Tier 3"


def run_pipeline() -> None:
    if not DATA_CSV.exists():
        raise FileNotFoundError(f"Missing input dataset: {DATA_CSV}")

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    df = pd.read_csv(DATA_CSV)

    norm_weights = normalize_weights(DEFAULT_WEIGHTS)
    criteria_cols: List[str] = list(norm_weights.keys())

    for col in criteria_cols:
        df[col] = pd.to_numeric(df[col], errors="coerce").fillna(0.0).clip(0.0, 100.0)

    df["isExcluded"] = df["companyName"].astype(str).apply(is_excluded_company)

    # Compute weighted score (0-100)
    weighted_sum = pd.Series(0.0, index=df.index)
    for col, weight_pct in norm_weights.items():
        contrib_col = f"contrib_{col}"
        df[contrib_col] = (df[col] * weight_pct / 100.0).round(2)
        weighted_sum = weighted_sum + df[contrib_col]

    df["totalScore"] = weighted_sum.round(1)
    df.loc[df["isExcluded"], "totalScore"] = 0.0
    df["tier"] = [
        assign_tier(score, excl)
        for score, excl in zip(df["totalScore"], df["isExcluded"])
    ]

    df_sorted = df.sort_values(by=["isExcluded", "totalScore"], ascending=[True, False])

    scored_csv_path = OUTPUT_DIR / "scored_accounts.csv"
    df_sorted.to_csv(scored_csv_path, index=False)

    eligible = df_sorted[~df_sorted["isExcluded"]]
    industry_summary = (
        eligible.groupby("industry")
        .agg(
            account_count=("id", "count"),
            avg_score=("totalScore", "mean"),
            tier_1_count=("tier", lambda s: int((s == "Tier 1").sum())),
        )
        .round(2)
        .reset_index()
        .to_dict(orient="records")
    )

    country_summary = (
        eligible.groupby("country")
        .agg(account_count=("id", "count"), avg_score=("totalScore", "mean"))
        .round(2)
        .sort_values(by="account_count", ascending=False)
        .reset_index()
        .to_dict(orient="records")
    )

    summary = {
        "total_records": int(len(df_sorted)),
        "excluded_records": int(df_sorted["isExcluded"].sum()),
        "eligible_accounts": int(len(eligible)),
        "avg_fit_score": round(float(eligible["totalScore"].mean()), 2),
        "tier_breakdown": {
            "Tier 1": int((eligible["tier"] == "Tier 1").sum()),
            "Tier 2": int((eligible["tier"] == "Tier 2").sum()),
            "Tier 3": int((eligible["tier"] == "Tier 3").sum()),
        },
        "top_10_accounts": eligible[["companyName", "country", "industry", "totalScore", "tier"]]
        .head(10)
        .to_dict(orient="records"),
        "industry_breakdown": industry_summary,
        "country_breakdown": country_summary,
    }

    summary_json_path = OUTPUT_DIR / "executive_summary.json"
    summary_json_path.write_text(json.dumps(summary, indent=2), encoding="utf-8")

    print(f"Processed {summary['total_records']} accounts -> {scored_csv_path}")
    print(f"Tier breakdown: {summary['tier_breakdown']} | Avg fit score: {summary['avg_fit_score']}")


if __name__ == "__main__":
    run_pipeline()
