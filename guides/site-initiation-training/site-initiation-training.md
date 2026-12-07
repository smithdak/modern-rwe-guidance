---
name: site-initiation-training
description: "Risk-proportionate Site Initiation Visit (SIV) models for non-interventional, PASS, registry, and pragmatic RWE studies aligned to ICH E6(R3) Annex 2, ICH M14, and CDISC TMF Standard V1."
category: site-initiation-training
guide-type: overview
study-types:
  - retrospective-chart
  - prospective-registry
  - pass-safety
  - pragmatic-hybrid
standards:
  - ich-e6-r3-annex-2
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
  - econsent
  - safety-db
experimentalGuide: false
last-verified: "2026-12"
---

# Risk-Proportionate Site Initiation Visits (SIVs) for Non-Interventional & Registry Studies

Traditional 4-hour on-site interventional Site Initiation Visits (SIVs) waste investigator bandwidth and delay study launch when applied verbatim to Real World Evidence (RWE) studies that involve no investigational medicinal product (IMP) dispensing, blinding, or central pharmacy management. Under ICH E6(R3) Principles and Annex 2 (adopted June 2026) alongside ICH M14, CROs and Sponsors must deploy risk-proportionate initiation modalities matched to study complexity, site RWE maturity, and Critical-to-Quality (CtQ) risks. A structured SIV confirms operational readiness, trains delegated site personnel on protocol and data-capture workflows, and bridges Regulatory Green Light (RGL) approval cleanly into First-Patient-In (FPI).

## When to Use

- Designing the global or regional SIV strategy prior to site activation for prospective registries, Post-Authorization Safety Studies (PASS), retrospective chart reviews, or pragmatic hybrid studies.
- Determining whether a site qualifies for an asynchronous micro-learning SIV, a 60-minute live remote SIV, or a targeted hybrid/on-site SIV based on Site Risk Assessment (RACT) tiering.
- Standardizing SIV slide decks, training attestation logs, and post-SIV readiness checks to eliminate inconsistent delivery across multi-CRO or high-volume site portfolios.
- Onboarding community clinics, integrated delivery networks (IDNs), or specialty practices that have strong clinical volumes but limited formal clinical trial coordinator staffing.

## Recommended Operating Model & Implementation

### Risk-Proportionate SIV Modality Matrix

Select the SIV format strictly from objective study archetype and site risk signals rather than defaulting to universal on-site travel:

| SIV Modality | Eligible Study Archetypes & Site Risk Profile | Duration & Format | Mandatory Core Modules | Post-SIV Activation SLA |
| :--- | :--- | :--- | :--- | :--- |
| **Tier 1: Asynchronous + Micro-Q&A SIV** | `retrospective-chart` studies; low-risk `prospective-registry` sites with experienced RWE teams | 30-min self-paced LMS modules + 15-min live verification huddle | Protocol objectives, waiver/eConsent rules, abstraction guide, ALCOA++ source standards, TMF/eISF filing | Activation within **2 business days** of quiz pass (>=85%) |
| **Tier 2: Live Remote Interactive SIV** | Standard `prospective-registry`, `pass-safety`, and EHR-linked cohorts; moderate-experience sites | 60–75 min live video conference with screen-shared EDC/ePRO UAT walk-through | Study eligibility, Standard-of-Care (SoC) visit alignment, eCRF/ePRO workflow, 24h PV/AE triage, PI oversight | Activation within **3 business days** of SIV Follow-Up Letter |
| **Tier 3: Hybrid or Targeted On-Site SIV** | Complex `pragmatic-hybrid` trials; sites flagged High Risk on RACT; first-time RWE networks requiring EHR extraction validation | 90–120 min on-site or split-day hybrid (remote leadership + on-site EHR/clinic workflow walk-through) | Clinic patient-flow mapping, EHR phenotyping query validation, eConsent device testing, safety escalation drill, full DoA review | Activation within **5 business days** after readiness action closure |

### Pre-SIV Readiness Gate (T-5 Business Days)

Never convene a formal SIV before operational prerequisites are verified. Convening an "empty SIV" without live system credentials or Regulatory Green Light (RGL) clearance forces repeat retraining and inflates SIV-to-FPI lag. Confirm all five prerequisites at least 5 business days prior to the scheduled SIV (see {{ GUIDE_REF('regulatory-green-light-activation-gating') }}):

1. **RGL Clearance:** IRB/IEC approval (or formal exemption/waiver), executed Clinical Trial Agreement (CTA) / Data Use Agreement (DUA), and final budget schedule verified in CTMS.
2. **System Provisioning:** Production and training sandbox credentials issued for EDC (e.g., Medidata Rave, Castor, REDCap), eTMF/eISF (e.g., Veeva Vault), eConsent, and safety portal.
3. **Delegation & CVs:** Draft Delegation of Authority (DoA) log populated with Principal Investigator (PI), Sub-Investigators (Sub-Is), Study Coordinators (SCs), and Chart Abstractors, supported by current signed CVs and medical licenses where required.
4. **Site-Specific Pre-Screening Plan:** Site has reviewed the protocol eligibility criteria against local EHR patient populations and identified an initial wave of potentially eligible patients.
5. **Tailored Slide Deck:** Standard interventional templates stripped of irrelevant IMP accountability, randomization unblinding, and central lab shipping modules, retaining only RWE-applicable workflows.

### Modular SIV Agenda & CLI Readiness Automation

Keep live SIV delivery focused on practical execution rather than reading the protocol aloud:

- **Minutes 0–10 (PI & Team Alignment):** Study rationale (FDA RWE / EMA PASS regulatory commitment), primary CtQ factors, and PI oversight expectations under ICH E6(R3) Annex 2.
- **Minutes 10–30 (Patient Identification & Consent Pathway):** EHR screening logic, HIPAA Authorization vs. Waiver of Authorization or GDPR Art. 6/9 legal basis, and eConsent workflow.
- **Minutes 30–50 (Data Capture & Abstraction Live Demo):** Live sandbox screen-share covering eCRF entry, chart abstraction conventions, ePRO patient onboarding, and query SLAs (see {{ GUIDE_REF('site-team-onboarding-abstraction-edc') }}).
- **Minutes 50–65 (Pharmacovigilance & Protocol Deviations):** Distinguishing PASS solicited/unsolicited safety events (24-hour reporting SLA) from retrospective secondary-use safety exemptions, plus PD logging.
- **Minutes 65–75 (Launch Plan & Q&A):** Confirming Day-14 launch check-in date, first patient target window, and immediate open action items.

Generate consistent SIV agendas, attendance logs, and follow-up letter scaffolds offline using the repository CLI:

```bash
modern-rwe-guidance scaffold siv-agenda --profile prospective-registry --output ./siv-pack/siv-agenda.md
modern-rwe-guidance compliance-scan ./siv-pack/siv-agenda.md --fail-on-findings
```

## Anti-Patterns & Inspection Findings

- **Recycled Interventional SIV Decks (Anti-Pattern):** Presenting 90 slides covering investigational drug storage temperatures, IVRS/IXRS unblinding, and SAE drug-interruption rules during a retrospective chart review SIV. This erodes PI engagement and masks actual CtQ risks like abstraction consistency and privacy waivers.
- **Training Before System Access Exists:** Holding an SIV 4–6 weeks before EDC or eConsent accounts are provisioned, causing 60–80% knowledge decay before FPI and requiring costly refresher calls.
- **Undocumented Ad-Hoc Staff Onboarding:** Allowing new coordinators or abstractors hired post-SIV to begin entering eCRF data based on informal peer shadowing without recorded protocol training prior to their DoA start date (frequent ICH E6(R3) inspection finding).
- **Missing PI Attendance Without Documented Remediation:** Conducting the SIV with only the coordinator present and marking the PI as "trained" without a documented 1:1 PI briefing and signed training attestation.
- **Legacy Essential Document Terminology:** Filing SIV records under retired DIA TMF artifact labels instead of mapping them to CDISC TMF Standard V1 Record Groups and Record Types.

## CRO Matrix & Multi-Site Escalation Considerations

Across multi-site RWE programs, SIV execution sits at the intersection of Site Start-Up (SSU), Site Management Associates (SMAs), Clinical Research Associates (CRAs), Data Management, and Pharmacovigilance. The Lead SMA/CRA owns scheduling and pre-SIV readiness verification, while SSU confirms RGL clearance in CTMS (`Oracle Siebel CTMS` or `Veeva Vault CTMS`) prior to unlocking the SIV calendar. When a site's PI cannot attend the scheduled SIV within 10 business days of RGL, or when EDC/eConsent provisioning lags beyond T-3 business days, escalate immediately to the Clinical Trial Manager (CTM) and Data Management Lead so activation timelines do not silently slip (see {{ GUIDE_REF('delegation-of-authority-pi-oversight') }} and {{ GUIDE_REF('activation-to-fpi-launch-acceleration') }}).

## Verification & Audit-Readiness Checklist

- [ ] **Pre-SIV RGL Confirmed:** IRB/IEC approval or exemption, executed CTA/DUA, and budget verified in CTMS prior to formal SIV completion.
- [ ] **Risk Tier Documented:** Selected SIV modality (Tier 1, 2, or 3) aligns with the study RACT and site risk tiering rationale.
- [ ] **Role-Specific Attendance Logged:** SIV Attendance & Training Log captures full names, roles, dates, trainer identity, and signatures for the PI and all delegated staff.
- [ ] **PI Attestation Verified:** If the PI missed any SIV segment, a separate 1:1 PI training record is signed and dated before site activation.
- [ ] **System UAT/Sandbox Confirmed:** At least one coordinator/abstractor demonstrated live login and test navigation in EDC/eConsent/safety systems.
- [ ] **Post-SIV Follow-Up Letter Issued:** Written SIV Follow-Up Letter detailing open readiness actions and activation status issued within **5 business days** and filed under CDISC TMF Standard V1 Essential Records.
