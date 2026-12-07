---
name: hipaa-authorization-waiver-lds-safeharbor
description: Operational decision framework for US HIPAA RWE pathways—Authorization, IRB Waiver of Authorization, Limited Data Set (LDS) with DUA, and Safe Harbor de-identification.
category: privacy-phi-security
guide-type: compliance
study-types:
  - retrospective-chart
  - prospective-registry
  - pass-safety
  - pragmatic-hybrid
standards:
  - hipaa
  - ich-e6-r3-annex-2
  - fda-rwe
  - cdisc-tmf-v1
systems:
  - etmf
  - edc
  - ehr
  - econsent
  - ctms
experimentalGuide: false
last-verified: "2026-12"
---

# HIPAA Pathways in RWE: Authorization, IRB Waiver, Limited Data Set + DUA, and Safe Harbor De-Identification

In US Real-World Evidence studies, Covered Entities (hospitals, clinics, health systems) cannot disclose Protected Health Information (PHI) to a sponsor or CRO unless a specific pathway under the HIPAA Privacy Rule (`45 CFR Part 164`) is validly executed. Choosing the wrong pathway—or mismatching the legal paperwork against the actual variables collected in EDC or EHR extracts—routinely stalls Study Start-Up for months or invalidates downstream data linkage. Senior Site Managers must navigate the operational distinctions among **HIPAA Authorization**, **IRB Waiver of Authorization**, **Limited Data Set (LDS) + Data Use Agreement (DUA)**, and **Safe Harbor / Expert Determination De-Identification**.

## When to Use

Consult this compliance guide during US site feasibility, IRB submission packaging, contract/DUA negotiation, and Regulatory Green Light (RGL) review:

- **Retrospective Chart Reviews:** When determining whether a study qualifies for an IRB Waiver of Authorization, an LDS + DUA (when exact clinical dates are needed), or Safe Harbor de-identification.
- **Prospective Registries & Pragmatic Hybrid Trials:** When aligning patient-facing HIPAA Authorization text with eConsent, EHR extraction, and external claims tokenization.
- **Local vs. Central IRB Divergence:** When an academic medical center Privacy Board refuses a central IRB HIPAA waiver or imposes institutional HIPAA Authorization templates.
- **Audit & RGL Verification:** When validating `RG-02.RT-03` and `RG-03.RT-02` Essential Records before activating US sites.

Cross-reference {{ GUIDE_REF('privacy-phi-security') }} for overall data-zone isolation, {{ GUIDE_REF('irb-iec-submissions-waivers-sirb') }} for IRB/Privacy Board coordination, and {{ GUIDE_REF('site-contracts-cta-dua-fmv-budgets') }} for DUA execution.

## Recommended Operating Model & Implementation

### 1. HIPAA Pathway Comparison & Operational Trade-Offs

| HIPAA Pathway (`45 CFR 164`) | Required Legal / Ethics Instrument | Exact Dates & 5-Digit ZIP Allowed? | Direct Identifiers Permitted in Study Payload? | Typical RWE Fit & Site Impact |
| :--- | :--- | :--- | :--- | :--- |
| **1. Signed HIPAA Authorization** (`164.508`) | Patient-signed Authorization (standalone or combined with ICF) | **Yes** (if authorized; still minimize in EDC) | Only if explicitly authorized (e.g., local site tokenization/contact) | Prospective registries, pragmatic hybrids, DHT/ePRO, external claims linkage |
| **2. IRB / Privacy Board Waiver** (`164.512(i)`) | IRB/Privacy Board written Waiver determination (3 criteria met) | **Yes** (minimum necessary for research) | Minimal coded access during SDR; never export raw names/SSNs to sponsor | Retrospective chart reviews where obtaining consent is impracticable |
| **3. Limited Data Set (LDS) + DUA** (`164.514(e)`) | Executed Data Use Agreement (`RG-03.RT-02`) restricting recipient use | **Yes** (full admission/service dates, DOB, city, state, 5-digit ZIP) | **No** (16 direct identifiers stripped) | Retrospective/EHR extracts needing exact event timelines without consent |
| **4. Safe Harbor De-Identification** (`164.514(b)(2)`) | Stripping all 18 HIPAA identifiers + no actual knowledge of re-identification | **No** (Year only; ages >89 aggregated to 90+; 3-digit ZIP rules) | **No** (all 18 identifiers removed) | Descriptive chart summaries where exact dates/intervals are unnecessary |
| **5. Expert Determination** (`164.514(b)(1)`) | Qualified statistician formal attestation of very small re-identification risk | **Conditional** (if offset/generalized per statistical certificate) | **No** | Tokenized PPRL claims linkage or rich EHR datasets requiring date jittering |

### 2. Managing the 18 HIPAA Identifiers in Site Operations

Under `45 CFR 164.514(b)(2)` (tracked in `standards-data/hipaa-identifiers.json`), **Safe Harbor** requires removing all 18 identifier categories—including names, geographic subdivisions smaller than a state, **all elements of dates (except year)** directly related to an individual (birth, admission, discharge, death), telephone/fax/email, SSNs, MRNs, health plan/account numbers, device serial numbers, URLs, IP addresses, biometrics, photos, and any other unique identifying code.

- **Critical Operational Trap ("Exact Dates Need LDS or Waiver"):** Most oncology and PASS protocols require exact dates of diagnosis, drug initiation, progression, and hospitalization to compute time-to-event outcomes. Because exact dates (`YYYY-MM-DD`) are HIPAA Identifier #3, the dataset is **NOT Safe Harbor de-identified**. Sites must have either a **Signed HIPAA Authorization**, an **IRB Waiver of Authorization**, an **LDS + DUA**, or a formal **Expert Determination** certificate.
- **Preparatory to Research (`164.512(i)(1)(ii)`):** Sites may screen EHRs locally to count eligible patients during feasibility *without* exporting PHI outside the Covered Entity; any external transfer requires transitioning to a full study pathway above.

### 3. Operational Verification Before Site Activation

1. **Cross-Check Protocol vs. eCRF vs. HIPAA Instrument:** Confirm that every date, geographic field (ZIP code), or device serial number in the EDC matches the selected HIPAA pathway.
2. **Verify Mandatory Core Elements on Combined ICF/HIPAA Forms:** If a site uses a combined ICF/HIPAA Authorization, verify the IRB-stamped template contains the specific description of PHI to be used, who may disclose/receive it (Sponsor, CRO, central labs, linkage vendors), expiration date or *"end of the research study"*, and revocation rights.
3. **Execute `rgl-check` and `compliance-scan`:**

```bash
# Confirm HIPAA Authorization/Waiver (RG-02.RT-03) and DUA (RG-03.RT-02) are green prior to site activation
modern-rwe-guidance rgl-check --manifest ./regulatory/rgl-manifest.csv --profile retrospective-chart

# Audit US site trackers and emails to confirm zero unredacted HIPAA identifiers
modern-rwe-guidance compliance-scan --dir ./site-104/regulatory --profile retrospective-chart
```

## Anti-Patterns & Inspection Findings

- **Claiming Safe Harbor While Collecting Exact Dates:** Labeling a study "de-identified under Safe Harbor" in the IRB application while the EDC captures exact `Month/Day/Year` of birth, infusion, and death—resulting in an unauthorized PHI disclosure.
- **Transferring an LDS Without an Executed DUA:** Receiving Limited Data Set EHR extracts (city, 5-digit ZIP, full dates) under a standard CTA that omits the mandatory `45 CFR 164.514(e)(4)` DUA prohibitions against re-identification and recipient contact.
- **Omitting Linkage Vendors from HIPAA Authorization:** Using legacy ICF/HIPAA boilerplate that names only the Sponsor and CRO, leaving external claims-tokenization hubs or DHT cloud vendors outside authorized recipients.
- **Ignoring Decedent Research Rules:** Assuming deceased-patient chart reviews require zero HIPAA paperwork—under `45 CFR 164.512(i)(1)(iii)`, Covered Entities still require documented representations regarding decedent PHI unless data are Safe Harbor de-identified (or >50 years post-death).
- **Allowing Unexecuted Partial Waivers to Cover Full Enrollment:** Using a screening-only partial HIPAA waiver to abstract full longitudinal outcomes after a patient declined or could not be reached for consent.

## CRO Matrix & Multi-Site Escalation Considerations

- **Dual-IRB / Privacy Board Tracking:** In US multi-site RWE, central IRBs (e.g., WCG, Advarra) may approve a HIPAA waiver for community clinics while academic medical centers route the waiver through an internal institutional Privacy Board. Track IRB approval (`RG-02.RT-01`) and Privacy Board HIPAA approval (`RG-02.RT-03`) as **distinct** CTMS milestones so sites are never prematurely green-lit.
- **Contract-to-Privacy Alignment:** Align CRO Contracts/Legal and Regulatory SSU specialists so DUA language matches the exact LDS vs. Coded PHI data specification in the Data Management Plan—preventing late-stage redlines after IRB approval.
- **Escalation Trigger:** If a key academic site refuses LDS transfer of 5-digit ZIP codes or exact birth dates, escalate to the Biostatistician and Sponsor RWE Lead within 3 business days to evaluate whether date-shifting or 3-digit ZIP aggregation preserves analytical validity for that site.

## Verification & Audit-Readiness Checklist

- [ ] **Pathway-to-Data Match Confirmed:** EDC fields (exact dates, ZIP granularity, device IDs) align strictly with the site's executed HIPAA pathway (Authorization, Waiver, LDS+DUA, or Expert Determination).
- [ ] **Essential Records Filed:** Executed `RG-02.RT-03` (HIPAA Authorization/Waiver) and `RG-03.RT-02` (DUA/BAA if applicable) are verified in eTMF via `modern-rwe-guidance rgl-check`.
- [ ] **Combined ICF/HIPAA Compliance:** If combined, IRB-approved ICF includes all `45 CFR 164.508` core elements and names external linkage/DHT recipients.
- [ ] **LDS Safeguards Active:** For LDS pathways, all 16 direct identifiers are stripped prior to leaving the Covered Entity and recipients are bound by DUA non-reidentification clauses.
- [ ] **Zero-PHI Operational Hygiene:** All monitoring notes, trackers, and correspondence pass `modern-rwe-guidance compliance-scan` without raw HIPAA identifiers.
