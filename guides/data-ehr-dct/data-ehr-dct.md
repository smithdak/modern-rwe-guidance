---
name: data-ehr-dct
description: End-to-end site real-world data (RWD) architecture covering data provenance, fitness-for-use assessments, EHR/claims flows, EDC operations, and decentralized capture under ICH E6(R3) Annex 2 and ICH M14.
category: data-ehr-dct
guide-type: overview
study-types:
  - retrospective-chart
  - prospective-registry
  - pass-safety
  - pragmatic-hybrid
standards:
  - ich-e6-r3-annex-2
  - ich-m14
  - fda-rwe
  - alcoa-plus
  - 21-cfr-part-11
  - csa
systems:
  - ehr
  - edc
  - econsent
  - epro
  - etmf
experimentalGuide: false
last-verified: "2026-12"
---

# Real-World Data (RWD) Flows, Provenance & Fitness-for-Use at the Site Level

Real-World Evidence (RWE) site management succeeds or fails on whether data originating in routine clinical care can withstand regulatory scrutiny as fit-for-purpose evidence. Under ICH E6(R3) Annex 2 (adopted June 2026), ICH M14 (Step 4 September 2025; FDA/EMA March 2026), and FDA's updated Medical Device and Drug/Biologic RWE guidances, sponsors and CROs must document end-to-end data provenance from the bedside electronic health record (EHR), claims feed, or digital health technology (DHT) through to the analysis dataset. For Senior Site Managers, this requires shifting from passive query chasing to active verification of source-to-database lineage, ALCOA++ integrity, and Computer Software Assurance (CSA) controls at every participating clinic or hospital.

## When to Use

Apply this overview when establishing or auditing the site-level data capture architecture across any RWE archetype:

- **Study Start-Up & Data Architecture Design:** Before finalizing the Data Management Plan (DMP), Source Data Agreement (SDA), or EDC build for retrospective chart reviews, prospective registries, PASS cohorts, or pragmatic hybrid trials.
- **Site Feasibility & IT Onboarding:** When evaluating whether a community clinic, academic medical center (AMC), or integrated delivery network (IDN) can supply complete, reliable, and timely RWD without introducing unmeasured missingness or ascertainment bias.
- **Regulatory & Sponsor Inspection Preparation:** When assembling the traceable data-flow narrative demonstrating how site-level source records map to CDISC TMF Standard V1 Essential Records (`RG-07.RT-01`) and regulatory fitness-for-use expectations.
- **Decentralized & Hybrid Capture Rollout:** When combining EHR abstraction with direct-to-patient eConsent, ePRO/eCOA, or wearable DHT streams.

For granular execution workflows within this domain, consult {{ GUIDE_REF('retrospective-chart-abstraction-workflows') }}, {{ GUIDE_REF('hybrid-ehr-claims-registry-linkage') }}, {{ GUIDE_REF('edc-query-management-aging-slas') }}, and {{ GUIDE_REF('decentralized-econsent-epro-dht-csa') }}.

## Recommended Operating Model & Implementation

### 1. Site RWD Fitness-for-Use Framework (Reliability & Relevance)

Regulatory agencies evaluate RWD fitness-for-use across two primary dimensions—**Data Reliability** (accrual, assurance, audit trails) and **Data Relevance** (key variables, population coverage, follow-up completeness). Site Managers operationalize these principles during site selection and initiation using a structured provenance matrix:

| Data Stream | Primary Site Source | Ingestion / Capture Method | Key Provenance & ALCOA++ Controls | Primary Site Manager Oversight |
| :--- | :--- | :--- | :--- | :--- |
| **Chart Abstraction** | Hospital/clinic EHR (Epic, Cerner/Oracle Health, flat-file scans) | Manual eCRF entry (Medidata Rave, Veeva Vault EDC, Castor, REDCap) | Source Data Agreement (SDA), dual-abstractor IRR checks, timestamped audit trails | Targeted SDR on CTQ fields (index date, exposure, outcome) |
| **Direct EHR / FHIR** | EHR clinical repository or health system data warehouse | HL7 FHIR R4 API or OMOP CDM extract with ETL mapping | Versioned ETL specifications, mapping verification log, schema drift alerts | Coordinate site IT + central Data Engineering; verify completeness vs. chart |
| **Claims & Pharmacy** | Payer adjudication feeds, specialty pharmacy hubs | Tokenized privacy-preserving record linkage (PPRL) | Executed DUA (`RG-03.RT-02`), HIPAA/GDPR pathway, deterministic linkage rate check | Confirm site consent/waiver permits external linkage; reconcile gaps |
| **Patient-Reported / DHT** | Patient smartphone, web portal, wearable sensor | 21 CFR Part 11 / EU Annex 11 validated ePRO/eCOA/DHT platform | CSA risk-based testing, device calibration/sync logs, patient attribution | Monitor compliance KRIs, device provisioning, and dropout risk |

### 2. Source Data Agreement (SDA) & Traceability Specification

Before First Patient In (FPI) or chart abstraction launch, every site must execute or acknowledge a **Source Data Agreement (SDA)** (or Source Data Verification/Location Log) tailored to RWE realities. Unlike traditional randomized trials with uniform paper or eSource worksheets, RWE sites often scatter critical variables across inpatient discharge summaries, outpatient oncology portals, external reference labs, and scanned PDF referrals.

1. **Map Every CTQ Variable to Its Authoritative Source:** Document which EHR module or external feed serves as the primary source for inclusion/exclusion criteria, index exposure date, concomitant therapies, and primary safety/effectiveness endpoints.
2. **Define "Original Record" Under ALCOA++:** Explicitly clarify whether scanned external consult notes uploaded into the local EHR constitute certified copies (legible, complete, verified) or require retrieval from the originating specialist.
3. **Establish Data Latency & Refresh Cadences:** Document expected lag between clinical encounter and EHR availability (e.g., pathology finalized at T+7 days; claims adjudication lag at T+60–90 days) so centralized monitoring does not misclassify normal clinical lag as site non-compliance.

### 3. Proportional Data Oversight CLI & Governance Workflow

Use the `modern-rwe-guidance` CLI to verify local site compliance artifacts and KRI thresholds across data-capture domains without exposing Protected Health Information (PHI):

```bash
# Scan site monitoring correspondence and data-flow documentation for PHI or superseded terminology
modern-rwe-guidance compliance-scan --dir ./site-104/data-ops --profile prospective-registry

# Evaluate site-level query aging and missing-page KRIs against study thresholds
modern-rwe-guidance kri-report --input ./trackers/site-tracker.csv --profile pragmatic-hybrid

# Verify Regulatory Green Light (RGL) readiness including executed DUA and EDC/abstraction attestation
modern-rwe-guidance rgl-check --manifest ./regulatory/rgl-manifest.csv --profile retrospective-chart
```

## Anti-Patterns & Inspection Findings

Avoid these recurring operational failures frequently cited in FDA, EMA, and MHRA RWE inspections:

- **Undocumented ETL or Mapping Logic ("Black-Box RWD"):** Relying on site IT exports or vendor EHR extracts without versioned transformation rules, code-list governance (ICD-10-CM, SNOMED CT, RxNorm, LOINC), or source-to-target reconciliation.
- **Blanket 100% SDV Instead of Targeted SDR:** Applying legacy Phase II/III `100% SDV` checklists (an anti-pattern under ICH E6(R3)) to high-volume registries wastes monitoring hours on low-risk demographics while missing systemic abstraction errors on eligibility or index dates.
- **Assuming EHR Equals Error-Free Truth:** Treating raw EHR structured fields as complete without checking unstructured clinician notes where drug discontinuations, over-the-counter exposures, or outside hospitalizations are frequently recorded.
- **Missing External-Source Attribution:** Abstracting lab results or adverse events from faxed outside records without documenting the certified-copy workflow or confirming whether the PI reviewed and signed off on the clinical significance.
- **Superseded Regulatory Framing:** Citing `ICH E6(R2)` or the retired `2017 FDA Device RWE` guidance instead of ICH E6(R3) Annex 2, ICH M14, and FDA's updated Dec 2025 / Feb 2026 final RWE device and drug/biologic frameworks.

## CRO Matrix & Multi-Site Escalation Considerations

Across multi-country CRO portfolios (IQVIA, Parexel, ICON, Syneos, PPD, Fortrea), Site Managers sit at the intersection of site investigators, local EHR/IT teams, central Data Management (DM), and Clinical Data Science:

- **Internal Coordination:** Route systemic edit-check flaws, EHR schema changes, or OMOP/FHIR pipeline failures to the Central Data Management Lead and RWD Engineering Lead within 2 business days of detection; do not ask sites to apply manual workarounds for systemic EDC logic defects.
- **Site & Sponsor Alignment:** Translate complex sponsor data-provenance requirements (e.g., FDA RWE completeness metrics) into concise site job aids and single-page SDA tables so clinic coordinators are not overwhelmed by biostatistical jargon.
- **Multi-Site Escalation:** When an EHR vendor upgrade (e.g., quarterly Epic/Cerner release) alters clinical note templates or lab LOINC mappings across a health-system network, escalate immediately as a portfolio-wide data-integrity risk to the Project Director and RBQM Lead to trigger a cross-site impact review.

## Verification & Audit-Readiness Checklist

- [ ] **Authoritative Source Mapping:** Every site has an executed or PI-acknowledged Source Data Agreement (SDA) specifying authoritative EHR modules, external feeds, and certified-copy rules for all CTQ variables.
- [ ] **Provenance & Codebook Currency:** Chart abstraction manuals, OMOP/FHIR mapping specs, and code-list versions (ICD-10, RxNorm, LOINC) are version-controlled and filed in eTMF under CDISC TMF Standard V1 `RG-07.RT-01`.
- [ ] **System Validation & Access:** EDC, eConsent, ePRO, and DHT platforms hold current CSA/21 CFR Part 11/EU Annex 11 validation summaries and role-based access logs matching the site Delegation of Authority (DoA) log.
- [ ] **Reconciliation & Query Hygiene:** Missing pages, query aging (`>30 days`), and inter-rater reliability (IRR) metrics are reviewed monthly via `kri-report` with documented site remediation actions.
- [ ] **Zero-PHI Operational Hygiene:** All data-flow diagrams, monitoring visit reports, and issue trackers pass `modern-rwe-guidance compliance-scan` with zero unredacted PHI or prohibited scope drift.
