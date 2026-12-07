---
name: high-volume-site-portfolio-management
description: "Operating cadence for SMAs and CRAs managing 15-60+ active RWE sites using RACT risk tiering, 60/30/10 time allocation, weekly KRI triage, and batch site clinics."
category: monitoring-oversight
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
  - alcoa-plus
systems:
  - ctms
  - edc
  - etmf
  - safety-db
experimentalGuide: false
last-verified: "2026-12"
---

# Managing 15–60+ Active RWE Sites: Weekly Triage Cadence, Risk Tiering & Time Allocation

While Phase III interventional CRAs typically manage 4–8 high-touch sites, Real World Evidence (RWE) Site Management Associates (SMAs) and CRAs routinely oversee **15 to 60+ active sites** simultaneously across registries, PASS cohorts, and multi-network EHR studies. Attempting to manage 45 sites with equal weekly phone calls and unprioritized email inbox triage leads directly to missed safety reconciliations, MVR backlogs, silent zero-enrollers, and monitor burnout. High-volume portfolio excellence requires a disciplined, RACT-weighted weekly operating cadence anchored on centralized KRI exception filtering.

## When to Use

- Structuring weekly workstreams for SMAs/CRAs assigned 15–60+ active RWE, registry, or PASS sites.
- Rebalancing CRO monitoring resourcing when site counts scale rapidly across community practices or global regions.
- Coaching monitors who spend 80% of their week chasing Low-Risk administrative emails while High-Risk sites accumulate overdue queries and enrollment stalls.
- Standardizing portfolio handovers during monitor transitions, parental leaves, or workload leveling.

## Recommended Operating Model & Implementation

### The 60 / 30 / 10 Risk-Weighted Time Allocation Model

Never divide monitor hours equally across 40 sites. Allocate weekly capacity dynamically according to current Site Risk Assessment (RACT) tiers (see {{ GUIDE_REF('site-risk-assessment-ract-tiering') }}):

| Portfolio Tier | Typical Share of Sites | Weekly Monitor Time Budget | Touchpoint Cadence | Primary Focus Areas |
| :--- | :--- | :--- | :--- | :--- |
| **Red / High-Risk Sites** (Launch stalls, high PD/query rate, coordinator turnover, safety lag) | ~15–20% (e.g., 6–8 of 40 sites) | **60% of weekly hours** | Weekly 1:1 action call + bi-weekly remote/hybrid SDR check | Rescue plan milestones, 100% Tier 1/2 action closure, DoA/turnover stabilization, targeted SDR |
| **Amber / Medium-Risk Sites** (Steady accrual with moderate query aging or upcoming milestone) | ~30–35% (e.g., 12–14 sites) | **30% of weekly hours** | Bi-weekly email digest or 15-min huddle + scheduled rRMV | Query aging control (<30d), SoC visit window completeness, periodic PV reconciliation |
| **Green / Low-Risk Sites** (Predictable enrollment, <5% query rate, clean eISF, zero overdue actions) | ~45–55% (e.g., 18–22 sites) | **10% of weekly hours** | Monthly batch newsletter + quarterly/semi-annual rRMV | Automated KRI exception surveillance + positive recognition + light-touch retention check |

### The Monday-to-Friday High-Volume Triage Cadence

Replace reactive inbox firefighting with a predictable weekly rhythm:

- **Monday Morning (60 min — Telemetry & Triage):** Run automated KRI/query/enrollment extracts across all assigned sites (`modern-rwe-guidance kri-report`). Flag the top 5 Red sites needing immediate intervention and batch all overdue action-item nudges.
- **Tuesday & Wednesday (Deep Execution Blocks):** Execute scheduled Remote/Hybrid RMVs, 1:1 Red-site rescue huddles, and same-day MVR drafting immediately post-call while evidence is fresh (preserving ALCOA++ Contemporaneous timing).
- **Thursday Morning (Batch Site Office Hours & Query Clinics):** Host an optional 30-minute open drop-in video clinic for Medium/Low-Risk coordinators across your portfolio to resolve EDC/ePRO questions in batch rather than answering 25 fragmented emails.
- **Thursday Afternoon (MVR/FUL Finalization & PV Sync):** Clear pending MVR reviewer edits, issue Site Follow-Up Letters within the 10-business-day SLA, and reconcile safety notifications.
- **Friday (Portfolio Hygiene & Next-Week Prep):** Update CTMS risk tier flags, verify pre-visit confirmation letters for next week's RMVs (T-5 business days), and clear eTMF filing rejections.

### CLI Portfolio Triage & Batch Automation

Use local CLI reporting to rank 40+ sites objectively every Monday morning without manual spreadsheet pivoting:

```bash
modern-rwe-guidance kri-report --input ./assigned-sites-weekly.csv --top 10 --sort risk-score
modern-rwe-guidance scaffold weekly-triage --sites 42 --out ./monday-plan.md
```

## Anti-Patterns & Inspection Findings

- **Peanut-Butter Monitoring (Equal Attention Fallacy):** Spending 1 hour per month on every site regardless of risk, leaving a failing high-volume hospital with unreported protocol deviations while over-servicing a clean low-volume clinic.
- **"Inbox-Zero" Reactive Management:** Allowing site emails to dictate daily priorities instead of KRI telemetry, resulting in quiet zero-enrolling sites going untouched for 90 days.
- **Delayed MVR Batching ("Friday Dump"):** Conducting 4 remote visits on Monday–Wednesday and attempting to write all 4 MVRs on Friday afternoon or the following week—causing cross-site memory conflation and factual errors.
- **Unmonitored Monitor Overload (>65 Sites Without Centralized Support):** Assigning 70+ complex prospective sites to a single SMA without centralized RBQM filtering or administrative CTA support, leading directly to missed 24h safety escalations and quality collapse.

## CRO Matrix & Multi-Site Escalation Considerations

### Internal CRO Matrix Responsibilities

Resource Managers and CTMs calibrate site-to-SMA/CRA ratios based on study complexity (e.g., 15–25 active sites for high-touch `pragmatic-hybrid` or `pass-safety` studies; 35–60 sites for low-touch `retrospective-chart` or stable `prospective-registry` maintenance). Centralized Data Analytics teams publish automated Monday-morning KRI feeds into CTMS, while in-house Clinical Trial Assistants (CTAs) absorb administrative eISF filing, CV tracking, and batch coordinator newsletters so SMAs focus strictly on clinical quality and site relationships.

### Site & Sponsor-Facing Responsibilities

SMAs maintain transparent, predictable communication with site coordinators via scheduled check-in rhythms and shared office hours, respecting busy clinic schedules. For Sponsors, the CTM presents portfolio capacity heatmaps, monitor-to-site workload ratios, and Red/Amber/Green tier migration trends during monthly governance reviews—demonstrating proactive resource reallocation before quality metrics deteriorate.

### Stage Handoffs & Escalation Paths

High-volume portfolio monitoring integrates tightly with site launch ({{ GUIDE_REF('activation-to-fpi-launch-acceleration') }}), rescue workflows ({{ GUIDE_REF('underperforming-site-rescue-plans') }}), and Lead CRA quality coaching ({{ GUIDE_REF('mentoring-smas-mvr-quality-review') }}). When an SMA's Red-tier portfolio exceeds **25% of assigned sites** or MVR/FUL on-time compliance dips below **90% for two consecutive weeks**, the Lead CRA and CTM execute an immediate workload rebalance—redistributing Low-Risk maintenance sites or deploying surge SMA support.

### Concrete Deliverables & Essential Records

High-volume portfolio governance produces four operational records: (1) Weekly KRI Site Prioritization & Triage Log; (2) Dynamic RACT Site Tiering History in CTMS; (3) Standardized Batch Office-Hours Attendance/FAQ Summaries (zero-PHI); and (4) Monthly Portfolio Monitoring Capacity & SLA Compliance Scorecard filed in program governance records under CDISC TMF Standard V1.

## Verification & Audit-Readiness Checklist

- [ ] **60/30/10 Allocation Practiced:** Monitor calendars and CTMS touchpoint logs reflect concentrated effort on Red/High-Risk sites rather than flat equal-time distribution.
- [ ] **Weekly KRI Triage Executed:** Portfolio risk rankings refreshed weekly using objective query, enrollment, PD, and safety metrics (`kri-report`).
- [ ] **MVR/FUL Turnaround Protected:** High site volume does not degrade MVR submission (<=5d) or FUL issuance (<=10d) SLAs (>=95% compliance target).
- [ ] **Silent Sites Flagged Automatically:** Any site with zero CTMS contact log or zero enrollment/data activity in 30 days is auto-surfaced for Monday triage.
- [ ] **Workload Thresholds Governed:** CTM monitors Red-site concentration and rebalances assignments whenever Red-tier sites exceed 25% of an individual SMA's portfolio.
- [ ] **Administrative Offloading Active:** Routine CV renewals and eTMF indexing are supported by CTAs/automation rather than consuming clinical monitor SDR hours.
