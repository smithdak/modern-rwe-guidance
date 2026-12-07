---
name: site-contracts-cta-dua-fmv-budgets
description: Structuring RWE Clinical Study Agreements (CSAs/CTAs), Data Use Agreements (DUAs/DPAs), Fair Market Value (FMV) budgets, and milestone payment schedules to prevent SSU stalls.
category: site-startup-regulatory
guide-type: pattern
study-types:
  - retrospective-chart
  - prospective-registry
  - pass-safety
  - pragmatic-hybrid
standards:
  - ich-e6-r3-annex-2-rwe-dct
  - hipaa
  - gdpr
  - cdisc-tmf-v1
systems:
  - ctms
  - etmf
  - edc
experimentalGuide: false
last-verified: "2026-12"
---

# Site Contracts (CTA/CSA), Data Use Agreements (DUAs), FMV Budgets & Milestone Payment Schedules

Over-engineered interventional Clinical Trial Agreements (CTAs) and uncalibrated per-patient budgets routinely stall RWE site start-up for months. Unlike Phase II/III drug trials with investigational product indemnification and complex radiology schedules, non-interventional RWE studies require lean **Clinical Study Agreements (CSAs)** or **Observational Research Agreements**, tightly integrated **Data Use Agreements (DUAs) / Data Processing Agreements (DPAs)**, and **Fair Market Value (FMV) payment schedules** tied strictly to verified data completeness rather than raw enrollment clicks.

## When to Use

- When drafting Master Site Agreement templates, DUAs/DPAs, and FMV site budget grids prior to launching SSU waves.
- When negotiating with community clinics, SMOs, academic hospitals, or IDNs over EHR data licensing, chart abstraction fees, or privacy liability clauses.
- When aligning site milestone payments with data quality gates (e.g., withholding full chart payment until EDC queries are resolved) to prevent unmonitored payment leakage (`site-budget-invoicing-passthrough-control`).

## Recommended Operating Model & Implementation

Right-size the legal instrument and FMV compensation architecture to the RWE archetype:

| Study Archetype | Primary Contract Instrument | Required Data / Privacy Schedule | FMV Budget & Payment Structure | Typical Negotiation Focus |
| :--- | :--- | :--- | :--- | :--- |
| **Retrospective Chart Review** | Lean **Observational CSA** + **DUA / DPA** | HIPAA LDS DUA / HIPAA Waiver Schedule or GDPR Art. 28 DPA | Flat start-up fee + per-completed & QC-passed chart fee (tiered by chart length/complexity) | Data ownership, EHR extract rights, audit access, zero IP injury indemnification needed |
| **Prospective Registry / PASS** | **Observational CTA / CSA** + Privacy Addendum | HIPAA Auth / GDPR Joint-Controller or Processor DPA | Start-up fee + per-enrolled baseline + per-completed longitudinal follow-up + PV/SAE admin fee | Standard-of-care medical injury exclusion, 24h PV reporting duty, multi-year retention milestones |
| **Pragmatic Hybrid / DCT** | **Hybrid CTA** + DCT Vendor/Data Addendum | Part 11/Annex 11 & ePRO/DHT data flow schedule | Start-up + screening/randomization + hybrid visit/ePRO oversight + closeout/archival | Clinical care vs. protocol-specific procedure billing (Medicare Coverage Analysis if applicable) |

### Key Legal & Budget Optimization Controls

1. **Strip Irrelevant Interventional Clauses from RWE CSAs:** Remove Investigational Medicinal Product (IMP) supply, drug accountability, subject injury indemnification for standard-of-care therapy, and clinical trial insurance mandates (where local law permits for non-interventional studies) so university legal counsel does not spend 6 weeks redlining clauses that do not apply.
2. **Integrate DUA / DPA Terms as an Explicit Contract Exhibit:** Never execute a clinical agreement that is silent on EHR extract ownership, re-identification prohibitions, sub-processor disclosures, and LDS/GDPR cross-border transfer mechanisms (`RG-03.RT-02`). Attach the DUA/DPA directly as Exhibit B to streamline dual-office sign-off.
3. **Anchor FMV Budgets to Measurable Time-and-Motion Benchmarks:** Base per-chart or per-visit fees on actual coordinator/abstractor minutes (e.g., 45 min baseline abstraction, 20 min follow-up, 15 min query resolution) benchmarked against regional FMV databases to maintain Anti-Kickback Statute (US) and EFPIA/transparency compliance.
4. **Gate Milestone Payouts on Verified Data Quality, Not Just Enrollment:** Structure payments at **50% upon completed eCRF entry** and **50% upon SDR/query-clean verification** (or hold a 15–20% closeout holdback until final query resolution and eISF reconciliation) to protect study quality.

See {{ GUIDE_REF('site-budget-invoicing-passthrough-control') }}, {{ GUIDE_REF('hipaa-authorization-waiver-lds-safeharbor') }}, {{ GUIDE_REF('gdpr-cross-border-clinical-privacy') }}, and {{ GUIDE_REF('regulatory-green-light-activation-gating') }}.

## Anti-Patterns & Inspection Findings

- **Paying High Per-Patient Fees Without FMV Justification:** Offering inflated "enrollment bonuses" or flat lump sums detached from documented coordinator/PI effort creates severe US Anti-Kickback Statute, Sunshine Act, and EU EFPIA transparency violations.
- **Executing a CTA Without a DUA for EHR/Claims Transfers:** Transferring Limited Data Sets (LDS) or hospital EHR extracts under a generic research agreement that lacks HIPAA 45 CFR 164.514(e) DUA clauses or GDPR Article 28/46 safeguards violates privacy law (`CTQ-02`).
- **Paying 100% Upfront Upon Screening/Baseline Entry:** Disbursing full registry payments before queries are answered or longitudinal follow-up visits occur leaves the CRO zero financial leverage when sites stop responding to EDC queries.
- **Allowing Uncapped Pass-Through Invoices:** Leaving EHR IT extraction fees, IRB fees, or archival fees "at actual cost without pre-approval cap" triggers budget overruns and sponsor QBR disputes.

## CRO Matrix & Multi-Site Escalation Considerations

### Internal CRO Matrix Responsibilities
The Site Contracts & Budgets Lead owns template localization, redline negotiation, FMV ceiling governance, and DUA alignment, working closely with the CRO Privacy Officer (DPA/DUA compliance), SSU Lead (critical-path synchronization), and Project Finance Analyst (CTMS payment milestone setup). Once executed, Contracts hands finalized payment schedules directly to Site Payments/Finance so invoicing rules match contract terms verbatim.

### Site & Sponsor-Facing Responsibilities
Sites must route both the CSA/CTA and DUA/DPA to Institutional Legal and IT/Privacy Security simultaneously on Day 1 and submit transparent institutional overhead/IT extraction rate cards upfront. The Sponsor Legal, Compliance, and Procurement teams must pre-approve FMV variance bands (e.g., +/- 15% authority for CRO negotiators) and standard DUA data-rights clauses prior to Wave 1 launch to prevent bottlenecking every minor site edit in Sponsor Legal queues.

### Stage Handoffs & Escalation Paths
SSU dispatches the pre-approved CSA/DUA/Budget template upon site selection. Any site request exceeding the pre-approved FMV ceiling by > 15%, demanding Sponsor ownership transfer of derived study datasets, or altering standard-of-care liability/indemnification escalates within 3 business days from the Contracts Specialist to the Contracts Manager and Sponsor Legal/Finance Approver. Unresolved legal impasses lasting > 21 days trigger a formal go/no-go review with the Project Director to drop the site and activate a Wave 2 reserve clinic.

### Concrete Deliverables & Essential Records
Every activated site requires `RG-03.RT-01` Fully Executed Clinical Study/Trial Agreement (dated signatures from both Institution/PI and Sponsor/CRO), `RG-03.RT-02` Executed Data Use Agreement (DUA) or GDPR Data Processing Agreement (DPA), Final Approved FMV Budget Exhibit & Sunshine/EFPIA payee banking profile, and CTMS Milestone Payment Configuration Verification before RGL clearance.

## Verification & Audit-Readiness Checklist

- [ ] Legal template matches study archetype (lean observational CSA vs. hybrid CTA), free of irrelevant Phase III drug-supply indemnification clauses.
- [ ] Executed DUA (`45 CFR 164.514(e)` for LDS) or GDPR DPA/SCCs (`RG-03.RT-02`) explicitly govern all EHR, registry, and claims data flows.
- [ ] Every line item in the site budget is backed by documented FMV time-and-motion rationale with pre-approved pass-through caps.
- [ ] Payment milestones tie disbursements to verified, query-clean eCRF/chart completion rather than unverified enrollment clicks.
- [ ] Fully executed, dual-signed, and dated copies of `RG-03.RT-01` and `RG-03.RT-02` are QC-approved in eTMF prior to RGL issuance (`rgl-check`).
