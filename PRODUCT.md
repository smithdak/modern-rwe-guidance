# Product Definition (`modern-rwe-guidance`)

## 1. Who Uses This Product

- **Primary User (Zero-Code Clinical Operator):** A **Senior Site Manager** (Lead Site Manager / Senior Site Management Associate / Clinical Site Manager) managing **15–60+ clinical sites** across Real World Evidence (RWE), Non-Interventional Studies (NIS), Late-Phase Registries, Post-Authorisation Safety Studies (PASS), and Pragmatic/Hybrid studies.
  - **Technical Baseline:** Works daily in Excel, Word, Outlook, Teams, CTMS, eTMF, EDC, and web-based AI assistants (Claude, ChatGPT, Microsoft Copilot, Gemini). **Has never written code and does not open a terminal or command prompt.**
  - **Success Criterion:** Can open the **Zero-Code Web Workbench** (online via GitHub Pages or by double-clicking `docs/index.html` offline), scrub patient identifiers in under 10 seconds, drop an Excel-exported `.csv` site tracker to get a ranked intervention queue and copy-ready Sponsor brief, check Regulatory Green Light status, screen site emails for 24-hour safety signals, and generate inspection-ready Word/Markdown drafts—without ever typing a command.
- **Secondary User (Technical Enablement / AI Agent Engineer):** Clinical Operations Systems leads, QA automation engineers, or AI coding-agent users who integrate the zero-dependency CLI (`modern-rwe-guidance`), SARIF GitHub Action, or multi-ecosystem skill packs into automated study pipelines.

## 2. Core Jobs To Be Done (Monday–Friday Workflow)

1. **Protect Patient Privacy Before Using Any AI Tool:** Paste call notes or upload `.txt`/`.md`/`.csv` notes and mask all 18 HIPAA Safe Harbor identifiers locally in the browser before copying text into any external AI chat.
2. **Catch Missed 24-Hour Safety / Pharmacovigilance Signals:** Screen correspondence and remote monitoring notes for unlogged hospitalizations, deaths, SAEs, pregnancies, or medical device malfunctions with auto-redacted excerpts.
3. **Run Weekly Portfolio KRI & QTL Triage:** Upload an Excel-exported `.csv` site tracker to score `RED`/`AMBER`/`GREEN` site tiers, detect study-level Quality Tolerance Limit (QTL) breaches, and copy a ready-to-paste Sponsor Weekly Executive Summary.
4. **Verify Regulatory Green Light (RGL) & Expiring Credentials:** Audit site Essential Records against CDISC TMF Standard V1 to pinpoint exact activation blockers and upcoming 60-day license/GCP/IRB expirations.
5. **Draft Inspection-Ready ALCOA++ Deliverables:** Generate structured MVRs, Follow-Up Letters, SIV Agendas, Feasibility Scorecards, PD/CAPAs, 30/60/90-Day Site Rescue Plans, Sponsor Updates, and Close-Out Checklists verified against 32 compliance rules.

## 3. Surface Modes

- **`Read` Mode (52-Guide Playbook Library & 2026 Standards Reference):** Calm, editorial long-form reading with `65–75ch` measure, sticky section Table of Contents, clickable cross-references, 1-click guided AI prompts, and print-to-binder formatting.
- **`Operate` Mode (Zero-Code Interactive Workbench & RWE Studio):** High-precision operational workspace with instant client-side processing, `tabular-nums` data tables, clear empty/error states, and zero-network privacy assurance.

## 4. Non-Negotiable Scope & Safety Boundaries

- **100% Offline & Client-Side:** Zero patient data, site trackers, or correspondence ever leaves the user's computer or browser tab.
- **Out of Scope (Strictly Prohibited):** Clinical medical diagnosis or patient treatment advice; fabricating, backdating, or altering ALCOA++ source records; bypassing IRB/IEC, HIPAA/GDPR, or SOP governance; or biostatistical causal-inference modeling.
