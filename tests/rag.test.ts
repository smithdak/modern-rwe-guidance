import assert from "node:assert/strict";
import { existsSync, unlinkSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { DEFAULT_MRG_CONFIG } from "../src/core/mrgrc.ts";
import { loadGuideEntries } from "../src/rag/guides.ts";
import { retrieveGuides } from "../src/rag/retrieve.ts";
import { searchGuides } from "../src/rag/search.ts";

const repoRoot = path.resolve(import.meta.dirname, "..");
const skillBaseDir = path.join(repoRoot, "skills", "modern-rwe-guidance");

test("guides catalog contains 52 guides and search returns relevant hits", () => {
  const entries = loadGuideEntries(skillBaseDir);
  assert.equal(entries.length, 52);

  const m14Hits = searchGuides("ICH M14 PASS safety 24 hour reconciliation", {
    baseDir: skillBaseDir,
  });
  assert.ok(m14Hits.length > 0 && m14Hits.length <= 10);
  const topIds = m14Hits.slice(0, 5).map((h) => h.id);
  assert.ok(
    topIds.includes("ich-m14-non-interventional-safety") ||
      topIds.includes("pharmacovigilance-safety-rwe-pass"),
    `Expected M14 or PV guide in top 5, got: ${topIds.join(", ")}`,
  );

  const tmfHits = searchGuides("CDISC TMF Standard V1 Record Group Record Type", {
    baseDir: skillBaseDir,
  });
  assert.equal(tmfHits[0]?.id, "cdisc-tmf-standard-v1-essential-records");
});

test("retrieve prepends .mrgrc policy banner and spills large multi-guide payloads", () => {
  const single = retrieveGuides(["ich-e6-r3-annex-2-rwe-dct"], DEFAULT_MRG_CONFIG, {
    baseDir: skillBaseDir,
    inline: true,
  });
  assert.equal(single.retrievedIds.length, 1);
  assert.match(single.content, /Active Study Policy/);
  assert.equal(single.spilledToFile, null);

  const multi = retrieveGuides(
    [
      "rwe-foundations",
      "ich-e6-r3-annex-2-rwe-dct",
      "ich-m14-non-interventional-safety",
      "cdisc-tmf-standard-v1-essential-records",
    ],
    DEFAULT_MRG_CONFIG,
    { baseDir: skillBaseDir, allowSpill: true },
  );
  assert.ok(multi.byteLength > 9728);
  assert.ok(multi.spilledToFile);
  assert.equal(existsSync(multi.spilledToFile), true);
  unlinkSync(multi.spilledToFile);
});
