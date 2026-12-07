---
name: pharmacovigilance-safety-rwe-pass
description: RWE and PASS pharmacovigilance compliance covering AE/SAE/ADR and special situations triage, 24-hour reporting timers, EDC-to-Safety DB reconciliation, and GVP inspection prep.
category: quality-etmf-safety
guide-type: compliance
study-types:
  - retrospective-chart
  - prospective-registry
  - pass-safety
  - pragmatic-hybrid
standards:
  - ema-gvp-viii
  - ich-m14
  - ich-e6-r3-annex-2
  - fda-rwe
  - cdisc-tmf-v1
systems:
  - safety-db
  - edc
  - ctms
  - etmf
experimentalGuide: false
last-verified: "2026-12"
---

# RWE & PASS Safety Reporting (AE/SAE/ADR/Special Situations, 24h Timers, EDC-to-PV Reconciliation & Inspection Prep)

Safety surveillance in Real-World Evidence and Post-Authorization Safety Studies (PASS) sits under intense regulatory scrutiny because RWE studies track marketed therapies used in diverse, multimorbid populations outside controlled Phase III exclusions. Under EMA GVP Module VIII, ICH M14, FDA post-marketing safety regulations (`21 CFR 314.80` / `600.80` / `803`), and ICH E6(R3) Annex 2, a single missed `24-hour` Serious Adverse Event (SAE) or Adverse Drug Reaction (ADR) report—or an unscreened hospitalization mentioned casually in a site email—can trigger a critical GVP/GCP inspection finding. Senior Site Managers must operationalize crystal-clear site safety rules by study type, screen operational correspondence proactively (`pv-triage`), and enforce rigorous EDC-to-Safety Database reconciliation.

## When to Use

Apply this compliance guide across every phase of safety setup, site monitoring, and data-cut readiness:

- **Safety Management Plan (SMP) & SIV Training:** Establishing exact safety collection rules (Primary vs. Secondary RWD rules) before activating any site (`RG-06.RT-01`).
- **Continuous Site Correspondence Screening:** Prior to authoring MVRs, FULs, or archiving site email threads, ensuring zero hidden safety signals sit unescalated (`modern-rwe-guidance pv-triage`).
- **Scheduled & Pre-Lock Reconciliation:** Conducting monthly/quarterly (and T-30 pre-lock) reconciliation between EDC safety pages and the global Safety Database (e.g., Argus, ArisGlobal).
- **GVP / GCP Inspection Preparation:** Demonstrating Day-0 clock integrity, medical causality documentation, and 100% follow-up closure across multi-site PASS cohorts.

Coordinate safety operations with {{ GUIDE_REF('quality-etmf-safety') }} for QMS integration, {{ GUIDE_REF('protocol-deviations-triage-reporting') }} for late-reporting PD triage, and {{ GUIDE_REF('zero-phi-ai-hygiene-redaction') }} for safe correspondence screening.

## Recommended Operating Model & Implementation

### 1. RWE Safety Collection Matrix by Study Design (EMA GVP Module VIII & FDA)

Not every RWE study collects individual safety reports identically—misapplying rules causes either under-reporting (critical compliance breach) or massive unnecessary reporting noise:

| Study Archetype | Primary vs. Secondary Data Collection | Individual Case Safety Report (ICSR) / 24h Reporting Scope | Mandatory Special Situations |
| :--- | :--- | :--- | :--- |
| **Prospective PASS / Interventional Pragmatic** | **Primary data collection** (direct patient/clinician interaction) | All SAEs, non-serious ADRs (per SMP), and fatal/life-threatening events reported within **`24 hours`** of site awareness | Pregnancy/lactation exposure, overdose, medication error, off-label use, lack of efficacy, product complaint / device deficiency |
| **Prospective Non-Interventional Registry** | **Primary data collection** | Per protocol/SMP: at minimum all **Suspected Serious ADRs** (`24h`) and protocol-defined Events of Special Interest (AESIs); solicited AEs per protocol | Pregnancy exposure, drug-device combo deficiency, occupational exposure |
| **Retrospective Chart Review / Secondary EHR** | **Secondary use of existing data** (no live patient follow-up) | Routine individual `24h` ICSR expedition is **generally NOT required** under EMA GVP VI/VIII when analyzing purely secondary historical databases; aggregate safety findings summarized in final study report (unless protocol mandates specific signal reporting) | Verify SMP explicitly documents secondary-use exemption vs. any local country exception |

### 2. The "Day 0" Awareness Clock & Four Minimum Valid ICSR Criteria

The `24-hour` reporting timer (**Day 0**) starts the moment **any** CRO, Sponsor, or Site staff member (or contracted vendor/ePRO helpdesk) becomes aware of the minimum four criteria for a valid case:
1. **Identifiable Patient** (Study Subject ID, initials/age/sex—remember: never email unredacted full names/MRNs outside secure safety portals!).
2. **Identifiable Reporter** (PI, Sub-I, study nurse, or patient).
3. **Suspect Medicinal Product / Device** (including biosimilar/lot number where applicable).
4. **Adverse Event / Outcome / Special Situation** (including pregnancy exposure even without an adverse outcome, or device malfunction with potential for serious harm).

**Crucial Site Rule:** Sites must transmit the initial `24-hour` safety report *even if* lab results, discharge summaries, or PI causality assessments are incomplete—follow-up details are transmitted subsequently within SMP timelines (`5–15 calendar days`).

### 3. Deterministic Correspondence Triage (`pv-triage`) & EDC Reconciliation

Site Managers routinely receive operational emails mentioning clinical events (*"Site 104 paused abstraction for P-019 after ER visit for acute GI bleed"*). Run offline deterministic triage across site correspondence and monitoring notes every week:

```bash
# Deterministically scan site correspondence, call notes, and trackers for unescalated AE/SAE/pregnancy/device signals
modern-rwe-guidance pv-triage --dir ./correspondence

# Redact any patient identifiers prior to forwarding case narratives or storing local logs
modern-rwe-guidance redact --input ./correspondence/site-104-safety-note.txt --output ./correspondence/site-104-clean.txt

# Verify safety procedures (RG-06.RT-01) and HMA-EMA registration (RG-01.RT-02) prior to site activation
modern-rwe-guidance rgl-check --manifest ./regulatory/rgl-manifest.csv --profile pass-safety
```

**Monthly / Pre-Lock EDC-to-Safety DB Reconciliation Checklist:**
- Reconcile **100%** of SAEs, ADRs, AESIs, pregnancies, and deaths entered in EDC against the global Pharmacovigilance Safety Database (`Argus` / `LifeSphere`).
- Verify exact matching of **Subject ID**, **Event Term**, **Onset Date**, **Seriousness Criteria**, **Outcome**, and **PI Causality** across both systems.
- Resolve every discrepancy within `<= 5 business days` (`<= 24h` for newly discovered unreported SAEs) and archive the signed Reconciliation Sign-Off Log in eTMF (`RG-06.RT-01`).

## Anti-Patterns & Inspection Findings

- **Waiting for Discharge Summaries Before Submitting the 24h Report:** Holding an inpatient hospitalization report for 12 days waiting for hospital medical records—breaching the `24-hour` Day 0 clock.
- **Ignoring "Special Situations" Without Adverse Outcomes:** Failing to report an uncomplicated pregnancy exposure, medication error, or device deficiency because "the patient wasn't harmed."
- **Relying on Delayed Claims Feeds in Hybrid PASS:** Assuming 90-day-lagged payer claims replace active investigator `24h` safety reporting in consented prospective cohorts.
- **Causal Assessment Left to Study Coordinators:** Allowing non-medically qualified coordinators to enter "Not Related" causality in EDC/SAE forms without documented PI/Sub-I physician sign-off (`RG-04.RT-04` delegation check).
- **Unreconciled Deaths or Discontinuations:** EDC End-of-Study / Discontinuation form lists *"Reason: Death"* or *"Discontinued due to Adverse Event"* with zero corresponding SAE/AE entry in the Safety Database.

## CRO Matrix & Multi-Site Escalation Considerations

- **CRO Safety Desk & SMA Alignment:** Every SMA and CRA must complete **Study-Specific PV Day-0 Training** before first site contact. When `pv-triage` flags a potential safety term in a site email, verify within `4 hours` whether the site has already transmitted the case to the Safety Desk; if not, immediately phone the site Coordinator/PI and route to CRO Pharmacovigilance.
- **Follow-Up Query Bottlenecks:** Drug Safety teams often email sites repetitive medical follow-up queries that coordinators ignore due to portal fatigue. Consolidate open PV follow-up requests into the Site Manager's weekly site call and track safety queries `> 48 hours` as Red priority actions.
- **GVP / PASS Inspection Readiness:** Maintain a master **Safety Reporting Compliance Metric** per site (`%` reported `<= 24h`, `#` overdue PV follow-ups, reconciliation status) for quarterly Sponsor Safety Governance meetings and EMA/FDA GVP inspections.

## Verification & Audit-Readiness Checklist

- [ ] **SMP & Site Safety Pathway Active:** Site-level safety procedure (`RG-06.RT-01`) and 24-hour reporting contact/portal details are verified via `rgl-check` prior to FPI.
- [ ] **PI Causality Delegation Enforced:** Only medically qualified investigators listed on `RG-04.RT-04` perform causality and expectedness assessments.
- [ ] **Routine `pv-triage` Screening:** Site emails, call logs, and monitoring notes are screened weekly via `modern-rwe-guidance pv-triage` with zero unescalated safety triggers.
- [ ] **100% EDC-to-Safety DB Reconciliation:** Monthly/quarterly and pre-lock reconciliations confirm zero mismatches across Subject IDs, event terms, dates, seriousness, deaths, and discontinuations.
- [ ] **Zero-PHI & Timeliness Evidence Filed:** All safety reconciliation logs and late-reporting PD/CAPAs pass `compliance-scan` and are filed contemporaneously in eTMF (`RG-06.RT-01`).
