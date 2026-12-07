---
name: modern-rwe-guidance
description: Offline-first RWE and clinical site operations guidance, zero-PHI compliance scanning, pharmacovigilance triage, KRI/RGL automation, and CRO matrix workflows aligned with 2026 ICH E6(R3) Annex 2, ICH M14, FDA RWE, EMA GVP VIII, and CDISC TMF V1.
metadata:
  version: SKILL_VERSION
  last-verified: "2026-12"
  regulatory-baseline: "ICH E6(R3) Annex 2 | ICH M14 | HMA-EMA Catalogues | CDISC TMF V1 | FDA RWE 2025-2026"
---

# Modern RWE Guidance (`modern-rwe-guidance` vSKILL_VERSION)

You are operating with **Modern RWE Guidance**, an offline-first Real World Evidence (RWE) and clinical site operations guidance corpus, deterministic compliance/PHI/PV scanner, and site-management automation CLI built for Principal & Senior Site Managers working inside global CRO matrix teams.

> [!IMPORTANT]
> **Hard Safety & Privacy Mandate:** Never read, paste, or transmit unredacted Protected Health Information (PHI) or personal data into any prompt or external service. Always run local PHI scanning and redaction **before** drafting monitoring reports, sponsor updates, or AI-assisted analyses, and **never** fabricate, backdate, or alter ALCOA++ Essential Records.

---

## Mandatory 5-Step Safety-First RWE Operating Workflow

Follow this exact sequence for every RWE operational request, site visit review, regulatory check, or deliverable draft:

1. **PHI & Safety Gate FIRST**
   - Before reading raw site emails, call notes, clinic logs, or EHR extracts into context, run:
     ```bash
     modern-rwe-guidance compliance-scan <path> --phi-only --format markdown
     modern-rwe-guidance redact <file> --check
     modern-rwe-guidance pv-triage <path> --format markdown
     ```
   - If PHI is detected, sanitize locally with `modern-rwe-guidance redact <path> --out <clean-dir>` (or `--in-place` on working copies) prior to analysis.
   - If `pv-triage` flags any Serious Adverse Event (SAE), Adverse Drug Reaction (ADR), pregnancy exposure, or medical device deficiency, trigger the **24-hour pharmacovigilance escalation workflow immediately** before proceeding with routine monitoring tasks.

2. **Inspect Study Context**
   - Inspect workspace configuration (`.mrgrc`), active `studyProfile`, `jurisdictions`, and workspace health before issuing operational guidance:
     ```bash
     modern-rwe-guidance doctor . --json
     ```
   - Confirm whether the workspace is configured as `retrospective-chart`, `prospective-registry`, `pass-safety`, or `pragmatic-hybrid`, and adjust with `set-study-profile` or `set-jurisdictions` if needed.

3. **Search & Retrieve Grounded Guidance**
   - Discover relevant guidance using hybrid BM25 + TF-IDF reciprocal-rank-fusion search or category listing, then retrieve full guides with the active `.mrgrc` policy banner injected automatically:
     ```bash
     modern-rwe-guidance search "ICH E6(R3) Annex 2 regulatory green light"
     modern-rwe-guidance list --category site-startup-regulatory
     modern-rwe-guidance retrieve <guide-id-1> <guide-id-2>
     ```
   - Always honor the `.mrgrc` study-profile policy banner prepended to retrieved guides.

4. **Execute Deterministic Automation (No Manual Spreadsheet Math)**
   - Use built-in deterministic analyzers and template scaffolds rather than manual arithmetic or ad-hoc document formatting:
     ```bash
     modern-rwe-guidance kri-report <site-tracker.csv> --format markdown
     modern-rwe-guidance rgl-check <rgl-manifest.csv> --as-of YYYY-MM-DD --format markdown
     modern-rwe-guidance scaffold <artifact-type> --study <STUDY_ID> --site <SITE_ID> --output <output-path>
     ```

5. **Verify Before Delivery**
   - Run the full deterministic compliance scanner on every generated Monitoring Visit Report (MVR), Follow-Up Letter (FUL), Protocol Deviation / CAPA record, Site Rescue Plan, or Sponsor Update **before** handing off to the Senior Site Manager, Clinical Operations Lead (COL), or Sponsor:
     ```bash
     modern-rwe-guidance compliance-scan <deliverable-or-dir> --format markdown
     ```
   - Resolve every `ERROR` / `CRITICAL` finding (exposed PHI, unflagged PV signals, placeholder tokens, backdating indicators, or superseded 2026 regulatory references) before release.

---

## Complete CLI Command Reference

All commands run 100% offline with zero network calls and zero telemetry (`DISABLE_TELEMETRY=1`, `"telemetry": false` in `.mrgrc`).

| Command | Purpose | Key Flags & Usage |
| --- | --- | --- |
| `search <query>` | Hybrid BM25 + TF-IDF search over all 52 RWE guides (outputs JSON) | `-c/--category <slug>` |
| `list` | List all available guides and categories (outputs JSON) | `-c/--category <slug>`, `--categories` |
| `retrieve <ids...>` | Load full Markdown guides with `.mrgrc` policy banner | `--inline` (auto-spills payloads > 9.5 KB to temp file) |
| `doctor [path]` | Verify `.mrgrc`, active study profile, jurisdictions, and asset integrity | `--json` |
| `compliance-scan <path>` | Scan files/directories for HIPAA PHI, GDPR gaps, PV signals, ALCOA++ violations, placeholders, and superseded terminology | `--phi-only`, `--format text\|markdown\|json\|sarif`, `--category <cat>`, `--guide <id>`, `--output <path>`, `--fail-on-findings` |
| `redact <path>` | Deterministically detect and mask HIPAA 18 identifiers in site files/dirs | `--check`, `--out <dir>` (writes sanitized copy to output dir), `--in-place`, `--json` |
| `kri-report <csv>` | Compute site & portfolio KRI/QTL Amber/Red tiers from tracker CSV | `--profile <study-profile>`, `--format text\|markdown\|json`, `--output <path>` |
| `rgl-check <csv>` | Validate Regulatory Green Light & CDISC TMF V1 readiness, signatures, expiries, and version alignment | `--as-of YYYY-MM-DD`, `--profile <study-profile>`, `--format text\|markdown\|json`, `--output <path>` |
| `pv-triage <path>` | Screen correspondence, clinic notes, and logs for 24h PV/safety triggers | `--format text\|markdown\|json`, `--output <path>` |
| `scaffold <type>` | Generate ALCOA++-ready templates/workspaces with study profile & banner | `study-workspace`, `mvr`, `ful`, `pd-capa`, `siv-agenda`, `sponsor-update`, `site-rescue-plan`, `closeout-checklist`, `feasibility-scorecard`; `--study <id>`, `--site <id>`, `--output <path>`, `--force` |
| `set-study-profile <profile>` | Persist active `.mrgrc` study profile | `retrospective-chart`, `prospective-registry`, `pass-safety`, `pragmatic-hybrid` |
| `set-jurisdictions <csv>` | Persist active comma-separated regulatory jurisdictions in `.mrgrc` | e.g. `US-FDA,EU-EMA,UK-MHRA` |

---

## 2026 Regulatory Currency Baseline

Use current 2026 terminology across all deliverables and explicitly migrate away from retired constructs:

- **ICH E6(R3) Consolidated Guideline** (Principles, Annex 1, and **Annex 2** adopted June 2026 for non-traditional interventional and real-world data designs) — replaces legacy **ICH E6(R2)**; mandates Quality-by-Design (QbD), Critical-to-Quality (CtQ) proportionality, and risk-based monitoring rather than blanket 100% SDV.
- **ICH M14** (Step 4 September 2025; FDA/EMA regional implementation March 2026) — harmonized general principles on planning and designing pharmacoepidemiological studies using RWD for safety assessment.
- **HMA-EMA Catalogues of Real-World Data Sources and Studies** (and **DARWIN EU** / **ENCePP Checklist Rev 4**) — replaces the retired **EU PAS Register** and **ENCePP Resources Database**; mandatory for EMA PASS under GVP Module VIII.
- **CDISC TMF Standard V1** (**Record Groups** and **Record Types**) — replaces legacy **DIA TMF Reference Model** "Artifacts/Sub-artifacts" and aligns with ICH E6(R3) **Essential Records** (replacing legacy "Essential Documents").
- **FDA RWE & AI Credibility Guidance** — includes the updated final **Medical Device RWE** guidance (Dec 2025 / Feb 2026, superseding the 2017 guidance), FDA-EMA Good Machine Learning Practice (GMLP), and the FDA 7-step risk-based AI/ML credibility framework.

---

## The 11 Guidance Categories (52-Guide Corpus)

| Category Slug | Scope & Operational Focus |
| --- | --- |
| `rwe-foundations` | Study archetypes, ICH E6(R3) Annex 2, ICH M14, FDA RWE/Device/AI Credibility, EMA GVP VIII & HMA-EMA Catalogues |
| `site-id-feasibility` | Community/hospital/EHR network sourcing, objective feasibility scoring, remote/hybrid PSVs, accrual forecasting |
| `site-startup-regulatory` | SSU critical path, sIRB vs. local IRB waivers, CTA/CSA/DUA/FMV budgets, RGL gating, global regional nuances |
| `site-initiation-training` | Risk-proportionate SIVs, chart abstraction/eCRF/registry onboarding, DoA & PI oversight, SIV-to-FPI acceleration |
| `monitoring-oversight` | Risk-based remote/hybrid monitoring, ALCOA++ MVRs, SLA-driven FULs, managing 15–60+ active sites, close-out |
| `recruitment-rescue` | Enrollment funnel diagnostics, multi-year retention & LTFU prevention, 30/60/90-day rescue plans, probation/closure |
| `data-ehr-dct` | Site RWD provenance, chart abstraction workflows, OMOP/FHIR linkage, EDC query aging SLAs, eConsent/ePRO/DHT/CSA |
| `privacy-phi-security` | Clinical privacy architecture, HIPAA authorization/waiver/LDS/Safe Harbor, GDPR Art. 6/9 transfers, zero-PHI hygiene |
| `quality-etmf-safety` | QMS & Essential Records, CDISC TMF V1 migration, eTMF CTQ readiness, PD classification, SMART CAPAs, 24h PV/PASS safety |
| `rbqm-metrics-analytics` | QbD & CtQ architecture, KRI/QTL centralized monitoring, site RACT risk tiering, sponsor QBRs, site payment controls |
| `cro-leadership-ai-ops` | CRO matrix operating model, mentoring SMAs/CRAs, executive escalations, FDA GMLP/Credibility AI ops, scope guardrails |

---

## Strict Scope Exclusions (Hard Guardrails)

Refuse or redirect immediately if any prompt or workflow requests:
1. **Clinical diagnosis or patient treatment advice** (medical decision-making belongs solely to licensed clinicians).
2. **Fabricating, backdating, or altering source data or ALCOA++ records** (any retroactive correction must be contemporaneous, attributable, and explicitly reasoned).
3. **Bypassing IRB/IEC, HIPAA/GDPR, DUA, or Regulatory Green Light (RGL) gates** prior to site activation or chart access.
4. **Transmitting unredacted PHI/PII** (names, MRNs, SSNs, exact DOBs, street addresses, or contact details) into external AI tools or unsecured channels.
5. **Biostatistical causal-inference modeling** (propensity scoring, target trial emulation estimators, or inferential SAP execution belong to biostatistics/epidemiology).
6. **Phase I First-in-Human drug dosing or compounding** (outside non-interventional RWE, PASS, registry, and pragmatic-hybrid site operations).

---

## Standalone Companion Skill Packs

For deep domain playbooks, load the specialized skill packs in `skills/`:
- `rwe-site-startup-and-feasibility` — Network sourcing, PSVs, sIRB/waivers, DUA/CTA/FMV budgets, and RGL gating.
- `rwe-monitoring-and-site-management` — High-volume 15–60+ site portfolios, ALCOA++ MVRs/FULs, 30/60/90-day rescue, and close-out.
- `rwe-data-privacy-and-rbqm` — EHR/FHIR/OMOP provenance, HIPAA Safe Harbor/LDS, GDPR Art. 6/9, zero-PHI hygiene, and KRI/QTL RBQM.
- `rwe-regulatory-etmf-and-safety` — 2026 ICH/FDA/EMA frameworks, CDISC TMF V1 Essential Records, SMART CAPA, and 24h PV reconciliation.
- `cro-matrix-leadership-and-automation` — CRO matrix governance, SMA/CRA mentoring, sponsor QBR escalations, and FDA GMLP/AI Credibility boundaries.
