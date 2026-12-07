# SSU Critical Path, IRB/Ethics, Contracts & Regulatory Green Light (RGL)

## 1. Parallelized SSU Critical Path

Target **45 days** (retrospective-chart) to **60 days** (prospective-registry / pass-safety) from Site Selection confirmation to Regulatory Green Light (RGL):

| Workstream | Day 0–10 | Day 11–30 | Day 31–45/60 |
| --- | --- | --- | --- |
| **Regulatory & Ethics** | Dispatch SSU packet; verify PI CV/License (`RG-04.RT-01`), FDF (`RG-04.RT-03`), GCP (`RG-04.RT-02`) | Submit sIRB/local IRB package or Exemption/Waiver determination; verify HMA-EMA Catalogue entry (`RG-01.RT-02`) | Obtain written IRB approval/waiver (`RG-02.RT-01`) + stamped ICF/eConsent (`RG-02.RT-02`) |
| **Legal & Privacy** | Issue template CTA/CSA (`RG-03.RT-01`) and DUA/DPA (`RG-03.RT-02`) | Redline liability, IP/publication, HIPAA LDS/Authorization, or GDPR Art. 28/SCC terms | Full dual-party execution of CTA, DUA/DPA, and FMV budget schedule |
| **Systems & Readiness** | Initiate EDC/eISF account requests (held pending DoA) | Complete abstraction manual / EDC training (`RG-07.RT-01`) & PV SOP setup (`RG-06.RT-01`) | Execute PI DoA (`RG-04.RT-04`), run `rgl-check`, issue RGL & unlock EDC |

## 2. IRB / Ethics & Privacy Pathways by RWE Study Type

- **Retrospective Chart Abstraction (`retrospective-chart`):**
  - US sites: Typically qualify for **45 CFR 46.104(d)(4)** Exempt Determination or Expedited Review with **IRB Waiver of Informed Consent** AND **HIPAA Waiver of Authorization** (or **Limited Data Set** under `45 CFR 164.514(e)` with executed DUA).
  - EU/UK sites: Requires Ethics Committee notification/opinion plus documented GDPR Art. 6/9 lawful basis (e.g., scientific research exemption / public interest in public health) and national registry approvals where applicable.
- **Prospective Registry / PASS / Pragmatic-Hybrid (`prospective-registry`, `pass-safety`, `pragmatic-hybrid`):**
  - US sites: Central/Single IRB (`sIRB`) strongly preferred for multi-site community networks; academic medical centers relying on local IRB require immediate reliance-agreement triage on Day 1.
  - EU PASS: Mandatory registration in the **HMA-EMA Catalogues of real-world data sources and studies** (the retired EU PAS Register must not be cited as an active target) and compliance with EMA GVP Module VIII.

## 3. RWE Contracting & Fair Market Value (FMV) Budgets

- **CTA/CSA vs. DUA:** Never treat a standard interventional CTA as sufficient for secondary EHR/claims transfer. Explicitly execute a **Data Use Agreement (DUA)** or **Data Processing Agreement (DPA)** defining permitted data elements, de-identification/LDS standards, retention duration, and prohibition on re-identification.
- **FMV Budget Alignment:** Anchor unit fees to actual RWE work effort:
  - Per-chart abstraction fee (tiered by complexity: structured vs. unstructured oncology/imaging abstraction).
  - Per-SoC visit data entry fee (avoid paying interventional clinical procedure costs already covered by routine care/insurance).
  - Annual IRB/eISF maintenance and query-resolution milestones (tie final `15%–20%` holdback to clean database lock and close-out).

## 4. Deterministic Regulatory Green Light (`rgl-check`) Gate

Never rely on manual email sign-offs to activate a site. Maintain a structured manifest (`rgl-manifest.csv`) mapped to **CDISC TMF Standard V1** Record Codes (`RG-01.RT-01` through `RG-07.RT-01`) and run:

```bash
modern-rwe-guidance rgl-check regulatory/rgl-manifest.csv --as-of 2026-12-06 --format markdown
```

**Hard RGL Blocking Rules:**
1. Any mandatory `rglMandatory` Record Type missing or status `!= Filed` -> **BLOCKED**.
2. `requiresSignature: true` with `signed !== true` -> **BLOCKED**.
3. `tracksExpiry: true` with `expiry_date_iso <= asOfDate` -> **BLOCKED** (e.g., expired Medical License, IRB annual renewal, or GCP certificate).
4. Protocol or ICF version mismatch against the site's active approved version -> **BLOCKED**.
5. Missing HMA-EMA Catalogue confirmation on `pass-safety` / EU `prospective-registry` studies -> **BLOCKED**.
