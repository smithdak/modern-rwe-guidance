---
name: site-probation-reallocation-early-closure
description: "Objective governance for placing persistently non-performing RWE sites on formal Probation, reallocating patient enrollment slots, or executing compliant Early Site Closure."
category: recruitment-rescue
guide-type: compliance
study-types:
  - retrospective-chart
  - prospective-registry
  - pass-safety
  - pragmatic-hybrid
standards:
  - ich-e6-r3-annex-2
  - ema-gvp-viii
  - cdisc-tmf-v1
  - alcoa-plus
  - hipaa
  - gdpr
systems:
  - ctms
  - etmf
  - edc
  - safety-db
experimentalGuide: false
last-verified: "2026-12"
---

# Objective Governance for Site Probation, Patient-Slot Reallocation & Early Site Closure

Keeping chronically zero-enrolling or non-compliant sites open indefinitely drains monitoring budgets, skews portfolio forecasts, and delays critical FDA RWE or EMA PASS regulatory milestones. Conversely, abruptly terminating a site without objective data, contractual notice compliance, or a humane transition plan for already-enrolled patients damages Sponsor reputation and creates inspection risk. Defensible governance separates emotion from evidence: clear quantitative triggers govern formal Site Probation, competitive patient-slot reallocation, and—where recovery fails—compliant Early Site Closure.

## When to Use

- Governing sites that failed 30/60/90-day Site Rescue Plans (`0` FPI at Day 90+ post-activation or persistent `<25%` accrual without viable EHR pool).
- Executing immediate slot reallocation or early closure following irreversible site changes (PI departure without qualified replacement, EHR migration loss, or unresolved Critical quality/PI oversight failure).
- Managing Sponsor-CRO joint termination decisions under Clinical Trial Agreement (CTA) notice clauses while protecting already-enrolled cohort participants.

## Recommended Operating Model & Implementation

### Objective Tiered Governance Thresholds (Probation -> Reallocation -> Closure)

Apply uniform, transparent thresholds across all sites so termination decisions are perceived as fair and contractual rather than arbitrary:

| Governance Status | Objective Entry Triggers | Duration & Operational Rules | Required Sign-Offs | Exit Outcome |
| :--- | :--- | :--- | :--- | :--- |
| **Stage 1: Formal Site Probation** | Failed Day-60 SRP gate; OR unresolved Tier 1/2 CAPA >15 days overdue; OR abrupt loss of PI/sole SC with no replacement within 15 days | **30 calendar days** maximum; written Probation Notice sent to PI/institution; enrollment hold if quality-triggered | CTM + Lead CRA + Sponsor Study Lead | Achieve Probation recovery targets -> Return to Active; Fail -> Slot Reallocation / Closure |
| **Stage 2: Patient-Slot Reallocation** | Competitive enrollment cap reached elsewhere while lagging site holds unused slots; OR partial recovery (<50% target) | Reassign unallocated patient slots in CTMS to top-performing high-velocity sites or newly activated backup sites | CTM + Sponsor Clinical Ops Lead | Laggard capped at current subjects; high performers absorb remaining cohort target |
| **Stage 3: Early Site Closure** | Failed Probation (Day 90+ zero-enroller); irreversible EHR/staff loss; verified zero eligible pool; OR Critical non-compliance / data integrity breach | Immediate enrollment stop; execute CTA written termination notice (typically 15–30 days per contract); launch full COV | CTM + CRO Project Director + Sponsor Lead + QA (if quality-triggered) | Compliant participant disposition + Full COV + IRB Closure + Final Financial Settlement |

### Protecting Active Participants During Early Closure (Zero-Drop Ethics)

Even when an early-closed site enrolled only 1–4 patients in a multi-year registry or PASS cohort, **never abandon active participants** solely to save close-out costs:

1. **Option A — Retain for Passive/Minimal Follow-Up (Preferred When Quality Is Sound):** Keep the site minimally open strictly for longitudinal SoC follow-up of those 1–4 enrolled patients (closing new enrollment only), or transition data capture to pre-consented secondary EHR/claims linkage.
2. **Option B — Transfer Care / Decentralized Follow-Up:** With IRB/IEC approval and participant re-consent, transfer longitudinal follow-up to a nearby participating study site or a central decentralized/virtual PI site.
3. **Option C — Clean Participant End-of-Study:** Where local follow-up is impossible (e.g., clinic closure or quality shutdown), document clinical notification to the patient/PI, complete final EDC capture up to termination date, and reconcile safety records cleanly.

### Contractual Notice, IRB Notification & Financial Winding-Down

Execute Early Site Closure with the exact legal rigor of a planned program end (see {{ GUIDE_REF('site-closeout-archival-retention') }}):

- **CTA Notice Alignment:** Review exact CTA/CSA termination-for-convenience or termination-for-cause notice windows (typically 15–30 days written notice) with CRO Legal/Contracts before sending the termination letter (see {{ GUIDE_REF('site-contracts-cta-dua-fmv-budgets') }}).
- **Pro-Rated Financial Reconciliation:** Settle verified completed work only (e.g., actual IRB/start-up fees incurred and verified enrolled patients), recovering or withholding unearned advance payments per contract terms.
- **Mandatory Close-Out Visit (COV):** Complete 100% query resolution, PV/safety reconciliation, PI final eCRF signature, IRB/IEC Closure Notification, and CDISC TMF Standard V1 archival.

Prepare objective site closure decision packets and run final compliance checks via CLI:

```bash
modern-rwe-guidance kri-report --input ./probation-candidates.csv --focus closure-criteria
modern-rwe-guidance compliance-scan ./site-052-closure-packet --rules tmf,alcoa,phi
```

## Anti-Patterns & Inspection Findings

- **"Zombie Sites" Left Open for Years:** Keeping 20 zero-enrolling sites open in CTMS solely to avoid difficult conversations with Principal Investigators—inflating annual IRB renewal fees and distorting Sponsor site-activation metrics.
- **Unilateral Closure Without Sponsor & Contract Sign-Off:** A CRA verbally telling a coordinator *"we're closing your site"* before Sponsor approval or formal written CTA termination notice is issued.
- **Closing an Active Site Without Reconciling Enrolled Subjects' Safety:** Terminating a site with 2 enrolled PASS patients without completing final EDC/PV reconciliation or documenting how longitudinal follow-up ended.
- **Punitive / Emotional Framing:** Writing closure letters that blame the investigator personally rather than citing objective, agreed-upon enrollment timelines, portfolio capacity reallocation, or contractual clauses (see {{ GUIDE_REF('sponsor-governance-difficult-site-conversations') }}).

## CRO Matrix & Multi-Site Escalation Considerations

### Internal CRO Matrix Responsibilities

The CTM compiles the objective Probation/Closure Evidence Packet (feasibility commitment vs. 90-day funnel telemetry, SRP outcomes, and monitoring compliance history) with input from the SMA/CRA and Lead CRA. CRO Contracts/Legal verifies CTA notice terms and financial settlement language, Pharmacovigilance confirms zero unreconciled safety cases for enrolled subjects, and eTMF Specialists audit Essential Records completeness prior to issuing formal termination sign-off.

### Site & Sponsor-Facing Responsibilities

Toward the Sponsor, the CTM and CRO Project Director present the Probation/Closure Recommendation during scheduled governance reviews—pairing every proposed site closure with a concrete patient-slot reallocation plan (e.g., adding slots to top-quartile sites or activating backup sites) so total cohort sample size remains protected. Toward the site, the CTM and Lead SMA/CRA deliver the news transparently via a brief PI call followed by formal written CTA notice, guiding the coordinator smoothly through IRB closure and archival duties.

### Stage Handoffs & Escalation Paths

This governance gate receives formal escalations from failed 30/60/90-day Rescue Plans ({{ GUIDE_REF('underperforming-site-rescue-plans') }}) or from Critical quality/oversight escalations flagged during monitoring. Once Sponsor approval and formal CTA notice are executed, the site transitions immediately into the standard Site Close-Out Visit and Archival workflow with a target closure completion SLA of **<= 30–45 calendar days** from notice date.

### Concrete Deliverables & Essential Records

Formal Probation, Reallocation, and Early Closure generate six Essential Records under CDISC TMF Standard V1: (1) Objective Site Performance & Rescue Outcome Evidence Packet; (2) Sponsor-CRO Governance Approval Minutes / Sign-Off; (3) Formal Written Site Probation or CTA Termination Notice (with delivery proof); (4) Patient Disposition & Safety/PV Reconciliation Summary (for sites with >=1 enrolled patient); (5) IRB/IEC Early Study Closure Notification & Acknowledgment; and (6) Executed Early Close-Out MVR, Final Financial Settlement, and Archival Custodian Form.

## Verification & Audit-Readiness Checklist

- [ ] **Objective Data Basis Documented:** Probation, slot reallocation, or closure decision backed by verifiable CTMS/EDC funnel telemetry and prior SRP history.
- [ ] **Joint Governance Approval Logged:** Formal Sponsor and CRO operational (plus QA/Medical if quality-driven) sign-offs filed before site notification.
- [ ] **CTA Notice Compliance Verified:** Termination/probation letter drafted by Contracts/Legal strictly following contract notice windows and payment reconciliation terms.
- [ ] **Enrolled Participants Protected:** Explicit disposition plan documented for any active patients (continued passive/linkage follow-up, site transfer, or clean study end).
- [ ] **Full COV & PV Reconciliation Completed:** Zero open queries, 100% safety reconciliation, PI final eCRF e-signatures, and IRB closure notification archived in eTMF.
- [ ] **CTMS & EDC Status Updated:** Site status transitioned to `Closed - Early Termination`, slots reallocated in CTMS, and write access revoked post-DBL.
