# Protocol Deviation & CAPA Record — RWE-2026 / SITE-107

- **Status:** Draft
- **PHI_CHECK:** REDACTED
- **Author:** Lead Site Manager, Clinical Operations | Date: 2026-12-02
- **Reviewer:** Clinical Operations Lead (COL) | Date: 2026-12-02
- **Protocol Version:** Version 2.0 (Effective Date: 2026-06-15)

## Root Cause Analysis (5-Whys)

1. Why did un-delegated data entry occur? EDC login was provisioned prior to eISF DoA filing verification.
2. Systemic Root Cause: Missing pre-provisioning eISF gate prior to EDC access activation.

## Corrective & Preventive Actions

- **CAPA-C1:** PI completes contemporaneous source attestation for affected records on 2026-12-04 (zero backdating).
- **CAPA-P1:** Enforce mandatory eISF `RG-04.RT-04` verification before EDC production credential issuance by 2026-12-16.

## Effectiveness Check

Verify 100% of newly onboarded site staff across the next two monitoring cycles (`30` and `60` days, target evaluation date `2027-01-31`) have signed DoA timestamps preceding first EDC audit-trail entry.
