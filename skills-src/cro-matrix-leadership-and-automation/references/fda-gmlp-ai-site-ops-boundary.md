# Responsible AI in Site Operations: FDA 7-Step Credibility & GMLP Boundaries

## 1. Aligning Site-Ops AI Automation with FDA 7-Step Credibility & GMLP

Under **FDA-EMA Good Machine Learning Practice (GMLP)** and the **FDA 7-Step Risk-Based Credibility Assessment Framework (2025–2026)**, any AI-assisted tooling used in regulatory-facing RWE workflows must be governed proportionally to its **Context of Use (CoU)** and **Decision Consequence**:

| CoU Tier | Site Operations Example | Permitted Role of Offline AI / CLI | Mandatory Human-in-the-Loop Control |
| --- | --- | --- | --- |
| **Low-Risk Operational Drafting (CoU-1)** | Structuring anonymized MVR/FUL templates, summarizing sanitized call notes, generating Sponsor QBR tables | Allowed locally after `compliance-scan --phi-only` and `redact` pass | Lead Site Manager reviews & verifies every factual date, subject ID, and action item before sign-off |
| **Deterministic Compliance & Triage (CoU-2)** | Running `kri-report`, `rgl-check`, `pv-triage`, and `compliance-scan` | Preferred over LLM estimation (100% deterministic rule/threshold math) | COL / PV Desk confirms flagged rows against source eTMF/EDC/Safety systems |
| **Prohibited Autonomous Decisions (CoU-3)** | Signing DoA/RGL, adjudicating SAE causality, editing EHR/EDC source values, or causal inference | **Strictly Prohibited** | Licensed PI, Medical Monitor, QPPV, QA Lead, or Biostatistician executes directly |

## 2. The Seven Credibility Principles Translated to CRO AI Ops

1. **Question of Interest & CoU Definition:** Define explicitly whether the tool only formats sanitized site-ops drafts or screens correspondence—never blur drafting support with regulated clinical adjudication.
2. **Risk Assessment:** High decision consequence + high model influence (e.g., unverified safety classification) requires deterministic rules (`pv-triage` keyword + human QPPV review) rather than probabilistic black-box scoring.
3. **Credibility Evidence Plan:** Ground LLM reasoning in retrieved versioned guides (`modern-rwe-guidance retrieve`) and JSON standards tables (`standards-data/`) rather than unverified memory.
4. **Data Quality & Zero-PHI Hygiene:** Enforce local `compliance-scan --phi-only` and `redact` **before** any text enters model context; keep `telemetry: false` and zero outbound API calls in `.mrgrc`.
5. **Verification & Output Validation:** Run `compliance-scan` on every AI-assisted output to block hallucinated legacy references (`ICH E6(R2)`, `EU PAS Register`), placeholder leakage, or masked PHI regressions.
6. **Transparency & Auditability:** Maintain clear attribution inside MVRs, FULs, and CAPAs—human authors sign and take full accountability for final Essential Records.
7. **Lifecycle Monitoring:** Re-verify `.mrgrc` policy rules and guidance freshness whenever protocol amendments, jurisdiction expansions, or 2026–2027 regulatory updates occur.
