import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { runCalibration } from "../evals/calibrate.ts";

const repoRoot = path.resolve(import.meta.dirname, "..");

test("all 14 eval tasks calibrate to 0% baseline and 100% golden without leaking guide IDs in prompts", () => {
  const tasksJson = JSON.parse(
    readFileSync(path.join(repoRoot, "evals", "tasks.json"), "utf8"),
  ) as { tasks: Array<{ taskId: string; prompt: string; expectedGuideIds: string[] }> };
  assert.equal(tasksJson.tasks.length, 14);

  for (const t of tasksJson.tasks) {
    for (const gid of t.expectedGuideIds) {
      assert.equal(
        t.prompt.includes(gid),
        false,
        `Task ${t.taskId} prompt should not name guide ID "${gid}"`,
      );
    }
  }

  const cal = runCalibration(repoRoot);
  assert.equal(cal.summary.totalTasks, 14);
  assert.equal(cal.summary.baselinePassCount, 0);
  assert.equal(cal.summary.baselinePassRatePct, 0);
  assert.equal(cal.summary.goldenPassCount, 14);
  assert.equal(cal.summary.goldenPassRatePct, 100);
});
