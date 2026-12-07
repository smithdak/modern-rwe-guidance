---
name: site-risk-assessment-ract-tiering
description: Implement site-level Risk Assessment and Categorization Tool (RACT) scoring and dynamic High/Medium/Low monitoring intensity adjustments across multi-site observational and hybrid cohorts.
category: rbqm-metrics-analytics
guide-type: pattern
study-types:
  - retrospective-chart
  - prospective-registry
  - pass-safety
  - pragmatic-hybrid
standards:
  - ich-e6-r3-annex-2
  - ich-m14
  - fda-rwe
  - cdisc-tmf-v1
  - alcoa-plus
systems:
  - ctms
  - edc
  - etmf
  - ehr
experimentalGuide: false
last-verified: "2026-12"
---

# Site-Level Risk Assessment (RACT) & Dynamic Monitoring Intensity Adjustments

Static monitoring schedules—such as visiting every site every 8 weeks regardless of enrollment volume or data quality—waste CRA capacity on high-performing clinics while under-monitoring struggling sites. A site-level **Risk Assessment and Categorization Tool (RACT)** dynamically assigns each activated site to **High**, **Medium**, or **Low** oversight tiers by combining inherent baseline complexity (EHR linkage, site RWE experience, delegation turnover) with live operational KRI telemetry. Aligned with ICH E6(R3) Annex 2 proportionality, dynamic RACT tiering governs remote vs. on-site visit cadence, targeted SDR/SDV sampling percentages, and triggers for escalation or step-down de-escalation.

## When to Use

- Establishing initial site monitoring tiers at Regulatory Green Light (RGL) / Site Initiation Visit (SIV) completion before First Patient In (FPI).
- Running quarterly (or post-Red-KRI) dynamic re-tiering across portfolios of 15 to 60+ sites where monitoring capacity must be concentrated on high-risk clinics.
- Justifying reduced on-site monitoring frequency or 100% remote oversight for consistently Green community or hospital EHR sites during sponsor audits or FDA/EMA inspections.
- Coordinating monitoring intensity changes with {{ GUIDE_REF('monitoring-oversight') }} and {{ GUIDE_REF('underperforming-site-rescue-plans') }}.

## Recommended Operating Model & Implementation

### 1. Weighted Site-Level RACT Scoring Model (0–100 Scale)

Score every active site at SIV completion and recalculate monthly or quarterly using objective CTMS/EDC inputs:

| RACT Dimension | Weight | Low Risk (0–3 pts) | Medium Risk (4–7 pts) | High Risk (8–10 pts) |
| :--- | :--- | :--- | :--- | :--- |
| **1. Site RWE & System Readiness** | `15%` | Prior RWE registry experience; dedicated SC; stable EHR workflow | First study on current EDC/eConsent; part-time SC | First-ever clinical study; manual paper-to-EDC transcription; no dedicated SC |
| **2. Data Capture & Linkage Complexity** | `15%` | Single-source prospective eCRF | Multi-department chart abstraction or ePRO hybrid | Custom EHR/claims/DHT pipeline or complex ICH M14 confounder rules |
| **3. Staffing & PI Oversight Stability** | `15%` | Stable PI & DoA log; zero coordinator turnover | Minor SC change with timely DoA update | PI change, unlogged delegate entries, or >1 SC turnover in 6 months |
| **4. Enrollment Velocity & Volume** | `15%` | Steady accrual (`>=75%` target); top-quartile volume | Moderate lag (`50%–74%`) or sporadic accrual | `<50%` attainment, zero accrual `>45d`, or sudden outlier surge (`>3x` median) |
| **5. Data Quality & Query Aging** | `20%` | `<10` open queries; `<=1` query `>30d` | `10–20` open queries; `2–4` queries `>30d` | Red KRI query backlog or `>=5` queries `>30d`; abstraction mismatch |
| **6. Compliance, PV & eTMF Integrity** | `20%` | `0` Major PDs; `>=95%` eTMF; `0` overdue PV/FUL actions | `1` Major PD; `85%–94%` eTMF; minor FUL delay | `>=2` Major PDs, missed/late 24h PV event, or `<85%` eTMF completeness |

**Composite Weighted Score** = `Sum(Dimension_Score * Weight) * 10` (normalized to 0–100):
- **Low Risk Tier (`0–34`):** Green operational profile; minimal manual friction.
- **Medium Risk Tier (`35–64`):** Standard baseline monitoring; targeted remediation on specific Amber dimensions.
- **High Risk Tier (`65–100` or Automatic Override):** Intensive intervention tier. **Automatic High-Risk Override** applies immediately—regardless of composite score—upon any `CTQ-02` ethics/privacy breach, late/unreported `CTQ-03` SAE/ADR, or suspected ALCOA++ data integrity issue.

### 2. Dynamic Monitoring Intensity Matrix

| Oversight Parameter | Low Risk Tier (`0–34`) | Medium Risk Tier (`35–64`) | High Risk Tier (`65–100` or Override) |
| :--- | :--- | :--- | :--- |
| **Remote Contact / Central Review** | Monthly automated KRI check + quarterly remote SDR call | Bi-weekly KRI check + bi-monthly remote SDR visit | Weekly KRI triage + bi-weekly structured remote/on-site monitoring |
| **On-Site Visit Cadence** | Triggered only (for-cause or close-out) | Annual or milestone-based hybrid visit (if prospective/PASS) | Mandatory targeted on-site or co-monitored hybrid visit within 15 business days |
| **Targeted SDR / SDV Sample** | `10%–15%` of `CTQ-01` eligibility & `100%` of `CTQ-03` SAEs | `25%–30%` of `CTQ-01` & key endpoints + `100%` of SAEs | `50%–100%` targeted `CTQ-01`/`CTQ-04` chart verification + `100%` SAEs |
| **eTMF / eISF Audit Depth** | Automated expiry/completeness check | Semi-annual full eISF reconciliation | Immediate 100% eISF & DoA reconciliation |

### 3. Hysteresis & Step-Down Rules (Preventing Tier Oscillation)

To prevent sites from bouncing between Medium and Low every month:
- **Step-Up (Immediate):** Moving to a higher risk tier happens immediately upon a Red KRI run (`modern-rwe-guidance kri-report`), Major PD, or automatic safety/ethics override.
- **Step-Down (2-Cycle Stability):** A High-Risk site may step down to Medium—and a Medium site to Low—only after **two consecutive monthly cycles** meeting all lower-tier criteria, with zero overdue FUL action items and verified CAPA closure.

## Anti-Patterns & Inspection Findings

- **Anti-Pattern — Static SIV-Only RACT:** Completing a RACT spreadsheet once at site initiation and never updating the tier after PI turnover, coordinator resignation, or a 6-month enrollment surge.
- **Anti-Pattern — Treating High Enrollment as Low Risk:** Classifying a mega-enrolling clinic as Low Risk purely because it recruits rapidly; high volume amplifies systemic abstraction or consent errors and warrants elevated SDR sampling until quality is proven.
- **Anti-Pattern — Undocumented Tier Overrides:** Manually downgrading a High-Risk site to Low Risk to save travel budget without documented Senior Site Manager and Sponsor Quality sign-off.
- **Inspection Finding — Monitoring Intensity Mismatch:** Conducting fewer visits or lower SDR than specified by the site's active RACT tier in the Monitoring Plan without a documented deviation or amendment.

## CRO Matrix & Multi-Site Escalation Considerations

### Internal CRO Matrix Responsibilities

The **Senior Site Manager / COL** owns the RACT governance schedule, approves all dynamic tier transitions and manual overrides, and balances CRA/SMA FTE allocation across regions as High-Risk sites absorb intensive co-monitoring. **Centralized Monitoring / RBQM Leads** compute monthly RACT scores by combining CTMS operational metrics with `modern-rwe-guidance kri-report` outputs. **Assigned SMAs/CRAs** execute the updated visit cadence and SDR sampling depth within 10 business days of tier notification, while **Project Management (PM)** tracks pass-through travel and monitoring unit burn against budget baselines when High-Risk tiers expand.

### Site & Sponsor-Facing Responsibilities

Sites experience RACT tiering through proportional engagement rather than punitive labels: High-Risk sites receive structured supportive touchpoints, abstraction calibration workshops, and clear 30-day milestone checklists, whereas Low-Risk sites benefit from reduced administrative intrusion and streamlined remote check-ins. Sponsors receive a quarterly **RACT Distribution & Capacity Rollup** showing site migration (for example, `6 High -> 3 High` after rescue) and transparent change-order triggers only when portfolio-wide High-Risk volume breaches contracted monitoring assumptions.

### Stage Handoffs & Escalation Paths

| RACT Event | Hand-Off Workflow | SLA | Escalation Path |
| :--- | :--- | :--- | :--- |
| **Baseline RACT Scoring** | SSU / SMA -> Senior Site Manager | At RGL / SIV completion | Lock initial tier in CTMS before FPI; confirm CRA visit plan |
| **Step-Up to High Risk** | RBQM Lead -> COL & Assigned CRA | Within 48 hours of KRI alert | Assign co-monitoring review, issue targeted MVR/FUL scope, notify Sponsor PM |
| **Persistent High Risk (>=2 Quarters)** | COL -> PM & Sponsor Governance | Within 5 business days of QBR | Initiate {{ GUIDE_REF('site-probation-reallocation-early-closure') }} assessment |
| **Approved Step-Down** | CRA -> Senior Site Manager | After 2 consecutive clean cycles | Document rationale in CTMS RACT Log and adjust next MVR schedule |

### Concrete Deliverables & Essential Records

Under **CDISC TMF Standard V1**, RACT governance relies on auditable, contemporaneous records:
- **Site RACT Scoring Workbook & Historical Tier Log** (`RG-05 - Site Initiation & Monitoring`), capturing every quarterly score, weighting formula, and timestamped tier transition.
- **Tier Adjustment & Override Justification Memos** signed by the COL/Senior Site Manager when operational overrides occur.
- **Updated Site Monitoring Schedules & SDR Sampling Worksheets** aligned to current RACT tier and filed alongside {{ GUIDE_REF('alcoa-monitoring-visit-reports') }}.
- **Quarterly RACT Migration Summary** embedded into Sponsor QBR executive reporting packs.

## Verification & Audit-Readiness Checklist

- [ ] **100% Active Site Coverage:** Every activated site has a documented baseline RACT score prior to FPI and a current quarterly/monthly recalculation.
- [ ] **Automatic Override Enforced:** Rules automatically elevate sites to High Risk for any `CTQ-02` ethics/privacy breach, late `CTQ-03` PV event, or confirmed ALCOA++ failure.
- [ ] **Hysteresis Applied:** No site steps down from High to Medium or Medium to Low without two consecutive clean monitoring cycles and zero overdue FUL items.
- [ ] **Visit & SDR Adherence Verified:** Actual MVR cadence and SDR sampling percentages match the site's active RACT tier in CTMS.
- [ ] **Audit Trail Complete:** All tier changes, override approvals, and capacity reallocations are archived under CDISC TMF V1 `RG-05`.
