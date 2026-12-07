# HIPAA, GDPR & Zero-PHI Operational Hygiene

## 1. Choosing the Right US HIPAA Pathway (`45 CFR 164`)

Match every US RWE data flow to one of four legally distinct HIPAA mechanisms before accessing or transferring records:

| Pathway | Legal Basis | Identifiers Permitted | Mandatory Site / TMF Prerequisite |
| --- | --- | --- | --- |
| **HIPAA Authorization** | `45 CFR 164.508` | Full identifiers as authorized by patient | Signed patient authorization (standalone or combined with ICF) |
| **IRB / Privacy Board Waiver** | `45 CFR 164.512(i)` | Minimum necessary PHI for research | Documented IRB/Privacy Board Waiver (`RG-02.RT-01`, `RG-02.RT-03`) |
| **Limited Data Set (LDS)** | `45 CFR 164.514(e)` | City, State, 5-digit ZIP, exact dates (DOB, visit/service dates); NO direct identifiers (names, MRNs, SSNs, street addresses, phone/email) | Executed **Data Use Agreement (DUA)** (`RG-03.RT-02`) prohibiting re-identification |
| **Safe Harbor De-Identification** | `45 CFR 164.514(b)(2)` | Zero of the 18 identifiers (ages `> 89` aggregated to `90+`; only year of dates; 3-digit ZIP if population `> 20,000`) | Verified Safe Harbor attestation / Expert Determination (`164.514(b)(1)`) |

## 2. The 18 HIPAA Identifiers & Deterministic Redaction Tokens

Never store or share any of the 18 HIPAA identifiers in monitoring correspondence, trackers, or AI prompts. Use `modern-rwe-guidance redact` to enforce consistent masking:
- Names -> `[REDACTED_NAME]`
- Geographic subdivisions `< State` (street addresses, ZIP+4) -> `[REDACTED_ADDRESS]`
- Full dates (`DOB`, admission/discharge/visit dates when Safe Harbor required) -> `[REDACTED_DOB]`
- Telephone, Fax, Email -> `[REDACTED_PHONE]`, `[REDACTED_FAX]`, `[REDACTED_EMAIL]`
- SSNs, MRNs, Health Plan IDs, Account numbers -> `[REDACTED_SSN]`, `[REDACTED_MRN]`, `[REDACTED_HEALTH_PLAN_ID]`, `[REDACTED_ACCOUNT]`
- License/Vehicle/Device serials, URLs, IPs, Biometrics, Full-face photos, Other unique IDs -> corresponding `[REDACTED_*]` tokens.

## 3. EU/UK GDPR (`Art. 6`, `Art. 9` & Cross-Border Transfers)

- **Dual Lawful Basis Required:** Identify both a general lawful basis under **Article 6(1)** (e.g., `6(1)(f)` legitimate interest or `6(1)(e)` public interest; consent `6(1)(a)` is often disfavored in public-health PASS due to withdrawal asymmetry) AND a special-category health-data exception under **Article 9(2)** (e.g., `9(2)(j)` scientific research or `9(2)(i)` public health safety).
- **Controller / Processor Clarity:** Execute **GDPR Article 28 Data Processing Agreements (DPAs)** with sites/vendors and verify **Standard Contractual Clauses (SCCs)** + Transfer Impact Assessments (TIAs) or adequacy decisions before transferring pseudonymized EU/UK data to US/non-EEA sponsors.
- **Data Minimization & Pseudonymization:** Key-coded registry data remains **personal data** under GDPR as long as the site holds the re-identification key; keep key-code logs strictly inside the site's secure clinical environment.

## 4. Zero-PHI AI & Local CLI Gate

```bash
# Always screen raw site notes locally before reading or summarizing
modern-rwe-guidance compliance-scan correspondence/ --phi-only --format markdown
modern-rwe-guidance redact correspondence/site-104-call-notes.md --out correspondence/site-104-clean.md
```

If `phiGuardStrict: true` is active in `.mrgrc`, treat any unredacted identifier finding as a hard blocker before generating MVRs, FULs, or Sponsor summaries.
