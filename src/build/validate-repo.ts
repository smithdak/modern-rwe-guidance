import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { scanPaths } from "../compliance-scan/scanner.ts";
import {
  CRO_LIFECYCLE_CATEGORIES,
  isValidCategory,
  VALID_CATEGORIES,
} from "../core/categories.ts";
import { parseFrontmatter } from "../core/frontmatter.ts";
import { extractGuideRefs } from "../core/macros.ts";

const EXPECTED_GUIDE_COUNT = 52;

const REQUIRED_SECTIONS = [
  "## When to Use",
  "## Recommended Operating Model & Implementation",
  "## Anti-Patterns & Inspection Findings",
  "## CRO Matrix & Multi-Site Escalation Considerations",
  "## Verification & Audit-Readiness Checklist",
] as const;

const MANDATORY_CRO_H3_SECTIONS = [
  "### Internal CRO Matrix Responsibilities",
  "### Site & Sponsor-Facing Responsibilities",
  "### Stage Handoffs & Escalation Paths",
  "### Concrete Deliverables & Essential Records",
] as const;

const MIN_H3_BODY_CHARS = 150;

const STANDALONE_SKILL_PACKS = [
  "rwe-site-startup-and-feasibility",
  "rwe-monitoring-and-site-management",
  "rwe-data-privacy-and-rbqm",
  "rwe-regulatory-etmf-and-safety",
  "cro-matrix-leadership-and-automation",
] as const;

const PROHIBITED_PERSONAL_PATH_RE =
  /(?:[A-Za-z]:\\Users\\(?!username\b|your-user\b|runner\b|admin\b)[A-Za-z0-9._-]+|\/Users\/(?!username\b|your-user\b|runner\b)[A-Za-z0-9._-]+|\/home\/(?!username\b|your-user\b|runner\b)[A-Za-z0-9._-]+)/gi;

function extractH1AndOverview(body: string): { h1Count: number } {
  const lines = body.replace(/\r\n/g, "\n").split("\n");
  let inFence = false;
  let h1Count = 0;

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith("```")) {
      inFence = !inFence;
      continue;
    }
    if (!inFence && /^#\s+/.test(trimmed)) {
      h1Count++;
    }
  }
  return { h1Count };
}

function extractH3Subsection(body: string, heading: string): string | null {
  const lines = body.replace(/\r\n/g, "\n").split("\n");
  let inFence = false;
  let startIdx = -1;

  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (trimmed.startsWith("```")) {
      inFence = !inFence;
      continue;
    }
    if (!inFence && trimmed === heading) {
      startIdx = i + 1;
      break;
    }
  }

  if (startIdx === -1) {
    return null;
  }

  const sectionLines: string[] = [];
  for (let i = startIdx; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (trimmed.startsWith("```")) {
      inFence = !inFence;
      sectionLines.push(lines[i]);
      continue;
    }
    if (!inFence && /^#{2,3}\s+/.test(trimmed)) {
      break;
    }
    sectionLines.push(lines[i]);
  }

  return sectionLines.join("\n");
}

function walkRepoTextFiles(rootDir: string): string[] {
  const out: string[] = [];
  const exts = new Set([".ts", ".mjs", ".js", ".md", ".json", ".yml", ".yaml", ".csv", ".toml", ".html", ".css"]);
  const skipDirs = new Set([".git", "node_modules"]);

  const walk = (dir: string): void => {
    const entries = readdirSync(dir, { withFileTypes: true }).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
    for (const entry of entries) {
      if (skipDirs.has(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.isFile() && exts.has(path.extname(entry.name).toLowerCase())) {
        out.push(full);
      }
    }
  };
  walk(rootDir);
  return out;
}

export function validateRepo(repoRoot: string): {
  errors: string[];
  guideCount: number;
} {
  const errors: string[] = [];

  // 1. package.json zero runtime dependencies & scripts
  const pkgPath = path.join(repoRoot, "package.json");
  const pkg = JSON.parse(readFileSync(pkgPath, "utf8")) as Record<string, unknown>;
  const deps = pkg.dependencies as Record<string, unknown> | undefined;
  const devDeps = pkg.devDependencies as Record<string, unknown> | undefined;
  if (deps && Object.keys(deps).length > 0) {
    errors.push(`package.json must have zero runtime dependencies (found ${Object.keys(deps).join(", ")})`);
  }
  if (devDeps && Object.keys(devDeps).length > 0) {
    errors.push(`package.json must have zero devDependencies (found ${Object.keys(devDeps).join(", ")})`);
  }

  // 2. tsconfig.json strict + erasableSyntaxOnly
  const tsconfigPath = path.join(repoRoot, "tsconfig.json");
  const tsconfig = JSON.parse(readFileSync(tsconfigPath, "utf8")) as {
    compilerOptions?: Record<string, unknown>;
  };
  const co = tsconfig.compilerOptions ?? {};
  if (co.strict !== true || co.erasableSyntaxOnly !== true || co.allowImportingTsExtensions !== true) {
    errors.push("tsconfig.json must enable strict, erasableSyntaxOnly, and allowImportingTsExtensions");
  }

  // 3. No enum or namespace in TS sources
  for (const dirName of ["src", "evals", "tests"]) {
    const dir = path.join(repoRoot, dirName);
    if (!existsSync(dir)) continue;
    for (const f of walkRepoTextFiles(dir)) {
      if (!f.endsWith(".ts")) continue;
      const content = readFileSync(f, "utf8");
      if (/^\s*(?:export\s+)?(?:enum|namespace)\s+\w+/m.test(content)) {
        errors.push(`Non-erasable TypeScript syntax (enum/namespace) in ${path.relative(repoRoot, f)}`);
      }
    }
  }

  // 4. Validate 52 guides across 11 categories
  const guidesRoot = path.join(repoRoot, "guides");
  const validGuideIds = new Set<string>();
  const parsedGuides: Array<{
    id: string;
    category: string;
    relPath: string;
    body: string;
  }> = [];

  for (const cat of VALID_CATEGORIES) {
    const catDir = path.join(guidesRoot, cat.slug);
    if (!existsSync(catDir)) {
      errors.push(`Missing guide category directory: guides/${cat.slug}`);
      continue;
    }
    const files = readdirSync(catDir).filter((f) => f.endsWith(".md")).sort();
    for (const file of files) {
      const id = file.slice(0, -3);
      const relPath = `guides/${cat.slug}/${file}`;
      const raw = readFileSync(path.join(catDir, file), "utf8");
      const parsed = parseFrontmatter(raw);
      if (!parsed) {
        errors.push(`Missing/invalid frontmatter in ${relPath}`);
        continue;
      }
      if (parsed.data.name !== id) {
        errors.push(`${relPath}: frontmatter name "${String(parsed.data.name)}" != "${id}"`);
      }
      if (!isValidCategory(String(parsed.data.category)) || parsed.data.category !== cat.slug) {
        errors.push(`${relPath}: invalid or mismatched frontmatter category`);
      }
      const desc = String(parsed.data.description ?? "");
      if (!desc || desc.length > 220) {
        errors.push(`${relPath}: description missing or > 220 chars (${desc.length})`);
      }
      const { h1Count } = extractH1AndOverview(parsed.body);
      if (h1Count !== 1) {
        errors.push(`${relPath}: expected exactly 1 H1 heading, found ${h1Count}`);
      }
      for (const reqSec of REQUIRED_SECTIONS) {
        if (!parsed.body.includes(reqSec)) {
          errors.push(`${relPath}: missing mandatory H2 section "${reqSec}"`);
        }
      }
      if ((CRO_LIFECYCLE_CATEGORIES as readonly string[]).includes(cat.slug)) {
        for (const h3 of MANDATORY_CRO_H3_SECTIONS) {
          const sub = extractH3Subsection(parsed.body, h3);
          if (sub === null) {
            errors.push(`${relPath}: missing mandatory CRO lifecycle H3 "${h3}"`);
          } else if (sub.trim().length < MIN_H3_BODY_CHARS) {
            errors.push(`${relPath}: H3 "${h3}" body < ${MIN_H3_BODY_CHARS} chars (${sub.trim().length})`);
          }
        }
      }
      validGuideIds.add(id);
      parsedGuides.push({ id, category: cat.slug, relPath, body: parsed.body });
    }
  }

  if (parsedGuides.length !== EXPECTED_GUIDE_COUNT) {
    errors.push(`Expected exactly ${EXPECTED_GUIDE_COUNT} guides, found ${parsedGuides.length}`);
  }

  // Validate GUIDE_REF links
  for (const g of parsedGuides) {
    for (const refId of extractGuideRefs(g.body)) {
      if (!validGuideIds.has(refId)) {
        errors.push(`${g.relPath}: broken GUIDE_REF('${refId}')`);
      }
    }
  }

  // 5. Standalone skill packs parity
  for (const pack of STANDALONE_SKILL_PACKS) {
    if (!existsSync(path.join(repoRoot, "skills-src", pack, "SKILL.md"))) {
      errors.push(`Missing standalone skill pack source: skills-src/${pack}/SKILL.md`);
    }
    if (!existsSync(path.join(repoRoot, "skills", pack, "SKILL.md"))) {
      errors.push(`Missing built standalone skill pack: skills/${pack}/SKILL.md`);
    }
  }

  // 6. Build freshness & bundle checks
  const compiledGuidesJson = path.join(repoRoot, "skills", "modern-rwe-guidance", "gen", "guides.json");
  if (!existsSync(compiledGuidesJson)) {
    errors.push("Missing skills/modern-rwe-guidance/gen/guides.json (run npm run build)");
  } else {
    const compiled = JSON.parse(readFileSync(compiledGuidesJson, "utf8")) as unknown[];
    if (compiled.length !== EXPECTED_GUIDE_COUNT) {
      errors.push(`Built guides.json count (${compiled.length}) != ${EXPECTED_GUIDE_COUNT}`);
    }
  }
  const bundleEntry = path.join(repoRoot, "skills", "modern-rwe-guidance", "modern-rwe.mjs");
  if (!existsSync(bundleEntry) || !readFileSync(bundleEntry, "utf8").includes("process.versions.node")) {
    errors.push("Built skills/modern-rwe-guidance/modern-rwe.mjs missing or lacks Node >=22 guard");
  }
  if (!existsSync(path.join(repoRoot, "skills", "modern-rwe-guidance", "standards-data", "cdisc-tmf-rwe-map.json"))) {
    errors.push("Built skill bundle missing bundled standards-data/");
  }
  if (!existsSync(path.join(repoRoot, "skills", "modern-rwe-guidance", "templates", "mvr.md"))) {
    errors.push("Built skill bundle missing bundled templates/");
  }

  // 7. 12 Ecosystem manifests check
  const version = String(pkg.version ?? "1.0.0");
  const jsonManifestPaths = [
    "plugin.json",
    "gemini-extension.json",
    "kimi.plugin.json",
    ".claude-plugin/plugin.json",
    ".claude-plugin/marketplace.json",
    ".cursor-plugin/plugin.json",
    ".codex-plugin/plugin.json",
    ".github/plugin/plugin.json",
    ".agents/plugins/marketplace.json",
    ".grok-plugin/marketplace.json",
  ];
  for (const rel of jsonManifestPaths) {
    const abs = path.join(repoRoot, rel);
    if (!existsSync(abs)) {
      errors.push(`Missing ecosystem manifest: ${rel}`);
      continue;
    }
    const raw = readFileSync(abs, "utf8");
    if (!raw.includes(version)) {
      errors.push(`Manifest ${rel} does not match package version ${version}`);
    }
  }
  if (!existsSync(path.join(repoRoot, "policies", "modern-rwe-guidance.toml"))) {
    errors.push("Missing policies/modern-rwe-guidance.toml");
  }

  // 8. Personal OS path neutrality check (exclude validator itself)
  for (const absFile of walkRepoTextFiles(repoRoot)) {
    const rel = path.relative(repoRoot, absFile).replace(/\\/g, "/");
    if (rel === "src/build/validate-repo.ts" || rel === "tests/neutrality.test.ts") {
      continue;
    }
    const content = readFileSync(absFile, "utf8");
    const m = PROHIBITED_PERSONAL_PATH_RE.exec(content);
    PROHIBITED_PERSONAL_PATH_RE.lastIndex = 0;
    if (m) {
      errors.push(`Personal OS path leak in ${rel}: "${m[0]}"`);
    }
  }

  // 9. Templates & self-repo compliance-scan gate (0 errors allowed)
  const selfScan = scanPaths(
    [
      path.join(repoRoot, "guides"),
      path.join(repoRoot, "skills-src"),
      path.join(repoRoot, "templates"),
    ],
    { baseDir: repoRoot },
  );
  if (selfScan.errors > 0 || selfScan.totalFindings > 0) {
    errors.push(
      `Self-repo compliance-scan failed: ${selfScan.totalFindings} finding(s) (${selfScan.errors} error)`,
    );
  }

  return { errors, guideCount: parsedGuides.length };
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === import.meta.filename
) {
  const repoRoot = path.resolve(import.meta.dirname, "../..");
  const res = validateRepo(repoRoot);
  if (res.errors.length > 0) {
    process.stderr.write(`Validation FAILED (${res.errors.length} error(s)):\n`);
    for (const e of res.errors) {
      process.stderr.write(`  - ${e}\n`);
    }
    process.exit(1);
  }
  process.stdout.write(
    `Validation PASSED: ${res.guideCount} guides, 11 categories, 5 standalone packs, 12 manifests, 0 neutrality/scan errors.\n`,
  );
}
