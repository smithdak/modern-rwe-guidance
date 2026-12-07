---
name: ema-gvp-module-viii-encepp-catalogues
description: Operationalizing EMA GVP Module VIII (PASS), ENCePP Guide Rev 4, DARWIN EU alignment, and mandatory registration in the HMA-EMA Catalogues of RWD sources and studies.
category: rwe-foundations
guide-type: compliance
study-types:
  - pass-safety
  - prospective-registry
  - retrospective-chart
standards:
  - ema-gvp-viii
  - encep-rev-4
  - ich-m14
  - cdisc-tmf-v1
  - gdpr
systems:
  - ctms
  - etmf
  - edc
  - safety-db
experimentalGuide: false
last-verified: "2026-12"
---

# EMA GVP Module VIII (PASS), ENCePP Rev 4 & HMA-EMA Catalogues of RWD Sources/Studies

In the European Economic Area (EEA) and UK, Post-Authorization Safety Studies (PASS) and regulatory-grade non-interventional studies are governed by **EMA Good Pharmacovigilance Practices (GVP) Module VIII**, the **ENCePP Guide on Methodological Standards in Pharmacoepidemiology (Rev 4)**, and **DARWIN EU** interoperability standards. Crucially, European regulators replaced the legacy EU PAS Register and ENCePP Resources Database with the unified **HMA-EMA Catalogues of real-world data sources and studies** (`catalogues.ema.europa.eu`). Sponsors and CROs managing European PASS or NIS portfolios must embed Catalogue registration, PRAC protocol/report milestones, and strict GVP Module VIII safety reconciliation directly into start-up and monitoring gates.

## When to Use

- When planning, starting up, or monitoring any EU Category 1, 2, or 3 PASS (imposed or voluntary) or EEA/UK multi-country non-interventional registry.
- During Regulatory Green Light (RGL) verification (`rgl-check`) to confirm HMA-EMA Catalogue study registration and PRAC/NCA protocol endorsement before site activation.
- When mapping European site RWD sources into OMOP CDM / DARWIN EU-compatible metadata schemas or preparing ENCePP Study Seal compliance files.
- When training EU SMAs, CRAs, and Local Regulatory Leads on the differences between GVP Module VIII PASS rules and EU Clinical Trials Regulation (EU CTR 536/2014).

## Recommended Operating Model & Implementation

Structure European PASS and NIS operations around GVP Module VIII classification, HMA-EMA Catalogue lifecycle updates, and ENCePP Rev 4 transparency:

| PASS / EU NIS Component | Regulatory Mandate (2026 Current) | Clinical Operations Execution Requirement | Essential Record (`CDISC TMF V1`) |
| :--- | :--- | :--- | :--- |
| **GVP Module VIII Category Tiering** | Distinguish Category 1 (imposed obligation), Category 2 (specific obligation), and Category 3 (voluntary/RMP commitment) PASS | Calibrate RACT, PRAC submission timelines, and RGL hold rules by Category; verify non-interventional status outside EU CTR 536/2014 | `RG-01.RT-01` Signed Protocol & RMP/PRAC Endorsement |
| **HMA-EMA Catalogues Registration** | Replaces retired EU PAS Register & ENCePP Resources Database; mandatory study registration before data collection begins | Register protocol metadata, upload public protocol abstract prior to FPI, and track progress/final report updates within statutory deadlines | `RG-01.RT-02` HMA-EMA Catalogue Confirmation |
| **ENCePP Rev 4 & Code of Conduct** | Requires scientific independence, conflict-of-interest declarations, and methodological transparency (including ICH M14 alignment) | File signed Investigator/Steering Committee independence & financial disclosures; archive ENCePP checklist | `RG-04.RT-03` Disclosures & ENCePP Checklist |
| **GVP Module VIII Safety & PRAC Reporting** | Primary data collection PASS requires 24h solicited/unsolicited ADR/SAE capture; secondary-use PASS relies on aggregate analysis | Configure site safety training, 24h PV intake, and monthly EDC-to-Safety DB reconciliation; track interim/final PASS study report SLAs | `RG-06.RT-01` Site PV Procedure & Reconciliation Log |

### Key Operational Workflows for EU PASS / NIS

1. **Gate Activation on HMA-EMA Catalogue Registration:** Treat `RG-01.RT-02` (HMA-EMA Catalogue study ID and published protocol record) as a hard RGL blocker prior to European site activation (`rgl-check`). Never cite or attempt to file in the retired EU PAS Register.
2. **Coordinate Country-Specific Ethics & NCA Notifications:** Even though non-interventional PASS studies are exempt from EU CTR 536/2014 CTIS submissions, individual Member States enforce divergent notifications (e.g., BfArM/PEI and Landesärztekammer rules in Germany, CNIL/CESREES/MR-004 in France, AIFA RSO registry in Italy, AEMPS in Spain). Track each country's local requirement explicitly in the Country SSU Tracker.
3. **Align Data Source Metadata with HMA-EMA & DARWIN EU:** When profiling hospital networks or national registries as RWD sources, capture standardized metadata (population coverage, coding systems, latency, OMOP CDM readiness) consistent with the HMA-EMA Catalogue of RWD Sources.
4. **Enforce GVP Module VIII Progress & Final Report Deadlines:** Maintain CTMS milestone alerts for 12-month progress reports (where imposed) and the 12-month post-data-collection Final Study Report submission to PRAC/NCAs and HMA-EMA Catalogues.

See {{ GUIDE_REF('ich-m14-non-interventional-safety') }}, {{ GUIDE_REF('global-regional-nis-regulatory-nuances') }}, {{ GUIDE_REF('pharmacovigilance-safety-rwe-pass') }}, and {{ GUIDE_REF('gdpr-cross-border-clinical-privacy') }} for country execution details.

## Anti-Patterns & Inspection Findings

- **Referencing Retired EU PAS Register or ENCePP Resources Database:** Leaving outdated references to the retired EU PAS Register in protocol templates, SOPs, or eTMF checklists instead of the unified HMA-EMA Catalogues demonstrates lack of 2026 regulatory currency during EMA/PRAC inspections.
- **Activating EU Sites Before PRAC Protocol Endorsement (Category 1/2 PASS):** Initiating patient enrollment or chart abstraction before formal PRAC assessment completion is a major GVP Module VIII non-compliance finding.
- **Confusing EU CTR 536/2014 with NIS/PASS:** Submitting a purely observational PASS to CTIS—or conversely failing to recognize when a protocol-mandated diagnostic biopsy triggers EU CTR interventional classification—derails start-up timelines by months.
- **Ignoring Local Language & GDPR DPA Requirements:** Applying US-style HIPAA waivers in EEA clinics instead of GDPR Article 6/9 lawful bases, Data Protection Impact Assessments (DPIAs), and Member State ethics/data-authority approvals stalls site activation and risks regulatory fines.

## CRO Matrix & Multi-Site Escalation Considerations

In multi-country European PASS delivery, matrix breakdowns occur most often between Central Regulatory Affairs, Local SSU Specialists, Qualified Person for Pharmacovigilance (QPPV) office, and Clinical Operations. If a country ethics committee or National Competent Authority (NCA) challenges the non-interventional classification of a PASS (for instance, questioning protocol-specified QoL questionnaires or frequency of lab tests), the Local SSU Lead must escalate to the Global Regulatory Lead, EU QPPV, and Clinical Operations Director within 24 hours. Site activation in that country must remain on administrative hold until written regulatory resolution is filed in `RG-02.RT-01`, protecting the sponsor from running an unauthorized interventional trial.

## Verification & Audit-Readiness Checklist

- [ ] PASS Category (1, 2, or 3) or NIS classification is documented, with non-interventional eligibility confirmed against EU CTR 536/2014 boundaries.
- [ ] Study is registered in the **HMA-EMA Catalogues of real-world data sources and studies** (`RG-01.RT-02`), with protocol uploaded prior to start of data collection (and no obsolete EU PAS Register filing claims).
- [ ] ENCePP Rev 4 methodological checklist and Steering Committee/Investigator conflict-of-interest declarations are signed and archived.
- [ ] Country-specific NCA, Ethics Committee, and GDPR Article 6/9 / DPIA approvals are verified in `RG-02` prior to RGL issuance.
- [ ] GVP Module VIII safety reporting rules (primary collection 24h ICSR vs. secondary use aggregate reporting) are active and verified via `modern-rwe-guidance pv-triage`.
