import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import type { CategorySlug } from "../core/categories.ts";
import { resolveSkillBaseDir } from "../core/data-dir.ts";

export type GuideType =
  | "overview"
  | "pattern"
  | "checklist"
  | "compliance"
  | "automation";

export interface GuideEntry {
  id: string;
  description: string;
  category: CategorySlug;
  guideType: GuideType;
  studyTypes?: string[];
  standards?: string[];
  systems?: string[];
  experimentalGuide: boolean;
  lastVerified: string;
  tokenCount: number;
}

export function loadGuideEntries(baseDir: string = resolveSkillBaseDir()): GuideEntry[] {
  const guidesJsonPath = path.join(baseDir, "gen", "guides.json");
  if (!existsSync(guidesJsonPath)) {
    throw new Error(
      `Missing compiled guides catalog at ${guidesJsonPath}. Run "npm run build" first.`,
    );
  }
  return JSON.parse(readFileSync(guidesJsonPath, "utf8")) as GuideEntry[];
}

export function readGuideMarkdown(
  entry: GuideEntry,
  baseDir: string = resolveSkillBaseDir(),
): string {
  const guidePath = path.join(baseDir, "guides", entry.category, `${entry.id}.md`);
  if (!existsSync(guidePath)) {
    throw new Error(`Missing compiled guide file: ${guidePath}`);
  }
  return readFileSync(guidePath, "utf8");
}

export function filterGuideEntries(
  entries: readonly GuideEntry[],
  options: {
    categories?: readonly string[];
    includeExperimental?: boolean;
  } = {},
): GuideEntry[] {
  const catSet =
    options.categories && options.categories.length > 0
      ? new Set(options.categories)
      : null;

  return entries.filter((entry) => {
    if (!options.includeExperimental && entry.experimentalGuide) {
      return false;
    }
    if (catSet && !catSet.has(entry.category)) {
      return false;
    }
    return true;
  });
}
