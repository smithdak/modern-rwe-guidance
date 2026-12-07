# Reproducible Evaluation Suite (`evals/`)

This directory contains **14 deterministic offline evaluation tasks** (`evals/tasks.json`) measuring guided vs. unguided RWE Senior Site Manager deliverable quality.

- **Prompts** intentionally avoid naming exact guide IDs or standard numbers so they evaluate authentic retrieval and guidance compliance.
- **Baselines (`evals/fixtures/<task-id>/baseline/deliverable.md`)** represent common unguided AI failure modes (legacy ICH E6(R2)/EU PAS Register/100% SDV bleed, PHI exposure, unlogged 24h PV events, missing ALCOA++ attribution, and placeholder tokens) and calibrate to **`0/14` (`0%`)**.
- **Goldens (`evals/fixtures/<task-id>/golden/deliverable.md`)** represent inspection-ready 2026 deliverables passing every check and scoring `0` disallowed `compliance-scan` findings, calibrating to **`14/14` (`100%`)**.

## Commands

```bash
npm run eval:calibrate
npm run eval:calibrate -- --check
```
