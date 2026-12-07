# Principal UX Design System (`DESIGN.md`)

## 1. Visual World: Clinical Editorial Precision

The interface serves clinical operations leaders who spend their day scanning multi-site trackers, regulatory matrices, and dense inspection protocols. Every surface balances **editorial calm** (`Read` mode) with **surgical operational clarity** (`Operate` mode) while never requiring technical or terminal literacy.

### Color Tokens

| Role | Light Theme (Default) | Dark Theme (`data-theme="dark"`) | Usage |
| --- | --- | --- | --- |
| Canvas Background | `#f6f8f7` | `#0b1418` | Page ground, warm alabaster / deep slate |
| Elevated Surface | `#ffffff` | `#111e24` | Reading pane, tables, workbench panels |
| Subtle Surface | `#eef3f2` | `#17272e` | Controls, table headers, code frames |
| Primary Ink | `#0f242c` | `#e7f1f2` | Headings and primary body copy (>= 12:1 contrast) |
| Secondary Ink | `#425b64` | `#9db4bd` | Metadata, table captions, secondary labels (>= 4.5:1) |
| Border / Hairline | `#d4e0e3` | `#243942` | 1px structural dividers and control edges |
| Surgical Teal Accent | `#0c5f66` | `#4fd1c5` | Active tab, primary CTA, focus rings, links |
| Teal Soft Tint | `#e3f2f3` | `#14353a` | Selected list rows, active filters |
| Semantic `GREEN` / Pass | `#067647` / `#ecfdf3` | `#5eead4` / `#0d2e27` | `GREEN_LIGHT_READY`, `100/100`, clean checks |
| Semantic `AMBER` / Warn | `#b54708` / `#fffaeb` | `#fbbf24` / `#2c220f` | Expiring credentials, warnings, amber KRIs |
| Semantic `RED` / Error | `#b42318` / `#fef3f2` | `#fca5a5` / `#331718` | `BLOCKED`, PHI leaks, 24h urgent PV, QTL breaches |

## 2. Typography & Reading Ergonomics

- **System Stack (100% Zero-CDN Offline Parity):**
  - Sans (`--font-sans`): `ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`
  - Mono (`--font-mono`): `ui-monospace, "Cascadia Code", "SFMono-Regular", Menlo, Consolas, monospace` (reserved strictly for IDs, data codes, rule IDs, and copyable prompts/CLI snippets)
- **Reading Measure:** `68ch` max-width on long-form guide prose (`line-height: 1.68`) so Senior Site Managers can read 2,000-word regulatory playbooks comfortably without eye strain.
- **Numeric Precision:** Apply `font-variant-numeric: tabular-nums` to all KRI tables, readiness scores, counts, dates, and eval calibration percentages.
- **Heading Tracking:** `-0.02em` on display/H1 headings; clear spacing ratio (more margin above headings than below).

## 3. Non-Technical Plain-English Microcopy Standard

1. **Action-First Clinical Labels:** Use plain English everywhere in primary UI (`"Scrub Patient Identifiers (PHI)"`, `"Check Site Tracker KRIs"`, `"Verify Green Light Readiness"`). Never force non-technical users to decipher developer jargon (`SARIF`, `CLI`, `BM25`, `JSON`) on primary buttons; expose technical exports cleanly as secondary choices.
2. **Error Recovery With Next Step:** Every empty or invalid upload explains *what happened* in plain language and offers a **1-click "Load Synthetic Demo Data"** button so a first-time user succeeds in 5 seconds.
3. **Copy-for-AI Workflow:** Every guide and every scrubbed note provides a **1-click Copy button** designed for pasting straight into Claude, ChatGPT, or Microsoft Copilot.

## 4. Iconography, Browser Chrome & Print Rules

- **Unified Inline SVG Icons:** 16–20px square viewBox, `1.75px` stroke width, `round` caps/joins. Zero emoji characters standing in for UI icons.
- **Browser Surfaces:** Theme custom scrollbars, `::selection` highlight (`#cde9eb` light / `#1b4d52` dark), and `:focus-visible` `2px solid` ring in surgical teal.
- **Print-to-Binder (`@media print`):** Hide navigation rails, toolbars, and theme toggles when printing a guide or MVR so Senior Site Managers can print clean inspection copies directly to PDF.

## 5. Absolute Craft Floor Bans

- No eyebrow/kicker labels above headings.
- No gradient text.
- No nested cards or repeated identical icon-heading-paragraph grids.
- No one-sided colored accent bars on rounded boxes (use full 1px borders or subtle surface tints).
- Zero external CDNs, fonts, or network requests.
