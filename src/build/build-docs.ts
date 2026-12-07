import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { COMPLIANCE_RULES, type ScanCategory } from "../compliance-scan/rules.ts";
import { VALID_CATEGORIES } from "../core/categories.ts";
import { extractGuideRefs } from "../core/macros.ts";
import { collectSourceGuides } from "./build-guides.ts";

const SITE_BASE_URL = "https://smithdak.github.io/modern-rwe-guidance";
const REPO_URL = "https://github.com/smithdak/modern-rwe-guidance";
const SITEMAP_LASTMOD = "2026-12-06";

interface DocsGuideSummary {
  id: string;
  title: string;
  category: string;
  description: string;
}

const RULE_CATEGORY_LABELS: readonly { id: ScanCategory; title: string }[] = [
  { id: "phi-privacy", title: "PHI / HIPAA 18-Identifier & GDPR Privacy" },
  { id: "safety-pv", title: "Pharmacovigilance & 24-Hour Safety Escalation" },
  { id: "regulatory-currency", title: "2026 Regulatory Currency (ICH E6(R3), ICH M14, FDA/EMA, CDISC TMF V1)" },
  { id: "alcoa-quality", title: "ALCOA++ Documentation & CAPA Quality" },
  { id: "etmf-rgl", title: "eTMF / Regulatory Green Light & Scope Guardrails" },
];

function buildRobotsTxt(): string {
  return [
    "User-agent: *",
    "Allow: /",
    "",
    `Sitemap: ${SITE_BASE_URL}/sitemap.xml`,
    "",
  ].join("\n");
}

function buildSitemapXml(): string {
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    "  <url>",
    `    <loc>${SITE_BASE_URL}/</loc>`,
    `    <lastmod>${SITEMAP_LASTMOD}</lastmod>`,
    "  </url>",
    "  <url>",
    `    <loc>${SITE_BASE_URL}/llms.txt</loc>`,
    `    <lastmod>${SITEMAP_LASTMOD}</lastmod>`,
    "  </url>",
    "</urlset>",
    "",
  ].join("\n");
}

function buildLlmsTxt(guides: readonly DocsGuideSummary[]): string {
  const lines: string[] = [
    "# Modern RWE Guidance",
    "",
    "> Zero-code, 100% offline Real World Evidence (RWE) clinical site management workbench, 52-guide 2026 regulatory corpus, 32-rule PHI/PV/ALCOA++ compliance scanner, and offline task-automation CLI for Senior Site Managers.",
    "",
    "## Overview & Positioning",
    "",
    "- **Primary Audience:** Non-technical Senior Site Managers running Real World Evidence (RWE), Non-Interventional Studies (NIS), Late-Phase Registries, PASS, and Pragmatic/Hybrid studies.",
    "- **Offline-First & Zero Uploads:** All browser tools run 100% locally in browser memory with zero network uploads, zero accounts, zero external CDNs, and zero runtime npm dependencies.",
    `- **Live Workbench:** ${SITE_BASE_URL}/`,
    `- **Source Repository:** ${REPO_URL}`,
    "",
    "## 5 Zero-Code Browser Tools & CLI Counterparts",
    "",
    `- **1. Scrub PHI Before AI** ([Browser Workbench](${SITE_BASE_URL}/#workbench/phi) | CLI: \`redact\`): Deterministically scrubs all 18 HIPAA Safe Harbor identifiers and stamps \`PHI_CHECK: REDACTED\` before using external AI tools.`,
    `- **2. Weekly KRI & Sponsor Brief** ([Browser Workbench](${SITE_BASE_URL}/#workbench/kri) | CLI: \`kri-report\`): Scores Excel-exported CSV site trackers into ranked RED/AMBER/GREEN action queues and a Sponsor Executive Brief.`,
    `- **3. Regulatory Green Light (RGL) Gate** ([Browser Workbench](${SITE_BASE_URL}/#workbench/rgl) | CLI: \`rgl-check\`): Verifies CDISC TMF Standard V1 activation prerequisites, IRB/waiver basis, CTA/DUA execution, and 60-day credential expirations.`,
    `- **4. 24-Hour Safety Signal Screener** ([Browser Workbench](${SITE_BASE_URL}/#workbench/pv) | CLI: \`pv-triage\`): Screens site correspondence and notes for unlogged SAEs, hospitalizations, deaths, pregnancies, and device malfunctions with PHI-redacted excerpts.`,
    `- **5. ALCOA++ Deliverable Builder** ([Browser Workbench](${SITE_BASE_URL}/#workbench/builder) | CLI: \`scaffold\`): Generates audit-ready MVR, Follow-Up Letter, CAPA, Site Rescue Plan, and Close-Out Checklist drafts.`,
    "",
    "## Machine-Readable Endpoints & CLI Commands",
    "",
    `- **Full Corpus & Standards JSON:** ${SITE_BASE_URL}/data.json`,
    `- **LLM Discovery Index:** ${SITE_BASE_URL}/llms.txt`,
    "- **Study Policy & Readiness Check:** `node skills/modern-rwe-guidance/modern-rwe.mjs doctor <study-dir> --json`",
    "- **Hybrid BM25 Corpus Search:** `node skills/modern-rwe-guidance/modern-rwe.mjs search \"<query>\"`",
    "- **Full Guide Retrieval:** `node skills/modern-rwe-guidance/modern-rwe.mjs retrieve <guide-id>`",
    "- **Deterministic Compliance & SARIF 2.1.0 Scan:** `node skills/modern-rwe-guidance/modern-rwe.mjs compliance-scan <path> --format sarif`",
    "",
    `## 52 Clinical Site Management Guides (${VALID_CATEGORIES.length} Categories)`,
    "",
  ];

  const guidesByCategory = new Map<string, DocsGuideSummary[]>();
  for (const g of guides) {
    const bucket = guidesByCategory.get(g.category) ?? [];
    bucket.push(g);
    guidesByCategory.set(g.category, bucket);
  }

  for (const cat of VALID_CATEGORIES) {
    const catGuides = guidesByCategory.get(cat.slug) ?? [];
    lines.push(`### ${cat.title} (\`${cat.slug}\`, ${catGuides.length} guides)`);
    lines.push("");
    lines.push(cat.description);
    lines.push("");
    for (const g of catGuides) {
      lines.push(`- [${g.title}](${SITE_BASE_URL}/#guides/${g.id}) (\`${g.id}\`): ${g.description}`);
    }
    lines.push("");
  }

  lines.push(`## ${COMPLIANCE_RULES.length} Deterministic Compliance Rules (${RULE_CATEGORY_LABELS.length} Categories)`);
  lines.push("");
  lines.push("Every rule pairs a deterministic `keepWhen` positive detector with a `dropWhen` false-positive guard to compute a 0-100 Inspection Readiness Score (A+-F).");
  lines.push("");

  for (const ruleCat of RULE_CATEGORY_LABELS) {
    const catRules = COMPLIANCE_RULES.filter((r) => r.category === ruleCat.id);
    lines.push(`### ${ruleCat.title} (\`${ruleCat.id}\`, ${catRules.length} rules)`);
    lines.push("");
    for (const r of catRules) {
      lines.push(`- \`${r.ruleId}\` (${r.severity}, guide: \`${r.guideId}\`): ${r.title}`);
    }
    lines.push("");
  }

  lines.push("## Strict Scope & Zero-PHI Guardrails");
  lines.push("");
  lines.push("- **In Scope:** RWE/NIS/PASS/Registry/Pragmatic-hybrid site operations, feasibility, SSU, IRB/ethics & privacy pathways, monitoring, ALCOA++ documentation, CDISC TMF V1 Essential Records, PD/CAPA, safety/PV signal triage & reconciliation, RBQM/KRIs/QTLs, CRO matrix leadership, and human-in-the-loop AI automation.");
  lines.push("- **Out of Scope (Prohibited):** Clinical diagnosis or patient treatment advice; fabricating, backdating, or altering source data or ALCOA++ records; bypassing IRB/IEC, HIPAA/GDPR, or SOP governance; transmitting unredacted PHI to external LLMs; biostatistical causal-inference modeling; or Phase I First-in-Human dosing.");
  lines.push("");

  return lines.join("\n");
}

function expandRefsForDocs(body: string): string {
  return body.replace(
    /\{\{\s*GUIDE_REF\(\s*(['"])([a-z0-9-]+)\1\s*\)\s*\}\}/g,
    (_m, _q: string, id: string) => `[${id}](#guide:${id})`,
  );
}

function extractTocHeadings(body: string): Array<{ level: number; text: string; slug: string }> {
  const headings: Array<{ level: number; text: string; slug: string }> = [];
  let inFence = false;
  for (const line of body.replace(/\r\n/g, "\n").split("\n")) {
    const t = line.trim();
    if (t.startsWith("```")) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const m = /^(#{2,3})\s+(.+)$/.exec(t);
    if (m) {
      const level = m[1].length;
      const text = m[2].trim();
      const slug = text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      headings.push({ level, text, slug });
    }
  }
  return headings;
}

export function buildDocs(repoRoot: string): void {
  const docsDir = path.join(repoRoot, "docs");
  mkdirSync(docsDir, { recursive: true });
  writeFileSync(path.join(docsDir, ".nojekyll"), "", "utf8");

  const guides = collectSourceGuides(repoRoot).map((g) => {
    const cleanBody = expandRefsForDocs(g.body);
    const words = cleanBody.trim().split(/\s+/).filter(Boolean).length;
    const readMinutes = Math.max(1, Math.round(words / 210));
    const titleMatch = /^#\s+(.+)$/m.exec(cleanBody);
    return {
      id: g.id,
      title: titleMatch ? titleMatch[1].trim() : g.id,
      category: g.category,
      description: g.description,
      guideType: g.guideType,
      studyTypes: g.studyTypes ?? [],
      standards: g.standards ?? [],
      systems: g.systems ?? [],
      lastVerified: g.lastVerified,
      refs: Array.from(new Set(extractGuideRefs(g.body))),
      headings: extractTocHeadings(cleanBody),
      wordCount: words,
      readMinutes,
      body: cleanBody,
    };
  });

  const templatesDir = path.join(repoRoot, "templates");
  const templates = existsSync(templatesDir)
    ? readdirSync(templatesDir)
        .filter((f) => f.endsWith(".md") || f.endsWith(".csv"))
        .sort()
        .map((file) => ({
          name: file,
          content: readFileSync(path.join(templatesDir, file), "utf8").replace(/\r\n/g, "\n"),
        }))
    : [];

  const standardsDir = path.join(repoRoot, "standards-data");
  const readJson = (name: string): unknown => {
    const p = path.join(standardsDir, name);
    return existsSync(p) ? JSON.parse(readFileSync(p, "utf8")) : null;
  };

  const readText = (rel: string): string => {
    const p = path.join(repoRoot, rel);
    return existsSync(p) ? readFileSync(p, "utf8").replace(/\r\n/g, "\n") : "";
  };

  const evalResultsPath = path.join(repoRoot, "evals", "results.json");
  const evalTasksPath = path.join(repoRoot, "evals", "tasks.json");
  const evalResults = existsSync(evalResultsPath)
    ? JSON.parse(readFileSync(evalResultsPath, "utf8"))
    : null;
  const evalTasks = existsSync(evalTasksPath)
    ? JSON.parse(readFileSync(evalTasksPath, "utf8"))
    : null;

  const pkg = JSON.parse(
    readFileSync(path.join(repoRoot, "package.json"), "utf8"),
  ) as { version?: string };

  const payload = {
    version: pkg.version ?? "1.0.0",
    generatedAt: "2026-12",
    categories: VALID_CATEGORIES,
    guides,
    rules: COMPLIANCE_RULES.map((r) => ({
      ruleId: r.ruleId,
      guideId: r.guideId,
      category: r.category,
      severity: r.severity,
      title: r.title,
      message: r.message,
      remediation: r.remediation,
      keepWhen: r.keepWhenDescription,
      dropWhen: r.dropWhenDescription,
    })),
    templates,
    samples: {
      siteTrackerCsv: readText("examples/sample-rwe-study/trackers/site-portfolio-tracker.csv"),
      rglManifestCsv: readText("examples/sample-rwe-study/regulatory/rgl-manifest.csv"),
      callNotesMd: readText("examples/sample-rwe-study/correspondence/site-104-call-notes-synthetic.md"),
      cleanMvrMd: readText("examples/sample-rwe-study/monitoring/mvr-site-101-clean.md"),
    },
    standards: {
      cdiscTmf: readJson("cdisc-tmf-rwe-map.json"),
      hipaaIdentifiers: readJson("hipaa-identifiers.json"),
      kriThresholds: readJson("kri-default-thresholds.json"),
      ichCtqCatalog: readJson("ich-e6r3-ctq-catalog.json"),
    },
    evalResults,
    evalTasks: evalTasks?.tasks ?? [],
  };

  const jsonString = JSON.stringify(payload, null, 2) + "\n";
  writeFileSync(path.join(docsDir, "data.json"), jsonString, "utf8");
  writeFileSync(
    path.join(docsDir, "data.js"),
    `window.__MRG_DOCS_DATA__ = ${JSON.stringify(payload)};\n`,
    "utf8",
  );
  writeFileSync(path.join(docsDir, "robots.txt"), buildRobotsTxt(), "utf8");
  writeFileSync(path.join(docsDir, "sitemap.xml"), buildSitemapXml(), "utf8");
  writeFileSync(path.join(docsDir, "llms.txt"), buildLlmsTxt(guides), "utf8");

  const socialPreviewSrc = path.join(repoRoot, "assets", "social-preview.png");
  if (existsSync(socialPreviewSrc)) {
    copyFileSync(socialPreviewSrc, path.join(docsDir, "social-preview.png"));
  }

  process.stdout.write(
    `Docs Explorer data built: ${guides.length} guides, ${COMPLIANCE_RULES.length} rules, ${templates.length} templates -> ${docsDir}\n`,
  );
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === import.meta.filename
) {
  const repoRoot = path.resolve(import.meta.dirname, "../..");
  buildDocs(repoRoot);
}
