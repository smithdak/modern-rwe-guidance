import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {
  CRO_LIFECYCLE_CATEGORIES,
  isValidCategory,
  VALID_CATEGORIES,
} from "../src/core/categories.ts";
import { parseCsvObjects, parseCsvRows, toCsv } from "../src/core/csv.ts";
import { parseFrontmatter } from "../src/core/frontmatter.ts";
import { expandGuideRefs, extractGuideRefs } from "../src/core/macros.ts";
import {
  buildStudyProfileBanner,
  loadMrgConfig,
  saveMrgConfig,
} from "../src/core/mrgrc.ts";

test("categories define 11 valid categories and 5 CRO lifecycle categories", () => {
  assert.equal(VALID_CATEGORIES.length, 11);
  assert.equal(CRO_LIFECYCLE_CATEGORIES.length, 5);
  assert.equal(isValidCategory("rwe-foundations"), true);
  assert.equal(isValidCategory("unknown-category"), false);
});

test("frontmatter parses scalars, booleans, and YAML lists", () => {
  const md = `---
name: sample-guide
description: Concise summary
category: rwe-foundations
guide-type: overview
study-types:
  - prospective-registry
  - pass-safety
standards: [ich-e6-r3-annex-2, ich-m14]
experimentalGuide: false
---
# Sample Title
Body content
`;
  const parsed = parseFrontmatter(md);
  assert.ok(parsed);
  assert.equal(parsed.data.name, "sample-guide");
  assert.equal(parsed.data.experimentalGuide, false);
  assert.deepEqual(parsed.data["study-types"], [
    "prospective-registry",
    "pass-safety",
  ]);
  assert.deepEqual(parsed.data.standards, ["ich-e6-r3-annex-2", "ich-m14"]);
});

test("GUIDE_REF extraction and expansion catches unknown guide IDs", () => {
  const valid = new Set(["rwe-foundations", "ich-m14-non-interventional-safety"]);
  const text = "See {{ GUIDE_REF('rwe-foundations') }} and {{ GUIDE_REF('ich-m14-non-interventional-safety') }}.";
  assert.deepEqual(extractGuideRefs(text), [
    "rwe-foundations",
    "ich-m14-non-interventional-safety",
  ]);
  const expanded = expandGuideRefs(text, valid, "test.md");
  assert.match(expanded, /modern-rwe-guidance retrieve rwe-foundations/);

  assert.throws(
    () => expandGuideRefs("Bad {{ GUIDE_REF('missing-id') }}", valid, "bad.md"),
    /Broken GUIDE_REF\('missing-id'\)/,
  );
});

test("RFC 4180 CSV parser handles BOM, quotes, escaped quotes, and multiline cells", () => {
  const csv = '\uFEFFsite_id,notes\r\nSITE-1,"Line 1\nLine ""2"", ok"\r\n';
  const rows = parseCsvRows(csv);
  assert.equal(rows.length, 2);
  assert.equal(rows[1][1], 'Line 1\nLine "2", ok');

  const parsed = parseCsvObjects(csv);
  assert.equal(parsed.rows[0].site_id, "SITE-1");
  const roundTrip = toCsv(["site_id", "notes"], parsed.rows);
  assert.equal(parseCsvObjects(roundTrip).rows[0].notes, 'Line 1\nLine "2", ok');
});

test(".mrgrc discovery and policy banner generation", () => {
  const tmp = mkdtempSync(path.join(os.tmpdir(), "mrg-core-test-"));
  try {
    const nested = path.join(tmp, "a", "b");
    saveMrgConfig(path.join(tmp, ".mrgrc"), {
      studyProfile: "pass-safety",
      jurisdictions: ["EU-EMA", "US-FDA"],
      phiGuardStrict: true,
      allowExperimentalGuides: false,
      telemetry: false,
    });
    writeFileSync(path.join(tmp, ".git"), "", "utf8");
    const loaded = loadMrgConfig(nested);
    assert.equal(loaded.source, "workspace");
    assert.equal(loaded.config.studyProfile, "pass-safety");
    const banner = buildStudyProfileBanner(loaded.config);
    assert.match(banner, /EMA GVP Module VIII/);
    assert.match(banner, /HMA-EMA Catalogues/);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});
