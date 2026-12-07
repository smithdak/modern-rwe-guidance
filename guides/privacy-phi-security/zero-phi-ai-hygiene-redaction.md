---
name: zero-phi-ai-hygiene-redaction
description: Zero-PHI AI usage protocol and deterministic pre-prompt redaction workflows for RWE site managers using the modern-rwe-guidance CLI prior to LLM or automation tasks.
category: privacy-phi-security
guide-type: automation
study-types:
  - retrospective-chart
  - prospective-registry
  - pass-safety
  - pragmatic-hybrid
standards:
  - hipaa
  - gdpr
  - ich-e6-r3-annex-2
  - fda-rwe
systems:
  - ctms
  - etmf
  - edc
  - safety-db
experimentalGuide: false
last-verified: "2026-12"
---

# Zero-PHI AI Usage Protocol & Deterministic Pre-Prompt Redaction Workflows for Site Managers

Generative AI and local agentic tools dramatically accelerate RWE site operations—drafting Monitoring Visit Report (MVR) narratives, synthesizing Actionable Follow-Up Letters (FULs), structuring Root Cause Analyses, and summarizing multi-site KRI bottlenecks. However, pasting unredacted Protected Health Information (PHI), European personal health data, or confidential investigator/sponsor details into an external or unapproved LLM violates HIPAA, GDPR, CRO Master Services Agreements, and site DUAs. This automation guide establishes a **Zero-PHI AI Usage Protocol** built around deterministic, offline-first pre-prompt redaction and compliance scanning using `modern-rwe-guidance`.

## When to Use

Enforce this protocol **every single time** a Senior Site Manager, SMA, or CRA prepares site correspondence, monitoring notes, query logs, or safety summaries for AI-assisted drafting, classification, or reporting:

- **Pre-MVR & Pre-FUL Drafting:** Before feeding raw site call notes, visit observations, or email threads into an AI drafting assistant.
- **Safety & Correspondence Triage:** When screening unstructured site emails for hidden Adverse Event / SAE triggers prior to escalating to Pharmacovigilance (`pv-triage`).
- **CAPA & Escalation Synthesis:** When summarizing multi-site protocol deviations or query trends for Sponsor Quarterly Business Reviews (QBRs).
- **Repository & Tracker Hygiene Audits:** Before committing operational trackers, templates, or example documentation into shared folders or version-controlled workspaces.

Pair this workflow with {{ GUIDE_REF('privacy-phi-security') }} for three-zone boundary governance, {{ GUIDE_REF('ai-assisted-site-ops-fda-credibility-gmlp') }} for human-in-the-loop AI accountability, and {{ GUIDE_REF('clinical-scope-and-ai-governance-boundary') }} for strict scope limits.

## Recommended Operating Model & Implementation

### 1. The Four-Step Deterministic Zero-PHI AI Pipeline

Never rely on manual "eyeball redaction" or ask an external LLM to *"please ignore any patient names"*—sending PHI to an external model endpoint *is* the unauthorized disclosure. Instead, enforce a strictly local, deterministic gate **before** any text enters an AI prompt:

| Pipeline Step | Tool / Control | Deterministic Action | Failure Mode Prevented |
| :--- | :--- | :--- | :--- |
| **Step 1: Local Staging** | Offline local workspace (`.mrgrc` `telemetry: false`) | Place raw site notes in a restricted local staging folder; verify zero cloud sync | Accidental auto-upload of unredacted notes to consumer cloud drives |
| **Step 2: Deterministic Redaction** | `modern-rwe-guidance redact` | Replaces direct identifiers, MRNs, full DOBs, SSNs, phones, emails, street addresses with typed tokens (`[REDACTED_NAME]`, `[REDACTED_MRN]`, `[REDACTED_DOB]`, `[REDACTED_SSN]`) | Human oversight missing buried identifiers in long email threads |
| **Step 3: Compliance Gate Scan** | `modern-rwe-guidance compliance-scan` | Scans sanitized output + checks for unredacted quasi-identifiers, scope violations, or superseded regulatory claims | Residual PHI or prohibited clinical/ALCOA manipulation requests |
| **Step 4: Approved AI Execution & Human Verification** | Enterprise-approved BAA/DPA LLM or local model | Run drafting/summarization on tokenized text only; human SMA/CRA verifies clinical/regulatory accuracy before CTMS/eTMF entry | Hallucinated timelines, fabricated compliance claims, or unverified numbers |

### 2. Canonical Tokenization & CLI Workflow

The `modern-rwe-guidance redact` command maps detected identifier classes deterministically to standardized HIPAA-aligned tokens (defined in `standards-data/hipaa-identifiers.json`) so downstream AI assistants retain full clinical and operational context without seeing identifiable data:

```bash
# 1. Deterministically redact a raw site monitoring call note offline
modern-rwe-guidance redact \
  --input ./staging/site-104-raw-notes.txt \
  --output ./staging/site-104-clean-notes.txt

# 2. Verify zero residual PHI or compliance red flags in the cleaned file
modern-rwe-guidance compliance-scan \
  --dir ./staging/site-104-clean-notes.txt \
  --profile prospective-registry

# 3. Run deterministic PV signal screening on cleaned site correspondence (offline regex/rules)
modern-rwe-guidance pv-triage --dir ./staging/site-104-clean-notes.txt
```

Notice the operational clarity preserved by typed tokens:
- Instead of raw patient names -> `[REDACTED_NAME]` (or pseudonymous Study Subject ID `P-042`).
- Instead of facility medical record or account digits -> `[REDACTED_MRN]` / `[REDACTED_ACCOUNT]`.
- Instead of exact dates of birth -> `[REDACTED_DOB]` (or age/year if allowed under protocol).
- Instead of street addresses or 9-digit ZIPs -> `[REDACTED_ADDRESS]`.
- Instead of direct telephone, fax, or email contacts -> `[REDACTED_PHONE]`, `[REDACTED_FAX]`, `[REDACTED_EMAIL]`.

### 3. Enterprise LLM & Workspace Configuration Guardrails

1. **Zero Training / Zero Retention Agreements:** Only use AI endpoints covered by an executed enterprise Business Associate Agreement (BAA) under HIPAA and Data Processing Agreement (DPA) under GDPR with **zero-data-retention / no model training** terms—and **still** apply pre-prompt redaction as Defense-in-Depth.
2. **Offline-First Telemetry Lock:** Ensure `.mrgrc` sets `"telemetry": false` and `DISABLE_TELEMETRY=1` is active in shell profiles so local CLI workflows never emit outbound network calls.
3. **Never Re-Identify Inside AI Outputs:** Re-insert Study Subject IDs (if needed for internal site trackers) only *after* AI drafting completes, and never re-insert direct patient names into CRO/Sponsor operational records.

## Anti-Patterns & Inspection Findings

- **Manual "Find-and-Replace" Before Pasting into Chatbots:** Relying on memory to delete a patient's name while overlooking a hospital medical record number, birth date, or phone number buried in an email signature or forwarded chain.
- **Using Free/Consumer AI Accounts for Work Notes:** Pasting site feasibility metrics, investigator CVs, or patient recruitment bottlenecks into uncontracted public web chatbots whose terms permit prompt logging or human review.
- **Stripping Context Blindly Without Typed Tokens:** Deleting dates and identifiers inconsistently so the AI hallucinates timelines or merges two separate subjects' adverse events into one narrative.
- **Using AI to Fabricate or Backdate ALCOA++ Records:** Asking an LLM to "generate a monitoring visit report for a visit that hasn't happened yet" or "backfill missing source notes"—a critical fraud/data-integrity violation strictly prohibited by `clinical-scope-and-ai-governance-boundary`.
- **Committing Synthetic Test Fixtures Containing Realistic Identifiers:** Writing test scripts or training decks with plausible SSNs, real-format phone numbers, or real investigator names that trigger enterprise DLP alarms.

## CRO Matrix & Multi-Site Escalation Considerations

- **Standardizing Team Hygiene Across SMAs/CRAs:** Integrate `modern-rwe-guidance compliance-scan` into weekly file-hygiene checks across regional monitoring pods before MVRs and FULs enter CTMS/eTMF review.
- **Handling Accidental External AI Exposure:** If a team member inadvertently pastes unredacted PHI or confidential sponsor IP into an unapproved external AI service, treat it as a reportable privacy and security incident: notify the CRO CISO, Privacy Officer/DPO, and Line Manager within `4 hours`, capture exact prompt/timestamp logs for impact assessment, and initiate sponsor/site notification per CTA/DPA terms.
- **Sponsor Transparency:** When sponsor governance committees audit CRO AI usage under FDA AI Credibility / Good Machine Learning Practice (GMLP) expectations, present the deterministic pre-prompt redaction pipeline and human-in-the-loop sign-off SOP as verifiable technical controls.

## Verification & Audit-Readiness Checklist

- [ ] **Offline Redaction Tooling Verified:** Team workstations run `modern-rwe-guidance redact` and `compliance-scan` locally with `"telemetry": false` confirmed in `.mrgrc`.
- [ ] **Zero Direct Identifiers in Prompts:** 100% of site correspondence, call notes, and query exports pass `compliance-scan` before any AI-assisted drafting.
- [ ] **Enterprise AI Governance Alignment:** Any approved AI endpoint holds signed InfoSec/Privacy clearance (BAA/DPA, zero retention) and is limited to permitted operational tasks.
- [ ] **Human-in-the-Loop Sign-Off:** Every AI-assisted MVR, FUL, or CAPA draft is independently verified against authoritative source/CTMS facts by the accountable SMA/CRA.
- [ ] **Clean Training & Test Fixtures:** All internal templates and synthetic examples use abstract tokens (`[REDACTED_MRN]`, `[REDACTED_DOB]`) with zero false-positive PHI patterns.
