---
name: ai-assisted-site-ops-fda-credibility-gmlp
description: Deploy responsible AI automation in RWE site operations under FDA's 7-step AI Credibility framework, FDA-EMA GMLP principles, CSA, and human-in-the-loop verification.
category: cro-leadership-ai-ops
guide-type: automation
study-types:
  - retrospective-chart
  - prospective-registry
  - pass-safety
  - pragmatic-hybrid
standards:
  - ich-e6-r3-annex-2
  - fda-rwe
  - csa
  - 21-cfr-part-11
  - hipaa
  - gdpr
  - alcoa-plus
systems:
  - ctms
  - etmf
  - edc
  - ehr
  - safety-db
experimentalGuide: false
last-verified: "2026-12"
---

# Responsible AI Automation for Site Managers: FDA 7-Step Credibility Framework, GMLP, CSA & Human-in-the-Loop Controls

Generative AI and machine learning tools can accelerate RWE site operations—drafting Monitoring Visit Report (MVR) summaries, clustering site KRI anomalies, screening site correspondence for missed safety mentions, and indexing CDISC TMF Standard V1 Essential Records. However, deploying unvalidated models or sending unredacted patient data to external endpoints violates HIPAA/GDPR, 21 CFR Part 11, EU Annex 11, and ICH E6(R3) data-integrity principles. This automation guide translates **FDA's 7-Step Risk-Based AI Credibility Framework** (from the 2025–2026 FDA AI Regulatory Decision-Making guidance), **FDA-EMA Good Machine Learning Practice (GMLP)** principles, and **Computer Software Assurance (CSA)** into practical human-in-the-loop controls for CRO site managers.

## When to Use

- Evaluating, configuring, or governing AI/LLM assistants used by SMAs, CRAs, Start-Up Specialists, or RBQM Leads for drafting MVRs/FULs, KRI narrative synthesis, feasibility scoring, or correspondence screening.
- Building an inspection-ready CSA validation and AI credibility dossier when AI-assisted workflows touch regulatory-facing Essential Records or `CTQ-01`/`CTQ-03` processes.
- Designing offline-first, zero-PHI prompt pipelines using `modern-rwe-guidance redact`, `compliance-scan`, and `pv-triage` before any human-reviewed drafting step.
- Reviewing vendor AI capabilities alongside {{ GUIDE_REF('zero-phi-ai-hygiene-redaction') }} and {{ GUIDE_REF('clinical-scope-and-ai-governance-boundary') }}.

## Recommended Operating Model & Implementation

### 1. Applying FDA's 7-Step AI Credibility Framework to Site Operations

Map every AI-assisted clinical operations workflow through FDA's seven credibility steps—scaling validation rigor to Context of Use (CoU) and decision risk:

| FDA Credibility Step | RWE Site Ops Application Example (MVR Drafting / PV Triage / KRI Synthesis) |
| :--- | :--- |
| **1. Question of Interest** | Define the exact operational question (e.g., "Does this site email thread contain an unreported potential SAE/ADR requiring 24h PV escalation?"). |
| **2. Context of Use (CoU)** | Specify scope: assistive triage or draft generation **with mandatory human sign-off**—never autonomous regulatory submission or autonomous medical diagnosis. |
| **3. Model Risk Assessment** | Cross **Model Influence** (does output drive a `CTQ-02`/`CTQ-03` action?) x **Decision Consequence** (impact on participant safety or data integrity). High-risk CoUs require deterministic rules + human dual verification. |
| **4. Credibility Assessment Plan** | Define golden benchmark test sets (synthetic zero-PHI transcripts, known SAE triggers, false-positive edge cases) and CSA testing protocols prior to production use. |
| **5. Execute Plan & Document Results** | Run regression benchmarks, measure precision/recall on safety triggers and ALCOA++ completeness, and archive pass/fail CSA evidence. |
| **6. Determine Adequacy of Model** | Confirm residual error rate is acceptable given mandatory human-in-the-loop (HITL) review; reject autonomous execution where recall falls short. |
| **7. Life-Cycle Maintenance & PCCP** | Monitor model/prompt drift quarterly, lock prompt/model versions, and govern updates under a Predetermined Change Control Plan (PCCP) aligned with FDA-EMA GMLP. |

### 2. FDA-EMA GMLP & CSA Operational Guardrails

- **Separation of Deterministic vs. Probabilistic Steps (GMLP Data Integrity):** Use deterministic code (`modern-rwe-guidance kri-report`, `rgl-check`, `redact`) for KRI math, RGL gating, and PHI stripping; restrict probabilistic LLMs strictly to narrative summarization or semantic clustering of **already-redacted** inputs.
- **Human-in-the-Loop (HITL) Accountability (ALCOA++ Attributable):** Every AI-assisted MVR, FUL, or CAPA draft must be critically verified, edited against primary CTMS/EDC evidence, and signed by a qualified human monitor—who retains 100% regulatory accountability for accuracy.
- **21 CFR Part 11 / EU Annex 11 & CSA Validation:** Maintain immutable audit trails inside the system of record (CTMS/eTMF/EDC), validate intended use via risk-based CSA unscripted/scripted testing focused on high-risk functions, and prohibit unapproved consumer chatbots.

### 3. Safe Local-First CLI Pipeline (Zero-PHI + Deterministic Pre-Screening)

Before invoking any approved enterprise AI drafting workflow, enforce deterministic local hygiene:

```bash
modern-rwe-guidance redact --input ./notes/raw-site-call-notes.txt --out ./notes/clean-call-notes.txt
modern-rwe-guidance pv-triage --input ./notes/clean-call-notes.txt
modern-rwe-guidance compliance-scan --input ./notes/clean-call-notes.txt
modern-rwe-guidance scaffold mvr --out ./drafts/site-112-mvr-draft.md
```

## Anti-Patterns & Inspection Findings

- **Anti-Pattern — Pasting Unredacted Site Emails or EHR Screenshots into Public LLMs:** Transmitting patient initials, MRNs, exact visit dates, or investigator PII to unapproved cloud AI services—an immediate HIPAA/GDPR breach and contractual termination trigger.
- **Anti-Pattern — "Autonomous" AI MVR Approval or Safety Dismissal:** Allowing an AI classifier to mark site correspondence "No Safety Event" or auto-finalize MVRs without qualified human review, risking missed 24h `CTQ-03` escalations.
- **Anti-Pattern — Hallucinated Source Evidence in MVRs:** Copy-pasting AI-generated text claiming "DoA signatures verified for all 4 coordinators" when the CRA never opened the eISF `RG-04` log—constituting ALCOA++ record falsification.
- **Anti-Pattern — Silent Model/Prompt Drift:** Upgrading underlying LLM versions or changing prompt templates mid-study without re-running golden evaluation benchmarks under CSA / GMLP life-cycle maintenance.
- **Inspection Finding — Unvalidated Shadow AI Tools:** Monitors using personal browser extensions or unapproved transcription bots during site calls without CRO IT/QA CSA assessment or site privacy notice disclosure.

## CRO Matrix & Multi-Site Escalation Considerations

### Internal CRO Matrix Responsibilities

The **Senior Site Manager / COL** enforces team-level adherence to approved AI SOPs, ensures junior SMAs never rely on unverified AI summaries during MVR peer reviews, and collects operational edge cases for benchmark tuning. **CRO Quality Assurance (QA) & Computer System Validation / CSA Leads** own the 7-step credibility dossier, Part 11/Annex 11 audit trail assessments, and PCCP governance. **IT / Information Security & Privacy Officers** certify enterprise zero-data-retention model endpoints and verify `modern-rwe-guidance redact` hygiene controls, while **Pharmacovigilance** co-validates any `pv-triage` rule updates to guarantee zero false-negative concessions on 24h safety events.

### Site & Sponsor-Facing Responsibilities

When AI-enabled transcription, translation, or centralized KRI analytics touch **site interactions** (for example, remote SIV call summaries), sites must be informed transparently and no patient-identifiable audio/screen data may ever be captured without IRB/privacy authorization. For **sponsors**, the COL and QA Lead disclose approved AI use cases inside the IQRMP/Monitoring Plan—demonstrating clear CoU boundaries, HITL sign-off logs, and zero-PHI safeguards—because sponsor vendor audits in 2026 routinely include dedicated AI Governance questionnaires.

### Stage Handoffs & Escalation Paths

| AI Governance / Operational Trigger | From -> To | SLA | Escalation Path |
| :--- | :--- | :--- | :--- |
| **New AI Workflow Proposal** | COL / Ops -> QA, CSA & Privacy Officer | Prior to pilot deployment | Complete 7-Step Credibility Plan + Model Risk tiering before live data use |
| **Suspected PHI Exposure in AI Tool** | Monitor / User -> COL, CISO & Privacy | Immediate (`<=2 hours`) | Lock session, purge logs per vendor DPA, initiate HIPAA/GDPR breach triage |
| **AI Hallucination or Missed Safety Trigger** | Peer Reviewer -> COL & AI Ops Owner | `<=24 hours` | Correct record via ALCOA++ audit trail; log defect & update golden eval suite |
| **Model / Vendor Version Change** | IT / Vendor -> QA & CSA Lead | Prior to production cutover | Execute PCCP regression benchmark; freeze rollout if recall drops |

### Concrete Deliverables & Essential Records

Under **CDISC TMF Standard V1**, CSA, and FDA-EMA GMLP expectations:
- **AI Context-of-Use & 7-Step Credibility Assessment Dossier** (`RG-07 - Real-World Data & Systems` / Quality System), documenting Model Risk, golden evaluation accuracy, and HITL controls.
- **CSA Validation Summary & Part 11 / Annex 11 Compliance Matrix** covering enterprise AI assistants and automated KRI pipelines.
- **Pre-Prompt Zero-PHI Redaction & Compliance Scan Logs** (`modern-rwe-guidance redact` / `compliance-scan`) demonstrating technical privacy enforcement.
- **Human-Signed Final Essential Records** (`RG-05` MVRs, FULs, CAPAs) where accountable CRO personnel attest to primary-source verification rather than raw AI output.

## Verification & Audit-Readiness Checklist

- [ ] **Documented CoU & Risk Tier:** Every AI-assisted site ops workflow has an approved FDA 7-step credibility summary defining its exact Context of Use and residual risk controls.
- [ ] **Mandatory Zero-PHI Pre-Processing:** All text inputs pass deterministic offline redaction (`modern-rwe-guidance redact`) and contain zero HIPAA/GDPR identifiers before AI processing.
- [ ] **Deterministic Guardrails Active:** KRI calculations, RGL gates, and baseline safety keyword checks run deterministically rather than relying solely on probabilistic LLM judgment.
- [ ] **Human-in-the-Loop Sign-Off:** 100% of external deliverables (MVRs, FULs, sponsor briefs, CAPAs) undergo primary-source human verification and attributable signature.
- [ ] **No Unapproved Shadow AI:** Zero use of unvetted public chatbots or unauthorized call-recording bots across the study team; all enterprise endpoints covered by DPA and CSA records.
