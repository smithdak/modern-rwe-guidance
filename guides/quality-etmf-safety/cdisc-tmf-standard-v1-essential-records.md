---
name: cdisc-tmf-standard-v1-essential-records
description: Practical guide to CDISC TMF Standard V1 Record Groups and Record Types for RWE Essential Records, including migration mapping from the legacy DIA TMF Reference Model.
category: quality-etmf-safety
guide-type: compliance
study-types:
  - retrospective-chart
  - prospective-registry
  - pass-safety
  - pragmatic-hybrid
standards:
  - cdisc-tmf-v1
  - ich-e6-r3-annex-2
  - ema-gvp-viii
  - alcoa-plus
systems:
  - etmf
  - ctms
experimentalGuide: false
last-verified: "2026-12"
---

# CDISC TMF Standard V1 (Record Groups & Record Types) & Migration from Legacy DIA TMF Reference Model

In 2025–2026, clinical trial and RWE documentation governance underwent a landmark modernization: ICH E6(R3) replaced legacy `Essential Documents` with risk-proportionate **Essential Records**, and CDISC formally superseded the legacy `DIA TMF Reference Model v3.x` with **CDISC TMF Standard V1**—a unified, machine-readable taxonomy organized into **Record Groups (`RG`)** and **Record Types (`RT`)**. For RWE site managers accustomed to DIA Zone/Section/Artifact numbering (e.g., `05.02.18`), understanding how CDISC TMF Standard V1 structures RWE-specific records—such as HMA-EMA Catalogue registrations, HIPAA waivers, DUAs, and abstraction manuals—prevents misfiling, broken RGL checks, and regulatory inspection findings.

## When to Use

Apply this reference when configuring eTMF/eISF structures, migrating active multi-year registries, or auditing RWE site files:

- **New Study eTMF Configuration:** When setting up the Study TMF Plan and Expected Document List (EDL) in Veeva Vault eTMF, Wingspan, or Trial Interactive for any RWE archetype.
- **Mid-Study Migration or Co-Existence:** When reconciling legacy `DIA TMF v3.x` study folders with updated 2026 Sponsor CDISC TMF V1 SOPs without breaking historical audit trails.
- **Regulatory Green Light (RGL) & Activation Reviews:** When verifying which CDISC Record Types are mandatory prior to site activation (`rgl-check`).
- **Pre-Inspection TMF Storyboarding:** When preparing cross-reference indices so FDA/EMA inspectors can locate Essential Records rapidly regardless of legacy numbering.

Pair this standard with {{ GUIDE_REF('etmf-eisf-inspection-readiness') }} for completeness/quality metrics, {{ GUIDE_REF('regulatory-green-light-activation-gating') }} for activation gating, and {{ GUIDE_REF('quality-etmf-safety') }} for overall QMS integration.

## Recommended Operating Model & Implementation

### 1. CDISC TMF Standard V1 to Legacy DIA TMF Mapping for RWE

Use the canonical mapping below (derived from `standards-data/cdisc-tmf-rwe-map.json`) to translate between **CDISC TMF Standard V1** (`RG-xx.RT-yy`) and retired `DIA TMF v3.x` IDs when configuring EDLs or guiding sites:

| CDISC Code | Record Group & Record Type (CDISC TMF V1) | Legacy DIA ID (Superseded) | RWE Study Applicability | RGL Gate? |
| :--- | :--- | :--- | :--- | :--- |
| **`RG-01.RT-01`** | 01 Study Governance & Protocol — Signed Protocol & Amendments | `02.01.01` | All 4 RWE profiles | Yes (PI signed) |
| **`RG-01.RT-02`** | 01 Study Governance & Protocol — HMA-EMA Catalogue Registration | `01.02.03` | PASS & EU Prospective Registries | Yes |
| **`RG-02.RT-01`** | 02 Ethics & Privacy — IRB/IEC Approval, Exemption, or Waiver | `04.01.02` | All 4 RWE profiles | Yes (tracks expiry) |
| **`RG-02.RT-02`** | 02 Ethics & Privacy — Approved ICF / eConsent Template | `04.01.03` | Prospective, PASS, Pragmatic | Yes (versioned) |
| **`RG-02.RT-03`** | 02 Ethics & Privacy — HIPAA Auth / Waiver / LDS DUA Basis | `04.04.01` | All US RWE profiles | Yes |
| **`RG-03.RT-01`** | 03 Contracts, Budgets & Legal — Executed CTA / CSA | `05.02.07` | All 4 RWE profiles | Yes (dual-signed) |
| **`RG-03.RT-02`** | 03 Contracts, Budgets & Legal — Executed DUA / DPA | `05.02.09` | All 4 RWE profiles (RWD/GDPR) | Yes |
| **`RG-04.RT-01`** | 04 Site Personnel — PI CV & Current Medical License | `05.02.04` | All 4 RWE profiles | Yes (tracks expiry) |
| **`RG-04.RT-02`** | 04 Site Personnel — GCP / RWE Study-Specific Training | `05.02.05` | All 4 RWE profiles | Yes (tracks expiry) |
| **`RG-04.RT-03`** | 04 Site Personnel — Financial Disclosure Form (FDF) | `05.02.02` | Prospective, PASS, Pragmatic | Yes (FDA studies) |
| **`RG-04.RT-04`** | 04 Site Personnel — Delegation of Authority (DoA) & Signature Log | `05.02.18` | All 4 RWE profiles | Yes |
| **`RG-05.RT-01`** | 05 Initiation & Monitoring — SIV Report / Remote Onboarding | `05.04.03` | All 4 RWE profiles | Pre-FPI |
| **`RG-06.RT-01`** | 06 Safety & PV — Site Safety Procedure & Reconciliation Log | `07.01.01` | Prospective, PASS, Pragmatic | Yes |
| **`RG-07.RT-01`** | 07 RWD & Systems — EDC / Chart Abstraction Manual & Access Attestation | `10.02.01` | All 4 RWE profiles | Yes |

### 2. Essential Records Proportionality Under ICH E6(R3)

ICH E6(R3) shifts focus from accumulating identical paper stacks at every site to ensuring **Essential Records** reliably reconstruct study conduct and data reliability:

1. **Profile-Specific Expected Document Lists (EDLs):** Configure CTMS/eTMF EDL rules by RWE profile so retrospective chart-review sites are *not* flagged red for missing `RG-02.RT-02` (ICF) or `RG-04.RT-03` (FDF) when an IRB waiver applies—eliminating false-negative completeness scores.
2. **Centralized vs. Site-Level Records:** Records such as `RG-01.RT-02` (HMA-EMA Catalogue confirmation, replacing the retired EU PAS Register) and vendor CSA validation summaries (`RG-07.RT-01`) sit at the **Study/Country Level** rather than duplicated 50 times inside site folders; maintain clear cross-references in the TMF Plan.
3. **Metadata & Auditability Over Folder Location:** CDISC TMF Standard V1 emphasizes structured metadata (Site ID, Protocol Version, Effective/Expiry Date, Signature Status) so records are retrievable by Record Type regardless of UI layout.

### 3. Operational Migration & Verification Workflow

For active legacy registries transitioning from `DIA TMF v3.x`:
- **Do Not Re-Upload or Break Original Timestamps:** Maintain an approved **TMF Taxonomy Bridge / Migration Map** in the Study TMF Plan mapping historical `05.02.xx` folders to `RG-04.RT-xx` Record Types; never re-scan or strip original upload dates just to rename folders.
- **Run Automated RGL & Compliance Validation:**

```bash
# Verify every site's mandatory CDISC TMF V1 RGL records before EDC activation
modern-rwe-guidance rgl-check --manifest ./regulatory/rgl-manifest.csv --profile retrospective-chart

# Scan TMF index exports and site trackers for superseded terminology or PHI leaks
modern-rwe-guidance compliance-scan --dir ./regulatory --profile pass-safety
```

## Anti-Patterns & Inspection Findings

- **Forcing Observational Sites to File Non-Applicable Interventional Records:** Marking retrospective chart sites "incomplete" for lacking investigational product (IP) accountability logs, pharmacy temperature logs, or central lab normal ranges when no IP or central lab exists—distorting `etmfCompleteness` KRIs.
- **Using Retired Registry Names in `RG-01.RT-02`:** Referencing the retired `EU PAS Register` or `ENCePP Resources Database` in new 2026 PASS governance filings instead of the **HMA-EMA Catalogues of real-world data sources and studies**.
- **Duplicate Uncontrolled Copies:** Uploading unsigned draft Word protocols alongside signed PDFs without marking the draft as superseded, confusing inspectors over which protocol version governed the site.
- **Missing Metadata on Expiry-Tracked Records:** Filing renewed medical licenses (`RG-04.RT-01`) or IRB continuing reviews (`RG-02.RT-01`) without updating the expiration metadata field, causing false-green or missed-expiry alerts.

## CRO Matrix & Multi-Site Escalation Considerations

- **CRO TMF Operations vs. Site Management Alignment:** Site Managers and TMF Specialists must agree during SSU on a single **TMF Filing Matrix** specifying exactly who uploads (`SMA`, `CRA`, `Site Coordinator`, or `Contracts`) and who performs QC (`TMF QC Analyst` vs. `Lead SMA`) for every Record Type.
- **Sponsor-Owned vs. CRO-Owned eTMFs:** When a Sponsor uses its own Veeva Vault eTMF while the CRO tracks SSU in a separate CTMS, automate or schedule weekly CSV/manifest reconciliation (`rgl-check` / EDL comparison) so site activation never outpaces verified Essential Record filing.
- **Escalating Persistent EDL Gaps:** If a sponsor's custom eTMF taxonomy conflicts with CDISC TMF Standard V1 for RWE records (e.g., lacking dedicated slots for DUAs or abstraction manuals), document the explicit mapping inside the TMF Plan during study setup rather than improvising ad-hoc "Miscellaneous" folders.

## Verification & Audit-Readiness Checklist

- [ ] **CDISC TMF V1 Plan Approved:** Study TMF Plan defines Record Groups/Types (`RG-01`–`RG-07`), RWE profile applicability, and any legacy `DIA TMF` bridge mapping.
- [ ] **Profile-Tailored EDLs Configured:** Non-applicable interventional artifacts are excluded from retrospective/observational site denominators.
- [ ] **HMA-EMA Catalogue Currency Verified:** PASS and EU observational studies hold `RG-01.RT-02` registration in the HMA-EMA Catalogues (not retired EU PAS Register).
- [ ] **Mandatory RGL Records Confirmed:** All `rglMandatory` Record Types pass `modern-rwe-guidance rgl-check` prior to site activation.
- [ ] **Zero Superseded Labels or PHI:** eTMF indices and site manifests pass `modern-rwe-guidance compliance-scan`.
