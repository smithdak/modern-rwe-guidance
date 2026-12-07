# ALCOA++ Monitoring Visit Reports (MVRs) & SLA-Driven Follow-Up Letters (FULs)

## 1. Risk-Proportionate Remote & Hybrid Visit Execution (ICH E6(R3) Annex 2)

For RWE studies (`retrospective-chart`, `prospective-registry`, `pass-safety`, `pragmatic-hybrid`), remote centralized review paired with targeted on-site or screen-share Source Data Review (SDR) replaces legacy travel-heavy 100% SDV:

| Monitoring Focus Area | Remote Pre-Visit Prep (T-5 Days) | During Visit / Screen-Share Review | Required Evidence in MVR |
| --- | --- | --- | --- |
| **Ethics & Privacy Currency** | Pull eTMF status for `RG-02.RT-01`, `RG-02.RT-02`, `RG-02.RT-03`, `RG-03.RT-02` | Confirm active IRB approval date, current ICF/waiver version used for recent enrollments | Exact IRB approval date, version numbers, zero-lapse statement |
| **Delegation & Qualifications** | Export active EDC user roster & compare against `RG-04.RT-04` DoA log | Verify PI signed/dated each staff delegation line *prior* to first EDC audit-trail entry | Staff role alignment & exception log (PD trigger if un-delegated) |
| **CtQ Source Integrity (Targeted SDR/SDV)** | Run `kri-report` & select risk-weighted sample (e.g., first 3–5 subjects + `10%–20%` random/outlier sample) | Verify eligibility criteria, index drug/device exposure date, and primary endpoint against EHR source | List coded `SUBJ` IDs reviewed, exact fields verified, and discrepancy resolution |
| **Data Currency & Query Aging** | Export EDC open queries (`> 14d`, `> 30d`) and missing-page metrics | Walk through aged queries live with coordinator; clear root-cause bottlenecks | Exact count of open queries & `> 30d` aging at visit date |
| **24h Pharmacovigilance Reconciliation** | Run `pv-triage` on sanitized site logs/correspondence; pull Safety DB listing | Cross-check clinic encounter logs and hospitalizations against EDC AE/SAE pages & Safety DB | Explicit statement confirming `0` unreported events or Safety Case IDs logged |

## 2. ALCOA++ Authoring Standard for MVRs

Every statement in an MVR must withstand a regulatory inspection (`FDA BIMO`, `EMA`, `MHRA`) years after visit completion:

- **Avoid vague prose:** Never write *"Site staff are doing a great job and charts looked clean."*
- **Write objective ALCOA++ observations:** *"Reviewed EHR outpatient oncology notes and EDC Eligibility/Index Exposure forms for coded subjects `SUBJ-101`, `SUBJ-104`, and `SUBJ-109` via secure view-only EHR screen-share on `2026-12-06`. Verified documented diagnosis date, index regimen start date, and signed eConsent `v2.0` (`IRB approved 2026-06-20`) prior to data abstraction. Zero eligibility discrepancies identified; `2` missing baseline lab units queried in EDC (`Q-441`, `Q-442`)."*

## 3. Monitoring & Reporting SLAs

| Milestone | Standard SLA | Escalation Trigger |
| --- | --- | --- |
| **Pre-Visit Confirmation Letter** | `>= 10` business days prior to scheduled visit (or `5` days for targeted rescue call) | Missing PI/CRC confirmation at T-3 days |
| **MVR First Draft Submission** | Within **5 business days** of visit end date | `> 5` business days overdue -> COL notification |
| **Reviewer QA & Final MVR Approval** | Within **10 business days** of visit end date | Unresolved ALCOA++ gaps or missing PV reconciliation |
| **Follow-Up Letter (FUL) Issuance** | Within **5 business days** of visit end date (aligned with MVR observations) | Delayed FUL blocks site accountability tracking |
| **Site FUL Action Closure** | `14` calendar days for routine items; `24 hours` for any PV/safety gap | `>= 2` overdue action items triggers `AMBER/RED` KRI escalation |

## 4. Zero-PHI & Zero-Placeholder Verification

Before routing an MVR or FUL to the Clinical Operations Lead (COL):
1. Ensure every action item has **one named role owner**, **one specific calendar due date**, and **concrete closure evidence**.
2. Run `modern-rwe-guidance compliance-scan <file> --format markdown` to confirm zero exposed HIPAA identifiers, zero unflagged safety triggers, zero backdating cues, and zero unfinished template tokens.
