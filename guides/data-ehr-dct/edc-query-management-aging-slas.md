---
name: edc-query-management-aging-slas
description: Operational playbook for EDC operations across Medidata Rave, Veeva Vault EDC, Castor, and REDCap, enforcing query aging SLAs, missing-page controls, and edit-check tuning.
category: data-ehr-dct
guide-type: pattern
study-types:
  - retrospective-chart
  - prospective-registry
  - pass-safety
  - pragmatic-hybrid
standards:
  - ich-e6-r3-annex-2
  - alcoa-plus
  - 21-cfr-part-11
  - csa
systems:
  - edc
  - ctms
  - etmf
experimentalGuide: false
last-verified: "2026-12"
---

# EDC Operations (Rave, Vault EDC, Castor), Query Aging SLAs, Missing Pages & Edit-Check Feedback

Electronic Data Capture (EDC) systems—whether enterprise clinical platforms like Medidata Rave and Veeva Vault EDC or registry-focused platforms like Castor and REDCap—serve as the operational heartbeat of RWE data quality. However, observational and pragmatic RWE protocols encounter real-world care variability that frequently triggers excessive false-positive edit checks, query fatigue at busy community clinics, and chronic missing-page backlogs. A disciplined Site Manager prevents query paralysis by enforcing crisp aging Service Level Agreements (SLAs), separating missing-data lag from true data errors, and feeding real-world clinical patterns back to Data Management to tune noisy edit checks.

## When to Use

Use this pattern throughout active study execution, interim analysis cutoffs, and pre-database-lock sweeps:

- **Weekly Portfolio Triage:** When reviewing EDC operational metrics (`kri-report`) across 15–60+ active RWE sites to spot emerging query backlogs before they cross Red QTL thresholds.
- **Post-Launch Edit-Check Tuning (First 60 Days):** When newly activated sites report repetitive system queries triggered by legitimate routine-care variations (e.g., off-schedule visits, telehealth labs, or supportive-care holds).
- **Interim Analysis (IA) & Publication Data Cuts:** During the 30-day sprint preceding an interim RWE regulatory or HTA submission milestone.
- **Underperforming Site Intervention:** When a site breaches query-aging or missing-page SLAs and requires structured remediation.

Integrate this playbook with {{ GUIDE_REF('data-ehr-dct') }} for source-data expectations, {{ GUIDE_REF('kri-qtl-centralized-monitoring') }} for KRI/QTL thresholds, and {{ GUIDE_REF('underperforming-site-rescue-plans') }} when query non-compliance triggers rescue gating.

## Recommended Operating Model & Implementation

### 1. RWE Query Aging & Missing-Page SLA Matrix

Anchor site expectations to clear, measurable turnaround SLAs differentiated by query criticality and study profile (aligned with `kri-default-thresholds.json`):

| Metric / Query Class | Target Site Resolution SLA | Amber KRI Trigger | Red KRI Trigger & Escalation |
| :--- | :--- | :--- | :--- |
| **Safety / SAE Reconciliation Queries** | `<= 24 hours` (1 business day) | Any open safety query `> 48 hours` | Immediate phone call + PV Lead & PI escalation at `72 hours` |
| **CtQ Eligibility / Primary Endpoint Queries** | `<= 5 business days` | `> 10` open CtQ queries or any `> 14 days` | Targeted remote SDR + formal FUL action item |
| **Standard System / Manual Queries** | `<= 10 business days` | `> 12` open queries (prospective) / `> 15` (retrospective) or `>= 2–3` aged `> 30 days` | `>= 6–8` queries aged `> 30 days` triggers SMA/CRA intervention call & Rescue Plan review |
| **Missing eCRF Pages (Overdue Expected Forms)** | `<= 14 calendar days` post-visit window | `> 5%` expected pages overdue `> 14 days` | `> 10%` overdue `> 30 days` triggers data-entry hold or pass-through payment hold |

### 2. Platform-Specific Operational Nuances

- **Medidata Rave & Veeva Vault EDC:** Leverage standardized automated discrepancy workflows, batch query exports, and role-gated PI e-signatures. Ensure sites understand *Query Closed* vs. *Answered (awaiting DM/Monitor review)* so coordinators do not mistakenly believe an answered query no longer requires follow-up.
- **Castor & REDCap (Academic / Pragmatic Registries):** Verify 21 CFR Part 11 / EU Annex 11 audit-trail configuration, Data Resolution Workflow activation, and e-signature locking rules prior to FPI—default academic REDCap configurations often lack mandatory query-reason logging unless explicitly enabled and validated under CSA.
- **Visitless / Event-Driven RWE Schedules:** In observational studies where patients follow standard-of-care schedules rather than fixed Day 28/56 visits, prevent phantom "missing page" alerts by configuring dynamic anchor windows or "No Clinical Encounter in Interval" attestation forms.

### 3. Closed-Loop Edit-Check Feedback & Query Hygiene

High query volume often reflects poorly calibrated EDC edit checks rather than sloppy site coordinators:

1. **Quantify "False-Positive Query Rate":** Track what percentage of auto-queries are closed by sites with *"Confirmed as entered / per routine clinical practice"* without data change. Any edit check with `>30%` non-change closure rate across `>= 3` sites must be flagged to Central Data Management for logic revision or downgrade from hard query to informational review listing.
2. **Enforce Meaningful Query Text (ALCOA++):** Train monitors and DM teams never to write leading queries (*"Should dose be 10 mg instead of 100 mg?"*). Queries must be neutral, specific, and verifiable (*"Entered dose 100 mg exceeds standard starting range; please verify against source administration record and update or confirm."*).
3. **Run Weekly CLI KRI Triage:** Monitor query volume and `>30 day` aging trends deterministically across sites:

```bash
# Generate site-level query aging and missing-page KRI flags from CTMS/EDC export
modern-rwe-guidance kri-report --input ./trackers/site-tracker.csv --profile pass-safety

# Scan query text exports for accidental PHI pasted into free-text query responses
modern-rwe-guidance compliance-scan --dir ./data-exports --profile prospective-registry
```

## Anti-Patterns & Inspection Findings

- **Coordinators Pasting Unredacted EHR Notes into Query Responses:** A site coordinator copies a raw clinical paragraph containing patient names, dates of birth, or MRNs into an EDC query comment box to "prove" an answer—creating a severe PHI leak inside the study database.
- **Rubber-Stamp PI Sign-Off Without Review:** Principal Investigators batch-signing 200 eCRF casebooks in 90 seconds at database lock while open queries or unverified safety discrepancies remain unresolved.
- **Unmonitored "Answered" Query Limbo:** DM and CRAs focusing only on *Open* queries while hundreds of *Answered* queries sit unreviewed for 60+ days, masking unresolved source discrepancies until final lock.
- **Leading or Coercive Queries:** Monitors instructing sites what value to enter in EDC rather than asking the site to verify against source records, violating ICH E6(R3) data-integrity principles.
- **Static Trial-Style Missing Page Penalties on Real-World Visits:** Penalizing community clinics for "missing" quarterly visits when the patient legitimately had no routine clinical appointment during that window.

## CRO Matrix & Multi-Site Escalation Considerations

- **SMA / CRA + Central DM Partnership:** Establish a biweekly **Data Cleaning Stand-Up** between Lead SMA, Lead CRA, and Central Data Manager. Bring the top 5 query-generating edit checks and the top 5 aging sites to every call with concrete owner/due dates.
- **Site Coordinator Efficiency:** Bundle non-urgent queries for low-bandwidth sites into prioritized weekly **Top-10 Clean-Up Lists** (CtQ and `>30-day` aged queries first) rather than bombarding clinics with 40 disorganized automated emails.
- **Sponsor Data-Cut Escalations:** At T-30 days before an interim analysis or DSMB/regulatory cut, institute a daily query burn-down tracker and invoke pre-agreed Sponsor/CRO escalation thresholds for any site refusing to resolve aged CtQ queries.

## Verification & Audit-Readiness Checklist

- [ ] **Edit-Check & UAT Validation:** EDC validation package (CSA risk-based testing, edit-check specification, audit-trail verification) is signed and filed in eTMF (`RG-07.RT-01`).
- [ ] **Site Training & Access Control:** Every EDC user completed role-specific training and matches active DoA delegation (`RG-04.RT-04`) with zero shared logins.
- [ ] **Query Aging Within QTL:** Portfolio `>30-day` aged queries and missing-page rates are within study QTL limits as verified via `kri-report`.
- [ ] **Zero-PHI in Free-Text Queries:** EDC comment exports and site query correspondence pass `modern-rwe-guidance compliance-scan` with zero PHI findings.
- [ ] **PI Attestation Integrity:** PI electronic signatures on completed casebooks occur strictly after all linked queries are closed and safety events reconciled.
