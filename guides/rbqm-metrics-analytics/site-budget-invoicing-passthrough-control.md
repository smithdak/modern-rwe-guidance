---
name: site-budget-invoicing-passthrough-control
description: Reconcile milestone and per-patient site payment triggers, EDC-verified visit deliverables, invoice aging SLAs, and pass-through expense controls across RWE clinical trial agreements.
category: rbqm-metrics-analytics
guide-type: compliance
study-types:
  - retrospective-chart
  - prospective-registry
  - pass-safety
  - pragmatic-hybrid
standards:
  - ich-e6-r3-annex-2
  - fda-rwe
  - cdisc-tmf-v1
  - alcoa-plus
systems:
  - ctms
  - edc
  - etmf
experimentalGuide: false
last-verified: "2026-12"
---

# Site Payment Trigger Reconciliation, Invoice Aging & Pass-Through Expense Controls

Financial friction is a silent driver of site disengagement in real-world evidence programs: community clinics and hospital research offices frequently deprioritize chart abstraction or registry data entry when startup payments stall or EDC-triggered visit reimbursements go unreconciled for 90+ days. Conversely, paying sites for unverified, query-ridden records or unapproved pass-through expenses erodes study budgets and triggers Fair Market Value (FMV) compliance findings. This compliance guide establishes end-to-end financial governance tying CTMS payment milestones strictly to EDC/eTMF-verified deliverables, enforcing invoice aging SLAs, and controlling institutional pass-throughs across multi-site RWE portfolios.

## When to Use

- Configuring CTMS payment schedules (e.g., Veeva Vault CTMS, Oracle Siebel CTMS, or Greenphire/Medidata Payments) immediately after CTA/CSA execution ({{ GUIDE_REF('site-contracts-cta-dua-fmv-budgets') }}).
- Auditing invoice aging backlogs, disputed screen-failure reimbursements, or duplicate pass-through submissions across 15 to 60+ active RWE sites.
- Reconciling milestone holdbacks prior to site close-out ({{ GUIDE_REF('site-closeout-archival-retention') }}) to ensure 100% query closure and eTMF Essential Records completion before releasing final retention fees.
- Investigating sudden accrual slowdowns where unpaid invoices—rather than patient availability—are causing coordinator disengagement.

## Recommended Operating Model & Implementation

### 1. RWE Payment Trigger & Verification Architecture

Every site payment line item must have an explicit **Verification Gate** in EDC, CTMS, or eTMF before an automated or manual payable is released:

| Payment Category | Typical RWE Milestone / Unit | Mandatory Verification Gate (Source of Truth) | Holdback / Quality Rule |
| :--- | :--- | :--- | :--- |
| **Start-Up / Activation Fee** | Non-refundable administrative & IT setup fee | Executed CTA + RGL issued (`modern-rwe-guidance rgl-check`) + SIV complete | `100%` payable upon RGL; zero payment prior to CTA signature |
| **Chart Abstraction / Per-Patient Visit** | Per completed chart, index visit, or annual follow-up | EDC form status `Complete` + zero critical eligibility/consent queries (`CTQ-01`/`CTQ-02`) | Optional `10%–15%` quality holdback or query-clean gate on high-risk sites |
| **Screen Failure / Ineligible Chart** | Capped screening fee (if contracted) | Logged in EDC/CTMS screening log with verifiable screening source | Capped per CTA ratio (e.g., max `2:1` screen-to-enroll) to deter padding |
| **IRB / Ethics Pass-Through** | Actual institutional IRB initial/continuing review fee | Official IRB invoice + IRB approval letter filed in eTMF `RG-02` | Paid at actual cost against receipt; zero undocumented flat markups |
| **Archival / Close-Out Fee** | Study close-out & long-term record retention fee | `100%` EDC queries closed + `100%` eISF reconciled + Close-Out MVR signed | Released strictly after final close-out reconciliation sign-off |

### 2. Invoice Aging SLAs & Payment Dispute Workflow

1. **Automated Monthly Cutoffs (Preferred over Manual Site Invoicing):** Where permitted by the CTA, generate automated site payment advice directly from verified EDC/CTMS events on the 5th business day of each month, eliminating site coordinator invoice assembly burden.
2. **Strict Aging SLAs:**
   - **Site Invoice / Auto-Advice Validation:** `<=5 business days` from receipt or cutoff.
   - **Query / Holdback Clarification to Site:** `<=3 business days` specifying exact missing EDC form or eTMF document.
   - **Accounts Payable Disbursement:** Within contracted net terms (typically `Net 30` or `Net 45` days from approved invoice).
   - **Aging Escalation Thresholds:** Amber alert at `>30 days` past due; Red escalation to Senior Site Manager & Finance Lead at `>45 days`.
3. **Pass-Through Expense Controls:** Require itemized receipts for all pass-throughs (e.g., local EHR IT extraction hours, certified translation, courier archival). Pre-approve any single pass-through exceeding contracted thresholds (commonly `$1,000`–`$2,500` USD equivalent) via written Change Authorization before expenditure.

### 3. Reconciling Financial Signals with Site Oversight

Combine financial aging with operational KRIs before escalating performance issues:

```bash
modern-rwe-guidance kri-report --input ./data/site-tracker.csv --profile prospective-registry --format md
modern-rwe-guidance rgl-check --manifest ./data/rgl-manifest.csv --profile retrospective-chart
```

Before placing an underperforming clinic on probation ({{ GUIDE_REF('site-probation-reallocation-early-closure') }}), the Senior Site Manager must verify that the CRO/Sponsor does not owe past-due start-up or per-patient invoices—unpaid fees are one of the most common root causes of preventable site stalls.

## Anti-Patterns & Inspection Findings

- **Anti-Pattern — Paying on "Entered" Rather Than "Clean/Verified" EDC Status:** Disbursing per-patient abstraction fees as soon as a coordinator saves an incomplete CRF with unresolved `CTQ-01` eligibility queries, eliminating site incentive to resolve queries.
- **Anti-Pattern — Paying Start-Up Fees Before RGL or CTA Execution:** Releasing activation retainers verbally or prior to fully executed CTA/DUA signatures violates FMV, Anti-Kickback / Sunshine Act transparency rules, and internal financial controls.
- **Anti-Pattern — Unreconciled Duplicate EHR IT Pass-Throughs:** Approving vague "EHR IT extraction" invoices without an executed Statement of Work, hourly log, and verified data delivery confirmation from Data Management.
- **Anti-Pattern — Releasing Close-Out Holdbacks Early:** Paying final close-out fees before eTMF `RG-04` DoA logs, PI sign-offs, and all `CTQ-03` safety reconciliations are finalized, leaving CROs without leverage during final archival.
- **Inspection / Audit Finding — FMV & Transparency Discrepancies:** Failing to match disbursed investigator payments to documented deliverables, creating Sunshine Act / EFPIA disclosure reporting mismatches or regulatory conflict-of-interest audit findings.

## CRO Matrix & Multi-Site Escalation Considerations

### Internal CRO Matrix Responsibilities

The **CRO Site Payments / Investigator Grants Specialist** runs monthly EDC-to-CTMS payment reconciliations, validates tax/banking master data (W-9/W-8BEN, IBAN), and tracks Accounts Payable aging. The **Senior Site Manager / COL** resolves operational payment holds—such as directing CRAs/SMAs to close blocking eTMF items or EDC queries holding up site disbursements—and reviews pass-through requests for clinical reasonableness. **Project Management (PM)** monitors overall investigator grant burn against sponsor pass-through budgets and forecasts milestone accruals, while **Contracts/Legal** executes budget amendments when protocol modifications alter visit complexity or EHR extraction scope.

### Site & Sponsor-Facing Responsibilities

Sites receive clear, itemized **Payment Remittance Statements** showing exactly which subject IDs/visits were paid, which were held pending specific query numbers, and exact expected disbursement dates—preventing repetitive coordinator inquiry emails. For **sponsors**, the PM and Finance Lead provide monthly Investigator Grant Accrual & Pass-Through Variance Reports, flagging ahead of time any high-enrolling sites exhausting contracted patient caps so CTA amendments can be executed before accrual must be paused.

### Stage Handoffs & Escalation Paths

| Financial Event / Blocker | From -> To | SLA | Escalation Path |
| :--- | :--- | :--- | :--- |
| **CTA Executed -> Budget Load** | Contracts -> Site Payments & CTMS Admin | `<=5 business days` | PM escalates to Contracts Lead if payment schedule missing at RGL |
| **EDC Data Lock -> Payment Trigger** | DM / EDC -> Site Payments Specialist | Monthly (BD 5) | COL clears CRA query/eTMF blockers within 5 business days |
| **Disputed Invoice / Pass-Through** | Site -> Site Payments -> COL & PM | `<=3 BD` ack; `<=10 BD` resolve | Escalate unresolved >$2,500 or >45-day disputes to Sponsor Finance & COL |
| **Close-Out Retention Release** | CRA / COL -> Site Payments | Within 10 BD of Final MVR | Requires signed Close-Out Checklist & 100% TMF reconciliation |

### Concrete Deliverables & Essential Records

Under **CDISC TMF Standard V1** and financial audit standards:
- **Executed CTA/CSA Payment Schedules & Approved Budget Amendments** (`RG-03 - Contracts, Budgets & Legal`), cross-linked to FMV benchmarks.
- **Monthly EDC-to-CTMS Payment Trigger Reconciliation Logs** documenting verified subject visits, holdbacks applied, and query-clearance timestamps.
- **Itemized Pass-Through Approval Memos & Receipt Archive** (`RG-03 - Contracts, Budgets & Legal`) supporting EHR extraction, translation, and IRB fees.
- **Site Close-Out Financial Reconciliation & Final Holdback Release Sign-Off** (`RG-03` / `RG-05`), archived prior to study close-out.

## Verification & Audit-Readiness Checklist

- [ ] **CTMS Schedule Matches Executed CTA:** 100% of active site payment rates, screen-fail caps, and pass-through limits in CTMS match signed CTA/budget exhibits.
- [ ] **Verification Gates Enforced:** Zero per-patient payments released on incomplete CRFs or unverified `CTQ-01`/`CTQ-02` eligibility/consent records.
- [ ] **Invoice Aging Within SLA:** Portfolio invoices aged `>30 days` tracked weekly, with zero sites past `>45 days` without documented holdback rationale communicated to the site.
- [ ] **Pass-Throughs Pre-Approved & Receipted:** All institutional IRB, translation, and EHR IT extraction pass-throughs backed by itemized receipts and written authorization.
- [ ] **Close-Out Holdback Protected:** Final archival/close-out payments strictly gated behind 100% query closure, PV reconciliation, and CDISC TMF V1 completion.
