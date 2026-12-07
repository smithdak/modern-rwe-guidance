# RBQM, KRIs, QTLs & Operational Analytics Playbook

## 1. Quality-by-Design (QbD) & Critical-to-Quality (CtQ) Architecture (ICH E6(R3) Annex 2)

Risk-Based Quality Management (RBQM) anchors oversight to **six RWE Critical-to-Quality (CtQ) factors**:
1. **CTQ-01 Eligibility & Cohort Integrity:** Accurate patient selection and index-date ascertainment aligned with protocol/SAP.
2. **CTQ-02 Ethics & Privacy Authorization:** Valid IRB/IEC approval/waiver and HIPAA/GDPR basis prior to data capture (`rgl-check`).
3. **CTQ-03 Pharmacovigilance & Safety Reporting:** 24-hour escalation of SAEs, ADRs, pregnancies, and device deficiencies (`pv-triage`).
4. **CTQ-04 RWD Provenance & Fit-for-Purpose Capture:** Traceable EHR/claims/DHT lineage, query SLAs, and CSA validation.
5. **CTQ-05 Essential Records & Inspection Story:** Contemporaneous CDISC TMF V1 completeness (`>= 90%–95%`).
6. **CTQ-06 Proportional Monitoring & CAPA Closure:** Centralized KRI/QTL telemetry driving targeted interventions and timely CAPA effectiveness checks.

## 2. Profile-Calibrated KRI & QTL Thresholds (`kri-report`)

Run `modern-rwe-guidance kri-report <tracker.csv> --format markdown` weekly to calculate site-level Amber/Red flags and study-level Quality Tolerance Limits (QTLs):

| KRI / QTL Metric | `retrospective-chart` (Amber / Red) | `prospective-registry` (Amber / Red) | `pass-safety` (Amber / Red) | `pragmatic-hybrid` (Amber / Red) |
| --- | --- | --- | --- | --- |
| **Enrollment Attainment (%)** | `< 75%` / `< 50%` | `< 70%` / `< 45%` | `< 75%` / `< 50%` | `< 75%` / `< 50%` |
| **Open Queries (Count)** | `>= 15` / `>= 30` | `>= 12` / `>= 25` | `>= 8` / `>= 18` | `>= 10` / `>= 22` |
| **Queries `> 30` Days** | `>= 3` / `>= 8` | `>= 2` / `>= 6` | `>= 1` / `>= 4` | `>= 2` / `>= 5` |
| **Overdue Action Items** | `>= 2` / `>= 5` | `>= 2` / `>= 4` | `>= 1` / `>= 3` | `>= 2` / `>= 4` |
| **eTMF Completeness (%)** | `< 90%` / `< 80%` | `< 92%` / `< 85%` | `< 95%` / `< 88%` | `< 92%` / `< 85%` |
| **Major PDs (Count)** | `>= 1` / `>= 3` | `>= 1` / `>= 3` | `>= 1` / `>= 2` | `>= 1` / `>= 3` |
| **Activation Cycle (Days)** | `>= 45` / `>= 75` | `>= 60` / `>= 90` | `>= 60` / `>= 90` | `>= 60` / `>= 90` |
| **Days Since Last Enrollment** | `>= 21` / `>= 45` | `>= 30` / `>= 60` | `>= 30` / `>= 60` | `>= 25` / `>= 50` |
| **Study QTL: Max % Red Sites** | `15%` Amber / `25%` Red | `15%` Amber / `25%` Red | `10%` Amber / `20%` Red | `15%` Amber / `25%` Red |

## 3. Translating KRI Signals into Actionable Sponsor QBRs

- **Avoid vanity metrics:** Do not report raw site counts activated without showing pro-rata accrual velocity, median `activation_days`, and `%` of sites in `RED` vs. QTL bounds.
- **Pair every `RED` KRI or QTL breach with a Root Cause & Owner:** When `maxRedSitesPctRed` is breached, initiate a study-level Risk Assessment & Categorization Tool (RACT) re-scoring and present a consolidated Rescue/Slot-Reallocation Plan at the Sponsor Quarterly Business Review (QBR).
- **Site Payment & Holdback Controls:** Tie milestone invoices to verified EDC clean-data lock (`0` queries `> 30d` and complete eTMF filing) so financial incentives reinforce data hygiene.
