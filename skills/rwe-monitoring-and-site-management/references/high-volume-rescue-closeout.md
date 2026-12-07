# High-Volume Portfolio Oversight (15–60+ Sites), Rescue & Close-Out

## 1. Managing 15–60+ Active RWE Sites Without Burnout

A Senior Site Manager overseeing 15–60+ RWE sites cannot treat every site equally. Replace uniform calendar check-ins with **weekly KRI-tiered portfolio routing**:

```bash
modern-rwe-guidance kri-report trackers/site-portfolio-tracker.csv --format markdown
```

| KRI Risk Tier | Operational Cadence | Touchpoint Focus |
| --- | --- | --- |
| **RED** (`>= 1` Red KRI or `>= 3` Amber KRIs) | Weekly 30-min escalation huddle + bi-weekly targeted remote SDR | Immediate bottleneck triage, 30/60/90-day rescue plan, or formal PD/CAPA containment |
| **AMBER** (`1–2` Amber KRIs, zero Red) | Bi-weekly 20-min coordinator check-in | Clear queries `> 14–30d`, prevent eTMF drift, nudge pre-screening cadence |
| **GREEN** (All metrics within threshold) | Monthly asynchronous dashboard digest + quarterly remote SDR | Maintain momentum, verify staff continuity, recognize top-performing coordinators |

## 2. Enrollment Funnel Diagnostics & Multi-Year Retention

When a site stalls (`days_since_last_enrollment` crosses Amber/Red threshold):
1. **Isolate the exact funnel break:**
   - *Low Pre-Screening:* EHR phenotype query not embedded in weekly clinic prep -> configure recurring EHR report or schedule nurse-coordinator weekly huddle.
   - *High Screen-Fail:* Protocol exclusion mismatch or out-of-window lab requirement -> review exclusion criteria with PI and escalate systematic eligibility friction to Medical Monitor.
   - *Consent / Abstraction Bottleneck:* Coordinator bandwidth consumed by competing interventional trials -> rebalance FMV per-patient payment or deploy remote CRO chart-abstraction support where permitted by IRB/DUA.
2. **Prevent Longitudinal Loss-to-Follow-Up (LTFU) in Multi-Year Registries/PASS:**
   - Capture secondary contact methods and consenting primary-care linkage permissions at baseline.
   - Align registry follow-up windows cleanly around Standard-of-Care (SoC) clinic intervals (`+/- 30–60` days) rather than artificial interventional visit dates.
   - Supplement missed clinic visits with IRB-approved EHR/claims mortality and encounter linkage checks.

## 3. 30 / 60 / 90-Day Site Rescue & Probation Protocol

Trigger a structured rescue plan (`scaffold site-rescue-plan`) immediately when an activated site has `0` enrollments at **Day 60 post-SIV**, `< 45–50%` pro-rata accrual, or sustained `RED` operational KRIs:

- **Day 0–30 (Stabilization):** Joint PI + Lead Site Manager reset call; deploy EHR pre-screening checklist; resolve all queries `> 30` days; confirm realistic 30-day target (`>= 2` enrolled/abstracted subjects).
- **Day 31–60 (Execution Audit):** Bi-weekly accrual and data-entry check; verify eTMF completeness `>= 90%`; escalate persistent coordinator non-responsiveness to Site Director / Institution Research Office.
- **Day 61–90 (Go / No-Go Governance Gate):** If objective Day 60/90 exit criteria are met, downgrade from `RED` to `AMBER` monitoring. If missed, issue formal **Site Probation / Closure Recommendation** to COL and Project Manager (PM) and reallocate target slots to Tier 1 high-performing sites.

## 4. Structured Site Close-Out & Long-Term Archival

Whether closing a site early for non-performance or at study completion (`scaffold closeout-checklist`):
1. Confirm **zero open EDC queries**, final **PI e-signature** on all subject casebooks, and **100% final AE/SAE/pregnancy reconciliation** with the Safety database.
2. Reconcile all **CDISC TMF Standard V1 Essential Records** in eISF and eTMF (`RG-01` through `RG-07`), ensuring close-out notification is acknowledged by the IRB/IEC.
3. Document final FMV invoice reconciliation and formal retention instructions (per protocol, 21 CFR 312/812, EU CTR/GVP, or national retention laws) in the final Close-Out Visit Report (COVR).
