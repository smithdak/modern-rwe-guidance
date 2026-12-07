# Site RWD Provenance, EHR/Claims Linkage, EDC & DCT Workflows

## 1. End-to-End RWD Provenance & Fit-for-Purpose Integrity (ICH M14 & FDA RWE)

Regulators evaluate RWE not only on sample size, but on **data reliability** (accuracy, completeness, provenance, traceability) and **relevance**. Site-level operational controls must preserve:
- **Source System Lineage:** Document EHR vendor/version, local coding terminologies (`ICD-10-CM`, `SNOMED CT`, `LOINC`, `RxNorm`, `CPT`), and external health-information-exchange (HIE) feeds inside the site's Data Flow Map.
- **Abstraction Codebook & Inter-Rater Reliability (IRR):** For `retrospective-chart` cohorts, require an explicit Abstraction Manual defining variable hierarchy (e.g., pathology report overrides clinic summary note), "not documented" vs. "absent" coding rules, and dual-abstraction IRR checks (`kappa >= 0.80` on initial 5–10 charts per abstractor).
- **OMOP CDM & HL7 FHIR R4/R5 Linkage:** When extracting structured EHR data via FHIR APIs or mapping to OMOP Common Data Model:
  - Lock terminology mapping tables under version control (`RG-07.RT-01`).
  - Reconcile automated EHR pulls against manual source spot-checks (`5%–10%` sample) to catch unmapped local lab codes or unit-conversion errors.
  - Validate privacy-preserving record linkage (PPRL) tokenization workflows under executed DUAs before linking EHR cohorts to medical/pharmacy claims or mortality registries.

## 2. EDC Query Management & Data Currency SLAs

Prevent "dirty data debt" prior to interim analyses or database lock:

| Metric | Target SLA | Escalation Action |
| --- | --- | --- |
| **Chart Abstraction / SoC Visit Entry** | `<= 10` business days from clinic visit or chart pull | Alert coordinator at Day 11; review bottleneck in bi-weekly check-in |
| **Open EDC Query Resolution** | `<= 14` calendar days from query issuance | Flag `> 30` days in `kri-report` (`AMBER` at 1–3, `RED` at `>= 4–8` depending on profile) |
| **Missing Pages / Unresolved Forms** | `< 2%` of expected forms | Deploy remote data-cleaning sprint prior to Sponsor QBR or interim cut |

## 3. Decentralized & Hybrid Capture: eConsent, ePRO, DHTs & CSA

Under **ICH E6(R3) Annex 2**, **21 CFR Part 11**, **EU Annex 11**, and **FDA Computer Software Assurance (CSA)**:
- **eConsent:** Verify IRB-approved version matching (`RG-02.RT-02`), identity verification proportionate to risk, downloadable signed copy delivery, and Part 11/Annex 11 audit trails showing timestamped comprehension before data capture.
- **ePRO & Digital Health Technologies (DHTs):** Track device provisioning, firmware/app version stability, and non-adherence alerts (`>= 7` days missing telemetry triggers coordinator outreach). Avoid unnecessary custom CSV validation testing on low-risk off-the-shelf vendor platforms; apply risk-based **CSA** assurance focused on intended-use CtQ outputs.
- **Role-Based Access & Audit Trails:** Enforce unique user credentials (zero shared logins), quarterly EDC user-access recertification against the signed DoA (`RG-04.RT-04`), and immutable audit trails capturing who/when/why for every data modification.
