---
name: rwe-enrollment-funnel-forecasting
description: Quantitative RWE site capacity assessment, conversion-funnel accrual modeling, Lasagna's Law discounting, and competing-study risk adjustment across multi-site portfolios.
category: site-id-feasibility
guide-type: pattern
study-types:
  - prospective-registry
  - pass-safety
  - pragmatic-hybrid
  - retrospective-chart
standards:
  - ich-m14
  - ich-e6-r3-annex-2-rwe-dct
systems:
  - ctms
  - edc
  - ehr
experimentalGuide: false
last-verified: "2026-12"
---

# Site Capacity Assessment, Realistic Accrual Modeling & Competing-Study Risk

Accurate accrual forecasting in RWE studies requires converting raw clinic patient counts through a realistic **eligibility, consent, and operational-capacity funnel**—and explicitly discounting for SSU stagger, competing studies, and seasonal clinic slowdowns. Unlike interventional trials with dedicated screening clinics, RWE sites enroll during busy routine clinical care or abstract charts in batches between clinic days. Treating raw EHR patient counts as 1:1 enrollment projections guarantees missed FPI/LPI milestones and costly rescue extensions.

## When to Use

- During study planning, site-count sizing, and sponsor bid-defense/kick-off forecasting for prospective registries, PASS, pragmatic trials, and high-volume chart reviews.
- When resetting a failing enrollment trajectory prior to triggering {{ GUIDE_REF('underperforming-site-rescue-plans') }} or adding Wave 2 rescue sites.
- When evaluating whether a site's competing studies or coordinator bandwidth will throttle actual weekly data entry even when eligible patient volume looks high.

## Recommended Operating Model & Implementation

Build every site-level and portfolio-level forecast using a **5-Stage RWE Conversion Funnel** rather than a flat "patients/site/month" assumption:

| Funnel Stage | Retrospective Chart Review Benchmark | Prospective Registry / PASS Benchmark | Pragmatic Hybrid / DCT Benchmark | Primary Operational Driver |
| :--- | :--- | :--- | :--- | :--- |
| **1. Raw EHR Eligible Pool** | 100% (verified 12-mo EHR lookback) | 100% (verified 12-mo EHR lookback) | 100% (verified 12-mo EHR lookback) | Disease prevalence & prescribing share |
| **2. Protocol Inclusion / Exclusion Attrition** | 65–80% remain eligible | 55–75% remain eligible | 40–60% remain eligible | Washout windows, prior line-of-therapy, index-date rules |
| **3. Encounter Capture & Competing-Study Haircut** | 85–95% (charts accessible) | 60–75% approached during routine visits | 50–70% approached & willing for trial arm | Clinic workflow integration, competing trials, coordinator hours |
| **4. Consent / Waiver Yield** | 95–100% (under IRB/HIPAA waiver) | 55–75% consent acceptance | 40–60% consent acceptance | eConsent friction, visit/ePRO burden, patient trust |
| **5. Operational Capacity Cap (CRC/Abstractor Bandwidth)** | 15–30 charts/week per dedicated abstractor FTE | 4–10 new prospective patients/month/site | 2–6 randomized/hybrid patients/month/site | Protected coordinator/abstractor hours & EDC complexity |

### Quantitative Modeling Rules (Portfolio Level)

1. **Apply the 50% Lasagna's Law Discount to Unverified Site Estimates:** If a site provides an unverified estimate rather than an EHR query count, automatically haircut the estimate by 50–65% in the base-case model.
2. **Model Realistic SSU Activation Curves (S-Curve, Not Step Function):** Never assume all 40 sites activate on Day 1. Model community sites activating in Months 2–3, regional hospitals in Months 3–4, and AMCs in Months 4–6, with a 21-day lag from RGL/SIV to First Patient In (FPI).
3. **Discount for Competing Protocols:** Apply a `0.60x` multiplier if the site runs 1 competing registry in the same indication, and `0.35x` (or defer to Reserve) if running >= 2 competing studies.
4. **Separate Incidence (New Starts) from Prevalence (Existing Users):** A clinic reporting "200 active patients on Drug X" may only initiate **2–3 new patients per month**. For new-user cohort designs (standard under ICH M14 to avoid prevalent-user bias), forecast strictly on *new treatment initiations*, not total active clinic panel size.

Track actual vs. forecasted conversion using `modern-rwe-guidance kri-report` and align capacity triggers with {{ GUIDE_REF('rwe-feasibility-questionnaire-scoring') }}, {{ GUIDE_REF('activation-to-fpi-launch-acceleration') }}, and {{ GUIDE_REF('recruitment-rescue') }}.

## Anti-Patterns & Inspection Findings

- **Confusing Prevalent Panel Size with Incident New-User Accrual:** Forecasting a new-user PASS cohort using a site's total prevalent disease roster causes a 5x–10x accrual shortfall in Month 1 post-launch.
- **Ignoring Coordinator & Abstractor Bandwidth Caps:** Assigning 150 retrospective charts to a solo community practice coordinator who only has 4 protected research hours per week creates a 9-month backlog and spiking query aging.
- **Zero-Inflation Blindness (The 20/80 Rule):** Assuming uniform site productivity across 50 sites ignores the real-world Pareto distribution where 20% of sites deliver 60% of patients and 15–25% of activated sites enroll zero patients without proactive intervention.
- **Unmodeled Seasonal & Holiday Dips:** Failing to adjust prospective routine-care accrual for summer clinic schedules, Q4 insurance-deductible surges, or December clinic closures distorts quarterly sponsor KPI commitments.

## CRO Matrix & Multi-Site Escalation Considerations

Enrollment forecasting is a shared contract between Clinical Operations, Feasibility, Biometrics/Epidemiology, and Project Finance. When early post-SIV site activation data shows median activation lagging baseline assumptions by >15 days or site-level incident screening running <50% of the funnel model for two consecutive months, the Clinical Operations Lead must trigger a **Portfolio Re-Forecast & Wave 2 Activation Review** with the Project Director and Sponsor Program Lead. Waiting until Month 6 of enrollment to report a structural funnel shortfall removes the runway needed to activate reserve community sites or adjust protocol eligibility windows.

## Verification & Audit-Readiness Checklist

- [ ] Forecast separates prevalent pool from incident new-user volume wherever protocol requires new-initiator enrollment (`CTQ-01`).
- [ ] Site-level projections apply explicit attrition multipliers for I/E criteria, routine-visit capture, consent rate, and competing studies.
- [ ] Activation S-curve models separate fast-track community/SMO sites from slower AMCs/IDNs and include SIV-to-FPI ramp-up lag.
- [ ] Abstractor/CRC weekly hours are reconciled against EDC/eCRF completion time (minutes per chart/visit) to verify capacity feasibility.
- [ ] Portfolio model incorporates a 15–20% non-performing site buffer and pre-defined triggers for Wave 2 reserve site activation.
