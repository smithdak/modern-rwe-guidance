import { writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { resolveSkillBaseDir } from "../core/data-dir.mjs";
import { buildStudyProfileBanner,                } from "../core/mrgrc.mjs";
import { loadGuideEntries, readGuideMarkdown } from "./guides.mjs";

export const SPILL_THRESHOLD_BYTES = 9728; // 9.5 KB

                                 
                  
                               
                    
                     
                         
                       
                                   
 

export function retrieveGuides(
  rawIds                   ,
  config           ,
  options   
                     
                     
                         
    = {},
)                 {
  const baseDir = options.baseDir ?? resolveSkillBaseDir();
  const entries = loadGuideEntries(baseDir);
  const entryMap = new Map(entries.map((e) => [e.id, e]));

  const requestedIds = rawIds
    .flatMap((token) => token.split(","))
    .map((s) => s.trim())
    .filter(Boolean);

  const uniqueIds = Array.from(new Set(requestedIds));
  const missingIds           = [];
  const blockedExperimentalIds           = [];
  const retrievedIds           = [];
  const sections           = [];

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
  let spilledToFile                = null;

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
