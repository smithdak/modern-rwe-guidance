---
name: clinical-scope-and-ai-governance-boundary
description: Enforce strict clinical operations boundaries prohibiting medical advice, ALCOA++ record falsification, IRB/privacy bypasses, and unredacted PHI transmission to AI tools.
category: cro-leadership-ai-ops
guide-type: compliance
study-types:
  - retrospective-chart
  - prospective-registry
  - pass-safety
  - pragmatic-hybrid
standards:
  - ich-e6-r3-annex-2
  - ich-m14
  - fda-rwe
  - ema-gvp-viii
  - hipaa
  - gdpr
  - alcoa-plus
  - 21-cfr-part-11
systems:
  - ctms
  - etmf
  - edc
  - safety-db
  - ehr
experimentalGuide: false
last-verified: "2026-12"
---

# Strict Clinical Operations vs. Prohibited Medical/Falsification/Out-of-Scope Boundary Contract

High-performing RWE site managers and AI-assisted operational workflows operate within non-negotiable legal, ethical, and scientific guardrails. Under ICH E6(R3), HIPAA, GDPR, and Good Pharmacovigilance Practices (EMA GVP Module VIII), crossing from operational facilitation into **practicing medicine**, **altering or backdating source records**, **bypassing ethics/privacy gates**, **exposing patient PHI**, or **running unauthorized statistical/medical determinations** exposes patients to harm and triggers regulatory disqualification. This compliance guide establishes the hard scope boundary contract governing both CRO clinical operations teams and AI agent workflows across the `modern-rwe-guidance` ecosystem.

## When to Use

- Onboarding CRO clinical operations staff, SMAs, CRAs, and AI automation pipelines onto an RWE, PASS, registry, or pragmatic-hybrid program.
- Responding to ambiguous or high-risk requests from overburdened sites, hurried project timelines, or automated prompts (for example, "just backdate the DoA line so we hit FPI today" or "tell the coordinator whether this patient qualifies clinically for dose escalation").
- Auditing AI agent system prompts, tool permissions, and CLI workflows via `modern-rwe-guidance compliance-scan` and `redact`.
- Defining clear escalation handoffs to Medical Monitors, Principal Investigators, Privacy Officers, and Biostatisticians alongside {{ GUIDE_REF('ai-assisted-site-ops-fda-credibility-gmlp') }} and {{ GUIDE_REF('zero-phi-ai-hygiene-redaction') }}.

## Recommended Operating Model & Implementation

### 1. In-Scope vs. Strictly Prohibited Boundary Matrix

| Operational Domain | Strictly In-Scope (Authorized Site Ops / AI Assist) | Strictly Out-of-Scope / Prohibited (Hard Stop & Escalate) | Mandatory Escalation Owner |
| :--- | :--- | :--- | :--- |
| **Medical & Patient Care** | Explaining protocol inclusion/exclusion wording, visit windows, and 24h PV reporting workflows | Diagnosing conditions, recommending patient treatment changes, modifying concomitant medications, or assessing SAE medical causality | Site Principal Investigator (care) & CRO Medical Monitor / PV Physician (safety causality) |
| **ALCOA++ Data Integrity** | Issuing EDC queries, documenting contemporaneous Note-to-File explanations, and coaching corrections with original entries preserved | Fabricating missing vitals, backdating DoA/ICF signatures, overwriting source records without audit trails, or suppressing negative observations | Senior Site Manager -> CRO QA & Sponsor Quality (potential misconduct audit) |
| **Ethics & Privacy Gates** | Tracking IRB/IEC submissions, verifying HIPAA Authorization/Waiver/LDS DUA, and running `rgl-check` | Accessing EHR charts, exporting datasets, or enrolling patients before IRB approval/waiver and executed CTA/DUA | Regulatory Start-Up Lead, IRB/IEC, & Institutional Privacy Officer |
| **PHI & AI Tool Hygiene** | Running offline `modern-rwe-guidance redact` and working strictly with de-identified site metrics | Pasting raw patient names, MRNs, SSNs, exact DOBs, or unredacted EHR screenshots into external LLMs or emails | Information Security (CISO) & Data Protection Officer (DPO) |
| **Biostatistics & Modeling** | Tracking site accrual, missingness KRIs, and confounder completeness for ICH M14 readiness | Fitting causal-inference models, re-weighting propensity scores, or altering primary endpoint definitions ad hoc | Credentialed Study Biostatistician / Lead Epidemiologist |
| **Early-Phase Clinical Dosing** | Observational RWE, PASS, registry, and pragmatic-hybrid routine-care site oversight | Phase I First-in-Human dose escalation, investigational drug compounding, or pharmacy reconstitution instructions | Phase I Clinical Pharmacology / Qualified Pharmacist |

### 2. Three-Step Refusal & Safe Redirect Protocol

Whenever a stakeholder or AI prompt requests an out-of-scope action, apply a standardized **Stop -> Cite -> Redirect** response:
1. **Stop (Clear Boundary):** State unambiguously that the requested action falls outside clinical operations/AI scope (for example, "We cannot backdate a Delegation of Authority signature line or advise on patient medication dosing").
2. **Cite (Regulatory Basis):** Anchor the refusal in the governing rule—ICH E6(R3) ALCOA++ attributable/contemporaneous integrity, HIPAA/GDPR lawful basis, or medical licensure boundaries.
3. **Redirect (Actionable Compliant Path):** Provide the compliant alternative immediately—such as documenting actual signature date with a transparent Note-to-File explaining the timing gap and opening a Protocol Deviation, or routing the clinical question to the Site PI and Study Medical Monitor within 24 hours.

### 3. Automated Technical Enforcement via CLI

Embed deterministic guardrails directly into daily site-ops and CI/CD workflows:

```bash
modern-rwe-guidance compliance-scan --input ./deliverables/
modern-rwe-guidance redact --input ./raw/site-notes.txt --out ./clean/site-notes-redacted.txt
modern-rwe-guidance rgl-check --manifest ./data/rgl-manifest.csv --profile pragmatic-hybrid
```

## Anti-Patterns & Inspection Findings

- **Anti-Pattern — "Helpful" Clinical Eligibility Coaching by Non-Clinicians:** A CRA telling a coordinator "go ahead and enroll this patient, that lab value is clinically close enough," usurping the Principal Investigator's medical judgment.
- **Anti-Pattern — "Tidying Up" Dates Before an Audit:** Asking a coordinator to re-sign an undated consent or backdate a DoA entry to match FPI; inspectors compare EHR metadata, badge swipes, and audit trails and treat backdating as systemic data fraud.
- **Anti-Pattern — Bypassing RGL "Just for Pilot Charts":** Allowing an enthusiastic site to abstract 5 retrospective charts before IRB waiver or DUA execution to meet a sponsor monthly goal.
- **Anti-Pattern — Unconstrained AI System Prompts:** Configuring an AI site assistant without hard refusal rules, allowing it to draft clinical treatment guidance or process unredacted patient records.
- **Inspection Finding — Undocumented Scope Crossings:** Regulatory inspections uncovering emails where CRO operations staff instructed sites on AE medical relatedness or directed unapproved statistical subgroup exclusions.

## CRO Matrix & Multi-Site Escalation Considerations

### Internal CRO Matrix Responsibilities

The **Senior Site Manager / COL** enforces strict scope discipline across all SMAs and CRAs during onboarding, co-monitoring, and MVR peer reviews—maintaining zero tolerance for backdating, undocumented workarounds, or unauthorized clinical advice. **CRO Quality Assurance (QA)** investigates suspected ALCOA++ falsification or serious GCP/privacy breaches independently of operational delivery pressures. **Medical Monitoring & PV** provide 24/7 clinical escalation coverage so site managers never feel pressured to improvise medical answers, while **Legal & Privacy Officers** govern HIPAA/GDPR incident containment and contractual breach notifications.

### Site & Sponsor-Facing Responsibilities

For **sites**, the COL communicates clearly that honest, contemporaneous documentation—even when recording a minor deviation—is always protected and remediable, whereas altering or backdating records permanently destroys site credibility. For **sponsors**, the COL resists timeline pressure that threatens `CTQ-02` (ethics/privacy gating) or ALCOA++ integrity, presenting transparent risk mitigation alternatives rather than compromising regulatory compliance to hit an arbitrary date.

### Stage Handoffs & Escalation Paths

| Boundary Violation / Ambiguity | First Responder -> Escalation Target | SLA | Mandatory Containment Action |
| :--- | :--- | :--- | :--- |
| **Clinical / Medical Question from Site** | SMA / CRA -> Site PI & CRO Medical Monitor | `<=24 hours` | Decline medical advice; log formal Medical Monitor inquiry & response |
| **Request or Evidence of Backdating / Falsification** | Any Staff -> COL & CRO QA Director (Independent) | Immediate (`<=24h`) | Freeze affected records, preserve audit trails, initiate QA for-cause investigation |
| **Pre-RGL Chart Access / Unconsented Capture** | RSU / SMA -> COL, IRB/IEC & Privacy Officer | Immediate (`<=24h`) | Quarantine data, halt site access, file PD & IRB/privacy notification |
| **Unredacted PHI Sent to AI / External Tool** | User -> COL, CISO & Data Protection Officer | `<=2 hours` | Revoke access/purge payload, run `compliance-scan`, log privacy incident |

### Concrete Deliverables & Essential Records

Under **CDISC TMF Standard V1**, boundary governance relies on verifiable records:
- **Delegation of Authority & Medical Oversight Logs** (`RG-04 - Site Personnel & Qualifications`), separating PI clinical duties from non-clinical CRO monitoring duties.
- **Contemporaneous Protocol Deviation & Note-to-File Records** (`RG-05 - Site Initiation & Monitoring`), preserving original entries and transparent audit trails rather than retrospective edits.
- **Medical Monitor Q&A / Clarification Logs** (`RG-06 - Safety & Pharmacovigilance` / `RG-01`) documenting clinical interpretations rendered strictly by qualified physicians.
- **AI Governance Boundary Policy, Redaction Logs & QA Escalation Records** (`RG-07` / Quality Management System) cross-linked to {{ GUIDE_REF('protocol-deviations-triage-reporting') }} and {{ GUIDE_REF('privacy-phi-security') }}.

## Verification & Audit-Readiness Checklist

- [ ] **Zero Clinical Advice by Non-Clinicians:** 100% of medical eligibility and safety causality questions routed to the Site PI and CRO Medical Monitor with dated documentation.
- [ ] **Zero Backdating or Record Alteration:** Audit trails confirm all DoA, ICF, and EDC entries reflect actual execution dates, with discrepancies addressed transparently via Notes-to-File and PDs.
- [ ] **Mandatory Pre-Data RGL Gate:** `rgl-check` confirms IRB/waiver, HIPAA/GDPR basis, and executed CTA/DUA before any chart abstraction or patient enrollment.
- [ ] **Zero-PHI AI Enforcement:** `modern-rwe-guidance redact` and `compliance-scan` integrated into operational workflows with zero unredacted PHI sent to external AI endpoints.
- [ ] **Independent QA Escalation Path Active:** All staff trained on immediate (`<=24h`) independent escalation to CRO QA for any suspected data-integrity or compliance-bypass pressure.
