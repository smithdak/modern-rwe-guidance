---
name: privacy-phi-security
description: Clinical data privacy architecture for RWE site management integrating HIPAA, GDPR Articles 6/9, ICH E6(R3) confidentiality controls, and Zero-PHI AI operational hygiene.
category: privacy-phi-security
guide-type: overview
study-types:
  - retrospective-chart
  - prospective-registry
  - pass-safety
  - pragmatic-hybrid
standards:
  - hipaa
  - gdpr
  - ich-e6-r3-annex-2
  - cdisc-tmf-v1
systems:
  - ctms
  - etmf
  - edc
  - ehr
  - econsent
experimentalGuide: false
last-verified: "2026-12"
---

# Clinical Data Privacy Architecture for RWE Site Management

Real-World Evidence operations handle clinical records generated for routine healthcare delivery—meaning every site monitoring interaction, feasibility exchange, chart abstraction workflow, and EHR linkage carries elevated risk of unauthorized Protected Health Information (PHI) or Special Category Personal Data exposure. Unlike randomized trials that isolate study visits behind dedicated research workflows, RWE site managers routinely troubleshoot source EHR notes, pathology uploads, claims tokens, and safety narratives where direct patient identifiers are natively embedded. A defensible privacy architecture enforces **Privacy by Design** across legal pathways, technical pseudonymization, eTMF filing boundaries, and Zero-PHI AI tooling.

## When to Use

Apply this architectural overview when designing or governing privacy controls across any RWE study lifecycle stage:

- **Protocol & Country Strategy:** When mapping whether US sites operate under HIPAA Authorization, IRB Waiver, Limited Data Set (LDS), or Safe Harbor de-identification, and whether EU/UK sites rely on GDPR Article 6/9 scientific research or public-interest safety bases.
- **Site Start-Up & RGL Gating:** Before granting production EDC access, chart-abstraction rights, or EHR/claims linkage activation (`RG-02.RT-03`, `RG-03.RT-02`).
- **Remote Monitoring & Site Correspondence:** Whenever CRAs/SMAs review screen-shared EHR records, triage safety narratives, or audit local eISFs vs. central eTMFs.
- **AI-Assisted Operations:** Before any site manager uses local or enterprise AI tools to summarize Monitoring Visit Reports (MVRs), Follow-Up Letters (FULs), or CAPAs.

Dive deeper into regional and technical controls using {{ GUIDE_REF('hipaa-authorization-waiver-lds-safeharbor') }}, {{ GUIDE_REF('gdpr-cross-border-clinical-privacy') }}, and {{ GUIDE_REF('zero-phi-ai-hygiene-redaction') }}.

## Recommended Operating Model & Implementation

### 1. RWE Privacy Pathway Selection Matrix

Every site's legal permission to disclose or process RWD must match the exact data payload leaving the clinical institution:

| Study Archetype | US HIPAA Typical Basis | EU/UK GDPR Typical Basis | Permitted Site Output Payload | Mandatory Essential Record (`CDISC TMF V1`) |
| :--- | :--- | :--- | :--- | :--- |
| **Retrospective Chart Review** | IRB Waiver of Authorization (`45 CFR 164.512(i)`) or LDS + DUA | Art. 6(1)(e)/(f) + Art. 9(2)(j) Scientific Research (or national exemption) | Coded/pseudonymized eCRF variables or Limited Data Set (dates/5-digit ZIP only) | `RG-02.RT-01` (Waiver) + `RG-02.RT-03` + `RG-03.RT-02` (DUA/DPA) |
| **Prospective Registry** | Signed HIPAA Authorization combined with or separate from ICF | Explicit Consent (Art. 6(1)(a) + Art. 9(2)(a)) or Public Interest (member-state law) | Pseudonymized longitudinal clinical + ePRO records keyed by Subject ID | `RG-02.RT-02` (ICF) + `RG-02.RT-03` (HIPAA Auth) |
| **PASS (Safety / Regulatory)** | HIPAA Authorization, IRB Waiver, or Public Health Authority exception | Legal Obligation / Public Health Safety (`Art. 6(1)(c)/(e)` + `Art. 9(2)(i)`) | Coded safety & exposure data + 24h SAE/ADR narratives (direct identifiers redacted) | `RG-01.RT-02` (HMA-EMA) + `RG-02.RT-01` + `RG-03.RT-02` |
| **Pragmatic / Tokenized Hybrid** | Signed HIPAA Authorization explicitly covering PPRL & claims linkage | Explicit lawful basis + DPIA covering external linkage & cross-border transfers | One-way salted cryptographic tokens + coded EHR/ePRO payloads | `RG-02.RT-02`, `RG-02.RT-03`, `RG-03.RT-02` (DPA + SCCs if applicable) |

### 2. The Three-Zone Data Separation Principle

Site Managers enforce strict boundary separation across three operational zones so direct identifiers never leak into CRO or Sponsor repositories:

1. **Zone 1 — Site Clinical Care Boundary (Inside Covered Entity / Hospital Firewall):** Full direct identifiers (names, street addresses, full dates of birth, medical record numbers) remain exclusively inside the hospital EHR and the site's locked **Subject Identification Code List (SICL)** stored solely in the local eISF/site binder.
2. **Zone 2 — Study Research Boundary (EDC / eTMF / CTMS):** Only pseudonymized Subject IDs (e.g., `Site-104-P042`) and protocol-permitted variables (e.g., LDS dates under DUA or year-only/age-banded values under Safe Harbor) enter EDC, CTMS trackers, or central eTMF.
3. **Zone 3 — Operational & AI Workspace Boundary (Emails, MVRs, Summaries):** Zero direct or indirect patient identifiers are permitted in CRO emails, Monitoring Visit Reports, Follow-Up Letters, or AI prompts. Always run deterministic pre-flight redaction and compliance scans.

### 3. Deterministic CLI Privacy Gatekeeping

Operationalize continuous privacy hygiene across local study folders using the offline `modern-rwe-guidance` CLI:

```bash
# Scan monitoring reports, trackers, and correspondence for any of the 18 HIPAA identifiers or scope breaches
modern-rwe-guidance compliance-scan --dir ./site-104 --profile prospective-registry

# Deterministically redact text files prior to archiving or AI summarization
modern-rwe-guidance redact --input ./monitoring/draft-mvr.md --output ./monitoring/clean-mvr.md

# Verify privacy pathway Essential Records (HIPAA/DUA/IRB) before site activation
modern-rwe-guidance rgl-check --manifest ./regulatory/rgl-manifest.csv --profile retrospective-chart
```

## Anti-Patterns & Inspection Findings

- **Filing the Subject Identification Code List (SICL) in Central eTMF:** Uploading a site's patient-name-to-Subject-ID crosswalk into the sponsor/CRO eTMF immediately re-identifies the entire coded study dataset and breaches HIPAA/GDPR boundaries.
- **Unredacted Source Uploads for Adjudication or Monitoring:** Asking site coordinators to email or upload unredacted hospital discharge summaries, pathology reports, or ECG strips into EDC/eTMF without masking all 18 HIPAA identifiers.
- **Confusing "De-Identified" with "Limited Data Set":** Treating a dataset containing full service dates, birth dates, and 5-digit ZIP codes as HIPAA Safe Harbor "de-identified" without executing the mandatory Limited Data Set DUA (`45 CFR 164.514(e)`).
- **Emailing Raw Patient Details During Query or SAE Triage:** Coordinators typing patient initials, exact birth dates, or facility medical record numbers into unencrypted support tickets or Outlook threads.
- **Bypassing Privacy Gates with Unapproved Consumer AI Tools:** Pasting clinical monitoring notes or safety narratives into public cloud LLMs without institutional BAA/DPA coverage and deterministic pre-prompt redaction.

## CRO Matrix & Multi-Site Escalation Considerations

- **Immediate Breach Containment Protocol:** If a site accidentally sends unredacted PHI via email, EDC query text, or eTMF upload, the Site Manager must NOT forward the attachment further. Immediately notify the CRO Privacy/DPO Team, Quality Assurance, and Site Privacy Officer within `4 hours`, initiate hard deletion/quarantine of the misrouted file, and log an Important/Critical Protocol Deviation and security incident ticket.
- **Harmonizing Multi-Site Privacy Interpretations:** Academic medical center Privacy Boards frequently impose stricter redaction rules than community central IRBs. Document site-specific privacy conditions (e.g., *"Site 112 prohibits remote EHR screen-share; requires on-site SDR only"*) in the CTMS Site Profile so traveling CRAs do not trigger avoidable site friction.
- **Sponsor & Legal Escalation:** Route any sponsor request for additional quasi-identifiers (such as full birthdates or 9-digit ZIP codes) through Privacy/Legal Counsel before asking sites to alter extraction specs.

## Verification & Audit-Readiness Checklist

- [ ] **Authoritative Privacy Basis Verified:** Every active site has an executed HIPAA Authorization, IRB Waiver (`RG-02.RT-01` / `RG-02.RT-03`), or GDPR Art. 6/9 determination and DUA/DPA (`RG-03.RT-02`) verified via `rgl-check`.
- [ ] **Subject Crosswalk Isolation:** Subject Identification Code Lists (SICLs) reside exclusively inside the site's restricted eISF/firewall and are verified absent from the central sponsor/CRO eTMF.
- [ ] **Redaction SOP for Adjudication & Safety:** Site staff use verified masking workflows for any source packet uploaded for central endpoint adjudication or PV review.
- [ ] **Continuous Zero-PHI Scanning:** All MVRs, FULs, correspondence, and trackers pass `modern-rwe-guidance compliance-scan` prior to filing or AI assistance.
- [ ] **Breach & Incident Escalation Tested:** Site managers and CRAs know the `4-hour` internal privacy incident notification pathway and eTMF/EDC purge workflow.
