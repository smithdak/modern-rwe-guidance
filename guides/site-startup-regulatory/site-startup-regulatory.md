---
name: site-startup-regulatory
description: Compressing RWE Site Start-Up (SSU) cycle times across parallel IRB/ethics, CTA/DUA contracting, Essential Records collection, and Regulatory Green Light (RGL) gating.
category: site-startup-regulatory
guide-type: overview
study-types:
  - retrospective-chart
  - prospective-registry
  - pass-safety
  - pragmatic-hybrid
standards:
  - ich-e6-r3-annex-2-rwe-dct
  - cdisc-tmf-v1
  - hipaa
  - gdpr
  - fda-rwe
systems:
  - ctms
  - etmf
  - edc
experimentalGuide: false
last-verified: "2026-12"
---

# RWE Site Start-Up (SSU) Critical Path & Cycle-Time Compression

Real World Evidence Site Start-Up (SSU) routinely suffers avoidable 90- to 150-day delays when CROs execute regulatory, ethics, DUA, and budget workflows sequentially or apply heavy interventional trial contracting templates to low-risk observational studies. Compressing SSU cycle times without sacrificing `CTQ-02` (Ethics & Privacy) or `CTQ-05` (Essential Records) requires running **three parallel workstreams**—Ethics/Privacy, Legal/Contracts/DUA, and Essential Records/Systems—anchored to clear archetype-specific SLAs and a deterministic Regulatory Green Light (RGL) gate.

## When to Use

- Immediately upon site selection confirmation to orchestrate SSU kickoff across 10 to 80+ community clinics, specialty networks, and academic hospitals.
- When diagnosing chronic SSU bottlenecks (e.g., DUA/privacy review stalling contract signature, or missing PI signatures delaying RGL).
- When establishing SSU baseline milestones, cycle-time KPIs (`activationDaysAmber` / `activationDaysRed`), and parallelization rules in CTMS.
- When onboarding SSU Associates, Regulatory Specialists, and Site Contracts Leads to RWE-specific start-up mechanics.

## Recommended Operating Model & Implementation

Run three parallel SSU tracks from **Day 0 (SSU Package Dispatch)** to **Target RGL (30–45 days community; 60–90 days AMC/IDN)**:

| Parallel SSU Track | Key Activities & Cycle-Time Levers | Community / Central sIRB Target SLA | Academic / IDN Target SLA | Critical-Path Blocker to Watch |
| :--- | :--- | :--- | :--- | :--- |
| **Track 1: Ethics & Privacy Pathway** | Central sIRB submission (or local IRB/IEC), HIPAA Waiver/Auth or GDPR Art. 6/9 DPIA, HMA-EMA Catalogue check | Days 1–21 (sIRB site add-on in 5–10 business days) | Days 1–60 (institutional reliance/local IRB) | Unaligned protocol vs. ICF/waiver language or missing privacy board review |
| **Track 2: Legal, CTA/CSA, DUA & FMV Budget** | Pre-approved standard CSA/CTA template, Data Use Agreement / DPA, FMV milestone fee schedule | Days 1–28 (parallel legal + budget redlines) | Days 1–75 (multi-office legal + IT security) | Infosec / DUA indemnity disputes over EHR extraction or data ownership |
| **Track 3: Essential Records & System Access** | Collect CDISC TMF V1 `RG-01`–`RG-07` records (signed protocol, CV/license, GCP/RWE training, FDF, DoA, PV SOP) | Days 1–25 (digital eISF/eTMF portal) | Days 1–45 (coordinator-assisted upload) | Expired medical licenses, undated DoA lines, or delayed EDC/eTMF user setup |

### SSU Critical-Path Compression Tactics

1. **Dispatch Complete "Day-0" Digital Welcome Packets:** Send protocol, blank CSA/DUA template, FMV budget grid, sIRB reliance packet, and pre-populated eISF checklist in a single portal package within 48 hours of Selection Letter acceptance.
2. **Decouple DUA / Infosec Review from Clinical Budget Negotiation:** Initiate institutional Privacy/IT Security DUA review on Day 1 rather than waiting until the per-patient FMV budget is finalized.
3. **Eliminate Unnecessary Interventional Forms:** Strip Form FDA 1572 (not legally required for non-IND observational RWE studies unless explicitly mandated by sponsor SOP—use Investigator Agreement/Protocol Signature Page instead), pharmacy/IP destruction logs, and lab normal-range binders for non-central-lab observational designs.
4. **Automate RGL Pre-Checks:** Run `modern-rwe-guidance rgl-check` weekly on all in-flight sites to catch missing signatures or expiring licenses before SIV scheduling.

Deep dive into each SSU track via {{ GUIDE_REF('irb-iec-submissions-waivers-sirb') }}, {{ GUIDE_REF('site-contracts-cta-dua-fmv-budgets') }}, {{ GUIDE_REF('regulatory-green-light-activation-gating') }}, and {{ GUIDE_REF('global-regional-nis-regulatory-nuances') }}.

## Anti-Patterns & Inspection Findings

- **Sequential "Waterfall" Start-Up:** Waiting for full IRB approval before opening CTA/DUA negotiation adds 30–60 unnecessary days to every site's critical path.
- **Demanding FDA Form 1572 on Non-IND Observational Studies:** Requiring community physicians to sign Form 1572 on a retrospective chart review or non-IND registry creates regulatory confusion over IND obligations; use a tailored Investigator Protocol Signature & Attestation form (`RG-01.RT-01`) instead.
- **Activating Sites with "Pending" DUA or Ethics Waivers:** Granting EDC access or allowing retrospective chart abstraction while legal still negotiates the DUA ("we'll backdate it later") violates `CTQ-02`, HIPAA/GDPR, and ALCOA++ contemporaneous integrity.
- **Missing Country-Specific SSU Nuances:** Treating German, French, or Japanese NIS notifications as identical to US central sIRB reliance causes immediate local regulatory holds.

## CRO Matrix & Multi-Site Escalation Considerations

### Internal CRO Matrix Responsibilities
The SSU Lead owns the critical-path tracker across all three tracks, partnering daily with the Regulatory Affairs Specialist (ethics/IRB/NCA submissions), Site Contracts & Budgets Lead (CTA/CSA, DUA, FMV negotiation), and assigned SMA/CRA (Essential Records collection and PI onboarding). The Clinical Trial Assistant (CTA/TMA) performs real-time QC on CDISC TMF V1 uploads (`RG-01` through `RG-07`) within 48 hours of receipt, while Data Management stages EDC/eConsent environments strictly on verified RGL clearance.

### Site & Sponsor-Facing Responsibilities
Site Principal Investigators and institutional research administrators must designate separate points of contact for IRB/Ethics, Legal/DUA, and Clinical Coordination at Day 0 so bottlenecks do not queue behind one person. The Sponsor Legal and Privacy Office must pre-approve fallback redline playbooks (for indemnification, publication rights, and de-identified/LDS data ownership) before SSU launch, authorizing the CRO Contracts Lead to resolve routine clause edits without multi-week Sponsor Legal round-trips.

### Stage Handoffs & Escalation Paths
Feasibility hands off to SSU via a signed Site Selection Packet containing verified IRB pathway, legal contacts, and EHR model. During SSU, any contract redline, DUA infosec objection, or IRB query stalled > 7 business days triggers automatic escalation from the SSU Specialist to the SSU Lead and Contracts Manager; stalls > 14 business days escalate to the Project Director and Sponsor Program Lead for executive legal-to-legal call or Wave 2 reserve site substitution. RGL issuance formally hands the site to the Monitoring/CRA Lead for SIV and FPI launch.

### Concrete Deliverables & Essential Records
Every activated site must have a verified, timestamped SSU dossier in CDISC TMF Standard V1 before activation: Signed Protocol (`RG-01.RT-01`), HMA-EMA Catalogue confirmation where applicable (`RG-01.RT-02`), IRB/IEC Approval or Waiver (`RG-02.RT-01`), Approved ICF/eConsent (`RG-02.RT-02`) and HIPAA/GDPR Basis (`RG-02.RT-03`), Executed CTA/CSA (`RG-03.RT-01`) and DUA/DPA (`RG-03.RT-02`), PI CV/License (`RG-04.RT-01`), Training (`RG-04.RT-02`), FDF (`RG-04.RT-03`), DoA (`RG-04.RT-04`), PV Procedure (`RG-06.RT-01`), and System Access Attestation (`RG-07.RT-01`).

## Verification & Audit-Readiness Checklist

- [ ] Parallel SSU critical path (Ethics/Privacy, CTA/DUA/Budget, Essential Records) is active in CTMS with archetype-calibrated SLA targets.
- [ ] Unnecessary interventional documents (such as Form FDA 1572 on non-IND RWE) are removed from the site regulatory packet, replaced by appropriate PI Protocol Agreement (`RG-01.RT-01`).
- [ ] Pre-approved Sponsor fallback legal/DUA redline playbook is in use to prevent 30-day legal escalations over standard clauses.
- [ ] All Essential Records are QC-verified against CDISC TMF Standard V1 (`RG-01`–`RG-07`) with zero expired licenses or undated signatures.
- [ ] Activation cycle time (`activationDays`) is tracked weekly against KRI thresholds (`kri-report`) with timely escalation for sites breaching Amber/Red thresholds.
