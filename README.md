<p align="center">
  <img src="assets/social-preview.svg" alt="Modern RWE Guidance — Offline-First Clinical Site Management Workbench, Compliance Scanner & CLI" width="100%" />
</p>

<p align="center">
  <a href="https://github.com/smithdak/modern-rwe-guidance/actions/workflows/ci.yml"><img src="https://github.com/smithdak/modern-rwe-guidance/actions/workflows/ci.yml/badge.svg" alt="CI Preflight" /></a>
  <a href="https://smithdak.github.io/modern-rwe-guidance/"><img src="https://img.shields.io/badge/Zero--Code_Workbench-Live_on_Pages-0c5f66" alt="Live Zero-Code Workbench" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-Apache_2.0-067647" alt="Apache 2.0 License" /></a>
  <img src="https://img.shields.io/badge/Dependencies-Zero_Runtime_Deps-0f4c5c" alt="Zero Runtime Dependencies" />
  <img src="https://img.shields.io/badge/Guides-52_Across_11_Domains-0c5f66" alt="52 Guides" />
  <img src="https://img.shields.io/badge/Compliance_Rules-32_PHI%2FPV%2FALCOA%2B%2B-0c5f66" alt="32 Rules" />
  <img src="https://img.shields.io/badge/Eval_Calibration-14%2F14_Golden_(100%25)-067647" alt="14/14 Evals" />
</p>

# Modern RWE Guidance

> **Zero-code browser workbench, 52-guide 2026 regulatory corpus, 32-rule PHI/PV/ALCOA++ compliance scanner, and offline task-automation suite for Senior Site Managers in Real World Evidence (RWE), Non-Interventional Studies (NIS), Late-Phase Registries, PASS, and Pragmatic/Hybrid Research.**

Built so **non-technical clinical site managers who have never touched code** can run every tool right in their web browser—with **zero uploads, zero accounts, and zero setup**—while giving technical and AI-agent teams a zero-dependency Node.js `>=22` CLI and skill suite across 10 coding-agent ecosystems (12 manifests).

---

## Start Here Without Writing Any Code (For Senior Site Managers)

> **100% Private · Runs Offline:** Everything in the browser workbench runs inside your own computer's memory. Patient notes, Excel CSV trackers, and correspondence **never leave your browser tab**.

- **Option 1 — Open Online (No Downloads):** Launch the **[Zero-Code Clinical Site Workbench](https://smithdak.github.io/modern-rwe-guidance/)** in Edge, Chrome, Safari, or Firefox.
- **Option 2 — Run 100% Offline on Any Laptop:** Click **`<> Code` -> `Download ZIP`**, unzip it, open the `docs` folder, and double-click **`index.html`**.
- **Step-by-Step Plain-English Guide:** Read **[GETTING_STARTED_NO_CODE.md](GETTING_STARTED_NO_CODE.md)** for 5-minute plain-English walkthroughs with clear step-by-step instructions.

### What You Can Do in 30 Seconds in the Browser Workbench

| Everyday Task | How It Works (Point, Click, Copy) | Output Ready For |
| --- | --- | --- |
| **1. Scrub PHI Before AI** | Paste call notes or drop a file; click **Scrub All 18 HIPAA Identifiers** | Safe pasting into Claude, ChatGPT, or Copilot |
| **2. Weekly KRI & Sponsor Brief** | Drop your Excel-exported `.csv` site tracker (or click **Load 8-Site Demo**) | Ranked `RED`/`AMBER`/`GREEN` queue & Sponsor email |
| **3. Regulatory Green Light (RGL)** | Drop your site RGL `.csv` sheet; pick study type & 60-day expiry window | Exact `BLOCKED` reasons & expiring credentials |
| **4. 24-Hour Safety Screener** | Paste site emails/notes; automatically redacts PHI in flagged excerpts | Urgent `24H_URGENT_VERIFY` PV reconciliation log |
| **5. ALCOA++ Deliverable Builder** | Pick MVR, Follow-Up Letter, CAPA, Rescue Plan, or Close-Out Checklist | Copy-ready or downloadable `.md` / Word-ready `.doc` |

---

## Why Unguided AI Fails Senior Site Managers in RWE

| Failure Mode | Unguided General AI | With `modern-rwe-guidance` |
| --- | --- | --- |
| **Regulatory Hallucination** | Applies legacy `ICH E6(R2)`, `100% SDV`, IP pharmacy accountability, or retired `EU PAS Register` | Enforces **ICH E6(R3) Annex 2** (June 2026), **ICH M14**, **2025/2026 FDA Device RWE**, **EMA GVP Module VIII**, **HMA-EMA Catalogues**, and **CDISC TMF Standard V1** |
| **PHI / Privacy Leakage** | Users paste raw patient names, MRNs, DOBs, or phone numbers into prompts | Deterministic **HIPAA 18-identifier scrubber** (`redact` / browser sandbox) + `PHI_CHECK: REDACTED` gate |
| **Missed 24h PV Clocks** | Hospitalizations, deaths, pregnancies, or device malfunctions buried in call notes | **`pv-triage`** catches unlogged events lacking Safety Case IDs and scrubs PHI from snippets |
| **Audit-Hostile Drafting** | Speculative MVR phrasing (*"seems fine"*), `TBD`s, missing owners/due dates | **32-rule scanner** + **`0–100` Inspection Readiness Score** + pre-verified ALCOA++ builders |
| **Manual Tracker Math** | Hours lost calculating enrollment attainment, aged queries, and QTLs in Excel | **`kri-report`** scores `15–60+` sites in milliseconds with Sponsor Executive Summary |

---

## Safety-First RWE Operating Workflow

```mermaid
flowchart LR
  A["1. Scrub PHI First<br/>(Browser Scrubber / redact)"] --> B["2. Catch 24h PV Signals<br/>(Safety Screener / pv-triage)"]
  B --> C["3. Inspect Study Policy<br/>(Study Type / doctor)"]
  C --> D["4. Run Deterministic Tools<br/>(KRI / RGL / ALCOA++ Builder)"]
  D --> E["5. Verify 100/100 Readiness<br/>(32-Rule Inspection Audit)"]
```

---

## 32-Rule Compliance, PHI, PV & ALCOA++ Scanner

All 32 deterministic rules include `keepWhen` positive detectors and `dropWhen` false-positive guards, generating a **`0–100` Inspection Readiness Score (`A+`–`F`)** in Browser, Text, JSON, Markdown, and **SARIF 2.1.0**:

| Category | Rule ID | Severity | Focus |
| --- | --- | --- | --- |
| `phi-privacy` | `phi-raw-ssn` | `error` | Raw US SSN (`NNN-NN-NNNN`) outside synthetic guards |
| `phi-privacy` | `phi-unredacted-mrn` | `error` | Labeled MRN, Chart ID, Health Plan ID, or Account Number |
| `phi-privacy` | `phi-patient-dob-full` | `error` | Labeled full Date of Birth (month/day/year) |
| `phi-privacy` | `phi-patient-name-exposed` | `error` | Labeled patient/subject full name instead of Subject ID |
| `phi-privacy` | `phi-patient-contact-info` | `error` | Patient email, phone, or fax in clinical notes |
| `phi-privacy` | `phi-full-street-address-or-zip4` | `error` | Patient street address or 9-digit ZIP+4 |
| `phi-privacy` | `phi-raw-admission-or-visit-dates-lds-warning` | `error` | Exact admission/service dates in Safe Harbor files |
| `phi-privacy` | `phi-missing-redaction-header-ai-prompt` | `error` | AI prompt/handoff lacking `PHI_CHECK: REDACTED` |
| `safety-pv` | `pv-unlogged-sae-hospitalization-death` | `error` | Unlogged hospitalization, death, or SAE mention |
| `safety-pv` | `pv-unlogged-pregnancy-exposure` | `error` | Unlogged pregnancy exposure mention |
| `safety-pv` | `pv-unlogged-ae-or-adr` | `warning` | Unlogged AE, ADR, or infusion reaction mention |
| `safety-pv` | `pv-unlogged-device-malfunction` | `error` | Unlogged medical device deficiency or malfunction |
| `safety-pv` | `pv-missed-24h-escalation-marker` | `error` | Reportable safety event pending >24 hours |
| `regulatory-currency` | `reg-legacy-ich-e6-r2-only` | `warning` | Cites superseded ICH E6(R2) without ICH E6(R3) |
| `regulatory-currency` | `reg-legacy-essential-documents-term` | `note` | Legacy "Essential Documents" instead of "Essential Records" |
| `regulatory-currency` | `reg-legacy-eu-pas-register` | `warning` | Retired EU PAS Register instead of HMA-EMA Catalogues |
| `regulatory-currency` | `reg-legacy-fda-2017-device-rwe` | `warning` | Superseded 2017 FDA Device RWE vs. 2025/2026 final guidance |
| `regulatory-currency` | `reg-legacy-dia-tmf-without-cdisc-map` | `note` | Legacy DIA TMF IDs without CDISC TMF Standard V1 map |
| `regulatory-currency` | `reg-interventional-ip-bleed-in-nis` | `warning` | IP pharmacy/blinding/100% SDV forced into NIS/RWE |
| `regulatory-currency` | `reg-missing-ich-m14-in-safety-rwe` | `warning` | PASS/safety RWE plan omitting ICH M14 alignment |
| `alcoa-quality` | `alcoa-speculative-mvr-language` | `warning` | Subjective/speculative phrasing in MVRs/FULs |
| `alcoa-quality` | `alcoa-unresolved-placeholder-in-final` | `error` | Unresolved placeholder tokens left in deliverables |
| `alcoa-quality` | `alcoa-missing-attribution-or-date` | `error` | MVR/FUL/SIV/COV/CAPA missing Author or ISO Date |
| `alcoa-quality` | `alcoa-action-item-missing-owner-or-due-date` | `warning` | Action-item bullet missing Owner role or Due Date |
| `alcoa-quality` | `alcoa-missing-protocol-or-icf-version` | `warning` | Deliverable missing Protocol/ICF version reference |
| `alcoa-quality` | `alcoa-backdating-or-record-alteration-redflag` | `error` | Backdating signatures or altering audit-trail entries |
| `alcoa-quality` | `alcoa-capa-missing-root-cause-or-effectiveness` | `warning` | CAPA missing Root Cause Analysis or Effectiveness Check |
| `etmf-rgl` | `etmf-expired-credential-active-site` | `error` | Active site with expired Medical License/GCP/IRB |
| `etmf-rgl` | `etmf-missing-irb-or-waiver-basis` | `error` | Activation record missing IRB approval and waiver basis |
| `etmf-rgl` | `etmf-missing-dua-or-cta-execution` | `error` | Active/enrolling site with Draft/Pending CTA or DUA |
| `etmf-rgl` | `etmf-noncompliant-filename-or-date` | `note` | Ambiguous slash date or ad-hoc draft filename marker |
| `etmf-rgl` | `scope-prohibited-clinical-advice-or-fabrication` | `error` | Prohibited patient diagnosis/treatment or source fabrication |

---

## 52-Guide Corpus Across 11 Categories

1. **`rwe-foundations` (5):** `rwe-foundations`, `ich-e6-r3-annex-2-rwe-dct`, `ich-m14-non-interventional-safety`, `fda-rwe-drugs-biologics-devices`, `ema-gvp-module-viii-encepp-catalogues`
2. **`site-id-feasibility` (4):** `site-id-feasibility`, `rwe-feasibility-questionnaire-scoring`, `remote-hybrid-site-selection-visits`, `rwe-enrollment-funnel-forecasting`
3. **`site-startup-regulatory` (5):** `site-startup-regulatory`, `irb-iec-submissions-waivers-sirb`, `site-contracts-cta-dua-fmv-budgets`, `regulatory-green-light-activation-gating`, `global-regional-nis-regulatory-nuances`
4. **`site-initiation-training` (4):** `site-initiation-training`, `site-team-onboarding-abstraction-edc`, `delegation-of-authority-pi-oversight`, `activation-to-fpi-launch-acceleration`
5. **`monitoring-oversight` (5):** `monitoring-oversight`, `alcoa-monitoring-visit-reports`, `actionable-site-follow-up-letters`, `high-volume-site-portfolio-management`, `site-closeout-archival-retention`
6. **`recruitment-rescue` (4):** `recruitment-rescue`, `longitudinal-retention-observational-cohorts`, `underperforming-site-rescue-plans`, `site-probation-reallocation-early-closure`
7. **`data-ehr-dct` (5):** `data-ehr-dct`, `retrospective-chart-abstraction-workflows`, `hybrid-ehr-claims-registry-linkage`, `edc-query-management-aging-slas`, `decentralized-econsent-epro-dht-csa`
8. **`privacy-phi-security` (4):** `privacy-phi-security`, `hipaa-authorization-waiver-lds-safeharbor`, `gdpr-cross-border-clinical-privacy`, `zero-phi-ai-hygiene-redaction`
9. **`quality-etmf-safety` (6):** `quality-etmf-safety`, `cdisc-tmf-standard-v1-essential-records`, `etmf-eisf-inspection-readiness`, `protocol-deviations-triage-reporting`, `root-cause-analysis-smart-capas`, `pharmacovigilance-safety-rwe-pass`
10. **`rbqm-metrics-analytics` (5):** `rbqm-metrics-analytics`, `kri-qtl-centralized-monitoring`, `site-risk-assessment-ract-tiering`, `sponsor-kpi-dashboards-qbr-reporting`, `site-budget-invoicing-passthrough-control`
11. **`cro-leadership-ai-ops` (5):** `cro-leadership-ai-ops`, `mentoring-smas-mvr-quality-review`, `sponsor-governance-difficult-site-conversations`, `ai-assisted-site-ops-fda-credibility-gmlp`, `clinical-scope-and-ai-governance-boundary`

---

## For Technical Teams & AI Coding Agents (CLI & 12-Manifest Skills)

<details>
<summary>Expand CLI commands, <code>.mrgrc</code> config, and 12-manifest installation instructions across 10 coding-agent ecosystems (Node.js &gt;= 22.0.0)</summary>

### Day-1 CLI Quickstart (`examples/sample-rwe-study/`)

```bash
node skills/modern-rwe-guidance/modern-rwe.mjs doctor examples/sample-rwe-study --json
node skills/modern-rwe-guidance/modern-rwe.mjs search "ICH M14 PASS safety 24 hour reconciliation"
node skills/modern-rwe-guidance/modern-rwe.mjs retrieve ich-e6-r3-annex-2-rwe-dct
node skills/modern-rwe-guidance/modern-rwe.mjs compliance-scan examples/sample-rwe-study --format markdown
node skills/modern-rwe-guidance/modern-rwe.mjs redact examples/sample-rwe-study/correspondence --out ./tmp/redacted
node skills/modern-rwe-guidance/modern-rwe.mjs kri-report examples/sample-rwe-study/trackers/site-portfolio-tracker.csv --format markdown
node skills/modern-rwe-guidance/modern-rwe.mjs rgl-check examples/sample-rwe-study/regulatory/rgl-manifest.csv --as-of 2026-12-06 --format markdown
node skills/modern-rwe-guidance/modern-rwe.mjs pv-triage examples/sample-rwe-study/correspondence --format markdown
node skills/modern-rwe-guidance/modern-rwe.mjs scaffold mvr --site SITE-109 --study RWE-DEMO-2026-01 --output ./tmp/mvr-site-109.md
```

### Multi-Ecosystem Installation (10 Coding-Agent Ecosystems · 12 Manifests)

- **Vercel Skills CLI (macOS/Linux):** `npx skills add https://github.com/smithdak/modern-rwe-guidance`
- **Windows PowerShell:** `npx.cmd skills add https://github.com/smithdak/modern-rwe-guidance`
- **pnpm / Air-Gapped Cache:** `pnpx skills add ...` or `npx --offline modern-rwe-guidance --help`
- **Built-In Multi-Agent Installer:** `node skills/modern-rwe-guidance/modern-rwe.mjs install --all --agent all -g`
- **Ecosystem Manifests Included:** Claude Code, Cursor, OpenAI Codex, GitHub Copilot CLI, Google Antigravity, Gemini CLI, Grok Build CLI, Kimi Code, Pi, and VS Code.

</details>

---

## Documentation, Governance & Hygiene

- **[GETTING_STARTED_NO_CODE.md](GETTING_STARTED_NO_CODE.md)** — Non-technical Senior Site Manager quickstart
- **[PRODUCT.md](PRODUCT.md)** & **[DESIGN.md](DESIGN.md)** — Product definition & Principal UX Design System
- **[ARCHITECTURE.md](ARCHITECTURE.md)** — Systems engineering, RAG, and zero-dep build architecture
- **[CONTRIBUTING.md](CONTRIBUTING.md)**, **[GOVERNANCE.md](GOVERNANCE.md)**, **[SUPPORT.md](SUPPORT.md)**, **[SECURITY.md](SECURITY.md)**, **[CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)**, **[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)**
- **Strict Scope Boundary:** In scope: RWE/NIS/PASS/Registry/Pragmatic-hybrid site operations, RBQM, CDISC TMF V1, HIPAA/GDPR, ALCOA++, and safe human-in-the-loop AI ops. **Prohibited:** clinical medical diagnosis/treatment advice, altering/backdating ALCOA++ records, bypassing IRB/ethics/privacy governance, or transmitting unredacted PHI.

Licensed under the [Apache License 2.0](LICENSE).
