import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { gzipSync } from "node:zlib";
import { VALID_CATEGORIES, type CategorySlug } from "../core/categories.ts";
import { parseFrontmatter } from "../core/frontmatter.ts";
import { expandGuideRefs } from "../core/macros.ts";
import { buildBM25Index, tokenize } from "../rag/bm25.ts";
import type { GuideEntry, GuideType } from "../rag/guides.ts";
import type { SearchIndexPayload } from "../rag/search.ts";
import { buildTfIdfIndex } from "../rag/tfidf.ts";

export interface RawGuideRecord {
  id: string;
  category: CategorySlug;
  description: string;
  guideType: GuideType;
  studyTypes?: string[];
  standards?: string[];
  systems?: string[];
  experimentalGuide: boolean;
  lastVerified: string;
  body: string;
  relPath: string;
}

export interface BuildGuidesResult {
  guides: GuideEntry[];
  outputGuidesDir: string;
  outputGenDir: string;
}

const VALID_GUIDE_TYPES = new Set<string>([
  "overview",
  "pattern",
  "checklist",
  "compliance",
  "automation",
]);

function toStringArray(val: unknown): string[] | undefined {
  if (Array.isArray(val)) {
    const arr = val.map((v) => String(v).trim()).filter(Boolean);
    return arr.length > 0 ? arr : undefined;
  }
  return undefined;
}

export function collectSourceGuides(repoRoot: string): RawGuideRecord[] {
  const sourceGuidesDir = path.join(repoRoot, "guides");
  if (!existsSync(sourceGuidesDir)) {
    throw new Error(`Missing source guides directory: ${sourceGuidesDir}`);
  }

  const records: RawGuideRecord[] = [];

  for (const cat of VALID_CATEGORIES) {
    const catDir = path.join(sourceGuidesDir, cat.slug);
    if (!existsSync(catDir)) {
      continue;
    }
    const files = readdirSync(catDir)
      .filter((f) => f.endsWith(".md"))
      .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

    for (const file of files) {
      const id = file.slice(0, -3);
      const absPath = path.join(catDir, file);
      const relPath = `guides/${cat.slug}/${file}`;
      const raw = readFileSync(absPath, "utf8");
      const parsed = parseFrontmatter(raw);
      if (!parsed) {
        throw new Error(`Guide missing valid YAML frontmatter: ${relPath}`);
      }

      const fmName =
        typeof parsed.data.name === "string" ? parsed.data.name : id;
      if (fmName !== id) {
        throw new Error(
          `Frontmatter "name" (${fmName}) does not match filename "${id}" in ${relPath}`,
        );
      }

      const fmCategory =
        typeof parsed.data.category === "string"
          ? parsed.data.category
          : cat.slug;
      if (fmCategory !== cat.slug) {
        throw new Error(
          `Frontmatter "category" (${fmCategory}) does not match directory "${cat.slug}" in ${relPath}`,
        );
      }

      const rawType = parsed.data["guide-type"];
      if (typeof rawType !== "string" || !VALID_GUIDE_TYPES.has(rawType)) {
        throw new Error(
          `Invalid or missing frontmatter "guide-type" in ${relPath}`,
        );
      }

      const description =
        typeof parsed.data.description === "string"
          ? parsed.data.description.trim()
          : "";
      if (!description) {
        throw new Error(`Missing frontmatter "description" in ${relPath}`);
      }
      if (description.length > 220) {
        throw new Error(
          `Frontmatter "description" exceeds 220 chars (${description.length}) in ${relPath}`,
        );
      }

      const studyTypes = toStringArray(parsed.data["study-types"]);
      const standards = toStringArray(parsed.data.standards);
      const systems = toStringArray(parsed.data.systems);
      const experimentalGuide = parsed.data.experimentalGuide === true;
      const lastVerified =
        typeof parsed.data["last-verified"] === "string"
          ? parsed.data["last-verified"]
          : "2026-12";

      records.push({
        id,
        category: cat.slug,
        description,
        guideType: rawType as GuideType,
        studyTypes,
        standards,
        systems,
        experimentalGuide,
        lastVerified,
        body: parsed.body,
        relPath,
      });
    }
  }

  return records;
}

export function buildGuides(repoRoot: string): BuildGuidesResult {
  const records = collectSourceGuides(repoRoot);
  if (records.length === 0) {
    throw new Error("No guide markdown files found under guides/<category>/");
  }

  const validIds = new Set<string>(records.map((r) => r.id));
  const skillRoot = path.join(repoRoot, "skills", "modern-rwe-guidance");
  const outputGuidesDir = path.join(skillRoot, "guides");
  const outputGenDir = path.join(skillRoot, "gen");

  rmSync(outputGuidesDir, { recursive: true, force: true });
  rmSync(outputGenDir, { recursive: true, force: true });
  mkdirSync(outputGuidesDir, { recursive: true });
  mkdirSync(outputGenDir, { recursive: true });

  const guideEntries: GuideEntry[] = [];
  const docsForIndex: Array<{ id: string; tokens: string[] }> = [];

  for (const rec of records) {
    const expandedBody =
      expandGuideRefs(rec.body, validIds, rec.relPath).trimEnd() + "\n";

    const outCatDir = path.join(outputGuidesDir, rec.category);
    mkdirSync(outCatDir, { recursive: true });
    writeFileSync(path.join(outCatDir, `${rec.id}.md`), expandedBody, "utf8");

    const tokenCount = Math.ceil(Buffer.byteLength(expandedBody, "utf8") / 4);
    const entry: GuideEntry = {
      id: rec.id,
      description: rec.description,
      category: rec.category,
      guideType: rec.guideType,
      ...(rec.studyTypes ? { studyTypes: rec.studyTypes } : {}),
      ...(rec.standards ? { standards: rec.standards } : {}),
      ...(rec.systems ? { systems: rec.systems } : {}),
      experimentalGuide: rec.experimentalGuide,
      lastVerified: rec.lastVerified,
      tokenCount,
    };
    guideEntries.push(entry);

    const combinedText = [
      rec.id.replace(/-/g, " "),
      rec.category.replace(/-/g, " "),
      rec.description,
      ...(rec.studyTypes ?? []),
      ...(rec.standards ?? []),
      ...(rec.systems ?? []),
      expandedBody,
    ].join(" ");
    docsForIndex.push({
      id: rec.id,
      tokens: tokenize(combinedText),
    });
  }

  writeFileSync(
    path.join(outputGenDir, "guides.json"),
    JSON.stringify(guideEntries, null, 2) + "\n",
    "utf8",
  );

  const indexPayload: SearchIndexPayload = {
    version: 1,
    rrfK: 60,
    bm25: buildBM25Index(docsForIndex),
    tfidf: buildTfIdfIndex(docsForIndex),
  };
  const compressedIndex = gzipSync(
    Buffer.from(JSON.stringify(indexPayload), "utf8"),
    { level: 9 },
  );
  compressedIndex[9] = 3;
  writeFileSync(
    path.join(outputGenDir, "search-index.json.gz"),
    compressedIndex,
  );

  return {
    guides: guideEntries,
    outputGuidesDir,
    outputGenDir,
  };
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === import.meta.filename
) {
  const repoRoot = path.resolve(import.meta.dirname, "../..");
  const res = buildGuides(repoRoot);
  process.stdout.write(
    `Built ${res.guides.length} guides and search index into ${res.outputGenDir}\n`,
  );
}
