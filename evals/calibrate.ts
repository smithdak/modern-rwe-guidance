import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { type EvalTaskSpec, gradeDeliverable } from "./grader.ts";

export interface CalibrationOutput {
  version: string;
  summary: {
    totalTasks: number;
    baselinePassCount: number;
    baselinePassRatePct: number;
    goldenPassCount: number;
    goldenPassRatePct: number;
  };
  tasks: Array<{
    taskId: string;
    category: string;
    baseline: ReturnType<typeof gradeDeliverable>;
    golden: ReturnType<typeof gradeDeliverable>;
  }>;
}

export function runCalibration(repoRoot: string): CalibrationOutput {
  const tasksJson = JSON.parse(
    readFileSync(path.join(repoRoot, "evals", "tasks.json"), "utf8"),
  ) as { version: string; tasks: EvalTaskSpec[] };

  const results: CalibrationOutput["tasks"] = [];
  let baselinePassCount = 0;
  let goldenPassCount = 0;

  for (const task of tasksJson.tasks) {
    const baseFile = path.join(
      repoRoot,
      "evals",
      "fixtures",
      task.taskId,
      "baseline",
      "deliverable.md",
    );
    const goldFile = path.join(
      repoRoot,
      "evals",
      "fixtures",
      task.taskId,
      "golden",
      "deliverable.md",
    );

    const baseline = gradeDeliverable(task, baseFile, repoRoot);
    const golden = gradeDeliverable(task, goldFile, repoRoot);

    if (baseline.passed) baselinePassCount++;
    if (golden.passed) goldenPassCount++;

    results.push({
      taskId: task.taskId,
      category: task.category,
      baseline,
      golden,
    });
  }

  const totalTasks = tasksJson.tasks.length;
  return {
    version: tasksJson.version,
    summary: {
      totalTasks,
      baselinePassCount,
      baselinePassRatePct: Math.round((baselinePassCount / totalTasks) * 100),
      goldenPassCount,
      goldenPassRatePct: Math.round((goldenPassCount / totalTasks) * 100),
    },
    tasks: results,
  };
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === import.meta.filename
) {
  const repoRoot = path.resolve(import.meta.dirname, "..");
  const checkOnly = process.argv.includes("--check");
  const output = runCalibration(repoRoot);
  const resultsPath = path.join(repoRoot, "evals", "results.json");

  if (output.summary.baselinePassRatePct !== 0) {
    process.stderr.write(
      `Calibration failed: expected 0% baseline pass rate, got ${output.summary.baselinePassRatePct}%\n`,
    );
    process.exit(1);
  }
  if (output.summary.goldenPassRatePct !== 100) {
    process.stderr.write(
      `Calibration failed: expected 100% golden pass rate, got ${output.summary.goldenPassRatePct}%\n`,
    );
    for (const t of output.tasks.filter((x) => !x.golden.passed)) {
      process.stderr.write(`  - ${t.taskId}: ${t.golden.failures.join("; ")}\n`);
    }
    process.exit(1);
  }

  const serialized = JSON.stringify(output, null, 2) + "\n";
  if (checkOnly) {
    const existing = readFileSync(resultsPath, "utf8").replace(/\r\n/g, "\n");
    if (existing !== serialized) {
      process.stderr.write(
        "evals/results.json is out of date. Run `npm run eval:calibrate`.\n",
      );
      process.exit(1);
    }
    process.stdout.write(
      `Eval calibration check PASSED: ${output.summary.totalTasks} tasks | Baseline ${output.summary.baselinePassCount}/${output.summary.totalTasks} (0%) | Golden ${output.summary.goldenPassCount}/${output.summary.totalTasks} (100%)\n`,
    );
  } else {
    writeFileSync(resultsPath, serialized, "utf8");
    process.stdout.write(
      `Eval calibration written -> ${resultsPath} (Baseline 0%, Golden 100% across ${output.summary.totalTasks} tasks)\n`,
    );
  }
}
