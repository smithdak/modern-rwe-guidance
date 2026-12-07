---
name: underperforming-site-rescue-plans
description: "Structured diagnostic and remediation playbook for zero-enrolling or lagging RWE sites using a 5-pillar root-cause interview and 30/60/90-day milestone Rescue Plans."
category: recruitment-rescue
guide-type: pattern
study-types:
  - prospective-registry
  - pass-safety
  - pragmatic-hybrid
standards:
  - ich-e6-r3-annex-2
  - fda-rwe
  - alcoa-plus
systems:
  - ctms
  - edc
  - ehr
  - econsent
experimentalGuide: false
last-verified: "2026-12"
---

# Diagnosing Zero-Enrollers & Executing 30/60/90-Day Site Rescue Plans

In large RWE portfolios, 20–30% of activated sites frequently generate zero or near-zero enrollment while still consuming monitoring hours, CTMS maintenance, and Sponsor patience. Simply emailing lagging sites weekly reminders ("checking in on enrollment!") accomplishes nothing and frustrates busy investigators. Rescuing an underperforming site requires a rapid, empathetic, data-backed diagnostic conversation followed by a formal, time-boxed **30/60/90-Day Site Rescue Plan (SRP)** with bi-weekly milestone gates and objective graduation or exit criteria.

## When to Use

- Intervening when an activated prospective site records **0 First-Patient-In (FPI) by Day 30–45 post-activation**, or achieves **<50% of projected enrollment over 60 consecutive days**.
- Transitioning sites flagged Red on weekly enrollment funnel telemetry (`kri-report`) out of passive monitoring into structured turnaround management.
- Preparing concrete turnaround commitments and evidence-based resource requests (e.g., EHR query refresh, coordinator surge support) for Sponsor governance calls.

## Recommended Operating Model & Implementation

### The 5-Pillar Root-Cause Diagnostic Interview (25-Minute Structured Call)

Before writing a single Rescue Plan action, the SMA/CRA and CTM (or Recruitment Specialist) hold a non-punitive 25-minute diagnostic call with the PI and Study Coordinator, probing five objective pillars:

1. **Pillar 1 — Patient Pool Reality:** Has the clinic's prescribing pattern, payer mix, or referral volume shifted since feasibility? Run a fresh 90-day EHR retrospective count of eligible ICD/medication codes to verify actual clinic volume.
2. **Pillar 2 — Screening & Workflow Integration:** Are eligible patients identified *before* their clinic appointment via automated EHR scheduling reports, or left to ad-hoc PI recall during 15-minute visits?
3. **Pillar 3 — Bandwidth & Coordinator Capacity:** Did the primary coordinator leave, take leave, or get pulled onto urgent Phase II/III trials?
4. **Pillar 4 — Technology & Consent Friction:** Are eConsent links, tablet Wi-Fi, language translations, or ePRO sign-ups causing patient drop-offs mid-visit?
5. **Pillar 5 — Physician Engagement & Competing Studies:** Are clinic partner Sub-Is unaware of the study, or is a newly opened interventional trial capturing the same patient pool?

### The 30 / 60 / 90-Day Site Rescue Plan (SRP) Milestone Architecture

Co-author a crisp 1-page Rescue Plan signed off by the SMA, CTM, and Site Lead/PI with unmistakable bi-weekly checkpoints:

| Rescue Phase | Target Window | Mandatory Operational Actions | Objective Pass Gate (Must Achieve to Advance) | Failure Outcome |
| :--- | :--- | :--- | :--- | :--- |
| **Phase 1: Stabilize & Unblock** | **Days 1–30** | Refresh EHR phenotype query; train all clinic partner MDs (10-min huddle); fix eConsent/EDC blockers; deploy weekly pre-visit flag list | **>= 10 patients pre-screened** (or 100% of verified clinic pool) AND **>= 1–2 FPI/enrolled** by Day 30 | Immediate Escalation to CTM + PI Governance Call; evaluate early Probation |
| **Phase 2: Validate Repeatability** | **Days 31–60** | Bi-weekly 15-min funnel check-ins; audit Patient #1–#3 baseline quality; deploy coordinator batch-entry block or SMO/surge support if needed | Achieve **>= 70% of revised monthly accrual target** across Days 31–60 with clean baseline completeness | Formal Notice of Site Probation / Slot Reallocation Review |
| **Phase 3: Sustain or Exit** | **Days 61–90** | Transition to standard Amber/Medium-Risk cadence if sustained; confirm zero systemic PDs or query backlog | Meet or exceed revised monthly run-rate for **2 consecutive months** -> **Graduate off SRP** | Mandatory Transition to Probation / Early Site Closure workflow |

### High-Impact RWE Rescue Levers (Matched to Root Cause)

- **For EHR Screening Failure:** Provide a vendor-neutral computable phenotype SQL/filter tip-sheet for clinic IT to generate an automated Monday-morning appointment list.
- **For Coordinator Overload:** Authorize targeted per-patient start-up/abstraction passthrough support or temporary decentralized nurse/abstractor surge staffing (under approved CTA/DoA).
- **For Multi-Partner Clinic Leakage:** Host a 10-minute virtual PI-to-Partner Lunch Briefing led by the Sponsor Medical Director or National Coordinating PI.
- **For Technology Drop-Off:** Enable IRB-approved remote SMS/email eConsent sent 48 hours *prior* to the clinic visit so patients review and sign from home rather than rushing in-clinic.

Generate structured Rescue Plan templates and track rescue cohort KPIs offline using the CLI:

```bash
modern-rwe-guidance scaffold rescue-plan --site 047 --horizon 30-60-90 --out ./srp-047.md
modern-rwe-guidance kri-report --input ./rescue-cohort-status.csv --focus rescue-milestones
```

## Anti-Patterns & Inspection Findings

- **"Nagging Without Diagnosis" (Anti-Pattern):** Sending four escalating reminder emails demanding enrollment numbers without ever uncovering that the site's EHR upgrade broke their screening report or their coordinator resigned 3 weeks earlier.
- **Unrealistic "Hockey-Stick" Promises:** Accepting a PI's verbal promise during a call (*"We'll enroll 15 patients next month!"*) without validating whether 15 eligible patients actually appear on next month's clinic schedule.
- **Perpetual Rescue Loops:** Extending a failed 90-day Rescue Plan for a third or fourth 90-day cycle while the study falls irreparably behind Sponsor regulatory deadlines.
- **Coercive Bonus Offers:** Proposing unethical per-patient enrollment bounties or finder's fees that violate IRB/ethics, Anti-Kickback, or Fair Market Value (FMV) rules (see {{ GUIDE_REF('site-contracts-cta-dua-fmv-budgets') }}).

## CRO Matrix & Multi-Site Escalation Considerations

### Internal CRO Matrix Responsibilities

The SMA/CRA initiates the Rescue Plan intake upon Day-30 zero-FPI or Day-60 lag triggers and conducts the 5-pillar diagnostic interview. The CTM reviews root-cause findings, approves budget-neutral or contracted surge interventions (e.g., IRB-approved patient outreach flyers or temporary abstractor support), and tracks bi-weekly SRP gates in CTMS. Data/EHR Analysts assist with phenotype query troubleshooting, while Recruitment/Feasibility Leads verify whether regional backup sites should be activated in parallel.

### Site & Sponsor-Facing Responsibilities

Toward the site, the CTM and SMA maintain a respectful, solution-oriented tone—positioning the Rescue Plan as joint operational support rather than punitive policing while securing explicit PI commitment to the 30-day pass gate. Toward the Sponsor, the CTM summarizes the active SRP roster during bi-weekly operational calls, presenting root-cause categories, expected recovery yield (patients/month), and realistic contingency dates for slot reallocation if rescue fails.

### Stage Handoffs & Escalation Paths

Site Rescue receives formal handoffs from SIV-to-FPI launch tracking ({{ GUIDE_REF('activation-to-fpi-launch-acceleration') }}) and weekly funnel telemetry ({{ GUIDE_REF('recruitment-rescue') }}). If a site clears Phase 3 milestones, it graduates to steady-state portfolio monitoring; if a site fails the Day-30 or Day-60 Rescue Plan gate without verified clinic pool recovery, the CTM initiates formal governance escalation into Site Probation, Slot Reallocation, or Early Closure ({{ GUIDE_REF('site-probation-reallocation-early-closure') }}).

### Concrete Deliverables & Essential Records

Every Rescue Plan cycle produces four structured records: (1) Completed 5-Pillar Root-Cause Diagnostic Summary & Refreshed 90-Day EHR Pool Count; (2) Mutually Acknowledged 30/60/90-Day Site Rescue Plan Document (zero-PHI, filed in CTMS/program governance); (3) Bi-Weekly SRP Milestone Tracking Log with Funnel Conversion Evidence; and (4) Formal SRP Graduation Memo or Escalation Recommendation for Probation/Closure.

## Verification & Audit-Readiness Checklist

- [ ] **Objective Trigger Met:** SRP initiated promptly upon Day-30 zero-FPI or Day-60 `<50%` accrual threshold (no silent drift beyond 60 days).
- [ ] **5-Pillar Diagnostic Completed:** Written root-cause analysis recorded with refreshed clinic EHR patient volume verification.
- [ ] **Co-Owned Milestone Plan Signed:** PI/SC and CTM agreed in writing to concrete Day-30, Day-60, and Day-90 numeric gates.
- [ ] **Bi-Weekly Check-Ins Logged:** Every 14-day progress review documented in CTMS contact logs with funnel counts (pre-screened, approached, consented).
- [ ] **FMV & IRB Compliance Preserved:** All rescue outreach materials or coordinator surge amendments adhere strictly to IRB approval and Fair Market Value rules.
- [ ] **Hard Exit Gate Enforced:** Sites failing Day-60/Day-90 pass gates escalate deterministically to Probation or Reallocation without endless extensions.
