---
name: rwe-monitoring-and-site-management
description: Risk-proportionate RWE monitoring under ICH E6(R3) Annex 2, ALCOA++ Monitoring Visit Reports (MVRs), SLA-driven Follow-Up Letters (FULs), high-volume 15-60+ site portfolio triage, 30/60/90-day site rescue, and close-out.
metadata:
  domain: monitoring-and-site-management
  last-verified: "2026-12"
  regulatory-baseline: "ICH E6(R3) Annex 2 | ALCOA++ | CDISC TMF V1"
---

# RWE Monitoring & High-Volume Site Management Skill Pack

Use this skill pack when planning or executing remote/hybrid risk-based monitoring visits, authoring ALCOA++-compliant Monitoring Visit Reports (MVRs) and Follow-Up Letters (FULs), managing 15–60+ active RWE sites simultaneously, rescuing underperforming sites, or executing structured site close-out.

## Core Operating Principles

1. **Proportional CtQ Monitoring Over Blanket 100% SDV:** Under ICH E6(R3) Annex 2, replace blanket 100% Source Data Verification (anti-pattern) with targeted Source Data Review (SDR) and Critical-to-Quality (CtQ) verification focused on eligibility, index exposure, primary outcomes, consent/waiver validity, and safety completeness.
2. **ALCOA++ in Every MVR & FUL:** Every monitoring finding must be Attributable, Legible, Contemporaneous, Original, Accurate, Complete, Consistent, Enduring, and Available. Never write vague conclusions ("site looks fine") or subjective blame; cite exact record codes, subject IDs, query counts, and dates.
3. **Weekly KRI-Driven Portfolio Triage:** Manage 15–60+ active sites by exception using deterministic weekly `kri-report` Green / Amber / Red tiers rather than fixed calendar visit cycles.
4. **Time-Bounded Rescue or Clean Closure:** Never let zero-enrolling or chronically non-compliant sites drift indefinitely. Trigger formal 30/60/90-day rescue plans on `RED` sites and transition non-recoverable sites to structured close-out / slot reallocation at Day 90.

## Mandatory Pre-Task Safety & CLI Workflow

1. Scan any site emails, call notes, or raw visit notes for PHI and 24-hour PV signals **before** reading or drafting:
   ```bash
   modern-rwe-guidance compliance-scan <site-notes-or-dir> --phi-only --format markdown
   modern-rwe-guidance redact <raw-call-notes.md> --out <clean-dir>
   modern-rwe-guidance pv-triage <site-notes-or-dir> --format markdown
   ```
2. Check active study policy and run deterministic weekly KRI portfolio triage:
   ```bash
   modern-rwe-guidance doctor . --json
   modern-rwe-guidance kri-report <site-portfolio-tracker.csv> --format markdown
   ```
3. Retrieve authoritative monitoring and rescue guidance:
   ```bash
   modern-rwe-guidance search "ALCOA MVR FUL high-volume site rescue closeout"
   modern-rwe-guidance retrieve <guide-id>
   ```
4. Scaffold structured MVRs, FULs, Rescue Plans, or Close-Out Checklists:
   ```bash
   modern-rwe-guidance scaffold mvr --study <STUDY_ID> --site <SITE_ID> --output <path>
   modern-rwe-guidance scaffold ful --study <STUDY_ID> --site <SITE_ID> --output <path>
   modern-rwe-guidance scaffold site-rescue-plan --study <STUDY_ID> --site <SITE_ID> --output <path>
   modern-rwe-guidance scaffold closeout-checklist --study <STUDY_ID> --site <SITE_ID> --output <path>
   ```
5. Verify every finished MVR, FUL, or Rescue Plan with `compliance-scan` before reviewer submission:
   ```bash
   modern-rwe-guidance compliance-scan <deliverable.md> --format markdown
   ```

## Strict Scope Exclusions

- Never backdate an MVR, FUL, DoA signature, or monitoring log; if a review or verification occurs later than expected, record the actual execution date and document the explanation contemporaneously.
- Never embed raw patient names, MRNs, full DOBs, street addresses, or phone/email details inside an MVR or FUL (use coded institutional study subject IDs such as `SUBJ-001` and redact all 18 HIPAA identifiers).
- Never prescribe blanket 100% SDV on non-interventional RWE datasets where targeted CtQ SDR/SDV is specified in the Monitoring Plan.

## Playbook References

- [alcoa-mvr-ful-playbook.md](references/alcoa-mvr-ful-playbook.md) — Risk-proportionate remote/hybrid visit execution, ALCOA++ MVR authoring standard, SLA-driven FUL action tracking, and co-monitoring sign-off.
- [high-volume-rescue-closeout.md](references/high-volume-rescue-closeout.md) — Managing 15–60+ site portfolios via `kri-report` triage, 30/60/90-day rescue interventions, probation/early closure, and archival close-out.
