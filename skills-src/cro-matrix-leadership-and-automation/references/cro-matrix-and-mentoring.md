# CRO Matrix Governance, SMA/CRA Mentoring & Executive Escalations

## 1. Cross-Functional CRO Matrix RACI for RWE Studies

Across major CRO delivery models (e.g., IQVIA, Parexel, ICON, Syneos, PPD, Fortrea), a Senior / Principal Site Manager anchors site execution across six functional lanes:

| Operational Decision / Deliverable | Site PI / CRC | Senior Site Mgr / CRA | SSU / Regulatory | Data Mgmt (DM) | PV / Safety Desk | COL / PM (Sponsor Interface) |
| --- | --- | --- | --- | --- | --- | --- |
| **Feasibility & PSV Recommendation** | `C` | `R` | `C` | `C` | `I` | `A` |
| **sIRB / Local IRB & DUA Execution** | `C` | `C` | `R` | `I` | `I` | `A` |
| **Regulatory Green Light (`rgl-check`)** | `I` | `C` | `R` | `I` | `C` | `A` |
| **Risk-Based MVR & FUL Execution** | `I` | `R` | `I` | `C` | `C` | `A` (COL QA) |
| **EDC Query Aging & RWD Cleaning** | `R` | `C` | `I` | `A` | `I` | `I` |
| **24h SAE/ADR Escalation & Reconciliation** | `R` | `R` (Screen) | `I` | `C` | `A` | `I` |
| **30/60/90-Day Site Rescue / Probation** | `C` | `R` | `I` | `I` | `I` | `A` |

*(R = Responsible, A = Accountable, C = Consulted, I = Informed)*

## 2. Mentoring Junior SMAs & CRAs (MVR/FUL Calibration & Co-Monitoring)

To scale quality across a 15–60+ site portfolio:
- **First-3-Report Calibration:** Co-review the first three MVRs and FULs authored by any newly onboarded SMA or CRA using an explicit 5-point rubric:
  1. Zero PHI (`compliance-scan` clean).
  2. Objective ALCOA++ source citations (exact record codes, subject IDs, dates).
  3. Complete PV reconciliation statement (`0` unreported events or Safety Case IDs verified).
  4. Accurate PD classification (no Important PDs disguised as minor observations).
  5. SMART FUL action items (single role owner, exact SLA due date, concrete closure evidence).
- **Remote Co-Monitoring Cadence:** Conduct quarterly 60-minute remote co-monitoring observations for developing SMAs/CRAs and document competency sign-off in internal training logs.

## 3. Executive Sponsor QBR & High-Risk Escalation Protocol

When escalating site performance, QTL breaches, or suspected site data integrity issues (`scaffold sponsor-update`):
1. **Lead with Deterministic Telemetry:** Present exact `kri-report` Green/Amber/Red distribution, median SSU-to-RGL days, and open query `> 30d` trend lines.
2. **State Operational Root Cause & Containment:** Distinguish IRB/DUA legal bottlenecks from coordinator turnover or EHR abstraction complexity.
3. **Commit to Time-Bound Actions:** Pair every `RED` site with either a Day 30/60/90 Rescue Plan milestone or a slot-reallocation recommendation to backup Tier 1 sites.
4. **Suspected Misconduct / Fraud Escalation:** If duplicate timestamps, fabricated vitals/abstractions, or unauthorized backdating are suspected, **immediately pause site review**, preserve read-only audit trails, and escalate confidentially within **24 hours** to the COL, QA Lead, and Sponsor Quality Assurance (never confront site staff unilaterally prior to QA alignment).
