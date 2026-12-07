---
name: recruitment-rescue
description: "Operational framework for RWE enrollment telemetry, screen-failure root-cause diagnostics, and 5-stage observational funnel bottleneck analysis across registries and PASS."
category: recruitment-rescue
guide-type: overview
study-types:
  - prospective-registry
  - pass-safety
  - pragmatic-hybrid
standards:
  - ich-e6-r3-annex-2
  - ich-m14
  - fda-rwe
  - ema-gvp-viii
  - alcoa-plus
systems:
  - ctms
  - edc
  - ehr
  - econsent
experimentalGuide: false
last-verified: "2026-12"
---

# RWE Enrollment Telemetry, Screen-Failure Diagnostics & Funnel Bottleneck Analysis

Real World Evidence (RWE) enrollment failures rarely stem from an absolute lack of patients; they fail silently inside broken clinic workflows, miscalibrated EHR computable phenotypes, or unmonitored consent drop-offs. Unlike randomized clinical trials with strict screening labs and placebo hesitation, prospective registries, PASS cohorts, and pragmatic hybrid studies should achieve high conversion once an eligible patient presents for Standard-of-Care (SoC) treatment. Instrumenting a quantitative 5-stage observational enrollment funnel transforms site management from vague "please enroll faster" reminders into surgical bottleneck diagnostics and timely site rescue.

## When to Use

- Designing weekly site enrollment telemetry and screening logs for prospective registries, PASS studies, or pragmatic hybrid cohorts.
- Diagnosing why overall study accrual trails forecast despite activating 100% of planned sites.
- Segmenting underperforming sites by exact funnel drop-off stage (pool identification vs. approach vs. consent vs. baseline completion) prior to launching rescue plans.
- Preparing data-driven recruitment variance explanations for Sponsor operational reviews and Quarterly Business Reviews (QBRs).

## Recommended Operating Model & Implementation

### The 5-Stage RWE Enrollment Funnel & Diagnostic Ratios

Track weekly counts—not just final enrolled subjects—using a lightweight, zero-PHI CTMS or EDC pre-screening log (see {{ GUIDE_REF('rwe-enrollment-funnel-forecasting') }}):

| Funnel Stage | Operational Definition | Healthy RWE Target Benchmark | Bottleneck Signal (Red Trigger) | Primary Root Cause Category |
| :--- | :--- | :--- | :--- | :--- |
| **1. EHR Eligible Pool** | Patients matching baseline phenotype on upcoming clinic schedule | >= 100% of feasibility commitment | Pool < 50% of feasibility estimate | Phenotype mismatch, clinic volume shift, seasonal coding gap |
| **2. Pre-Screened / Approached** | Eligible patients actually invited during SoC visit or digital outreach | **>= 70%** of EHR Eligible Pool | Approach Rate **< 40%** | Coordinator bandwidth, non-participating partner MDs, forgotten clinic flags |
| **3. Consented (or Waiver Logged)** | Patients completing eConsent/paper ICF (or confirmed eligible under waiver) | **>= 65%** of Approached Patients | Consent Rate **< 45%** | eConsent UX/Wi-Fi friction, confusing ICF length, patient privacy skepticism |
| **4. Baseline Data Complete** | Consented patients with verified eligibility & baseline eCRF/ePRO entered | **>= 90%** of Consented Patients | Completion **< 75%** | Missing SoC baseline labs, ePRO pairing failure, delayed abstraction |
| **5. Longitudinal Active** | Baseline-complete subjects remaining active through first SoC follow-up | **>= 85%** retention at Month 6/12 | Early drop-off **> 20%** | Visit window rigidity, ePRO fatigue, patient moved clinic |

### Screen-Failure Taxonomy & Bias Surveillance

In non-interventional studies, high or uneven screen-failure patterns signal more than lost timeline—under ICH M14 and FDA RWE guidance, **selective non-approach** introduces severe selection bias that can invalidate generalizability. Enforce standardized, mutually exclusive Screen-Failure / Non-Enrollment Reason Codes:

- `SF-01`: Protocol Inclusion/Exclusion Criteria Not Met (specify exact criterion)
- `SF-02`: Patient Declined Consent — Privacy / Data Sharing Concerns
- `SF-03`: Patient Declined Consent — Time / ePRO Burden / Disinterest
- `SF-04`: Competing Clinical Trial Enrollment
- `SF-05`: Operational Miss — Eligible Patient Visited Clinic But Was Not Approached
- `SF-06`: Technology Friction — eConsent / Device / Language Barrier

Audit `SF-05` (Operational Miss) aggressively: if a clinic sees 20 eligible patients per month and logs zero `SF-05` entries while enrolling only 2 patients, the site is failing to track missed opportunities.

### Weekly Funnel Telemetry via CLI

Run automated weekly funnel diagnostics across exported site screening logs to surface exact bottleneck types without manual pivot tables:

```bash
modern-rwe-guidance kri-report --input ./weekly-funnel-telemetry.csv --focus enrollment-funnel
modern-rwe-guidance scaffold rescue-triage --threshold-approach 0.40 --threshold-consent 0.45
```

## Anti-Patterns & Inspection Findings

- **Tracking Only Enrolled Counts (Blind Funnel):** Monitoring only `FPI` and `Total Enrolled` without visibility into Stage 1–2 (`EHR Pool -> Approached`), making it impossible to distinguish a true patient shortage from a coordinator scheduling breakdown.
- **Unrestricted Cherry-Picking (Selection Bias Risk):** Allowing sites to approach only "easy" or compliant patients while ignoring sicker or socioeconomically diverse eligible patients—undermining external validity for FDA/EMA PASS commitments.
- **Treating All Zero-Enrollers Identically:** Sending generic "recruitment flyers" to a site suffering from an EHR query bug (`Stage 1`), or offering extra coordinator stipends when the real issue is a broken eConsent link (`Stage 3`).
- **PHI Leakage in Pre-Screening Logs:** Allowing sites to transmit patient names, medical record numbers, or exact dates of birth on shared CRO pre-screening spreadsheets instead of anonymized local screening IDs.

## CRO Matrix & Multi-Site Escalation Considerations

### Internal CRO Matrix Responsibilities

Centralized RBQM / Data Analytics aggregates weekly site-level funnel ratios from CTMS and EDC pre-screening modules into red/amber/green diagnostic dashboards. SMAs and CRAs validate pre-screening log accuracy during routine monitoring calls and Day-14 launch checks ({{ GUIDE_REF('activation-to-fpi-launch-acceleration') }}), ensuring `SF-05` operational misses are honestly recorded. When systemic screen-failure patterns emerge across multiple sites (e.g., >35% excluded by one narrow laboratory criterion), the CTM escalates to the Sponsor Medical/Epidemiology Lead to assess protocol feasibility or amendment options.

### Site & Sponsor-Facing Responsibilities

SMAs partner constructively with site coordinators and PIs to translate funnel diagnostics into clinic-specific fixes—such as simplifying EHR pre-visit flags or engaging sub-investigator partners—without pressuring sites into biased recruitment. Toward the Sponsor, the CTM presents cohort-wide funnel conversion waterfalls monthly, linking site-level conversion deficits directly to targeted rescue interventions, backup site activation, or slot reallocation.

### Stage Handoffs & Escalation Paths

Enrollment telemetry serves as the quantitative gatekeeper across the site lifecycle: any activated site showing `0` pre-screened patients by Day 30 or `<50%` cumulative accrual against plan for 60 consecutive days triggers a formal handoff into the 30/60/90-day Site Rescue workflow ({{ GUIDE_REF('underperforming-site-rescue-plans') }}). If a site fails rescue milestones after 90 days, funnel telemetry provides the objective evidentiary packet for Probation, Slot Reallocation, or Early Closure ({{ GUIDE_REF('site-probation-reallocation-early-closure') }}).

### Concrete Deliverables & Essential Records

Funnel governance produces four core operational deliverables: (1) Zero-PHI Site Pre-Screening & Screen-Failure Log Template (retained locally at site with anonymized summary metrics transmitted to CTMS); (2) Weekly Portfolio Enrollment & Funnel Conversion Scorecard (`kri-report`); (3) Standardized Screen-Failure Taxonomy & Selection-Bias Monitoring Summary; and (4) Triggered Site Rescue Intake Packet documenting objective funnel bottlenecks.

## Verification & Audit-Readiness Checklist

- [ ] **5-Stage Funnel Instrumented:** Site-level counts captured for EHR Eligible Pool, Approached, Consented, Baseline Complete, and Active Follow-Up.
- [ ] **Standardized Reason Codes Active:** All non-enrolled eligible patients categorized cleanly (`SF-01` through `SF-06`) including operational misses (`SF-05`).
- [ ] **Zero-PHI Screening Hygiene:** Pre-screening spreadsheets shared with CRO/Sponsor contain strictly de-identified aggregate counts or coded screening IDs.
- [ ] **Selection Bias Monitored:** Disproportionate `SF-05` misses or demographic skew flagged to Epidemiology/Medical Lead for ICH M14 evaluation.
- [ ] **Automated Escalation Rules Configured:** Sites breaching Day-30 zero-FPI or 60-day `<50%` accrual triggers auto-route to Site Rescue triage.
- [ ] **Actionable Intervention Alignment:** Recommended site interventions match the exact failing funnel stage rather than generic email reminders.
