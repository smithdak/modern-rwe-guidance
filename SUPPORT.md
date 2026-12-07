# Support & Troubleshooting

## For Non-Technical Senior Site Managers (Browser Workbench)

- **Live Workbench:** Open `https://smithdak.github.io/modern-rwe-guidance/` in Edge, Chrome, Firefox, or Safari.
- **Offline / Air-Gapped Laptop:** Download the repository ZIP from GitHub, extract it, and double-click `docs/index.html`. If your organization blocks local scripts inside unzipped folders, move the unzipped folder out of `Downloads` into `Documents` and right-click `index.html` -> **Properties -> Unblock** (Windows).
- **Excel CSV Formatting:** In Microsoft Excel, use **Save As -> CSV UTF-8 (Comma delimited) (.csv)** before uploading trackers to the KRI Scorer or RGL Checker.
- **Step-by-Step Walkthrough:** Read [GETTING_STARTED_NO_CODE.md](GETTING_STARTED_NO_CODE.md).

## For Technical & CLI Users

- **Minimum Node.js Version:** Node.js `>= 22.0.0` is required (`node --version`).
- **Workspace Diagnostics:** Run `node skills/modern-rwe-guidance/modern-rwe.mjs doctor . --json` to inspect `.mrgrc`, active study profile, and readiness score.
- **Bug Reports & Guide Requests:** Open an issue using the structured templates under `.github/ISSUE_TEMPLATE/`. Never paste real patient PHI or confidential sponsor/CRO information into public issues.
- **Security & Privacy Reports:** Follow [SECURITY.md](SECURITY.md) for private vulnerability reporting.
