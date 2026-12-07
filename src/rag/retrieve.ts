import { writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { resolveSkillBaseDir } from "../core/data-dir.ts";
import { buildStudyProfileBanner, type MrgConfig } from "../core/mrgrc.ts";
import { loadGuideEntries, readGuideMarkdown } from "./guides.ts";

export const SPILL_THRESHOLD_BYTES = 9728; // 9.5 KB

export interface RetrieveResult {
  content: string;
  spilledToFile: string | null;
  lineCount: number;
  byteLength: number;
  retrievedIds: string[];
  missingIds: string[];
  blockedExperimentalIds: string[];
}

export function retrieveGuides(
  rawIds: readonly string[],
  config: MrgConfig,
  options: {
    baseDir?: string;
    inline?: boolean;
    allowSpill?: boolean;
  } = {},
): RetrieveResult {
  const baseDir = options.baseDir ?? resolveSkillBaseDir();
  const entries = loadGuideEntries(baseDir);
  const entryMap = new Map(entries.map((e) => [e.id, e]));

  const requestedIds = rawIds
    .flatMap((token) => token.split(","))
    .map((s) => s.trim())
    .filter(Boolean);

  const uniqueIds = Array.from(new Set(requestedIds));
  const missingIds: string[] = [];
  const blockedExperimentalIds: string[] = [];
  const retrievedIds: string[] = [];
  const sections: string[] = [];

  for (const id of uniqueIds) {
    const entry = entryMap.get(id);
    if (!entry) {
      missingIds.push(id);
      continue;
    }
    if (entry.experimentalGuide && !config.allowExperimentalGuides) {
      blockedExperimentalIds.push(id);
      continue;
    }
    const md = readGuideMarkdown(entry, baseDir).trim();
    sections.push(md);
    retrievedIds.push(id);
  }

  const banner = buildStudyProfileBanner(config).trimEnd();
  const content =
    sections.length > 0
      ? `${banner}\n\n${sections.join("\n\n---\n\n")}\n`
      : "";

  const byteLength = Buffer.byteLength(content, "utf8");
  const lineCount = content ? content.split("\n").length : 0;
  let spilledToFile: string | null = null;

  const shouldSpill =
    options.allowSpill !== false &&
    !options.inline &&
    byteLength > SPILL_THRESHOLD_BYTES;

  if (shouldSpill) {
    const tempFile = path.join(
      os.tmpdir(),
      `mrg-guide-${process.pid}-${Date.now()}.md`,
    );
    writeFileSync(tempFile, content, "utf8");
    spilledToFile = tempFile;
  }

  return {
    content,
    spilledToFile,
    lineCount,
    byteLength,
    retrievedIds,
    missingIds,
    blockedExperimentalIds,
  };
}
