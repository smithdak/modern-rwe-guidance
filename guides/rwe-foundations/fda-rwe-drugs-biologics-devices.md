---
name: fda-rwe-drugs-biologics-devices
description: Operationalizing FDA RWE frameworks for drugs, biologics, and medical devices, including EHR/claims, registries, CDISC standards, and the updated 2025/2026 Medical Device RWE Final Guidance.
category: rwe-foundations
guide-type: compliance
study-types:
  - retrospective-chart
  - prospective-registry
  - pass-safety
  - pragmatic-hybrid
standards:
  - fda-rwe
  - ich-e6-r3-annex-2-rwe-dct
  - ich-m14
  - 21-cfr-part-11
  - csa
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

# FDA RWE Frameworks (EHR/Claims, Registries, Data Standards & 2025/2026 Medical Device Final Guidance)

FDA's Real-World Evidence Program encompasses dedicated final guidances for drugs and biologics (covering EHR/medical claims data, disease registries, data standards, and regulatory considerations for non-interventional studies) alongside the updated **2025/2026 FDA Final Guidance on Use of Real-World Evidence to Support Regulatory Decision-Making for Medical Devices** (which replaced the superseded 2017 device RWE guidance). Across CDER, CBER, and CDRH, FDA evaluates every RWE submission on two operational pillars: **Data Relevance** (whether clinical concepts, exposures, and outcomes exist in the source) and **Data Reliability** (data accrual, source-to-submission provenance, quality control, and assurance).

## When to Use

- When operationalizing a US or global RWE study intended to support an FDA NDA/BLA efficacy supplement, label expansion, accelerated approval confirmatory study, PMR/PMC, or CDRH 510(k)/De Novo/PMA medical device submission.
- When building site-level data provenance packs, Unique Device Identifier (UDI) capture workflows, or EHR/registry data quality assurance SOPs.
- When preparing responses for an FDA Pre-IND, Type C, or CDRH Q-Submission (Pre-Sub) meeting covering site selection, chart validation, or CDISC submission standards.
- When migrating legacy medical device RWE SOPs away from the retired 2017 CDRH guidance to the 2025/2026 updated final guidance expectations.

## Recommended Operating Model & Implementation

Align site operations and data workflows to FDA center-specific expectations before site contracting and EDC build:

| FDA RWE Domain | Core FDA Guidance Expectations (2026 Current) | Operational Mandate for Clinical Sites & CROs | Key Verification Artifact |
| :--- | :--- | :--- | :--- |
| **EHR & Medical Claims (CDER/CBER)** | Document source provenance, variable operational definitions, validation of computable phenotypes against medical charts, and missingness patterns | Perform structured chart-abstraction validation sub-studies; preserve raw EHR timestamps and coding dictionaries (ICD-10-CM, CPT, NDC) | Validation Sub-Study Report & Data Provenance Map (`RG-07`) |
| **Registries (CDER/CBER/CDRH)** | Assess registry governance, longitudinal capture, patient retention, and linkage readiness to claims/mortality indices | Implement standardized site onboarding, active LTFU prevention, and routine registry-to-source SDR | Registry Governance Charter & Retention KRI Report |
| **Updated Device RWE (CDRH Dec 2025 / Feb 2026 Final)** | Replaces superseded 2017 guidance; mandates explicit relevance/reliability evaluation, UDI/lot traceability, and transparent bias/missing-data controls | Capture exact **UDI / Device Identifier / Lot / Serial** in EHR/EDC; enforce MDR / device deficiency 24h triage | UDI Traceability Log & Device Safety Reconciliation (`RG-06`) |
| **Data Standards & Part 11 / CSA** | FDA submissions require CDISC SDTM/ADaM conformance (or pre-agreed mapping) and Part 11 / CSA electronic record integrity | Validate EHR-to-EDC/SDTM mappings via risk-based CSA; maintain complete electronic audit trails and PI e-signatures | CDISC Mapping Spec & CSA Validation Summary (`RG-07`) |

### Operationalizing FDA Fit-for-Purpose Data Quality

1. **Execute an Early FDA Data Relevance & Reliability Assessment:** During study start-up, document for every participating data partner or clinical site: (a) how target exposures/devices (NDC, RxNorm, or UDI) are recorded at point of care, (b) expected completeness of key endpoints, and (c) how external healthcare encounters (e.g., emergency visits outside the index clinic) are captured or linked.
2. **Validate Computable Phenotypes via Chart Review:** When a study relies on EHR queries or claims algorithms to identify cohorts or endpoints, conduct a pre-specified site chart-abstraction validation sample (recording Positive Predictive Value, Sensitivity, and abstraction audit trails) so FDA reviewers can quantify misclassification.
3. **Enforce Device UDI & Deficiency Capture (CDRH Studies):** For medical device registries and retrospective device cohorts, train site staff to capture barcode/UDI metadata rather than free-text brand names, and distinguish routine product complaints from reportable Medical Device Reports (MDRs) within 24 hours.
4. **Maintain Submission-Ready CDISC & Electronic Signatures:** Ensure EDC and eTMF systems enforce 21 CFR Part 11 unique user credentials, reason-for-change audit trails, and timely PI sign-off on casebooks and Essential Records.

See {{ GUIDE_REF('ich-m14-non-interventional-safety') }}, {{ GUIDE_REF('hybrid-ehr-claims-registry-linkage') }}, {{ GUIDE_REF('decentralized-econsent-epro-dht-csa') }}, and {{ GUIDE_REF('ai-assisted-site-ops-fda-credibility-gmlp') }} for related controls.

## Anti-Patterns & Inspection Findings

- **Relying on Retired 2017 Device Guidance Criteria:** Referencing superseded 2017 CDRH RWE templates without addressing the 2025/2026 updated final guidance requirements on relevance/reliability documentation and UDI traceability creates immediate Q-Submission or PMA review delays.
- **Unvalidated Free-Text Device or Drug Identification:** Allowing sites to type free-text device names (e.g., "stent" or "mesh") without UDI, catalog, or NDC codes destroys exposure specificity and fails FDA relevance checks.
- **Missing Third-Party Source Provenance:** Submitting an aggregated RWD vendor extract to FDA without site-level data dictionary histories, linkage match-rate metrics, or chart-validation evidence results in "Data Not Fit-for-Purpose" Refuse-to-File or Complete Response issues.
- **Late CDISC Conversion:** Waiting until database lock to map heterogeneous site EHR/registry fields to CDISC SDTM causes unresolvable unit mismatches, uncontrolled terminology errors, and missed submission timelines.

## CRO Matrix & Multi-Site Escalation Considerations

In FDA-targeted RWE programs, Clinical Operations cannot operate in isolation from Regulatory Strategy, Biostatistics, and Data Standards teams. During site selection and SIVs, SMAs and CRAs must verify whether hospital EHRs actually store structured UDI barcodes, NDC administration logs, or outpatient infusion records—not merely assume availability from marketing brochures. If a site's EHR lacks structured capture of a primary exposure or endpoint, the Site Manager must escalate to the Clinical Operations Lead and Regulatory/Data Standards Lead within 5 business days to authorize supplemental manual chart abstraction, targeted claims linkage, or site replacement before FPI.

## Verification & Audit-Readiness Checklist

- [ ] Regulatory archetype and target FDA center (CDER, CBER, or CDRH) expectations—including the updated 2025/2026 Medical Device RWE Final Guidance where applicable—are documented in the Operational Plan.
- [ ] Pre-study Relevance & Reliability dossier documents exposure/UDI capture, outcome completeness, and missing-data mitigation across all sites/data sources.
- [ ] Computable phenotype / chart-validation plan specifies sample size, abstractor blinding, and inter-rater quality checks (`CTQ-01`, `CTQ-04`).
- [ ] Electronic capture systems (EDC, eConsent, ePRO, EHR extraction tools) have documented CSA validation and 21 CFR Part 11 compliance in `RG-07`.
- [ ] Data pipeline maps site RWD cleanly to CDISC SDTM/ADaM (or FDA-agreed pre-Sub data standard) with unbroken audit trails.
