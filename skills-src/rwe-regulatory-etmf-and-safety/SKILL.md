---
name: rwe-regulatory-etmf-and-safety
description: 2026 RWE regulatory compliance (ICH E6(R3) Annex 2, ICH M14, FDA Device RWE, EMA GVP VIII, HMA-EMA Catalogues), CDISC TMF Standard V1 Essential Records, SMART CAPA management, and 24-hour PV/PASS safety reconciliation.
metadata:
  domain: regulatory-etmf-and-safety
  last-verified: "2026-12"
  regulatory-baseline: "ICH E6(R3) Annex 2 | ICH M14 | CDISC TMF V1 | EMA GVP VIII | HMA-EMA Catalogues"
---

# RWE Regulatory Currency, CDISC TMF V1 & Safety Skill Pack

Use this skill pack when aligning site operations to 2026 global RWE regulations, migrating or auditing Essential Records under **CDISC TMF Standard V1**, classifying Protocol Deviations (PDs) and authoring SMART CAPAs, or executing **24-hour pharmacovigilance (PV) signal triage and EDC-to-Safety reconciliation**.

## Core Operating Principles

1. **2026 Regulatory Currency:** Operate exclusively under **ICH E6(R3) Consolidated Guideline (Principles, Annex 1, and Annex 2)**, **ICH M14**, **FDA RWE & updated 2025/2026 Medical Device RWE**, **EMA GVP Module VIII**, **ENCePP Checklist Rev 4**, and **HMA-EMA Catalogues of real-world data sources and studies**—explicitly retiring superseded legacy labels (`ICH E6(R2)`, `EU PAS Register`, `ENCePP Resources Database`, `2017 FDA Device RWE`).
2. **CDISC TMF Standard V1 Essential Records:** Organize eTMF and eISF inspection readiness using CDISC TMF Standard V1 **Record Groups** and **Record Types** (`RG-01` through `RG-07`) and ICH E6(R3) **Essential Records** terminology instead of legacy DIA TMF Artifacts/Sub-artifacts or "Essential Documents".
3. **24-Hour Safety Escalation Non-Negotiable:** Any Serious Adverse Event (SAE), Adverse Drug Reaction (ADR), special-situation exposure (pregnancy, lactation, overdose, medication error), or medical device deficiency discovered in site emails, clinic notes, or EHR extracts must be escalated to Pharmacovigilance within **24 hours of CRO/site awareness**.
4. **Root-Cause SMART CAPAs Over "Retraining" Band-Aids:** Classify Protocol Deviations by CtQ impact (Important/Major vs. Minor), run 5-Whys root-cause analysis, and embed measurable effectiveness verification checks (`30/60` days post-CAPA).

## Mandatory Pre-Task Safety & CLI Workflow

1. Screen all site correspondence, monitoring notes, and clinic logs for both exposed PHI and missed safety signals FIRST:
   ```bash
   modern-rwe-guidance compliance-scan <path> --phi-only --format markdown
   modern-rwe-guidance pv-triage <path> --format markdown
   ```
2. Check active study profile (`pass-safety`, `prospective-registry`, etc.) and regulatory jurisdictions:
   ```bash
   modern-rwe-guidance doctor . --json
   ```
3. Retrieve regulatory, TMF, PD/CAPA, and PV guidance:
   ```bash
   modern-rwe-guidance search "CDISC TMF V1 ICH M14 pharmacovigilance CAPA"
   modern-rwe-guidance list --category quality-etmf-safety
   modern-rwe-guidance retrieve <guide-id>
   ```
4. Validate CDISC TMF V1 RGL manifests and scaffold PD/CAPA records deterministically:
   ```bash
   modern-rwe-guidance rgl-check <rgl-manifest.csv> --as-of YYYY-MM-DD --format markdown
   modern-rwe-guidance scaffold pd-capa --study <STUDY_ID> --site <SITE_ID> --output <path>
   ```
5. Verify completed PD/CAPA, MVR, or regulatory audit summaries via `compliance-scan` prior to QA/Sponsor submission:
   ```bash
   modern-rwe-guidance compliance-scan <output-path> --format markdown
   ```

## Strict Scope Exclusions

- Never suppress, delay, or downgrade a site-reported SAE, ADR, pregnancy exposure, or device malfunction to avoid an Important Protocol Deviation or KRI hit.
- Never file unsigned, undated, or expired regulatory records in eTMF/eISF to artificially boost completeness percentages.
- Never issue medical causality determinations or regulatory expedited-reporting decisions independently; escalate immediately to the Study Safety Desk / Medical Monitor / QPPV.

## Playbook References

- [2026-rwe-regulatory-standards.md](references/2026-rwe-regulatory-standards.md) — Authoritative 2026 comparison matrix for ICH E6(R3) Annex 2, ICH M14, FDA RWE/Device RWE, EMA GVP VIII, DARWIN EU, and HMA-EMA Catalogues.
- [cdisc-tmf-v1-etmf-capa.md](references/cdisc-tmf-v1-etmf-capa.md) — CDISC TMF Standard V1 Record Group/Type crosswalk, eTMF/eISF CTQ inspection readiness, PD classification, and 5-Whys SMART CAPA execution.
- [pv-24h-safety-reconciliation.md](references/pv-24h-safety-reconciliation.md) — 24-hour PV awareness-to-escalation workflow, solicited vs. unsolicited RWE safety rules, pregnancy/device vigilance, and EDC-to-Safety reconciliation.
