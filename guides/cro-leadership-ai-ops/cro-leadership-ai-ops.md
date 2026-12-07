---
name: cro-leadership-ai-ops
description: Establish the Senior Site Manager and Clinical Operations Lead (COL) operating model inside a global CRO matrix, coordinating PM, RSU, DM, PV, and Biostatistics/Epi.
category: cro-leadership-ai-ops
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
  - safety-db
experimentalGuide: false
last-verified: "2026-12"
---

# Senior Site Manager Operating Model Inside a Global CRO Matrix (COL, PM, RSU, DM, PV, Biostats/Epi)

Managing 20 to 80+ RWE sites inside a global CRO—such as IQVIA, Parexel, ICON, Syneos Health, PPD, or Fortrea—requires operating without direct line authority over cross-functional peers. Unlike single-function clinic coordinators, a **Senior Site Manager / Clinical Operations Lead (COL)** must orchestrate Regulatory Start-Up (RSU), Project Management (PM), Data Management (DM), Pharmacovigilance (PV), Centralized Monitoring/RBQM, and Biostatistics/Epidemiology toward unified study milestones. This overview defines the matrix RACI model, weekly operating cadence, capacity governance, and escalation architecture that keep large observational and pragmatic-hybrid cohorts inspection-ready.

## When to Use

- Onboarding as a newly assigned COL or Senior Site Manager on a multi-regional RWE, PASS, prospective registry, or pragmatic-hybrid program.
- Resolving cross-functional friction—such as RSU handing off "activated" sites that lack EDC access, or DM issuing hundreds of non-CtQ queries that overwhelm community clinics.
- Establishing standardized weekly internal matrix huddles, workload balancing across SMAs/CRAs, and escalation SLAs before First Patient In (FPI).
- Coordinating leadership workflows across {{ GUIDE_REF('mentoring-smas-mvr-quality-review') }}, {{ GUIDE_REF('sponsor-governance-difficult-site-conversations') }}, and {{ GUIDE_REF('high-volume-site-portfolio-management') }}.

## Recommended Operating Model & Implementation

### 1. Global CRO Matrix RACI for RWE Execution

Clear decision rights prevent dropped handoffs between functional silos:

| Core Operational Workstream | Senior Site Mgr / COL | Project Mgr (PM) | Start-Up (RSU) | Data Mgmt (DM) | Drug Safety (PV) | Biostats / Epi |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Site Feasibility & Selection** | **A / R** | C | C | I | I | C (Power/Bias) |
| **IRB/IEC, CTA/DUA & RGL Gate** | **C** (Readiness) | **A** | **R** | I | I | I |
| **SIV, Abstraction & EDC Onboarding** | **A / R** | I | C | C (Accounts) | C (PV Rules) | I |
| **Ongoing Monitoring, MVRs & Rescue** | **A / R** | C | I | C (Queries) | C (Reconcile) | I |
| **Query Aging & EHR/Claims Linkage** | C (Site Follow-Up) | I | I | **A / R** | I | C (Confounders) |
| **24h SAE/ADR Triage & Safety Rec** | C (Site Outreach) | I | I | C | **A / R** | I |
| **HMA-EMA / FDA Interim & Final Reports** | C (Site Status) | **R** | C | C | C | **A / R** |

*(R = Responsible, A = Accountable, C = Consulted, I = Informed)*

### 2. Weekly CRO Matrix Operating Rhythm

1. **Monday — Internal COL + SMA/CRA Portfolio Stand-Up (30 min):** Review `modern-rwe-guidance kri-report` Red/Amber sites, MVR/FUL aging (`>10 BD` / `>5 BD`), upcoming co-monitoring visits, and rescue plan checkpoints.
2. **Wednesday — Cross-Functional Matrix Core Team Call (45 min):** PM chairs; RSU reports RGL pipeline blockers, DM flags query-aging spikes and EHR ingestion lags, PV confirms 100% 24h SAE reconciliation, and COL aligns site-facing communications so clinics receive **one consolidated CRO voice**.
3. **Thursday — Sponsor Weekly Operational Sync (30 min):** Present synchronized data-cutoff metrics, pre-vetted rescue interventions, and clear asks requiring sponsor medical/regulatory input.
4. **Bi-Weekly — Capacity & FTE Burn Calibration:** Track CRA/SMA site-to-FTE ratios (typically `12–18` active RWE sites per dedicated SMA/CRA depending on RACT tier mix) and rebalance assignments before quality slips.

### 3. Single-Voice Site Communication Protocol

Community practices and academic registries suffer burnout when RSU, DM, Site Payments, and CRAs email investigators separately on the same day. The Senior Site Manager enforces a **Single-Voice Rule**: all operational escalations, rescue notices, and multi-department asks route through or copy the assigned SMA/CRA, documented inside CTMS communication logs and mirrored in Follow-Up Letters.

```bash
modern-rwe-guidance kri-report --input ./data/site-tracker.csv --profile pass-safety --format md
modern-rwe-guidance rgl-check --manifest ./data/rgl-manifest.csv --profile pass-safety
```

## Anti-Patterns & Inspection Findings

- **Anti-Pattern — Functional Silo "Throw-Over-the-Wall" Handoffs:** RSU marking a site "Activated" in CTMS without verifying EDC credentials, EHR linkage readiness, or PI DoA completion, causing 45-day Activation-to-FPI deadlocks.
- **Anti-Pattern — Conflicting Site Directives:** DM emailing a coordinator demanding immediate retrospective query closure on the same day the COL negotiates a focused 30-day rescue plan prioritizing prospective `CTQ-01` enrollment.
- **Anti-Pattern — Heroic Unlogged Workarounds:** Senior Site Managers personally fixing site eTMF errors via undocumented side emails rather than coaching the assigned SMA and logging formal MVR/FUL actions.
- **Anti-Pattern — Shadow Spreadsheets Overriding CTMS/eTMF:** Maintaining private local trackers that diverge from CTMS/Veeva Vault official dates, creating contradictory inspection timelines.
- **Inspection Finding — Unclear PI & Sponsor Delegation:** Inability to trace who approved a site monitoring frequency change or protocol deviation classification across CRO functional leads.

## CRO Matrix & Multi-Site Escalation Considerations

### Internal CRO Matrix Responsibilities

The **Senior Site Manager / COL** acts as the operational integrator for all site-facing clinical execution, holding direct accountability for SMA/CRA coaching, MVR quality review, site RACT tiering, and underperforming-site rescue. **Project Management (PM)** governs scope, timeline critical path, sponsor change orders, and cross-functional risk logs. **Functional Leads (RSU, DM, PV, Biostats/Epi)** retain technical authority over their specialized deliverables—meaning the COL never overrides PV medical causality assessments or Biostatistics SAP rules, but escalates operational execution bottlenecks immediately to functional directors when SLAs slip.

### Site & Sponsor-Facing Responsibilities

To **sites**, the COL represents stability and practical support: stepping into high-friction PI conversations, streamlining eTMF/EDC hurdles, and protecting coordinators from redundant CRO administrative requests. To **sponsors**, the COL serves as the clinical operations authority during weekly syncs and QBRs—translating raw site behavior into clear operational forecasts, staffing adjustments, and evidence-based closure or reallocation recommendations without defensive blame-shifting across CRO departments.

### Stage Handoffs & Escalation Paths

| Matrix Boundary | Handoff Criteria | SLA | Escalation Path |
| :--- | :--- | :--- | :--- |
| **RSU -> COL (Site Activation)** | `rgl-check` 100% pass, CTA/DUA executed, EDC/eTMF accounts live | `<=2 BD` post-RGL | Unresolved access gaps escalate to RSU Lead & PM within 48h |
| **COL -> PV (Potential Safety Signal)** | Unreported SAE/ADR discovered in MVR/correspondence (`pv-triage`) | `<24 hours` | Immediate Safety DB submission + PV Lead & Medical Monitor alert |
| **DM -> COL (Query/EHR Stagnation)** | Site breaches Red KRI on aged queries `>30d` or EHR feed drops `>14d` | `<=3 business days` | Joint DM-COL site remediation call + FUL action item |
| **COL -> Functional Director (Matrix SLA Miss)** | Internal CRA/RSU/DM deliverable misses 2 consecutive SLAs | `<=5 business days` | PM & COL escalate to Functional Line Manager for FTE backfill |

### Concrete Deliverables & Essential Records

Under **CDISC TMF Standard V1**, matrix leadership governance is evidenced through:
- **Study Communication & Escalation Matrix / Clinical Operations Plan** (`RG-01 - Study Governance & Protocol`), defining RACI, escalation SLAs, and cross-functional handoff gates.
- **Core Team & Governance Meeting Minutes with Decision Logs** (`RG-01 - Study Governance & Protocol`), documenting cross-functional alignment on risk and staffing actions.
- **RSU-to-ClinOps Site Activation Handoff Checklists** (`RG-05 - Site Initiation & Monitoring`), confirming zero-gap operational readiness prior to SIV/FPI.
- **Co-Monitoring & SMA Competency Oversight Logs** supporting team calibration and {{ GUIDE_REF('ai-assisted-site-ops-fda-credibility-gmlp') }}.

## Verification & Audit-Readiness Checklist

- [ ] **Matrix RACI Approved Pre-FPI:** All functional leads (COL, PM, RSU, DM, PV, Biostats/Epi) have signed off on decision rights and handoff SLAs.
- [ ] **Synchronized Weekly Operating Rhythm:** Internal SMA stand-up, cross-functional core team call, and sponsor sync operate off a single locked data-cutoff timestamp.
- [ ] **Single-Voice Site Governance:** Site escalations and corrective plans route through documented CTMS/FUL channels without conflicting multi-department emails.
- [ ] **Workload & RACT Balance:** Active site-to-SMA/CRA assignments reflect RACT risk complexity rather than raw headcount alone.
- [ ] **CDISC TMF V1 Governance Trail:** Core team minutes, RSU-to-COL handoffs, and escalation decisions are filed contemporaneously under `RG-01` and `RG-05`.
