---
name: rbqm-metrics-analytics
description: Design Quality by Design (QbD) and Critical-to-Quality (CtQ) frameworks for RWE, PASS, registry, and pragmatic-hybrid studies under ICH E6(R3) Annex 2, ICH M14, and FDA/EMA expectations.
category: rbqm-metrics-analytics
guide-type: overview
study-types:
  - retrospective-chart
  - prospective-registry
  - pass-safety
  - pragmatic-hybrid
standards:
  - ich-e6-r3-annex-2
  - ich-m14
  - fda-rwe
  - ema-gvp-viii
  - cdisc-tmf-v1
  - alcoa-plus
systems:
  - ctms
  - edc
  - etmf
  - ehr
  - safety-db
experimentalGuide: false
last-verified: "2026-12"
---

# Quality by Design (QbD) & Critical-to-Quality (CtQ) Architecture in Observational & Pragmatic Studies

Risk-Based Quality Management (RBQM) in Real World Evidence (RWE) anchors oversight in **Quality by Design (QbD)** and **Critical-to-Quality (CtQ)** factors rather than blanket 100% Source Data Verification (SDV). Under the ICH E6(R3) Consolidated Guideline (Principles, Annex 1, and Annex 2 adopted June 2026) and ICH M14 (Step 4 September 2025; FDA/EMA regional implementation March 2026), sponsors and CROs must prospectively define what errors matter most to participant rights, safety reporting, and fit-for-purpose data reliability across decentralized, EHR-linked, and routine-care workflows. This overview establishes the end-to-end CtQ architecture connecting protocol design, site risk assessment, Key Risk Indicators (KRIs), Quality Tolerance Limits (QTLs), and Essential Records under CDISC TMF Standard V1.

## When to Use

- Launching a new non-interventional study (NIS), Post-Authorization Safety Study (PASS), prospective disease registry, retrospective chart abstraction cohort, or pragmatic-hybrid trial requiring a formal Integrated Quality and Risk Management Plan (IQRMP).
- Transitioning legacy SOPs written under the superseded ICH E6(R2) paradigm and blanket 100% SDV models to proportional, CtQ-driven oversight aligned with ICH E6(R3) Annex 2 and FDA RWE guidances (including the February 2026 updated final Medical Device RWE guidance).
- Aligning cross-functional CRO teams (Clinical Operations, Data Management, Pharmacovigilance, Biostatistics/Epidemiology, and Regulatory Start-Up) on shared CtQ tolerances before site activation or HMA-EMA Catalogues registration (which replaced the retired EU PAS Register).
- Establishing objective RBQM governance prior to running {{ GUIDE_REF('kri-qtl-centralized-monitoring') }} and {{ GUIDE_REF('site-risk-assessment-ract-tiering') }}.

## Recommended Operating Model & Implementation

### 1. Six-Domain RWE CtQ Catalog (ICH E6(R3) Annex 2 Alignment)

Rather than treating every data field as equally critical, map protocol endpoints, regulatory commitments, and operational bottlenecks into a finite CtQ catalog during study start-up:

| CtQ ID | CtQ Domain | Core Operational Risk | Profile Risk Intensity | Primary Operational Control |
| :--- | :--- | :--- | :--- | :--- |
| `CTQ-01` | Eligibility & Cohort Integrity | Misclassified index date, wrong exposure window, or ineligible chart included | High across all 4 RWE profiles | Targeted source-to-EDC eligibility verification and abstraction manual calibration |
| `CTQ-02` | Ethics & Privacy Authorization | Site accesses charts or enrolls patients without valid IRB/IEC determination or HIPAA/GDPR basis | Critical across all 4 RWE profiles | Mandatory Regulatory Green Light (RGL) gate via `modern-rwe-guidance rgl-check` |
| `CTQ-03` | Pharmacovigilance & Safety Reporting | Missed or delayed (>24h) SAE, ADR, pregnancy exposure, or device deficiency escalation | Low-Med (Retro); Critical (PASS/Hybrid) | Routine EDC-to-safety-DB reconciliation and `modern-rwe-guidance pv-triage` screening |
| `CTQ-04` | RWD Provenance & Fit-for-Purpose Capture | Unverified EHR/claims/DHT transformation, broken audit trails, or missingness bias | High to Critical (especially Pragmatic-Hybrid) | Data-flow provenance mapping, CSA validation, and query aging SLAs instead of 100% SDV |
| `CTQ-05` | Essential Records & Inspection Story | Incomplete or misfiled records preventing reconstruction of site conduct | Medium (Retro) to Critical (PASS) | Monthly eTMF/eISF reconciliation under CDISC TMF Standard V1 Record Groups |
| `CTQ-06` | Proportional Risk-Based Oversight | Late detection of site drift, unaddressed action items, or ineffective CAPAs | Medium (Retro) to High (Prospective/PASS) | Weekly `modern-rwe-guidance kri-report` triage and SMART CAPA effectiveness checks |

### 2. Cross-Functional CtQ Mapping Workflow

1. **Cross-Functional QbD Workshop (Pre-Protocol Finalization):** Clinical Operations Lead (COL), Epidemiology/Biostatistics Lead, Data Management Lead, and Drug Safety/PV Lead jointly review protocol endpoints and ICH M14 data-reliability assumptions to score each candidate process on Likelihood, Detectability, and Impact.
2. **Protocol Simplification & Error Prevention:** Before adding monitoring controls, eliminate avoidable protocol complexity (for example, replacing 14-day rigid visit windows in a prospective registry with routine-care +/- 45-day capture windows and automated EHR ingestion).
3. **Traceable CtQ-to-Control Matrix:** Bind every accepted CtQ factor to at least one preventive control (system edit check, RGL gate, SIV certification), one detective signal (KRI, centralized statistical check, targeted SDR), and one escalation boundary (QTL or CAPA trigger).
4. **Operationalize via CLI & Templates:** Scaffold study monitoring plans and track baseline compliance offline before exporting dashboards:

```bash
modern-rwe-guidance search "CtQ critical to quality"
modern-rwe-guidance scaffold mvr --out ./deliverables/site-104-mvr.md
modern-rwe-guidance kri-report --input ./data/site-tracker.csv --profile pass-safety --format md
```

### 3. Proportional Data Verification Strategy (Targeted SDR vs. Legacy 100% SDV)

- **Source Data Review (SDR):** Focuses on process quality—confirming PI oversight, eligibility adjudication, informed consent/waiver execution, safety narrative completeness, and EHR abstraction reproducibility across a risk-weighted sample of charts.
- **Targeted Source Data Verification (SDV):** Restricted strictly to `CTQ-01` (index date, primary exposure, key confounders) and `CTQ-03` (primary safety endpoints) rather than non-critical demographic or ancillary fields.
- **Centralized Data Analytics:** Evaluates site-level missingness, digit preference, date-clustering, and query resolution velocity across all sites simultaneously. See {{ GUIDE_REF('data-ehr-dct') }} for field-level EHR/DCT provenance controls.

## Anti-Patterns & Inspection Findings

- **Anti-Pattern — Blanket 100% SDV in RWE Registries:** Applying legacy interventional 100% SDV across 60+ community clinics instead of targeted SDR/SDV wastes monitoring capacity while missing systemic EHR abstraction bias, missingness patterns, or consent-version drift.
- **Anti-Pattern — Unlinked Risk Logs:** Maintaining a static Excel risk register during start-up that is never mapped to EDC edit checks, KRI thresholds, or eTMF Essential Records under CDISC TMF Standard V1 (avoiding legacy DIA TMF artifact numbering without V1 crosswalks).
- **Anti-Pattern — Ignoring Retrospective Chart CtQs:** Assuming retrospective chart abstractions carry zero RBQM obligations; regulators (FDA/EMA) explicitly scrutinize index-date integrity, HIPAA waiver/LDS compliance, and inter-abstractor reliability under ICH M14 and FDA RWE guidances.
- **Anti-Pattern — Post-Hoc QTL Creation:** Defining Quality Tolerance Limits only after database lock or interim analysis rather than prospectively before First Patient In (FPI), which undermines inspection credibility under ICH E6(R3).
- **Inspection Finding — Undocumented CtQ Rationales:** Failing to retain meeting minutes and signed IQRMP rationale explaining why specific variables or sites received reduced on-site monitoring frequency.

## CRO Matrix & Multi-Site Escalation Considerations

### Internal CRO Matrix Responsibilities

Inside a full-service CRO matrix (such as IQVIA, Parexel, ICON, Syneos Health, PPD, or Fortrea), the **Senior Site Manager / Clinical Operations Lead (COL)** co-owns the CtQ-to-Execution translation alongside the **Project Manager (PM)**, **Centralized Monitoring / RBQM Lead**, **Data Management (DM) Lead**, **Pharmacovigilance (PV) Lead**, and **Biostatistics/Epidemiology Lead**. The RBQM Lead configures KRI/QTL telemetry in CTMS/analytics workbenches (e.g., Veeva Vault CTMS, Medidata RBQM, or Oracle Siebel CTMS), while the Senior Site Manager ensures Site Management Associates (SMAs) and CRAs execute targeted SDR/SDV and document CtQ findings consistently in Monitoring Visit Reports (MVRs). DM and Epidemiology validate that EDC/EHR edit checks enforce `CTQ-01` and `CTQ-04` at data entry rather than relying solely on downstream CRA queries.

### Site & Sponsor-Facing Responsibilities

For **investigator sites**, the CtQ framework must translate into clear, non-burdensome expectations: sites receive a concise Study Reference Manual summarizing the exact 4–6 priority variables, consent/waiver rules, and 24-hour PV triggers rather than dense regulatory jargon. For **sponsors**, the COL and PM present the QbD/CtQ Risk Assessment Matrix at Kickoff and review CtQ performance trends during monthly governance calls and Quarterly Business Reviews (QBRs). Any sponsor request to reinstate blanket 100% SDV—an outdated approach superseded by targeted SDR/SDV—without a data-driven risk trigger is evaluated against ICH E6(R3) proportionality principles, documenting scope, cost, and timeline impacts through formal change governance.

### Stage Handoffs & Escalation Paths

| Handoff / Trigger | From -> To | SLA | Escalation Path |
| :--- | :--- | :--- | :--- |
| Draft IQRMP & CtQ Catalog | Biostats/Epi & DM -> COL & PM | Prior to SSU / RGL | Sponsor Quality Governance Committee sign-off before FPI |
| Site-Level CtQ Breach (`CTQ-02` / `CTQ-03`) | SMA / CRA -> Senior Site Manager -> PV / QA | Immediate (<24h for PV/Ethics) | Temporary site enrollment hold + Protocol Deviation & SMART CAPA |
| Portfolio QTL Breach (e.g., >25% Red sites) | RBQM Lead -> COL & PM -> Sponsor Lead | Within 5 business days of detection | Root Cause Analysis (RCA), IQRMP revision, and formal sponsor notification |
| Protocol Amendment Affecting CtQs | Sponsor / Epi -> All Matrix Leads | Within 10 business days of approval | Re-run RACT baseline, update KRI rules, and issue CRA/site retraining |

### Concrete Deliverables & Essential Records

All QbD/CtQ governance artifacts must be filed contemporaneously under **CDISC TMF Standard V1** Record Groups (replacing legacy DIA TMF Reference Model structures):
- **Integrated Quality and Risk Management Plan (IQRMP) & CtQ Rationale Log** (`RG-01 - Study Governance & Protocol` / `RG-05 - Site Initiation & Monitoring`), signed and version-controlled prior to FPI.
- **CtQ-to-Control Traceability Matrix** linking `CTQ-01` through `CTQ-06` to EDC edit checks, KRI definitions, QTL boundaries, and targeted SDR/SDV sampling plans.
- **Periodic RBQM Review Minutes & Risk Re-Evaluation Logs** documenting quarterly CtQ adjustments, CAPA effectiveness checks, and HMA-EMA Catalogues updates when study scope changes.
- **Site-Level Targeted Monitoring & Abstraction Calibration Records** (`RG-07 - Real-World Data & Systems`) supporting {{ GUIDE_REF('sponsor-kpi-dashboards-qbr-reporting') }}.

## Verification & Audit-Readiness Checklist

- [ ] **CtQ Catalog Signed Pre-FPI:** All 6 core RWE CtQ domains (`CTQ-01` to `CTQ-06`) mapped to protocol endpoints, ICH M14 reliability assumptions, and operational controls before first site activation.
- [ ] **Avoid Blanket 100% SDV Without Risk Trigger:** Monitoring Plan explicitly specifies targeted SDR/SDV percentages instead of blanket 100% SDV, aligned to risk tier and ICH E6(R3) Annex 2 proportionality.
- [ ] **RGL & PV Gates Enforced:** `CTQ-02` (ethics/privacy) verified via `rgl-check` prior to EDC access, and `CTQ-03` (24h PV escalation) verified via `pv-triage` on site communications.
- [ ] **QTLs Defined Prospectively:** Study-level Quality Tolerance Limits approved by Sponsor and CRO Quality before FPI and tracked via automated `kri-report` runs.
- [ ] **CDISC TMF V1 Traceability:** IQRMP, risk re-evaluation minutes, and protocol-amendment CtQ impact assessments filed with ALCOA++ attribution and zero placeholder tokens.
