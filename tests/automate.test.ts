import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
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

test("automations handle PV special situations, RGL missing date_iso, and KRI maxPortfolioQueriesGt30dPerSite", () => {
  const tmp = mkdtempSync(path.join(os.tmpdir(), "mrg-auto-edge-"));
  try {
    // 1. pv-triage OVERDOSE_OFF_LABEL_LOE detection + 3-line logged context suppression
    const pvNote = path.join(tmp, "pv-special.md");
    writeFileSync(
      pvNote,
      [
        "Subject reported off-label use during visit 2 without a safety reference.",
        "Another subject had an overdose.",
        "Safety Case ID PV-44210 logged for the overdose.",
      ].join("\n"),
      "utf8",
    );
    const pvReport = runPvTriage([pvNote], { baseDir: tmp });
    assert.equal(pvReport.totalSignals, 1);
    assert.equal(pvReport.confirmLoggedCount, 1);
    assert.equal(pvReport.findings[0].signalCategory, "OVERDOSE_OFF_LABEL_LOE");
    assert.equal(pvReport.findings[0].urgency, "CONFIRM_PV_LOGGED");

    // 2. rgl-check blocks Executed/Filed record missing date_iso
    const rglCsv = path.join(tmp, "rgl-missing-date.csv");
    writeFileSync(
      rglCsv,
      [
        "site_id,record_code,document_title,status,signed,date_iso,expiry_date_iso,protocol_version,icf_version",
        "SITE-901,RG-01.RT-01,Signed Protocol v2.0,Filed,true,,,2.0,2.0",
      ].join("\n"),
      "utf8",
    );
    const rglReport = runRglCheck(rglCsv, {
      profile: "prospective-registry",
      asOfDate: "2026-12-06",
    });
    assert.equal(rglReport.blockedCount, 1);
    assert.ok(
      rglReport.sites[0].blockers.some((b) => b.includes("missing ISO date")),
      `Expected missing ISO date blocker, got: ${rglReport.sites[0].blockers.join("; ")}`,
    );

    // 3. kri-report triggers AMBER_WARNING when mean aged queries exceed maxPortfolioQueriesGt30dPerSite (4)
    const kriCsv = path.join(tmp, "kri-aged-queries.csv");
    writeFileSync(
      kriCsv,
      [
        "site_id,site_name,country,status,target_enrollment,enrolled,activation_days,days_since_last_enrollment,open_queries,queries_gt_30d,overdue_action_items,etmf_completeness_pct,major_pds",
        "SITE-A,Alpha Clinic,US,Enrolling,20,18,40,5,6,5,0,98,0",
        "SITE-B,Beta Clinic,US,Enrolling,20,18,40,5,6,5,0,98,0",
      ].join("\n"),
      "utf8",
    );
    const kriReport = generateKriReport(kriCsv, { profile: "prospective-registry" });
    assert.equal(kriReport.redCount, 0);
    assert.equal(kriReport.qtlStatus, "AMBER_WARNING");
    assert.ok(
      kriReport.qtlAlerts.some((a) => a.includes("Mean aged queries >30d per site")),
      `Expected aged queries QTL alert, got: ${kriReport.qtlAlerts.join("; ")}`,
    );
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});
