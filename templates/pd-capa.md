# Protocol Deviation & CAPA Record — {{STUDY_ID}} / {{SITE_ID}}

- **Status:** Draft
- **PHI_CHECK:** REDACTED
- **Study ID:** {{STUDY_ID}}
- **Study Profile:** {{STUDY_PROFILE}}
- **Site ID:** {{SITE_ID}}
- **Event / Detection Date:** {{DATE}}
- **Author:** Lead Site Manager, Clinical Operations
- **Reviewer:** Clinical Operations Lead (COL), Quality Assurance
- **Active Protocol Version:** Version 1.0 (Effective Date: {{DATE}})
- **Active ICF / Waiver Version:** Version 1.0 (IRB Approval Date: {{DATE}})

{{POLICY_BANNER}}

## 1. Protocol Deviation Classification (CtQ-Linked)

- **Deviation Category:** Important (Impacts ICH E6(R3) Annex 2 Critical-to-Quality factor)
- **Objective Description:** Site staff completed electronic data abstraction for two enrolled subjects (`SUBJ-011`, `SUBJ-012`) prior to Principal Investigator signature on the updated Delegation of Authority line (`RG-04.RT-04`) dated {{DATE}}.
- **Immediate Containment:** Abstraction pause applied on {{DATE}}; Principal Investigator retroactively verified subject eligibility and source accuracy via contemporaneous documented review note (zero backdating).

## 2. Root Cause Analysis (5-Whys)

1. **Why did un-delegated abstraction occur?** The newly hired data abstractor received EDC login credentials before DoA filing confirmation.
2. **Why were EDC credentials provisioned early?** User-access request relied on verbal confirmation rather than eISF `RG-04.RT-04` filing verification.
3. **Systemic Root Cause:** Missing automated pre-provisioning gate linking EDC account activation to verified DoA line signature in eTMF.

## 3. Corrective and Preventive Action (CAPA) Plan

| Action ID | Type | Specific Action | Owner | Target Due Date |
| --- | --- | --- | --- | --- |
| CAPA-C1 | Corrective | Complete PI contemporaneous source review attestation for `SUBJ-011` and `SUBJ-012` and file signed DoA in eTMF (`RG-04.RT-04`). | Principal Investigator (Site) | {{DUE_DATE_7D}} |
| CAPA-P1 | Preventive | Implement mandatory eISF DoA verification check inside SSU/DM user-access checklist prior to granting EDC production credentials across all sites. | Lead Site Manager & Data Management (CRO) | {{DUE_DATE_14D}} |

## 4. Measurable Effectiveness Check

- **Verification Metric:** 100% of newly onboarded site personnel across the next two monitoring cycles (`30 days` and `60 days` post-CAPA) have a signed, dated DoA entry filed in eTMF prior to first EDC audit-trail timestamp.
- **Effectiveness Check Owner:** Clinical Operations Lead (CRO) | **Target Evaluation Date:** {{DUE_DATE_30D}}
