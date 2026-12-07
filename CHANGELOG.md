# Changelog

All notable changes to `modern-rwe-guidance` will be documented in this file.

## [Unreleased]

### Added
- **Brand, Technical SEO & AI Discovery (`docs/` & `assets/`):** Added `<meta name="description">`, canonical URL, Open Graph & Twitter card meta tags, valid `SoftwareApplication` JSON-LD structured data, and inline SVG data-URI favicon to `docs/index.html`; updated `src/build/build-docs.ts` to emit `docs/robots.txt`, `docs/sitemap.xml`, and `docs/llms.txt` indexing all 52 guides and 5 browser/CLI workflows; generated `1280x640` `assets/social-preview.png` and bundled `docs/social-preview.png`.
- **Expanded Workbench & Automation Tests:** Added regression assertions in `tests/docs-workbench.test.ts` and `tests/automate.test.ts` covering SEO/discovery artifacts, `1280x640` PNG header verification, Browser-vs-CLI parity markers, `OVERDOSE_OFF_LABEL_LOE` PV triage, RGL missing ISO date checks, and KRI aged-query QTL warnings.

### Changed
- **Zero-Code Browser Workbench Parity (`docs/app.js`, `docs/styles.css`, `GETTING_STARTED_NO_CODE.md`, `README.md`):** Guarded `localStorage` theme access for strict `file://`/private-mode browsers; aligned all 5 browser tools with CLI engines (Markdown `# ` PHI header placement + note counts, KRI JSON upload + column aliases + `ZERO_ENROLLER` startup guard + `maxPortfolioQueriesGt30dPerSite` QTL warning, RGL JSON upload + `date_iso` validation, PV `OVERDOSE_OFF_LABEL_LOE` + 3-line context + benign line skips, and live ALCOA++/PHI badge audit in Doc Builder); enhanced `@media print` for inspection binder printing; and harmonized zero-code button/badge labels.
- **Agent Experience & Corpus CLI Accuracy (`guides/`, `skills-src/`):** Reconciled all 6 `SKILL.md` command references and 7 surgical guide fixes (`site-initiation-training/` CLI flags/scaffold types, `GUIDE_REF` macros in `remote-hybrid-site-selection-visits.md` and `quality-etmf-safety.md`, and Markdown table spacing in `data-ehr-dct.md`).

## [1.0.0] - 2026-12-06

### Added
- **52-Guide RWE Corpus (11 Categories):** Complete 2026 guidance covering ICH E6(R3) Consolidated Guideline & Annex 2, ICH M14, FDA RWE / Dec 2025–Feb 2026 Medical Device RWE / 7-Step AI Credibility & GMLP, EMA GVP Module VIII, ENCePP Rev 4, HMA-EMA Catalogues, CDISC TMF Standard V1, HIPAA, GDPR, ALCOA++, RBQM, and CRO Matrix leadership.
- **32-Rule Compliance, PHI, PV & ALCOA++ Scanner (`compliance-scan`):** Zero-dependency deterministic audit engine with false-positive guards, 0–100 Inspection Readiness Score (`A+`–`F`), and SARIF 2.1.0 / Markdown / JSON / Text output.
- **5 Site-Ops CLI Automations:** `redact` (HIPAA 18-identifier sanitizer), `kri-report` (RBQM RAG/Risk Score/QTL/Sponsor summary), `rgl-check` (CDISC TMF V1 & credential expiry gate), `pv-triage` (24-hour safety signal screener), and `scaffold` (9 ALCOA++ deliverable & workspace generators).
- **Offline Hybrid RAG Engine:** Zero-dep BM25 + TF-IDF cosine + RRF (`k=60`) search, `.mrgrc` study-profile policy banners, and `>9.5 KB` temp-file spill handling.
- **10-Ecosystem Multi-Agent Packaging:** Primary monoskill + 5 standalone domain packs across Claude Code, Cursor, Codex, GitHub Copilot, Antigravity, Gemini CLI, Vercel Skills CLI, Grok, Kimi, Pi, and VS Code.
- **14-Task Eval Harness & Offline Static Docs Explorer:** Reproducible `0%` baseline vs. `100%` golden calibration suite and zero-CDN `docs/` explorer.
