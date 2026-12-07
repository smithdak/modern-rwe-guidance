#!/usr/bin/env node
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { formatScanReport, type ReportFormat } from "./reporters.ts";
import type { ScanCategory } from "./rules.ts";
import { scanPaths } from "./scanner.ts";

export function runComplianceScanCli(argv: readonly string[]): number {
  const paths: string[] = [];
  let format: ReportFormat = "text";
  let outputFile: string | null = null;
  let failOnFindings = false;
  let category: ScanCategory | undefined;
  let guide: string | undefined;
  let phiOnly = false;
  let maxFiles = 0;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--format" && argv[i + 1]) {
      const f = argv[++i];
      if (f === "text" || f === "json" || f === "markdown" || f === "sarif") {
        format = f;
      } else {
        process.stderr.write(`Unsupported format: ${f}\n`);
        return 1;
      }
    } else if (arg === "--output" && argv[i + 1]) {
      outputFile = argv[++i];
    } else if (arg === "--fail-on-findings") {
      failOnFindings = true;
    } else if (arg === "--category" && argv[i + 1]) {
      category = argv[++i] as ScanCategory;
    } else if (arg === "--guide" && argv[i + 1]) {
      guide = argv[++i];
    } else if (arg === "--phi-only") {
      phiOnly = true;
    } else if (arg === "--max-files" && argv[i + 1]) {
      maxFiles = Number(argv[++i]) || 0;
    } else if (!arg.startsWith("-")) {
      paths.push(arg);
    }
  }

  const summary = scanPaths(paths, {
    category,
    guide,
    phiOnly,
    maxFiles,
  });

  const report = formatScanReport(summary, format);

  if (outputFile) {
    const absOut = path.resolve(outputFile);
    mkdirSync(path.dirname(absOut), { recursive: true });
    writeFileSync(absOut, report, "utf8");
    process.stdout.write(
      `Wrote ${format} scan report (${summary.totalFindings} findings, Readiness ${summary.inspectionReadinessScore}/100 ${summary.inspectionReadinessGrade}) -> ${absOut}\n`,
    );
  } else {
    process.stdout.write(report);
  }

  if (failOnFindings && summary.totalFindings > 0) {
    return 1;
  }
  return 0;
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === import.meta.filename
) {
  process.exit(runComplianceScanCli(process.argv.slice(2)));
}
