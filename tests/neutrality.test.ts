import assert from "node:assert/strict";
import path from "node:path";
import test from "node:test";
import { validateRepo } from "../src/build/validate-repo.ts";
import { scanPaths } from "../src/compliance-scan/scanner.ts";

const repoRoot = path.resolve(import.meta.dirname, "..");

test("validateRepo passes all neutrality, dependency, erasableSyntaxOnly, and structure gates", () => {
  const res = validateRepo(repoRoot);
  assert.deepEqual(res.errors, []);
  assert.equal(res.guideCount, 52);
});

test("self-repo compliance-scan produces 0 findings across guides, skills-src, templates, src, README, and AGENTS", () => {
  const summary = scanPaths(
    [
      path.join(repoRoot, "guides"),
      path.join(repoRoot, "skills-src"),
      path.join(repoRoot, "templates"),
      path.join(repoRoot, "src"),
      path.join(repoRoot, "README.md"),
      path.join(repoRoot, "AGENTS.md"),
    ],
    { baseDir: repoRoot },
  );
  assert.equal(summary.totalFindings, 0);
  assert.equal(summary.inspectionReadinessScore, 100);
  assert.equal(summary.inspectionReadinessGrade, "A+");
});
