# Contributing to `modern-rwe-guidance`

Thank you for helping improve offline-first Real World Evidence (RWE) clinical site management guidance and tooling.

## Non-Negotiable Rules

1. **Zero Runtime Dependencies:** Never add `"dependencies"` or `"devDependencies"` to `package.json`. Use Node.js `>=22.0.0` built-ins only.
2. **Erasable TypeScript Only:** Comply with `tsconfig.json` (`strict: true`, `erasableSyntaxOnly: true`). Use relative `.ts` import specifiers.
3. **Never Hand-Edit `skills/`:** Always edit `guides/`, `skills-src/`, `standards-data/`, `templates/`, or `src/` and regenerate via `npm run build`.
4. **100% Neutrality & Zero-PHI:** Never submit real patient data, personal OS paths, confidential sponsor drug names, or proprietary CRO/employer SOP codes.
5. **Guide Structure:** Every guide requires valid YAML frontmatter, one H1, all 5 mandatory H2 sections, and the 4 mandatory CRO lifecycle H3 subsections where applicable.

## Local Verification Workflow

```bash
npm run preflight
npm run build:docs
node skills/modern-rwe-guidance/modern-rwe.mjs compliance-scan guides skills-src templates src README.md AGENTS.md --fail-on-findings
```
