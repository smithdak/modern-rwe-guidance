# RWE Feasibility, Network Sourcing & Pre-Study Visits (PSVs)

## 1. Site Archetype & Network Sourcing Strategy

Real-world studies succeed when site archetypes match the data capture model rather than defaulting to traditional academic Phase III trial centers:

| Study Profile | Primary Target Site Archetypes | Key Selection Differentiators |
| --- | --- | --- |
| `retrospective-chart` | Integrated Delivery Networks (IDNs), specialty group practices, oncology/cardiology EHR networks | Verified structured + unstructured chart history (`>= 3-5` years lookback), dedicated Health Information Management (HIM) / abstractor pool, rapid DUA execution |
| `prospective-registry` | High-volume community clinics, disease centers of excellence, multi-specialty outpatient networks | Standard-of-Care (SoC) patient throughput, low coordinator turnover, eConsent/ePRO adoption readiness |
| `pass-safety` | Prescribing specialty centers, post-authorisation surveillance networks, national registry hubs | Proven 24-hour PV escalation discipline, long-term follow-up infrastructure, EU/US regulatory inspection track record |
| `pragmatic-hybrid` | Point-of-care EHR-enabled health systems, decentralized clinic networks | FHIR/OMOP/EDC integration maturity, remote visit capability, DHT/ePRO support |

## 2. Weighted Objective Feasibility Scorecard

Replace subjective "PI enthusiasm" estimates with a 100-point weighted scoring model (`scaffold feasibility-scorecard`):

| Domain | Weight | Evaluation Criteria (Objective Evidence Required) |
| --- | --- | --- |
| Eligible Patient Pool (Funnel-Adjusted) | 30% | EHR query count over past 12 months multiplied by `0.35`–`0.50` realistic consent/eligibility attrition factor |
| Data Provenance & Informatics | 25% | EHR vendor & version, external clinic record retrieval rate, structured lab/pathology completeness, remote monitor EHR portal availability |
| Site Staffing & Bandwidth | 20% | Dedicated Study Coordinator / Abstractor FTE allocation, active competing study load (`<= 4` competing protocols per CRC) |
| Startup & Legal Velocity | 15% | Historical CTA/DUA median cycle time (`<= 45` days target), acceptance of sIRB or streamlined local IRB exemption/waiver |
| Quality & Inspection History | 10% | Prior regulatory audit outcomes, zero unresolved major CAPAs, PI/staff GCP/ICH E6(R3) currency |

**Selection Tiers:**
- `>= 80`: **Tier 1 Priority Site** — Advance immediately to SSU package dispatch.
- `65–79`: **Tier 2 Conditional / Backup** — Advance only after closing documented gap (e.g., naming dedicated abstractor or confirming remote EHR view-only access).
- `< 65`: **Decline** — Issue neutral feasibility close-out notice and retain in network database.

## 3. Remote & Hybrid Pre-Study Visit (PSV) Execution

Under ICH E6(R3) Annex 2, remote/hybrid PSVs are the default for non-interventional RWE unless complex local biobanking or device integration requires on-site assessment:
1. **Pre-Visit Tech Check (T-3 Days):** Test screen-sharing of redaction-safe EHR schema navigation (never display live patient charts containing unredacted PHI during PSVs; use synthetic test-patient views or aggregate report screens).
2. **Chart-to-Case-Report Walkthrough:** Verify where diagnosis dates, biomarker labs, concomitant medications, and clinical outcomes reside (structured flowsheets vs. scanned PDFs vs. free-text notes).
3. **Accrual Funnel Reality Check:** Walk the PI through a deterministic funnel:
   - Total annual clinic encounters -> Meets core diagnosis/exposure (`%`) -> Meets lookback/follow-up window (`%`) -> Consents/eligible after exclusions (`%`) -> **Realistic monthly enrollment**.
4. **ALCOA++ PSV Report:** File PSV report in eTMF (`CDISC TMF V1` Record Group `04/05` equivalent) within **5 business days** of visit completion.
