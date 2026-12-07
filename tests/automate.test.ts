import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { generateKriReport } from "../src/automate/kri-report.ts";
import { runPvTriage } from "../src/automate/pv-triage.ts";
import { runRedact } from "../src/automate/redact.ts";
import { runRglCheck } from "../src/automate/rgl-check.ts";
import { runScaffold, VALID_SCAFFOLD_TYPES } from "../src/automate/scaffold.ts";
import { scanPaths } from "../src/compliance-scan/scanner.ts";

const repoRoot = path.resolve(import.meta.dirname, "..");
const sampleDir = path.join(repoRoot, "examples", "sample-rwe-study");

test("redact detects synthetic PHI on --check and sanitizes into --out without mutating original", () => {
  const notePath = path.join(
    sampleDir,
    "correspondence",
    "site-104-call-notes-synthetic.md",
  );
  const originalBefore = readFileSync(notePath, "utf8");
  const checkRes = runRedact([notePath], { checkOnly: true, baseDir: sampleDir });
  assert.ok(checkRes.totalReplacements >= 5);

  const tmp = mkdtempSync(path.join(os.tmpdir(), "mrg-redact-"));
  try {
    const outRes = runRedact([notePath], { outDir: tmp, baseDir: path.dirname(notePath) });
    assert.equal(outRes.filesWithPhi, 1);
    const outFile = path.join(tmp, "site-104-call-notes-synthetic.md");
    const sanitized = readFileSync(outFile, "utf8");
    assert.match(sanitized, /\[REDACTED_NAME\]/);
    assert.match(sanitized, /\[REDACTED_MRN\]/);
    assert.match(sanitized, /\[REDACTED_DOB\]/);
    assert.match(sanitized, /PHI_CHECK:\**\s*REDACTED/);
    assert.equal(runRedact([outFile], { checkOnly: true }).totalReplacements, 0);
    assert.equal(readFileSync(notePath, "utf8"), originalBefore);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test("kri-report computes RAG, risk flags, QTL breach, and Sponsor summary", () => {
  const report = generateKriReport(
    path.join(sampleDir, "trackers", "site-portfolio-tracker.csv"),
    { profile: "prospective-registry" },
  );
  assert.equal(report.totalSites, 8);
  assert.ok(report.redCount >= 2);
  const site103 = report.sites.find((s) => s.siteId === "SITE-103");
  assert.ok(site103);
  assert.equal(site103.rag, "RED");
  assert.ok(site103.riskFlags.includes("ZERO_ENROLLER"));
  assert.equal(report.qtlStatus, "QTL_BREACH");
  assert.match(report.sponsorSummary, /Portfolio \(prospective-registry\):/);
});

test("rgl-check verifies CDISC TMF V1 readiness, blockers, and expiry warnings", () => {
  const report = runRglCheck(
    path.join(sampleDir, "regulatory", "rgl-manifest.csv"),
    { profile: "prospective-registry", asOfDate: "2026-12-06", expiryWarnDays: 60 },
  );
  assert.equal(report.totalSites, 4);
  const byId = new Map(report.sites.map((s) => [s.siteId, s]));
  assert.equal(byId.get("SITE-101")?.rglStatus, "GREEN_LIGHT_READY");
  assert.equal(byId.get("SITE-102")?.rglStatus, "BLOCKED");
  assert.equal(byId.get("SITE-103")?.rglStatus, "BLOCKED");
  assert.equal(byId.get("SITE-104")?.rglStatus, "GREEN_LIGHT_READY");
  assert.ok((byId.get("SITE-104")?.expiringSoonWarnings.length ?? 0) >= 1);
});

test("pv-triage detects unlogged 24h safety signals and redacts snippet PHI", () => {
  const report = runPvTriage([path.join(sampleDir, "correspondence")], {
    baseDir: sampleDir,
  });
  assert.ok(report.urgent24hCount >= 1);
  assert.ok(report.findings.some((f) => f.signalCategory === "SAE_HOSPITALIZATION_DEATH"));
  for (const f of report.findings) {
    assert.doesNotMatch(f.redactedSnippet, /Jane Doe/);
    assert.doesNotMatch(f.redactedSnippet, /99887766/);
  }
});

test("scaffold generates all 9 artifact types passing compliance-scan with 0 errors", () => {
  const tmp = mkdtempSync(path.join(os.tmpdir(), "mrg-scaffold-"));
  try {
    for (const type of VALID_SCAFFOLD_TYPES) {
      const target =
        type === "study-workspace"
          ? path.join(tmp, "ws")
          : path.join(tmp, `${type}.md`);
      const res = runScaffold(type, {
        siteId: "SITE-202",
        studyId: "RWE-TEST-2026",
        profile: "pass-safety",
        outputPath: target,
        dateIso: "2026-12-06",
      });
      assert.ok(res.writtenFiles.length >= 1);
      const scan = scanPaths(res.writtenFiles, { baseDir: tmp });
      assert.equal(
        scan.errors,
        0,
        `Scaffold "${type}" produced compliance-scan errors: ${scan.findings.map((f) => f.ruleId).join(", ")}`,
      );
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});
