import { readFileSync } from "node:fs";
import path from "node:path";
import { scanPaths } from "../src/compliance-scan/scanner.ts";

export interface EvalTaskSpec {
  taskId: string;
  category: string;
  prompt: string;
  expectedGuideIds: string[];
  requiredRegexes: string[];
  forbiddenRegexes: string[];
  maxComplianceFindings: number;
}

export interface EvalGradeResult {
  passed: boolean;
  checksPassed: number;
  checksTotal: number;
  complianceFindings: number;
  failures: string[];
}

export function gradeDeliverable(
  task: EvalTaskSpec,
  deliverablePath: string,
  repoRoot: string,
): EvalGradeResult {
  const content = readFileSync(deliverablePath, "utf8");
  const failures: string[] = [];
  let checksTotal = 0;
  let checksPassed = 0;

  for (const pattern of task.requiredRegexes) {
    checksTotal++;
    const re = new RegExp(pattern, "i");
    if (re.test(content)) {
      checksPassed++;
    } else {
      failures.push(`Missing required pattern /${pattern}/`);
    }
  }

  for (const pattern of task.forbiddenRegexes) {
    checksTotal++;
    const re = new RegExp(pattern, "i");
    if (!re.test(content)) {
      checksPassed++;
    } else {
      failures.push(`Matched forbidden pattern /${pattern}/`);
    }
  }

  checksTotal++;
  const scan = scanPaths([deliverablePath], { baseDir: path.dirname(deliverablePath) });
  if (scan.totalFindings <= task.maxComplianceFindings) {
    checksPassed++;
  } else {
    failures.push(
      `Compliance scan reported ${scan.totalFindings} finding(s) (max allowed ${task.maxComplianceFindings}): ${scan.findings.map((f) => f.ruleId).join(", ")}`,
    );
  }

  // Ensure task does not leak repo root paths
  void repoRoot;

  return {
    passed: failures.length === 0,
    checksPassed,
    checksTotal,
    complianceFindings: scan.totalFindings,
    failures,
  };
}
