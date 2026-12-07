# Monitoring Visit Report (MVR) — {{STUDY_ID}} / {{SITE_ID}}

- **Status:** Draft
- **PHI_CHECK:** REDACTED (Zero patient names, MRNs, DOBs, or direct identifiers permitted)
- **Study ID:** {{STUDY_ID}}
- **Study Profile:** {{STUDY_PROFILE}}
- **Site ID:** {{SITE_ID}}
- **Visit Type:** Remote / Hybrid Risk-Based Monitoring Visit
- **Visit Date:** {{DATE}}
- **Report Date:** {{DATE}}
- **Author:** Lead Site Manager, Clinical Operations (CRO Matrix)
- **Reviewer:** Clinical Operations Lead (COL), Quality Reviewer
- **Active Protocol Version:** Version 1.0 (Effective Date: {{DATE}})
- **Active ICF / Waiver Version:** Version 1.0 (IRB Approval Date: {{DATE}})

{{POLICY_BANNER}}

## 1. Visit Objectives & Critical-to-Quality (CtQ) Scope (ICH E6(R3) Annex 2)

- Confirm continuous IRB/IEC approval, privacy authorization/waiver basis, and Delegation of Authority (DoA) currency.
- Verify targeted source-to-EDC integrity for primary eligibility, exposure, and endpoint data elements (risk-proportionate SDR/SDV).
- Reconcile all safety/pharmacovigilance signals (SAEs, ADRs, pregnancies, device deficiencies) against the Safety database within 24-hour escalation SLAs.
- Audit CDISC TMF Standard V1 Essential Records completeness in eISF/eTMF.

## 2. Objective Monitoring Findings (ALCOA++ Evidence Only)

| Domain | Objective Observation & Source Record Reviewed | Outcome | Reference / Subject IDs |
| --- | --- | --- | --- |
| Ethics & Privacy Basis | Reviewed IRB approval letter dated {{DATE}} and executed DUA/HIPAA basis in eISF (`RG-02.RT-01`). | Confirmed Compliant | Site eISF Binder |
| Delegation & Training | Verified DoA log (`RG-04.RT-04`) signed by PI prior to task performance; GCP certificates current. | Confirmed Compliant | Staff Initials / Roles |
| Eligibility & Source Integrity | Targeted review of sampled subjects (`SUBJ-001` to `SUBJ-005`) against EHR clinical notes and EDC fields. | Confirmed Compliant | `SUBJ-001`–`SUBJ-005` |
| EDC Query & Data Currency | Verified open queries (`0` queries > 30 days) and missing pages in EDC portal. | Confirmed Compliant | EDC Metric Snapshot |
| Pharmacovigilance Reconciliation | Cross-checked clinic encounter logs and site emails against Safety database case log (`0` unreported events). | Confirmed Compliant | PV Log {{DATE}} |

## 3. Protocol Deviations & Quality Escalations

- **New Protocol Deviations Identified:** None observed during targeted sample review on {{DATE}}.
- **Safety / PV Escalations Required:** None; all reviewed clinical events reconciled with Safety database.

## 4. Action Item Tracker (Assigned Owner & Target Due Date)

| Action ID | Finding / Required Action | Owner Role | Target Due Date | Verification Method |
| --- | --- | --- | --- | --- |
| AI-01 | File signed Visit Confirmation & Follow-Up Letter in eTMF (`RG-05.RT-01`) | Senior Site Manager (CRO) | {{DUE_DATE_7D}} | eTMF filing check |
| AI-02 | Confirm monthly query resolution cadence remains < 14 days | Site Study Coordinator (Site) | {{DUE_DATE_14D}} | EDC Aging Report |

## 5. Attribution & Sign-Off

- **Prepared By:** Lead Site Manager, Clinical Operations | Date: {{DATE}}
- **Reviewed By:** Clinical Operations Lead (COL) | Date: {{DATE}}
