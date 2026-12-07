---
name: regulatory-green-light-activation-gating
description: Enforcing zero-exception Regulatory Green Light (RGL) package verification and CDISC TMF Standard V1 Essential Records gating prior to EDC access and site activation.
category: site-startup-regulatory
guide-type: checklist
study-types:
  - retrospective-chart
  - prospective-registry
  - pass-safety
  - pragmatic-hybrid
standards:
  - ich-e6-r3-annex-2-rwe-dct
  - cdisc-tmf-v1
  - alcoa-plus
  - hipaa
  - gdpr
systems:
  - etmf
  - ctms
  - edc
  - econsent
experimentalGuide: false
last-verified: "2026-12"
---

# Regulatory Green Light (RGL) Package Verification & Essential Records Activation Gating

The **Regulatory Green Light (RGL)** gate is the non-negotiable operational firewall preventing a clinical site from accessing EDC, enrolling patients, or abstracting medical records before all ethics, privacy, legal, qualification, and safety prerequisites are verified and filed as Essential Records (`CTQ-02`, `CTQ-05`). Under ICH E6(R3) and CDISC TMF Standard V1, releasing EDC credentials "on good faith" while waiting for a countersigned DUA or PI Delegation of Authority signature creates irreversible regulatory and privacy non-compliance.

## When to Use

- Immediately prior to scheduling or conducting a Site Initiation Visit (SIV) or releasing live production EDC/eConsent/abstraction credentials to any site.
- During weekly SSU readiness reviews using deterministic automated checks (`modern-rwe-guidance rgl-check`) across `templates/rgl-manifest.csv`.
- Whenever a major protocol amendment, PI change, or continuing-review expiry occurs post-activation (requiring re-verification of affected RGL Essential Records).

## Recommended Operating Model & Implementation

Map every RGL gate item strictly to **CDISC TMF Standard V1 Record Groups & Record Types** (`standards-data/cdisc-tmf-rwe-map.json`) and calibrate mandatory gates to the active study archetype:

| CDISC TMF V1 Code | Essential Record Type | Mandatory Profiles | Hard RGL Gate Verification Rule |
| :--- | :--- | :--- | :--- |
| **`RG-01.RT-01`** | Signed Protocol & Amendments | All 4 profiles | PI signature and date match current active protocol version |
| **`RG-01.RT-02`** | HMA-EMA Catalogue Registration | `pass-safety`, `prospective-registry` (EU/Global) | Published study ID / registration confirmation archived (not retired EU PAS Register) |
| **`RG-02.RT-01`** | IRB/IEC Approval, Exemption, or Waiver | All 4 profiles | Active approval/waiver letter covers current protocol version and is not expired |
| **`RG-02.RT-02`** | Approved ICF / eConsent Template | `prospective-registry`, `pass-safety`, `pragmatic-hybrid` | Stamped ICF version matches eConsent/paper site version |
| **`RG-02.RT-03`** | HIPAA Auth / Waiver / LDS DUA Basis | All 4 US / applicable profiles | Signed privacy authorization, IRB waiver, or LDS DUA basis verified |
| **`RG-03.RT-01`** | Fully Executed CTA / CSA | All 4 profiles | Dual-signed and dated by Institution and Sponsor/CRO |
| **`RG-03.RT-02`** | Executed DUA / DPA | All 4 profiles (where RWD/PHI transfers occur) | Dual-signed DUA/DPA aligned with EHR/linkage/cross-border flow |
| **`RG-04.RT-01`** | PI CV & Current Medical License | All 4 profiles | CV signed/dated <= 2 years; License active and not expired |
| **`RG-04.RT-02`** | GCP / RWE Study-Specific Training | All 4 profiles | Documented ICH E6(R3) proportionate training for PI & abstractors |
| **`RG-04.RT-03`** | Financial Disclosure Form (FDF) | `prospective-registry`, `pass-safety`, `pragmatic-hybrid` | Signed/dated by PI (and sub-Is if applicable) for FDA-regulated studies |
| **`RG-04.RT-04`** | Site Delegation of Authority (DoA) Log | All 4 profiles | PI signed/dated each delegate line *prior* to task performance |
| **`RG-06.RT-01`** | Site PV / Safety Escalation Procedure | `prospective-registry`, `pass-safety`, `pragmatic-hybrid` | 24h SAE/ADR/device deficiency pathway and contact matrix verified |
| **`RG-07.RT-01`** | EDC / Abstraction Manual & System Attestation | All 4 profiles | Abstraction codebook receipt and Part 11/Annex 11 access training logged |

### Automated RGL Verification Workflow

Run deterministic RGL manifest verification prior to every Site Activation sign-off so zero sites slip through with expired licenses or missing signatures:

```bash
modern-rwe-guidance rgl-check ./regulatory/rgl-manifest.csv --profile pass-safety
modern-rwe-guidance retrieve regulatory-green-light-activation-gating
```

Pair RGL sign-off immediately with {{ GUIDE_REF('site-initiation-training') }}, {{ GUIDE_REF('delegation-of-authority-pi-oversight') }}, and {{ GUIDE_REF('cdisc-tmf-standard-v1-essential-records') }}.

## Anti-Patterns & Inspection Findings

- **"Soft-Launch" EDC Access Before RGL Sign-Off:** Granting a coordinator production EDC login "just to practice" or enter baseline charts while the IRB waiver or DUA awaits final signature is a critical GCP and HIPAA/GDPR violation.
- **Undated or Backdated DoA Signatures:** Allowing a PI to sign the Delegation of Authority log *after* an abstractor has already pulled 10 charts violates ALCOA++ contemporaneous requirements (`RG-04.RT-04`).
- **Missing Expiry Tracking on Licenses & IRB Approvals:** Activating a site whose PI medical license expires 10 days post-SIV without automated expiry alerts leads to unauthorized practice/oversight findings mid-study.
- **Using Legacy DIA Artifact Numbering Alone Without CDISC TMF V1 Mapping:** Relying solely on legacy DIA TMF v3.x names without mapping to CDISC TMF Standard V1 Record Groups/Types creates audit misalignment across modern eTMF systems.

## CRO Matrix & Multi-Site Escalation Considerations

### Internal CRO Matrix Responsibilities
The SSU Lead compiles the RGL packet and runs initial completeness verification (`rgl-check`), routing it to the eTMF QC Specialist for independent document-level audit (verifying legible signatures, matching protocol versions, and valid expiration dates). Final RGL Sign-Off requires dual approval by the Regulatory Affairs Lead (confirming `RG-01`/`RG-02` clearance) and Clinical Operations Lead / Project Manager (confirming `RG-03`–`RG-07` readiness) before Data Management provisions production EDC/eConsent accounts.

### Site & Sponsor-Facing Responsibilities
The Site PI and Lead Coordinator must verify that every delegate listed on `RG-04.RT-04` (including EHR abstractors and sub-investigators) has completed `RG-04.RT-02` training and holds current credentials before submitting the final RGL packet. Sponsors must enforce a strict zero-override policy in their CTMS/EDC governance: Sponsor Medical or Commercial stakeholders must never pressure CRO Operations to bypass an unsigned DUA or pending IRB clearance to hit a quarterly FPI target.

### Stage Handoffs & Escalation Paths
SSU executes the RGL Gate and issues a formal **Regulatory Green Light Certificate** in CTMS/eTMF. Any discrepancy found during independent eTMF QC (such as an expired license, mismatched ICF version, or missing PI signature on `RG-01.RT-01`) places an automated **RGL Hold**, escalating to the SSU Specialist and Site PI within 24 hours for remediation. Only upon RGL issuance does the CRO matrix hand the site to the CRA/SMA for SIV completion (`RG-05.RT-01`) and EDC Go-Live.

### Concrete Deliverables & Essential Records
The completed gate produces: (1) QC-verified `rgl-manifest` status report showing 100% PASS across all applicable `RG-01` through `RG-07` CDISC TMF V1 Record Types, (2) signed and timestamped **RGL Activation Approval Form** filed in eTMF, (3) EDC/eConsent Production Provisioning Ticket anchored to the RGL Certificate ID, and (4) active CTMS expiration trackers for medical licenses, GCP certificates, and IRB continuing reviews.

## Verification & Audit-Readiness Checklist

- [ ] Every mandatory CDISC TMF Standard V1 Record Type (`RG-01`–`RG-07`) for the study profile is verified `PRESENT` and `QC-PASSED` in eTMF.
- [ ] `modern-rwe-guidance rgl-check` returns zero missing items, zero version mismatches, and zero expired credentials (`RG-02.RT-01`, `RG-04.RT-01`, `RG-04.RT-02`).
- [ ] Production EDC, eConsent, and EHR abstraction credentials are strictly gated until RGL Certificate issuance.
- [ ] PI signatures on Protocol (`RG-01.RT-01`) and DoA (`RG-04.RT-04`) are contemporaneously dated prior to any site study activity.
- [ ] Independent dual-reviewer sign-off (Regulatory/QC + Clinical Operations Lead) is archived in CTMS and eTMF.
