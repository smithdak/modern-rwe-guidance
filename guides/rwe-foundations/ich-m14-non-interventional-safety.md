---
name: ich-m14-non-interventional-safety
description: Implementing ICH M14 General Principles on Plan, Design, and Analysis of Pharmacoepidemiological Studies that Utilize Real-World Data for Safety Assessment (Step 4 Sept 2025; FDA/EMA March 2026).
category: rwe-foundations
guide-type: compliance
study-types:
  - pass-safety
  - retrospective-chart
  - prospective-registry
standards:
  - ich-m14
  - ema-gvp-viii
  - fda-rwe
  - ispe-gpp
  - cdisc-tmf-v1
systems:
  - ctms
  - etmf
  - edc
  - ehr
  - safety-db
experimentalGuide: false
last-verified: "2026-12"
---

# ICH M14 General Principles for Non-Interventional RWD Safety Studies

ICH M14 (*General Principles on Plan, Design, and Analysis of Pharmacoepidemiological Studies that Utilize Real-World Data for Safety Assessment*—which reached Step 4 in September 2025 and received FDA/EMA adoption in March 2026) establishes the first globally harmonized regulatory standard for planning, designing, executing, and reporting non-interventional safety studies using Real World Data. For RWE Clinical Operations, ICH M14 elevates data fitness-for-purpose (relevance and reliability), pre-specification of protocols and Statistical Analysis Plans (SAPs) before outcome inspection, transparent feasibility documentation, and bias-control traceability from academic best practice to auditable regulatory mandate.

## When to Use

- Whenever planning or operationalizing a global Post-Authorization Safety Study (PASS), FDA Post-Marketing Requirement/Commitment (PMR/PMC), or multi-region observational safety cohort relying on EHRs, claims, disease registries, or hybrid chart abstraction.
- During site feasibility and RWD source qualification to document whether candidate sites or health systems meet ICH M14 relevance and reliability criteria before locking the protocol.
- When coordinating protocol registration, SAP versioning, and data-curation provenance logs across Clinical Operations, Epidemiology, Biometrics, and Pharmacovigilance.
- Ahead of regulatory submissions or inspections where FDA, EMA, PMDA, or Health Canada reviewers scrutinize whether outcome analyses were pre-specified and free from data-dredging.

## Recommended Operating Model & Implementation

Operationalize ICH M14 across the site and study lifecycle by embedding four verifiable operational pillars alongside the Epidemiology/Biostatistics team:

| ICH M14 Pillar | Scientific / Regulatory Requirement | Clinical Operations & Site Execution Duty | Auditable Artifact / Essential Record |
| :--- | :--- | :--- | :--- |
| **1. Pre-Specification & Transparency** | Protocol and SAP locked prior to outcome analysis; public registration before data extraction/accrual | Gate SSU, IRB submissions, and database release on signed Protocol + SAP lock; register in HMA-EMA Catalogues / ClinicalTrials.gov | `RG-01.RT-01` Signed Protocol; `RG-01.RT-02` Registry Confirmation |
| **2. Data Relevance Assessment** | Confirm RWD source captures target exposure, outcomes, confounders, follow-up duration, and sample size | Capture objective EHR field completeness, coding standards (ICD-10, SNOMED, RxNorm), and longitudinal capture window during SFQ & PSV | Scored SFQ + PSV Data Availability Matrix |
| **3. Data Reliability (Accrual & Assurance)** | Demonstrate data accuracy, completeness, provenance, and transformation QA from point of care to analysis | Enforce standardized chart abstraction manuals, inter-rater agreement audits, ETL reconciliation, and ALCOA++ audit trails | `RG-07.RT-01` Abstraction Manual & Data Quality Report |
| **4. Bias & Misclassification Mitigation** | Control selection bias, immortal-time bias, and outcome misclassification via operational rigor | Audit consecutive patient screening logs, strict index-date anchoring (`CTQ-01`), and blinded endpoint adjudication packets | Screening/Index-Date Audit Log & Adjudication Dossier |

### Operational Execution Steps

1. **Separate Feasibility Queries from Outcome Testing:** During site identification, allow aggregate feasibility counts (e.g., total treated patients, EHR module availability, median follow-up months) to assess ICH M14 *relevance*, but strictly prohibit unblinded outcome-by-exposure cross-tabulations prior to formal protocol/SAP sign-off.
2. **Operationalize Chart Abstraction Reliability:** For studies using manual chart review to validate claims/EHR algorithms or capture uncoded safety events, require dual-abstractor training on synthetic test charts, establish >= 90% concordance before site activation, and run periodic targeted SDR on 10–20% of abstracted cases.
3. **Maintain an Unbroken Data Provenance Chain:** Track every transformation from raw EHR/site export to EDC/CDISC SDTM/OMOP CDM, logging missingness rates, date-imputation rules, and site-level query resolutions (`edc-query-management-aging-slas`).
4. **Synchronize Safety Reporting Rules:** Distinguish secondary-use non-interventional datasets (where aggregate safety evaluation applies without individual expedited ICSR reporting unless locally mandated) from primary data collection PASS (where 24-hour solicited/unsolicited ADR/SAE workflows apply) and document the rule explicitly in the Safety Management Plan (`pv-triage`).

For complementary operational procedures, consult {{ GUIDE_REF('ema-gvp-module-viii-encepp-catalogues') }}, {{ GUIDE_REF('fda-rwe-drugs-biologics-devices') }}, {{ GUIDE_REF('retrospective-chart-abstraction-workflows') }}, and {{ GUIDE_REF('pharmacovigilance-safety-rwe-pass') }}.

## Anti-Patterns & Inspection Findings

- **Post-Hoc Protocol Drift After Seeing Site Data:** Modifying inclusion/exclusion criteria or outcome definitions after preliminary site chart pulls have already revealed event rates invalidates ICH M14 pre-specification and triggers regulatory rejection.
- **Unverified "Black-Box" Site EHR Exports:** Accepting CSV extracts from hospital sites without documenting extraction query logic, EHR software version, missing-value handling, or provenance reconciliation violates ICH M14 data reliability principles.
- **Cherry-Picking Eligible Charts:** Allowing site coordinators to abstract "convenient" or recently seen patients instead of following a deterministic consecutive or random sampling frame introduces severe selection bias.
- **Disjointed Epidemiology–ClinOps Versioning:** Running site monitoring against Protocol v1.0 while Epidemiology executes SAP v2.0 creates irreconcilable audit discrepancies between eTMF records and final Clinical Study Report (CSR) tables.

## CRO Matrix & Multi-Site Escalation Considerations

ICH M14 requires an integrated matrix between Real-World Epidemiology (RWE Science), Clinical Operations, Data Engineering, and Regulatory Affairs. When SMAs or CRAs uncover during PSVs or early monitoring that a high-enrolling hospital system lacks key baseline confounder fields (e.g., missing outpatient pharmacy fills, unlinked external hospitalizations, or unrecorded smoking status), they must escalate immediately to the Lead Epidemiologist and Clinical Operations Lead within 3 business days. Rather than quietly accepting high "Unknown" rates, the matrix team must decide whether to drop the site, deploy supplemental primary chart abstraction, or link external claims/mortality registries under an amended DUA and SAP before data lock.

## Verification & Audit-Readiness Checklist

- [ ] Protocol and SAP were finalized, signed, and publicly registered (HMA-EMA Catalogues and/or ClinicalTrials.gov) prior to outcome data extraction or analysis.
- [ ] Feasibility records prove data *relevance* (exposure, outcomes, covariates, follow-up window) without leaking pre-lock outcome comparisons.
- [ ] Data *reliability* package documents EHR/claims extraction specs, abstraction manual calibration, inter-rater reliability metrics, and query/ETL audit trails.
- [ ] Site screening and index-date verification logs confirm unbiased patient selection (`CTQ-01`) across all participating clinics/hospitals.
- [ ] Safety reporting obligations (primary collection vs. secondary use) match ICH M14, EMA GVP Module VIII, and local regulatory rules and are filed in `RG-06.RT-01`.
