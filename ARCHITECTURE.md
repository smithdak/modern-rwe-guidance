# System Architecture (`modern-rwe-guidance`)

`modern-rwe-guidance` pairs a **zero-runtime-dependency Node.js `>=22` engine** with a **zero-CDN static Browser Workbench (`docs/`)** compiled from a single canonical corpus of **52 guides**, **4 structured 2026 standards datasets**, **10 ALCOA++ templates**, and **32 deterministic compliance rules**.

```mermaid
flowchart LR
  subgraph Sources["Authoritative Sources (Version-Controlled)"]
    G["guides/ (52 MD + Primary SKILL)"]
    SS["skills-src/ (5 Standalone Packs)"]
    SD["standards-data/ (4 JSON Datasets)"]
    TP["templates/ (10 ALCOA++ Templates)"]
    EX["examples/sample-rwe-study/"]
    TS["src/ (Erasable TypeScript)"]
  end

  subgraph Build["Zero-Dep Build Pipeline (Node >= 22)"]
    BG["build-guides.ts -> BM25 + TF-IDF + RRF k=60 (.json.gz)"]
    BD["build-dist.ts -> stripTypeScriptTypes() -> .mjs"]
    BDO["build-docs.ts -> docs/data.json + docs/data.js"]
  end

  subgraph Deliverables["Dual Delivery Surfaces (100% Offline)"]
    CLI["skills/modern-rwe-guidance/modern-rwe.mjs + 12 Ecosystem Manifests"]
    WEB["docs/ Zero-Code Clinical Workbench (GitHub Pages & file://)"]
  end

  G & SD & TP & TS --> BG --> BD --> CLI
  G & SS & SD & TP & EX --> BDO --> WEB
```

## Core Architectural Decisions

1. **Zero Runtime Dependencies:** `package.json` omits `"dependencies"` and `"devDependencies"`. All parsing (YAML frontmatter, RFC 4180 CSV, gzip compression, BM25/TF-IDF indexing, SARIF 2.1.0 output) uses Node.js `>=22.0.0` built-ins.
2. **Native Erasable TypeScript Transpilation:** Source files under `src/{core,rag,compliance-scan,automate,cli}` follow `tsconfig.json` (`strict: true`, `erasableSyntaxOnly: true`) and compile via `node:module` `stripTypeScriptTypes(src, { mode: "strip" })` into self-contained `.mjs` bundles inside `skills/modern-rwe-guidance/`.
3. **Deterministic Cross-Platform Search Index:** `build-guides.ts` builds Okapi BM25 (`k1=1.5`, `b=0.75`) + sublinear TF-IDF cosine similarity indexes fused via Reciprocal Rank Fusion (`k=60`) and fixes the gzip OS byte (`compressedIndex[9] = 3`) for byte-identical CI verification across Windows, macOS, and Linux.
4. **Dual-Mode Zero-Code Browser Workbench (`docs/`):** `build-docs.ts` emits both `docs/data.json` and `docs/data.js` (`window.__MRG_DOCS_DATA__`) so the full 52-guide reader, 32-rule scanner, HIPAA 18-identifier redactor, KRI/QTL scorer, RGL auditor, 24h PV screener, and ALCOA++ builder run identically over HTTPS (GitHub Pages) and `file://` (air-gapped laptops) with zero external CDNs.
5. **Dual-Guard Compliance Scanner (`keepWhen` / `dropWhen`):** Every one of the 32 rules pairs positive structural/regex detection with negative-context guards so educational guides and negative anti-pattern discussions never emit false positives (`100/100 A+` on self-repo scan).
