---
name: site-id-feasibility
description: Strategic site identification and network sourcing across community clinics, specialty practices, academic hospitals, and EHR/OMOP research networks for RWE studies.
category: site-id-feasibility
guide-type: overview
study-types:
  - retrospective-chart
  - prospective-registry
  - pass-safety
  - pragmatic-hybrid
standards:
  - ich-m14
  - ich-e6-r3-annex-2-rwe-dct
  - fda-rwe
  - ispe-gpp
systems:
  - ctms
  - ehr
  - edc
experimentalGuide: false
last-verified: "2026-12"
---

# RWE Site Identification & Network Sourcing (Community Clinics, Specialty Practices, Hospitals & EHR Networks)

Real World Evidence studies require representative care settings—spanning community oncology/cardiology clinics, private specialty practices, integrated delivery networks (IDNs), academic medical centers (AMCs), and federated EHR/OMOP networks—rather than recycling Phase I–III academic trial site lists. Under ICH M14 and FDA RWE guidances, site sourcing directly determines external validity, standard-of-care generalizability, and data completeness. Sourcing sites purely on historical interventional recruitment metrics introduces severe selection bias and chronic enrollment underperformance when routine clinical workflows cannot support chart abstraction or longitudinal registry follow-up.

## When to Use

- At study award or pre-award bid defense when building a representative site identification funnel for a retrospective chart review, disease registry, PASS, or pragmatic hybrid study.
- When transitioning away from over-subscribed tertiary AMCs toward community practices or specialty networks that actually treat the routine-care target population.
- When balancing speed-to-activation (private specialty clinics with central sIRB) against deep longitudinal inpatient/outpatient data capture (IDNs and OMOP/OHDSI hospital networks).
- Before launching Site Feasibility Questionnaires (SFQs) and scheduling Pre-Study / Site Selection Visits (PSVs).

## Recommended Operating Model & Implementation

Construct a balanced **Site Archetype Portfolio** aligned to study design rather than relying on a single site tier:

| Site Channel | Care Setting & Patient Generalizability | Typical Start-Up Speed | Primary RWD Strengths | Key Operational Risks to Mitigate |
| :--- | :--- | :--- | :--- | :--- |
| **Community Clinics & Independent Practices** | High external validity for routine outpatient care and diverse demographics | Fast (30–50 days via central sIRB and streamlined CSA) | High treatment volume; lean contracting; agile chart access | Limited dedicated research coordinators; high coordinator turnover; missing external hospital records |
| **Specialty Physician Networks & Site Management Orgs (SMOs)** | Standardized specialty cohorts (oncology, rheumatology, rare disease, dermatology) | Fast–Medium (35–60 days via master MSA/CTA templates) | Pre-built EHR templates; central billing/contracting; experienced abstractors | Potential competing sponsor registries; rigid network-wide fee schedules |
| **Academic Medical Centers (AMCs)** | Complex, refractory, or rare-disease referral populations; biomarker-rich care | Slow (90–150+ days due to local IRB and multi-office legal review) | Deep subspecialty phenotyping; biobanks; established clinical research teams | Tertiary referral bias; slow DUA/legal cycle times; low routine primary-care capture |
| **IDNs & Federated EHR / OMOP Networks** | Longitudinal inpatient + outpatient + pharmacy continuum across large health systems | Medium–Slow (60–110 days; governed by network DUA/IRB) | High longitudinal continuity (`CTQ-04`); structured OMOP/FHIR pipelines; low LTFU | Variable chart-level access for manual SDR; strict IT/infosec vetting |

### Four-Step Network Sourcing Workflow

1. **Define Target Care-Setting Mix (Representative Sampling Frame):** Partner with Medical Affairs and Epidemiology to set portfolio quotas (e.g., 60% community specialty clinics, 25% regional hospitals/IDNs, 15% AMCs) so the cohort reflects real-world prescribing patterns rather than tertiary bias.
2. **Triangulate Epidemiological Incidence with Claims/EHR Intelligence:** Use de-identified prescription/claims heatmaps, HMA-EMA Catalogue of RWD Sources metadata, and OHDSI/OMOP network counts to locate high-volume prescribers before sending outreach emails.
3. **Screen for Operational Infrastructure Early:** Confirm whether candidate community sites have research-ready EHR exports, dedicated chart abstractors, or need CRO-deployed remote abstractor/SMA support before advancing them to PSV.
4. **Segment Outreach Waves (Primary + Reserve Bench):** Qualify a 25–35% reserve bench of rapid-activating community sites alongside slower AMCs so early FPI targets are hit while academic contracts clear legal review.

See {{ GUIDE_REF('rwe-feasibility-questionnaire-scoring') }}, {{ GUIDE_REF('remote-hybrid-site-selection-visits') }}, {{ GUIDE_REF('rwe-enrollment-funnel-forecasting') }}, and {{ GUIDE_REF('site-startup-regulatory') }} for scoring, PSV, and SSU handoff mechanics.

## Anti-Patterns & Inspection Findings

- **Recycling Phase III Academic Site Lists for Routine-Care RWE:** Selecting 90% AMCs for a primary-care or community-managed chronic disease registry distorts real-world treatment patterns and triggers 120-day legal/IRB bottlenecks.
- **Unvetted Community Clinics Without Research Bandwidth:** Activating high-prescribing solo practices that lack coordinator capacity or EHR audit trails results in zero-enrolling sites and severe `CTQ-05` Essential Records gaps.
- **Ignoring External Care Fragmentation:** Choosing outpatient-only clinics for a PASS measuring inpatient hospitalizations without verifying health-information exchange (HIE) or claims linkage leads to systemic outcome under-ascertainment.
- **Late Network DUA Discovery:** Discovering after SIV that a corporate SMO or IDN prohibits third-party remote EHR access or requires an enterprise data-licensing fee halts data flow and blows budget baselines.

## CRO Matrix & Multi-Site Escalation Considerations

In large CRO site-identification campaigns, friction frequently arises between Feasibility Leads (incentivized to return high investigator interest counts quickly), SSU Leads (facing AMC contract/DUA bottlenecks), and Epidemiology Leads (requiring representative patient mix and complete confounder capture). Establish a joint **Site Sourcing Governance Gate** at Week 2 of feasibility: if >40% of nominated sites require local IRB review or custom enterprise DUAs on a study budgeted for a 60-day SSU timeline, the Feasibility Lead must immediately escalate to the Project Director and Sponsor Clinical Lead to rebalance toward central-sIRB-eligible community networks and pre-contracted SMOs.

## Verification & Audit-Readiness Checklist

- [ ] Site sourcing strategy documents target care-setting proportions (community vs. specialty network vs. AMC/IDN) aligned with protocol generalizability goals.
- [ ] Candidate site list is backed by objective prescribing/patient-volume data rather than convenience contacts alone.
- [ ] Each nominated site channel has been screened for sIRB eligibility, EHR/chart access model, and DUA complexity prior to SFQ distribution.
- [ ] A 25–35% reserve bench of pre-vetted rapid-start sites is maintained in CTMS to absorb AMC contracting delays or early site attrition.
- [ ] Feasibility rationale and source-selection decisions are documented for ICH M14 and HMA-EMA Catalogue transparency.
