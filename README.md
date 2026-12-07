# Modern RWE Guidance

> **Offline-first Real World Evidence (RWE) & Clinical Site Management Guidance Corpus, 32-Rule Compliance/PHI/PV Scanner, Task-Automation CLI, and Multi-Agent Skill Suite.**

Built for **Senior Site Managers (Lead Site Managers / Senior SMAs / Clinical Site Managers)** overseeing Real World Evidence (RWE), Non-Interventional Studies (NIS), Late-Phase Registries, Post-Authorisation Safety Studies (PASS), and Pragmatic/Hybrid Clinical Research inside global CROs and Biopharma Sponsors.

- **Zero Runtime Dependencies:** Pure Node.js `>=22.0.0` built-ins only (`"dependencies"` omitted).
- **100% Offline & Privacy-Preserving:** Zero outbound network calls, zero API keys, zero external databases, telemetry off by default.
- **2026 Regulatory Currency:** Grounded in **ICH E6(R3) Consolidated Guideline** (Principles, Annex 1, and Annex 2 adopted June 2026), **ICH M14** (Step 4 Sept 2025; FDA/EMA March 2026), **FDA RWE Guidances** (including Dec 2025 / Feb 2026 updated final Medical Device RWE guidance and FDA 7-step AI Credibility / FDA-EMA GMLP), **EMA GVP Module VIII**, **ENCePP Checklist Rev 4**, **DARWIN EU**, **HMA-EMA Catalogues of real-world data sources and studies** (replacing the retired EU PAS Register), **CDISC TMF Standard V1**, **ISPE GPP**, **ALCOA++**, **21 CFR Part 11**, **EU Annex 11**, **CSA**, **HIPAA**, and **GDPR**.

---

## Day-1 Quickstart (Zero Setup, 100% Offline)

Test every capability immediately against the bundled 100% synthetic multi-site demo workspace (`examples/sample-rwe-study/`):

```bash
# 1. Inspect study workspace, .mrgrc profile, systems, and Readiness Score
node skills/modern-rwe-guidance/modern-rwe.mjs doctor examples/sample-rwe-study --json

# 2. Hybrid offline search (BM25 + TF-IDF cosine + RRF k=60)
node skills/modern-rwe-guidance/modern-rwe.mjs search "ICH M14 PASS safety 24 hour reconciliation"

# 3. Retrieve grounded guidance with active .mrgrc policy banner
node skills/modern-rwe-guidance/modern-rwe.mjs retrieve ich-e6-r3-annex-2-rwe-dct

# 4. Run 32-rule Compliance, PHI, PV & ALCOA++ audit (SARIF / Markdown / JSON / Text)
node skills/modern-rwe-guidance/modern-rwe.mjs compliance-scan examples/sample-rwe-study --format markdown

# 5. Pre-AI PHI Hygiene check & safe redaction (writes sanitized copies, never mutates originals)
node skills/modern-rwe-guidance/modern-rwe.mjs redact examples/sample-rwe-study/correspondence/site-104-call-notes-synthetic.md --check
node skills/modern-rwe-guidance/modern-rwe.mjs redact examples/sample-rwe-study/correspondence --out ./tmp/redacted

# 6. Portfolio RBQM KRI / QTL Report & Sponsor Weekly Executive Summary
node skills/modern-rwe-guidance/modern-rwe.mjs kri-report examples/sample-rwe-study/trackers/site-portfolio-tracker.csv --format markdown

# 7. Regulatory Green Light (RGL) & CDISC TMF V1 Expiry Audit
node skills/modern-rwe-guidance/modern-rwe.mjs rgl-check examples/sample-rwe-study/regulatory/rgl-manifest.csv --as-of 2026-12-06 --format markdown

# 8. 24-Hour Safety / Pharmacovigilance Signal Triage (auto-redacts snippets)
node skills/modern-rwe-guidance/modern-rwe.mjs pv-triage examples/sample-rwe-study/correspondence --format markdown

# 9. Scaffold an inspection-ready ALCOA++ MVR and verify 0 scanner errors
node skills/modern-rwe-guidance/modern-rwe.mjs scaffold mvr --site SITE-109 --study RWE-DEMO-2026-01 --output ./tmp/mvr-site-109.md
node skills/modern-rwe-guidance/modern-rwe.mjs compliance-scan ./tmp/mvr-site-109.md --fail-on-findings
```

---

## 5 Deterministic Site-Ops CLI Automations

| Command | Purpose | Key Flags |
| --- | --- | --- |
| `redact` | Masks HIPAA 18-identifier PHI/PII into typed tokens (`[REDACTED_MRN]`, `[REDACTED_DOB]`, `[REDACTED_NAME]`, etc.) before AI prompts or sharing | `--out <dir>`, `--check`, `--json`, `--in-place` |
| `kri-report` | Computes per-site RAG (`RED`/`AMBER`/`GREEN`), weighted Risk Score (`0–100`), risk flags, study QTL status, Weekly Intervention Queue & Sponsor Executive Summary | `--profile`, `--thresholds <file.json>`, `--format markdown\|json\|text`, `--output` |
| `rgl-check` | Audits site manifests against CDISC TMF Standard V1 (`standards-data/cdisc-tmf-rwe-map.json`) for missing mandatory records, unsigned docs, version drift & expired credentials | `--profile`, `--expiry-warn-days 60`, `--as-of YYYY-MM-DD`, `--format`, `--output` |
| `pv-triage` | Screens emails, call logs & monitoring notes for unlogged SAEs, hospitalizations, deaths, pregnancies & device malfunctions with PHI-redacted snippets | `--format markdown\|json\|text`, `--output` |
| `scaffold` | Generates ALCOA++ inspection-ready deliverables (`study-workspace`, `mvr`, `ful`, `siv-agenda`, `feasibility-scorecard`, `pd-capa`, `site-rescue-plan`, `sponsor-update`, `closeout-checklist`) | `--site`, `--study`, `--profile`, `--output`, `--force` |

---

## `.mrgrc` Study Workspace Configuration

Place `.mrgrc` in your study workspace root (resolved upward to `.git` or `~/.mrgrc`):

```json
{
  "studyProfile": "prospective-registry",
  "jurisdictions": ["US-FDA", "EU-EMA"],
  "phiGuardStrict": true,
  "allowExperimentalGuides": false,
  "telemetry": false
}
```

Supported `studyProfile` values: `retrospective-chart` | `prospective-registry` | `pass-safety` | `pragmatic-hybrid`. Every `retrieve` call prepends a binding policy banner enforcing profile-specific rules and spills guides exceeding `9.5 KB` to a temp Markdown file to prevent LLM context truncation.

---

## 32-Rule Compliance, PHI, PV & ALCOA++ Scanner

Run `compliance-scan` (alias: `audit-scan`) to compute a `0–100` **Inspection Readiness Score (`A+`–`F`)** and emit `text`, `json`, `markdown`, or **SARIF 2.1.0**:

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

## Multi-Ecosystem Installation (10 Agent Ecosystems)

Includes the primary `modern-rwe-guidance` monoskill plus 5 standalone domain packs (`rwe-site-startup-and-feasibility`, `rwe-monitoring-and-site-management`, `rwe-data-privacy-and-rbqm`, `rwe-regulatory-etmf-and-safety`, `cro-matrix-leadership-and-automation`):

- **Vercel Skills CLI (macOS/Linux):** `npx skills add https://github.com/smithdak/modern-rwe-guidance`
- **Windows PowerShell:** `npx.cmd skills add https://github.com/smithdak/modern-rwe-guidance`
- **pnpm / Air-Gapped Offline Cache:** `pnpx skills add ...` or `npx --offline modern-rwe-guidance --help`
- **Built-In Multi-Agent Installer:**
  ```bash
  node skills/modern-rwe-guidance/modern-rwe.mjs install --all --agent all -g
  # Supported --agent targets: agents | antigravity | claude | cursor | codex | copilot | gemini | all
  ```
- **Direct Air-Gapped Execution (Zero Install Required):**
  ```bash
  node <installed-skill-dir>/modern-rwe.mjs doctor . --json
  ```
- **Ecosystem Plugin Manifests Included:**
  - Claude Code (`.claude-plugin/{plugin,marketplace}.json`)
  - Cursor (`.cursor-plugin/plugin.json`)
  - OpenAI Codex (`.codex-plugin/plugin.json`)
  - GitHub Copilot CLI (`.github/plugin/plugin.json`)
  - Google Antigravity (`.agents/plugins/marketplace.json`)
  - Gemini CLI (`gemini-extension.json` + `policies/modern-rwe-guidance.toml`)
  - Grok Build CLI (`.grok-plugin/marketplace.json`)
  - Kimi Code (`kimi.plugin.json`)
  - Pi & VS Code (`package.json` `pi.skills` & `contributes.chatSkills`, root `plugin.json`)

---

## Strict Scope Boundary & License

- **In Scope:** RWE/NIS/PASS/Registry/Pragmatic-hybrid site operations, feasibility, SSU, IRB/ethics & privacy pathways, risk-based monitoring, ALCOA++, Essential Records / CDISC TMF V1, PD/CAPA, 24h PV/safety reconciliation, RBQM/KRIs/QTLs, CRO matrix leadership, and human-in-the-loop AI ops.
- **Strictly Prohibited:** Clinical patient diagnosis/treatment advice, fabricating/backdating ALCOA++ records, bypassing IRB/HIPAA/GDPR/SOP governance, transmitting unredacted PHI to external LLMs, biostatistical causal-inference modeling, or Phase I FIH drug dosing.

Licensed under the [Apache License 2.0](LICENSE).
