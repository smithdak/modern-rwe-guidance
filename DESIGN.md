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
| Secondary Ink | `#425b64` | `#a6bcc5` | Metadata, table captions, secondary labels (>= 4.5:1) |
| Border / Hairline | `#d4e0e3` | `#243942` | 1px structural dividers and control edges |
| Surgical Teal Accent | `#0c5f66` | `#4fd1c5` | Active tab, primary CTA, focus rings, links |
| Teal Soft Tint | `#e3f2f3` | `#14353a` | Selected list rows, active filters |
| Semantic `GREEN` / Pass | `#067647` / `#ecfdf3` | `#5eead4` / `#0d2e27` | `Green Light Ready`, `100/100`, clean checks |
| Semantic `AMBER` / Warn | `#b54708` / `#fffaeb` | `#fbbf24` / `#2c220f` | Expiring credentials, warnings, amber KRIs |
| Semantic `RED` / Error | `#b42318` / `#fef3f2` | `#fca5a5` / `#331718` | `Activation Blocked`, PHI leaks, 24h urgent PV, QTL breaches |

## 2. Mobile-First Architecture & Zero-Overflow Responsive Design

- **Single-Row Sticky Tab Strip (`<= 768px`):** On mobile, the brand header (`.topbar-bar`) scrolls away naturally while only the compact single-row scrollable tab strip (`.primary-nav`, `~44px` tall) remains sticky at `top: 0`. The 5 Workbench subtabs also sit in a single horizontally scrollable pill strip (`.subtabs`).
- **Stacked Card-Tables (`.responsive-cards` + `.table-scroll`):** Every table is wrapped in `.table-scroll`. At `<= 720px`, operational tables transform cleanly into labeled vertical cards via `td[data-label]::before` so all columns remain readable with zero horizontal page overflow (`document.documentElement.scrollWidth === window.innerWidth`).
- **iOS Safari Anti-Zoom & Theme Parity:** Mobile inputs, selects, and textareas enforce `font-size: 16px` and `min-height: 44px` to prevent Safari auto-zoom on focus. Light and dark themes declare native `color-scheme: light` / `color-scheme: dark` so native date pickers and scrollbars stay legible.
- **Mobile Master-Detail Guide Reader (`<= 780px`):** Entering **52 Guides** on mobile shows the searchable playbook list cleanly; tapping a guide switches into reading mode (`mobile-reading`) with an explicit **← All 52 Guides** button, browser hash history (`#guides/<id>`), and an expandable **On This Page** table-of-contents drawer.

## 3. Typography & Reading Ergonomics

- **System Stack (100% Zero-CDN Offline Parity):**
  - Sans (`--font-sans`): `ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`
  - Mono (`--font-mono`): `ui-monospace, "Cascadia Code", "SFMono-Regular", Menlo, Consolas, monospace` (reserved strictly for IDs, data codes, rule IDs, and copyable prompts/CLI snippets)
- **Reading Measure:** `68ch` max-width on long-form guide prose (`line-height: 1.68`) so Senior Site Managers can read 2,000-word regulatory playbooks comfortably without eye strain.
- **Numeric Precision:** Apply `font-variant-numeric: tabular-nums` to all KRI tables, readiness scores, counts, dates, and eval calibration percentages.
- **Heading Tracking:** `-0.02em` on display/H1 headings; clear spacing ratio (more margin above headings than below).

## 4. Non-Technical Plain-English Microcopy Standard

1. **Action-First Clinical Labels:** Use plain English everywhere in primary UI (`"Scrub Patient Identifiers (PHI)"`, `"Zero Enrollment"`, `"Action Required (QTL Breach)"`, `"Green Light Ready"`). Never force non-technical users to decipher developer constants (`QTL_BREACH`, `SARIF`, `CLI`, `BM25`) on primary buttons or status badges.
2. **Error Recovery & Blank Templates:** Every empty or invalid upload explains *what happened* in plain language, turns drop zones into clickable upload buttons, offers 1-click **"Load Demo"** buttons, and provides downloadable blank CSV templates.
3. **Formatted Document Preview & Copy-for-AI:** The Deliverable Builder defaults to a formatted Word-ready preview (`Formatted Document` vs `Raw Text`), and every guide and scrubbed note provides a 1-click Copy button designed for Claude, ChatGPT, or Copilot.

## 5. Iconography, Browser Chrome & Print Rules

- **Unified Inline SVG Icons:** 16–20px square viewBox, `1.75px` stroke width, `round` caps/joins, with dynamic Sun/Moon theme toggle icon feedback. Zero emoji characters standing in for UI icons.
- **Browser Surfaces:** Theme custom scrollbars, `::selection` highlight (`#cde9eb` light / `#1b4d52` dark), and `:focus-visible` `2px solid` ring in surgical teal.
- **Print-to-Binder (`@media print`):** Hide navigation rails, toolbars, mobile drawers, and theme toggles when printing a guide or MVR so Senior Site Managers can print clean inspection copies directly to PDF.

## 6. Absolute Craft Floor Bans

- No eyebrow/kicker labels above headings.
- No gradient text.
- No nested cards or repeated identical icon-heading-paragraph grids.
- No one-sided colored accent bars on rounded boxes (use full 1px borders or subtle surface tints).
- Zero external CDNs, fonts, or network requests.
