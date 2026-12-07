# CDISC TMF Standard V1, eTMF/eISF Readiness & SMART CAPA

## 1. CDISC TMF Standard V1 Record Group Crosswalk for RWE

Every site's eISF and study eTMF must tell a complete, contemporaneous inspection story using **CDISC TMF Standard V1** Record Groups (`RG`) and Record Types (`RT`):

| CDISC TMF V1 Code | Record Group & Record Type | Legacy DIA ID (Crosswalk Only) | RWE Inspection Checkpoints |
| --- | --- | --- | --- |
| `RG-01.RT-01` | 01 Governance: Signed Protocol & Amendments | `02.01.01` | PI signature dated on active version; aligned with ICH M14 / E6(R3) Annex 2 |
| `RG-01.RT-02` | 01 Governance: HMA-EMA Catalogue Registration | `01.02.03` | Mandatory for `pass-safety` / EU NIS (retired EU PAS Register avoided) |
| `RG-02.RT-01` | 02 Ethics/Privacy: IRB/IEC Approval, Exemption, or Waiver | `04.01.02` | Active non-expired approval/waiver prior to chart access or FPI |
| `RG-02.RT-02` | 02 Ethics/Privacy: Approved ICF / eConsent Template | `04.01.03` | Version & IRB approval date match enrolled subjects (`prospective`, `pass`, `hybrid`) |
| `RG-02.RT-03` | 02 Ethics/Privacy: HIPAA Auth / Waiver / LDS DUA Basis | `04.04.01` | Documented US privacy pathway or EU GDPR Art. 6/9 basis |
| `RG-03.RT-01` | 03 Legal: Executed CTA / CSA | `05.02.07` | Dual-signed & dated before RGL issuance |
| `RG-03.RT-02` | 03 Legal: Executed DUA / DPA | `05.02.09` | Executed before any EHR/claims transfer or chart abstraction |
| `RG-04.RT-01` | 04 Personnel: PI CV & Medical License | `05.02.04` | CV signed/dated within 2 years; active unexpired license |
| `RG-04.RT-02` | 04 Personnel: GCP / RWE Training Certificates | `05.02.05` | Current ICH E6(R3) training for PI & delegated staff |
| `RG-04.RT-03` | 04 Personnel: Financial Disclosure Form (FDF) | `05.02.02` | Required prior to activation for FDA-regulated prospective/PASS/device cohorts |
| `RG-04.RT-04` | 04 Personnel: Site Delegation of Authority (DoA) Log | `05.02.18` | PI signs & dates each delegation line *before* delegate performs task |
| `RG-05.RT-01` | 05 Initiation: SIV Report / Remote Onboarding Confirmation | `05.04.03` | Filed prior to FPI |
| `RG-06.RT-01` | 06 Safety/PV: Site PV Procedure & Reconciliation Log | `07.01.01` | Confirms 24h SAE/ADR/device escalation pathway |
| `RG-07.RT-01` | 07 RWD/Systems: Abstraction Manual & System Attestation | `10.02.01` | Confirms CSA/Part 11/Annex 11 access & codebook training |

## 2. eTMF / eISF CTQ Inspection Readiness Targets

- **Target Completeness:** `>= 90%` (`retrospective-chart`), `>= 92%` (`prospective-registry`, `pragmatic-hybrid`), and `>= 95%` (`pass-safety`).
- **Contemporaneous Filing SLA:** File finalized MVRs, FULs, IRB renewals, and DoA updates within **10 business days** of signature/receipt; avoid pre-audit "TMF batch dumps".

## 3. Protocol Deviation (PD) Classification & SMART CAPA Workflow

1. **Classify Impact:**
   - **Important / Major PD:** Impacts subject safety, rights/welfare (e.g., missing/wrong-version ICF or HIPAA waiver), primary eligibility/endpoint integrity, or 24h PV reporting.
   - **Minor PD:** Administrative or non-systemic variance with zero CtQ impact (e.g., SoC visit `3` days outside target window without missed safety data).
2. **Containment First (Day 0–2):** Pause affected workflow (e.g., un-delegated EDC entry), notify COL/Medical Monitor, and execute contemporaneous documented remediation (never backdate).
3. **5-Whys Root Cause & SMART CAPA (`scaffold pd-capa`):**
   - Reject generic *"staff retrained"* root causes. Identify systemic process failures (e.g., missing pre-provisioning DoA gate before EDC login issuance).
   - Define **Specific, Measurable, Achievable, Relevant, Time-bound** Corrective and Preventive actions plus an explicit **30/60-day Effectiveness Check metric** (`0` repeat occurrences across `2` monitoring cycles).
