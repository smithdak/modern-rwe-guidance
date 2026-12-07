---
name: activation-to-fpi-launch-acceleration
description: "Operational playbook for compressing the SIV-to-First-Patient-In (FPI) interval in RWE studies via Day-3 access checks, Day-14 launch huddles, and early screening friction removal."
category: site-initiation-training
guide-type: pattern
study-types:
  - prospective-registry
  - pass-safety
  - pragmatic-hybrid
standards:
  - ich-e6-r3-annex-2
  - fda-rwe
  - ema-gvp-viii
  - alcoa-plus
systems:
  - ctms
  - edc
  - ehr
  - econsent
  - epro
experimentalGuide: false
last-verified: "2026-12"
---

# SIV-to-First-Patient-In (FPI) Handoff, Day-14 Check-Ins & Early Friction Removal

In prospective RWE, registry, and PASS programs, one of the costliest operational leaks occurs immediately after Site Initiation Visit (SIV) completion: sites achieve formal activation, celebrate the milestone, and then sit idle for 45–90 days without enrolling a single patient. Unlike interventional trials with dedicated Phase III nurse coordinators, busy community clinics and academic registries quickly lose momentum if EHR pre-screening workflows, eConsent links, or clinic referral handoffs hit even minor friction during Week 1. Accelerating SIV-to-FPI requires a structured 30-day post-activation launch sprint led by the Site Management Associate (SMA) or CRA.

## When to Use

- Transitioning newly initiated sites from SIV completion and Regulatory Green Light (RGL) activation into active prospective patient screening and enrollment.
- Preventing "silent zero-enrollers" during the first 30 days post-activation across high-volume cohorts (15–60+ sites).
- Diagnosing why activated sites with strong feasibility estimates fail to convert initial clinic visits into consented, baseline-complete participants.
- Establishing standardized launch telemetry and escalation SLAs prior to triggering formal 30/60/90-day Site Rescue Plans.

## Recommended Operating Model & Implementation

### The 30-Day Launch Acceleration Cadence

Replace passive "call us if you have questions" post-SIV handoffs with four time-boxed, high-value operational checkpoints:

| Launch Milestone | Timing Post-Activation | Owner | Mandatory Verification Actions | Escalation Trigger |
| :--- | :--- | :--- | :--- | :--- |
| **Day-0 Activation Handoff** | Day 0 (<= 24h post-RGL/SIV) | SSU Lead -> SMA/CRA | Confirm green-light email sent to PI/SC; verify production EDC/eConsent/ePRO links active; deliver 1-page Quick-Start Pocket Guide | Missing system credentials > 24h |
| **Day-3 Access & Workflow Check** | Business Day 3 | SMA / CRA | 10-min confirmation that SC successfully logged into live EDC/eConsent, located EHR screening report, and scheduled upcoming clinic calendar review | Login failure or EHR query unrun by Day 5 |
| **Day-14 Structured Launch Check-In** | Day 14 (+/- 2 days) | SMA / CRA + SC (PI optional) | Review Pre-Screening Log (patients flagged vs. approached vs. declined); troubleshoot eConsent/workflow friction; audit first enrolled patient's baseline eCRF | **0 patients pre-screened by Day 14** |
| **Day-30 Early Conversion Audit** | Day 30 (+/- 3 days) | SMA / CRA + CTM | Compare actual FPI & Month-1 enrollment against site feasibility forecast; classify site as On-Track, Friction-Flagged, or Zero-Enroller | **0 FPI by Day 30** (triggers Rescue Plan intake) |

### Rapid First-Patient Concierge Protocol

The very first enrolled participant ("Patient #1") validates the entire end-to-end site pipeline. Treat Patient #1 as a live operational dry run:

1. **Pre-Visit Readiness Ping:** Ask the coordinator to notify the SMA/CRA 24–48 hours before an anticipated first eligible clinic visit so support is immediately available for eConsent or ePRO pairing questions.
2. **Real-Time Baseline Check (Within 48 Hours of FPI):** Review Patient #1's consent documentation, eligibility source notes (via secure remote portal or redacted verification), and Baseline eCRF completion within 48 hours of FPI. Catching a systemic misunderstanding on Patient #1 (e.g., wrong index date or missing baseline lab) prevents the error from replicating across the next 20 patients.
3. **Positive Reinforcement Loop:** Send a concise, supportive confirmation email acknowledging Patient #1 completion and noting zero/minimal queries, building coordinator confidence early.

### Diagnosing Early Launch Friction (Top 5 RWE Blockers)

During the Day-14 Check-In, diagnose operational bottlenecks using objective funnel telemetry (see {{ GUIDE_REF('rwe-enrollment-funnel-forecasting') }} and {{ GUIDE_REF('recruitment-rescue') }}):

- **Blocker 1 — Unbuilt EHR Screening Lists:** Clinic intended to rely on PI memory during busy 15-minute clinic slots instead of running a weekly EHR upcoming-appointment report. *Fix:* Deploy a 1-page EHR filter tip-sheet or weekly pre-visit flag workflow.
- **Blocker 2 — eConsent Tablet / Wi-Fi / Patient Link Friction:** Patients abandon remote eConsent emails or clinic iPads drop hospital guest Wi-Fi. *Fix:* Enable SMS eConsent fallback or IRB-approved paper backup consent protocol.
- **Blocker 3 — Sub-I / Partner Physician Unawareness:** Only the PI knows the study is open; clinic partners seeing 70% of eligible patients never refer them. *Fix:* Deliver a 5-minute lunch huddle slide and laminated clinic pocket card listing 3 core inclusion criteria.
- **Blocker 4 — Coordinator Bandwidth Bottleneck:** SC is split across 8 interventional trials and deprioritizes the lower-touch RWE study. *Fix:* Automate pre-screening lists and schedule a fixed 30-minute Friday batch-entry block.
- **Blocker 5 — Missing Baseline SoC Data:** Patients consent, but required baseline labs/PROs were not ordered as part of routine care. *Fix:* Clarify permissible SoC capture windows and baseline missing-data rules.

Track activation-to-FPI velocity across your site portfolio using the repository CLI:

```bash
modern-rwe-guidance kri-report ./ctms-launch-metrics.csv --format markdown
modern-rwe-guidance scaffold site-rescue-plan --study RWE-STUDY-2026-01 --site SITE-101 --output ./day14-rescue-draft.md
```

## Anti-Patterns & Inspection Findings

- **Celebrating Activation as Study Launch:** Treating the CTMS "Site Activated" timestamp as finish-line success while allowing 60+ days to pass before verifying whether the site has screened a single patient.
- **Sending Multi-Page Generic Checklists on Day 14:** Overwhelming busy coordinators with a 40-item compliance spreadsheet instead of a focused 15-minute screen-share tackling screening, consent, and Patient #1 readiness.
- **Silent Wait-and-See Management:** Waiting until Day 60 or Day 90 to escalate a zero-enrolling site, burning a full quarter of study accrual timeline before initiating rescue interventions (see {{ GUIDE_REF('underperforming-site-rescue-plans') }}).
- **Improper Screening Shortcuts:** Encouraging coordinators to pre-fill eCRFs or contact patients outside IRB-approved recruitment pathways to hit an arbitrary Sponsor FPI metric—a major privacy and ethics violation.

## CRO Matrix & Multi-Site Escalation Considerations

The SIV-to-FPI transition often breaks down at the organizational seam between the Site Start-Up (SSU) team and the ongoing Site Management/Monitoring team. Prevent "handoff drop" by mandating a formal **SSU-to-SMA Activation Handoff** inside CTMS at least 48 hours before RGL issuance, transferring the feasibility funnel assumptions, local EHR screening strategy, and key clinic contacts. The SMA/CRA owns the Day-3, Day-14, and Day-30 checkpoints; if a site has zero pre-screened patients at Day 14, the SMA notifies the CTM and Recruitment Lead; if zero FPI persists at Day 30 (for standard prospective cohorts), the CTM triggers formal Rescue Plan evaluation with the Sponsor (see {{ GUIDE_REF('site-initiation-training') }}).

## Verification & Audit-Readiness Checklist

- [ ] **Formal SSU-to-SMA Handoff Logged:** Feasibility target assumptions, EHR screening approach, and RGL effective date transferred cleanly in CTMS.
- [ ] **Day-3 Credentials Verified:** Every delegated site user confirmed live production access to EDC, eConsent, ePRO, and safety reporting tools within 3 business days.
- [ ] **Day-14 Check-In Documented:** Brief Launch Check-In note filed in CTMS/contact log confirming pre-screening volume, initial pipeline, and friction remediation actions.
- [ ] **Patient #1 Quality Audit Completed:** First enrolled participant's consent, eligibility source, and baseline eCRF verified within 48–72 hours of FPI.
- [ ] **Day-30 Benchmark Tracked:** Median SIV-to-FPI cycle time and Day-30 zero-enroller flags surfaced on the Sponsor/CRO portfolio dashboard.
- [ ] **Compliant Recruitment Pathway Confirmed:** All EHR pre-screening and outreach activities adhere strictly to IRB/IEC approval and HIPAA/GDPR authorizations.
