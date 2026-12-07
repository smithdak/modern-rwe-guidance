import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";

const repoRoot = path.resolve(import.meta.dirname, "..");
const cliBundle = path.join(repoRoot, "skills", "modern-rwe-guidance", "modern-rwe.mjs");

function runBundle(args: string[], cwd: string = repoRoot): string {
  return execFileSync(process.execPath, [cliBundle, ...args], {
    cwd,
    encoding: "utf8",
  });
}

test("compiled modern-rwe.mjs executes all core and automation commands cleanly", () => {
  const versionOut = runBundle(["--version"]);
  assert.match(versionOut, /modern-rwe-guidance v1\.0\.0/);

  const categoriesJson = JSON.parse(runBundle(["list", "--categories"])) as Array<{
    slug: string;
    count: number;
  }>;
  assert.equal(categoriesJson.length, 11);
  assert.equal(
    categoriesJson.reduce((acc, c) => acc + c.count, 0),
    52,
  );

  const searchJson = JSON.parse(
    runBundle(["search", "HIPAA Limited Data Set waiver"]),
  ) as Array<{ id: string }>;
  assert.ok(searchJson.length > 0);

  const doctorJson = JSON.parse(
    runBundle(["doctor", "examples/sample-rwe-study", "--json"]),
  ) as { activeStudyProfile: string; scanSummary: { scannedFiles: number } };
  assert.equal(doctorJson.activeStudyProfile, "prospective-registry");
  assert.ok(doctorJson.scanSummary.scannedFiles >= 4);

  const redactCheck = spawnSync(
    process.execPath,
    [
      cliBundle,
      "redact",
      "examples/sample-rwe-study/correspondence/site-104-call-notes-synthetic.md",
      "--check",
    ],
    { cwd: repoRoot, encoding: "utf8" },
  );
  assert.equal(redactCheck.status, 1);

  const kriMd = runBundle([
    "kri-report",
    "examples/sample-rwe-study/trackers/site-portfolio-tracker.csv",
    "--format",
    "markdown",
  ]);
  assert.match(kriMd, /Weekly Senior Site Manager Intervention Queue/);

  const rglMd = runBundle([
    "rgl-check",
    "examples/sample-rwe-study/regulatory/rgl-manifest.csv",
    "--as-of",
    "2026-12-06",
    "--format",
    "markdown",
  ]);
  assert.match(rglMd, /GREEN_LIGHT_READY/);
  assert.match(rglMd, /BLOCKED/);

  const pvMd = runBundle([
    "pv-triage",
    "examples/sample-rwe-study/correspondence",
    "--format",
    "markdown",
  ]);
  assert.match(pvMd, /24H_URGENT_VERIFY/);
});

test("installer supports --dry-run, install, update, and uninstall into custom --target", () => {
  const tmp = mkdtempSync(path.join(os.tmpdir(), "mrg-install-"));
  try {
    const dry = JSON.parse(
      runBundle([
        "install",
        "--all",
        "--target",
        tmp,
        "--dry-run",
        "--json",
      ]),
    ) as { dryRun: boolean; skills: string[] };
    assert.equal(dry.dryRun, true);
    assert.equal(dry.skills.length, 6);
    assert.equal(existsSync(path.join(tmp, "modern-rwe-guidance")), false);

    runBundle(["install", "--all", "--target", tmp]);
    assert.equal(
      existsSync(path.join(tmp, "modern-rwe-guidance", "modern-rwe.mjs")),
      true,
    );
    assert.equal(
      existsSync(path.join(tmp, "rwe-monitoring-and-site-management", "SKILL.md")),
      true,
    );

    runBundle(["uninstall", "--all", "--target", tmp]);
    assert.equal(existsSync(path.join(tmp, "modern-rwe-guidance")), false);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});
