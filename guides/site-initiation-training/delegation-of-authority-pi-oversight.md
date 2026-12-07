---
name: delegation-of-authority-pi-oversight
description: "Managing Delegation of Authority (DoA) logs, training records, staff turnover, and verifiable Principal Investigator oversight in RWE studies under ICH E6(R3) and CDISC TMF Standard V1."
category: site-initiation-training
guide-type: compliance
study-types:
  - retrospective-chart
  - prospective-registry
  - pass-safety
  - pragmatic-hybrid
standards:
  - ich-e6-r3-annex-2
  - ich-m14
  - cdisc-tmf-v1
  - alcoa-plus
  - 21-cfr-part-11
systems:
  - etmf
  - ctms
  - edc
  - safety-db
experimentalGuide: false
last-verified: "2026-12"
---

# Delegation of Authority (DoA), Training Logs & Principal Investigator Oversight under ICH E6(R3)

Regulatory inspectors consistently treat Principal Investigator (PI) oversight and Delegation of Authority (DoA) integrity as non-negotiable Critical-to-Quality (CtQ) foundations, even in non-interventional Real World Evidence (RWE) studies. ICH E6(R3) Principles and Annex 2 reinforce that while a PI may delegate operational tasks—such as EHR chart abstraction, eCRF entry, or ePRO follow-up—the PI retains ultimate accountability for participant protection, data integrity, and protocol compliance. DoA governance fails when logs are treated as static start-up paperwork rather than living operational controls tied to system access and ongoing oversight evidence.

## When to Use

- Configuring electronic Delegation of Authority (eDoA) or validated hybrid paper/electronic DoA workflows for new observational, registry, PASS, or pragmatic studies.
- Auditing site readiness prior to Site Initiation Visit (SIV) completion or Regulatory Green Light (RGL) activation.
- Managing mid-study staff additions, role promotions (e.g., coordinator becoming abstractor), parental/medical leaves, or abrupt coordinator departures across high-volume site portfolios.
- Preparing PIs and site coordinators for Sponsor quality audits or FDA/EMA inspections regarding documented PI supervision.

## Recommended Operating Model & Implementation

### RWE-Adapted Task Delegation Taxonomy

Replace interventional clinical trial DoA task codes (which reference IMP randomization, drug accountability, and unblinding) with a clean, RWE-specific task matrix so duties match actual site operations:

| Task Code | Delegated RWE Activity | Eligible Roles | Mandatory Prerequisite Before PI Sign-Off |
| :--- | :--- | :--- | :--- |
| **T1** | Overall Study Oversight, Eligibility & Clinical Judgment Sign-Off | PI, Qualified Sub-I (MD/DO/NP/PA per local law) | Current CV, active clinical license, GCP/RWE training, protocol training |
| **T2** | Informed Consent / eConsent Discussion & Documentation | PI, Sub-I, Delegated Research Nurse / SC (per IRB & local law) | IRB-approved consent training + local statutory scope verification |
| **T3** | EHR Pre-Screening & Computable Phenotype Review | PI, Sub-I, SC, Clinic Data Analyst | Protocol eligibility training + HIPAA/GDPR access authorization |
| **T4** | Retrospective / Prospective Chart Abstraction & eCRF Entry | Sub-I, SC, Certified Chart Abstractor | Abstraction Manual training + IRR calibration pass + EDC training |
| **T5** | EDC Query Resolution (Administrative vs. Clinical Data) | SC/Abstractor (Admin); PI/Sub-I (Clinical Judgment) | EDC query workflow training (non-clinicians cannot alter clinical assessments) |
| **T6** | Safety / Adverse Event Identification & 24h PV Intake Submission | PI, Sub-I (Causality/Severity); SC (Initial Intake Entry) | PASS/PV safety reporting training; PI retains medical assessment duty |
| **T7** | eISF / Essential Records Maintenance & Site Close-Out Archiving | SC, Regulatory Coordinator | CDISC TMF Standard V1 site-file orientation |

### Contemporaneous Start/Stop Dates & System Access Synchronization

Every DoA entry must obey strict ALCOA++ chronological discipline:

1. **No Pre-Dated or Retroactive Delegation:** The PI must sign and date a staff member's delegation **on or before** the individual's `Start Date` for performing study tasks, and **never** before the individual has completed required protocol and system training.
2. **Access-to-DoA Coupling:** Data Management and IT provisioning teams must enforce a hard control: no user receives production EDC, eConsent, or safety portal write access until the SMA/CRA verifies a PI-signed DoA line item and logged training completion in CTMS/eTMF.
3. **Rapid Offboarding Protocol (<= 48 Hours):** When a site team member leaves or rotates off the study, the SC or PI must record an `End Date` on the DoA, and the CRO SMA/CRA must submit a system deactivation ticket within **48 hours** (24 hours for high-privilege roles) so dormant credentials cannot compromise 21 CFR Part 11 audit trails.
4. **Periodic Reconciliation:** Reconcile active EDC user lists against the current DoA log at every remote or hybrid monitoring touchpoint and before database lock (see {{ GUIDE_REF('alcoa-monitoring-visit-reports') }}).

### Concrete Evidence of Active PI Oversight (Beyond Signatures)

Inspectors cite "rubber-stamp PI oversight" when a PI signs the DoA at launch and the eCRF at close-out with zero interim supervision evidence. Establish four lightweight, auditable oversight habits suited to busy clinicians:

- **Monthly 15-Minute PI-SC Governance Huddle:** Documented via a brief 1-page PI Oversight Summary Log or email confirmation stored in the eISF/eTMF, reviewing enrollment pace, open queries, safety events, and protocol deviations.
- **Contemporaneous Safety & Eligibility Sign-Off:** PI or delegated Sub-I electronically signs clinical eligibility confirmation and causality assessments within **5 business days** of intake (or **24 hours** for expedited PASS serious events).
- **Quarterly Query & PD Review:** PI reviews and co-signs major Protocol Deviations and Root Cause Analysis / CAPA actions (see {{ GUIDE_REF('protocol-deviations-triage-reporting') }}).
- **Final Casebook Attestation:** PI signs completed eCRFs only after final query resolution, confirming data accuracy and completeness.

Run automated checks on site personnel matrices and Essential Records completeness via CLI:

```bash
modern-rwe-guidance compliance-scan ./site-014-eisf --category alcoa-quality --format markdown
```

## Anti-Patterns & Inspection Findings

- **Backdated PI Signatures ("Batch Catch-Up"):** A coordinator abstracts 40 charts in March, and the PI signs the DoA in May attempting to authorize March work retroactively. This is a critical ALCOA++ violation (Contemporaneous/Attributable failure) requiring formal Protocol Deviation logging and CAPA.
- **Unqualified Task Delegation:** Allowing a non-clinical chart abstractor to assign adverse event causality or confirm medical eligibility criteria without documented Sub-I/PI review.
- **Ghost Accounts in EDC:** Departed coordinators remaining "Active" in EDC for 6 months after leaving the clinic, creating audit-trail exposure during FDA or EMA inspection.
- **Blanket "All Tasks" Checkmarks:** Delegating every task (T1–T7) indiscriminately to every team member, including clinic receptionists or IT analysts, violating least-privilege principles.
- **Legacy Essential Document Filing:** Categorizing DoA and training logs using retired DIA TMF Zone/Artifact numbering instead of CDISC TMF Standard V1 Record Types (see {{ GUIDE_REF('cdisc-tmf-standard-v1-essential-records') }}).

## CRO Matrix & Multi-Site Escalation Considerations

DoA governance requires tight coordination between the site, the CRO SMA/CRA, Data Management, and Quality Assurance. The SMA/CRA owns monthly reconciliation of CTMS personnel rosters against eISF/eTMF DoA logs and EDC active user exports, while Data Management enforces the pre-provisioning DoA gate. If a site logs eCRF entries by an undelegated or untrained user, the SMA/CRA must issue an immediate EDC access freeze for that user within 24 hours, log a Major Protocol Deviation, require PI retrospective medical verification of affected entries (without altering original timestamps), and escalate to the CTM and Sponsor QA Lead if PI non-responsiveness exceeds **10 business days** (see {{ GUIDE_REF('site-initiation-training') }}).

## Verification & Audit-Readiness Checklist

- [ ] **RWE-Tailored DoA Template Active:** DoA task list reflects actual RWE duties (abstraction, eConsent, SoC capture, PV) with zero irrelevant IMP tasks.
- [ ] **Chronological Alignment Validated:** For 100% of active staff, `Training Date <= DoA PI Signature Date <= DoA Start Date <= First EDC/Source Entry Date`.
- [ ] **CVs & Licensure Current:** Signed/dated CVs and active clinical licenses filed in eTMF/eISF for PI and all Sub-Is per ICH E6(R3) Annex 2.
- [ ] **EDC User Reconciliation Clean:** Zero active EDC/eConsent/safety accounts exist for staff without an open DoA line item; departed staff deactivated within 48 hours.
- [ ] **Interim PI Oversight Evidenced:** Monthly/quarterly PI review logs, safety sign-offs, and PD acknowledgments are contemporaneously filed in the eISF.
- [ ] **CDISC TMF V1 Filing Complete:** DoA versions, training logs, and PI oversight records indexed accurately under CDISC TMF Standard V1 Essential Records.
