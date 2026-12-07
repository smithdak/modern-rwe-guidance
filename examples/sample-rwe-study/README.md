# Sample RWE Study Workspace (`RWE-DEMO-2026-01`)

> **100% Synthetic Demo Dataset:** All site IDs, metrics, regulatory rows, and call-note scenarios in this directory are completely fictional and created solely to demonstrate `modern-rwe-guidance` offline CLI workflows.

## Quickstart Commands (Run from Repository Root)

```bash
node skills/modern-rwe-guidance/modern-rwe.mjs doctor examples/sample-rwe-study --json
node skills/modern-rwe-guidance/modern-rwe.mjs kri-report examples/sample-rwe-study/trackers/site-portfolio-tracker.csv --format markdown
node skills/modern-rwe-guidance/modern-rwe.mjs rgl-check examples/sample-rwe-study/regulatory/rgl-manifest.csv --as-of 2026-12-06 --format markdown
node skills/modern-rwe-guidance/modern-rwe.mjs pv-triage examples/sample-rwe-study/correspondence --format markdown
node skills/modern-rwe-guidance/modern-rwe.mjs compliance-scan examples/sample-rwe-study --format markdown
node skills/modern-rwe-guidance/modern-rwe.mjs redact examples/sample-rwe-study/correspondence/site-104-call-notes-synthetic.md --check
```
