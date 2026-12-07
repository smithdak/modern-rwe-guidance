import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { COMPLIANCE_RULES } from "../compliance-scan/rules.ts";
import { VALID_CATEGORIES } from "../core/categories.ts";
import { collectSourceGuides } from "./build-guides.ts";

export function buildDocs(repoRoot: string): void {
  const docsDir = path.join(repoRoot, "docs");
  mkdirSync(docsDir, { recursive: true });
  writeFileSync(path.join(docsDir, ".nojekyll"), "", "utf8");

  const guides = collectSourceGuides(repoRoot).map((g) => ({
    id: g.id,
    category: g.category,
    description: g.description,
    guideType: g.guideType,
    studyTypes: g.studyTypes ?? [],
    standards: g.standards ?? [],
    systems: g.systems ?? [],
    lastVerified: g.lastVerified,
    body: g.body,
  }));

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

  const evalResultsPath = path.join(repoRoot, "evals", "results.json");
  const evalResults = existsSync(evalResultsPath)
    ? JSON.parse(readFileSync(evalResultsPath, "utf8"))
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
    standards: {
      cdiscTmf: readJson("cdisc-tmf-rwe-map.json"),
      hipaaIdentifiers: readJson("hipaa-identifiers.json"),
      kriThresholds: readJson("kri-default-thresholds.json"),
      ichCtqCatalog: readJson("ich-e6r3-ctq-catalog.json"),
    },
    evalResults,
  };

  const jsonString = JSON.stringify(payload, null, 2) + "\n";
  writeFileSync(path.join(docsDir, "data.json"), jsonString, "utf8");
  writeFileSync(
    path.join(docsDir, "data.js"),
    `window.__MRG_DOCS_DATA__ = ${JSON.stringify(payload)};\n`,
    "utf8",
  );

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
