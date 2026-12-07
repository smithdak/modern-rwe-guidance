---
name: etmf-eisf-inspection-readiness
description: Operational checklist and reconciliation workflow for eTMF and site eISF completeness, timeliness, quality (CTQ) checks, and standardized naming conventions.
category: quality-etmf-safety
guide-type: checklist
study-types:
  - retrospective-chart
  - prospective-registry
  - pass-safety
  - pragmatic-hybrid
standards:
  - cdisc-tmf-v1
  - ich-e6-r3-annex-2
  - alcoa-plus
  - 21-cfr-part-11
systems:
  - etmf
  - ctms
experimentalGuide: false
last-verified: "2026-12"
---

# eTMF/eISF Completeness, Timeliness & Quality (CTQ) Reconciliation and Filing Conventions

An electronic Trial Master File (eTMF) that looks complete on paper often unravels during an FDA or EMA inspection when inspectors compare the central CRO eTMF against the site's electronic Investigator Site File (eISF) and find missing IRB amendments, unsigned Delegation of Authority (DoA) lines, expired medical licenses, or unredacted patient screening logs. Achieving genuine inspection readiness requires managing three distinct dimensions simultaneously—**Completeness**, **Timeliness**, and **Quality**—anchored on Critical-to-Quality (CtQ) Essential Records and disciplined reconciliation between central eTMF and site eISFs.

## When to Use

Execute this checklist and reconciliation workflow throughout the study lifecycle:

- **Pre-Activation (RGL Gate):** Prior to issuing Regulatory Green Light (`rgl-check`) to verify 100% of mandatory start-up Essential Records are complete and QC-passed.
- **Monthly Portfolio Quality Sweeps:** During routine centralized monitoring cycles (`kri-report`) to track `etmfCompleteness` thresholds (`>= 90%–95%` depending on study profile).
- **Protocol Amendment & Annual Renewal Waves:** Within 15 business days of IRB continuing review approvals or protocol/ICF version updates across active sites.
- **Pre-Closeout & Inspection Prep:** At T-90 days before database lock, site close-out, or regulatory audit.

Integrate this checklist with {{ GUIDE_REF('cdisc-tmf-standard-v1-essential-records') }} for CDISC TMF V1 taxonomy, {{ GUIDE_REF('delegation-of-authority-pi-oversight') }} for DoA accuracy, and {{ GUIDE_REF('site-closeout-archival-retention') }} for final archival.

## Recommended Operating Model & Implementation

### 1. The Three Dimensions of eTMF / eISF Health

| Dimension | Operational Metric | Target Benchmark (2026) | Root Cause if Breached |
| :--- | :--- | :--- | :--- |
| **Completeness** | `%` of expected CDISC TMF V1 Record Types filed vs. active milestone denominator | `>= 95%` (PASS) / `>= 92%` (Prospective/Hybrid) / `>= 90%` (Retrospective) | Missing SIV follow-up items, unfiled IRB amendments, or uncollected PI updates |
| **Timeliness** | Days from document finalization/signature to QC-passed eTMF filing | `<= 10 business days` (RGL & Safety records `<= 3 business days`) | Monitors batch-uploading MVRs/FULs at quarter-end instead of contemporaneously |
| **Quality (ALCOA++)** | `%` of uploaded files passing first-pass QC (legible, signed/dated, correct site/version, zero PHI) | `>= 97%` first-pass QC acceptance | Blurry scans, missing page 2 signatures, wrong site ID tags, or unmasked PHI |

### 2. Standardized Naming & Metadata Conventions

Consistent file naming enables instant human and automated retrieval even if eTMF UI views change during migration or inspection:

`<StudyID>_<SiteID>_<CDISC_Code>_<ShortDocTitle>_<YYYY-MM-DD>_<Status>.pdf`

- **Example:** `RWE2026_S104_RG02-RT01_IRB-Initial-Approval_2026-04-15_Final.pdf`
- **Metadata Hygiene Rules:**
  - Always tag **Document Date** as the signature/approval date (not the scan or upload date).
  - Explicitly link **Protocol Version** and **ICF Version** on `RG-01.RT-01`, `RG-02.RT-01`, and `RG-02.RT-02`.
  - Set **Expiration Dates** on `RG-02.RT-01` (IRB annual renewal), `RG-04.RT-01` (Medical License), and `RG-04.RT-02` (GCP certificate) to drive automated 60-day and 30-day renewal alerts.

### 3. Central eTMF to Site eISF Quarterly Reconciliation Protocol

Because sites maintain their own local eISFs (e.g., Florence eBinders, Veeva SiteVault, Complion, or locked institutional SharePoint) while CROs operate central eTMFs, divergence accumulates silently unless reconciled:

1. **Pull Side-by-Side EDL Exports:** Every quarter (and prior to any close-out or inspection), export the site's eTMF document index alongside the site eISF inventory.
2. **Focus on CtQ High-Risk Discrepancies First:** Reconcile Protocol/ICF approvals (`RG-01.RT-01`, `RG-02.RT-01/02`), DoA & Training logs (`RG-04.RT-04`, `RG-04.RT-02`), Monitoring FULs (`RG-05.RT-01`), and Safety Reports/Reconciliations (`RG-06.RT-01`).
3. **Preserve Zone Separation for Restricted Site Records:** Confirm the **Subject Identification Code List (SICL)**, signed original wet-ink/local ICFs containing patient names, and raw EHR printouts remain **strictly inside the site eISF** and are **absent** from the central CRO/Sponsor eTMF (replaced only by monitoring verification notes or blank approved templates).

```bash
# Check portfolio eTMF completeness KRI flags across all active sites
modern-rwe-guidance kri-report --input ./trackers/site-tracker.csv --profile pass-safety

# Verify RGL Essential Records and expiry status prior to site activation or renewal
modern-rwe-guidance rgl-check --manifest ./regulatory/rgl-manifest.csv --profile prospective-registry

# Scan eISF/eTMF correspondence logs for accidentally uploaded PHI or non-compliant terms
modern-rwe-guidance compliance-scan --dir ./regulatory --profile retrospective-chart
```

## Anti-Patterns & Inspection Findings

- **The "Batch-Dump Before Database Lock" Anti-Pattern:** Holding 6 months of signed DoA updates, FULs, and correspondence in personal email folders and uploading them days before lock—creating catastrophic **Timeliness** failures under ALCOA++ Contemporaneous standards.
- **Unredacted Signed ICFs or SICLs Uploaded to Central eTMF:** A well-meaning coordinator uploads a patient's signed consent PDF or enrollment log with full patient names into the Sponsor eTMF—triggering an immediate GDPR/HIPAA privacy breach and CAPA.
- **Incomplete Scan Uploads:** Uploading only the IRB approval signature page without the list of approved documents/versions, or uploading a PI CV missing the signature/date page.
- **Leaving "Placeholder" Drafts Active After Finalization:** Keeping unsigned `Draft` or `In Review` copies alongside `Final` files in the live TMF tree without marking drafts superseded.
- **Ignoring Sub-Investigator / Abstractor Credential Lapses:** Tracking only the PI's medical license expiry while forgetting delegated Sub-Investigators or clinical abstractors whose GCP or nursing licenses expired mid-study.

## CRO Matrix & Multi-Site Escalation Considerations

- **Defining the eTMF Filing SLA Across Pods:** In CRO matrix delivery, Regulatory SSU owns start-up documents through RGL; the assigned SMA/CRA owns monitoring correspondence, MVRs, FULs, and ongoing DoA/training updates post-activation; Central TMF QC verifies metadata within 5 business days of upload.
- **Handling Rejected TMF QC Queries:** Treat TMF QC rejections identically to EDC queries—resolve within `5 business days` rather than letting rejected documents sit in limbo for months.
- **Portfolio-Wide Escalation:** When a site's `etmfCompleteness` drops into Amber (`<90%–95%` depending on profile) or Red (`<80%–88%`), flag the site on the weekly KRI triage call (`kri-report`), halt optional site expansion, and require a targeted document-recovery sprint with the Site Coordinator before the next monitoring visit.

## Verification & Audit-Readiness Checklist

- [ ] **Completeness Within QTL:** Central eTMF completeness meets or exceeds study QTL (`>= 95%` PASS, `>= 92%` Prospective/Hybrid, `>= 90%` Retrospective) via `kri-report`.
- [ ] **Timeliness & QC Health:** Ongoing Essential Records are filed within `10 business days` (`<= 3 days` for RGL/safety) with zero unresolved TMF QC rejections `> 10 days`.
- [ ] **eTMF-to-eISF Reconciliation Signed:** Quarterly reconciliation confirms 100% alignment on protocols, ICFs, IRB approvals, DoA updates, and safety letters between central eTMF and site eISF.
- [ ] **Expiry & Credential Currency:** Zero expired IRB approvals (`RG-02.RT-01`), PI/Sub-I medical licenses (`RG-04.RT-01`), or GCP/RWE training records (`RG-04.RT-02`).
- [ ] **Strict PHI Boundary Confirmed:** Zero signed patient-named ICFs, SICLs, or unredacted clinical source packets present in central eTMF; verified via `compliance-scan`.
