import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { COMPLIANCE_RULES } from "../compliance-scan/rules.ts";
import { VALID_CATEGORIES } from "../core/categories.ts";
import { extractGuideRefs } from "../core/macros.ts";
import { collectSourceGuides } from "./build-guides.ts";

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
