---
name: root-cause-analysis-smart-capas
description: Structured Root Cause Analysis (5-Whys and Fishbone) and inspection-proof SMART CAPA authoring with objective effectiveness verification for RWE site management.
category: quality-etmf-safety
guide-type: pattern
study-types:
  - retrospective-chart
  - prospective-registry
  - pass-safety
  - pragmatic-hybrid
standards:
  - ich-e6-r3-annex-2
  - ema-gvp-viii
  - alcoa-plus
  - cdisc-tmf-v1
systems:
  - ctms
  - etmf
  - edc
experimentalGuide: false
last-verified: "2026-12"
---

# Root Cause Analysis (5-Whys / Fishbone) & Inspection-Proof SMART CAPAs

A Corrective and Preventive Action (CAPA) that reads *"Issue: Coordinator forgot to obtain PI signature on DoA. Root Cause: Coordinator oversight. Action: Coordinator retrained"* is an instant red flag for FDA, EMA, and MHRA inspectors. Under ICH E6(R3) Section 3.10 and modern Quality Management System (QMS) standards, regulators expect CAPAs proportionate to risk that diagnose **systemic process failures** (using 5-Whys or Fishbone/Ishikawa analysis), separate immediate **Correction** from **Corrective** and **Preventive** actions, define **SMART** (Specific, Measurable, Achievable, Relevant, Time-bound) deliverables, and conclude with **verified Effectiveness Checks** proving the problem did not recur.

## When to Use

Initiate this structured RCA and SMART CAPA workflow whenever operational or quality thresholds indicate systemic or high-risk vulnerability:

- **Important or Critical Protocol Deviations:** Any single Critical PD/Serious Breach, or any Important PD impacting CtQ factors (eligibility, consent/HIPAA, 24h safety reporting, data integrity).
- **Recurring Minor Deviations:** When the same Minor error occurs `>= 3` times at a site or across multiple sites in a monitoring pod.
- **QTL / Red KRI Breaches:** When a site enters Red status on `kri-report` (e.g., `queriesGt30d` or `etmfCompleteness` breach) or enters a formal Site Rescue / Probation plan.
- **Sponsor Audit or Regulatory Inspection Findings:** Following internal QA audits, vendor assessments, or health-authority inspection observations.

Link CAPA execution directly with {{ GUIDE_REF('protocol-deviations-triage-reporting') }} for PD triggers, {{ GUIDE_REF('actionable-site-follow-up-letters') }} for site action tracking, and {{ GUIDE_REF('underperforming-site-rescue-plans') }} when operational performance stalls.

## Recommended Operating Model & Implementation

### 1. Conducting Genuine Root Cause Analysis (Beyond "Human Error")

Human forgetfulness is almost never a root cause—it is a symptom of missing workflow guardrails, unclear tools, or capacity strain. Apply **5-Whys** for focused operational issues or **Fishbone (6M: People, Process, Technology/Systems, Materials/Manuals, Environment/Site Capacity, Measurement)** for complex multi-factor failures:

- **5-Whys Example (Delayed 24h SAE Reporting in a PASS Cohort):**
  1. *Why was the hospitalization SAE reported 6 days late?* -> The study coordinator did not know the patient was admitted until the next clinic visit.
  2. *Why didn't the coordinator know?* -> The inpatient admission occurred at an affiliated hospital, and the outpatient clinic EHR alert was only routed to the treating physician's general inbox.
  3. *Why didn't the PI or study team see the alert?* -> No study flag or automated admission alert was configured in the site's EHR for enrolled PASS participants.
  4. *Why wasn't an EHR flag configured?* -> The Site Initiation Visit checklist covered paper SAE forms but lacked a site-workflow setup step for inpatient/ER admission notifications.
  5. **Systemic Root Cause:** Absence of a standardized site-level EHR patient-flagging and weekly admission-screening SOP during SIV onboarding for longitudinal PASS clinics.

### 2. Separating Correction, Corrective Action, and Preventive Action

Every inspection-proof CAPA explicitly separates three distinct time horizons:

| CAPA Component | Core Purpose | Example (Continuing the SAE Delay Case) | Target Completion SLA |
| :--- | :--- | :--- | :--- |
| **1. Containment / Correction** | Fix the immediate affected record/subject right now | Submit overdue SAE form to Safety DB within `24h` of discovery; notify IRB/Sponsor; verify clinical outcome | `<= 24–72 hours` |
| **2. Corrective Action (CA)** | Eliminate the root cause at the affected site so it stops recurring | Configure EHR "Research Study Active" banner + weekly Monday hospitalization-log check by Site Coordinator; file updated site safety SOP (`RG-06.RT-01`) | `<= 15–30 calendar days` |
| **3. Preventive Action (PA)** | Prevent the same root cause across *other* sites/studies proactively | Add mandatory "EHR Admission Notification Workflow" check to the global SIV checklist (`RG-05.RT-01`) and audit all active PASS sites within 30 days | `<= 30–45 calendar days` |

### 3. Authoring SMART Actions & Objective Effectiveness Checks

A CAPA **cannot** be closed merely because a training attendance log was signed. Define an objective, time-bound **Effectiveness Check** `60–90 days` post-implementation:

- **Weak Closure:** *"Site retrained on 2026-05-10. CAPA closed."* (Fails inspection).
- **Inspection-Proof Effectiveness Check:** *"Effectiveness verified on 2026-08-10: Reviewed 100% of Site 104 inpatient/ER encounters (`n=14`) and EDC-to-Safety DB reconciliation logs from May–August 2026; 100% of reportable SAEs (`n=3`) were escalated within `<24 hours` with zero late safety filings."*

```bash
# Scaffold an ALCOA++ compliant PD & SMART CAPA worksheet locally
modern-rwe-guidance scaffold --template pd-capa --out ./quality-logs/site-104-capa-003.md

# Verify zero PHI leaked into CAPA narratives or evidence logs before CTMS/eTMF upload
modern-rwe-guidance compliance-scan --dir ./quality-logs --profile pass-safety
```

## Anti-Patterns & Inspection Findings

- **"Blame and Retrain" Defaulting:** Attributing 90% of CAPAs to *"Site staff error — retrained"* without examining confusing eCRF layouts, ambiguous Chart Abstraction Manuals, or unmanageable coordinator workload.
- **Conflating Correction with CAPA:** Entering *"Queried site and fixed wrong eligibility date in EDC"* as the entire CAPA—fixing one data field is Correction, not preventing future wrong dates.
- **Open-Ended or Missing Due Dates:** Writing *"Ongoing"* or *"Next monitoring visit"* instead of exact calendar dates and named accountable owners.
- **Closing Effectiveness Checks Prematurely:** Marking a CAPA "Effective" 3 days after implementation before any new patients, charts, or safety events have passed through the revised workflow.
- **Orphaned CAPAs Disconnected from eTMF:** Completing CAPA forms in offline Word files that never get tracked to closure in CTMS or filed in the eTMF/site eISF.

## CRO Matrix & Multi-Site Escalation Considerations

- **Matrix Accountability for Root Causes:** Many site-level symptoms actually stem from **CRO/Sponsor root causes** (e.g., unvalidated EDC edit checks, slow central IRB turnaround, or poorly translated ICFs). Never force a site PI to sign a CAPA accepting blame for a Sponsor/CRO design flaw—open an **Internal CRO/Sponsor CAPA** owned by the Study Lead or Data Management Lead.
- **CAPA Governance & Escalation:** Route all Critical/Audit CAPAs and any site CAPA overdue by `> 15 days` to the Project Director and QA Lead during weekly Risk & Quality Reviews. If a site fails its 60–90 day Effectiveness Check, trigger immediate **Site Probation or Rescue Escalation** rather than extending the same failed CAPA indefinitely.

## Verification & Audit-Readiness Checklist

- [ ] **Objective RCA Documented:** Every Important/Critical CAPA documents a 5-Whys or Fishbone analysis identifying systemic workflow, tool, or manual root causes (never bare "human error").
- [ ] **Three-Part Structure Complete:** Containment/Correction, Corrective Action, and Preventive Action are explicitly separated with named owners and exact due dates.
- [ ] **SMART Criteria Met:** Every action produces a verifiable artifact (SOP update, EHR configuration proof, manual addendum, calibration test).
- [ ] **Time-Bound Effectiveness Check Passed:** Effectiveness verification occurs `60–90 days` post-implementation using objective data/KRI metrics before final QA/SMA sign-off.
- [ ] **Traceability & Zero-PHI Hygiene:** CAPA IDs link cleanly to CTMS PDs and eTMF records, and all narratives pass `modern-rwe-guidance compliance-scan`.
