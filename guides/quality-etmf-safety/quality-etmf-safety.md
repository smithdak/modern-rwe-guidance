---
name: quality-etmf-safety
description: RWE Quality Management System (QMS), ICH E6(R3) Essential Records, CDISC TMF Standard V1 filing, protocol deviation triage, SMART CAPAs, and PASS/RWE pharmacovigilance architecture.
category: quality-etmf-safety
guide-type: overview
study-types:
  - retrospective-chart
  - prospective-registry
  - pass-safety
  - pragmatic-hybrid
standards:
  - ich-e6-r3-annex-2
  - ich-m14
  - ema-gvp-viii
  - cdisc-tmf-v1
  - alcoa-plus
systems:
  - etmf
  - ctms
  - edc
  - safety-db
experimentalGuide: false
last-verified: "2026-12"
---

# RWE Quality Management System (QMS), Essential Records & Audit-Story Architecture

In Real-World Evidence and Post-Authorization Safety Studies (PASS), regulatory inspection readiness is not an event triggered when FDA, EMA, or MHRA announces a visit—it is a continuous **Audit Story** built contemporaneously across every site interaction. Under ICH E6(R3) (Principles, Annex 1, and Annex 2 adopted June 2026), ICH M14, and EMA GVP Module VIII, quality governance shifts from checkbox policing of static paper binders to **Quality by Design (QbD)** anchored on **Critical-to-Quality (CtQ)** factors, **Essential Records** (replacing legacy `Essential Documents` terminology), proportional CAPAs, and airtight 24-hour pharmacovigilance capture. Senior Site Managers serve as the operational custodians of that audit story across CROs, sponsors, and clinical sites.

## When to Use

Apply this architectural overview when establishing or evaluating the site quality, TMF, deviation, CAPA, and safety governance framework for an RWE portfolio:

- **Study Start-Up & Quality Planning:** While authoring the Clinical Monitoring Plan (CMP), TMF Plan, Risk Assessment & Categorization Tool (RACT), and Safety Management Plan (SMP).
- **Routine Site & Portfolio Oversight:** During monthly eTMF/eISF completeness reconciliations, Protocol Deviation (PD) reviews, and EDC-to-Safety Database reconciliations.
- **Trigger-Based Quality Escalations:** When a site breaches Quality Tolerance Limits (QTLs), experiences systemic abstraction errors, or misses a 24-hour SAE/ADR reporting clock.
- **Pre-Inspection Readiness Sweeps:** Within 90 days of regulatory submission, database lock, or announced FDA/EMA GCP/GVP inspection.

For detailed execution protocols within this domain, consult {{ GUIDE_REF('cdisc-tmf-standard-v1-essential-records') }}, {{ GUIDE_REF('etmf-eisf-inspection-readiness') }}, {{ GUIDE_REF('protocol-deviations-triage-reporting') }} (paired with {{ GUIDE_REF('root-cause-analysis-smart-capas') }}), and {{ GUIDE_REF('pharmacovigilance-safety-rwe-pass') }}.

## Recommended Operating Model & Implementation

### 1. The Four Pillars of an Inspection-Ready RWE Audit Story

An inspector reconstructs study conduct chronologically. Every site file, deviation log, and safety record must fit together seamlessly across four operational pillars:

| Quality Pillar | Core Regulatory Anchor (2026) | Operational Artifact | Key Site Manager Control |
| :--- | :--- | :--- | :--- |
| **1. Essential Records & TMF Architecture** | ICH E6(R3) Annex 2 + CDISC TMF Standard V1 | eTMF / eISF mapped to Record Groups & Record Types (`RG-01`–`RG-07`) | Contemporaneous filing (`<= 10 business days`), wet-ink/e-signature audit, expiry tracking |
| **2. CtQ-Linked Deviation & Issue Management** | ICH E6(R3) QbD / CtQ + TransCelerate RBM | CTMS Protocol Deviation Log & Site Action Item Tracker | Separate Minor noise from Important/Critical CtQ threats; timely IRB/sponsor notification |
| **3. Root Cause & SMART CAPAs** | ICH E6(R3) Section 3.10 + ISO/QMS standards | Structured RCA (5-Whys / Fishbone) & CAPA Effectiveness Log | Fix systemic process flaws instead of default "site retrained" band-aids; verify effectiveness at +60/90d |
| **4. RWE & PASS Pharmacovigilance** | EMA GVP Module VIII + ICH M14 + FDA Safety | Safety Management Plan, 24h SAE/ADR Intake, Reconciliation Log | Screen site correspondence via `pv-triage`; reconcile 100% of EDC events vs. Safety DB |

### 2. Proportionality Across RWE Study Archetypes

A common QMS failure is forcing a low-intervention retrospective chart review through heavy Phase III interventional SOPs—or conversely, running a mandated EMA PASS safety cohort with casual registry controls. Calibrate QMS rigor by study profile:

- **Retrospective Chart Review:** Focus QMS controls on IRB waiver/HIPAA pathway (`RG-02.RT-01`, `RG-02.RT-03`), DUA execution (`RG-03.RT-02`), abstraction manual calibration (`RG-07.RT-01`), and targeted SDR on eligibility/index date (`CTQ-01`).
- **Prospective Registry & Pragmatic Hybrid:** Add full eConsent/ICF version governance (`RG-02.RT-02`), Financial Disclosure Forms (`RG-04.RT-03`), longitudinal retention tracking, and CSA validation records for ePRO/DHT capture.
- **Post-Authorization Safety Study (PASS):** Enforce highest-tier controls—HMA-EMA Catalogue registration (`RG-01.RT-02`, replacing retired EU PAS Register), strict `95%` portfolio eTMF completeness QTL, mandatory `24-hour` AE/ADR/special-situation reporting (`RG-06.RT-01`), and quarterly EDC-to-Safety DB reconciliation.

### 3. Automated CLI Pre-Screening & Quality Gates

Embed deterministic offline checks into weekly site quality routines before records reach Sponsor QA:

```bash
# 1. Verify Regulatory Green Light Essential Records prior to site activation
modern-rwe-guidance rgl-check --manifest ./regulatory/rgl-manifest.csv --profile pass-safety

# 2. Screen site correspondence and monitoring notes for unreported safety triggers
modern-rwe-guidance pv-triage --dir ./correspondence

# 3. Audit quality trackers and CAPAs for PHI leaks or superseded regulatory claims
modern-rwe-guidance compliance-scan --dir ./quality-logs --profile pass-safety

# 4. Scaffold standardized PD/CAPA or MVR templates aligned with ALCOA++
modern-rwe-guidance scaffold --template pd-capa --out ./quality-logs/site-104-capa.md
```

## Anti-Patterns & Inspection Findings

- **Using Retired Terminology & Legacy Taxonomies:** Filing studies under legacy `Essential Documents` checklists, `ICH E6(R2)` citations, or unmapped `DIA TMF v3` folders without migrating to **CDISC TMF Standard V1** and **ICH E6(R3) Essential Records** terminology.
- **"Retraining" as the Universal CAPA:** Closing 80% of systemic monitoring findings with *"Site staff retrained on protocol"* without addressing broken EHR workflows, ambiguous eCRFs, or coordinator turnover—a top FDA/EMA repeat-finding trigger.
- **Unreconciled eTMF vs. Site eISF Gaps:** Central CRO eTMF showing 98% completeness while the site's local eISF is missing current IRB approvals, expired medical licenses, or updated DoA signature pages.
- **Silent Safety Signals in Operational Emails:** Site coordinators mentioning a patient's hospitalization or death in a recruitment update email (*"Subject P-019 paused registry visits due to ICU admission"*) without the SMA/CRA triggering the `24-hour` PV workflow.
- **Filing Unredacted PHI in eTMF:** Uploading unmasked screening logs, clinic schedules, or patient-identified consent copies into the central sponsor eTMF.

## CRO Matrix & Multi-Site Escalation Considerations

- **Unified Quality Governance Across Functions:** Site Managers bridge Clinical Operations, TMF Operations, Drug Safety/PV, and Quality Assurance (QA). Never leave a serious issue fragmented across three separate trackers—link the CTMS Protocol Deviation ID, the CAPA ID, and the eTMF placeholder in one traceable thread.
- **Audit & Inspection Escalation SLA:** When a regulatory authority announces a site or CRO inspection, freeze non-essential retrospective back-filing, launch an immediate TMF/eISF gap triage (`<48 hours`), notify the Sponsor QA Lead, and prepare a chronological **Site Storyboard** summarizing enrollment, PDs, CAPAs, and safety events.
- **Multi-Site Systemic Triggers:** If `>= 3` sites exhibit the same Important PD or eTMF defect (e.g., ambiguous ICF re-consent timing after an amendment), escalate immediately to the Project Director and Medical Monitor to issue a portfolio-wide clarification memo rather than issuing isolated site CAPAs.

## Verification & Audit-Readiness Checklist

- [ ] **Current 2026 Regulatory Alignment:** Study QMS plans, SOP references, and training decks cite ICH E6(R3) (including Annex 2), ICH M14, EMA GVP Module VIII, and CDISC TMF Standard V1.
- [ ] **Essential Records Traceable:** Master eTMF and site eISFs reconcile cleanly with zero missing RGL records, expired licenses, or unredacted PHI.
- [ ] **Deviation & CAPA Loop Closed:** Every Important/Critical PD links to a documented Root Cause Analysis, SMART CAPA, and verified effectiveness check.
- [ ] **Safety & Correspondence Screened:** `modern-rwe-guidance pv-triage` and `compliance-scan` run cleanly on monitoring correspondence and trackers, with 100% EDC-to-PV reconciliation signed off.
- [ ] **Inspection Storyboard Ready:** Portfolio QTLs (`kri-report`) and site audit narratives can be exported and defended within 24 hours of sponsor or inspector request.
