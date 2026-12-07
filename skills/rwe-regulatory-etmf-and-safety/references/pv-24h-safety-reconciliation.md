# 24-Hour Pharmacovigilance (PV) Triage & Reconciliation Playbook

## 1. RWE Safety Reporting Rules by Study Design (EMA GVP VIII & ICH E6(R3))

Safety obligations depend on whether data collection is primary (prospective) or secondary (retrospective):

- **Primary Data Collection (`prospective-registry`, `pass-safety`, `pragmatic-hybrid`):**
  - **24-Hour Escalation Clock:** Any **Serious Adverse Event (SAE)**, **Adverse Drug Reaction (ADR)**, **Adverse Event of Special Interest (AESI)**, **pregnancy / lactation exposure**, **medication error / misuse / overdose**, or **medical device deficiency / malfunction** (including events that *could* have led to serious injury) must be reported to the Study Safety Desk within **24 hours of site or CRO awareness**.
  - **Solicited vs. Unsolicited Reports:** Events collected via registry eCRFs or ePROs are treated as solicited; spontaneous emails or patient phone calls mentioning a drug/device reaction outside protocol fields are unsolicited and still trigger immediate 24h PV triage.
- **Secondary Data Use (`retrospective-chart`):**
  - Under EMA GVP Module VIII & FDA post-market safety rules, individual case safety reporting (`ICSR`) is generally **not** required for secondary use of pre-existing EHR/claims cohorts unless mandated by protocol or national law; however, **aggregate safety signal trends** discovered during chart review must be escalated per the Safety Management Plan (SMP).

## 2. Pre-Analysis `pv-triage` Screening Gate

Always scan site emails, call notes, and correspondence locally before authoring MVRs or weekly trackers:

```bash
modern-rwe-guidance pv-triage correspondence/ --format markdown
```

If `pv-triage` flags terms indicating hospitalization, death, life-threatening event, disability, congenital anomaly, ADR, pregnancy exposure, or device failure:
1. **Verify Awareness Timestamp (Day 0, Hour 0):** Record the exact date/time the CRO or site first became aware.
2. **Confirm Site Submission:** Verify whether the site submitted the SAE/ADR/Device form in EDC or direct Safety Portal and obtain the **Safety Case ID**.
3. **24h Escalation:** If missing or incomplete, call/email the PI & Study Coordinator immediately and escalate simultaneously to the CRO Pharmacovigilance Desk / QPPV and Clinical Operations Lead (COL).
4. **Never Delay for Causality or Missing Details:** Submit initial 24h notification with minimum valid case elements (identifiable coded patient, suspect product/device, event term, identifiable reporter) and follow up with discharge summaries later.

## 3. Routine EDC-to-Safety Database Reconciliation

At every monitoring cycle, interim cut, and site close-out:
- Reconcile **100% of SAE/ADR/AESI/pregnancy records** in EDC against the Sponsor/CRO Safety Database listing (verifying onset date, outcome, seriousness criteria, causality, and Safety Case ID).
- Resolve any discrepancy (`EDC yes / Safety DB no` or vice versa) within **5 business days** (or **24 hours** if an unreported SAE is uncovered).
- Document exact reconciliation outcome in Section 2 & 3 of the MVR (`Zero unreported events` or exact Case IDs reconciled).
