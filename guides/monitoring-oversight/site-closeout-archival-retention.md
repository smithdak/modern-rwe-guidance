---
name: site-closeout-archival-retention
description: "End-to-end Site Close-Out Visit (COV) checklist covering database lock, PI e-signatures, PV reconciliation, financial settlement, CDISC TMF V1 archiving, and retention rules."
category: monitoring-oversight
guide-type: checklist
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
  - 21-cfr-part-11
  - hipaa
  - gdpr
systems:
  - ctms
  - etmf
  - edc
  - safety-db
experimentalGuide: false
last-verified: "2026-12"
---

# Site Close-Out Visits (COVs), Final Database Lock, Financial Reconciliation & Record Retention

Site close-out in Real World Evidence (RWE) studies is frequently rushed at program end, leaving orphaned EDC queries, unreconciled safety cases, unpaid site invoices, and incomplete Investigator Site Files (eISFs). Because PASS commitments, FDA RWE post-market studies, and multi-year registries undergo regulatory review years after enrollment ends, an incomplete Close-Out Visit (COV) threatens final Database Lock (DBL) and inspection readiness. A disciplined COV confirms 100% data/safety reconciliation, formal PI casebook sign-off, clean financial settlement, and compliant Essential Records archival under CDISC TMF Standard V1.

## When to Use

- Closing individual sites that have completed protocol follow-up, transitioned out of a multi-year cohort, or undergone Sponsor-directed early closure.
- Executing global program close-out across 15–100+ active sites ahead of final Database Lock and regulatory report submission (e.g., EMA PASS final study report or FDA RWE BLA/NDA/510(k) supplement).
- Reconciling eISF-to-Sponsor eTMF Essential Records and multi-jurisdiction archival retention timelines (US HIPAA/FDA vs. EU GDPR/EMA GVP Module VIII).

## Recommended Operating Model & Implementation

### Pre-COV Hard Readiness Gate (T-10 Business Days)

Never schedule a formal Close-Out Visit while data and safety remain open, or you will be forced into costly repeat close-out amendments. Confirm five mandatory prerequisites before issuing the COV Confirmation Letter:

1. **Data & Query Zeroing:** 100% of eCRF pages entered, all EDC automated and manual queries closed (`0 Open Queries`), and all Protocol Deviations classified and resolved/closed.
2. **Safety / PV Reconciliation Complete:** 100% reconciliation signed between EDC safety/AE/hospitalization tables and the Pharmacovigilance `safety-db` (see {{ GUIDE_REF('pharmacovigilance-safety-rwe-pass') }}).
3. **PI Final Casebook Sign-Off:** Principal Investigator has applied 21 CFR Part 11 / EU Annex 11 electronic signatures to 100% of completed participant eCRFs after final query closure.
4. **DoA & User Deactivation Ready:** Final staff end-dates logged on the DoA; plan confirmed to revoke site EDC write access upon DBL.
5. **Financial Ledger Reconciled:** Verified completed milestone/per-patient counts match CTMS payment ledger and passthrough receipts (see {{ GUIDE_REF('site-budget-invoicing-passthrough-control') }}).

### Risk-Proportionate COV Execution & Close-Out Matrix

| Close-Out Workstream | Remote COV Standard (Default for Low/Med Risk) | Targeted On-Site COV Triggers | Mandatory Evidence & Record |
| :--- | :--- | :--- | :--- |
| **Data & PI Sign-Off** | Live screen-share verification of `0 Open Queries`, final PI e-signature audit trail, and DBL readiness | Unresolved Critical queries; pending physical source remediation | EDC Site Sign-Off Summary + DBL Readiness Attestation |
| **eISF / eTMF Reconciliation** | 100% automated gap check of site eISF vs. Sponsor eTMF against CDISC TMF Standard V1 index | Paper-heavy legacy ISFs requiring physical scanning or archival boxing | Site-to-Sponsor TMF Reconciliation Checklist (0 missing Critical/CtQ records) |
| **IRB/IEC & Regulatory Closure** | Verify final IRB/IEC Study Closure Notification submitted and acknowledgment letter filed | Local IRB requiring in-person document audit or wet-ink closure sign-off | IRB/IEC Closure Submission + Approval/Acknowledgment Letter |
| **Financial & DUA Settlement** | Reconcile final patient-visit / chart counts, close-out fee, and DUA data destruction/retention certificate | Disputed invoices >$5,000 or unresolved CTA passthrough audit | Final Financial Reconciliation Statement signed by Site & CRO Finance |
| **Long-Term Retention Briefing** | Confirm PI/institution archival custodian, physical/electronic storage location, and retention duration | Institutional transition, PI retirement, or clinic acquisition | Signed Record Retention & Archival Custodian Form |

### Multi-Jurisdiction Retention & Privacy Hygiene Rules

Communicate exact statutory retention periods in writing during the COV—avoiding generic "keep for 2 years" statements that violate PASS or GDPR rules:

- **FDA Drug/Biologic/Device RWE:** Minimum 2 years post-marketing application approval/discontinuation (or longer per Sponsor policy, typically **15–25 years** for strategic registries/PASS).
- **EU EMA GVP Module VIII (PASS) & EU CTR:** Retain Essential Records and analytical datasets for **at least 5 years** after the final study report is submitted (or longer per national/Sponsor rules, commonly 15–25 years), balanced carefully against **GDPR Art. 5(1)(e)** storage limitation principles for personal data.
- **DUA / LDS / De-Identified Extract Closure:** Confirm whether site-level Data Use Agreements mandate certified destruction or permanent archival lock of intermediate linkage keys post-study.

Verify close-out eISF/eTMF readiness before finalizing the COV report via CLI:

```bash
modern-rwe-guidance compliance-scan ./site-031-closeout-eisf --rules tmf,alcoa,phi
```

## Anti-Patterns & Inspection Findings

- **Closing Sites Before Safety Reconciliation:** Issuing a Close-Out MVR while two hospitalization events in EDC remain unverified in the Pharmacovigilance safety database—a critical EMA GVP Module VIII inspection failure.
- **PI Signing eCRFs Prior to Final Query Resolution:** Allowing the PI to batch-sign eCRFs early, followed by Data Management reopening queries and editing data without re-obtaining PI re-signature.
- **Orphaned eISFs Upon PI Retirement/Departure:** Completing a COV without naming an institutional Archival Custodian when a community PI plans to retire within 12 months, leaving regulatory inspectors unable to locate source records.
- **Forgotten IRB/IEC Closure Filings:** Leaving a non-interventional study "open" on a local IRB roster for years post-DBL, incurring unnecessary annual continuing review fees and compliance exposure.
- **Indefinite Uncontrolled PHI Retention:** Failing to enforce DUA-mandated destruction of temporary screening logs or linkage keys upon close-out.

## CRO Matrix & Multi-Site Escalation Considerations

### Internal CRO Matrix Responsibilities

The SMA/CRA executes the COV and authors the Close-Out MVR/FUL; Data Management certifies zero open queries and schedules production write-access revocation; Pharmacovigilance signs off final site-level safety reconciliation; eTMF Specialists audit CDISC TMF Standard V1 completeness (see {{ GUIDE_REF('cdisc-tmf-standard-v1-essential-records') }}); and CRO Site Payments executes final milestone/passthrough reconciliation and holdback release.

### Site & Sponsor-Facing Responsibilities

The SMA/CRA guides the site PI and coordinator through final IRB/IEC closure notifications, secures PI e-signatures, obtains written Archival Custodian confirmation, and delivers a final close-out packet containing read-only archival eCRF media (where contracted). Toward the Sponsor, the CTM and Study Financial Lead certify site-by-site close-out completion prior to declaring formal Study End / Final Database Lock and releasing final site holdback funds.

### Stage Handoffs & Escalation Paths

Site close-out receives formal handoff either from scheduled end-of-follow-up in steady-state monitoring or from Sponsor-approved early termination ({{ GUIDE_REF('site-probation-reallocation-early-closure') }}). If a site fails to return final PI e-signatures, IRB closure letters, or missing eISF Essential Records within **15 business days** of COV, the SMA escalates to the CTM to place final close-out fee payment on contractual administrative hold until deliverables are satisfied.

### Concrete Deliverables & Essential Records

A compliant site close-out locks seven Essential Records under CDISC TMF Standard V1: (1) Pre-COV Readiness & Safety Reconciliation Sign-Off; (2) Finalized Close-Out Monitoring Visit Report (COV MVR) and Close-Out Follow-Up Letter (COV FUL); (3) Final PI eCRF Sign-Off & EDC User Deactivation Audit Proof; (4) IRB/IEC Study Closure Notification & Acknowledgment; (5) Complete Site-to-Sponsor eTMF Reconciliation Log; (6) Signed Record Retention & Archival Custodian Form (plus DUA key-destruction certificate if applicable); and (7) Final Financial Settlement / Holdback Release Statement.

## Verification & Audit-Readiness Checklist

- [ ] **Zero Open Data/Query Debt:** 100% of eCRF pages entered, `0` open queries, and all Protocol Deviations closed prior to COV.
- [ ] **Safety Reconciliation Certified:** 100% reconciliation between EDC and `safety-db` documented and signed.
- [ ] **PI Post-Query e-Signature Verified:** Final PI electronic signatures applied *after* last data/query modification under 21 CFR Part 11.
- [ ] **eISF/eTMF Gapless:** 100% of Critical and CtQ Essential Records reconciled and archived under CDISC TMF Standard V1.
- [ ] **IRB/IEC Closure Logged:** Formal ethics closure submission and approval acknowledgment filed in eTMF and eISF.
- [ ] **Retention & Financial Closure Complete:** Archival Custodian named with statutory retention end-date, DUA obligations satisfied, and final site payment reconciled.
