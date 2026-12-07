import { getPackageVersion } from "../core/version.mjs";
import { COMPLIANCE_RULES } from "./rules.mjs";
                                                

                                                                  

export function formatScanText(summary             )         {
  const lines           = [
    `Modern RWE Guidance — Compliance, PHI & Safety Scan`,
    `Files scanned: ${summary.scannedFiles} | Inspection Readiness Score: ${summary.inspectionReadinessScore}/100 (${summary.inspectionReadinessGrade})`,
    `Findings: ${summary.totalFindings} (${summary.errors} error, ${summary.warnings} warning, ${summary.notes} note)`,
  ];

  if (summary.findings.length === 0) {
    lines.push("Status: CLEAN — zero compliance, PHI, or safety findings detected.");
    return lines.join("\n") + "\n";
  }

  lines.push("");
  for (const f of summary.findings) {
    lines.push(
      `[${f.severity.toUpperCase()}] ${f.file}:${f.line}:${f.column} (${f.ruleId}) — ${f.message}`,
    );
    lines.push(`  Guide: modern-rwe-guidance retrieve ${f.guideId}`);
    lines.push(`  Fix:   ${f.remediation}`);
  }
  return lines.join("\n") + "\n";
}

export function formatScanMarkdown(summary             )         {
  const lines           = [
    "# Modern RWE Guidance — Compliance, PHI & Safety Audit",
    "",
    `- **Inspection Readiness Score:** **${summary.inspectionReadinessScore}/100 (${summary.inspectionReadinessGrade})**`,
    `- **Files Scanned:** ${summary.scannedFiles}`,
    `- **Total Findings:** ${summary.totalFindings} (${summary.errors} error, ${summary.warnings} warning, ${summary.notes} note)`,
    "",
  ];

  if (summary.findings.length === 0) {
    lines.push(
      "> **Result:** Zero PHI, Safety/PV, Regulatory Currency, or ALCOA++ findings detected.",
    );
    return lines.join("\n") + "\n";
  }

  lines.push(
    "| Severity | Rule ID | Location | Message | Recommended Guide |",
    "| --- | --- | --- | --- | --- |",
  );
  for (const f of summary.findings) {
    const msg = f.message.replace(/\|/g, "\\|");
    lines.push(
      `| ${f.severity.toUpperCase()} | \`${f.ruleId}\` | \`${f.file}:${f.line}\` | ${msg} | \`${f.guideId}\` |`,
    );
  }
  return lines.join("\n") + "\n";
}

export function formatScanJson(summary             )         {
  return JSON.stringify(summary, null, 2) + "\n";
}

export function formatScanSarif(summary             )         {
  const version = getPackageVersion();
  const sarif = {
    $schema:
      "https://raw.githubusercontent.com/oasis-tcs/sarif-spec/main/sarif-2.1/schema/sarif-schema-2.1.0.json",
    version: "2.1.0",
    runs: [
      {
        tool: {
          driver: {
            name: "modern-rwe-guidance",
            version,
            informationUri: "https://github.com/smithdak/modern-rwe-guidance",
            rules: COMPLIANCE_RULES.map((rule) => ({
              id: rule.ruleId,
              name: rule.title,
              shortDescription: { text: rule.title },
              fullDescription: { text: rule.message },
              help: {
                text: `${rule.remediation} (Guide: ${rule.guideId})`,
              },
              defaultConfiguration: {
                level: rule.severity,
              },
              properties: {
                category: rule.category,
                guideId: rule.guideId,
              },
            })),
          },
        },
        properties: {
          scannedFiles: summary.scannedFiles,
          totalFindings: summary.totalFindings,
          errors: summary.errors,
          warnings: summary.warnings,
          notes: summary.notes,
          inspectionReadinessScore: summary.inspectionReadinessScore,
          inspectionReadinessGrade: summary.inspectionReadinessGrade,
        },
        results: summary.findings.map((f) => ({
          ruleId: f.ruleId,
          level: f.severity,
          message: {
            text: `${f.message} Remediation: ${f.remediation}`,
          },
          locations: [
            {
              physicalLocation: {
                artifactLocation: {
                  uri: f.file,
                },
                region: {
                  startLine: f.line,
                  startColumn: f.column,
                },
              },
            },
          ],
          properties: {
            category: f.category,
            guideId: f.guideId,
          },
        })),
      },
    ],
  };

  return JSON.stringify(sarif, null, 2) + "\n";
}

export function formatScanReport(
  summary             ,
  format              ,
)         {
  switch (format) {
    case "json":
      return formatScanJson(summary);
    case "markdown":
      return formatScanMarkdown(summary);
    case "sarif":
      return formatScanSarif(summary);
    case "text":
    default:
      return formatScanText(summary);
  }
}
