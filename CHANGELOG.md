# Changelog

All notable changes to `modern-rwe-guidance` will be documented in this file.

## [1.0.0] - 2026-12-06

### Added
- **52-Guide RWE Corpus (11 Categories):** Complete 2026 guidance covering ICH E6(R3) Consolidated Guideline & Annex 2, ICH M14, FDA RWE / Dec 2025–Feb 2026 Medical Device RWE / 7-Step AI Credibility & GMLP, EMA GVP Module VIII, ENCePP Rev 4, HMA-EMA Catalogues, CDISC TMF Standard V1, HIPAA, GDPR, ALCOA++, RBQM, and CRO Matrix leadership.
- **32-Rule Compliance, PHI, PV & ALCOA++ Scanner (`compliance-scan`):** Zero-dependency deterministic audit engine with false-positive guards, 0–100 Inspection Readiness Score (`A+`–`F`), and SARIF 2.1.0 / Markdown / JSON / Text output.
- **5 Site-Ops CLI Automations:** `redact` (HIPAA 18-identifier sanitizer), `kri-report` (RBQM RAG/Risk Score/QTL/Sponsor summary), `rgl-check` (CDISC TMF V1 & credential expiry gate), `pv-triage` (24-hour safety signal screener), and `scaffold` (9 ALCOA++ deliverable & workspace generators).
- **Offline Hybrid RAG Engine:** Zero-dep BM25 + TF-IDF cosine + RRF (`k=60`) search, `.mrgrc` study-profile policy banners, and `>9.5 KB` temp-file spill handling.
- **10-Ecosystem Multi-Agent Packaging:** Primary monoskill + 5 standalone domain packs across Claude Code, Cursor, Codex, GitHub Copilot, Antigravity, Gemini CLI, Vercel Skills CLI, Grok, Kimi, Pi, and VS Code.
- **14-Task Eval Harness & Offline Static Docs Explorer:** Reproducible `0%` baseline vs. `100%` golden calibration suite and zero-CDN `docs/` explorer.
