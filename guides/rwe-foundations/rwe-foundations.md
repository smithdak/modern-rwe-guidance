---
name: rwe-foundations
description: Operational overview of Real World Evidence (RWE) and Non-Interventional Study (NIS) archetypes—retrospective chart, prospective registry, PASS, and pragmatic-hybrid—mapped to 2026 global regulatory expectations.
category: rwe-foundations
guide-type: overview
study-types:
  - retrospective-chart
  - prospective-registry
  - pass-safety
  - pragmatic-hybrid
standards:
  - ich-e6-r3-annex-2-rwe-dct
  - ich-m14
  - fda-rwe
  - ema-gvp-viii
  - cdisc-tmf-v1
  - alcoa-plus
systems:
  - ctms
  - etmf
  - edc
  - ehr
  - safety-db
experimentalGuide: false
last-verified: "2026-12"
---

# Real World Evidence (RWE) & Non-Interventional Study (NIS) Archetypes Overview

Real World Evidence (RWE) clinical operations succeed when site governance, data capture workflows, and oversight intensity match the study's exact regulatory archetype rather than defaulting to rigid Phase III interventional trial mechanics. Under the 2026 regulatory landscape—spanning ICH E6(R3) Consolidated Guideline (Principles, Annex 1, and Annex 2 adopted June 2026), ICH M14, FDA RWE guidances, and EMA GVP Module VIII—sponsors and CROs must classify every non-interventional or hybrid protocol up front to align Critical-to-Quality (CtQ) controls, privacy pathways, and Essential Records. Misclassifying an observational cohort or applying one-size-fits-all monitoring creates avoidable site burden, contract stalls, and inspection vulnerabilities.

## When to Use

- During study operational planning, bid defense, or protocol operationalization when translating a scientific design into site selection, start-up, monitoring, and safety workflows.
- When onboarding Clinical Operations Leads, Site Management Associates (SMAs), Clinical Research Associates (CRAs), and Study Start-Up (SSU) specialists transitioning from interventional trials to RWE/NIS delivery.
- Before configuring CTMS trackers, eTMF structures under CDISC TMF Standard V1, RACT/KRI thresholds, or Regulatory Green Light (RGL) checklists.
- When determining whether a study requires full interventional-style pharmacovigilance escalation, expedited IRB waivers, or hybrid EHR-to-EDC data provenance controls.

## Recommended Operating Model & Implementation

Classify every RWE program into one of four primary operational archetypes and bind each archetype to proportional CtQ controls, privacy pathways, and monitoring SLAs before site outreach begins.

| Study Archetype | Design & Data Flow Mechanics | Primary 2026 Regulatory Anchors | Typical Ethics & Privacy Pathway | Safety & Monitoring Intensity |
| :--- | :--- | :--- | :--- | :--- |
| **Retrospective Chart Review** (`retrospective-chart`) | Secondary abstraction of pre-existing EHR/medical charts after index date; zero prospective patient visits | ICH M14, FDA EHR/Claims RWE, HIPAA Waiver / LDS DUA, GDPR Art. 9(2)(j) | Expedited/Exempt IRB or Ethics determination + Consent/HIPAA Waiver | Remote SDR/abstraction audit (10–20% sample); minimal PV unless specified |
| **Prospective Disease / Product Registry** (`prospective-registry`) | Longitudinal standard-of-care follow-up with eCRFs, ePROs, or linked EHR/claims over 1–7+ years | ICH E6(R3) Principles & Annex 2, FDA Registry RWE, ISPE GPP | Full or Expedited IRB/IEC review + Written or eConsent + HIPAA Auth | Risk-based remote/hybrid monitoring; 24h SAE/ADR if product-specific |
| **Post-Authorization Safety Study (PASS)** (`pass-safety`) | Regulatory-mandated safety evaluation (EU Category 1–3 or FDA PMR/PMC) tracking adverse outcomes | EMA GVP Module VIII, ENCePP Rev 4, ICH M14, HMA-EMA Catalogues | Country-specific NIS/PASS ethics + HMA-EMA Catalogue registration | High CtQ rigor; strict 24h PV/pregnancy triage and EDC-to-safety reconciliation |
| **Pragmatic / Hybrid DCT** (`pragmatic-hybrid`) | Standard-of-care clinical practice combined with randomization, DHTs, home nursing, or EHR/claims linkage | ICH E6(R3) Annex 1 & Annex 2, FDA/EMA GMLP & AI Credibility, CSA | Full IRB/IEC + eConsent + Part 11 / Annex 11 CSA-validated systems | High CtQ rigor on randomization/endpoint provenance and DCT vendor oversight |

### Archetype Operationalization Workflow

1. **Lock the Archetype Profile in `.mrgrc` and CTMS:** Configure study profile, CDISC TMF Standard V1 Record Types, and KRI thresholds before site feasibility outreach so trackers and RGL gates reflect actual protocol risk.
2. **Map Quality-by-Design (QbD) Critical-to-Quality Factors:** Use the six core RWE CtQ domains (`CTQ-01` Eligibility & Index Date, `CTQ-02` Ethics & Privacy Authorization, `CTQ-03` Pharmacovigilance, `CTQ-04` RWD Provenance, `CTQ-05` Essential Records, `CTQ-06` Risk-Based Monitoring) to right-size SOPs instead of copying Phase III interventional plans.
3. **Verify Non-Interventional Boundaries:** Confirm that protocol-mandated diagnostic procedures, randomization outside standard care, or protocol-directed drug dispensing do not inadvertently push a presumed NIS into regulated interventional clinical trial status (e.g., EU CTR 536/2014 or FDA IND).
4. **Scaffold and Audit Early:** Initialize standard operating folders and baseline checks using the offline CLI:

```bash
modern-rwe-guidance scaffold --study-type pass-safety --out ./study-ops
modern-rwe-guidance retrieve ich-e6-r3-annex-2-rwe-dct
modern-rwe-guidance compliance-scan ./study-ops --profile pass-safety
```

Cross-reference detailed framework requirements in {{ GUIDE_REF('ich-e6-r3-annex-2-rwe-dct') }}, {{ GUIDE_REF('ich-m14-non-interventional-safety') }}, {{ GUIDE_REF('fda-rwe-drugs-biologics-devices') }}, and {{ GUIDE_REF('ema-gvp-module-viii-encepp-catalogues') }}.

## Anti-Patterns & Inspection Findings

- **Copy-Pasting Interventional Phase III Templates (Anti-Pattern):** Deploying rigid Phase III visit-window deviation logs, drug-accountability binders, or blanket 100% Source Data Verification (SDV) — which should be replaced by risk-proportionate Source Data Review (SDR) — onto community clinics running a retrospective chart review stalls activation and inflates pass-through costs.
- **Retrospective "Prospective" Drift:** Allowing sites to perform protocol-dictated lab draws or alter routine prescribing in a study filed as non-interventional creates an unregistered interventional clinical trial inspection finding.
- **Using Retired Terminology & Legacy Registries:** Referencing superseded ICH E6(R2) rigid "Essential Documents" lists instead of ICH E6(R3) "Essential Records" under CDISC TMF Standard V1, or citing the retired EU PAS Register instead of HMA-EMA Catalogues of real-world data sources and studies, signals stale governance during regulatory audits.
- **Unbounded Chart Abstraction Without Codebook Calibration:** Failing to define index-date anchoring rules and inter-rater reliability checks causes systemic selection bias and missing outcome attribution (`CTQ-01` failure).

## CRO Matrix & Multi-Site Escalation Considerations

In multi-country CRO delivery across 15 to 80+ community practices, academic centers, and integrated delivery networks (IDNs), archetype misalignment commonly erupts at functional handoffs. SSU teams may negotiate interventional-grade Clinical Trial Agreements (CTAs) for a secondary-data study where a streamlined Clinical Study Agreement (CSA) plus Data Use Agreement (DUA) is appropriate, delaying First Patient In (FPI) by 60–90 days. Conversely, treating a Category 1 PASS like a light marketing registry leads to missed 24-hour PV reconciliations and incomplete HMA-EMA Catalogue filings. Project Managers, Clinical Operations Leads, SSU Leads, Data Management, and PV Leads must co-sign a single Operational Archetype Charter at Kick-Off, routing any protocol amendment that introduces new patient contact, DHTs, or safety reporting obligations through formal Change Control and RACT re-tiering within 5 business days.

## Verification & Audit-Readiness Checklist

- [ ] Study archetype (`retrospective-chart`, `prospective-registry`, `pass-safety`, or `pragmatic-hybrid`) is formally documented in the Operational Plan and Study Risk Assessment (RACT).
- [ ] Non-interventional boundary check confirms standard-of-care treatment independence (or documents interventional/hybrid regulatory filings where pragmatic randomization or protocol-mandated assessments apply).
- [ ] CtQ factors (`CTQ-01` through `CTQ-06`) and KRI/QTL thresholds are calibrated to the archetype rather than copied from Phase III interventional defaults.
- [ ] Essential Records plan is mapped to CDISC TMF Standard V1 Record Groups and Record Types (`RG-01` through `RG-07`) rather than legacy DIA TMF artifacts.
- [ ] Privacy, IRB/IEC, and safety escalation pathways align with country-level rules and are verified via `modern-rwe-guidance compliance-scan` prior to site outreach.
