---
name: retrospective-chart-abstraction-workflows
description: Operational workflows for retrospective chart abstraction manuals, risk-based targeted SDR/SDV, dual-abstractor inter-rater reliability (IRR), and ALCOA++ auditability.
category: data-ehr-dct
guide-type: pattern
study-types:
  - retrospective-chart
  - pass-safety
standards:
  - ich-e6-r3-annex-2
  - ich-m14
  - fda-rwe
  - alcoa-plus
  - hipaa
systems:
  - edc
  - ehr
  - etmf
  - ctms
experimentalGuide: false
last-verified: "2026-12"
---

# Retrospective Chart Abstraction Workflows, Targeted SDR/SDV & Inter-Rater Reliability

Retrospective chart review studies transform unstructured and semi-structured clinical histories into regulatory-grade evidence without prospective patient visits. Because data were originally recorded for clinical care rather than research, variability in how site abstractors interpret clinical notes, missing lab dates, or treatment switches represents the single largest threat to internal validity. Under ICH E6(R3) Annex 2 and ICH M14, Site Managers must replace ad-hoc chart reading with calibrated abstraction manuals, targeted Source Data Review (SDR), and quantified Inter-Rater Reliability (IRR) governance.

## When to Use

Deploy this workflow whenever a site extracts clinical data manually from EHRs, paper charts, or scanned archives into an eCRF or structured abstraction tool:

- **Study Start-Up & Manual Authoring:** While finalizing the Chart Abstraction Manual (CAM) / eCRF Completion Guidelines prior to site initiation.
- **Abstractor Onboarding & Calibration:** Before granting production EDC entry rights to new site study coordinators, research nurses, or centralized vendor abstractors.
- **Ongoing Quality Oversight:** During routine remote or on-site monitoring cycles to measure abstractor drift, resolve ambiguous clinical conventions, and execute targeted SDR/SDV.
- **Regulatory Submission Readiness:** When compiling audit-ready evidence of data reliability and reproducibility for FDA/EMA RWE inspections.

Coordinate abstraction launch with {{ GUIDE_REF('data-ehr-dct') }} for overall provenance mapping, {{ GUIDE_REF('edc-query-management-aging-slas') }} for query remediation, and {{ GUIDE_REF('hipaa-authorization-waiver-lds-safeharbor') }} for US IRB HIPAA waiver alignment.

## Recommended Operating Model & Implementation

### 1. The Chart Abstraction Manual (CAM) & Codebook Architecture

A defensible Chart Abstraction Manual eliminates clinical guesswork by pairing every eCRF field with deterministic hierarchy rules:

- **Source Precedence Hierarchy:** Define the exact order of authority when EHR modules conflict (e.g., *1. Pathology report > 2. Oncology consult note > 3. Discharge summary > 4. Problem list ICD code*).
- **Explicit Handling of "Unknown" vs. "Absent":** Distinguish clinically confirmed negative findings (*"no history of bleeding"*) from unrecorded concepts (*not mentioned in chart*), preventing systematic misclassification of missingness as absence of comorbidity or adverse events.
- **Partial Date & Imputation Conventions:** Standardize how abstractors enter month/year-only historical dates in EDC rather than inventing day `01` on paper worksheets—raw source values must remain preserved per ALCOA++.
- **Clinical Equivalence & Synonym Tables:** Provide site-facing lookup tables for drug brand/generic/biosimilar names, lab unit conversions, and staging criteria (e.g., ECOG, NYHA, TNM).

### 2. Abstractor Qualification & Inter-Rater Reliability (IRR) Calibration

Every abstractor—whether site-based or CRO-deployed—must complete calibration before entering live subject data:

| Calibration Stage | Operational Execution | Passing Threshold | Remediation Action if Failed |
| :--- | :--- | :--- | :--- |
| **1. Training & Attestation** | Review CAM + complete 3–5 standardized synthetic training charts in UAT EDC | 100% completion + signed attestation (`RG-07.RT-01`) | Targeted 1-on-1 coaching by SMA/CRA on missed rules |
| **2. First-5-Chart Dual Review** | First 5 live charts per site abstracted independently by two abstractors (or 100% reviewed by CRA/Lead Abstractor) | Cohen's kappa `>= 0.80` on CTQ fields; `>= 95%` overall concordance | Freeze solo abstraction; retrain on discordant rules; re-test 3 charts |
| **3. Ongoing Monthly IRR Sample** | Random 5%–10% dual-abstraction sample across active sites (weighted toward new hires and high-enrolling sites) | Kappa `>= 0.80` on eligibility, index date, exposure, and primary endpoint | Open targeted CAPA; trigger 100% targeted SDR on affected site cohort |

### 3. Targeted SDR/SDV Strategy (Replacing Blanket 100% SDV)

Instead of legacy `100% SDV` on every demographic field, focus monitoring effort on **Critical-to-Quality (CtQ)** variables that drive selection bias or endpoint error:

- **Tier 1 (100% Targeted SDR/SDV on Sampled Subjects):** Eligibility criteria, index date/time-zero ascertainment, primary exposure start/stop/dose, and primary outcome/safety events.
- **Tier 2 (20%–30% Risk-Based SDR):** Key confounders (baseline labs, Charlson comorbidities, prior lines of therapy) and hospitalization dates.
- **Tier 3 (Centralized Range/Logic Checks Only):** Administrative dates, routine vitals, and secondary descriptive fields monitored via automated EDC edit checks and `kri-report` outlier detection.

During remote SDR via screen-share or secure EHR read-only portal, verify that monitors never save local screenshots containing unredacted PHI; run `modern-rwe-guidance compliance-scan` on all monitoring notes before filing.

```bash
# Run compliance and PHI check on draft monitoring notes and abstraction QA logs
modern-rwe-guidance compliance-scan --dir ./monitoring --profile retrospective-chart
```

## Anti-Patterns & Inspection Findings

- **Silent Rule Changes via Email:** Sending ad-hoc clarification emails (*"For Site 104, count outpatient infusion orders as day 1"*) without issuing a formal versioned CAM addendum and logging re-training across all sites creates cross-site measurement bias.
- **Abstracting from Unverified Sticky Notes or Shadow Spreadsheets:** Site coordinators copying EHR values into unencrypted local spreadsheets prior to EDC batch entry violates ALCOA++ (Contemporaneous, Original, Complete) and creates an unmonitored PHI exposure vector.
- **Conflating Missing Documentation with Negative Status:** Recording "No" for smoking history or cardiovascular disease when the EHR contains zero mention, distorting baseline confounder adjustment.
- **Unmonitored Abstractor Turnover:** A trained lead coordinator leaves mid-study and a junior backup abstracts 40 charts without DoA delegation, CAM calibration, or IRR check—a classic FDA/EMA critical inspection finding.
- **Unsecured Screen-Share Captures:** Saving raw EHR PDFs or screenshots onto CRO laptops during remote SDR without HIPAA/GDPR authorization and DUA coverage.

## CRO Matrix & Multi-Site Escalation Considerations

In large retrospective networks (20–80+ community and academic sites), abstraction bottlenecks and interpretive drift require disciplined matrix coordination:

- **Central Data Management & Medical Writing:** Maintain a living **CAM Clarification Log** reviewed biweekly with the Lead Epidemiologist/Biostatistician. When more than two sites ask the same clinical question, publish a numbered CAM FAQ/Addendum within 5 business days.
- **SMA / CRA Oversight:** Track abstractor-level query rates and IRR concordance in CTMS/EDC dashboards. If a single abstractor generates >2x the portfolio average of eligibility or endpoint queries, pause their solo entry and schedule immediate re-calibration.
- **Centralized vs. Site-Based Abstractors:** Where sites lack bandwidth and deploy CRO-contracted remote abstractors, verify hospital IT provisioning, executed BAA/DUA/DPA coverage, and PI sign-off on every abstracted subject's critical safety/endpoint determinations before database lock.

## Verification & Audit-Readiness Checklist

- [ ] **Versioned Chart Abstraction Manual:** Current CAM and source-precedence hierarchy are approved, versioned, and filed in eTMF (`RG-07.RT-01`) with site receipt confirmation.
- [ ] **Qualified & Delegated Abstractors:** Every active EDC user appears on the PI-signed DoA log (`RG-04.RT-04`), holds current GCP/RWE training (`RG-04.RT-02`), and passed initial calibration prior to live data entry.
- [ ] **Documented IRR Evidence:** Initial First-5-Chart and ongoing monthly IRR concordance reports (including kappa scores and discrepancy resolution logs) are archived and inspection-ready.
- [ ] **Targeted SDR Execution:** Monitoring Visit Reports (MVRs) document exact subject IDs and CtQ fields reviewed during targeted SDR, with zero unapproved local shadow files.
- [ ] **Zero-PHI & Privacy Alignment:** IRB waiver/exemption (`RG-02.RT-01`) and HIPAA/GDPR pathway (`RG-02.RT-03`) cover all retrospective chart access, verified via `modern-rwe-guidance rgl-check`.
