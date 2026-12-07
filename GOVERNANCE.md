# Project Governance

## Maintainer Model

`modern-rwe-guidance` is maintained as an open-source, vendor-neutral clinical operations guidance and tooling project under the Apache License 2.0.

- **Repository Owner & Code Owner:** `@smithdak` (see `.github/CODEOWNERS`).
- **Editorial Independence:** Guidance reflects published regulatory standards (ICH, FDA, EMA, CDISC, ISPE, HIPAA, GDPR) without endorsement of or affiliation with any specific CRO, Sponsor, or software vendor.

## Regulatory Currency & Release Cadence

1. **Continuous Verification:** Every pull request runs `npm run preflight` (`build`, `validate`, `eval:calibrate -- --check`, `test`), `npm run build:docs`, and a zero-finding self-repo SARIF compliance scan across Windows, macOS, and Ubuntu on Node 22 and Node 24.
2. **Quarterly Regulatory Review:** Guides carrying `"last-verified"` timestamps are reviewed against updated ICH, FDA, EMA, HMA-EMA Catalogue, and CDISC TMF specifications.
3. **Rule & Eval Calibration Policy:** New scanner rules require both positive-trigger fixtures and false-positive `dropWhen` tests plus eval calibration (`0%` baseline / `100%` golden).

## Clinical Scope Adjudication

Pull requests proposing clinical diagnosis/treatment guidance, patient-specific medical advice, ALCOA++ backdating/alteration workarounds, or unredacted PHI/proprietary identifiers are rejected immediately.
