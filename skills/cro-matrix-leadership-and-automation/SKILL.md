---
name: cro-matrix-leadership-and-automation
description: CRO matrix operating model (COL, PM, SSU, DM, PV, Biostats), mentoring SMAs and CRAs, executive Sponsor QBR escalation governance, FDA GMLP and 7-step AI Credibility workflows, and human-in-the-loop automation guardrails.
metadata:
  domain: cro-matrix-leadership-and-automation
  last-verified: "2026-12"
  regulatory-baseline: "ICH E6(R3) Annex 2 | FDA 7-Step AI Credibility | FDA-EMA GMLP"
---

# CRO Matrix Leadership & Responsible AI Automation Skill Pack

Use this skill pack when coordinating cross-functional CRO matrix teams (SSU, CRAs, SMAs, Data Management, Pharmacovigilance, Regulatory, and Biostatistics), mentoring junior Site Management Associates (SMAs) and CRAs, preparing executive Sponsor QBR escalations, or deploying offline-first AI assistance under FDA-EMA Good Machine Learning Practice (GMLP) and FDA 7-step AI Credibility guardrails.

## Core Operating Principles

1. **Clear Matrix Accountability Over Silo Handoffs:** Define explicit RACI boundaries across the Senior Site Manager, Clinical Operations Lead (COL), Project Manager (PM), Start-Up Specialist, Data Manager, Safety Physician/PV Desk, and Site PI/CRC so critical tasks (RGL gating, query aging, 24h PV reconciliation) never fall into cross-functional gaps.
2. **Co-Monitoring & Calibration for Junior SMAs/CRAs:** Elevate team consistency through structured MVR/FUL quality coaching, ALCOA++ red-line calibration, and risk-proportionate co-monitoring rather than ad-hoc late rejections.
3. **Evidence-Backed Sponsor Escalations:** Present Sponsor QBR updates with deterministic `kri-report` telemetry, root-cause diagnostics, and concrete 30/60/90-day remediation plans (`scaffold sponsor-update`).
4. **Human-in-the-Loop AI Within Strict Scope Boundaries:** Apply FDA 7-step AI Credibility Context-of-Use (CoU) rigor—AI drafts and triages strictly on sanitized, zero-PHI local inputs; licensed humans own every clinical, regulatory, safety, and ALCOA++ sign-off.

## Mandatory Pre-Task Safety & CLI Workflow

1. Run local PHI and safety triage on all internal escalation notes or team trackers first:
   ```bash
   modern-rwe-guidance compliance-scan <path> --phi-only --format markdown
   modern-rwe-guidance pv-triage <path> --format markdown
   ```
2. Verify active `.mrgrc` study profile and jurisdictions:
   ```bash
   modern-rwe-guidance doctor . --json
   ```
3. Retrieve leadership, mentoring, and responsible AI guidance:
   ```bash
   modern-rwe-guidance search "CRO matrix mentoring sponsor update FDA GMLP AI"
   modern-rwe-guidance list --category cro-leadership-ai-ops
   modern-rwe-guidance retrieve <guide-id>
   ```
4. Generate deterministic portfolio analytics and Sponsor executive briefings:
   ```bash
   modern-rwe-guidance kri-report <site-portfolio-tracker.csv> --format markdown
   modern-rwe-guidance rgl-check <rgl-manifest.csv> --as-of YYYY-MM-DD --format markdown
   modern-rwe-guidance scaffold sponsor-update --study <STUDY_ID> --output <path>
   ```
5. Validate every Sponsor Update, escalation memo, or SOP coaching guide before distribution:
   ```bash
   modern-rwe-guidance compliance-scan <output-path> --format markdown
   ```

## Strict Scope Exclusions

- Never transmit unredacted PHI, confidential sponsor drug compounds, or proprietary CRO SOP documents to external cloud AI models.
- Never allow AI automation to auto-approve Regulatory Green Light (RGL), auto-close Protocol Deviations/CAPAs, sign MVRs/FULs, or issue medical causality/treatment decisions.
- Never bypass Clinical Operations Lead (COL), Project Manager (PM), or QPPV escalation paths when a site triggers a `RED` QTL breach, suspected fraud/scientific misconduct, or an unreported 24-hour SAE.

## Playbook References

- [cro-matrix-and-mentoring.md](references/cro-matrix-and-mentoring.md) — Cross-functional CRO matrix RACI, SMA/CRA co-monitoring & MVR coaching rubrics, and executive Sponsor QBR escalation governance.
- [fda-gmlp-ai-site-ops-boundary.md](references/fda-gmlp-ai-site-ops-boundary.md) — Applying FDA 7-step AI Credibility & FDA-EMA GMLP to site operations, Context-of-Use (CoU) risk tiers, offline privacy controls, and audit-ready human sign-off.
