---
name: sponsor-kpi-dashboards-qbr-reporting
description: Build audit-ready RWE portfolio KPI rollups, sponsor weekly status briefs, and Quarterly Business Reviews (QBRs) connecting site execution telemetry to milestone and QTL governance.
category: rbqm-metrics-analytics
guide-type: pattern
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
  - safety-db
experimentalGuide: false
last-verified: "2026-12"
---

# Portfolio KPI Rollups, Sponsor Weekly Status Briefs & Quarterly Business Reviews (QBRs)

High-volume RWE studies succeed or stall on how clearly operational reality is synthesized for sponsor leadership. Raw CTMS exports full of disconnected metrics obscure critical risks—such as regional IRB bottlenecks, eTMF expiry clusters, or EHR linkage lags—until missed FPI or interim-analysis deadlines trigger executive escalation. This pattern standardizes a three-tier reporting architecture—**Weekly Operational Status Briefs**, **Monthly RBQM/KRI Executive Rollups**, and **Quarterly Business Reviews (QBRs)**—connecting site-level execution directly to study milestones, QTL thresholds, and budget burn under ICH E6(R3) Annex 2.

## When to Use

- Establishing standardized sponsor reporting cadences at CRO-Sponsor Kickoff for multi-site RWE, PASS, registry, or pragmatic-hybrid programs.
- Preparing executive QBR decks that synthesize enrollment funnel conversion, regional start-up cycle times, KRI/QTL health, PV reconciliation, and site rescue outcomes.
- Diagnosing gaps between reported "green" milestone percentages and underlying operational debt (for example, high enrollment paired with aged EDC queries or unfiled eTMF Essential Records).
- Automating weekly tracker rollups with `modern-rwe-guidance kri-report` and `modern-rwe-guidance scaffold sponsor-update`.

## Recommended Operating Model & Implementation

### 1. Three-Tier Sponsor Governance Reporting Cadence

| Reporting Tier | Cadence & Audience | Core Content & KPIs | Data Cutoff & SLA |
| :--- | :--- | :--- | :--- |
| **Weekly Status Brief** | Weekly; Sponsor Clinical Ops & CRO PM/COL | SSU/RGL pipeline, FPI/accrual vs. weekly plan, top 5 Red/Amber site escalations, PV reconciliation status, action log | Cutoff: Tue 17:00; Issued: Thu 12:00 (`<=48h` lag) |
| **Monthly RBQM & Quality Rollup** | Monthly; Sponsor Quality, PV, Epi & CRO Matrix Leads | Portfolio KRI heatmap, QTL gauge status, RACT tier migration, MVR/FUL SLA compliance, query aging & PD/CAPA trends | Cutoff: Month-end +3 BD; Issued: Business Day 7 |
| **Quarterly Business Review (QBR)** | Quarterly; Sponsor VP/Exec Steering Committee & CRO Leadership | Strategic milestone forecast (LPI/IA/DBL), site productivity Pareto, rescue/probation ROI, pass-through & unit burn vs. baseline, HMA-EMA/FDA commitment status | Pre-read issued 5 BD prior to QBR governance meeting |

### 2. Core Portfolio KPI Definitions & Benchmarks

| KPI Domain | Exact Calculation Formula | Target Benchmark | Diagnostic Drill-Down |
| :--- | :--- | :--- | :--- |
| **SSU Activation Cycle Time** | `Median(RGL_Date - Initial_Reg_Package_Sent)` | `<=45d` (Retro); `<=60d` (Prospective/PASS) | Split by sIRB vs. Local IRB vs. CTA/DUA legal cycle |
| **Activation-to-FPI Lag** | `Median(FPI_Date - RGL_Date)` | `<=21d` (Prospective); `<=14d` (Chart) | Identify sites activated without pre-screened patient queue |
| **Enrollment Attainment** | `(Cumulative_Actual / Cumulative_Baseline_Plan) * 100` | `>=85%` Green; `<75%` Amber | Segment by site tier (top 20% sites vs. zero-enrollers) |
| **MVR & FUL SLA Compliance** | `(On_Time_Finalized / Total_Due) * 100` | `>=95%` within SLA (`10 BD` MVR / `5 BD` FUL) | Flag CRA bottleneck or SMA quality-review rework loops |
| **Queries Aged >30 Days** | `Mean(Open_Queries_Gt_30d per Active Site)` | `<2` (PASS); `<3` (Hybrid); `<5` (Retro) | Separate site responsiveness vs. Data Management auto-query volume |
| **eTMF CTQ Completeness** | `(Valid_Filed_V1_Records / Expected_Records) * 100` | `>=95%` (PASS); `>=92%` (Registry) | Track missing signatures, expired licenses, and DoA gaps |

### 3. Reproducible CLI Rollup Workflow

Use offline CLI tooling to validate zero-PHI hygiene and generate repeatable markdown status briefs directly from operational trackers:

```bash
modern-rwe-guidance kri-report --input ./data/site-tracker.csv --profile pragmatic-hybrid --format md > ./reports/weekly-kri.md
modern-rwe-guidance scaffold sponsor-update --out ./reports/sponsor-weekly-brief.md
modern-rwe-guidance compliance-scan --input ./reports/sponsor-weekly-brief.md
```

### 4. Decision-Oriented QBR Narrative Structure ("So What -> Now What")

Every QBR slide or executive memo must pair metrics with accountable operational decisions:
1. **Milestone & Statistical Power Trajectory:** Current accrual curve vs. baseline and revised forecast to Interim Analysis / Database Lock, highlighting impact on ICH M14 sample-size assumptions.
2. **Site Cohort Pareto & Rescue Yield:** Proportion of sites driving 80% of data, number of sites in active 30/60/90-day rescue ({{ GUIDE_REF('underperforming-site-rescue-plans') }}), and recommended probation/closures ({{ GUIDE_REF('site-probation-reallocation-early-closure') }}).
3. **Quality & Safety Integrity:** QTL proximity, Major PD root-cause themes, CAPA closure velocity, and 100% 24-hour PV reconciliation verification.
4. **Financial & Scope Alignment:** Site pass-through burn, milestone payment reconciliation, and early change-control flags—never surprising a sponsor at quarter-end.

## Anti-Patterns & Inspection Findings

- **Anti-Pattern — "Watermelon" Status Dashboards:** Reporting overall study status as Green based on total target enrollment while 30% of activated sites have zero patients, aged queries >60 days, or `<80%` eTMF completeness—masking QTL failure.
- **Anti-Pattern — Unreconciled Multi-Source Numbers:** Presenting one enrollment count in the CRO Weekly Status Brief (from CTMS), a different count in the Data Management report (from EDC), and a third in the Safety summary without a documented data-cutoff timestamp.
- **Anti-Pattern — Vanity Metrics Without Accountability:** Filling QBR decks with total emails sent or hours logged rather than outcome metrics (activation cycle time, FPI lag, query aging, CAPA effectiveness).
- **Anti-Pattern — Exposing Site-Level PHI in Status Emails:** Attaching patient-level screen-failure logs or unredacted safety narratives to weekly sponsor distribution lists; always run `modern-rwe-guidance redact` or `compliance-scan` before sharing.
- **Inspection Finding — Contradictory Governance Minutes:** Sponsor QBR minutes claiming zero systemic quality issues while internal CRO RBQM logs document unaddressed QTL breaches during the same period.

## CRO Matrix & Multi-Site Escalation Considerations

### Internal CRO Matrix Responsibilities

The **Project Manager (PM)** owns overall timeline, action-log tracking, and report assembly, while the **Senior Site Manager / Clinical Operations Lead (COL)** authors the clinical site narrative, explains regional bottlenecks, and leads site-rescue and RACT discussions. **Start-Up (RSU) Leads** supply IRB/CTA/RGL pipeline aging; **Data Management (DM)** supplies EDC completeness, query aging, and EHR ingestion lag metrics; **Pharmacovigilance (PV)** certifies 24h SAE/ADR reconciliation; and **Biostatistics/Epidemiology** validates accrual impact on interim analysis and HMA-EMA Catalogues milestone commitments. All inputs lock to a single synchronized data-cutoff timestamp.

### Site & Sponsor-Facing Responsibilities

Sponsor reporting must never bypass or undermine site relationships: before flagging an investigator site for sponsor-level executive intervention or closure in a QBR, the COL ensures the site has received formal written notice, documented coaching, and a fair 30-day rescue window. For sponsor stakeholders, the COL and PM maintain "no-surprise" transparency—escalating Amber trends early with pre-costed mitigation options (for example, shifting budget from stalled Tier-3 sites to proven Tier-1 EHR hubs) rather than presenting raw problems without recommendations.

### Stage Handoffs & Escalation Paths

| Reporting Event / Variance | Owner -> Reviewer | SLA | Escalation Path |
| :--- | :--- | :--- | :--- |
| **Weekly Data Sync & Freeze** | DM / RSU / RBQM -> PM & COL | Every Tuesday 17:00 | Discrepancies `>2%` between CTMS & EDC resolved prior to Thursday release |
| **Accrual Variance `>15%` Below Plan** | COL -> PM & Sponsor Ops Lead | Within 5 business days | Present site rescue + pipeline backfill plan at next Weekly Governance call |
| **QTL / Systemic Quality Variance** | RBQM Lead & COL -> QA & Sponsor Quality | Within 48 hours of Monthly Rollup | Trigger Executive Steering Committee review and formal CAPA |
| **QBR Action-Item Closure** | PM & Functional Leads -> Sponsor Exec | Next QBR cycle (or milestone date) | Unresolved QBR actions >30 days overdue auto-escalate to CRO Account Director |

### Concrete Deliverables & Essential Records

Under **CDISC TMF Standard V1**, governance communications form essential oversight evidence:
- **Weekly Sponsor Status Briefs & Action-Item Logs** (`RG-01 - Study Governance & Protocol`), retained with data-cutoff timestamps and documented decision tracking.
- **Monthly RBQM / KRI / QTL Executive Rollup Packs** (`RG-05 - Site Initiation & Monitoring`), linked to `kri-report` exports.
- **Quarterly Business Review (QBR) Presentations & Signed Governance Minutes** (`RG-01 - Study Governance & Protocol`), documenting milestone re-forecasts, site closures, and scope decisions.
- **Cross-System Reconciliation Log (CTMS-to-EDC-to-Safety-DB)** verifying single-source-of-truth integrity across {{ GUIDE_REF('rwe-enrollment-funnel-forecasting') }} and {{ GUIDE_REF('site-budget-invoicing-passthrough-control') }}.

## Verification & Audit-Readiness Checklist

- [ ] **Single Data-Cutoff Timestamp:** Weekly briefs, monthly RBQM rollups, and QBR decks explicitly state the synchronized CTMS/EDC/eTMF/Safety-DB extraction timestamp.
- [ ] **No Watermelon Reporting:** Executive status rules require both enrollment and quality/QTL criteria to be Green before declaring overall portfolio Green status.
- [ ] **Closed-Loop Action Logs:** Every QBR and weekly status action item has a single named owner, target date, and documented closure evidence.
- [ ] **Zero-PHI Verification Passed:** All exported briefs and tracker tables pass `modern-rwe-guidance compliance-scan` with zero patient identifiers or unredacted site narratives.
- [ ] **CDISC TMF V1 Archival:** Signed QBR minutes and milestone re-forecast approvals are filed contemporaneously under `RG-01`.
