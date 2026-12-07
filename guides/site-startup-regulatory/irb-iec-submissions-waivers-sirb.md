---
name: irb-iec-submissions-waivers-sirb
description: Navigating US Central sIRB vs. Local IRB/IEC submissions, exempt/expedited review categories, and IRB waivers of Informed Consent and HIPAA Authorization in RWE studies.
category: site-startup-regulatory
guide-type: compliance
study-types:
  - retrospective-chart
  - prospective-registry
  - pass-safety
  - pragmatic-hybrid
standards:
  - ich-e6-r3-annex-2-rwe-dct
  - hipaa
  - gdpr
  - cdisc-tmf-v1
  - alcoa-plus
systems:
  - etmf
  - ctms
  - econsent
experimentalGuide: false
last-verified: "2026-12"
---

# Central sIRB vs. Local IRB Submissions, Expedited/Exempt Pathways & Waivers of Consent/HIPAA Authorization

Ethics and privacy pathway selection (`CTQ-02`) is the single highest-leverage SSU decision in RWE clinical operations. Selecting a Central single IRB (sIRB) with an appropriate expedited review or retrospective waiver pathway can activate community and network sites in **5 to 15 business days**, whereas defaulting unnecessarily to full-board local IRB submissions or requesting waivers for ineligible prospective designs triggers immediate ethics rejections and 90-day delays.

## When to Use

- During protocol operationalization and SSU package preparation to map each site to Central sIRB, Institutional Reliance Agreement, or Local IRB/IEC review.
- When preparing US Common Rule (45 CFR 46) / FDA (21 CFR 50/56) exemption, expedited review, Waiver/Alteration of Informed Consent, or HIPAA Waiver of Authorization applications.
- When onboarding sites that lack an internal IRB (community practices) vs. academic medical centers requiring reliance execution or local privacy board clearance.
- Before triggering Regulatory Green Light (`rgl-check`) to verify that `RG-02.RT-01`, `RG-02.RT-02`, and `RG-02.RT-03` match actual site data-collection workflows.

## Recommended Operating Model & Implementation

Match the ethics and privacy determination strictly to study mechanics and participant risk:

| Study Design Scenario | Typical US IRB Review Track | Consent & HIPAA Pathway | Key Operational Condition for Approval |
| :--- | :--- | :--- | :--- |
| **Retrospective Chart Review (De-Identified / LDS Output)** | **Exempt (45 CFR 46.104(d)(4))** or **Expedited Category 5** (existing data/records) | **Waiver of Informed Consent** + **HIPAA Waiver of Authorization** (or LDS DUA) | Abstractors access pre-existing charts strictly prior to protocol cut-off date; impracticability justification documented |
| **Prospective Observational Registry (Standard Care Only)** | **Expedited Category 5 / 7** (minimal risk data/survey collection) via Central sIRB | **Written or eConsent** + **HIPAA Authorization** (combined or standalone) | Zero experimental interventions; minimal-risk ePRO/QoL instruments; eConsent identity/version verified |
| **Category 1–3 PASS (Prospective Primary Data)** | **Expedited or Full Board** depending on country/board risk assessment | **Informed Consent** + HIPAA Auth (US) or GDPR Art. 6/9 notice (EU/UK) | Clear disclosure of safety data reporting to sponsor and health authorities |
| **Pragmatic Trial / Hybrid DCT (Cluster or Point-of-Care Randomization)** | **Full Board sIRB** (or FDA 21 CFR 50/56 waiver/alteration if minimal risk & criteria met) | **Streamlined eConsent** (or IRB-approved Alteration of Consent where justified) | Explicit ICH E6(R3) Annex 2 documentation of clinical care vs. research randomization risks |

### Executing the sIRB & Waiver Workflow

1. **Secure Central sIRB Protocol & Master Waiver Approval First:** Before individual site outreach, submit the Master Protocol, Abstraction Manual / eCRFs, Master ICF/eConsent, and Waiver of Consent / HIPAA Waiver justification to the Central sIRB so sites only file streamlined Site-Specific Information (SSI) add-on packets.
2. **Verify Institutional Reliance vs. Local Privacy Board Split:** Remember that even when an AMC cedes ethical review to a Central sIRB via SMART IRB or Master Reliance Agreement, the AMC's **Privacy Board** or Institutional Compliance Office often retains separate review authority over HIPAA Waivers and LDS DUAs. Submit both in parallel on Day 1.
3. **Document the 3-Prong HIPAA Waiver & 5-Prong Common Rule Justification Rigorously:** Never submit one-line waiver rationales ("study is retrospective"). Articulate why the research involves no more than minimal risk, why it cannot practicably be carried out without the waiver/PHI (e.g., thousands of historical charts across years, deceased/lost-to-follow-up patients), and the exact administrative/technical safeguards protecting identifiers (`RG-02.RT-03`).
4. **Control Protocol & ICF Version Parity:** Lock `RG-02.RT-01` (Approval/Waiver) and `RG-02.RT-02` (Approved ICF) version dates in CTMS so eConsent systems cannot render an unapproved or superseded consent version.

Cross-reference {{ GUIDE_REF('hipaa-authorization-waiver-lds-safeharbor') }}, {{ GUIDE_REF('decentralized-econsent-epro-dht-csa') }}, and {{ GUIDE_REF('regulatory-green-light-activation-gating') }}.

## Anti-Patterns & Inspection Findings

- **Requesting an Exemption While Prospectively Collecting Identifiable Data:** Filing for an IRB "Exempt" determination when coordinators will prospectively administer study-specific ePRO surveys or maintain linkable re-identification keys triggers IRB rejection or post-audit non-compliance.
- **Assuming IRB Waiver Automatically Covers HIPAA:** Under US law, an IRB Waiver of Informed Consent (45 CFR 46.116) does **not** automatically waive HIPAA Authorization (45 CFR 164.512(i)) unless the IRB/Privacy Board explicitly issues and documents both determinations.
- **Allowing Retrospective Chart Cut-Off Creep:** Pulling chart encounters dated *after* the IRB approval date on a protocol approved strictly as a retrospective pre-approval chart review violates the waiver scope and constitutes unauthorized prospective human subjects research.
- **Unapproved Site-Modified ICFs:** Allowing a local clinic to edit Sponsor-approved ICF language or remove pharmacovigilance disclosure clauses without re-submission to the governing IRB/IEC creates a critical `CTQ-02` finding.

## CRO Matrix & Multi-Site Escalation Considerations

### Internal CRO Matrix Responsibilities
The Central Regulatory Specialist prepares and maintains the Master sIRB package, protocol amendments, and continuing review calendar, while Country/Site SSU Specialists coordinate individual site SSI packets, SMART IRB reliance execution, and local IEC submissions. The Privacy/Compliance Lead reviews all HIPAA Waiver and GDPR Article 9 justifications prior to board submission, and the eTMF QC Specialist verifies exact version alignment across approval letters, stamped ICFs, and waiver certificates (`RG-02.RT-01`–`RG-02.RT-03`).

### Site & Sponsor-Facing Responsibilities
Sites without an internal IRB must complete Central sIRB Investigator Qualification and SSI forms within 5 business days of packet receipt, while AMCs with local IRBs must confirm reliance eligibility or initiate parallel Privacy Board intake on Day 1. The Sponsor Clinical & Medical Lead owns scientific justification for consent waivers, minimal-risk determinations, and global ICF core language, responding to IRB stipulations within 48 hours so board cycles are not missed.

### Stage Handoffs & Escalation Paths
Feasibility flags each site's sIRB vs. local-IRB status before SSU kickoff. During SSU, any IRB/IEC stipulation questioning study non-interventional status, requesting addition of unbudgeted local consent clauses, or delaying reliance execution > 10 business days escalates immediately from the SSU Specialist to the Regulatory Lead and Clinical Operations Lead. Major IRB rejections or conditional holds involving safety/privacy governance escalate within 24 hours to the Sponsor Regulatory Affairs Director and QA Lead before any site activation proceeds.

### Concrete Deliverables & Essential Records
Required CDISC TMF Standard V1 Essential Records include: `RG-02.RT-01` IRB/IEC Initial Approval, Exemption, or Consent Waiver Determination (with board roster/FWA compliance confirmation and continuing-review expiry date), `RG-02.RT-02` IRB-stamped Approved ICF / eConsent Template (for consented cohorts), `RG-02.RT-03` Executed HIPAA Authorization template or IRB/Privacy Board Waiver of HIPAA Authorization, and signed Institutional Reliance Agreements where applicable.

## Verification & Audit-Readiness Checklist

- [ ] Ethics review tier (Exempt, Expedited, or Full Board; Central sIRB vs. Local IRB/IEC) accurately reflects actual prospective vs. retrospective data collection mechanics.
- [ ] Both Common Rule/FDA Informed Consent status and HIPAA Privacy Rule Authorization/Waiver/LDS basis are explicitly documented in `RG-02.RT-01` and `RG-02.RT-03`.
- [ ] Retrospective chart reviews strictly enforce the protocol-defined index and data cut-off dates so post-approval encounters are not abstracted under a retrospective waiver.
- [ ] Approved ICF/eConsent version numbers and approval dates match identically across IRB letters, eConsent configuration, and eTMF (`RG-02.RT-02`).
- [ ] Continuing review expiry dates are actively tracked in CTMS with automated 60-day and 30-day renewal alerts (`rgl-check`).
