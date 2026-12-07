---
name: rwe-data-privacy-and-rbqm
description: Real-World Data (RWD) provenance, EHR/claims/OMOP/FHIR linkage, EDC/eConsent/ePRO/DHT/CSA workflows, HIPAA Safe Harbor vs. LDS, GDPR Art. 6/9 transfers, zero-PHI prompt hygiene, and ICH E6(R3) RBQM/KRI/QTL analytics.
metadata:
  domain: data-privacy-and-rbqm
  last-verified: "2026-12"
  regulatory-baseline: "ICH E6(R3) Annex 2 | ICH M14 | HIPAA 45 CFR 164 | GDPR Art. 6/9 | FDA CSA"
---

# RWE Data Flows, Privacy Hygiene & RBQM Skill Pack

Use this skill pack when designing or troubleshooting site RWD capture (chart abstraction, EHR/claims linkage, OMOP/FHIR feeds, eConsent, ePRO, and Digital Health Technologies), enforcing HIPAA/GDPR privacy pathways and zero-PHI AI hygiene, or running Risk-Based Quality Management (RBQM), Key Risk Indicators (KRIs), and Quality Tolerance Limits (QTLs).

## Core Operating Principles

1. **Zero-PHI Before Reading or Prompting:** Always run `compliance-scan --phi-only` and `redact` locally before ingesting clinical call notes, clinic schedules, or EHR snippets into any AI workflow or study report.
2. **Traceable RWD Provenance & Fit-for-Purpose Validation:** Under ICH E6(R3) Annex 2, ICH M14, and FDA Computer Software Assurance (CSA), document end-to-end data lineage from original EHR/claims/DHT source to study database, applying risk-based validation rather than disproportionate legacy CSV paperwork.
3. **Lawful Privacy Basis First:** Match data transfers strictly to the executed privacy pathway—HIPAA Authorization, IRB Waiver of Authorization, Limited Data Set (`45 CFR 164.514(e)`) + DUA, Safe Harbor (`45 CFR 164.514(b)(2)`), or GDPR Art. 6/9 + DPA/SCCs.
4. **Proportional RBQM Over Manual Spreadsheets:** Use deterministic `kri-report` Green/Amber/Red scoring and study-level QTLs to focus site interventions on Critical-to-Quality (CtQ) risks.

## Mandatory Pre-Task Safety & CLI Workflow

1. Scan and redact all local correspondence or clinical extracts first:
   ```bash
   modern-rwe-guidance compliance-scan <path> --phi-only --format markdown
   modern-rwe-guidance redact <file> --out <clean-dir>
   modern-rwe-guidance pv-triage <path> --format markdown
   ```
2. Verify active `.mrgrc` profile and jurisdictions (`US-FDA`, `EU-EMA`, etc.):
   ```bash
   modern-rwe-guidance doctor . --json
   ```
3. Retrieve authoritative data, privacy, and RBQM guidance:
   ```bash
   modern-rwe-guidance search "HIPAA Limited Data Set OMOP FHIR KRI QTL"
   modern-rwe-guidance list --category privacy-phi-security
   modern-rwe-guidance list --category rbqm-metrics-analytics
   modern-rwe-guidance retrieve <guide-id>
   ```
4. Execute deterministic RBQM KRI/QTL reporting and scaffold trackers:
   ```bash
   modern-rwe-guidance kri-report <site-portfolio-tracker.csv> --format markdown
   modern-rwe-guidance scaffold study-workspace --study <STUDY_ID> --output <dir>
   ```
5. Validate final outputs before sharing with Data Management, Privacy, or Sponsor teams:
   ```bash
   modern-rwe-guidance compliance-scan <output-path> --format markdown
   ```

## Strict Scope Exclusions

- Never transmit unredacted HIPAA 18 identifiers or GDPR special-category personal data into external LLMs, unapproved cloud drives, or personal email.
- Never transfer a Limited Data Set (LDS) containing 5-digit ZIP codes or exact clinical dates without an executed Data Use Agreement (DUA) explicitly prohibiting re-identification.
- Never execute biostatistical causal-inference modeling (e.g., propensity score matching, target trial emulation estimators); hand off analytic datasets to Biostatistics/Epidemiology under the approved SAP.

## Playbook References

- [rwd-ehr-dct-workflows.md](references/rwd-ehr-dct-workflows.md) — Site RWD provenance, structured chart abstraction, OMOP/FHIR linkage, EDC query SLAs, and eConsent/ePRO/DHT/CSA governance.
- [hipaa-gdpr-zero-phi.md](references/hipaa-gdpr-zero-phi.md) — HIPAA Authorization, IRB Waiver, LDS vs. Safe Harbor 18 identifiers, GDPR Art. 6/9 cross-border transfers, and pre-prompt redaction gates.
- [rbqm-kri-qtl-playbook.md](references/rbqm-kri-qtl-playbook.md) — ICH E6(R3) QbD/CtQ architecture, KRI & QTL thresholds by study profile, RACT site risk tiering, and Sponsor QBR metrics.
