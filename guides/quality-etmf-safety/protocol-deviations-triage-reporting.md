---
name: protocol-deviations-triage-reporting
description: Risk-proportionate Protocol Deviation (PD) classification linked to ICH E6(R3) CtQ factors (Minor, Important, Critical) with triage workflows and regulatory/IRB reporting timers.
category: quality-etmf-safety
guide-type: pattern
study-types:
  - retrospective-chart
  - prospective-registry
  - pass-safety
  - pragmatic-hybrid
standards:
  - ich-e6-r3-annex-2
  - ich-m14
  - ema-gvp-viii
  - alcoa-plus
systems:
  - ctms
  - edc
  - etmf
  - safety-db
experimentalGuide: false
last-verified: "2026-12"
---

# Protocol Deviation (PD) Classification (CtQ-Linked Minor/Important/Critical) & Reporting Timers

Real-World Evidence protocols observe routine clinical practice, meaning patients frequently miss standard-of-care visit windows, switch therapies due to payer formularies, or complete labs at outside clinics. Treating every natural real-world variation as a `Major Protocol Deviation` floods IRB queues and obscures genuine threats to participant rights and scientific validity. Conversely, under-classifying systemic eligibility failures, consent errors, or missed 24-hour safety reports destroys regulatory credibility. Under ICH E6(R3) (Principles & Annex 2), Site Managers must classify Protocol Deviations strictly by their impact on **Critical-to-Quality (CtQ)** factors using a calibrated **Minor / Important / Critical** framework with enforceable reporting timers.

## When to Use

Apply this workflow whenever a deviation from the approved protocol, Chart Abstraction Manual, ICF/HIPAA pathway, or safety procedure is identified during chart review, EDC monitoring, or site communication:

- **Routine Care vs. True Protocol Deviation Screening:** Distinguishing expected observational flexibility (e.g., clinician-directed dose modification) from true non-compliance (e.g., enrolling an ineligible subject or bypassing consent).
- **Deviation Triage & Severity Grading:** Assigning `Minor`, `Important` (note: ICH E6(R3) favors `Important` over legacy `Major` in CSR/inspection reporting), or `Critical` classification linked to `standards-data/ich-e6r3-ctq-catalog.json`.
- **IRB/IEC & Sponsor Escalation:** Determining exact notification deadlines for serious breaches or unanticipated problems.
- **CAPA Triggering:** Deciding when a single Critical PD or repeating Minor/Important PDs require a formal Root Cause Analysis and SMART CAPA.

Coordinate deviation governance with {{ GUIDE_REF('root-cause-analysis-smart-capas') }} for CAPA execution, {{ GUIDE_REF('alcoa-monitoring-visit-reports') }} for MVR documentation, and {{ GUIDE_REF('pharmacovigilance-safety-rwe-pass') }} when safety reporting timers are impacted.

## Recommended Operating Model & Implementation

### 1. RWE Non-Deviation vs. CtQ-Linked PD Classification Matrix

First, confirm whether an observation is an **Expected Real-World Variation** (documented in clinical data, *not* a PD) vs. a **True Protocol Deviation**:

| Classification Tier | ICH E6(R3) CtQ Impact | Concrete RWE Examples | Triage & Notification Timer | Required Remediation |
| :--- | :--- | :--- | :--- | :--- |
| **Not a PD (Real-World Care)** | Zero protocol breach; expected observational care | Physician switches drug due to side effect; patient skips routine clinic visit in a visitless registry | Log in EDC clinical fields only; zero PD entry | None (verify clinical capture accuracy) |
| **Minor PD** | Low/isolated operational miss; no impact on safety, rights, or primary analysis | Single non-CtQ ePRO survey completed 2 days outside window; minor administrative filing delay `<= 5 days` | Log in CTMS PD tracker within `5 business days`; trend monthly | Document in next FUL; escalate only if systemic (`>= 3` occurrences) |
| **Important PD** | Affects subject rights, safety oversight, CtQ eligibility/index data, or data reliability | Enrolling ineligible subject (`CTQ-01`); outdated ICF version signed (`CTQ-02`); uncalibrated abstractor entry; `>24h` delay on non-fatal SAE (`CTQ-03`) | Triage to Lead SMA/Medical Monitor within `48 hours`; Sponsor notice `<= 5 business days`; IRB per local policy | Mandatory Root Cause Analysis + site-level SMART CAPA |
| **Critical PD / Serious Breach** | Severe compromise of patient safety, GCP/GVP integrity, privacy law, or trial validity | Unconsented prospective data capture (`CTQ-02`); unredacted PHI emailed/uploaded externally; suspected data fabrication (`ALCOA++`); unreported fatal/life-threatening SAE | Immediate escalation (`<= 24 hours`) to Project Director, QA, DPO/Privacy, & Sponsor; regulatory/IRB serious-breach clock (`<= 7 days` EU/UK) | Immediate enrollment/abstraction freeze + formal QA Audit + Executive CAPA |

*(Note: While legacy CTMS trackers sometimes still label the middle tier `Major`, align study PD charters and Clinical Study Report mappings explicitly with ICH E6(R3) **`Important`** terminology.)*

### 2. Five-Step PD Triage & Lifecycle Workflow

1. **Detection & Fact Gathering (Day 0):** Capture objective facts immediately—Site ID, Subject ID (never patient names), exact protocol section breached, date occurred, date discovered, and immediate patient safety impact.
2. **Pre-Screen for Hidden Safety or Privacy Triggers:** Before logging an ordinary PD, check whether the event involves an unreported AE/SAE (`pv-triage`) or exposed PHI (`compliance-scan`). Safety and privacy timers supersede routine PD review.
3. **CtQ Classification & Medical Monitor Review (<= 48h for Important/Critical):** Cross-reference the **Study Protocol Deviation Management Plan (PDMP)** so identical events are graded consistently across all 30–60+ sites.
4. **Site & IRB/IEC Notification:** Instruct the site PI/Coordinator on local IRB/IEC reporting rules (e.g., immediate prompt reporting for deviations affecting participant safety/welfare vs. annual continuing-review summary for Minor deviations). Verify proof of IRB acknowledgment is filed in eISF/eTMF (`RG-02.RT-01`).
5. **Trend & Systemic Escalation:** Monitor `majorPds` KRI counts weekly via `kri-report` (`>= 1` Amber; `>= 2–3` Red depending on study profile). Three Minor PDs of the same type at one site automatically escalate to an **Important Systemic PD** requiring CAPA.

```bash
# Monitor site-level Important/Major PD KRI triggers across the portfolio
modern-rwe-guidance kri-report --input ./trackers/site-tracker.csv --profile pass-safety

# Scaffold a standardized PD and CAPA record aligned with ALCOA++ and CtQ rules
modern-rwe-guidance scaffold --template pd-capa --out ./quality-logs/site-104-pd-007.md

# Screen PD descriptions for accidental PHI or unescalated safety terms before filing
modern-rwe-guidance compliance-scan --dir ./quality-logs --profile prospective-registry
```

## Anti-Patterns & Inspection Findings

- **Over-Logging Routine Care as Deviations:** Logging 400 "missed visit window" deviations in a non-interventional registry because the PDMP mistakenly copied Phase III interventional visit-window penalties—burying 4 genuine eligibility breaches in statistical noise.
- **Inconsistent Grading Across Monitors:** CRA #1 grades an outdated ICF signature as `Minor`, while CRA #2 at the neighboring site grades the exact same error as `Important/Critical`, exposing arbitrary QMS oversight during inspection.
- **Failing to Verify Local IRB Submission of Reportable PDs:** Site promises *"we will tell the IRB at annual renewal,"* but the local IRB charter actually required `5-day` prompt reporting for an eligibility or privacy breach.
- **Closing PDs Without Checking Biostatistical Impact:** Failing to flag eligibility or index-date PDs to Biostatistics ahead of database lock for per-protocol vs. full-analysis-set sensitivity evaluations.
- **Self-Certifying "No Impact" Without Medical/DM Input:** A site coordinator or junior SMA unilaterally marking an exposure-dosing abstraction error as "Minor / No Impact" without Medical Monitor review.

## CRO Matrix & Multi-Site Escalation Considerations

- **Centralized PD Review Committee:** For multi-site RWE studies (`>15 sites`), convene a biweekly 30-minute **PD Triage Call** (Lead SMA, Lead CRA, Medical Monitor, Biostatistician/DM) to adjudicate borderline Important PDs and ensure uniform grading across regional monitoring pods.
- **CRO-to-Sponsor Serious Breach Escalation:** Know the exact contractual definition of a **Serious Breach** in the UK/EU (typically `<= 7 calendar days` regulatory notification by Sponsor from awareness) and US FDA reporting obligations. Escalate potential Critical PDs within `24 hours`—never wait for internal consensus before alerting QA and Sponsor Safety/Regulatory leads.
- **Cross-Site Pattern Detection:** If multiple sites trigger the same Important PD (e.g., confusion over washout periods in chart abstraction), push an immediate protocol/CAM clarification memo across the entire network rather than issuing punitive site warnings.

## Verification & Audit-Readiness Checklist

- [ ] **Study-Specific PDMP Approved:** Protocol Deviation Management Plan defines real-world care exclusions vs. CtQ-linked Minor/Important/Critical criteria before FPI.
- [ ] **Consistent CtQ Grading & Timers Met:** 100% of logged PDs match PDMP grading criteria, with Important/Critical events escalated within `<= 48h` / `<= 24h` respectively.
- [ ] **IRB/IEC Notifications Tracked to Closure:** Reportable PDs include dated site IRB submission proof and IRB acknowledgment filed in eISF/eTMF.
- [ ] **KRI Thresholds Monitored:** Site `majorPds` counts remain within study QTL via `modern-rwe-guidance kri-report`, with repeated Minor trends escalated to CAPA.
- [ ] **Zero-PHI & Biostatistical Linkage:** PD narratives pass `compliance-scan` with zero patient identifiers and link cleanly to database-lock sensitivity listings.
