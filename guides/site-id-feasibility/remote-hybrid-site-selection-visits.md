---
name: remote-hybrid-site-selection-visits
description: Executing risk-proportionate remote and hybrid Pre-Study / Site Selection Visits (PSVs) focused on EHR data provenance, chart abstraction workflows, and SSU readiness.
category: site-id-feasibility
guide-type: checklist
study-types:
  - retrospective-chart
  - prospective-registry
  - pass-safety
  - pragmatic-hybrid
standards:
  - ich-e6-r3-annex-2-rwe-dct
  - ich-m14
  - fda-rwe
  - hipaa
  - gdpr
systems:
  - ctms
  - ehr
  - edc
  - etmf
experimentalGuide: false
last-verified: "2026-12"
---

# Remote & Hybrid Pre-Study / Site Selection Visits (PSVs) & EHR Abstraction Readiness

Under ICH E6(R3) Annex 2, physical Pre-Study / Site Selection Visits (PSVs) to inspect drug-dispensing rooms and crash carts are unnecessary for most RWE and non-interventional studies—and waste scarce monitoring budgets. Instead, CROs should execute **structured 45- to 60-minute remote video PSVs** (reserving hybrid or on-site PSVs strictly for complex pragmatic-hybrid DCTs or high-risk Tier B sites) that center on live screen-shared verification of EHR workflows, de-identified field availability, abstractor capacity, and start-up legal/IRB bottlenecks.

## When to Use

- After a site scores Tier A or Tier B on the objective SFQ and returns an executed Confidentiality Disclosure Agreement (CDA).
- When qualifying sites for EHR chart abstraction, registry eCRF entry, linked claims/EHR feeds, or hybrid eConsent/ePRO deployment.
- When determining whether a site qualifies for remote EHR-assisted Source Data Review (SDR) vs. requiring on-site monitoring visits ({{ GUIDE_REF('monitoring-oversight') }}).
- Before issuing formal Site Selection Confirmation Letters and triggering full Start-Up (SSU) package distribution.

## Recommended Operating Model & Implementation

Match PSV modality to study archetype and site risk tier, keeping evaluation strictly anchored to RWE Critical-to-Quality (`CTQ-01`–`CTQ-06`) factors:

| PSV Modality | Target Study / Site Profile | Duration & Attendees | Core Operational Focus |
| :--- | :--- | :--- | :--- |
| **Remote Video PSV (Default)** | Retrospective chart, prospective registry, and Tier A PASS sites | 45–60 min; SMA/CRA + PI (15 min) + Lead Coordinator/Abstractor + IT/EHR contact (10 min) | Live de-identified EHR schema walkthrough, index-date & outcome field check, sIRB/DUA path, staff FTE capacity |
| **Targeted Hybrid / On-Site PSV** | Pragmatic-hybrid DCTs with local labs/biobanks, paper-hybrid clinics, or Tier B sites with prior audit findings | 2–3 hrs; CRA + PI + Clinic Manager + Local Lab/Pharmacy (if pragmatic) | Physical sample/device workflow check, hybrid paper-to-EDC source verification, network connectivity & eConsent tablet setup |
| **Waived / Accelerated Desktop PSV** | Pre-qualified SMO/network sites already active on identical platform within past 12 months | 20 min desktop verification call + SFQ audit | Delta check on PI license, coordinator turnover, competing studies, and protocol-specific EHR endpoints |

### Live EHR & Abstraction Readiness Walkthrough (No-PHI Rule)

During a remote video PSV, **never ask the site to screen-share live identifiable patient charts (PHI)**. Instead, verify data availability using one of three compliant methods:
1. **EHR Sandbox / Training Environment Screen-Share:** Ask the coordinator or EHR analyst to open a synthetic test patient record in the clinic's EHR training environment to show where diagnoses, labs, infusion dates, or device UDIs are documented.
2. **Blank Structured Clinical Note Templates:** Review blank clinic intake templates, oncology flowsheet layouts, or discharge summary headers to confirm whether protocol variables are structured fields vs. buried scanned PDFs.
3. **Aggregate De-Identified Lookback Report:** Have the site display aggregate missingness percentages (e.g., "% of cohort with recorded smoking status or baseline eGFR") from their internal query tool.

Cross-reference privacy boundaries in {{ GUIDE_REF('zero-phi-ai-hygiene-redaction') }}, and tie PSV outputs directly into {{ GUIDE_REF('rwe-enrollment-funnel-forecasting') }} and {{ GUIDE_REF('site-startup-regulatory') }}.

## Anti-Patterns & Inspection Findings

- **Viewing Live Patient Charts During Unconsented PSV Screen-Shares:** Allowing a site coordinator to pull up a real patient's EHR screen over Zoom/Teams prior to IRB waiver or DUA execution constitutes an unauthorized HIPAA/GDPR PHI disclosure.
- **Checking the Wrong Facilities:** Spending 40 minutes inspecting temperature logs for ambient clinic rooms on a retrospective chart study while failing to ask whether historical specialist notes are stored in an inaccessible legacy EHR archive.
- **Skipping the 15-Minute PI Engagement Check:** Conducting the entire PSV solely with a site manager without confirming the Principal Investigator's actual commitment to protocol oversight, DoA sign-off, and 24-hour safety review leads to chronic post-activation PI absenteeism (`CTQ-03`).
- **Missing Remote Monitoring Feasibility Verification:** Assuming a hospital allows external CRO monitors remote read-only EHR access ("CareEverywhere" / Epic Link / Citrix VPN) only to discover post-SIV that hospital IT prohibits remote monitor accounts, forcing costly unbudgeted on-site travel.

## CRO Matrix & Multi-Site Escalation Considerations

SMAs and CRAs must complete and submit the PSV Report in CTMS within **3 business days** of the call, tagging any site-level IT, legal, or EHR completeness gap immediately. If a remote PSV uncovers that a site relies on scanned external PDFs for >30% of primary endpoints, lacks remote monitor EHR access on a study budgeted for 100% remote monitoring, or faces an unbudgeable local-IRB requirement exceeding the study's SSU window, the CRA/SMA must escalate to the Clinical Operations Lead and Feasibility Lead before sending a Selection Letter. Do not "select now and fix later"—unresolved PSV gaps routinely become chronic red-KRI sites post-FPI.

## Verification & Audit-Readiness Checklist

- [ ] Executed CDA is verified in eTMF/CTMS prior to disclosing protocol details or conducting the PSV.
- [ ] PSV agenda and live walkthrough strictly prohibit displaying identifiable patient PHI (using EHR sandbox/synthetic test patients or blank templates only).
- [ ] EHR availability of primary exposure/UDI, index date, outcome endpoints, and key confounders is verified and logged (`CTQ-01`, `CTQ-04`).
- [ ] Remote EHR access policy for CRO monitoring (read-only portal vs. over-the-shoulder screen share vs. on-site SDR) is confirmed with site IT/HIM.
- [ ] PI attendance, competing-study load, SSU contacts (IRB, Contracts, DUA legal), and final `Selected / Reserve / Declined` disposition are recorded in CTMS within 3 business days.
