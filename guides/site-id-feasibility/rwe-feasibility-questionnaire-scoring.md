---
name: rwe-feasibility-questionnaire-scoring
description: Designing objective RWE Site Feasibility Questionnaires (SFQs) with weighted scoring rubrics, EHR data-completeness checks, and deterministic Tier A/B/C selection rules.
category: site-id-feasibility
guide-type: pattern
study-types:
  - retrospective-chart
  - prospective-registry
  - pass-safety
  - pragmatic-hybrid
standards:
  - ich-m14
  - ich-e6-r3-annex-2-rwe-dct
  - fda-rwe
systems:
  - ctms
  - ehr
  - edc
experimentalGuide: false
last-verified: "2026-12"
---

# Objective Site Feasibility Questionnaire (SFQ) Design, Weighted Scoring & Tiering

Subjective feasibility questionnaires that ask sites to guess "How many patients can you enroll per month?" consistently produce 3x to 5x over-optimistic forecasts and high non-enrolling site rates. An objective RWE Site Feasibility Questionnaire (SFQ) replaces guesswork with verifiable EHR query counts, explicit start-up pathway checks (sIRB acceptance, DUA willingness, EHR remote access), and a deterministic 100-point weighted scoring rubric (`Tier A / Tier B / Tier C / Disqualified`) tailored to the study archetype.

## When to Use

- Before distributing feasibility surveys for any multi-site retrospective chart review, prospective registry, PASS, or pragmatic hybrid study.
- When replacing legacy interventional SFQ templates (which over-index on Phase I–III drug storage and inpatient beds) with RWE-specific EHR, abstraction, and privacy readiness questions.
- During site selection governance meetings when ranking 50–200+ interested clinics down to an optimal active cohort and reserve bench.
- When building or calibrating `templates/feasibility-scorecard.md` for consistent multi-SMA evaluation across regions.

## Recommended Operating Model & Implementation

Design the SFQ in **<= 20 high-signal questions** (completable in 15 minutes) scored against a pre-locked 100-point rubric:

| Scoring Domain | Weight (100 pts) | Objective SFQ Evidence Required (Avoid Self-Estimated Guesses) | Hard Disqualifier / Red Flag |
| :--- | :--- | :--- | :--- |
| **1. Verifiable Patient Pool & Care Continuity** | 30 pts | Actual EHR/billing query count of ICD-10/RxNorm/UDI eligible patients in past 12 months; % returning for routine follow-up | Fewer than 5 eligible patients/year or < 50% longitudinal retention for multi-year registry |
| **2. Data & EHR Abstraction Readiness** | 25 pts | EHR vendor/version, structured capture of primary endpoints/biomarkers/UDI, remote monitor EHR view capability, abstractor FTE | Paper-only charts with zero remote access or missing mandatory primary exposure/outcome fields |
| **3. SSU, Ethics & Privacy Velocity** | 25 pts | Acceptance of central sIRB (US) / standard national template, historical CTA/DUA turnaround (< 45d), willingness to sign sponsor DUA | Institutional ban on central sIRB + historical legal cycle > 150 days on fast-track study |
| **4. Staffing & Competing-Study Bandwidth** | 10 pts | Named Lead Abstractor/CRC FTE, PI responsiveness, count of competing protocols targeting identical patient cohort | Zero dedicated study staff or > 2 actively recruiting competing registries in exact same indication |
| **5. Compliance & Audit Track Record** | 10 pts | Prior RWE/GCP inspection outcomes, Part 11/eConsent readiness, historical EDC query resolution responsiveness | Active FDA/EMA disqualification, debarment, or unresolved critical data-integrity findings |

### Tiering Thresholds & Action Rules

- **Tier A (80–100 points — Priority Wave 1 Activation):** Meets all verifiable patient-pool, EHR completeness, and fast-SSU criteria; advance immediately to streamlined remote PSV and SSU contracting.
- **Tier B (60–79 points — Wave 2 / Targeted Mitigation):** Strong patient pool or data quality but carries one solvable operational friction (e.g., local IRB requirement, first-time EDC abstractor, or moderate DUA review); require focused PSV risk-mitigation plan before activation.
- **Tier C (< 60 points — Reserve Bench / Hold):** Insufficient patient volume, fragmented follow-up, or severe staffing/SSU bottlenecks; hold in reserve unless geographic representation mandates rescue investment.
- **Automatic Disqualification:** Debarred/restricted PI, inability to satisfy `CTQ-02` privacy/consent basis, or absence of target drug/device exposure in the EHR.

```bash
modern-rwe-guidance retrieve rwe-feasibility-questionnaire-scoring
modern-rwe-guidance search "remote PSV EHR abstraction readiness"
```

Pair this scoring rubric with {{ GUIDE_REF('remote-hybrid-site-selection-visits') }} and {{ GUIDE_REF('rwe-enrollment-funnel-forecasting') }} before locking the final site list.

## Anti-Patterns & Inspection Findings

- **Asking Unanchored Enrollment Estimates:** Questions like *"How many patients will you enroll in 6 months?"* without requiring a lookback EHR query count invite optimism bias ("Lasagna's Law") and conceal zero-enrolling sites.
- **Using Uncalibrated Qualitative Reviews:** Allowing different SMAs to mark sites "Strong" or "Weak" based on gut feel or prior personal rapport violates objective ICH M14 site selection transparency.
- **Overlooking EHR Field Granularity:** Confirming a site "uses Epic or Cerner" without checking whether external pathology PDFs, infusion logs, or device UDIs are actually accessible to the study abstractor creates massive post-SIV missing data (`CTQ-04`).
- **60-Question Bloated SFQs:** Sending multi-tab Excel workbooks asking for pharmacy refrigerator specs and PK centrifuge models on an observational chart study alienates busy community PIs and slashes SFQ response rates below 20%.

## CRO Matrix & Multi-Site Escalation Considerations

When running global or 50+ site feasibility waves, SMAs and Feasibility Coordinators must enforce a standardized scoring cutoff before releasing CDA/SFQ outputs to the Sponsor. Any request from a Sponsor Medical Director or Regional Lead to override a Tier C score or bypass a Hard Disqualifier (for example, adding a key opinion leader's AMC despite 150-day legal timelines and < 5 annual patients) must be escalated to the Project Manager and Clinical Operations Lead using a formal **Feasibility Exception Memo** documenting expected activation lag and zero-enrollment risk in the study RACT.

## Verification & Audit-Readiness Checklist

- [ ] SFQ instrument is concise (<= 20 targeted questions) and stripped of irrelevant Phase III interventional equipment questions.
- [ ] At least 30% of the score relies on verifiable past-12-month EHR/billing query counts rather than prospective guesses.
- [ ] Scoring weights (100-point rubric) and Tier A/B/C cutoffs were locked prior to reviewing individual site returns.
- [ ] Every Tier A and Tier B selection packet verifies EHR field completeness for core exposures, outcomes, and confounders (`CTQ-01`, `CTQ-04`).
- [ ] All SFQ scores, exception rationales, and non-selected site dispositions are archived in CTMS/eTMF (`RG-05` / Feasibility Records) for ICH M14 audit traceability.
