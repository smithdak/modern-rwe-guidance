---
name: rwe-site-startup-and-feasibility
description: RWE site identification, objective feasibility scoring, remote/hybrid Pre-Study Visits, SSU critical path management, sIRB vs. local IRB consent waivers, CTA/DUA/FMV contracting, and Regulatory Green Light (RGL) activation gating.
metadata:
  domain: site-startup-and-feasibility
  last-verified: "2026-12"
  regulatory-baseline: "ICH E6(R3) Annex 2 | CDISC TMF V1 | HIPAA/GDPR | HMA-EMA Catalogues"
---

# RWE Site Start-Up, Feasibility & Activation Skill Pack

Use this skill pack when sourcing real-world clinical sites, executing objective feasibility and Pre-Study Visits (PSVs), navigating IRB/IEC exemption or waiver pathways, negotiating Data Use Agreements (DUAs) and Fair Market Value (FMV) budgets, and issuing Regulatory Green Light (RGL) site activation approvals.

## Core Operating Principles

1. **Profile-Matched Feasibility Over Legacy Interventional Volume:** Score RWE sites on longitudinal EHR/registry completeness, data abstraction bandwidth, IT/informatics capability, and DUA turnaround history rather than interventional Phase II/III recruitment metrics alone.
2. **Parallelize Ethics & Legal Tracks:** Never run IRB/IEC review and CTA/DUA legal negotiation sequentially. Launch Privacy Board/HIPAA waiver or Limited Data Set DUA drafting in parallel with protocol/ICF localization.
3. **Zero Exceptions at Regulatory Green Light (RGL):** No site receives EDC production credentials, patient chart access, or First Patient In (FPI) clearance until every mandatory CDISC TMF Standard V1 Record Type (`RG-01` through `RG-07`) is filed, signed, non-expired, and version-aligned.
4. **Proportional Site Initiation (SIV):** Tailor SIV duration and agenda to the active study profile (`retrospective-chart` focuses on abstraction manual calibration and inter-rater reliability; `pass-safety` prioritizes 24h PV escalation and long-term retention).

## Mandatory Pre-Task Safety & CLI Workflow

1. Screen any incoming site feasibility questionnaire exports or PSV call notes for exposed PHI:
   ```bash
   modern-rwe-guidance compliance-scan <path> --phi-only --format markdown
   modern-rwe-guidance pv-triage <path> --format markdown
   ```
2. Verify active `.mrgrc` study profile and jurisdictions:
   ```bash
   modern-rwe-guidance doctor . --json
   ```
3. Retrieve authoritative guidance from `site-id-feasibility`, `site-startup-regulatory`, and `site-initiation-training`:
   ```bash
   modern-rwe-guidance search "feasibility regulatory green light DUA IRB"
   modern-rwe-guidance list --category site-startup-regulatory
   modern-rwe-guidance retrieve <guide-id>
   ```
4. Execute deterministic RGL validation and scaffold startup deliverables:
   ```bash
   modern-rwe-guidance rgl-check <rgl-manifest.csv> --as-of YYYY-MM-DD --format markdown
   modern-rwe-guidance scaffold feasibility-scorecard --study <STUDY_ID> --site <SITE_ID> --output <path>
   modern-rwe-guidance scaffold study-workspace --study <STUDY_ID> --site <SITE_ID> --output <dir>
   modern-rwe-guidance scaffold siv-agenda --study <STUDY_ID> --site <SITE_ID> --output <path>
   ```
5. Verify generated SIV agendas, feasibility scorecards, or RGL summaries before delivery:
   ```bash
   modern-rwe-guidance compliance-scan <output-path> --format markdown
   ```

## Strict Scope Exclusions

- Never grant early site access, "conditional RGL" overrides, or EDC production logins before signed CTA/DUA and IRB/IEC authorization are filed in eTMF.
- Never apply interventional Investigational Product (IP) accountability, pharmacy cold-chain checks, or randomization unblinding workflows to non-interventional `retrospective-chart` or `prospective-registry` studies.
- Never request identifiable patient lists during pre-selection feasibility; accept only aggregate counts or de-identified feasibility queries.

## Playbook References

- [feasibility-and-selection.md](references/feasibility-and-selection.md) — Community, academic, and EHR-network sourcing, weighted feasibility scorecard rubric, remote/hybrid PSV execution, and accrual funnel math.
- [ssu-irb-contracts-rgl.md](references/ssu-irb-contracts-rgl.md) — SSU critical path, sIRB vs. local IRB exemptions/waivers, CTA/CSA/DUA/FMV budget structure, and deterministic `rgl-check` gating.
